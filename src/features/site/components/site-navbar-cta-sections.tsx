"use client";

import { FONT_IDS, FONT_LABELS, type FontId } from "@/config/theme-tokens";
import { Select } from "@/components/ui/select";
import { SITE_HEADER_PRESETS } from "../header-presets";
import { SiteConfigSection, ToggleRow } from "./site-config-section";
import type {
  SiteAnnouncementMode,
  SiteCtaIcon,
  SiteCtaRadius,
  SiteCtaSecondaryStyle,
  SiteCtaSize,
  SiteDropdownRadius,
  SiteHeaderConfig,
  SiteMobileDrawerSide,
  SiteNavActiveStyle,
  SiteNavBackdrop,
  SiteNavBgMode,
  SiteNavBlur,
  SiteNavGap,
  SiteNavHeight,
  SiteNavLayout,
  SiteNavLetterSpacing,
  SiteNavMaxWidth,
  SiteNavShadow,
  SiteNavWeight,
} from "../types";

export interface SiteNavbarCtaSectionsProps {
  canEdit: boolean;
  // Navbar section
  navbarHighlighted: boolean;
  navbarOpen: boolean;
  onToggleNavbar: () => void;
  onApplyHeaderPreset: (preset: Partial<SiteHeaderConfig>, presetName: string) => void;
  navLayout: SiteNavLayout;
  setNavLayout: (val: SiteNavLayout) => void;
  navMaxWidth: SiteNavMaxWidth;
  setNavMaxWidth: (val: SiteNavMaxWidth) => void;
  navHeight: SiteNavHeight;
  setNavHeight: (val: SiteNavHeight) => void;
  logoHeight: number;
  setLogoHeight: (val: number) => void;
  navBackdrop: SiteNavBackdrop;
  setNavBackdrop: (val: SiteNavBackdrop) => void;
  navBgMode: SiteNavBgMode;
  setNavBgMode: (val: SiteNavBgMode) => void;
  navBgOpacity: number;
  setNavBgOpacity: (val: number) => void;
  navBlur: SiteNavBlur;
  setNavBlur: (val: SiteNavBlur) => void;
  navBgColor: string;
  setNavBgColor: (val: string) => void;
  navBgGradientEnd: string;
  setNavBgGradientEnd: (val: string) => void;
  navBgGradientAngle: 90 | 135 | 180;
  setNavBgGradientAngle: (val: 90 | 135 | 180) => void;
  navTextColor: string;
  setNavTextColor: (val: string) => void;
  navActiveColor: string;
  setNavActiveColor: (val: string) => void;
  navFont: FontId;
  setNavFont: (val: FontId) => void;
  navFontSize: number;
  setNavFontSize: (val: number) => void;
  navWeight: SiteNavWeight;
  setNavWeight: (val: SiteNavWeight) => void;
  navLetterSpacing: SiteNavLetterSpacing;
  setNavLetterSpacing: (val: SiteNavLetterSpacing) => void;
  navGap: SiteNavGap;
  setNavGap: (val: SiteNavGap) => void;
  navActiveStyle: SiteNavActiveStyle;
  setNavActiveStyle: (val: SiteNavActiveStyle) => void;
  navShadow: SiteNavShadow;
  setNavShadow: (val: SiteNavShadow) => void;
  dropdownRadius: SiteDropdownRadius;
  setDropdownRadius: (val: SiteDropdownRadius) => void;
  mobileDrawerSide: SiteMobileDrawerSide;
  setMobileDrawerSide: (val: SiteMobileDrawerSide) => void;
  navUppercase: boolean;
  setNavUppercase: (val: boolean) => void;
  navBorder: boolean;
  setNavBorder: (val: boolean) => void;
  mobileDrawerShowContact: boolean;
  setMobileDrawerShowContact: (val: boolean) => void;
  // CTA & Announcement section
  ctaHighlighted: boolean;
  ctaOpen: boolean;
  onToggleCta: () => void;
  ctaEnabled: boolean;
  setCtaEnabled: (val: boolean) => void;
  ctaLabel: string;
  setCtaLabel: (val: string) => void;
  ctaHref: string;
  setCtaHref: (val: string) => void;
  ctaBgColor: string;
  setCtaBgColor: (val: string) => void;
  ctaTextColor: string;
  setCtaTextColor: (val: string) => void;
  ctaRadius: SiteCtaRadius;
  setCtaRadius: (val: SiteCtaRadius) => void;
  ctaSize: SiteCtaSize;
  setCtaSize: (val: SiteCtaSize) => void;
  ctaIcon: SiteCtaIcon;
  setCtaIcon: (val: SiteCtaIcon) => void;
  ctaShowOnMobile: boolean;
  setCtaShowOnMobile: (val: boolean) => void;
  ctaSecondaryEnabled: boolean;
  setCtaSecondaryEnabled: (val: boolean) => void;
  ctaSecondaryLabel: string;
  setCtaSecondaryLabel: (val: string) => void;
  ctaSecondaryHref: string;
  setCtaSecondaryHref: (val: string) => void;
  ctaSecondaryStyle: SiteCtaSecondaryStyle;
  setCtaSecondaryStyle: (val: SiteCtaSecondaryStyle) => void;
  announcementEnabled: boolean;
  setAnnouncementEnabled: (val: boolean) => void;
  announcementBadge: string;
  setAnnouncementBadge: (val: string) => void;
  announcementText: string;
  setAnnouncementText: (val: string) => void;
  announcementHref: string;
  setAnnouncementHref: (val: string) => void;
  announcementMode: SiteAnnouncementMode;
  setAnnouncementMode: (val: SiteAnnouncementMode) => void;
  announcementFontSize: number;
  setAnnouncementFontSize: (val: number) => void;
  announcementBgColor: string;
  setAnnouncementBgColor: (val: string) => void;
  announcementTextColor: string;
  setAnnouncementTextColor: (val: string) => void;
  announcementBgGradientEnd: string;
  setAnnouncementBgGradientEnd: (val: string) => void;
  announcementDismissible: boolean;
  setAnnouncementDismissible: (val: boolean) => void;
}

