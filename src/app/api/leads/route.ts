import { createHash, createHmac } from "node:crypto";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { after, NextRequest, NextResponse } from "next/server";
import { serverEnv } from "@/lib/env.server";
import { createSupabaseAdminClient } from "@/lib/supabase/privileged";
import { sendLeadNotificationEmail } from "@/lib/email-mailer";
import { submitLeadSchema } from "@/features/leads/schemas";
import { resolveTenantByHost } from "@/features/workspace/domains";
import { GO_CAFE_WORKSPACE_ID, normalizeWorkspaceFeatures } from "@/features/workspace/types";

const TELEGRAM_BOT_TOKEN_RE = /^\d{5,15}:[A-Za-z0-9_-]{20,80}$/;
const TELEGRAM_CHAT_ID_RE = /^(?:-?\d{5,20}|@[a-zA-Z][a-zA-Z0-9_]{4,31})$/;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 phút
const RATE_LIMIT_MAX_REQUESTS = 5;
const OUTBOUND_NOTIFY_TIMEOUT_MS = 5000;

/**
 * SEC-03: Lấy IP khách đáng tin từ proxy/CDN (tránh tin phần tử trái nhất của X-Forwarded-For vốn client tự giả mạo được).
 */
function getClientIp(req: NextRequest): string {
  const vercelFwd = req.headers.get("x-vercel-forwarded-for");
  if (vercelFwd) {
    const last = vercelFwd.split(",").pop()?.trim();
    if (last) return last;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const last = forwarded.split(",").pop()?.trim();
    if (last) return last;
  }
  return "unknown";
}

let warnedMissingSalt = false;

function hashIp(ip: string): string {
  const configuredSalt = process.env.LEADS_IP_SALT?.trim();
  if (configuredSalt) {
    return createHash("sha256").update(`${configuredSalt}:${ip}`).digest("hex");
  }
  if (process.env.NODE_ENV === "production" && !warnedMissingSalt) {
    warnedMissingSalt = true;
    console.warn(
      "[leads] Thiếu biến môi trường LEADS_IP_SALT trên production; tạm dẫn xuất salt từ khóa bí mật server."
    );
  }
  // Không dùng chuỗi salt cứng công khai trong source code: dẫn xuất HMAC từ secret phía server
  return createHmac("sha256", serverEnv.SUPABASE_SERVICE_ROLE_KEY)
    .update(`gocafe-leads-ip-v1:${ip}`)
    .digest("hex");
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split(".").map((p) => Number.parseInt(p, 10));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a === 169 && b === 254) return true; // Link-local / Cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918
  if (a === 192 && b === 168) return true; // RFC1918
  if (a === 192 && b === 0) return true; // IETF protocol / TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking
  if (a >= 224) return true; // Multicast & Reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^\[|\]$/g, "").toLowerCase();
  const ver = isIP(clean);
  if (ver === 4) return isPrivateOrReservedIpv4(clean);
  if (ver === 6) {
    if (clean === "::" || clean === "::1") return true;
    if (clean.startsWith("fc") || clean.startsWith("fd")) return true; // ULA fc00::/7
    if (
      clean.startsWith("fe8") ||
      clean.startsWith("fe9") ||
      clean.startsWith("fea") ||
      clean.startsWith("feb")
    ) {
      return true; // Link-local fe80::/10
    }
    if (clean.startsWith("ff")) return true; // Multicast
    if (clean.startsWith("::ffff:")) {
      const mapped = clean.slice(7);
      return isIP(mapped) === 4 ? isPrivateOrReservedIpv4(mapped) : true;
    }
    return false;
  }
  return true;
}

/**
 * SEC-04: Xác thực URL Webhook chống SSRF & DNS Rebinding:
 * - Bắt buộc HTTPS, không chứa credentials, không thuộc localhost/.local
 * - Phân giải DNS tất cả bản ghi IP và xác minh 100% là IP public unicast
 */
async function isSafePublicWebhookUrl(raw?: string): Promise<boolean> {
  const s = (raw || "").trim();
  if (!s) return false;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:") return false;
    if (u.username || u.password) return false;

    const host = u.hostname.toLowerCase();
    if (
      !host ||
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal")
    ) {
      return false;
    }

    const bareHost = host.replace(/^\[|\]$/g, "");
    if (isIP(bareHost) !== 0) {
      return !isPrivateOrReservedIp(bareHost);
    }

    const records = await lookup(bareHost, { all: true });
    if (!records || records.length === 0) return false;
    return records.every((rec) => !isPrivateOrReservedIp(rec.address));
  } catch {
    return false;
  }
}

