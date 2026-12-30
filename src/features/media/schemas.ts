import { z } from "zod";

export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export type AllowedImageMimeType = (typeof ALLOWED_MIME_TYPES)[number];

export const MIME_TO_EXTENSION: Record<AllowedImageMimeType, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

/**
 * Tạo tên file an toàn cho Storage: loại bỏ ký tự lạ, cắt đuôi gốc của người dùng
 * (tránh trường hợp tên file kết thúc bằng `.html` / `.svg` / `.php`) và ép đuôi
 * chuẩn theo MIME đã xác thực bằng magic bytes.
 */
export function buildSafeMediaFilename(
  originalName: string,
  verifiedMime: AllowedImageMimeType
): string {
  const baseOnly = originalName.split(/[\\/]/).pop() || "image";
  const withoutExt = baseOnly.replace(/\.[^.]+$/, "");
  const safeStem = withoutExt
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase()
    .slice(0, 64);
  return `${safeStem || "image"}${MIME_TO_EXTENSION[verifiedMime]}`;
}

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export const mediaUploadSchema = z.object({
  filename: z.string().min(1, "Tên tệp không được để trống"),
  size: z.number().max(MAX_FILE_SIZE_BYTES, "Kích thước tệp không được vượt quá 5MB"),
  type: z.string().refine((val) => (ALLOWED_MIME_TYPES as readonly string[]).includes(val), {
    message: "Chỉ hỗ trợ các định dạng ảnh an toàn: JPEG, PNG, WebP, GIF",
  }),
});

/**
 * Xác định MIME thực tế từ chữ ký nhị phân (magic bytes) phía server
 * để chặn giả mạo Content-Type hoặc upload SVG/HTML chứa mã độc (SEC-02).
 */
export function detectImageMimeFromBytes(buf: Uint8Array): AllowedImageMimeType | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }

  // GIF87a / GIF89a
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return "image/gif";
  }

  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x50 &&
    buf[11] === 0x56
  ) {
    return "image/webp";
  }

  return null;
}
