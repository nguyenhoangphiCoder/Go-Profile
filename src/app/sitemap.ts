import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { resolveRequestOrigin } from "@/lib/site-origin";
import { getPublishedPages } from "@/features/public/sitemap-data";
import { resolveTenantByHost } from "@/features/workspace/domains";

/**
 * sitemap.xml: sinh riêng theo từng tên miền (Host) trong chế độ Đa Website.
 * Mỗi tên miền chỉ liệt kê các trang đang xuất bản thuộc đúng Workspace của mình.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let base = resolveRequestOrigin(null);
  let workspaceId: string | null = null;
  let homeSlug: string | null = null;

  try {
    const hdrs = await headers();
    base = resolveRequestOrigin(hdrs);
    const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
    const tenant = await resolveTenantByHost(host);
    if (tenant) {
      workspaceId = tenant.workspaceId;
      homeSlug = tenant.homePageSlug;
    }
  } catch {
    // Fallback an toàn nếu headers() không khả dụng
  }

  const pages = await getPublishedPages(workspaceId);

  return pages.map((page) => {
    const isHome = homeSlug ? page.slug === homeSlug : page.slug === "trang-chu";
    const isLanding = page.pageKind === "landing";
    return {
      url: isHome ? `${base}/` : `${base}/${encodeURIComponent(page.slug)}`,
      lastModified: new Date(page.updatedAt),
      changeFrequency: "weekly",
      priority: isHome ? 1.0 : isLanding ? 0.9 : 0.6,
    };
  });
}
