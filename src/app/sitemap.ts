import type { MetadataRoute } from "next";
import { resolveSiteOrigin } from "@/lib/site-origin";
import { getPublishedPages } from "@/features/public/sitemap-data";

/** sitemap.xml: các trang công khai đang xuất bản (slug chính, không gồm alias). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = resolveSiteOrigin();
  const pages = await getPublishedPages();

  return pages.map((page) => {
    const isHome = page.slug === "trang-chu";
    const isLanding = page.pageKind === "landing";
    return {
      url: isHome ? `${base}/` : `${base}/${encodeURIComponent(page.slug)}`,
      lastModified: new Date(page.updatedAt),
      changeFrequency: "weekly",
      priority: isHome ? 1.0 : isLanding ? 0.9 : 0.6,
    };
  });
}
