"use client";

import type { Dispatch, SetStateAction } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { FONT_IDS, FONT_LABELS, FONT_STACKS, type FontId } from "@/config/theme-tokens";
import { Select } from "@/components/ui/select";
import type {
  SiteFooterColumn,
  SiteFooterLayout,
  SiteFooterPadding,
  SiteSocialColorMode,
  SiteSocialDisplayStyle,
  SiteSocialPlacement,
} from "../types";

export interface SiteFooterTabProps {
  canEdit: boolean;
  isPending: boolean;
  siteName: string;
  availablePages: {
    id: string;
    internalName: string;
    primarySlug: string;
    status: "published" | "unpublished";
  }[];
  footerBgColor: string;
  setFooterBgColor: (val: string) => void;
  footerTextColor: string;
  setFooterTextColor: (val: string) => void;
  footerAccentColor: string;
  setFooterAccentColor: (val: string) => void;
  footerLayout: SiteFooterLayout;
  setFooterLayout: (val: SiteFooterLayout) => void;
  footerPadding: SiteFooterPadding;
  setFooterPadding: (val: SiteFooterPadding) => void;
  footerFont: FontId;
  setFooterFont: (val: FontId) => void;
  footerFontSize: number;
  setFooterFontSize: (val: number) => void;
  footerShowLogo: boolean;
  setFooterShowLogo: (val: boolean) => void;
  footerColumns: SiteFooterColumn[];
  setFooterColumns: Dispatch<SetStateAction<SiteFooterColumn[]>>;
  socialDisplayStyle: SiteSocialDisplayStyle;
  setSocialDisplayStyle: (val: SiteSocialDisplayStyle) => void;
  socialColorMode: SiteSocialColorMode;
  setSocialColorMode: (val: SiteSocialColorMode) => void;
  socialPlacement: SiteSocialPlacement;
  setSocialPlacement: (val: SiteSocialPlacement) => void;
  socialColumnIndex: number;
  setSocialColumnIndex: (val: number) => void;
  socialHeading: string;
  setSocialHeading: (val: string) => void;
  socialFacebook: string;
  setSocialFacebook: (val: string) => void;
  socialTiktok: string;
  setSocialTiktok: (val: string) => void;
  socialInstagram: string;
  setSocialInstagram: (val: string) => void;
  socialShopee: string;
  setSocialShopee: (val: string) => void;
  socialYoutube: string;
  setSocialYoutube: (val: string) => void;
  copyrightText: string;
  setCopyrightText: (val: string) => void;
  onSaveSettings: () => void;
}

const FOOTER_THEME_PRESETS = [
  { name: "Kem Gờ", bg: "#F8F7F4", text: "#111111", accent: "#B88A44" },
  { name: "Đen sang trọng", bg: "#111111", text: "#FFFFFF", accent: "#B88A44" },
  { name: "Trắng tối giản", bg: "#FFFFFF", text: "#111111", accent: "#111111" },
  { name: "Nâu Espresso", bg: "#2C1E16", text: "#F7EFE5", accent: "#D4A373" },
  { name: "Xanh Rừng", bg: "#132A23", text: "#F2F7F5", accent: "#C9A25B" },
  { name: "Xanh Navy", bg: "#0F172A", text: "#F8FAFC", accent: "#38BDF8" },
  { name: "Đỏ Burgundy", bg: "#3A1219", text: "#FDF2F4", accent: "#E5B869" },
  { name: "Xám Khói", bg: "#F1F5F9", text: "#0F172A", accent: "#B88A44" },
] as const;

