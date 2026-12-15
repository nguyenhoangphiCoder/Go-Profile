/**
 * Chuyển đường dẫn object trong bucket `public_media` thành URL đầy đủ.
 * URL tuyệt đối (http/https) và đường dẫn tĩnh (/...) được giữ nguyên.
 */
export function resolveMediaUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl) return "";
  if (
    pathOrUrl.startsWith("http://") ||
    pathOrUrl.startsWith("https://") ||
    pathOrUrl.startsWith("/")
  ) {
    return pathOrUrl;
  }
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return `${supabaseUrl}/storage/v1/object/public/public_media/${pathOrUrl}`;
}

/**
 * Kiểm tra URL ảnh có nằm trong whitelist tối ưu của Next.js Image (ảnh nội bộ `/...` hoặc
 * Supabase Storage public) và không phải SVG/GIF/video hay không.
 */
export function isOptimizableImageUrl(src?: string | null): boolean {
  if (!src) return false;
  const clean = src.split("?")[0]?.toLowerCase() ?? "";
  if (
    clean.endsWith(".svg") ||
    clean.endsWith(".gif") ||
    clean.endsWith(".mp4") ||
    clean.endsWith(".webm") ||
    clean.endsWith(".pdf")
  ) {
    return false;
  }
  if (src.startsWith("/")) return true;
  return /^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/object\/public\//i.test(src);
}

/** Danh sách chiều rộng hợp lệ mặc định của Next.js Image Optimizer. */
export type OptimizedImageWidth = 256 | 384 | 640 | 828 | 1080 | 1200 | 1920;

/**
 * Chuyển ảnh Supabase Storage sang đường dẫn `/_next/image` để tự động nén AVIF/WebP,
 * resize đúng kích thước hiển thị và cache trên Vercel Edge CDN (giảm 70–95% dung lượng ảnh).
 */
export function getOptimizedMediaUrl(
  pathOrUrl?: string | null,
  width: OptimizedImageWidth = 1200,
  quality = 75
): string {
  const resolved = resolveMediaUrl(pathOrUrl);
  if (!resolved) return "";
  if (!isOptimizableImageUrl(resolved)) return resolved;
  return `/_next/image?url=${encodeURIComponent(resolved)}&w=${width}&q=${quality}`;
}
