import { clientEnv } from "@/lib/env.client";

/**
 * Xác định URL gốc công khai của website cho sitemap.xml, robots.txt và metadataBase.
 * - Ưu tiên `NEXT_PUBLIC_SITE_URL` nếu khác localhost.
 * - Trên Vercel production, tự fallback sang `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`
 *   nếu biến `NEXT_PUBLIC_SITE_URL` chưa được cấu hình, tránh rò `http://localhost:3000`.
 */
export function resolveSiteOrigin(): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || clientEnv.NEXT_PUBLIC_SITE_URL || "")
    .trim()
    .replace(/\/+$/, "");

  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
  if (configured && !isLocalhost) {
    return configured;
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    const clean = vercelProd.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    return `https://${clean}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const clean = vercelUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    return `https://${clean}`;
  }

  return configured || "http://localhost:3000";
}
