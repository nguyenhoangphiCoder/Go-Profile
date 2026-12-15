import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { clientEnv } from "@/lib/env.client";
import { isReservedSlug } from "@/config/reserved-slugs";
import { resolveLookupSlug } from "@/config/slug-aliases";
import { normalizeDomainHost } from "@/features/workspace/domain-utils";
import type { Database } from "@/types/database.generated";

/** Workspace mặc định Gờ Café — chỉ áp dụng SLUG_ALIASES cứng (QR cũ) cho workspace này. */
const DEFAULT_WORKSPACE_ID = "00000000-0000-4000-8000-000000000001";

/**
 * Kiểm tra trang công khai /{slug} TRƯỚC khi render (hỗ trợ Đa Website theo Host).
 *
 * Với Cache Components, khung trang được gửi ngay với mã 200 nên notFound()/redirect() trong
 * page không còn đổi được mã HTTP (thành soft 404 và chuyển hướng phía trình duyệt). Proxy chạy
 * trước khi render, nên trả được 404 và 308 thật — quan trọng cho SEO và mã QR đã in.
 *
 * Lỗi mạng / database: trả về null để trang tự xử lý như cũ (không chặn khách).
 */

const SLUG_REGEX = /^[a-z0-9]+([.-][a-z0-9]+)*$/;

// File tĩnh trong public/ (không thuộc danh sách loại trừ của matcher) không phải trang công khai
const STATIC_FILE =
  /.(?:ico|txt|xml|json|webmanifest|pdf|mp4|webm|mp3|woff2?|ttf|js|css|map|avif)$/i;

type GateResult = { kind: "found" } | { kind: "missing" } | { kind: "alias"; canonical: string };

// Bộ nhớ đệm ngắn hạn theo từng instance: trang có thật giữ 60 giây, trang không tồn tại
// chỉ 10 giây để trang vừa xuất bản không bị báo 404 lâu.
const FOUND_TTL_MS = 300_000;
const MISSING_TTL_MS = 10_000;
const HOST_TTL_MS = 300_000;
const MAX_CACHE_ENTRIES = 500;
const cache = new Map<string, { result: GateResult; expires: number }>();
const hostCache = new Map<string, { workspaceId: string | null; expires: number }>();

export function clearSlugGateCache() {
  cache.clear();
  hostCache.clear();
}

function readCache(key: string): GateResult | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (hit.expires < Date.now()) {
    cache.delete(key);
    return null;
  }
  return hit.result;
}

function writeCache(key: string, result: GateResult) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  const ttl = result.kind === "missing" ? MISSING_TTL_MS : FOUND_TTL_MS;
  cache.set(key, { result, expires: Date.now() + ttl });
}

function getAnonClient() {
  return createClient<Database>(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    clientEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

/**
 * Tra cứu workspaceId theo Host header qua RPC `resolve_public_host` (có cache ngắn 60s).
 * Localhost / IPv4 trả về null ngay mà không gọi DB.
 */
async function resolveHostWorkspaceId(rawHost: string | null): Promise<string | null> {
  const host = normalizeDomainHost(rawHost);
  if (!host) return null;

  const hit = hostCache.get(host);
  if (hit && hit.expires >= Date.now()) {
    return hit.workspaceId;
  }

  try {
    const supabase = getAnonClient();
    const { data, error } = await supabase.rpc("resolve_public_host", { p_host: host });
    if (error || !data) return null;

    const parsed = data as { matched?: boolean; workspace_id?: string | null };
    const workspaceId = parsed.matched && parsed.workspace_id ? parsed.workspace_id : null;
    if (hostCache.size >= MAX_CACHE_ENTRIES) {
      const oldest = hostCache.keys().next().value;
      if (oldest !== undefined) hostCache.delete(oldest);
    }
    hostCache.set(host, { workspaceId, expires: Date.now() + HOST_TTL_MS });
    return workspaceId;
  } catch {
    return null;
  }
}

/** Lấy slug từ đường dẫn một cấp (/abc). Trả null nếu không phải đường dẫn trang công khai. */
export function extractPublicSlug(pathname: string): string | null {
  const m = pathname.match(/^\/([^/]+)\/?$/);
  if (!m) return null;
  let raw: string;
  try {
    raw = decodeURIComponent(m[1]);
  } catch {
    return m[1];
  }
  if (isReservedSlug(raw) || STATIC_FILE.test(raw)) return null;
  return raw;
}

async function lookup(slug: string, workspaceId: string | null): Promise<GateResult | null> {
  const cacheKey = `${workspaceId ?? "global"}:${slug}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const supabase = getAnonClient();
  const rpcArgs = workspaceId ? { p_slug: slug, p_workspace_id: workspaceId } : { p_slug: slug };
  const { data, error } = await supabase.rpc("get_public_page", rpcArgs);
  if (error || !data) return null;

  const page = data as { found?: boolean; is_alias?: boolean; canonical_slug?: string };
  const result: GateResult = !page.found
    ? { kind: "missing" }
    : page.is_alias && page.canonical_slug
      ? { kind: "alias", canonical: page.canonical_slug }
      : { kind: "found" };
  writeCache(cacheKey, result);
  return result;
}

function notFoundResponse(request: NextRequest) {
  // Trang /_not-found được dựng tĩnh lúc build → render giao diện 404 với mã 404 thật
  return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
}

function redirectTo(request: NextRequest, slug: string) {
  const url = request.nextUrl.clone();
  url.pathname = `/${slug}`;
  return NextResponse.redirect(url, 308);
}

export async function gatePublicSlug(request: NextRequest): Promise<NextResponse | null> {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const raw = extractPublicSlug(request.nextUrl.pathname);
  if (raw === null) return null;

  const normalized = raw.trim().toLowerCase();

  // Nếu URL chứa chữ hoa hoặc khoảng trắng -> chuẩn hoá về chữ thường trước
  if (normalized !== raw && normalized.length <= 80 && SLUG_REGEX.test(normalized)) {
    return redirectTo(request, normalized);
  }
  if (normalized.length > 80 || !SLUG_REGEX.test(normalized)) {
    return notFoundResponse(request);
  }

  // Xác định Workspace theo tên miền đang truy cập (chế độ Đa Website)
  const rawHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const workspaceId = await resolveHostWorkspaceId(rawHost);

  // 1. Ưu tiên tra DB theo đúng workspace: tránh rò trang giữa các website độc lập
  let result: GateResult | null;
  try {
    result = await lookup(normalized, workspaceId);
  } catch {
    result = null;
  }
  if (!result) return null;
  if (result.kind === "found") return null;
  if (result.kind === "alias") {
    if (result.canonical === normalized) return null;
    return redirectTo(request, result.canonical);
  }

  // 2. Alias cố định (QR cũ của Gờ Café như gocafe.official): chỉ áp dụng cho workspace mặc định
  if (!workspaceId || workspaceId === DEFAULT_WORKSPACE_ID) {
    const aliasTarget = resolveLookupSlug(normalized);
    if (aliasTarget !== normalized && SLUG_REGEX.test(aliasTarget)) {
      return redirectTo(request, aliasTarget);
    }
  }

  return notFoundResponse(request);
}
