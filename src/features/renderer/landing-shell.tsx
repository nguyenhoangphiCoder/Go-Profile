"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  Calendar,
  ChevronDown,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import type { PublicNavItem, PublicSiteShell } from "@/features/public/types";
import type {
  SiteFloatingContactConfig,
  SiteFooterColumn,
  SiteHeaderConfig,
} from "@/features/site/types";
import { FONT_STACKS, isSafeColor, type FontId } from "@/config/theme-tokens";
import { resolveMediaUrl } from "./media";
import { PhoneActionButton, parsePhoneTarget, resolveZaloHref } from "./phone-action-sheet";
import { TrackingScripts } from "./tracking-scripts";

export type SitePreviewSection =
  "announcement" | "brand" | "nav" | "navbar" | "cta" | "footer" | "legal" | "floating";

interface LandingShellProps {
  siteShell: PublicSiteShell;
  currentSlug?: string;
  /** Trang có khối Hero tràn viền ở đầu trang không (dùng để bật navbar trong suốt chữ trắng an toàn). */
  hasFullBleedHero?: boolean;
  mode?: "public" | "preview";
  showFloatingInPreview?: boolean;
  activeSection?: SitePreviewSection | null;
  onSelectSection?: (section: SitePreviewSection) => void;
  children: ReactNode;
}

function resolveNavHref(item: PublicNavItem): string {
  if (item.target_type === "page") {
    return item.target_slug ? `/${item.target_slug}` : "#";
  }
  return item.target_value || "#";
}

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

type SocialPlatformKey = "facebook" | "tiktok" | "instagram" | "shopee" | "youtube";

const SOCIAL_BRAND_META: Record<
  SocialPlatformKey,
  { label: string; bg: string; darkBg?: string; fg: string }
> = {
  facebook: { label: "Facebook", bg: "#1877F2", fg: "#FFFFFF" },
  tiktok: { label: "TikTok", bg: "#111111", darkBg: "#262626", fg: "#FFFFFF" },
  instagram: {
    label: "Instagram",
    bg: "linear-gradient(135deg,#F58529 0%,#DD2A7B 55%,#8134AF 100%)",
    fg: "#FFFFFF",
  },
  shopee: { label: "Shopee", bg: "#EE4D2D", fg: "#FFFFFF" },
  youtube: { label: "YouTube", bg: "#FF0000", fg: "#FFFFFF" },
};

function SocialPlatformIcon({
  platform,
  className = "w-4 h-4",
}: {
  platform: SocialPlatformKey;
  className?: string;
}) {
  switch (platform) {
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4a3.9 3.9 0 0 1-1.4-.9 3.9 3.9 0 0 1-.9-1.4c-.2-.4-.4-1.1-.4-2.2-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4 1.3-.1 1.6-.1 4.9-.1zm0-2.2C8.7 0 8.3 0 7 .1 5.7.1 4.8.3 4.1.6c-.8.3-1.5.7-2.1 1.4C1.3 2.6.9 3.3.6 4.1.3 4.8.1 5.7.1 7 0 8.3 0 8.7 0 12s0 3.7.1 5c.1 1.3.3 2.2.6 2.9.3.8.7 1.5 1.4 2.1.7.7 1.3 1.1 2.1 1.4.7.3 1.6.5 2.9.6 1.3.1 1.7.1 5 .1s3.7 0 5-.1c1.3-.1 2.2-.3 2.9-.6.8-.3 1.5-.7 2.1-1.4.7-.7 1.1-1.3 1.4-2.1.3-.7.5-1.6.6-2.9.1-1.3.1-1.7.1-5s0-3.7-.1-5c-.1-1.3-.3-2.2-.6-2.9a5.8 5.8 0 0 0-1.4-2.1A5.8 5.8 0 0 0 19.9.6c-.7-.3-1.6-.5-2.9-.6C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.8-10.4a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 0 1 2.8 0z" />
        </svg>
      );
    case "shopee":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M16.5 7.5h-1.2a3.3 3.3 0 0 0-6.6 0H7.5A2.5 2.5 0 0 0 5 10v9.5A2.5 2.5 0 0 0 7.5 22h9a2.5 2.5 0 0 0 2.5-2.5V10a2.5 2.5 0 0 0-2.5-2.5zM12 5.7c1 0 1.8.8 1.8 1.8h-3.6c0-1 .8-1.8 1.8-1.8zm.2 12.6c-1.5 0-2.7-.6-3.3-1.4l.9-1c.5.6 1.4 1.1 2.4 1.1 1 0 1.6-.5 1.6-1.1 0-.7-.6-1-1.8-1.3-1.6-.4-2.7-1-2.7-2.4 0-1.3 1.1-2.3 2.8-2.3 1.2 0 2.2.4 2.9 1.1l-.8 1c-.6-.5-1.3-.8-2.1-.8-.9 0-1.4.4-1.4 1 0 .6.6.9 1.8 1.2 1.7.4 2.7 1 2.7 2.4 0 1.5-1.2 2.5-3 2.5z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
        </svg>
      );
  }
}

