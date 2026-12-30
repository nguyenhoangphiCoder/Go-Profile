import { normalizeViSearch } from "./geo-utils";

/**
 * Bảng ánh xạ chuẩn các Phường mới TP.HCM (sau sáp nhập 2025) → Quận quen thuộc.
 * Key được chuẩn hóa không dấu, chữ thường, đã bỏ tiền tố "phuong".
 */
const HCM_WARD_TO_DISTRICT: Record<string, string> = {
  // Quận 1
  "sai gon": "Quận 1",
  "ben thanh": "Quận 1",
  "cau ong lanh": "Quận 1",
  "tan dinh": "Quận 1",

  // Quận 3
  "ban co": "Quận 3",
  "xuan hoa": "Quận 3",
  "nhieu loc": "Quận 3",

  // Quận 4
  "xom chieu": "Quận 4",
  "khanh hoi": "Quận 4",
  "vinh hoi": "Quận 4",

  // Quận 5
  "cho quan": "Quận 5",
  "an dong": "Quận 5",
  "cho lon": "Quận 5",

  // Quận 6
  "binh tay": "Quận 6",
  "binh tien": "Quận 6",
  "binh phu": "Quận 6",
  "phu lam": "Quận 6",

  // Quận 7
  "tan thuan": "Quận 7",
  "phu thuan": "Quận 7",
  "tan my": "Quận 7",
  "tan hung": "Quận 7",

  // Quận 8
  "chanh hung": "Quận 8",
  "phu dinh": "Quận 8",
  "binh dong": "Quận 8",

  // Quận 10
  "dien hong": "Quận 10",
  "vuon lai": "Quận 10",
  "hoa hung": "Quận 10",

  // Quận 11
  "minh phung": "Quận 11",
  "binh thoi": "Quận 11",
  "hoa binh": "Quận 11",
  "phu tho": "Quận 11",

  // Quận 12
  "dong hung thuan": "Quận 12",
  "trung my tay": "Quận 12",
  "tan thoi hiep": "Quận 12",
  "thoi an": "Quận 12",
  "an phu dong": "Quận 12",

  // Quận Bình Thạnh
  "gia dinh": "Quận Bình Thạnh",
  "binh thanh": "Quận Bình Thạnh",
  "binh loi trung": "Quận Bình Thạnh",
  "thanh my tay": "Quận Bình Thạnh",
  "binh quoi": "Quận Bình Thạnh",

  // Quận Phú Nhuận
  "duc nhuan": "Quận Phú Nhuận",
  "cau kieu": "Quận Phú Nhuận",
  "phu nhuan": "Quận Phú Nhuận",

  // Quận Tân Bình
  "tan son hoa": "Quận Tân Bình",
  "tan son nhat": "Quận Tân Bình",
  "tan hoa": "Quận Tân Bình",
  "bay hien": "Quận Tân Bình",
  "tan binh": "Quận Tân Bình",
  "tan son": "Quận Tân Bình",

  // Quận Tân Phú
  "tay thanh": "Quận Tân Phú",
  "tan son nhi": "Quận Tân Phú",
  "phu tho hoa": "Quận Tân Phú",
  "tan phu": "Quận Tân Phú",
  "phu thanh": "Quận Tân Phú",

  // Quận Gò Vấp
  "hanh thong": "Quận Gò Vấp",
  "an nhon": "Quận Gò Vấp",
  "go vap": "Quận Gò Vấp",
  "an hoi dong": "Quận Gò Vấp",
  "thong tay hoi": "Quận Gò Vấp",
  "an hoi tay": "Quận Gò Vấp",

  // Quận Bình Tân
  "an lac": "Quận Bình Tân",
  "binh tan": "Quận Bình Tân",
  "tan tao": "Quận Bình Tân",
  "binh tri dong": "Quận Bình Tân",
  "binh hung hoa": "Quận Bình Tân",

  // TP. Thủ Đức
  "hiep binh": "TP. Thủ Đức",
  "thu duc": "TP. Thủ Đức",
  "tam binh": "TP. Thủ Đức",
  "linh xuan": "TP. Thủ Đức",
  "tang nhon phu": "TP. Thủ Đức",
  "long binh": "TP. Thủ Đức",
  "long phuoc": "TP. Thủ Đức",
  "long truong": "TP. Thủ Đức",
  "cat lai": "TP. Thủ Đức",
  "binh trung": "TP. Thủ Đức",
  "phuoc long": "TP. Thủ Đức",
  "an khanh": "TP. Thủ Đức",
};

