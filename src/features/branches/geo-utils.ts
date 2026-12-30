import type { ParsedBranchCsvRow } from "./types";

/**
 * Chuẩn hóa chuỗi tìm kiếm tiếng Việt không dấu, chữ thường.
 * VD: "320 Ấp Bắc, Tân Phú" -> "320 ap bac, tan phu"
 */
export function normalizeViSearch(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Chuẩn hóa địa chỉ & từ viết tắt tiếng Việt (Quận cũ / Phường cũ / viết tắt Q1..Q12, Q.TB, P.7...)
 * để người dùng tìm theo bất kỳ cách gõ nào cũng khớp chính xác.
 */
export function canonicalizeViAddressSearch(input: string): string {
  const base = normalizeViSearch(input)
    .replace(/[.,/\\\-_()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!base) return "";

  return base
    .replace(/\b(?:quan|q)\s*0?(\d{1,2})\b/g, "quan_$1")
    .replace(/\b(?:phuong|p)\s*0?(\d{1,2})\b/g, "phuong_$1")
    .replace(/\bq\s*tb\b/g, "tan binh")
    .replace(/\bq\s*tp\b/g, "tan phu")
    .replace(/\bq\s*pn\b/g, "phu nhuan")
    .replace(/\bq\s*bt\b/g, "binh thanh")
    .replace(/\bq\s*gv\b/g, "go vap")
    .replace(/\bq\s*td\b/g, "thu duc")
    .replace(/\bq\s*bta\b/g, "binh tan")
    .replace(/\b(?:tp\s*hcm|tphcm|hcm|sai\s*gon)\b/g, "tp hcm")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Kiểm tra 1 chi nhánh có khớp với từ khóa tìm kiếm của khách không:
 * - Ghép cả tên, địa chỉ, phường/khu vực, thành phố, SĐT và từ khóa tìm kiếm ẩn (`search_keywords`).
 * - Hỗ trợ viết tắt (q11, q.10, q.tb, p7...), không dấu, đảo thứ tự từ ("q11 ly nam de").
 * - Tránh khớp nhầm số quận ("q1" không khớp nhầm "quan_10" / "quan_11" / "quan_12").
 */
export function matchesBranchSearch(
  branch: {
    name?: string | null;
    address?: string | null;
    district?: string | null;
    city?: string | null;
    phone?: string | null;
    search_keywords?: string | null;
    searchKeywords?: string | null;
  },
  rawQuery: string
): boolean {
  const canonicalQuery = canonicalizeViAddressSearch(rawQuery);
  if (!canonicalQuery) return true;

  const combined = [
    branch.name || "",
    branch.address || "",
    branch.district || "",
    branch.city || "",
    branch.phone || "",
    branch.search_keywords || branch.searchKeywords || "",
  ].join(" ");

  const canonicalHay = canonicalizeViAddressSearch(combined);
  if (!canonicalHay) return false;

  const hayTokens = canonicalHay.split(" ");
  const queryTokens = canonicalQuery.split(" ").filter(Boolean);

  return queryTokens.every((token) => {
    // Khớp chính xác cho mã quận/phường số (tránh "quan_1" khớp nhầm "quan_11")
    if (/^(?:quan|phuong)_\d{1,2}$/.test(token)) {
      return hayTokens.includes(token);
    }
    return canonicalHay.includes(token);
  });
}

/**
 * Tự động tách tọa độ (lat, lng) từ các định dạng link Google Maps phổ biến:
 * - https://www.google.com/maps/place/.../@10.801234,106.641234,17z/...
 * - ...!3d10.801234!4d106.641234...
 * - https://maps.google.com/?q=10.801234,106.641234
 * - https://maps.google.com/?ll=10.801234,106.641234
 */
export function extractLatLngFromMapsUrl(url?: string | null): { lat: number; lng: number } | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const patterns = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|ll|query)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
  ];

  for (const regex of patterns) {
    const m = trimmed.match(regex);
    if (m) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        return { lat, lng };
      }
    }
  }
  return null;
}

/** Tách một dòng CSV có hỗ trợ dấu ngoặc kép và dấu phẩy bên trong chuỗi. */
function splitCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function toOptionalCoord(raw: string, min: number, max: number): number | null | "invalid" {
  const s = raw.trim().replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < min || n > max) return "invalid";
  return n;
}

export const MAX_CSV_IMPORT_ROWS = 500;

/**
 * Trung hòa CSV Formula Injection (`=CMD|...`, `+HYPERLINK(...)`, `@SUM(...)`, `-2+3`)
 * nhưng vẫn giữ nguyên số điện thoại quốc tế hợp lệ như `+84 779 200 020`.
 */
