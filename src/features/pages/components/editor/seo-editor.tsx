"use client";

import Image from "next/image";
import { Globe, Share2, Sparkles } from "lucide-react";
import type { PageKind, PageSeoConfig } from "../../types";
import { MediaPickerField } from "@/components/admin/media-picker-field";
import { Select } from "@/components/ui/select";
import { resolveDisplayDomain } from "@/lib/site-origin";

interface SeoEditorProps {
  pageKind?: PageKind;
  seo: PageSeoConfig;
  onChange: (seo: PageSeoConfig) => void;
  siteShellId?: string | null;
  availableShells?: { id: string; name: string; isDefault: boolean }[];
  onChangeSiteShell?: (shellId: string | null) => void;
  canEdit?: boolean;
  availableMedia: { id: string; originalFilename: string | null; publicUrl: string | null }[];
  onMediaAdded?: (newMedia: {
    id: string;
    originalFilename: string | null;
    publicUrl: string | null;
  }) => void;
}

export function SeoEditor({
  pageKind = "profile",
  seo,
  onChange,
  siteShellId,
  availableShells = [],
  onChangeSiteShell,
  canEdit = true,
  availableMedia,
  onMediaAdded,
}: SeoEditorProps) {
  const selectedMedia = availableMedia.find((m) => m.id === seo.ogImageMediaId);

  const metaTitle = seo.metaTitle || "";
  const metaDescription = seo.metaDescription || "";
  const showFooterBadge = seo.showFooterBadge !== false;
  const footerBadgeText = seo.footerBadgeText || "";
  const showSiteShell = seo.showSiteShell !== false;
  const allowGoogleIndex = seo.noIndex !== true;
  const displayDomain = resolveDisplayDomain();

  return (
    <div className="space-y-6">
      {/* Riêng Landing Page: bật/tắt & chọn Bộ Menu / Site Shell */}
      {pageKind === "landing" && (
        <div className="p-4 rounded-2xl border border-border bg-card space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold text-foreground">
                Thanh Menu &amp; Footer (Site Shell)
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Hiển thị Navbar 2 cấp, Footer và nút liên hệ nổi cấu hình tại Cấu hình Website. Tắt
                nếu đây là trang chiến dịch độc lập.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showSiteShell}
              onClick={() => onChange({ ...seo, showSiteShell: !showSiteShell })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                showSiteShell ? "bg-primary" : "bg-muted-foreground/30"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-background shadow-xs transition-transform ${
                  showSiteShell ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {showSiteShell && availableShells.length > 0 && onChangeSiteShell && (
            <div className="pt-2.5 border-t border-border/60 space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">
                Bộ Menu / Website áp dụng cho trang này
              </label>
              <Select
                value={siteShellId || ""}
                disabled={!canEdit}
                onChange={(val) => onChangeSiteShell(val || null)}
                className="w-full"
                options={[
                  {
                    value: "",
                    label: `Theo mặc định (${
                      availableShells.find((s) => s.isDefault)?.name || availableShells[0]?.name
                    })`,
                  },
                  ...availableShells.map((s) => ({
                    value: s.id,
                    label: s.isDefault ? `${s.name} (Mặc định)` : s.name,
                  })),
                ]}
              />
              <p className="text-[11px] text-muted-foreground">
                Chọn bộ Menu riêng giúp 2 dự án / thương hiệu trong cùng Workspace hiển thị thanh
                Menu &amp; Footer hoàn toàn độc lập.
              </p>
            </div>
          )}
        </div>
      )}
      {/* Công tắc Bật/Tắt hiển thị trên Google (Index / Noindex) */}
      <div className="p-4 rounded-2xl border border-border bg-card space-y-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-foreground">
              Hiển thị trên tìm kiếm Google (SEO Index)
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Bật để Google lập chỉ mục và đưa trang vào <code>sitemap.xml</code>. Tắt nếu muốn ẩn
              trang phụ khỏi kết quả tìm kiếm &amp; Sitelinks Google.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            disabled={!canEdit}
            aria-checked={allowGoogleIndex}
            onClick={() => onChange({ ...seo, noIndex: allowGoogleIndex })}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
              allowGoogleIndex ? "bg-primary" : "bg-muted-foreground/30"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-background shadow-xs transition-transform ${
                allowGoogleIndex ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
        {!allowGoogleIndex && (
          <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5">
            Trang này đang đặt <code>noindex</code> — vẫn truy cập bình thường bằng đường link, nhưng
            sẽ tự ẩn khỏi <code>sitemap.xml</code> và kết quả Google sau khi xuất bản.
          </p>
        )}
      </div>

      {/* Nhãn chân trang (Footer Tag) */}
      <div className="p-4 rounded-2xl border border-border bg-card space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-foreground">Nhãn chân trang (Footer Tag)</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Bật/tắt hoặc đổi nội dung thẻ thương hiệu hiển thị ở cuối trang hồ sơ.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showFooterBadge}
            onClick={() => onChange({ ...seo, showFooterBadge: !showFooterBadge })}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              showFooterBadge ? "bg-primary" : "bg-muted-foreground/30"
            }`}
            title={showFooterBadge ? "Đang bật — bấm để ẩn" : "Đang tắt — bấm để hiện"}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-background shadow-xs transition-transform ${
                showFooterBadge ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {showFooterBadge && (
          <div className="space-y-1.5 pt-1 border-t border-border/60">
            <label
              htmlFor="footer-badge-text"
              className="text-xs font-semibold text-foreground block"
            >
              Nội dung nhãn chân trang
            </label>
            <input
              id="footer-badge-text"
              type="text"
              maxLength={60}
              placeholder="Mặc định: GỜ CÀFÊ"
              value={footerBadgeText}
              onChange={(e) => onChange({ ...seo, footerBadgeText: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        )}
      </div>

      <div>
        <h3 className="text-sm font-bold text-foreground">Cài đặt SEO & Chia sẻ Mạng xã hội</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Tối ưu hóa hiển thị khi tìm kiếm trên Google và khi chia sẻ liên kết lên Facebook, Zalo,
          Telegram.
        </p>
      </div>

      <div className="space-y-4">
        {/* Meta Title */}
        <div className="p-4 rounded-2xl border border-border bg-card space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-foreground">
              Tiêu đề SEO (Meta Title)
            </label>
            <span
              className={`text-[11px] font-mono ${
                metaTitle.length > 60
                  ? "text-amber-500 font-bold"
                  : metaTitle.length >= 40
                    ? "text-emerald-500"
                    : "text-muted-foreground"
              }`}
            >
              {metaTitle.length}/60 ký tự
            </span>
          </div>
          <input
            type="text"
            placeholder="Mặc định lấy theo tiêu đề trang..."
            value={metaTitle}
            onChange={(e) => onChange({ ...seo, metaTitle: e.target.value })}
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <p className="text-[11px] text-muted-foreground">
            Khuyến nghị từ 50-60 ký tự để không bị cắt bớt trên kết quả tìm kiếm của Google.
          </p>
        </div>

        {/* Meta Description */}
        <div className="p-4 rounded-2xl border border-border bg-card space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-foreground">
              Mô tả SEO (Meta Description)
            </label>
            <span
              className={`text-[11px] font-mono ${
                metaDescription.length > 160
                  ? "text-amber-500 font-bold"
                  : metaDescription.length >= 100
                    ? "text-emerald-500"
                    : "text-muted-foreground"
              }`}
            >
              {metaDescription.length}/160 ký tự
            </span>
          </div>
          <textarea
            rows={3}
            placeholder="Tóm tắt ngắn gọn nội dung trang hồ sơ khi hiển thị trên công cụ tìm kiếm và mạng xã hội..."
            value={metaDescription}
            onChange={(e) => onChange({ ...seo, metaDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <p className="text-[11px] text-muted-foreground">
            Khuyến nghị từ 120-160 ký tự mô tả hấp dẫn để tăng tỷ lệ click (CTR).
          </p>
        </div>

        {/* OG Image */}
        <div className="p-4 rounded-2xl border border-border bg-card space-y-2.5">
          <MediaPickerField
            label="Ảnh đại diện khi chia sẻ (OG Image)"
            mediaId={seo.ogImageMediaId}
            mediaUrl={seo.ogImageUrl || selectedMedia?.publicUrl}
            onChange={(mId, mUrl) =>
              onChange({
                ...seo,
                ogImageMediaId: mId || undefined,
                ogImageUrl: mUrl || undefined,
              })
            }
            availableMedia={availableMedia}
            onMediaAdded={onMediaAdded}
            aspectHint="standard"
            cropAspect="2:1"
            helpText="Khuyến nghị: 1200 × 630 px"
          />
          <p className="text-[11px] text-muted-foreground">
            Kích thước chuẩn kiến nghị: 1200 × 630 px (tỷ lệ 1.91:1) để hiển thị sắc nét nhất trên
            Facebook và Zalo.
          </p>
        </div>
      </div>

      {/* Visual Live Previews */}
      <div className="space-y-4 pt-2 border-t border-border/60">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h4 className="text-xs font-bold text-foreground">Mô phỏng hiển thị thực tế</h4>
        </div>

        {/* Google Search Snippet Simulation */}
        <div className="p-4 rounded-2xl border border-border/80 bg-white dark:bg-slate-900 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2 min-w-0">
              <Globe className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span className="font-medium truncate">{displayDomain}</span>
            </div>
            {!allowGoogleIndex && (
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[10px] font-semibold shrink-0">
                Đang ẩn khỏi Google
              </span>
            )}
          </div>
          <div className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer truncate">
            {metaTitle || "Gờ Cafe - Cà phê chuẩn gu"}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
            {metaDescription ||
              "Khám phá các liên kết đặt hàng, kênh mạng xã hội và thông tin chính thức của Gờ Cafe."}
          </div>
        </div>

        {/* Social Card Simulation */}
        <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
          <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 border-b border-border/50 text-[11px] text-muted-foreground">
            <Share2 className="w-3.5 h-3.5" />
            <span>Mô phỏng chia sẻ Facebook / Zalo</span>
          </div>
          {selectedMedia?.publicUrl ? (
            <div className="relative w-full aspect-1.91/1 bg-muted">
              <Image
                src={selectedMedia.publicUrl}
                alt="OG Preview"
                fill
                className="object-cover"
                unoptimized
                loading="lazy"
              />
            </div>
          ) : (
            <div className="w-full aspect-1.91/1 bg-slate-800 flex items-center justify-center text-slate-400 text-xs">
              Ảnh xem trước mặc định (1200×630)
            </div>
          )}
          <div className="p-3 bg-card border-t border-border/40 space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground block">
              {displayDomain.toUpperCase()}
            </span>
            <div className="text-xs font-bold text-foreground truncate">
              {metaTitle || "Gờ Cafe - Cà phê chuẩn gu"}
            </div>
            <div className="text-[11px] text-muted-foreground line-clamp-1">
              {metaDescription || "Hệ thống liên kết và thông tin của Gờ Cafe."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
