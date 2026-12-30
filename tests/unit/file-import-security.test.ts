import { describe, expect, it } from "vitest";
import { buildSafeMediaFilename } from "@/features/media/schemas";
import { parseBranchesCsv, sanitizeCsvCell } from "@/features/branches/geo-utils";

describe("File Upload & Import Security Guards", () => {
  it("forces canonical image extension from verified MIME and strips dangerous extensions", () => {
    expect(buildSafeMediaFilename("evil.html", "image/png")).toBe("evil.png");
    expect(buildSafeMediaFilename("xss.svg", "image/jpeg")).toBe("xss.jpg");
    expect(buildSafeMediaFilename("../../etc/passwd.php", "image/webp")).toBe("passwd.webp");
    expect(buildSafeMediaFilename("Banner Khuyến Mãi (2026).PNG", "image/gif")).toBe(
      "banner_khuy_n_m_i_2026.gif"
    );
  });

  it("neutralizes CSV Formula Injection while keeping valid international phone numbers", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("CMD|' /C calc'!A0");
    expect(sanitizeCsvCell('+HYPERLINK("http://evil.com")')).toBe('HYPERLINK("http://evil.com")');
    expect(sanitizeCsvCell("@SUM(1+1)")).toBe("SUM(1+1)");
    expect(sanitizeCsvCell("-2+3")).toBe("2+3");
    expect(sanitizeCsvCell("+84 779 200 020", true)).toBe("+84 779 200 020");
  });

  it("rejects javascript: and data: URLs in branch CSV import", () => {
    const csv = [
      "name,address,district,maps_url,phone",
      "=Gờ Cafe,123 Đường A,Quận 1,javascript:alert(1),+84 779 200 020",
      "Gờ Cafe 2,456 Đường B,Quận 3,https://maps.google.com/?q=10.77,106.69,0901234567",
    ].join("\n");

    const rows = parseBranchesCsv(csv);
    expect(rows).toHaveLength(2);
    expect(rows[0]?.name).toBe("Gờ Cafe");
    expect(rows[0]?.phone).toBe("+84 779 200 020");
    expect(rows[0]?.error).toContain("https://");
    expect(rows[1]?.error).toBeUndefined();
  });
});
