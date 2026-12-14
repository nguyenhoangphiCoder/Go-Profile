import type { PublicPageDTO } from "./types";

function isHttpUrl(val: unknown): val is string {
  return typeof val === "string" && /^https?:\/\//i.test(val.trim());
}

/**
 * Tự động chọn ảnh OG đại diện cho trang công khai khi Admin chưa thiết lập `seo.ogImageUrl`.
 * Ưu tiên ảnh banner/hero đầu tiên trong nội dung trang, sau đó fallback sang logo của Site Shell.
 */
export function resolvePageOgImage(page: PublicPageDTO): string | undefined {
  if (isHttpUrl(page.seo?.ogImageUrl)) {
    return page.seo.ogImageUrl.trim();
  }

  for (const b of page.blocks || []) {
    const p = (b.payload || {}) as Record<string, unknown>;
    const directCandidates = [
      p.imageUrl,
      p.heroImageUrl,
      p.heroBgUrl,
      p.heroPhotoUrl,
      p.backgroundImageUrl,
      p.bannerUrl,
      p.avatarUrl,
    ];
    for (const c of directCandidates) {
      if (isHttpUrl(c)) return c.trim();
    }

    const editorial = p.editorial as Record<string, unknown> | undefined;
    if (editorial) {
      for (const c of [editorial.circlePhotoUrl, editorial.packagingImageUrl, editorial.bg1Url]) {
        if (isHttpUrl(c)) return c.trim();
      }
    }
  }

  const shellLogo = page.site_shell?.settings?.logo_url;
  if (isHttpUrl(shellLogo)) return shellLogo.trim();

  return undefined;
}