export function sanitizeCsvCell(raw: string, allowInternationalPhone = false): string {
  const trimmed = raw.replace(/\0/g, "").trim();
  if (!trimmed) return "";
  if (allowInternationalPhone && /^\+\d[\d\s().-]{6,20}$/.test(trimmed)) {
    return trimmed;
  }
  return trimmed.replace(/^[=+\-@\t\r]+/, "").trim();
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Phân tích nội dung CSV/TSV danh sách chi nhánh để xem trước và báo lỗi từng dòng trước khi import.
 * Hỗ trợ tự động ánh xạ tên cột tiếng Việt hoặc tiếng Anh ở dòng tiêu đề.
 */
export function parseBranchesCsv(csvText: string): ParsedBranchCsvRow[] {
  const clean = csvText.replace(/^\uFEFF/, "").trim();
  if (!clean) return [];

  const lines = clean
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  // Tự nhận dấu phân cách (phẩy, chấm phẩy hoặc tab khi copy từ Excel)
  const headerLine = lines[0];
  const delimiter = headerLine.includes("\t")
    ? "\t"
    : headerLine.split(";").length > headerLine.split(",").length
      ? ";"
      : ",";

  const headers = splitCsvLine(headerLine, delimiter).map((h) => normalizeViSearch(h));

  const findCol = (aliases: string[]) =>
    headers.findIndex((h) => aliases.some((a) => h === a || h.includes(a)));

  const idxCode = findCol(["code", "ma"]);
  const idxName = findCol(["name", "ten", "chi nhanh", "cua hang"]);
  const idxAddress = findCol(["address", "dia chi"]);
  const idxDistrict = findCol(["district", "quan", "huyen"]);
  const idxCity = findCol(["city", "thanh pho", "tinh"]);
  const idxPhone = findCol(["phone", "sdt", "dien thoai", "hotline"]);
  const idxHours = findCol(["hours", "gio", "mo cua"]);
  const idxMaps = findCol(["maps_url", "maps", "google map", "link"]);
  const idxLat = findCol(["lat", "vi do"]);
  const idxLng = findCol(["lng", "lon", "kinh do"]);
  const idxSearchKeywords = findCol([
    "search_keywords",
    "search keywords",
    "tu khoa",
    "quan cu",
    "dia chi cu",
  ]);

  const rows: ParsedBranchCsvRow[] = [];
  const maxLines = Math.min(lines.length, MAX_CSV_IMPORT_ROWS + 1);

  for (let i = 1; i < maxLines; i++) {
    const cols = splitCsvLine(lines[i], delimiter);
    const get = (idx: number) => (idx >= 0 && idx < cols.length ? cols[idx].trim() : "");

    const name = sanitizeCsvCell(get(idxName));
    const address = sanitizeCsvCell(get(idxAddress));
    const district = sanitizeCsvCell(get(idxDistrict));
    const city = sanitizeCsvCell(get(idxCity)) || "TP.HCM";
    const phone = sanitizeCsvCell(get(idxPhone), true);
    const hours = sanitizeCsvCell(get(idxHours));
    const mapsUrl = get(idxMaps).replace(/\0/g, "").trim();
    const code = sanitizeCsvCell(get(idxCode));
    const searchKeywords = sanitizeCsvCell(get(idxSearchKeywords));

    const parsedLat = idxLat >= 0 ? toOptionalCoord(get(idxLat), -90, 90) : null;
    const parsedLng = idxLng >= 0 ? toOptionalCoord(get(idxLng), -180, 180) : null;

    let lat: number | null = parsedLat === "invalid" ? null : parsedLat;
    let lng: number | null = parsedLng === "invalid" ? null : parsedLng;

    const mapsUrlInvalid = Boolean(mapsUrl) && !isSafeHttpUrl(mapsUrl);

    // Nếu thiếu lat/lng nhưng có link Google Maps hợp lệ -> tự tách tọa độ
    if ((lat === null || lng === null) && mapsUrl && !mapsUrlInvalid) {
      const extracted = extractLatLngFromMapsUrl(mapsUrl);
      if (extracted) {
        lat = extracted.lat;
        lng = extracted.lng;
      }
    }

    const errors: string[] = [];
    if (!name) errors.push("Thiếu tên chi nhánh");
    if (!address) errors.push("Thiếu địa chỉ");
    if (mapsUrlInvalid) errors.push("Link Google Maps phải bắt đầu bằng https://");
    if (parsedLat === "invalid") errors.push("Vĩ độ (lat) không hợp lệ");
    if (parsedLng === "invalid") errors.push("Kinh độ (lng) không hợp lệ");

    rows.push({
      lineNumber: i + 1,
      code,
      name,
      address,
      district,
      city,
      phone,
      hours,
      mapsUrl,
      lat,
      lng,
      searchKeywords: searchKeywords || undefined,
      error: errors.length > 0 ? errors.join("; ") : undefined,
    });
  }

  return rows;
}