async function notifyTenantLeadChannels(
  payload: {
    workspaceId: string;
    formName: string;
    fullName: string;
    phone: string;
    email?: string;
    note?: string;
    pageSlug: string;
    utmSource?: string;
  },
  tenantConfig?: {
    notifyEmails?: string;
    telegramBotToken?: string;
    telegramChatId?: string;
    webhookUrl?: string;
  }
) {
  // 1. Gửi email thông báo qua Google Workspace SMTP (mặc định về info@go-cafe.com)
  await sendLeadNotificationEmail(payload, tenantConfig?.notifyEmails);

  const token = (
    tenantConfig?.telegramBotToken?.trim() ||
    process.env.LEADS_TELEGRAM_BOT_TOKEN ||
    ""
  ).trim();
  const chatId = (
    tenantConfig?.telegramChatId?.trim() ||
    process.env.LEADS_TELEGRAM_CHAT_ID ||
    ""
  ).trim();

  if (token && chatId && TELEGRAM_BOT_TOKEN_RE.test(token) && TELEGRAM_CHAT_ID_RE.test(chatId)) {
    const lines = [
      `[Lead mới] ${payload.formName}`,
      `Họ tên: ${payload.fullName}`,
      payload.phone ? `SĐT: ${payload.phone}` : null,
      payload.email ? `Email: ${payload.email}` : null,
      payload.note ? `Ghi chú: ${payload.note}` : null,
      `Trang: /${payload.pageSlug}`,
      payload.utmSource ? `Nguồn UTM: ${payload.utmSource}` : null,
    ].filter(Boolean);

    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        signal: AbortSignal.timeout(OUTBOUND_NOTIFY_TIMEOUT_MS),
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
        }),
      });
    } catch (err) {
      console.error("Không gửi được thông báo Telegram:", err);
    }
  }

  const webhookUrl = tenantConfig?.webhookUrl?.trim();
  if (webhookUrl && (await isSafePublicWebhookUrl(webhookUrl))) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "error",
        signal: AbortSignal.timeout(OUTBOUND_NOTIFY_TIMEOUT_MS),
        body: JSON.stringify({
          event: "lead.created",
          timestamp: new Date().toISOString(),
          ...payload,
        }),
      });
    } catch (err) {
      console.error("Không gửi được Webhook Lead:", err);
    }
  }
}

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Dữ liệu gửi lên không hợp lệ" },
      { status: 400 }
    );
  }

  const parsed = submitLeadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsed.error.issues[0]?.message || "Thông tin đăng ký chưa hợp lệ",
      },
      { status: 400 }
    );
  }

  // Tầng chống spam 1: Honeypot (nếu bot điền trường ẩn `website`, trả 200 giả và không lưu DB)
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ success: true });
  }

  const admin = createSupabaseAdminClient();
  const normalizedSlug = parsed.data.pageSlug.toLowerCase();

  // Xác định chính xác workspace_id từ Host header (chế độ Đa Website) để tránh xung đột slug & rò dữ liệu liên tenant
  const rawHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const tenant = await resolveTenantByHost(rawHost);

  type SlugPageMeta = {
    id: string;
    workspace_id: string;
    status: string;
    archived_at: string | null;
    workspaces?: { archived_at: string | null; features: unknown } | null;
  };
  type SlugQueryRow = { page_id: string; workspace_id: string; pages: unknown };

  let slugRow: SlugQueryRow | null = null;
  if (tenant?.workspaceId) {
    const { data, error: slugErr } = await admin
      .from("page_slugs")
      .select(
        "page_id, workspace_id, pages!inner(id, workspace_id, status, archived_at, workspaces!inner(archived_at, features))"
      )
      .eq("workspace_id", tenant.workspaceId)
      .eq("slug", normalizedSlug)
      .maybeSingle();
    if (!slugErr && data) {
      slugRow = data as SlugQueryRow;
    }
  } else {
    // Chế độ Fallback (localhost / preview chưa gắn custom domain): ưu tiên workspace mặc định Gờ Café
    const { data, error: slugErr } = await admin
      .from("page_slugs")
      .select(
        "page_id, workspace_id, pages!inner(id, workspace_id, status, archived_at, workspaces!inner(archived_at, features))"
      )
      .eq("slug", normalizedSlug)
      .limit(10);
    if (!slugErr && Array.isArray(data) && data.length > 0) {
      const rows = data as SlugQueryRow[];
      slugRow =
        rows.find((r) => r.workspace_id === GO_CAFE_WORKSPACE_ID) ??
        rows.find((r) => {
          const p = r.pages as SlugPageMeta | null;
          return (
            p?.status === "published" &&
            p.archived_at === null &&
            p.workspaces?.archived_at === null
          );
        }) ??
        rows[0];
    }
  }

  if (!slugRow) {
    return NextResponse.json(
      { success: false, error: "Không tìm thấy trang đăng ký hợp lệ" },
      { status: 404 }
    );
  }

  const pageMeta = slugRow.pages as unknown as SlugPageMeta;

  const wsFeatures = normalizeWorkspaceFeatures(pageMeta.workspaces?.features);
  if (
    pageMeta.status !== "published" ||
    pageMeta.archived_at !== null ||
    pageMeta.workspaces?.archived_at !== null ||
    !wsFeatures.leads
  ) {
    return NextResponse.json(
      { success: false, error: "Trang này hiện không nhận đăng ký" },
      { status: 403 }
    );
  }

  // Tầng chống spam 2: Atomic rate limit + insert theo (workspace_id, ip_hash)
  // Dùng pg_advisory_xact_lock trong PostgreSQL để chặn triệt để TOCTOU / Race Condition (CWE-362)
  const ipHash = hashIp(getClientIp(req));
  const { data: rpcData, error: rpcErr } = await admin.rpc("submit_lead_atomic", {
    p_workspace_id: pageMeta.workspace_id,
    p_page_id: pageMeta.id,
    p_form_name: parsed.data.formName,
    p_full_name: parsed.data.fullName,
    p_phone: parsed.data.phone,
    p_email: parsed.data.email || "",
    p_note: parsed.data.note || "",
    p_utm_source: parsed.data.utmSource || "",
    p_utm_medium: parsed.data.utmMedium || "",
    p_utm_campaign: parsed.data.utmCampaign || "",
    p_ip_hash: ipHash,
    p_window_seconds: Math.floor(RATE_LIMIT_WINDOW_MS / 1000),
    p_max_requests: RATE_LIMIT_MAX_REQUESTS,
  });

  if (rpcErr) {
    console.error("Lỗi lưu lead (atomic RPC):", rpcErr);
    return NextResponse.json(
      { success: false, error: "Không thể gửi thông tin lúc này, vui lòng thử lại sau." },
      { status: 500 }
    );
  }

  const rpcResult = rpcData as { allowed?: boolean; recent_count?: number } | null;
  if (!rpcResult?.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Bạn vừa gửi nhiều yêu cầu liên tiếp. Vui lòng thử lại sau ít phút.",
      },
      { status: 429 }
    );
  }

  // Đọc cấu hình Telegram/Webhook riêng của Workspace (từ bộ Site Shell mặc định)
  const { data: defaultShell } = await admin
    .from("site_shells")
    .select("header_config")
    .eq("workspace_id", pageMeta.workspace_id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const leadNotifications = (
    (defaultShell?.header_config || {}) as {
      leadNotifications?: {
        notifyEmails?: string;
        telegramBotToken?: string;
        telegramChatId?: string;
        webhookUrl?: string;
      };
    }
  ).leadNotifications;

  // Gửi thông báo Telegram / Webhook riêng của Tenant sau khi trả response (dùng after() để không bị cắt trên Vercel Serverless)
  after(async () => {
    await notifyTenantLeadChannels(
      {
        workspaceId: pageMeta.workspace_id,
        formName: parsed.data.formName,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email || undefined,
        note: parsed.data.note || undefined,
        pageSlug: normalizedSlug,
        utmSource: parsed.data.utmSource || undefined,
      },
      leadNotifications
    );
  });

  return NextResponse.json({ success: true });
}