const NAMED_DISTRICTS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(?:quan|q\.?)\s*binh\s*thanh\b|\bq\.?\s*bt\b/, label: "Quận Bình Thạnh" },
  { pattern: /\b(?:quan|q\.?)\s*binh\s*tan\b|\bq\.?\s*bta\b/, label: "Quận Bình Tân" },
  { pattern: /\b(?:quan|q\.?)\s*phu\s*nhuan\b|\bq\.?\s*pn\b/, label: "Quận Phú Nhuận" },
  { pattern: /\b(?:quan|q\.?)\s*tan\s*binh\b|\bq\.?\s*tb\b/, label: "Quận Tân Bình" },
  { pattern: /\b(?:quan|q\.?)\s*tan\s*phu\b|\bq\.?\s*tp\b/, label: "Quận Tân Phú" },
  { pattern: /\b(?:quan|q\.?)\s*go\s*vap\b|\bq\.?\s*gv\b/, label: "Quận Gò Vấp" },
  {
    pattern: /\b(?:tp\.?|thanh\s*pho|quan|q\.?)\s*thu\s*duc\b|\bq\.?\s*td\b/,
    label: "TP. Thủ Đức",
  },
  { pattern: /\b(?:huyen|h\.?)\s*binh\s*chanh\b/, label: "Huyện Bình Chánh" },
  { pattern: /\b(?:huyen|h\.?)\s*nha\s*be\b/, label: "Huyện Nhà Bè" },
  { pattern: /\b(?:huyen|h\.?)\s*hoc\s*mon\b/, label: "Huyện Hóc Môn" },
  { pattern: /\b(?:huyen|h\.?)\s*cu\s*chi\b/, label: "Huyện Củ Chi" },
  { pattern: /\b(?:huyen|h\.?)\s*can\s*gio\b/, label: "Huyện Cần Giờ" },
];

/**
 * Tách tên Quận chuẩn từ chuỗi tự do (VD: "Quận 10", "Q.5", "Q.TB", "Quận Bình Thạnh").
 */
export function extractCanonicalDistrict(input?: string | null): string | null {
  if (!input) return null;
  const norm = normalizeViSearch(input).replace(/[,;/()]+/g, " ");
  if (!norm) return null;

  const numMatch = norm.match(/\b(?:quan|q\.?)\s*0?(\d{1,2})\b/);
  if (numMatch) {
    const num = Number(numMatch[1]);
    if (num >= 1 && num <= 12) return `Quận ${num}`;
  }

  for (const item of NAMED_DISTRICTS) {
    if (item.pattern.test(norm)) return item.label;
  }

  return null;
}

/**
 * Xác định Quận chuẩn để gom nhóm & lọc chi nhánh trong dropdown:
 * 1. Nếu `district` đã ghi rõ Quận -> chuẩn hóa và trả về.
 * 2. Ánh xạ `district` (tên Phường mới TP.HCM) -> Quận tương ứng.
 * 3. Fallback đọc từ `search_keywords` / `searchKeywords` hoặc `address`.
 * 4. Nếu vẫn không khớp (tỉnh/khu vực khác) -> giữ nguyên `district` đã chuẩn hóa hoa/thường.
 */
export function resolveBranchFilterDistrict(branch: {
  district?: string | null;
  address?: string | null;
  search_keywords?: string | null;
  searchKeywords?: string | null;
}): string {
  const rawDistrict = branch.district?.trim() || "";

  // 1. Trường district đã chứa tên Quận tường minh
  const directDistrict = extractCanonicalDistrict(rawDistrict);
  if (directDistrict) return directDistrict;

  // 2. Ánh xạ tên Phường mới TP.HCM -> Quận
  if (rawDistrict) {
    const wardKey = normalizeViSearch(rawDistrict)
      .replace(/^(?:phuong|p\.?)\s+/, "")
      .trim();
    if (wardKey && HCM_WARD_TO_DISTRICT[wardKey]) {
      return HCM_WARD_TO_DISTRICT[wardKey];
    }
  }

  // 3. Fallback từ search_keywords hoặc address
  const fromKeywords = extractCanonicalDistrict(branch.search_keywords ?? branch.searchKeywords);
  if (fromKeywords) return fromKeywords;

  const fromAddress = extractCanonicalDistrict(branch.address);
  if (fromAddress) return fromAddress;

  // 4. Giữ nguyên district gốc (viết hoa chữ cái đầu nếu đang viết thường "phường ...")
  if (!rawDistrict) return "";
  if (/^phường\s/i.test(rawDistrict)) {
    return `Phường ${rawDistrict.slice(7).trim()}`;
  }
  return rawDistrict;
}

/**
 * Sắp xếp danh sách Quận tự nhiên:
 * - Quận số trước theo thứ tự số học (Quận 1 -> Quận 3 -> Quận 5 -> Quận 10 -> Quận 11)
 * - Quận chữ / TP. Thủ Đức / Huyện tiếp theo theo bảng chữ cái tiếng Việt
 * - Các nhãn khu vực/phường khác ở cuối
 */
export function compareDistrictLabels(a: string, b: string): number {
  const numA = a.match(/^Quận\s+(\d{1,2})$/i);
  const numB = b.match(/^Quận\s+(\d{1,2})$/i);

  if (numA && numB) return Number(numA[1]) - Number(numB[1]);
  if (numA) return -1;
  if (numB) return 1;

  const isDistrictA = /^(?:Quận|TP\.|Huyện)\s/i.test(a);
  const isDistrictB = /^(?:Quận|TP\.|Huyện)\s/i.test(b);
  if (isDistrictA && !isDistrictB) return -1;
  if (!isDistrictA && isDistrictB) return 1;

  return a.localeCompare(b, "vi");
}
