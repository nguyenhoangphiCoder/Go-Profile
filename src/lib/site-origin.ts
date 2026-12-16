import { clientEnv } from "@/lib/env.client";
import { normalizeDomainHost } from "@/features/workspace/domain-utils";

/**
 * Xác định URL gốc công khai mặc định của hệ thống (fallback khi không có request host).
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

/**
 * Xác định URL gốc theo đúng tên miền (Host header) của request hiện tại — bắt buộc cho
 * chế độ Đa Website (Multi-Domain) để canonical, og:url, sitemap.xml và robots.txt luôn
 * mang đúng tên miền của website đang được truy cập.
 */
export function resolveRequestOrigin(
  headersLike?: Pick<Headers, "get"> | null
): string {
  if (!headersLike) return resolveSiteOrigin();

  const rawHost = headersLike.get("x-forwarded-host") || headersLike.get("host");
  const normalizedDomain = normalizeDomainHost(rawHost);
  if (normalizedDomain) {
    const rawProto = (headersLike.get("x-forwarded-proto") || "https")
      .split(",")[0]
      ?.trim()
      .toLowerCase();
    const proto = rawProto === "http" ? "http" : "https";
    return `${proto}://${normalizedDomain}`;
  }

  return resolveSiteOrigin();
}

/**
 * Trả về tên miền hiển thị gọn (không protocol, không dấu `/` cuối — VD: `go-cafe.com`)
 * cho các nhãn tiền tố Slug, khung mô phỏng SEO Google/Facebook và thanh địa chỉ Live Preview.
 * Dùng được an toàn trên cả Server & Client Component (không gây hydration mismatch).
 */
export function resolveDisplayDomain(): string {
  const raw = (clientEnv.NEXT_PUBLIC_SITE_URL || "").trim();
  const normalized = normalizeDomainHost(raw);
  return normalized || "go-cafe.com";
}
