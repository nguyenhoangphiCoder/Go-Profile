import { describe, expect, it, vi } from "vitest";
import { siteLeadNotificationsSchema } from "@/features/site/schemas";
import { createSlidingWindowRateLimiter } from "@/lib/rate-limit";
import { sanitizeRichTextHtml } from "@/lib/rich-text";
import { toSafeDbErrorMessage } from "@/lib/errors";
import nextConfig from "../../next.config";

describe("Security Phase 1 Hardening", () => {
  it("chặn Telegram Bot Token / Chat ID sai định dạng hoặc path traversal", () => {
    expect(
      siteLeadNotificationsSchema.safeParse({
        telegramBotToken: "../../admin/hack",
        telegramChatId: "-1001234567890",
      }).success
    ).toBe(false);

    expect(
      siteLeadNotificationsSchema.safeParse({
        telegramBotToken: "123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw",
        telegramChatId: "not-a-chat-id!",
      }).success
    ).toBe(false);

    expect(
      siteLeadNotificationsSchema.safeParse({
        telegramBotToken: "123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw",
        telegramChatId: "-1001234567890",
      }).success
    ).toBe(true);

    expect(
      siteLeadNotificationsSchema.safeParse({
        telegramBotToken: "",
        telegramChatId: "@gocafe_alerts",
      }).success
    ).toBe(true);
  });

  it("sliding-window rate limiter chặn đúng hạn mức và trả retryAfterSeconds", () => {
    vi.useFakeTimers();
    try {
      const limiter = createSlidingWindowRateLimiter({ maxRequests: 2, windowMs: 60_000 });
      expect(limiter.check("ip-1").allowed).toBe(true);
      expect(limiter.check("ip-1").allowed).toBe(true);

      const blocked = limiter.check("ip-1");
      expect(blocked.allowed).toBe(false);
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

      // IP khác không bị ảnh hưởng
      expect(limiter.check("ip-2").allowed).toBe(true);

      // Hết cửa sổ 60s -> được phép lại
      vi.advanceTimersByTime(61_000);
      expect(limiter.check("ip-1").allowed).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("next.config.ts cấu hình đầy đủ HTTP Security Headers", async () => {
    expect(typeof nextConfig.headers).toBe("function");
    const rules = await nextConfig.headers!();
    const globalRule = rules.find((r) => r.source === "/(.*)");
    expect(globalRule).toBeDefined();

    const headerMap = new Map(globalRule!.headers.map((h) => [h.key, h.value]));
    expect(headerMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headerMap.get("X-Frame-Options")).toBe("DENY");
    expect(headerMap.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headerMap.get("Strict-Transport-Security")).toContain("max-age=");
    expect(headerMap.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
  });

  it("state-machine HTML sanitizer chặn unclosed <script>, dấu > trong attribute và lồng thẻ độc hại", () => {
    // 1. Dấu > nằm trong attribute của thẻ hợp lệ
    const attrGt = '<p title="><img src=x onerror=alert(1)>">Nội dung sạch</p>';
    const cleanAttrGt = sanitizeRichTextHtml(attrGt);
    expect(cleanAttrGt).toBe("<p>Nội dung sạch</p>");

    // 2. Thẻ <script> không đóng
    const unclosedScript = "<p>Chào</p><script>alert(1)";
    expect(sanitizeRichTextHtml(unclosedScript)).toBe("<p>Chào</p>");

    // 3. Thẻ lồng <scr<script></script>ipt>
    const nestedScript = "<scr<script></script>ipt>alert(1)</script><p>OK</p>";
    const cleanNested = sanitizeRichTextHtml(nestedScript);
    expect(cleanNested).not.toContain("<script");
    expect(cleanNested).toContain("<p>OK</p>");

    // 4. Tự động đóng thẻ chưa đóng tránh vỡ DOM
    expect(sanitizeRichTextHtml("<p><strong>Xin chào")).toBe("<p><strong>Xin chào</strong></p>");
  });

  it("toSafeDbErrorMessage che giấu thông báo lỗi PostgreSQL thô (CWE-209)", () => {
    expect(
      toSafeDbErrorMessage(
        { code: "42703", message: 'column "secret_col" of relation "site_shells" does not exist' },
        "Không thể lưu dữ liệu."
      )
    ).toBe("Không thể lưu dữ liệu.");

    expect(toSafeDbErrorMessage({ code: "23505", message: "duplicate key" }, "Fallback")).toContain(
      "trùng lặp"
    );
    expect(toSafeDbErrorMessage({ code: "42501", message: "rls denied" }, "Fallback")).toContain(
      "không có quyền"
    );
  });
});
