import { describe, expect, it } from "vitest";
import { encryptSecret, decryptSecret } from "@/lib/secret-crypto";
import { sanitizeRichTextHtml } from "@/lib/rich-text";
import nextConfig from "../../next.config";

describe("Security Phase 2 Hardening", () => {
  it("encryptSecret / decryptSecret mã hóa AES-256-GCM với IV ngẫu nhiên và tương thích ngược plaintext", () => {
    const plain = "123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw";
    const enc1 = encryptSecret(plain);
    const enc2 = encryptSecret(plain);

    expect(enc1).toBeTruthy();
    expect(enc1!.startsWith("enc:v1:")).toBe(true);
    expect(enc1).not.toBe(plain);
    expect(enc1).not.toBe(enc2); // IV ngẫu nhiên cho mỗi lần mã hóa

    expect(decryptSecret(enc1)).toBe(plain);
    expect(decryptSecret(enc2)).toBe(plain);

    // Chuỗi rỗng -> null / ""
    expect(encryptSecret("   ")).toBeNull();
    expect(decryptSecret(null)).toBe("");

    // Dữ liệu plaintext cũ (trước migration) vẫn giải mã êm ái
    expect(decryptSecret("https://hooks.zapier.com/hooks/catch/123/abc")).toBe(
      "https://hooks.zapier.com/hooks/catch/123/abc"
    );

    // Bản mã bị sửa đổi (tampered auth tag / ciphertext) trả về chuỗi rỗng an toàn
    const tampered = `${enc1!.slice(0, -2)}AA`;
    expect(decryptSecret(tampered)).toBe("");
  });

  it("sanitizeRichTextHtml không crash RangeError với numeric HTML entities vượt biên Unicode (> 0x10FFFF)", () => {
    const maliciousHex = '<a href="&#x99999999;javascript:alert(1)">Link</a>';
    const maliciousDec = '<a href="&#9999999999;https://example.com">Link2</a>';

    expect(() => sanitizeRichTextHtml(maliciousHex)).not.toThrow();
    expect(() => sanitizeRichTextHtml(maliciousDec)).not.toThrow();

    expect(sanitizeRichTextHtml(maliciousHex)).toBe("<a>Link</a>");
    expect(sanitizeRichTextHtml(maliciousDec)).toContain('href="https://example.com"');
  });

  it("next.config.ts siết CSP enforced (object-src/base-uri/frame-ancestors) và bật CSP Report-Only đầy đủ", async () => {
    const rules = await nextConfig.headers!();
    const globalRule = rules.find((r) => r.source === "/(.*)");
    expect(globalRule).toBeDefined();

    const headerMap = new Map(globalRule!.headers.map((h) => [h.key, h.value]));
    const enforced = headerMap.get("Content-Security-Policy") || "";
    const reportOnly = headerMap.get("Content-Security-Policy-Report-Only") || "";

    expect(enforced).toContain("frame-ancestors 'none'");
    expect(enforced).toContain("object-src 'none'");
    expect(enforced).toContain("base-uri 'self'");

    expect(reportOnly).toContain("default-src 'self'");
    expect(reportOnly).toContain("script-src 'self'");
    expect(reportOnly).toContain("form-action 'self'");
    expect(reportOnly).toContain("object-src 'none'");
  });
});