export function SiteNavbarCtaSections({
  canEdit,
  navbarHighlighted,
  navbarOpen,
  onToggleNavbar,
  onApplyHeaderPreset,
  navLayout,
  setNavLayout,
  navMaxWidth,
  setNavMaxWidth,
  navHeight,
  setNavHeight,
  logoHeight,
  setLogoHeight,
  navBackdrop,
  setNavBackdrop,
  navBgMode,
  setNavBgMode,
  navBgOpacity,
  setNavBgOpacity,
  navBlur,
  setNavBlur,
  navBgColor,
  setNavBgColor,
  navBgGradientEnd,
  setNavBgGradientEnd,
  navBgGradientAngle,
  setNavBgGradientAngle,
  navTextColor,
  setNavTextColor,
  navActiveColor,
  setNavActiveColor,
  navFont,
  setNavFont,
  navFontSize,
  setNavFontSize,
  navWeight,
  setNavWeight,
  navLetterSpacing,
  setNavLetterSpacing,
  navGap,
  setNavGap,
  navActiveStyle,
  setNavActiveStyle,
  navShadow,
  setNavShadow,
  dropdownRadius,
  setDropdownRadius,
  mobileDrawerSide,
  setMobileDrawerSide,
  navUppercase,
  setNavUppercase,
  navBorder,
  setNavBorder,
  mobileDrawerShowContact,
  setMobileDrawerShowContact,
  ctaHighlighted,
  ctaOpen,
  onToggleCta,
  ctaEnabled,
  setCtaEnabled,
  ctaLabel,
  setCtaLabel,
  ctaHref,
  setCtaHref,
  ctaBgColor,
  setCtaBgColor,
  ctaTextColor,
  setCtaTextColor,
  ctaRadius,
  setCtaRadius,
  ctaSize,
  setCtaSize,
  ctaIcon,
  setCtaIcon,
  ctaShowOnMobile,
  setCtaShowOnMobile,
  ctaSecondaryEnabled,
  setCtaSecondaryEnabled,
  ctaSecondaryLabel,
  setCtaSecondaryLabel,
  ctaSecondaryHref,
  setCtaSecondaryHref,
  ctaSecondaryStyle,
  setCtaSecondaryStyle,
  announcementEnabled,
  setAnnouncementEnabled,
  announcementBadge,
  setAnnouncementBadge,
  announcementText,
  setAnnouncementText,
  announcementHref,
  setAnnouncementHref,
  announcementMode,
  setAnnouncementMode,
  announcementFontSize,
  setAnnouncementFontSize,
  announcementBgColor,
  setAnnouncementBgColor,
  announcementTextColor,
  setAnnouncementTextColor,
  announcementBgGradientEnd,
  setAnnouncementBgGradientEnd,
  announcementDismissible,
  setAnnouncementDismissible,
}: SiteNavbarCtaSectionsProps) {
  return (
    <>
      {/* BƯỚC 2: GIAO DIỆN THANH NAVBAR */}
      <SiteConfigSection
        id="site-sec-navbar"
        step={2}
        title="Giao diện thanh Menu (Navbar)"
        description="Bố cục, màu sắc, font chữ, kích thước và hiệu ứng nền."
        highlighted={navbarHighlighted}
        badge={
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-muted text-[10px] font-medium text-muted-foreground">
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/15"
              style={{ backgroundColor: navBgColor || "#FFFFFF" }}
            />
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/15"
              style={{ backgroundColor: navTextColor || "#111111" }}
            />
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/15"
              style={{ backgroundColor: navActiveColor || "#B88A44" }}
            />
          </span>
        }
        open={navbarOpen}
        onToggle={onToggleNavbar}
      >
        {/* 6 Preset Header 1-Click */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
            Mẫu thiết kế nhanh (1-Click Preset)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SITE_HEADER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={!canEdit}
                onClick={() => onApplyHeaderPreset(preset.config, preset.name)}
                className="p-2.5 rounded-xl border border-border/80 bg-background hover:border-foreground/40 hover:bg-muted/30 text-left transition-all cursor-pointer disabled:opacity-50 space-y-1.5"
              >
                <div className="flex items-center gap-1">
                  {preset.swatches.map((color, idx) => (
                    <span
                      key={idx}
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="text-[11px] font-bold text-foreground leading-tight truncate">
                  {preset.name}
                </div>
                <div className="text-[10px] text-muted-foreground leading-tight truncate">
                  {preset.subtitle}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-border/60 space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
            Bố cục &amp; Khung Header
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Kiểu bố cục
              </label>
              <Select
                value={navLayout}
                disabled={!canEdit}
                onChange={(val) => setNavLayout(val as SiteNavLayout)}
                options={[
                  { value: "classic", label: "Chuẩn (Logo trái • Menu giữa)" },
                  { value: "left", label: "Hiện đại (Logo & Menu sát trái)" },
                  { value: "centered-logo", label: "Luxury (Logo giữa • 2 tầng)" },
                  { value: "floating-pill", label: "Thanh nổi bo tròn (Pill)" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Độ rộng khung Header
              </label>
              <Select
                value={navMaxWidth}
                disabled={!canEdit}
                onChange={(val) => setNavMaxWidth(val as SiteNavMaxWidth)}
                options={[
                  { value: "compact", label: "Gọn (1024px)" },
                  { value: "default", label: "Chuẩn (1200px)" },
                  { value: "wide", label: "Rộng (1440px)" },
                  { value: "xl", label: "Rất rộng (1600px)" },
                  { value: "full", label: "Tràn viền (100%)" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Chiều cao Navbar
              </label>
              <Select
                value={navHeight}
                disabled={!canEdit}
                onChange={(val) => setNavHeight(val as SiteNavHeight)}
                options={[
                  { value: "compact", label: "Gọn (56px)" },
                  { value: "default", label: "Chuẩn (64px)" },
                  { value: "tall", label: "Thoáng (80px)" },
                  { value: "xtall", label: "Rất thoáng (100px)" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Chiều cao Logo ({logoHeight}px)
              </label>
              <input
                type="range"
                min={24}
                max={96}
                step={2}
                disabled={!canEdit}
                value={logoHeight}
                onChange={(e) => setLogoHeight(Number(e.target.value))}
                className="w-full h-9 accent-primary"
              />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-border/60 space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
            Nền, Hiệu ứng kính &amp; Màu sắc
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Hiệu ứng nền
              </label>
              <Select
                value={navBackdrop}
                disabled={!canEdit}
                onChange={(val) => setNavBackdrop(val as SiteNavBackdrop)}
                options={[
                  { value: "glass", label: "Kính mờ (Glass)" },
                  { value: "solid", label: "Nền đặc 100%" },
                  {
                    value: "transparent-top",
                    label: "Trong suốt đầu trang (đổi nền khi cuộn)",
                  },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Kiểu tô nền
              </label>
              <Select
                value={navBgMode}
                disabled={!canEdit}
                onChange={(val) => setNavBgMode(val as SiteNavBgMode)}
                options={[
                  { value: "solid-color", label: "Màu đơn" },
                  { value: "gradient", label: "Gradient 2 màu" },
                ]}
              />
            </div>
            {navBackdrop !== "solid" && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Độ đậm nền ({navBgOpacity}%)
                  </label>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    step={2}
                    disabled={!canEdit}
                    value={navBgOpacity}
                    onChange={(e) => setNavBgOpacity(Number(e.target.value))}
                    className="w-full h-9 accent-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Độ nhòe kính (Blur)
                  </label>
                  <Select
                    value={navBlur}
                    disabled={!canEdit}
                    onChange={(val) => setNavBlur(val as SiteNavBlur)}
                    options={[
                      { value: "none", label: "Không nhòe" },
                      { value: "sm", label: "Nhẹ (sm)" },
                      { value: "md", label: "Chuẩn (md)" },
                      { value: "lg", label: "Mạnh (lg)" },
                    ]}
                  />
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(
              [
                { label: "Màu nền Navbar", val: navBgColor, set: setNavBgColor },
                ...(navBgMode === "gradient"
                  ? [
                      {
                        label: "Màu kết thúc Gradient",
                        val: navBgGradientEnd,
                        set: setNavBgGradientEnd,
                      },
                    ]
                  : []),
                { label: "Màu chữ Menu", val: navTextColor, set: setNavTextColor },
                { label: "Màu tab đang chọn", val: navActiveColor, set: setNavActiveColor },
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
                    className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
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

          {navBgMode === "gradient" && (
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Hướng Gradient
              </label>
              <Select
                value={String(navBgGradientAngle)}
                disabled={!canEdit}
                onChange={(val) => setNavBgGradientAngle(Number(val) as 90 | 135 | 180)}
                options={[
                  { value: "90", label: "Trái → Phải (90°)" },
                  { value: "135", label: "Chéo (135°)" },
                  { value: "180", label: "Trên → Dưới (180°)" },
                ]}
              />
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-border/60 space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
            Kiểu chữ, Dropdown &amp; Menu Mobile
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Font chữ Menu
              </label>
              <Select
                value={navFont}
                disabled={!canEdit}
                onChange={(val) => setNavFont(val as FontId)}
                options={FONT_IDS.map((f) => ({ value: f, label: FONT_LABELS[f] }))}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Cỡ chữ ({navFontSize}px)
              </label>
              <input
                type="number"
                min={11}
                max={20}
                disabled={!canEdit}
                value={navFontSize}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  if (!isNaN(n)) setNavFontSize(Math.max(11, Math.min(20, n)));
                }}
                className="w-full h-9 px-3 text-xs font-mono rounded-xl border border-input bg-background"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Độ đậm chữ
              </label>
              <Select
                value={navWeight}
                disabled={!canEdit}
                onChange={(val) => setNavWeight(val as SiteNavWeight)}
                options={[
                  { value: "500", label: "Vừa (Medium 500)" },
                  { value: "600", label: "Bán đậm (SemiBold 600)" },
                  { value: "700", label: "Đậm (Bold 700)" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Giãn chữ (Letter Spacing)
              </label>
              <Select
                value={navLetterSpacing}
                disabled={!canEdit}
                onChange={(val) => setNavLetterSpacing(val as SiteNavLetterSpacing)}
                options={[
                  { value: "normal", label: "Mặc định" },
                  { value: "wide", label: "Hơi thoáng (0.06em)" },
                  { value: "wider", label: "Rộng Luxury (0.12em)" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Khoảng cách các tab
              </label>
              <Select
                value={navGap}
                disabled={!canEdit}
                onChange={(val) => setNavGap(val as SiteNavGap)}
                options={[
                  { value: "compact", label: "Gọn (nhiều tab)" },
                  { value: "normal", label: "Vừa" },
                  { value: "wide", label: "Rộng thoáng" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Kiểu tab đang chọn
              </label>
              <Select
                value={navActiveStyle}
                disabled={!canEdit}
                onChange={(val) => setNavActiveStyle(val as SiteNavActiveStyle)}
                options={[
                  { value: "text", label: "Đổi màu chữ" },
                  { value: "underline", label: "Gạch chân màu nhấn" },
                  { value: "pill", label: "Nền viên thuốc" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Đổ bóng Navbar
              </label>
              <Select
                value={navShadow}
                disabled={!canEdit}
                onChange={(val) => setNavShadow(val as SiteNavShadow)}
                options={[
                  { value: "none", label: "Không đổ bóng" },
                  { value: "sm", label: "Bóng nhẹ" },
                  { value: "md", label: "Bóng rõ" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Bo góc menu thả xuống
              </label>
              <Select
                value={dropdownRadius}
                disabled={!canEdit}
                onChange={(val) => setDropdownRadius(val as SiteDropdownRadius)}
                options={[
                  { value: "md", label: "Vuông nhẹ" },
                  { value: "xl", label: "Bo chuẩn" },
                  { value: "2xl", label: "Bo lớn" },
                ]}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Hướng mở Menu Mobile
              </label>
              <Select
                value={mobileDrawerSide}
                disabled={!canEdit}
                onChange={(val) => setMobileDrawerSide(val as SiteMobileDrawerSide)}
                options={[
                  { value: "right", label: "Trượt từ phải" },
                  { value: "left", label: "Trượt từ trái" },
                  { value: "full", label: "Phủ toàn màn hình" },
                ]}
              />
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            <ToggleRow
              label="IN HOA toàn bộ chữ Menu"
              checked={navUppercase}
              disabled={!canEdit}
              onChange={setNavUppercase}
            />
            <ToggleRow
              label="Hiện đường viền ngăn cách phía dưới"
              checked={navBorder}
              disabled={!canEdit}
              onChange={setNavBorder}
            />
            <ToggleRow
              label="Hiện Hotline ở chân Menu Mobile"
              description="Tự lấy SĐT từ mục Cụm nút liên hệ nổi."
              checked={mobileDrawerShowContact}
              disabled={!canEdit}
              onChange={setMobileDrawerShowContact}
            />
          </div>
        </div>
      </SiteConfigSection>

      {/* BƯỚC 3: NÚT CTA & THANH THÔNG BÁO TRÊN CÙNG */}
      <SiteConfigSection
        id="site-sec-cta"
        step={3}
        title="Nút kêu gọi (CTA) & Thanh thông báo"
        description="Nút hành động góc phải Header và dải thông báo ưu đãi đầu trang."
        highlighted={ctaHighlighted}
        badge={
          ctaEnabled || announcementEnabled ? (
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold">
              {[ctaEnabled && "CTA", announcementEnabled && "Thông báo"]
                .filter(Boolean)
                .join(" · ")}
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-medium">
              Đang tắt
            </span>
          )
        }
        open={ctaOpen}
        onToggle={onToggleCta}
      >
        {/* Khối nút CTA */}
        <div className="space-y-3">
          <ToggleRow
            label="Nút CTA nổi bật bên phải Header"
            description='VD: "Liên hệ ngay", "Đặt hàng", "Nhận báo giá".'
            checked={ctaEnabled}
            disabled={!canEdit}
            onChange={setCtaEnabled}
          />

          {ctaEnabled && (
            <div className="p-3 rounded-xl bg-muted/30 border border-border/60 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Nhãn nút CTA
                  </label>
                  <input
                    type="text"
                    value={ctaLabel}
                    disabled={!canEdit}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="VD: Liên hệ ngay"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Đường dẫn đích
                  </label>
                  <input
                    type="text"
                    value={ctaHref}
                    disabled={!canEdit}
                    onChange={(e) => setCtaHref(e.target.value)}
                    placeholder="/lien-he hoặc tel:19009246"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-muted-foreground">
                    Màu nền nút
                  </label>
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-input bg-background">
                    <input
                      type="color"
                      disabled={!canEdit}
                      value={/^#[0-9a-f]{6}$/i.test(ctaBgColor) ? ctaBgColor : "#111111"}
                      onChange={(e) => setCtaBgColor(e.target.value)}
                      className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={ctaBgColor}
                      onChange={(e) => setCtaBgColor(e.target.value)}
                      className="w-full text-xs font-mono bg-transparent focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-muted-foreground">
                    Màu chữ nút
                  </label>
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-input bg-background">
                    <input
                      type="color"
                      disabled={!canEdit}
                      value={/^#[0-9a-f]{6}$/i.test(ctaTextColor) ? ctaTextColor : "#FFFFFF"}
                      onChange={(e) => setCtaTextColor(e.target.value)}
                      className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={ctaTextColor}
                      onChange={(e) => setCtaTextColor(e.target.value)}
                      className="w-full text-xs font-mono bg-transparent focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Bo góc nút CTA
                  </label>
                  <Select
                    value={ctaRadius}
                    disabled={!canEdit}
                    onChange={(val) => setCtaRadius(val as SiteCtaRadius)}
                    options={[
                      { value: "md", label: "Vuông nhẹ" },
                      { value: "xl", label: "Bo tròn chuẩn" },
                      { value: "full", label: "Viên thuốc (Pill)" },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Kích thước nút
                  </label>
                  <Select
                    value={ctaSize}
                    disabled={!canEdit}
                    onChange={(val) => setCtaSize(val as SiteCtaSize)}
                    options={[
                      { value: "sm", label: "Gọn (32px)" },
                      { value: "md", label: "Chuẩn (36px)" },
                      { value: "lg", label: "Lớn (40px)" },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Icon kèm theo nút CTA
                </label>
                <Select
                  value={ctaIcon}
                  disabled={!canEdit}
                  onChange={(val) => setCtaIcon(val as SiteCtaIcon)}
                  options={[
                    { value: "none", label: "Không có icon" },
                    { value: "arrow-right", label: "Mũi tên phải →" },
                    { value: "phone", label: "Điện thoại" },
                    { value: "sparkles", label: "Ngôi sao nổi bật" },
                    { value: "calendar", label: "Đặt lịch" },
                    { value: "shopping-bag", label: "Giỏ hàng / Đặt món" },
                    { value: "message", label: "Tin nhắn / Tư vấn" },
                  ]}
                />
              </div>

              <ToggleRow
                label="Hiện nút CTA trực tiếp trên điện thoại"
                checked={ctaShowOnMobile}
                disabled={!canEdit}
                onChange={setCtaShowOnMobile}
              />
            </div>
          )}
        </div>

        {/* Khối nút CTA phụ (Secondary) */}
        <div className="pt-3 border-t border-border/60 space-y-3">
          <ToggleRow
            label="Thêm nút CTA phụ (Secondary)"
            description='Đặt cạnh nút chính trên Desktop (VD: "Xem Menu", "Đăng nhập").'
            checked={ctaSecondaryEnabled}
            disabled={!canEdit}
            onChange={setCtaSecondaryEnabled}
          />

          {ctaSecondaryEnabled && (
            <div className="p-3 rounded-xl bg-muted/30 border border-border/60 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={ctaSecondaryLabel}
                  disabled={!canEdit}
                  onChange={(e) => setCtaSecondaryLabel(e.target.value)}
                  placeholder="Nhãn (VD: Xem Menu)"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                />
                <input
                  type="text"
                  value={ctaSecondaryHref}
                  disabled={!canEdit}
                  onChange={(e) => setCtaSecondaryHref(e.target.value)}
                  placeholder="Link (VD: /menu)"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Kiểu nút phụ
                </label>
                <Select
                  value={ctaSecondaryStyle}
                  disabled={!canEdit}
                  onChange={(val) => setCtaSecondaryStyle(val as SiteCtaSecondaryStyle)}
                  options={[
                    { value: "outline", label: "Viền mảnh (Outline)" },
                    { value: "soft", label: "Nền nhạt (Soft)" },
                    { value: "ghost", label: "Trong suốt (Ghost)" },
                  ]}
                />
              </div>
            </div>
          )}
        </div>

        {/* Khối thanh thông báo trên cùng */}
        <div className="pt-3 border-t border-border/60 space-y-3">
          <ToggleRow
            label="Thanh thông báo trên cùng (Announcement Bar)"
            description="Dải thông báo ưu đãi / sự kiện nằm phía trên thanh Menu."
            checked={announcementEnabled}
            disabled={!canEdit}
            onChange={setAnnouncementEnabled}
          />

          {announcementEnabled && (
            <div className="p-3 rounded-xl bg-muted/30 border border-border/60 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={announcementBadge}
                  disabled={!canEdit}
                  onChange={(e) => setAnnouncementBadge(e.target.value)}
                  placeholder="Nhãn (VD: HOT)"
                  className="px-3 py-2 text-xs rounded-xl border border-input bg-background"
                />
                <input
                  type="text"
                  value={announcementText}
                  disabled={!canEdit}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="Nội dung thông báo ưu đãi..."
                  className="sm:col-span-2 px-3 py-2 text-xs rounded-xl border border-input bg-background"
                />
              </div>
              <input
                type="text"
                value={announcementHref}
                disabled={!canEdit}
                onChange={(e) => setAnnouncementHref(e.target.value)}
                placeholder="Link khi bấm (VD: /xuong-rang-ca-phe)"
                className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Hiệu ứng hiển thị
                  </label>
                  <Select
                    size="sm"
                    value={announcementMode}
                    disabled={!canEdit}
                    onChange={(val) => setAnnouncementMode(val as SiteAnnouncementMode)}
                    options={[
                      { value: "static", label: "Chữ tĩnh căn giữa" },
                      { value: "marquee", label: "Chạy chữ ngang (Marquee)" },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Cỡ chữ ({announcementFontSize}px)
                  </label>
                  <Select
                    size="sm"
                    value={String(announcementFontSize)}
                    disabled={!canEdit}
                    onChange={(val) => setAnnouncementFontSize(Number(val))}
                    options={[
                      { value: "11", label: "11px (Gọn)" },
                      { value: "12", label: "12px (Chuẩn)" },
                      { value: "13", label: "13px (Rõ)" },
                      { value: "14", label: "14px (Lớn)" },
                    ]}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-input bg-background">
                  <span className="text-[11px] text-muted-foreground shrink-0">Nền</span>
                  <input
                    type="color"
                    disabled={!canEdit}
                    value={
                      /^#[0-9a-f]{6}$/i.test(announcementBgColor) ? announcementBgColor : "#111111"
                    }
                    onChange={(e) => setAnnouncementBgColor(e.target.value)}
                    className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={announcementBgColor}
                    onChange={(e) => setAnnouncementBgColor(e.target.value)}
                    className="w-full text-xs font-mono bg-transparent focus:outline-hidden"
                  />
                </div>
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-input bg-background">
                  <span className="text-[11px] text-muted-foreground shrink-0">Chữ</span>
                  <input
                    type="color"
                    disabled={!canEdit}
                    value={
                      /^#[0-9a-f]{6}$/i.test(announcementTextColor)
                        ? announcementTextColor
                        : "#FFFFFF"
                    }
                    onChange={(e) => setAnnouncementTextColor(e.target.value)}
                    className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={announcementTextColor}
                    onChange={(e) => setAnnouncementTextColor(e.target.value)}
                    className="w-full text-xs font-mono bg-transparent focus:outline-hidden"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-input bg-background">
                <span className="text-[11px] text-muted-foreground shrink-0">
                  Màu Gradient 2 (tuỳ chọn)
                </span>
                <input
                  type="color"
                  disabled={!canEdit}
                  value={
                    /^#[0-9a-f]{6}$/i.test(announcementBgGradientEnd)
                      ? announcementBgGradientEnd
                      : "#B88A44"
                  }
                  onChange={(e) => setAnnouncementBgGradientEnd(e.target.value)}
                  className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  value={announcementBgGradientEnd}
                  onChange={(e) => setAnnouncementBgGradientEnd(e.target.value)}
                  placeholder="Để trống nếu dùng màu đơn"
                  className="w-full text-xs font-mono bg-transparent focus:outline-hidden"
                />
              </div>
              <ToggleRow
                label="Cho phép khách bấm nút × để đóng thông báo"
                checked={announcementDismissible}
                disabled={!canEdit}
                onChange={setAnnouncementDismissible}
              />
            </div>
          )}
        </div>
      </SiteConfigSection>
    </>
  );
}
