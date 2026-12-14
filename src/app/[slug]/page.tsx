import { Metadata } from "next";
import { notFound, redirect, RedirectType } from "next/navigation";
import { isReservedSlug } from "@/config/reserved-slugs";
import { resolveLookupSlug } from "@/config/slug-aliases";
import { fetchPublicPage } from "@/features/public/queries";
import { resolvePageOgImage } from "@/features/public/og-fallback";
import { fetchPublicBranches } from "@/features/branches/queries";
import { SLUG_REGEX } from "@/features/pages/schemas";
import { PublicPageView } from "@/features/public/components/public-page-view";

export const instant = false;

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

/** Slug sai định dạng (null byte, emoji, ký tự đặc biệt, quá dài) -> 404 ngay, không truy vấn DB. */
function isLookupableSlug(slug: string): boolean {
  return slug.length <= 80 && SLUG_REGEX.test(slug);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  if (isReservedSlug(slug)) {
    return { title: "Không tìm thấy trang" };
  }

  const normalized = slug.trim().toLowerCase();
  let page = isLookupableSlug(normalized)
    ? await fetchPublicPage(normalized)
    : { found: false as const };
  if (!page.found) {
    const aliasSlug = resolveLookupSlug(normalized);
    if (aliasSlug !== normalized && isLookupableSlug(aliasSlug)) {
      page = await fetchPublicPage(aliasSlug);
    }
  }

  if (!page.found || page.is_alias) {
    return { title: "Không tìm thấy trang | Gờ Cafe" };
  }

  const title = page.seo?.metaTitle || page.title || "Gờ Cafe Profile";
  const description =
    page.seo?.metaDescription ||
    page.description ||
    "Hệ thống thông tin liên kết và hồ sơ chính thức của Gờ Cafe";

  const ogImageUrl = resolvePageOgImage(page);
  const siteBrandName = page.site_shell?.settings?.site_name?.trim() || "Gờ Cafe";
  const headerCfg = page.site_shell?.settings?.header_config as
    | { faviconUrl?: string; homePageSlug?: string }
    | undefined;
  const faviconUrl = headerCfg?.faviconUrl?.trim();
  const canonicalSlug = page.slug || slug;
  const isHomeSlug =
    canonicalSlug === "trang-chu" ||
    (headerCfg?.homePageSlug?.trim().toLowerCase() === canonicalSlug);
  const canonicalPath = isHomeSlug ? "/" : `/${canonicalSlug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    icons: faviconUrl ? { icon: faviconUrl } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      url: canonicalPath,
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

  // 2. Ưu tiên tra trực tiếp slug trong DB trước, không có mới fallback sang alias cứng
  const normalized = slug.trim().toLowerCase();
  if (isLookupableSlug(normalized)) {
    const directPage = await fetchPublicPage(normalized);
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

  const aliasSlug = resolveLookupSlug(normalized);
  if (aliasSlug !== normalized && isLookupableSlug(aliasSlug)) {
    redirect(`/${aliasSlug}`, RedirectType.replace);
  }

  notFound();
}