export function SiteFooterTab({
  canEdit,
  isPending,
  siteName,
  availablePages,
  footerBgColor,
  setFooterBgColor,
  footerTextColor,
  setFooterTextColor,
  footerAccentColor,
  setFooterAccentColor,
  footerLayout,
  setFooterLayout,
  footerPadding,
  setFooterPadding,
  footerFont,
  setFooterFont,
  footerFontSize,
  setFooterFontSize,
  footerShowLogo,
  setFooterShowLogo,
  footerColumns,
  setFooterColumns,
  socialDisplayStyle,
  setSocialDisplayStyle,
  socialColorMode,
  setSocialColorMode,
  socialPlacement,
  setSocialPlacement,
  socialColumnIndex,
  setSocialColumnIndex,
  socialHeading,
  setSocialHeading,
  socialFacebook,
  setSocialFacebook,
  socialTiktok,
  setSocialTiktok,
  socialInstagram,
  setSocialInstagram,
  socialShopee,
  setSocialShopee,
  socialYoutube,
  setSocialYoutube,
  copyrightText,
  setCopyrightText,
  onSaveSettings,
}: SiteFooterTabProps) {
  return (
    <div className="space-y-5 max-w-4xl">
      {/* Gợi ý đường dẫn nội bộ cho tất cả ô link trong Footer */}
      <datalist id="site-footer-internal-links">
        {availablePages
          .filter((p) => p.status === "published")
          .map((p) => (
            <option key={p.id} value={`/${p.primarySlug}`}>
              {p.internalName}
            </option>
          ))}
      </datalist>

      {/* 1. GIAO DIỆN & XEM TRƯỚC FOOTER */}
      <div className="p-5 rounded-2xl border border-border/80 bg-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Giao diện &amp; Bố cục Chân trang (Footer)
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Chọn nhanh phong cách hoặc tùy chỉnh màu sắc, font chữ, khoảng đệm theo thương hiệu.
            </p>
          </div>
          {canEdit && (
            <div className="flex flex-wrap items-center gap-1.5">
              {FOOTER_THEME_PRESETS.map((preset) => {
                const active =
                  footerBgColor.toLowerCase() === preset.bg.toLowerCase() &&
                  footerTextColor.toLowerCase() === preset.text.toLowerCase();
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setFooterBgColor(preset.bg);
                      setFooterTextColor(preset.text);
                      setFooterAccentColor(preset.accent);
                    }}
                    style={{ backgroundColor: preset.bg, color: preset.text }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-all hover:opacity-90 ${
                      active ? "ring-2 ring-amber-500 border-amber-500" : "border-black/15"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                      style={{ backgroundColor: preset.accent }}
                    />
                    <span>{preset.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 min-w-0">
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Kiểu bố cục
            </label>
            <Select
              value={footerLayout}
              disabled={!canEdit}
              onChange={(val) => setFooterLayout(val as SiteFooterLayout)}
              className="w-full"
              options={[
                { value: "columns", label: "Đa cột (1–4 cột)" },
                { value: "centered", label: "Căn giữa tối giản" },
              ]}
            />
          </div>
          <div className="sm:col-span-6 min-w-0">
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Độ thoáng (Padding)
            </label>
            <Select
              value={footerPadding}
              disabled={!canEdit}
              onChange={(val) => setFooterPadding(val as SiteFooterPadding)}
              className="w-full"
              options={[
                { value: "compact", label: "Gọn" },
                { value: "default", label: "Chuẩn" },
                { value: "spacious", label: "Rộng thoáng" },
              ]}
            />
          </div>
          <div className="sm:col-span-8 min-w-0">
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Font chữ Footer
            </label>
            <Select
              value={footerFont}
              disabled={!canEdit}
              onChange={(val) => setFooterFont(val as FontId)}
              className="w-full"
              options={FONT_IDS.map((f) => ({ value: f, label: FONT_LABELS[f] }))}
            />
          </div>
          <div className="sm:col-span-4 min-w-0">
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Cỡ chữ ({footerFontSize}px)
            </label>
            <input
              type="number"
              min={12}
              max={16}
              disabled={!canEdit}
              value={footerFontSize}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (!isNaN(n)) setFooterFontSize(Math.max(12, Math.min(16, n)));
              }}
              className="w-full h-9 px-3 text-xs font-mono rounded-xl border border-input bg-background"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(
            [
              { label: "Màu nền Footer", val: footerBgColor, set: setFooterBgColor },
              { label: "Màu chữ nội dung", val: footerTextColor, set: setFooterTextColor },
              { label: "Màu tiêu đề cột", val: footerAccentColor, set: setFooterAccentColor },
            ] as const
          ).map(({ label, val, set }) => (
            <div key={label} className="space-y-1">
              <label className="block text-[11px] font-semibold text-muted-foreground">
                {label}
              </label>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-input bg-background">
                <input
                  type="color"
                  disabled={!canEdit}
                  value={/^#[0-9a-f]{6}$/i.test(val) ? val : "#111111"}
                  onChange={(e) => set(e.target.value)}
                  className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  value={val}
                  onChange={(e) => set(e.target.value)}
                  className="w-full text-xs font-mono bg-transparent focus:outline-hidden"
                />
              </div>
            </div>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={footerShowLogo}
            disabled={!canEdit}
            onChange={(e) => setFooterShowLogo(e.target.checked)}
            className="w-4 h-4 accent-foreground"
          />
          <span>Hiển thị Logo thương hiệu phía trên chân trang</span>
        </label>

        {/* Live Mini-Footer Preview */}
        <div
          className="rounded-2xl border border-border/80 p-5 space-y-4 overflow-hidden"
          style={{
            backgroundColor: footerBgColor || "#F8F7F4",
            color: footerTextColor || "#111111",
            fontFamily: FONT_STACKS[footerFont],
          }}
        >
          {footerShowLogo && (
            <div
              className={`flex items-center gap-2 text-xs font-bold ${
                footerLayout === "centered" ? "justify-center" : ""
              }`}
            >
              <span>● {siteName || "GỜ CAFÉ"}</span>
            </div>
          )}
          {footerLayout === "centered" ? (
            <div className="text-center space-y-2 text-[11px] opacity-85">
              <p className="line-clamp-2">
                {footerColumns[0]?.description || "Thông tin thương hiệu..."}
              </p>
              <div className="flex flex-wrap justify-center gap-3 font-medium">
                {footerColumns
                  .flatMap((c) => c.links || [])
                  .slice(0, 5)
                  .map((l, idx) => (
                    <span key={idx}>{l.label || "Liên kết"}</span>
                  ))}
              </div>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-4 ${
                footerColumns.length === 2
                  ? "sm:grid-cols-2"
                  : footerColumns.length === 3
                    ? "sm:grid-cols-3"
                    : footerColumns.length >= 4
                      ? "sm:grid-cols-4"
                      : ""
              }`}
            >
              {footerColumns.map((c, idx) => (
                <div key={idx} className="space-y-1 min-w-0">
                  <div
                    className="text-[10px] font-bold uppercase tracking-wider truncate"
                    style={{ color: footerAccentColor || "#B88A44" }}
                  >
                    {c.title || `Cột ${idx + 1}`}
                  </div>
                  {c.description && (
                    <p className="text-[11px] opacity-75 line-clamp-2 whitespace-pre-line">
                      {c.description}
                    </p>
                  )}
                  {(c.links || []).slice(0, 3).map((l, i) => (
                    <div key={i} className="text-[11px] opacity-80 truncate">
                      {l.label || "Liên kết"}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
          <div className="pt-3 border-t border-current/15 flex items-center justify-between text-[10px] opacity-70">
            <span>{copyrightText || `© ${new Date().getFullYear()} ${siteName || "Gờ Café"}`}</span>
            <span>Xem trước Footer</span>
          </div>
        </div>
      </div>

      {/* 2. CÁC CỘT NỘI DUNG FOOTER (TỐI ĐA 4 CỘT) */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-foreground">
            Nội dung các cột Footer ({footerColumns.length}/4 cột)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Có thể thêm tới 4 cột, đổi thứ tự cột và gõ <code>/</code> trong ô link để chọn nhanh
            trang nội bộ.
          </p>
        </div>
        {canEdit && footerColumns.length < 4 && (
          <button
            type="button"
            onClick={() =>
              setFooterColumns((prev) => [
                ...prev,
                { title: `Cột ${prev.length + 1}`, description: "", links: [] },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm cột</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {footerColumns.map((col, colIdx) => (
          <div key={colIdx} className="p-5 rounded-2xl border border-border/80 bg-card space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted-foreground">Cột #{colIdx + 1}</span>
              {canEdit && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={colIdx === 0}
                    onClick={() =>
                      setFooterColumns((prev) => {
                        const next = [...prev];
                        [next[colIdx - 1], next[colIdx]] = [next[colIdx], next[colIdx - 1]];
                        return next;
                      })
                    }
                    title="Đưa cột lên trước"
                    className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={colIdx === footerColumns.length - 1}
                    onClick={() =>
                      setFooterColumns((prev) => {
                        const next = [...prev];
                        [next[colIdx + 1], next[colIdx]] = [next[colIdx], next[colIdx + 1]];
                        return next;
                      })
                    }
                    title="Đưa cột xuống sau"
                    className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFooterColumns((prev) => prev.filter((_, i) => i !== colIdx))}
                    className="ml-2 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    Xóa cột
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Tiêu đề cột
                </label>
                <input
                  type="text"
                  value={col.title}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setFooterColumns((prev) =>
                      prev.map((c, i) => (i === colIdx ? { ...c, title: e.target.value } : c))
                    )
                  }
                  placeholder="VD: Thông tin công ty / Liên kết nhanh / Liên hệ"
                  className="w-full px-3.5 py-2 text-xs font-semibold rounded-xl border border-input bg-background"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Loại cột chân trang
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-input bg-muted/40">
                  {(
                    [
                      { id: "default", label: "Nội dung & Link" },
                      { id: "contact-form", label: "Form Liên hệ" },
                    ] as const
                  ).map((opt) => {
                    const active = (col.type || "default") === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!canEdit}
                        onClick={() =>
                          setFooterColumns((prev) =>
                            prev.map((c, i) => (i === colIdx ? { ...c, type: opt.id } : c))
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-background text-foreground shadow-xs border border-border/80"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {col.type === "contact-form" ? (
              <div className="space-y-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-foreground">
                    Cấu hình Form Liên hệ (lưu trực tiếp về Khách hàng / Leads)
                  </span>
                  <Link
                    href="/admin/leads"
                    className="text-[11px] font-semibold text-primary hover:underline"
                  >
                    Mở danh sách khách gửi (/admin/leads) →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Tên Form (phân loại trong Leads)
                    </label>
                    <input
                      type="text"
                      value={col.formName || ""}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, formName: e.target.value } : c
                          )
                        )
                      }
                      placeholder="VD: Liên hệ trang chủ"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Chữ trên nút gửi
                    </label>
                    <input
                      type="text"
                      value={col.submitLabel || ""}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, submitLabel: e.target.value } : c
                          )
                        )
                      }
                      placeholder="GỬI ĐI"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Thông báo sau khi gửi thành công
                  </label>
                  <input
                    type="text"
                    value={col.successMessage || ""}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setFooterColumns((prev) =>
                        prev.map((c, i) =>
                          i === colIdx ? { ...c, successMessage: e.target.value } : c
                        )
                      )
                    }
                    placeholder="Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Placeholder ô Họ tên
                    </label>
                    <input
                      type="text"
                      value={col.namePlaceholder || ""}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, namePlaceholder: e.target.value } : c
                          )
                        )
                      }
                      placeholder="Họ tên"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-input bg-background"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Placeholder ô Email
                    </label>
                    <input
                      type="text"
                      value={col.emailPlaceholder || ""}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, emailPlaceholder: e.target.value } : c
                          )
                        )
                      }
                      placeholder="Email"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-input bg-background"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Placeholder ô Số điện thoại
                    </label>
                    <input
                      type="text"
                      value={col.phonePlaceholder || ""}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, phonePlaceholder: e.target.value } : c
                          )
                        )
                      }
                      placeholder="Số điện thoại"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-input bg-background"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Placeholder ô Nội dung
                    </label>
                    <input
                      type="text"
                      value={col.notePlaceholder || ""}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, notePlaceholder: e.target.value } : c
                          )
                        )
                      }
                      placeholder="Nội dung liên hệ"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-input bg-background"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-[11px] text-foreground">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={col.showEmail !== false}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, showEmail: e.target.checked } : c
                          )
                        )
                      }
                    />
                    <span>Hiện Email</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={col.requireEmail !== false}
                      disabled={!canEdit || col.showEmail === false}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, requireEmail: e.target.checked } : c
                          )
                        )
                      }
                    />
                    <span>Bắt buộc Email</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={col.showPhone !== false}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, showPhone: e.target.checked } : c
                          )
                        )
                      }
                    />
                    <span>Hiện SĐT</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={col.requirePhone !== false}
                      disabled={!canEdit || col.showPhone === false}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, requirePhone: e.target.checked } : c
                          )
                        )
                      }
                    />
                    <span>Bắt buộc SĐT</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={col.showNote !== false}
                      disabled={!canEdit}
                      onChange={(e) =>
                        setFooterColumns((prev) =>
                          prev.map((c, i) =>
                            i === colIdx ? { ...c, showNote: e.target.checked } : c
                          )
                        )
                      }
                    />
                    <span>Hiện ô Nội dung</span>
                  </label>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Nội dung / Địa chỉ / Thông tin liên hệ (tuỳ chọn — nhấn Enter để xuống dòng)
                  </label>
                  <textarea
                    rows={5}
                    value={col.description || ""}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setFooterColumns((prev) =>
                        prev.map((c, i) =>
                          i === colIdx ? { ...c, description: e.target.value } : c
                        )
                      )
                    }
                    placeholder="VD: Công ty TNHH Gờ Cafe&#10;Điện thoại: 1900-9246&#10;Email: info@go-cafe.com&#10;Địa chỉ: ..."
                    className="w-full px-3.5 py-2.5 text-xs leading-relaxed rounded-xl border border-input bg-background resize-y"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      Liên kết trong cột ({(col.links || []).length})
                    </span>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          setFooterColumns((prev) =>
                            prev.map((c, i) =>
                              i === colIdx
                                ? {
                                    ...c,
                                    links: [...(c.links || []), { label: "", href: "/" }],
                                  }
                                : c
                            )
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm liên kết</span>
                      </button>
                    )}
                  </div>

                  {(col.links || []).map((lnk, lIdx) => (
                    <div key={lIdx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={lnk.label}
                        disabled={!canEdit}
                        onChange={(e) =>
                          setFooterColumns((prev) =>
                            prev.map((c, i) =>
                              i === colIdx
                                ? {
                                    ...c,
                                    links: (c.links || []).map((l, j) =>
                                      j === lIdx ? { ...l, label: e.target.value } : l
                                    ),
                                  }
                                : c
                            )
                          )
                        }
                        placeholder="Tên liên kết"
                        className="col-span-5 px-2.5 py-2 text-xs rounded-lg border border-input bg-background"
                      />
                      <input
                        type="text"
                        list="site-footer-internal-links"
                        value={lnk.href}
                        disabled={!canEdit}
                        onChange={(e) =>
                          setFooterColumns((prev) =>
                            prev.map((c, i) =>
                              i === colIdx
                                ? {
                                    ...c,
                                    links: (c.links || []).map((l, j) =>
                                      j === lIdx ? { ...l, href: e.target.value } : l
                                    ),
                                  }
                                : c
                            )
                          )
                        }
                        placeholder="/duong-dan hoặc https://..."
                        className="col-span-6 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-input bg-background"
                      />
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() =>
                            setFooterColumns((prev) =>
                              prev.map((c, i) =>
                                i === colIdx
                                  ? {
                                      ...c,
                                      links: (c.links || []).filter((_, j) => j !== lIdx),
                                    }
                                  : c
                              )
                            )
                          }
                          className="col-span-1 p-1.5 text-muted-foreground hover:text-red-600 cursor-pointer justify-self-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* 3. MẠNG XÃ HỘI CHÂN TRANG */}
      <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-3.5">
        <div>
          <h3 className="text-xs font-bold text-foreground">
            Mạng xã hội hiển thị ở chân trang (tuỳ chọn)
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Dán đường dẫn đầy đủ (<code>https://...</code>) và chọn hiển thị dạng icon logo gọn gàng
            ngay dưới cột Liên kết hoặc ở thanh bản quyền.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-muted/40 border border-border/60">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Kiểu hiển thị
            </label>
            <select
              value={socialDisplayStyle}
              disabled={!canEdit}
              onChange={(e) => setSocialDisplayStyle(e.target.value as SiteSocialDisplayStyle)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
            >
              <option value="icon">Chỉ Icon logo (gọn nhất)</option>
              <option value="icon-text">Icon logo + Chữ</option>
              <option value="text">Chỉ chữ (kiểu cũ)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Màu sắc icon
            </label>
            <select
              value={socialColorMode}
              disabled={!canEdit || socialDisplayStyle === "text"}
              onChange={(e) => setSocialColorMode(e.target.value as SiteSocialColorMode)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background disabled:opacity-50"
            >
              <option value="brand">Màu gốc thương hiệu</option>
              <option value="monochrome">Đơn sắc theo màu Footer</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Vị trí hiển thị
            </label>
            <select
              value={socialPlacement}
              disabled={!canEdit}
              onChange={(e) => setSocialPlacement(e.target.value as SiteSocialPlacement)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
            >
              <option value="column">Nằm dưới 1 cột Footer</option>
              <option value="bottom">Thanh bản quyền dưới cùng</option>
            </select>
          </div>
          {socialPlacement === "column" && (
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Đặt dưới cột nào
              </label>
              <select
                value={String(socialColumnIndex)}
                disabled={!canEdit}
                onChange={(e) => setSocialColumnIndex(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
              >
                {footerColumns.slice(0, 4).map((col, idx) => (
                  <option key={idx} value={String(idx)}>
                    Cột {idx + 1}: {col.title || `Cột ${idx + 1}`}
                  </option>
                ))}
                {footerColumns.length === 0 && <option value="0">Cột 1</option>}
              </select>
            </div>
          )}
          {socialPlacement === "column" && (
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Nhãn nhỏ phía trên icon (để trống nếu chỉ hiện icon)
              </label>
              <input
                type="text"
                value={socialHeading}
                disabled={!canEdit}
                onChange={(e) => setSocialHeading(e.target.value)}
                placeholder="VD: Kết nối với chúng tôi"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-input bg-background"
              />
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(
            [
              {
                label: "Facebook",
                val: socialFacebook,
                set: setSocialFacebook,
                ph: "https://facebook.com/gocafe",
              },
              {
                label: "TikTok",
                val: socialTiktok,
                set: setSocialTiktok,
                ph: "https://tiktok.com/@gocafe",
              },
              {
                label: "Instagram",
                val: socialInstagram,
                set: setSocialInstagram,
                ph: "https://instagram.com/gocafe",
              },
              {
                label: "Shopee",
                val: socialShopee,
                set: setSocialShopee,
                ph: "https://shopee.vn/gocafe",
              },
              {
                label: "YouTube",
                val: socialYoutube,
                set: setSocialYoutube,
                ph: "https://youtube.com/@gocafe",
              },
            ] as const
          ).map(({ label, val, set, ph }) => (
            <div key={label}>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                {label}
              </label>
              <input
                type="url"
                value={val}
                disabled={!canEdit}
                onChange={(e) => set(e.target.value)}
                placeholder={ph}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-input bg-background"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 4. BẢN QUYỀN */}
      <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-2">
        <label className="block text-xs font-semibold text-muted-foreground">
          Dòng bản quyền cuối trang (Copyright)
        </label>
        <input
          type="text"
          value={copyrightText}
          disabled={!canEdit}
          onChange={(e) => setCopyrightText(e.target.value)}
          placeholder="VD: © 2026 GỜ CÀFÊ. All rights reserved."
          className="w-full px-3.5 py-2 text-xs rounded-xl border border-input bg-background"
        />
      </div>

      {canEdit && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={isPending}
            onClick={onSaveSettings}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Lưu cấu hình Footer</span>
          </button>
        </div>
      )}
    </div>
  );
}