/** Form liên hệ 2 cột gọn trong Footer (phong cách go-cafe.com), gửi trực tiếp về /api/leads. */
function FooterContactForm({
  pageSlug,
  col,
  isPreview,
  isDarkFooter = false,
  accentColor,
}: {
  pageSlug: string;
  col: SiteFooterColumn;
  isPreview: boolean;
  isDarkFooter?: boolean;
  accentColor?: string;
}) {
  const formName = col.formName || col.title || "Liên hệ chân trang";
  const submitLabel = col.submitLabel || "GỬI ĐI";
  const successMessage =
    col.successMessage?.trim() || "Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm.";
  const showEmail = col.showEmail !== false;
  const requireEmail = showEmail && col.requireEmail !== false;
  const showPhone = col.showPhone !== false;
  const requirePhone = showPhone && col.requirePhone !== false;
  const showNote = col.showNote !== false;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreview || submitting) return;
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug: pageSlug || "trang-chu",
          formName,
          fullName: fullName.trim(),
          email: showEmail ? email.trim() : "",
          phone: showPhone ? phone.trim() : "",
          note: showNote ? note.trim() : "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "err", text: data?.error || "Vui lòng kiểm tra lại thông tin." });
      } else {
        setFeedback({ type: "ok", text: successMessage });
        setFullName("");
        setEmail("");
        setPhone("");
        setNote("");
      }
    } catch {
      setFeedback({ type: "err", text: "Không thể gửi liên hệ lúc này. Vui lòng thử lại." });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-white text-[#000000] placeholder:text-[#8E8E8E] border border-[#e3e3e3] rounded-none px-[13px] py-[10px] text-[12px] leading-[1.4] outline-none focus:border-[#000000] transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate={isPreview}>
      <div
        className={`grid grid-cols-1 ${
          showNote ? "@min-[28rem]:grid-cols-2" : ""
        } gap-3.5 items-stretch`}
      >
        <div className="flex flex-col gap-3">
          <input
            type="text"
            name="fullName"
            placeholder={col.namePlaceholder?.trim() || "Họ tên"}
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
          />
          {showEmail && (
            <input
              type="email"
              name="email"
              placeholder={col.emailPlaceholder?.trim() || "Email"}
              required={requireEmail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          )}
          {showPhone && (
            <input
              type="tel"
              name="phone"
              placeholder={col.phonePlaceholder?.trim() || "Số điện thoại"}
              required={requirePhone}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          )}
        </div>
        <div className="flex flex-col justify-between gap-3">
          {showNote && (
            <textarea
              name="note"
              placeholder={col.notePlaceholder?.trim() || "Nội dung liên hệ"}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={`${inputClass} h-[103px] resize-none flex-1`}
            />
          )}
          <button
            type="submit"
            disabled={submitting}
            className={
              isDarkFooter
                ? "w-full rounded-none py-[8px] px-3 text-[13px] font-bold uppercase tracking-[0.06em] transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-50 border-2"
                : "w-full bg-transparent text-[#000000] border-2 border-[#000000] rounded-none py-[8px] px-3 text-[13px] font-bold uppercase tracking-[0.06em] hover:bg-[#000000] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            }
            style={
              isDarkFooter
                ? {
                    backgroundColor: accentColor || "#C19646",
                    borderColor: accentColor || "#C19646",
                    color: "#111111",
                  }
                : undefined
            }
          >
            {submitting ? "ĐANG GỬI..." : submitLabel}
          </button>
        </div>
      </div>
      {feedback && (
        <p
          className={`text-[12px] ${
            feedback.type === "ok" ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </form>
  );
}

function ZaloBadgeIcon() {
  return (
    <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
      <rect x="4" y="6" width="28" height="22" rx="6" fill="#FFFFFF" />
      <path d="M12 27L8 31V25H12V27Z" fill="#FFFFFF" />
      <text
        x="18"
        y="20.5"
        textAnchor="middle"
        fill="#2196F3"
        fontSize="10.5"
        fontWeight="800"
        fontFamily="Arial, sans-serif"
      >
        Zalo
      </text>
    </svg>
  );
}

export function LandingShell({
  siteShell,
  currentSlug,
  hasFullBleedHero = true,
  mode = "public",
  showFloatingInPreview = false,
  activeSection = null,
  onSelectSection,
  children,
}: LandingShellProps) {
  const isPreview = mode === "preview";
  const interactive = isPreview && Boolean(onSelectSection);

  const selectSection = (e: React.MouseEvent, section: SitePreviewSection) => {
    if (!onSelectSection) return;
    e.preventDefault();
    e.stopPropagation();
    onSelectSection(section);
  };

  const sectionRing = (section: SitePreviewSection) => {
    if (!interactive) return "";
    const isActive = activeSection === section;
    return `cursor-pointer transition-shadow ${
      isActive
        ? "ring-2 ring-blue-500 ring-offset-1"
        : "hover:ring-2 hover:ring-blue-500/70 hover:ring-offset-1"
    }`;
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [heroOverlayPinned, setHeroOverlayPinned] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  const settings = siteShell.settings || {};
  const headerConfig = (settings.header_config || {}) as SiteHeaderConfig & {
    copyrightText?: string;
  };
  const footerColumns = (
    Array.isArray(settings.footer_columns) ? settings.footer_columns : []
  ) as SiteFooterColumn[];
  const rawFloating = (settings.floating_contact || {}) as SiteFloatingContactConfig;
  const normalizedCurrentSlug = (currentSlug || headerConfig.homePageSlug || "")
    .trim()
    .toLowerCase()
    .replace(/^\/+/, "");
  const matchedPageOverride = normalizedCurrentSlug
    ? (rawFloating.pageOverrides || []).find(
        (ov) =>
          ov?.pageSlug?.trim().toLowerCase().replace(/^\/+/, "") === normalizedCurrentSlug
      )
    : undefined;
  const floating: SiteFloatingContactConfig = matchedPageOverride
    ? {
        ...rawFloating,
        phone: matchedPageOverride.phone?.trim() || rawFloating.phone,
        zaloUrl: matchedPageOverride.zaloUrl?.trim()
          ? matchedPageOverride.zaloUrl.trim()
          : matchedPageOverride.phone?.trim()
            ? ""
            : rawFloating.zaloUrl,
        callLabel: matchedPageOverride.callLabel?.trim() || rawFloating.callLabel,
        zaloLabel: matchedPageOverride.zaloLabel?.trim() || rawFloating.zaloLabel,
      }
    : rawFloating;

  const logoSrc = resolveMediaUrl(settings.logo_url || undefined);
  const siteName = settings.site_name?.trim() || "GỜ CAFÉ";
  const isSticky = headerConfig.sticky !== false;

  const navLayout = headerConfig.navLayout || "classic";
  const navMaxWidthClass =
    headerConfig.navMaxWidth === "compact"
      ? "max-w-[1024px]"
      : headerConfig.navMaxWidth === "wide"
        ? "max-w-[1440px]"
        : headerConfig.navMaxWidth === "xl"
          ? "max-w-[1600px]"
          : headerConfig.navMaxWidth === "full"
            ? "max-w-none"
            : "max-w-[1200px]";
  const navHeight = headerConfig.navHeight || "default";
  const logoHeight =
    typeof headerConfig.logoHeight === "number" &&
    headerConfig.logoHeight >= 24 &&
    headerConfig.logoHeight <= 96
      ? headerConfig.logoHeight
      : 36;
  const navGap = headerConfig.navGap || "normal";

  const navFontKey: FontId =
    headerConfig.navFont && headerConfig.navFont in FONT_STACKS
      ? headerConfig.navFont
      : "lexend-deca";
  const navFontStack = FONT_STACKS[navFontKey];
  const navFontSize =
    typeof headerConfig.navFontSize === "number" &&
    headerConfig.navFontSize >= 11 &&
    headerConfig.navFontSize <= 20
      ? headerConfig.navFontSize
      : 13;
  const navUppercase = Boolean(headerConfig.navUppercase);
  const navLetterSpacingClass =
    headerConfig.navLetterSpacing === "wider"
      ? "tracking-[0.12em]"
      : headerConfig.navLetterSpacing === "wide"
        ? "tracking-[0.06em]"
        : navUppercase
          ? "tracking-[0.08em]"
          : "";
  const navWeight = headerConfig.navWeight || "500";
  const navActiveStyle = headerConfig.navActiveStyle || "text";
  const navBackdrop = headerConfig.navBackdrop || "glass";
  const navBgMode = headerConfig.navBgMode || "solid-color";
  const navBgOpacity =
    typeof headerConfig.navBgOpacity === "number" &&
    headerConfig.navBgOpacity >= 50 &&
    headerConfig.navBgOpacity <= 100
      ? headerConfig.navBgOpacity
      : 92;
  const navBlurClass =
    headerConfig.navBlur === "none"
      ? ""
      : headerConfig.navBlur === "sm"
        ? "backdrop-blur-xs"
        : headerConfig.navBlur === "lg"
          ? "backdrop-blur-xl"
          : "backdrop-blur-md";
  const navShadow = headerConfig.navShadow || "none";
  const navBorder = headerConfig.navBorder !== false;

  const navBgColor = isSafeColor(headerConfig.navBgColor) ? headerConfig.navBgColor : "#FFFFFF";
  const navBgGradientEnd = isSafeColor(headerConfig.navBgGradientEnd)
    ? headerConfig.navBgGradientEnd
    : "";
  const navBgGradientAngle =
    headerConfig.navBgGradientAngle === 135 || headerConfig.navBgGradientAngle === 180
      ? headerConfig.navBgGradientAngle
      : 90;
  const navTextColor = isSafeColor(headerConfig.navTextColor)
    ? headerConfig.navTextColor
    : "#111111";
  const navActiveColor = isSafeColor(headerConfig.navActiveColor)
    ? headerConfig.navActiveColor
    : "#B88A44";
  const dropdownRadiusClass =
    headerConfig.dropdownRadius === "md"
      ? "rounded-lg"
      : headerConfig.dropdownRadius === "2xl"
        ? "rounded-2xl"
        : "rounded-xl";
  const mobileDrawerSide = headerConfig.mobileDrawerSide || "right";
  const mobileDrawerShowContact = Boolean(headerConfig.mobileDrawerShowContact);

  const ctaBgColor = isSafeColor(headerConfig.ctaBgColor) ? headerConfig.ctaBgColor : "#111111";
  const ctaTextColor = isSafeColor(headerConfig.ctaTextColor)
    ? headerConfig.ctaTextColor
    : "#FFFFFF";
  const ctaRadiusClass =
    headerConfig.ctaRadius === "full"
      ? "rounded-full"
      : headerConfig.ctaRadius === "md"
        ? "rounded-md"
        : "rounded-xl";
  const ctaSizeClass =
    headerConfig.ctaSize === "sm"
      ? "h-8 px-3 text-[11px]"
      : headerConfig.ctaSize === "lg"
        ? "h-10 px-5 text-xs"
        : "h-9 px-3.5 @min-[36rem]:px-4 text-xs";
  const ctaIconKey = headerConfig.ctaIcon || "none";
  const CtaIconComponent =
    ctaIconKey === "arrow-right"
      ? ArrowRight
      : ctaIconKey === "phone"
        ? Phone
        : ctaIconKey === "sparkles"
          ? Sparkles
          : ctaIconKey === "calendar"
            ? Calendar
            : ctaIconKey === "shopping-bag"
              ? ShoppingBag
              : ctaIconKey === "message"
                ? MessageCircle
                : null;
  const ctaShowOnMobile = Boolean(headerConfig.ctaShowOnMobile);
  const showSecondaryCta = Boolean(
    headerConfig.ctaSecondaryEnabled && headerConfig.ctaSecondaryLabel?.trim()
  );
  const ctaSecondaryStyle = headerConfig.ctaSecondaryStyle || "outline";

  const showAnnouncement = Boolean(
    headerConfig.announcementEnabled &&
    headerConfig.announcementText?.trim() &&
    !(headerConfig.announcementDismissible && announcementDismissed)
  );
  const annBgColor = isSafeColor(headerConfig.announcementBgColor)
    ? headerConfig.announcementBgColor
    : "#111111";
  const annBgGradientEnd = isSafeColor(headerConfig.announcementBgGradientEnd)
    ? headerConfig.announcementBgGradientEnd
    : "";
  const annTextColor = isSafeColor(headerConfig.announcementTextColor)
    ? headerConfig.announcementTextColor
    : "#FFFFFF";
  const annFontSize =
    typeof headerConfig.announcementFontSize === "number" &&
    headerConfig.announcementFontSize >= 11 &&
    headerConfig.announcementFontSize <= 14
      ? headerConfig.announcementFontSize
      : 12;
  const annMode = headerConfig.announcementMode || "static";
  const annBadge = headerConfig.announcementBadge?.trim() || "";

  const isHeroOverlay =
    headerConfig.navPosition === "hero-overlay" &&
    !isPreview &&
    Boolean(headerConfig.homePageSlug?.trim()) &&
    currentSlug === headerConfig.homePageSlug?.trim();

  useEffect(() => {
    if (isPreview || navBackdrop !== "transparent-top") return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isPreview, navBackdrop]);

  useEffect(() => {
    if (!isHeroOverlay) return;
    const computeTrigger = () => window.innerHeight * 0.62;
    const onScroll = () => setHeroOverlayPinned(window.scrollY >= computeTrigger());
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHeroOverlay]);

  const isTransparentTopMode =
    !isPreview && navBackdrop === "transparent-top" && hasFullBleedHero;
  const isTransparentNow = isTransparentTopMode && !scrolled;
  const effectiveNavTextColor = isTransparentNow ? "#FFFFFF" : navTextColor;

  const navItems = siteShell.nav_items || [];
  const topItems = navItems.filter((n) => !n.parent_id).sort((a, b) => a.position - b.position);
  const getChildren = (parentId: string) =>
    navItems.filter((n) => n.parent_id === parentId).sort((a, b) => a.position - b.position);

  const homeHref = headerConfig.homePageSlug?.trim()
    ? "/"
    : topItems[0]
      ? resolveNavHref(topItems[0])
      : "/";

  const showFloatingCall = Boolean(floating.enabled && floating.showCall && floating.phone?.trim());
  const showFloatingZalo = Boolean(
    floating.enabled && floating.showZalo && (floating.zaloUrl?.trim() || floating.phone?.trim())
  );
  const parsedFloatingPhone = floating.phone ? parsePhoneTarget(floating.phone) : null;
  const floatingZaloHref = showFloatingZalo
    ? resolveZaloHref(parsedFloatingPhone?.zaloNumber || "", floating.zaloUrl)
    : "";

  const preventInPreview = (e: React.MouseEvent) => {
    if (isPreview) e.preventDefault();
  };

  const heightClass =
    navHeight === "compact"
      ? "h-14"
      : navHeight === "xtall"
        ? "h-14 @min-[48rem]:h-[100px]"
        : navHeight === "tall"
          ? "h-14 @min-[48rem]:h-20"
          : "h-14 @min-[48rem]:h-16";
  const gapClass = navGap === "compact" ? "gap-0.5" : navGap === "wide" ? "gap-3" : "gap-1.5";
  const weightClass =
    navWeight === "700" ? "font-bold" : navWeight === "600" ? "font-semibold" : "font-medium";
  const shadowClass = navShadow === "md" ? "shadow-md" : navShadow === "sm" ? "shadow-xs" : "";

  const useGradientNav = !isTransparentNow && navBgMode === "gradient" && Boolean(navBgGradientEnd);
  const effectiveBgStyle: CSSProperties = {
    backgroundColor: isTransparentNow
      ? "rgba(0, 0, 0, 0.26)"
      : useGradientNav
        ? undefined
        : navBackdrop === "solid"
          ? navBgColor
          : `color-mix(in srgb, ${navBgColor} ${navBgOpacity}%, transparent)`,
    backgroundImage: useGradientNav
      ? `linear-gradient(${navBgGradientAngle}deg, ${
          navBackdrop === "solid"
            ? navBgColor
            : `color-mix(in srgb, ${navBgColor} ${navBgOpacity}%, transparent)`
        }, ${
          navBackdrop === "solid"
            ? navBgGradientEnd
            : `color-mix(in srgb, ${navBgGradientEnd} ${navBgOpacity}%, transparent)`
        })`
      : undefined,
    color: effectiveNavTextColor,
    fontFamily: navFontStack,
    borderColor: isTransparentNow
      ? "rgba(255, 255, 255, 0.14)"
      : navBorder
        ? `color-mix(in srgb, ${navTextColor} 12%, transparent)`
        : "transparent",
  };

  const getItemProps = (isActive: boolean): { className: string; style: CSSProperties } => {
    const base = `px-3 py-2 transition-all hover:opacity-80 ${
      navUppercase ? "uppercase" : ""
    } ${navLetterSpacingClass} ${isActive ? "font-semibold" : weightClass}`;

    if (navActiveStyle === "underline") {
      return {
        className: `${base} rounded-t-lg border-b-2`,
        style: {
          color: isActive ? navActiveColor : effectiveNavTextColor,
          borderBottomColor: isActive ? navActiveColor : "transparent",
        },
      };
    }

    if (navActiveStyle === "pill") {
      return {
        className: `${base} rounded-full`,
        style: {
          color: isActive ? navActiveColor : effectiveNavTextColor,
          backgroundColor: isActive
            ? `color-mix(in srgb, ${navActiveColor} 14%, transparent)`
            : "transparent",
        },
      };
    }

    return {
      className: `${base} rounded-lg`,
      style: { color: isActive ? navActiveColor : effectiveNavTextColor },
    };
  };

  const brandBlock = (
    <Link
      href={homeHref}
      onClick={(e) => (interactive ? selectSection(e, "brand") : preventInPreview(e))}
      title={interactive ? "Bấm để sửa Logo & Thương hiệu" : undefined}
      className={`flex items-center gap-2.5 shrink-0 rounded-lg px-1 -mx-1 ${sectionRing("brand")}`}
    >
      {logoSrc && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={logoSrc}
          alt={siteName}
          style={{ height: `${logoHeight}px` }}
          className="w-auto max-h-[44px] @min-[48rem]:max-h-none max-w-[200px] object-contain"
        />
      )}
      {(!logoSrc || !headerConfig.hideSiteName) && (
        <span className="text-base font-bold tracking-tight" style={{ color: effectiveNavTextColor }}>
          {siteName}
        </span>
      )}
    </Link>
  );

  const navMenuBlock = topItems.length > 0 && (
    <nav
      onClick={(e) => interactive && selectSection(e, "nav")}
      title={interactive ? "Bấm để sửa danh sách Menu (2 cấp)" : undefined}
      className={`hidden @min-[56rem]:flex items-center flex-wrap rounded-xl px-1 ${gapClass} ${sectionRing("nav")}`}
      style={{ fontSize: `${navFontSize}px` }}
      aria-label="Menu chính"
    >
      {topItems.map((item) => {
        const childrenItems = getChildren(item.id);
        const href = resolveNavHref(item);
        const isActive =
          (item.target_type === "page" && item.target_slug === currentSlug) ||
          childrenItems.some((c) => c.target_type === "page" && c.target_slug === currentSlug);

        const itemProps = getItemProps(isActive);

        if (childrenItems.length === 0) {
          return isExternalHref(href) ? (
            <a
              key={item.id}
              href={href}
              onClick={preventInPreview}
              target={isPreview ? undefined : "_blank"}
              rel="noopener noreferrer"
              style={itemProps.style}
              className={itemProps.className}
            >
              {item.label}
            </a>
          ) : (
            <Link
              key={item.id}
              href={href}
              onClick={preventInPreview}
              style={itemProps.style}
              className={itemProps.className}
            >
              {item.label}
            </Link>
          );
        }

        return (
          <div
            key={item.id}
            className="relative group"
            onMouseEnter={() => setOpenDropdownId(item.id)}
            onMouseLeave={() => setOpenDropdownId(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdownId((prev) => (prev === item.id ? null : item.id))}
              style={itemProps.style}
              className={`inline-flex items-center gap-1 cursor-pointer ${itemProps.className}`}
            >
              <span>{item.label}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>

            {openDropdownId === item.id && (
              <div className="absolute left-0 top-full pt-1.5 min-w-[200px] z-50">
                <div
                  className={`${dropdownRadiusClass} border shadow-lg p-1.5 space-y-0.5`}
                  style={{
                    backgroundColor: navBgColor,
                    color: navTextColor,
                    borderColor: `color-mix(in srgb, ${navTextColor} 14%, transparent)`,
                  }}
                >
                  {childrenItems.map((child) => {
                    const cHref = resolveNavHref(child);
                    const cActive =
                      child.target_type === "page" && child.target_slug === currentSlug;
                    const cStyle = { color: cActive ? navActiveColor : navTextColor };
                    const cls = `block px-3 py-2 rounded-lg transition-opacity hover:opacity-75 ${
                      cActive ? "font-semibold" : "font-medium"
                    }`;
                    return isExternalHref(cHref) ? (
                      <a
                        key={child.id}
                        href={cHref}
                        style={cStyle}
                        target={isPreview ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          preventInPreview(e);
                          setOpenDropdownId(null);
                        }}
                        className={cls}
                      >
                        {child.label}
                      </a>
                    ) : (
                      <Link
                        key={child.id}
                        href={cHref}
                        style={cStyle}
                        onClick={(e) => {
                          preventInPreview(e);
                          setOpenDropdownId(null);
                        }}
                        className={cls}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  const secondaryCtaStyleObj: CSSProperties =
    ctaSecondaryStyle === "soft"
      ? {
          color: navTextColor,
          backgroundColor: `color-mix(in srgb, ${navTextColor} 10%, transparent)`,
        }
      : ctaSecondaryStyle === "ghost"
        ? { color: navTextColor, backgroundColor: "transparent" }
        : {
            color: navTextColor,
            borderColor: `color-mix(in srgb, ${navTextColor} 28%, transparent)`,
          };

  const actionsBlock = (
    <div className="flex items-center gap-2 shrink-0">
      {showSecondaryCta && (
        <a
          href={headerConfig.ctaSecondaryHref || "#"}
          onClick={(e) => (interactive ? selectSection(e, "cta") : preventInPreview(e))}
          title={interactive ? "Bấm để sửa nút CTA phụ" : undefined}
          target={
            !isPreview && isExternalHref(headerConfig.ctaSecondaryHref || "") ? "_blank" : undefined
          }
          rel={
            !isPreview && isExternalHref(headerConfig.ctaSecondaryHref || "")
              ? "noopener noreferrer"
              : undefined
          }
          style={secondaryCtaStyleObj}
          className={`hidden @min-[44rem]:inline-flex items-center justify-center gap-1.5 ${ctaSizeClass} ${ctaRadiusClass} font-semibold hover:opacity-80 transition-opacity ${
            ctaSecondaryStyle === "outline" ? "border" : ""
          } ${sectionRing("cta")}`}
        >
          <span>{headerConfig.ctaSecondaryLabel}</span>
        </a>
      )}

      {headerConfig.ctaEnabled && headerConfig.ctaLabel?.trim() && (
        <a
          href={headerConfig.ctaHref || "#"}
          onClick={(e) => (interactive ? selectSection(e, "cta") : preventInPreview(e))}
          title={interactive ? "Bấm để sửa nút CTA" : undefined}
          target={!isPreview && isExternalHref(headerConfig.ctaHref || "") ? "_blank" : undefined}
          rel={
            !isPreview && isExternalHref(headerConfig.ctaHref || "")
              ? "noopener noreferrer"
              : undefined
          }
          style={{ backgroundColor: ctaBgColor, color: ctaTextColor }}
          className={`${
            ctaShowOnMobile ? "inline-flex" : "hidden @min-[36rem]:inline-flex"
          } items-center justify-center gap-1.5 ${ctaSizeClass} ${ctaRadiusClass} font-semibold hover:opacity-90 transition-opacity ${sectionRing("cta")}`}
        >
          {CtaIconComponent && ctaIconKey !== "arrow-right" && (
            <CtaIconComponent className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{headerConfig.ctaLabel}</span>
          {CtaIconComponent && ctaIconKey === "arrow-right" && (
            <CtaIconComponent className="w-3.5 h-3.5 shrink-0" />
          )}
        </a>
      )}

      {topItems.length > 0 && (
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Mở menu"
          style={{ color: effectiveNavTextColor }}
          className="@min-[56rem]:hidden p-2 rounded-xl hover:opacity-75 transition-opacity cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}
    </div>
  );

  const isFloatingPill = navLayout === "floating-pill";

  return (
    <div
      className={`@container relative ${isPreview ? "min-h-full" : "min-h-screen"} flex flex-col`}
      style={{ fontFamily: "var(--font-lexend-deca), var(--font-be-vietnam-pro), sans-serif" }}
    >
      {/* TOP ANNOUNCEMENT BAR */}
      {showAnnouncement && (
        <div
          onClick={(e) => interactive && selectSection(e, "announcement")}
          title={interactive ? "Bấm để sửa Thanh thông báo trên cùng" : undefined}
          className={`w-full px-4 py-2 text-center font-medium relative overflow-hidden group/ann ${
            headerConfig.announcementDismissible ? "pr-9" : ""
          } ${sectionRing("announcement")}`}
          style={{
            backgroundColor: annBgGradientEnd ? undefined : annBgColor,
            backgroundImage: annBgGradientEnd
              ? `linear-gradient(90deg, ${annBgColor}, ${annBgGradientEnd})`
              : undefined,
            color: annTextColor,
            fontSize: `${annFontSize}px`,
          }}
        >
          {annMode === "marquee" ? (
            <div className="overflow-hidden whitespace-nowrap">
              <div className="gp-marquee-track items-center gap-8">
                {[0, 1].map((dup) => (
                  <span key={dup} className="inline-flex items-center gap-2 pr-8">
                    {annBadge && (
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${annTextColor} 18%, transparent)`,
                        }}
                      >
                        {annBadge}
                      </span>
                    )}
                    {headerConfig.announcementHref?.trim() ? (
                      <a
                        href={headerConfig.announcementHref}
                        onClick={preventInPreview}
                        target={
                          !isPreview && isExternalHref(headerConfig.announcementHref)
                            ? "_blank"
                            : undefined
                        }
                        rel={
                          !isPreview && isExternalHref(headerConfig.announcementHref)
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="inline-flex items-center gap-1.5 hover:underline"
                      >
                        <span>{headerConfig.announcementText}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span>{headerConfig.announcementText}</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="inline-flex items-center justify-center gap-2 flex-wrap">
              {annBadge && (
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${annTextColor} 18%, transparent)`,
                  }}
                >
                  {annBadge}
                </span>
              )}
              {headerConfig.announcementHref?.trim() ? (
                <a
                  href={headerConfig.announcementHref}
                  onClick={preventInPreview}
                  target={
                    !isPreview && isExternalHref(headerConfig.announcementHref)
                      ? "_blank"
                      : undefined
                  }
                  rel={
                    !isPreview && isExternalHref(headerConfig.announcementHref)
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="inline-flex items-center justify-center gap-1.5 hover:underline"
                >
                  <span>{headerConfig.announcementText}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              ) : (
                <span>{headerConfig.announcementText}</span>
              )}
            </div>
          )}

          {headerConfig.announcementDismissible && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAnnouncementDismissed(true);
              }}
              aria-label="Đóng thông báo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md hover:opacity-75 cursor-pointer"
              style={{ color: annTextColor }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* STICKY / FLOATING NAVBAR */}
      {isFloatingPill ? (
        <div
          className={`${
            isSticky ? "sticky top-3 z-40" : "relative z-30 pt-3"
          } w-full px-3 @min-[48rem]:px-6 pointer-events-none`}
        >
          <header
            onClick={(e) => interactive && selectSection(e, "navbar")}
            title={interactive ? "Bấm để sửa giao diện thanh Navbar" : undefined}
            className={`pointer-events-auto ${navMaxWidthClass} mx-auto px-4 @min-[48rem]:px-6 ${heightClass} rounded-full flex items-center justify-between gap-4 border transition-all duration-200 ${
              navBackdrop !== "solid" && !isTransparentNow ? navBlurClass : ""
            } ${shadowClass || "shadow-md"} ${sectionRing("navbar")}`}
            style={effectiveBgStyle}
          >
            {brandBlock}
            {navMenuBlock}
            {actionsBlock}
          </header>
        </div>
      ) : (
        <header
          onClick={(e) => interactive && selectSection(e, "navbar")}
          title={interactive ? "Bấm để sửa giao diện thanh Navbar" : undefined}
          className={`${
            isHeroOverlay
              ? heroOverlayPinned
                ? "fixed top-0 left-0 right-0 z-40"
                : "absolute left-0 right-0 z-40"
              : isTransparentTopMode
                ? isSticky
                  ? "fixed top-0 left-0 right-0 z-40"
                  : "absolute top-0 left-0 right-0 z-30"
                : isSticky
                  ? "sticky top-0 z-40"
                  : "relative z-30"
          } w-full border-b transition-all duration-300 ${
            navBackdrop !== "solid" ? navBlurClass : ""
          } ${isTransparentNow ? "" : shadowClass} ${sectionRing("navbar")}`}
          style={
            isHeroOverlay && !heroOverlayPinned
              ? { ...effectiveBgStyle, top: "62vh" }
              : effectiveBgStyle
          }
        >
          {navLayout === "centered-logo" ? (
            <div
              className={`${navMaxWidthClass} mx-auto px-4 @min-[48rem]:px-8 py-2.5 flex flex-col gap-2`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="hidden @min-[56rem]:block w-32" />
                <div className="flex-1 flex justify-start @min-[56rem]:justify-center">
                  {brandBlock}
                </div>
                <div className="@min-[56rem]:w-32 flex justify-end">{actionsBlock}</div>
              </div>
              {topItems.length > 0 && (
                <div className="hidden @min-[56rem]:flex justify-center pt-1 border-t border-current/10">
                  {navMenuBlock}
                </div>
              )}
            </div>
          ) : navLayout === "left" ? (
            <div
              className={`${navMaxWidthClass} mx-auto px-4 @min-[48rem]:px-8 ${heightClass} flex items-center justify-between gap-4`}
            >
              <div className="flex items-center gap-6 min-w-0">
                {brandBlock}
                {navMenuBlock}
              </div>
              {actionsBlock}
            </div>
          ) : (
            <div
              className={`${navMaxWidthClass} mx-auto px-4 @min-[48rem]:px-8 ${heightClass} flex items-center justify-between gap-4`}
            >
              {brandBlock}
              {navMenuBlock}
              {actionsBlock}
            </div>
          )}
        </header>
      )}

      {/* MOBILE DRAWER MENU (đồng bộ màu theo Navbar) */}
      {mobileMenuOpen && (
        <div
          className={`${isPreview ? "absolute" : "fixed"} inset-0 z-50 @min-[56rem]:hidden bg-black/50 backdrop-blur-xs flex ${
            mobileDrawerSide === "left" ? "justify-start" : "justify-end"
          }`}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className={`${
              mobileDrawerSide === "full" ? "w-full" : "w-[82%] max-w-xs"
            } h-full shadow-2xl flex flex-col overflow-y-auto`}
            style={{
              backgroundColor: navBgColor,
              color: navTextColor,
              fontFamily: navFontStack,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between px-5 h-16 border-b shrink-0"
              style={{ borderColor: `color-mix(in srgb, ${navTextColor} 14%, transparent)` }}
            >
              <span className="font-bold text-sm">{siteName}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Đóng menu"
                className="p-1.5 rounded-lg hover:opacity-75 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="p-4 space-y-1 flex-1">
              {topItems.map((item) => {
                const childrenItems = getChildren(item.id);
                const href = resolveNavHref(item);
                const isActive = item.target_type === "page" && item.target_slug === currentSlug;
                const linkStyle: CSSProperties = {
                  color: isActive ? navActiveColor : navTextColor,
                  backgroundColor: isActive
                    ? `color-mix(in srgb, ${navActiveColor} 12%, transparent)`
                    : "transparent",
                };

                return (
                  <div key={item.id} className="space-y-1">
                    {isExternalHref(href) ? (
                      <a
                        href={href}
                        target={isPreview ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          preventInPreview(e);
                          setMobileMenuOpen(false);
                        }}
                        style={linkStyle}
                        className={`block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                          navUppercase ? "uppercase tracking-wider text-xs" : ""
                        }`}
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={href}
                        onClick={(e) => {
                          preventInPreview(e);
                          setMobileMenuOpen(false);
                        }}
                        style={linkStyle}
                        className={`block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                          navUppercase ? "uppercase tracking-wider text-xs" : ""
                        }`}
                      >
                        {item.label}
                      </Link>
                    )}

                    {childrenItems.length > 0 && (
                      <div
                        className="pl-4 border-l ml-3 space-y-0.5"
                        style={{
                          borderColor: `color-mix(in srgb, ${navTextColor} 18%, transparent)`,
                        }}
                      >
                        {childrenItems.map((child) => {
                          const cHref = resolveNavHref(child);
                          const cActive =
                            child.target_type === "page" && child.target_slug === currentSlug;
                          const cStyle: CSSProperties = {
                            color: cActive ? navActiveColor : navTextColor,
                            opacity: cActive ? 1 : 0.8,
                          };
                          return isExternalHref(cHref) ? (
                            <a
                              key={child.id}
                              href={cHref}
                              target={isPreview ? undefined : "_blank"}
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                preventInPreview(e);
                                setMobileMenuOpen(false);
                              }}
                              style={cStyle}
                              className="block px-3 py-2 rounded-lg text-xs font-medium"
                            >
                              {child.label}
                            </a>
                          ) : (
                            <Link
                              key={child.id}
                              href={cHref}
                              onClick={(e) => {
                                preventInPreview(e);
                                setMobileMenuOpen(false);
                              }}
                              style={cStyle}
                              className="block px-3 py-2 rounded-lg text-xs font-medium"
                            >
                              {child.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {((headerConfig.ctaEnabled && headerConfig.ctaLabel?.trim()) ||
              showSecondaryCta ||
              mobileDrawerShowContact) && (
              <div
                className="p-4 border-t space-y-2.5"
                style={{ borderColor: `color-mix(in srgb, ${navTextColor} 14%, transparent)` }}
              >
                {headerConfig.ctaEnabled && headerConfig.ctaLabel?.trim() && (
                  <a
                    href={headerConfig.ctaHref || "#"}
                    onClick={(e) => {
                      preventInPreview(e);
                      setMobileMenuOpen(false);
                    }}
                    style={{ backgroundColor: ctaBgColor, color: ctaTextColor }}
                    className={`w-full inline-flex items-center justify-center gap-1.5 h-11 ${ctaRadiusClass} text-sm font-semibold`}
                  >
                    {CtaIconComponent && ctaIconKey !== "arrow-right" && (
                      <CtaIconComponent className="w-4 h-4 shrink-0" />
                    )}
                    <span>{headerConfig.ctaLabel}</span>
                    {CtaIconComponent && ctaIconKey === "arrow-right" && (
                      <CtaIconComponent className="w-4 h-4 shrink-0" />
                    )}
                  </a>
                )}

                {showSecondaryCta && (
                  <a
                    href={headerConfig.ctaSecondaryHref || "#"}
                    onClick={(e) => {
                      preventInPreview(e);
                      setMobileMenuOpen(false);
                    }}
                    style={secondaryCtaStyleObj}
                    className={`w-full inline-flex items-center justify-center h-10 ${ctaRadiusClass} text-xs font-semibold ${
                      ctaSecondaryStyle === "outline" ? "border" : ""
                    }`}
                  >
                    {headerConfig.ctaSecondaryLabel}
                  </a>
                )}

                {mobileDrawerShowContact && floating.phone?.trim() && (
                  <a
                    href={`tel:${floating.phone}`}
                    onClick={preventInPreview}
                    className="flex items-center justify-center gap-2 text-xs font-semibold pt-1 opacity-85 hover:opacity-100"
                    style={{ color: navTextColor }}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Hotline: {floating.phone}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MAIN PAGE CONTENT */}
      <div className="flex-1">{children}</div>
      {!isPreview && <TrackingScripts tracking={headerConfig.tracking} />}

      {/* FOOTER ĐỘNG (1-4 CỘT HOẶC CĂN GIỮA) */}
      {(footerColumns.length > 0 || headerConfig.copyrightText) &&
        (() => {
          const fs = headerConfig.footerStyle || {};
          const fLayout = fs.layout || "columns";
          const fPadClass =
            fs.padding === "compact"
              ? "py-8"
              : fs.padding === "spacious"
                ? "pt-12 pb-10"
                : "py-12";
          const fShowLogo = fs.showLogo !== false;
          const fBg = isSafeColor(fs.bgColor) ? fs.bgColor : "#F8F7F4";
          const fText = isSafeColor(fs.textColor) ? fs.textColor : "#111111";
          const fAccent = isSafeColor(fs.accentColor) ? fs.accentColor : "#B88A44";
          const fFontKey: FontId = fs.font && fs.font in FONT_STACKS ? fs.font : "lexend-deca";
          const fHeadingFontKey: FontId =
            fs.headingFont && fs.headingFont in FONT_STACKS ? fs.headingFont : fFontKey;
          const fHeadingColor = isSafeColor(fs.headingColor) ? fs.headingColor : fAccent;
          const fHeadingSize =
            typeof fs.headingSize === "number" && fs.headingSize >= 12 && fs.headingSize <= 24
              ? fs.headingSize
              : undefined;
          const fFontSize =
            typeof fs.fontSize === "number" && fs.fontSize >= 12 && fs.fontSize <= 16
              ? fs.fontSize
              : 14;
          const fCopyrightBg = isSafeColor(fs.copyrightBgColor) ? fs.copyrightBgColor : "";
          const fCopyrightText = isSafeColor(fs.copyrightTextColor)
            ? fs.copyrightTextColor
            : "#FFFFFF";
          const fBorder = `color-mix(in srgb, ${fText} 14%, transparent)`;
          const fMuted = `color-mix(in srgb, ${fText} 72%, transparent)`;
          const cols = footerColumns.slice(0, 4);
          const colGridClass =
            cols.length === 2
              ? "@min-[44rem]:grid-cols-2"
              : cols.length === 3
                ? "@min-[44rem]:grid-cols-3"
                : cols.length >= 4
                  ? "@min-[44rem]:grid-cols-2 @min-[60rem]:grid-cols-4"
                  : "";

          const socials = headerConfig.socialLinks || {};
          const rawSocials: { key: SocialPlatformKey; label: string; href?: string }[] = [
            { key: "facebook", label: "Facebook", href: socials.facebook },
            { key: "tiktok", label: "TikTok", href: socials.tiktok },
            { key: "instagram", label: "Instagram", href: socials.instagram },
            { key: "shopee", label: "Shopee", href: socials.shopee },
            { key: "youtube", label: "YouTube", href: socials.youtube },
          ];
          const socialList = rawSocials.filter(
            (s): s is { key: SocialPlatformKey; label: string; href: string } =>
              Boolean(s.href && /^https?:\/\//i.test(s.href.trim()))
          );

          const isDarkFooter = (() => {
            const m = (fBg || "").match(/^#([0-9a-f]{6})$/i);
            if (!m) return false;
            const n = Number.parseInt(m[1], 16);
            const lum =
              (0.299 * ((n >> 16) & 255) +
                0.587 * ((n >> 8) & 255) +
                0.114 * (n & 255)) /
              255;
            return lum < 0.45;
          })();

          const socialDisplayStyle = fs.socialDisplayStyle || "icon";
          const socialColorMode = fs.socialColorMode || "brand";
          const socialPlacement = fs.socialPlacement || "column";
          const socialColumnIndex =
            cols.length > 0
              ? Math.min(Math.max(0, fs.socialColumnIndex ?? 1), cols.length - 1)
              : 0;
          const socialHeading = fs.socialHeading?.trim() || "";
          const showSocialsInColumn =
            socialList.length > 0 &&
            socialPlacement === "column" &&
            fLayout === "columns" &&
            cols.length > 0;
          const showSocialsInBottom = socialList.length > 0 && !showSocialsInColumn;
          const hasRightFloating =
            Boolean(floating.enabled) && (floating.position || "right") === "right";

          const renderSocialLinks = (align: "start" | "center" = "start") => {
            if (socialList.length === 0) return null;
            return (
              <div
                className={`flex flex-wrap items-center gap-2.5 ${
                  align === "center" ? "justify-center" : "justify-start"
                }`}
              >
                {socialList.map((s) => {
                  const brand = SOCIAL_BRAND_META[s.key];
                  const useBrand = socialColorMode === "brand";
                  const brandBg = isDarkFooter && brand.darkBg ? brand.darkBg : brand.bg;

                  if (socialDisplayStyle === "text") {
                    return (
                      <a
                        key={s.key}
                        href={s.href}
                        onClick={preventInPreview}
                        target={isPreview ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        style={{ borderColor: fBorder, color: fText }}
                        className="px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-opacity hover:opacity-80"
                      >
                        {s.label}
                      </a>
                    );
                  }

                  if (socialDisplayStyle === "icon-text") {
                    return (
                      <a
                        key={s.key}
                        href={s.href}
                        onClick={preventInPreview}
                        target={isPreview ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        title={s.label}
                        style={
                          useBrand
                            ? { background: brandBg, color: brand.fg, borderColor: "transparent" }
                            : { borderColor: fBorder, color: fText }
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-transform hover:scale-[1.03] hover:opacity-90"
                      >
                        <SocialPlatformIcon platform={s.key} className="w-3.5 h-3.5 shrink-0" />
                        <span>{s.label}</span>
                      </a>
                    );
                  }

                  return (
                    <a
                      key={s.key}
                      href={s.href}
                      onClick={preventInPreview}
                      target={isPreview ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      title={s.label}
                      style={
                        useBrand
                          ? { background: brandBg, color: brand.fg }
                          : { borderColor: fBorder, color: fText }
                      }
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-105 hover:opacity-90 shadow-xs ${
                        useBrand ? "ring-1 ring-black/5" : "border"
                      }`}
                    >
                      <SocialPlatformIcon platform={s.key} className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            );
          };

          return (
            <footer
              onClick={(e) => interactive && selectSection(e, "footer")}
              title={interactive ? "Bấm để sửa cấu hình Footer (1–4 cột)" : undefined}
              className={`border-t ${sectionRing("footer")}`}
              style={{
                backgroundColor: fBg,
                color: fText,
                borderColor: fBorder,
                fontFamily: FONT_STACKS[fFontKey],
                fontSize: `${fFontSize}px`,
              }}
            >
              <div
                className={`${
                  fHeadingSize ? navMaxWidthClass : "max-w-[1200px]"
                } mx-auto px-5 @min-[40rem]:px-8 ${fPadClass} space-y-8`}
              >
                {fShowLogo && (logoSrc || siteName) && (
                  <div
                    className={`flex items-center gap-3 ${
                      fLayout === "centered" ? "justify-center" : "justify-start"
                    }`}
                  >
                    {logoSrc && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={logoSrc}
                        alt={siteName}
                        className="h-9 w-auto max-w-[140px] object-contain"
                      />
                    )}
                    {(!logoSrc || !headerConfig.hideSiteName) && (
                      <span className="text-base font-bold tracking-tight">{siteName}</span>
                    )}
                  </div>
                )}

                {cols.length > 0 &&
                  (fLayout === "centered" ? (
                    <div className="max-w-2xl mx-auto text-center space-y-5">
                      {cols[0]?.description && (
                        <p
                          className="leading-relaxed whitespace-pre-line"
                          style={{ color: fMuted }}
                        >
                          {cols[0].description}
                        </p>
                      )}
                      {cols.flatMap((c) => c.links || []).length > 0 && (
                        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                          {cols
                            .flatMap((c) => c.links || [])
                            .map((lnk, lIdx) =>
                              isExternalHref(lnk.href) ? (
                                <a
                                  key={lIdx}
                                  href={lnk.href}
                                  onClick={preventInPreview}
                                  target={isPreview ? undefined : "_blank"}
                                  rel="noopener noreferrer"
                                  className="font-medium hover:underline transition-opacity hover:opacity-80"
                                >
                                  {lnk.label}
                                </a>
                              ) : (
                                <Link
                                  key={lIdx}
                                  href={lnk.href}
                                  onClick={preventInPreview}
                                  className="font-medium hover:underline transition-opacity hover:opacity-80"
                                >
                                  {lnk.label}
                                </Link>
                              )
                            )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className={`grid grid-cols-1 gap-8 @min-[44rem]:gap-10 ${colGridClass}`}>
                      {cols.map((col, idx) => (
                        <div key={idx} className={fHeadingSize ? "space-y-4" : "space-y-3"}>
                          <h3
                            className={
                              fHeadingSize
                                ? "font-bold uppercase tracking-[0.06em] !mb-8"
                                : "text-xs font-bold uppercase tracking-[0.15em]"
                            }
                            style={{
                              color: fHeadingColor,
                              fontFamily: FONT_STACKS[fHeadingFontKey],
                              ...(fHeadingSize ? { fontSize: `${fHeadingSize}px` } : {}),
                            }}
                          >
                            {col.title}
                          </h3>
                          {col.subheading && (
                            <p
                              className="font-bold uppercase tracking-[0.08em] leading-snug"
                              style={{
                                color: fHeadingColor,
                                fontFamily: FONT_STACKS[fHeadingFontKey],
                                fontSize: fHeadingSize ? `${Math.round(fHeadingSize * 1.25)}px` : "16px",
                              }}
                            >
                              {col.subheading}
                            </p>
                          )}
                          {col.type === "contact-form" ? (
                            <FooterContactForm
                              pageSlug={currentSlug || headerConfig.homePageSlug || "trang-chu"}
                              col={col}
                              isPreview={isPreview}
                              isDarkFooter={(() => {
                                const m = (fBg || "").match(/^#([0-9a-f]{6})$/i);
                                if (!m) return false;
                                const n = Number.parseInt(m[1], 16);
                                const lum =
                                  (0.299 * ((n >> 16) & 255) +
                                    0.587 * ((n >> 8) & 255) +
                                    0.114 * (n & 255)) /
                                  255;
                                return lum < 0.45;
                              })()}
                              accentColor={fAccent}
                            />
                          ) : (
                            <>
                              {col.description && (
                                <p
                                  className={`whitespace-pre-line ${
                                    fHeadingSize ? "leading-[1.7] !mt-1" : "leading-[1.85] font-light"
                                  }`}
                                  style={{ color: fMuted }}
                                >
                                  {col.description}
                                </p>
                              )}
                              {col.links && col.links.length > 0 && (
                                <ul className={fHeadingSize ? "space-y-3" : "space-y-2 pt-1"}>
                                  {col.links.map((lnk, lIdx) => (
                                    <li key={lIdx}>
                                      {isExternalHref(lnk.href) ? (
                                        <a
                                          href={lnk.href}
                                          onClick={preventInPreview}
                                          target={isPreview ? undefined : "_blank"}
                                          rel="noopener noreferrer"
                                          style={{ color: fHeadingSize ? fText : fMuted }}
                                          className={`${
                                            fHeadingSize ? "font-semibold" : ""
                                          } hover:underline transition-opacity hover:opacity-75`}
                                        >
                                          {lnk.label}
                                        </a>
                                      ) : (
                                        <Link
                                          href={lnk.href}
                                          onClick={preventInPreview}
                                          style={{ color: fHeadingSize ? fText : fMuted }}
                                          className={`${
                                            fHeadingSize ? "font-semibold" : ""
                                          } hover:underline transition-opacity hover:opacity-75`}
                                        >
                                          {lnk.label}
                                        </Link>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </>
                          )}
                          {showSocialsInColumn && idx === socialColumnIndex && (
                            <div className="pt-3 space-y-2">
                              {socialHeading && (
                                <p
                                  className="text-[11px] font-semibold uppercase tracking-[0.12em]"
                                  style={{ color: fMuted }}
                                >
                                  {socialHeading}
                                </p>
                              )}
                              {renderSocialLinks("start")}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}

                {!fCopyrightBg && (
                  <div
                    onClick={(e) => interactive && selectSection(e, "legal")}
                    title={interactive ? "Bấm để sửa Bản quyền & Liên kết pháp lý" : undefined}
                    className={`pt-6 border-t flex flex-col @min-[40rem]:flex-row items-center justify-between gap-3 text-xs rounded-lg ${
                      hasRightFloating ? "@min-[40rem]:pr-16" : ""
                    } ${sectionRing("legal")}`}
                    style={{ borderColor: fBorder, color: fMuted }}
                  >
                    <div className="flex flex-wrap items-center justify-center @min-[40rem]:justify-start gap-x-4 gap-y-1">
                      <span>
                        {headerConfig.copyrightText || `© ${new Date().getFullYear()} ${siteName}`}
                      </span>
                      {(headerConfig.legalLinks || [])
                        .filter((l) => l.label?.trim() && l.href?.trim())
                        .map((l, idx) =>
                          isExternalHref(l.href) ? (
                            <a
                              key={idx}
                              href={l.href}
                              onClick={preventInPreview}
                              target={isPreview ? undefined : "_blank"}
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              {l.label}
                            </a>
                          ) : (
                            <Link
                              key={idx}
                              href={l.href}
                              onClick={preventInPreview}
                              className="hover:underline"
                            >
                              {l.label}
                            </Link>
                          )
                        )}
                    </div>
                    {showSocialsInBottom ? (
                      renderSocialLinks("center")
                    ) : (
                      <span className="tracking-wider uppercase text-[11px] font-medium">
                        {siteName}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {fCopyrightBg && (
                <div
                  onClick={(e) => interactive && selectSection(e, "legal")}
                  title={interactive ? "Bấm để sửa Bản quyền & Liên kết pháp lý" : undefined}
                  className={`w-full py-3.5 px-4 text-center text-[11px] font-semibold uppercase tracking-[0.04em] ${sectionRing("legal")}`}
                  style={{
                    backgroundColor: fCopyrightBg,
                    color: fCopyrightText,
                    fontFamily: FONT_STACKS[fFontKey],
                  }}
                >
                  {headerConfig.copyrightText || `© ${new Date().getFullYear()} ${siteName}`}
                </div>
              )}
            </footer>
          );
        })()}

      {/* FLOATING ACTION BAR ĐỘNG — 4 CHẾ ĐỘ (ICON / PILL / MOBILE BOTTOM-BAR / SPEED-DIAL) */}
      {(showFloatingCall ||
        showFloatingZalo ||
        (floating.enabled && (floating.customButtons?.length || 0) > 0) ||
        (floating.enabled && floating.showBackToTop)) &&
        (!isPreview || showFloatingInPreview) &&
        (() => {
          const fStyle = floating.style || "icon";
          const fSize = floating.size || "md";
          const fVisibility = floating.visibility || "all";
          const bottomPx =
            typeof floating.bottomOffset === "number" &&
            floating.bottomOffset >= 12 &&
            floating.bottomOffset <= 96
              ? floating.bottomOffset
              : 20;
          const sidePx =
            typeof floating.sideOffset === "number" &&
            floating.sideOffset >= 12 &&
            floating.sideOffset <= 48
              ? floating.sideOffset
              : 20;
          const callBg = isSafeColor(floating.callBgColor) ? floating.callBgColor : "#111111";
          const callFg = isSafeColor(floating.callTextColor) ? floating.callTextColor : "#FFFFFF";
          const callLabel = floating.callLabel?.trim() || "Gọi ngay";
          const callIconSrc = resolveMediaUrl(floating.callIconUrl?.trim() || undefined);
          const zaloBg = isSafeColor(floating.zaloBgColor) ? floating.zaloBgColor : "#0068FF";
          const zaloFg = isSafeColor(floating.zaloTextColor) ? floating.zaloTextColor : "#FFFFFF";
          const zaloLabel = floating.zaloLabel?.trim() || "Nhắn Zalo";
          const zaloIconSrc = resolveMediaUrl(floating.zaloIconUrl?.trim() || undefined);

          const renderButtonVisual = (
            imgSrc: string | undefined,
            fallback: ReactNode,
            alt: string,
            asFullCircle: boolean
          ) => {
            if (imgSrc) {
              return (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={imgSrc}
                  alt={alt}
                  className={
                    asFullCircle
                      ? "w-full h-full rounded-full object-cover"
                      : "w-5 h-5 rounded-full object-cover shrink-0"
                  }
                />
              );
            }
            return fallback;
          };

          const iconSizeClass =
            fSize === "sm" ? "w-10 h-10" : fSize === "lg" ? "w-14 h-14" : "w-12 h-12";
          const pillHeightClass =
            fSize === "sm"
              ? "h-9 px-3 text-[11px]"
              : fSize === "lg"
                ? "h-12 px-4 text-sm"
                : "h-10 px-3.5 text-xs";
          const visibilityClass =
            fVisibility === "mobile-only"
              ? "@min-[48rem]:hidden"
              : fVisibility === "desktop-only"
                ? "hidden @min-[48rem]:flex"
                : "";
          const isPill = fStyle === "pill";
          const isBottomBar = fStyle === "bottom-bar";
          const isSpeedDial = fStyle === "speed-dial";
          const alignEnd = floating.position !== "left";

          const validCustomButtons = (floating.customButtons || []).filter(
            (b) => b.label?.trim() && b.href?.trim()
          );

          const renderCornerButtons = () => (
            <>
              {floating.enabled && floating.showBackToTop && (
                <button
                  type="button"
                  onClick={(e) => {
                    if (isPreview) {
                      const scrollParent = (e.currentTarget as HTMLElement).closest(
                        "[data-preview-scroll]"
                      );
                      scrollParent?.scrollTo({ top: 0, behavior: "smooth" });
                      return;
                    }
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  aria-label="Lên đầu trang"
                  title="Lên đầu trang"
                  className={`${
                    isPill ? `${pillHeightClass} rounded-full gap-1.5` : "w-11 h-11 rounded-full"
                  } bg-white/95 text-[#111111] border border-zinc-200 shadow-md hover:scale-105 transition-transform inline-flex items-center justify-center font-semibold cursor-pointer`}
                >
                  <ArrowUp className="w-4 h-4 shrink-0" />
                  {isPill && <span>Đầu trang</span>}
                </button>
              )}

              {floating.enabled &&
                validCustomButtons.map((btn) => {
                  const bg = isSafeColor(btn.bgColor) ? btn.bgColor : "#111111";
                  const fg = isSafeColor(btn.textColor) ? btn.textColor : "#FFFFFF";
                  const btnImgSrc = resolveMediaUrl(btn.imageUrl?.trim() || undefined);
                  const Icon =
                    btn.icon === "phone"
                      ? Phone
                      : btn.icon === "maps"
                        ? MapPin
                        : btn.icon === "messenger" || btn.icon === "zalo"
                          ? MessageCircle
                          : btn.icon === "tiktok"
                            ? Send
                            : btn.icon === "calendar"
                              ? Calendar
                              : btn.icon === "shopping-bag" || btn.icon === "shopee"
                                ? ShoppingBag
                                : ExternalLink;
                  return (
                    <div key={btn.id} className="relative inline-flex items-center justify-center">
                      {floating.pulseCall && (
                        <span
                          className="absolute inset-0 rounded-full animate-ping opacity-25 pointer-events-none"
                          style={{ backgroundColor: bg }}
                        />
                      )}
                      <a
                        href={btn.href}
                        onClick={preventInPreview}
                        target={!isPreview && isExternalHref(btn.href) ? "_blank" : undefined}
                        rel={
                          !isPreview && isExternalHref(btn.href) ? "noopener noreferrer" : undefined
                        }
                        aria-label={btn.label}
                        title={btn.label}
                        style={{ backgroundColor: bg, color: fg }}
                        className={`relative ${
                          isPill
                            ? `${pillHeightClass} rounded-full gap-2`
                            : `${iconSizeClass} rounded-full overflow-hidden`
                        } shadow-lg hover:scale-105 transition-transform inline-flex items-center justify-center font-semibold`}
                      >
                        {renderButtonVisual(
                          btnImgSrc,
                          <Icon className="w-4 h-4 shrink-0" />,
                          btn.label,
                          !isPill
                        )}
                        {isPill && <span className="whitespace-nowrap">{btn.label}</span>}
                      </a>
                    </div>
                  );
                })}

              {showFloatingZalo && floatingZaloHref && (
                <div className="relative inline-flex items-center justify-center">
                  {floating.pulseCall && (
                    <span
                      className="absolute inset-0 rounded-full animate-ping opacity-25 pointer-events-none"
                      style={{ backgroundColor: zaloBg }}
                    />
                  )}
                  <a
                    href={floatingZaloHref}
                    onClick={preventInPreview}
                    target={isPreview ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={zaloLabel}
                    title={zaloLabel}
                    style={{ backgroundColor: zaloBg, color: zaloFg }}
                    className={`relative ${
                      isPill
                        ? `${pillHeightClass} rounded-full gap-2`
                        : `${iconSizeClass} rounded-full overflow-hidden`
                    } shadow-lg hover:scale-105 transition-transform inline-flex items-center justify-center font-semibold`}
                  >
                    {renderButtonVisual(
                      zaloIconSrc,
                      isPill ? <MessageCircle className="w-4 h-4 shrink-0" /> : <ZaloBadgeIcon />,
                      zaloLabel,
                      !isPill
                    )}
                    {isPill && <span className="whitespace-nowrap">{zaloLabel}</span>}
                  </a>
                </div>
              )}

              {showFloatingCall && floating.phone && (
                <div className="relative inline-flex items-center justify-center">
                  {floating.pulseCall && (
                    <span
                      className="absolute inset-0 rounded-full animate-ping opacity-25 pointer-events-none"
                      style={{ backgroundColor: callBg }}
                    />
                  )}
                  {isPreview ? (
                    <button
                      type="button"
                      onClick={preventInPreview}
                      aria-label={`Hotline ${siteName}`}
                      title={`Gọi ${floating.phone}`}
                      style={{ backgroundColor: callBg, color: callFg }}
                      className={`relative ${
                        isPill
                          ? `${pillHeightClass} rounded-full gap-2`
                          : `${iconSizeClass} rounded-full overflow-hidden`
                      } shadow-lg hover:scale-105 transition-transform inline-flex items-center justify-center font-semibold border border-[#B88A44]/40 cursor-pointer`}
                    >
                      {renderButtonVisual(
                        callIconSrc,
                        <Phone className="w-4 h-4 shrink-0" />,
                        callLabel,
                        !isPill
                      )}
                      {isPill && <span className="whitespace-nowrap">{callLabel}</span>}
                    </button>
                  ) : (
                    <PhoneActionButton
                      targetUrl={`tel:${floating.phone}`}
                      zaloTarget={floating.zaloUrl || undefined}
                      label={`Hotline ${siteName}`}
                      title={`Gọi ${floating.phone}`}
                      style={{ backgroundColor: callBg, color: callFg }}
                      className={`relative ${
                        isPill
                          ? `${pillHeightClass} rounded-full gap-2`
                          : `${iconSizeClass} rounded-full overflow-hidden`
                      } shadow-lg hover:scale-105 transition-transform inline-flex items-center justify-center font-semibold border border-[#B88A44]/40`}
                    >
                      {renderButtonVisual(
                        callIconSrc,
                        <Phone className="w-4 h-4 shrink-0" />,
                        callLabel,
                        !isPill
                      )}
                      {isPill && <span className="whitespace-nowrap">{callLabel}</span>}
                    </PhoneActionButton>
                  )}
                </div>
              )}
            </>
          );

          return (
            <>
              {/* Mobile Sticky Bottom Bar (khi chọn style = "bottom-bar") */}
              {isBottomBar && fVisibility !== "desktop-only" && (
                <div
                  onClick={(e) => interactive && selectSection(e, "floating")}
                  title={interactive ? "Bấm để sửa Cụm nút liên hệ nổi" : undefined}
                  className={`@min-[48rem]:hidden ${
                    isPreview ? "sticky bottom-0 z-30" : "fixed bottom-0 left-0 right-0 z-40"
                  } w-full bg-white/95 backdrop-blur-md border-t border-zinc-200 px-3 py-2 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.08)] ${sectionRing("floating")}`}
                >
                  <div className="grid grid-flow-col auto-cols-fr gap-2">
                    {showFloatingCall && floating.phone && (
                      <a
                        href={`tel:${floating.phone}`}
                        onClick={preventInPreview}
                        style={{ backgroundColor: callBg, color: callFg }}
                        className="h-10 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold shadow-xs px-2"
                      >
                        {renderButtonVisual(
                          callIconSrc,
                          <Phone className="w-4 h-4 shrink-0" />,
                          callLabel,
                          false
                        )}
                        <span className="truncate">{callLabel}</span>
                      </a>
                    )}
                    {showFloatingZalo && floatingZaloHref && (
                      <a
                        href={floatingZaloHref}
                        onClick={preventInPreview}
                        target={isPreview ? undefined : "_blank"}
                        rel="noopener noreferrer"
                        style={{ backgroundColor: zaloBg, color: zaloFg }}
                        className="h-10 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold shadow-xs px-2"
                      >
                        {renderButtonVisual(
                          zaloIconSrc,
                          <MessageCircle className="w-4 h-4 shrink-0" />,
                          zaloLabel,
                          false
                        )}
                        <span className="truncate">{zaloLabel}</span>
                      </a>
                    )}
                    {validCustomButtons.slice(0, 2).map((btn) => {
                      const btnImgSrc = resolveMediaUrl(btn.imageUrl?.trim() || undefined);
                      return (
                        <a
                          key={btn.id}
                          href={btn.href}
                          onClick={preventInPreview}
                          target={!isPreview && isExternalHref(btn.href) ? "_blank" : undefined}
                          rel={
                            !isPreview && isExternalHref(btn.href)
                              ? "noopener noreferrer"
                              : undefined
                          }
                          style={{
                            backgroundColor: isSafeColor(btn.bgColor) ? btn.bgColor : "#111111",
                            color: isSafeColor(btn.textColor) ? btn.textColor : "#FFFFFF",
                          }}
                          className="h-10 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold shadow-xs px-2"
                        >
                          {btnImgSrc && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={btnImgSrc}
                              alt={btn.label}
                              className="w-5 h-5 rounded-full object-cover shrink-0"
                            />
                          )}
                          <span className="truncate">{btn.label}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Corner Stack (icon / pill / speed-dial / và fallback desktop cho bottom-bar) */}
              <div
                className={`${visibilityClass} ${
                  isBottomBar ? "hidden @min-[48rem]:flex" : "flex"
                } ${
                  isPreview
                    ? `sticky z-30 h-0 overflow-visible w-full pointer-events-none items-end ${
                        alignEnd ? "justify-end" : "justify-start"
                      }`
                    : "fixed z-40 flex-col"
                }`}
                style={
                  isPreview
                    ? {
                        bottom: `${bottomPx}px`,
                        paddingLeft: `${sidePx}px`,
                        paddingRight: `${sidePx}px`,
                      }
                    : {
                        bottom: `${bottomPx}px`,
                        ...(alignEnd ? { right: `${sidePx}px` } : { left: `${sidePx}px` }),
                      }
                }
              >
                <div
                  onClick={(e) => interactive && selectSection(e, "floating")}
                  title={interactive ? "Bấm để sửa Cụm nút liên hệ nổi" : undefined}
                  className={`${
                    isPreview
                      ? `pointer-events-auto flex flex-col gap-2.5 p-1 rounded-2xl ${
                          alignEnd ? "items-end" : "items-start"
                        } ${sectionRing("floating")}`
                      : `flex flex-col gap-2.5 ${alignEnd ? "items-end" : "items-start"}`
                  }`}
                >
                  {isSpeedDial ? (
                    <>
                      {speedDialOpen && (
                        <div
                          className={`flex flex-col gap-2.5 ${
                            alignEnd ? "items-end" : "items-start"
                          }`}
                        >
                          {renderCornerButtons()}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSpeedDialOpen((v) => !v);
                        }}
                        aria-label={speedDialOpen ? "Thu gọn nút liên hệ" : "Mở nút liên hệ"}
                        style={{ backgroundColor: callBg, color: callFg }}
                        className={`${iconSizeClass} rounded-full shadow-xl hover:scale-105 transition-transform flex items-center justify-center cursor-pointer border border-white/20`}
                      >
                        {speedDialOpen ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                      </button>
                    </>
                  ) : (
                    renderCornerButtons()
                  )}
                </div>
              </div>
            </>
          );
        })()}
    </div>
  );
}
