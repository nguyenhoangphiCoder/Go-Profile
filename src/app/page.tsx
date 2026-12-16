import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/privileged";
import { resolveRequestOrigin } from "@/lib/site-origin";
import { fetchPublicPage, PUBLIC_PAGES_TAG } from "@/features/public/queries";
import { resolvePageOgImage } from "@/features/public/og-fallback";
import { fetchPublicBranches } from "@/features/branches/queries";
import { PublicPageView } from "@/features/public/components/public-page-view";
import { resolveTenantByHost } from "@/features/workspace/domains";

export const instant = false;

async function resolveDefaultHomeSlug(): Promise<string | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_PAGES_TAG);
  try {
    const service = createSupabaseAdminClient();
    const { data } = await service
      .from("site_shells")
      .select("header_config, workspaces!inner(archived_at)")
      .is("workspaces.archived_at", null)
      .order("is_default", { ascending: false })
      .order("updated_at", { ascending: false })
      .limit(10);

    for (const row of data || []) {
      const cfg = (row.header_config || {}) as { homePageSlug?: string };
      const slug = cfg.homePageSlug?.trim().toLowerCase();
      if (slug && /^[a-z0-9-]+$/.test(slug)) {
        return slug;
      }
    }
    return null;
  } catch {
    return null;
  }
}

interface HomeRequestContext {
  homeSlug: string | null;
  workspaceId: string | null;
  origin: string;
}

const resolveHomeContextForCurrentRequest = cache(async (): Promise<HomeRequestContext> => {
  let origin = resolveRequestOrigin(null);
  try {
    const hdrs = await headers();
    origin = resolveRequestOrigin(hdrs);
    const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
    const tenant = await resolveTenantByHost(host);
    if (tenant) {
      return {
        homeSlug: tenant.homePageSlug,
        workspaceId: tenant.workspaceId,
        origin,
      };
    }
  } catch {
    // Fallback an toàn nếu headers() không khả dụng trong môi trường đặc biệt
  }
  return {
    homeSlug: await resolveDefaultHomeSlug(),
    workspaceId: null,
    origin,
  };
});

export async function generateMetadata(): Promise<Metadata> {
  const { homeSlug, workspaceId, origin } = await resolveHomeContextForCurrentRequest();
  if (!homeSlug) {
    return { title: "Gờ Café" };
  }
  const page = await fetchPublicPage(homeSlug, workspaceId);
  if (!page.found || page.is_alias) {
    return { title: "Gờ Café" };
  }
  const title = page.seo?.metaTitle || page.title || "Gờ Café";
  const description =
    page.seo?.metaDescription ||
    page.description ||
    "Hệ thống thông tin và website chính thức của Gờ Café";
  const ogImageUrl = resolvePageOgImage(page);
  const siteBrandName = page.site_shell?.settings?.site_name?.trim() || title;
  const faviconUrl = (
    page.site_shell?.settings?.header_config as { faviconUrl?: string } | undefined
  )?.faviconUrl?.trim();
  const canonicalUrl = `${origin}/`;
  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    robots: page.seo?.noIndex ? { index: false, follow: false } : undefined,
    icons: faviconUrl ? { icon: faviconUrl } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      url: canonicalUrl,
      siteName: siteBrandName,
      images: ogImageUrl ? [{ url: ogImageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  };
}

export default async function HomePage() {
  const { homeSlug, workspaceId } = await resolveHomeContextForCurrentRequest();
  if (homeSlug) {
    const page = await fetchPublicPage(homeSlug, workspaceId);
    if (page.found && !page.is_alias) {
      const hasStoreLocator = (page.blocks || []).some((b) => b.type === "store_locator");
      const branches =
        hasStoreLocator && page.workspace_id
          ? await fetchPublicBranches(page.workspace_id)
          : undefined;
      return <PublicPageView page={page} branches={branches} />;
    }
  }
  redirect("/login");
}
