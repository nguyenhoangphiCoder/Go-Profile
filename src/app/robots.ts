import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { resolveRequestOrigin } from "@/lib/site-origin";

/**
 * robots.txt: sinh động theo Host để mỗi website trong hệ thống Đa Website trỏ đúng
 * về `Sitemap: https://<domain>/sitemap.xml` của chính mình.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  let base = resolveRequestOrigin(null);
  try {
    const hdrs = await headers();
    base = resolveRequestOrigin(hdrs);
  } catch {
    // Fallback an toàn nếu headers() không khả dụng
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/login", "/auth/", "/api/", "/r/", "/e2e-fixtures/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
