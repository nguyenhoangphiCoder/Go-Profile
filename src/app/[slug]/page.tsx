import { cache } from "react";
import { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect, RedirectType } from "next/navigation";
import { isReservedSlug } from "@/config/reserved-slugs";
import { resolveLookupSlug } from "@/config/slug-aliases";
import { resolveRequestOrigin } from "@/lib/site-origin";
import { fetchPublicPage } from "@/features/public/queries";
import { resolvePageOgImage } from "@/features/public/og-fallback";
import { fetchPublicBranches } from "@/features/branches/queries";
import { SLUG_REGEX } from "@/features/pages/schemas";
import { PublicPageView } from "@/features/public/components/public-page-view";
import { resolveTenantByHost } from "@/features/workspace/domains";

export const instant = false;

const DEFAULT_WORKSPACE_ID = "00000000-0000-4000-8000-000000000001";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

/** Slug sai định dạng (null byte, emoji, ký tự đặc biệt, quá dài) -> 404 ngay, không truy vấn DB. */
function isLookupableSlug(slug: string): boolean {
  return slug.length <= 80 && SLUG_REGEX.test(slug);
}

const resolveSlugRequestContext = cache(async () => {
  let origin = resolveRequestOrigin(null);
  let workspaceId: string | null = null;
  let tenantHomeSlug: string | null = null;
  try {
    const hdrs = await headers();
    origin = resolveRequestOrigin(hdrs);
    const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
    const tenant = await resolveTenantByHost(host);
    if (tenant) {
      workspaceId = tenant.workspaceId;
      tenantHomeSlug = tenant.homePageSlug;
    }
  } catch {
    // Fallback an toàn nếu headers() không khả dụng
  }
  return { origin, workspaceId, tenantHomeSlug };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  if (isReservedSlug(slug)) {
    return { title: "Không tìm thấy trang" };
  }

  const { origin, workspaceId, tenantHomeSlug } = await resolveSlugRequestContext();
  const normalized = slug.trim().toLowerCase();
  let page = isLookupableSlug(normalized)
    ? await fetchPublicPage(normalized, workspaceId)
    : { found: false as const };
  if (!page.found && (!workspaceId || workspaceId === DEFAULT_WORKSPACE_ID)) {
    const aliasSlug = resolveLookupSlug(normalized);
    if (aliasSlug !== normalized && isLookupableSlug(aliasSlug)) {
      page = await fetchPublicPage(aliasSlug, workspaceId);
    }
  }

  if (!page.found || page.is_alias) {
    return { title: "Không tìm thấy trang" };
  }

  const siteBrandName = page.site_shell?.settings?.site_name?.trim() || "Gờ Cafe";
  const title = page.seo?.metaTitle || page.title || siteBrandName;
  const description =
    page.seo?.metaDescription ||
    page.description ||
    `Hệ thống thông tin chính thức của ${siteBrandName}`;

  const ogImageUrl = resolvePageOgImage(page);
  const headerCfg = page.site_shell?.settings?.header_config as
    | { faviconUrl?: string; homePageSlug?: string }
    | undefined;
  const faviconUrl = headerCfg?.faviconUrl?.trim();
  const canonicalSlug = page.slug || slug;
  const isHomeSlug =
    (tenantHomeSlug && canonicalSlug === tenantHomeSlug) ||
    (!workspaceId && canonicalSlug === "trang-chu") ||
    headerCfg?.homePageSlug?.trim().toLowerCase() === canonicalSlug;
  const canonicalUrl = isHomeSlug ? `${origin}/` : `${origin}/${canonicalSlug}`;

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

// Trường hợp không tồn tại / alias thường đã được proxy chặn trước (404 / 308 thật — xem
// src/lib/public-slug-gate.ts). Các nhánh dưới đây là lớp dự phòng khi proxy bỏ qua
// (ví dụ lỗi kết nối database lúc kiểm tra).
export default async function PublicSlugPage({ params }: PageProps) {
  const { slug } = await params;

  // 1. Chặn slug bảo lưu hệ thống
  if (isReservedSlug(slug)) {
    notFound();
  }

  const { workspaceId } = await resolveSlugRequestContext();

  // 2. Ưu tiên tra trực tiếp slug trong đúng workspace của tên miền trước
  const normalized = slug.trim().toLowerCase();
  if (isLookupableSlug(normalized)) {
    const directPage = await fetchPublicPage(normalized, workspaceId);
    if (directPage.found) {
      if (
        directPage.is_alias &&
        directPage.canonical_slug &&
        directPage.canonical_slug !== normalized
      ) {
        redirect(`/${directPage.canonical_slug}`, RedirectType.replace);
      }
      const hasStoreLocator = (directPage.blocks || []).some((b) => b.type === "store_locator");
      const branches =
        hasStoreLocator && directPage.workspace_id
          ? await fetchPublicBranches(directPage.workspace_id)
          : undefined;
      return <PublicPageView page={directPage} branches={branches} />;
    }
  }

  if (!workspaceId || workspaceId === DEFAULT_WORKSPACE_ID) {
    const aliasSlug = resolveLookupSlug(normalized);
    if (aliasSlug !== normalized && isLookupableSlug(aliasSlug)) {
      redirect(`/${aliasSlug}`, RedirectType.replace);
    }
  }

  notFound();
}
