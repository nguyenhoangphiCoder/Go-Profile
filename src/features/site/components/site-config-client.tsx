"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowDownToLine,
  ArrowUpToLine,
  BarChart3,
  ChevronDown,
  Download,
  FileText,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  MapPin,
  Menu,
  Monitor,
  PanelTop,
  PanelBottom,
  Plus,
  Smartphone,
  Star,
  Tablet,
  Upload,
  Users,
  Pencil,
  Trash2,
  Save,
  Loader2,
} from "lucide-react";
import type { PublicSiteShell } from "@/features/public/types";
import type { SitePreviewSection } from "@/features/renderer/landing-shell";
import { SiteLivePreview, type SitePreviewDevice, type SitePreviewZoom } from "./site-live-preview";
import { SiteConfigSection, ToggleRow } from "./site-config-section";
import { SiteNavTab } from "./site-nav-tab";
import { SiteIntegrationsSection } from "./site-integrations-section";
import { SiteFooterTab } from "./site-footer-tab";
import { SiteFloatingSection } from "./site-floating-section";
import { SiteConfigModals, type NavModalState } from "./site-config-modals";
import { SiteNavbarCtaSections } from "./site-navbar-cta-sections";
import type {
  SiteAnnouncementMode,
  SiteConfigEditorData,
  SiteCtaIcon,
  SiteCtaRadius,
  SiteCtaSecondaryStyle,
  SiteCtaSize,
  SiteDropdownRadius,
  SiteFloatingCustomButton,
  SiteFloatingPageOverride,
  SiteFloatingSize,
  SiteFloatingStyle,
  SiteFloatingVisibility,
  SiteFooterColumn,
  SiteFooterLayout,
  SiteFooterLink,
  SiteFooterPadding,
  SiteSocialColorMode,
  SiteSocialDisplayStyle,
  SiteSocialPlacement,
  SiteHeaderConfig,
  SiteMobileDrawerSide,
  SiteNavActiveStyle,
  SiteNavBackdrop,
  SiteNavBgMode,
  SiteNavBlur,
  SiteNavGap,
  SiteNavHeight,
  SiteNavItemData,
  SiteNavLayout,
  SiteNavLetterSpacing,
  SiteNavMaxWidth,
  SiteNavShadow,
  SiteNavTargetType,
  SiteNavWeight,
} from "../types";
import {
  createNavItemAction,
  createPageAndLinkNavAction,
  createSiteShellAction,
  deleteNavItemAction,
  deleteSiteShellAction,
  renameSiteShellAction,
  reorderNavItemsAction,
  saveSiteSettingsAction,
  setDefaultSiteShellAction,
  updateNavItemAction,
} from "../actions";
import { MediaPickerField } from "@/components/admin/media-picker-field";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import type { FontId } from "@/config/theme-tokens";

interface SiteConfigClientProps {
  initialData: SiteConfigEditorData;
}

export function SiteConfigClient({ initialData }: SiteConfigClientProps) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const canEdit = initialData.canEdit;

  const [activeTab, setActiveTab] = useState<"nav" | "header" | "footer">("nav");
  const [activePreviewSection, setActivePreviewSection] = useState<SitePreviewSection | null>(null);
  const [highlightedSectionKey, setHighlightedSectionKey] = useState<string | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [openHeaderSections, setOpenHeaderSections] = useState<Record<string, boolean>>({
    brand: true,
    navbar: false,
    cta: false,
    floating: false,
    legal: false,
    integrations: false,
  });
  const toggleHeaderSection = (key: string) =>
    setOpenHeaderSections((prev) => ({ ...prev, [key]: !prev[key] }));
  const allHeaderOpen = Object.values(openHeaderSections).every(Boolean);
  const toggleAllHeaderSections = () => {
    const next = !allHeaderOpen;
    setOpenHeaderSections({
      brand: next,
      navbar: next,
      cta: next,
      floating: next,
      legal: next,
      integrations: next,
    });
  };

  const handleSelectPreviewSection = (section: SitePreviewSection) => {
    setActivePreviewSection(section);
    setMobileView("edit");

    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);

    if (section === "nav") {
      setActiveTab("nav");
      setHighlightedSectionKey(null);
      return;
    }

    if (section === "footer") {
      setActiveTab("footer");
      setHighlightedSectionKey(null);
      return;
    }

    const headerKeyMap: Record<
      Exclude<SitePreviewSection, "nav" | "footer">,
      "brand" | "navbar" | "cta" | "floating" | "legal"
    > = {
      brand: "brand",
      navbar: "navbar",
      cta: "cta",
      announcement: "cta",
      floating: "floating",
      legal: "legal",
    };

    const targetKey = headerKeyMap[section];
    setActiveTab("header");
    setOpenHeaderSections((prev) => ({
      ...prev,
      [targetKey]: true,
    }));
    setHighlightedSectionKey(targetKey);

    highlightTimerRef.current = setTimeout(() => {
      setHighlightedSectionKey(null);
    }, 1800);

    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(`site-sec-${targetKey}`);
        el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 40);
    });
  };
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<SitePreviewDevice>("desktop");
  const [zoomMode, setZoomMode] = useState<SitePreviewZoom>("auto");
  const [compactBody, setCompactBody] = useState(true);
  const [scrollSignal, setScrollSignal] = useState<{
    target: "top" | "bottom";
    seq: number;
  } | null>(null);
  const [leftPanelWidth, setLeftPanelWidth] = useState<number>(480);
  const [isResizingSplit, setIsResizingSplit] = useState(false);
  const splitStartXRef = useRef(0);
  const splitStartWidthRef = useRef(480);

  const onSplitPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsResizingSplit(true);
    splitStartXRef.current = e.clientX;
    splitStartWidthRef.current = leftPanelWidth;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onSplitPointerMove = (e: React.PointerEvent) => {
    if (!isResizingSplit) return;
    const next = Math.max(
      380,
      Math.min(720, Math.round(splitStartWidthRef.current + (e.clientX - splitStartXRef.current)))
    );
    setLeftPanelWidth(next);
  };
  const onSplitPointerUp = (e: React.PointerEvent) => {
    if (!isResizingSplit) return;
    setIsResizingSplit(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  // Site settings state
  const [siteName, setSiteName] = useState(initialData.settings.siteName);
  const [logoMediaId, setLogoMediaId] = useState<string | null>(initialData.settings.logoMediaId);
  const [logoUrl, setLogoUrl] = useState<string | null>(initialData.settings.logoUrl);
  const [stickyHeader, setStickyHeader] = useState(
    initialData.settings.headerConfig.sticky ?? true
  );
  const [hideSiteName, setHideSiteName] = useState(
    initialData.settings.headerConfig.hideSiteName ?? false
  );
  const [homePageSlug, setHomePageSlug] = useState(
    initialData.settings.headerConfig.homePageSlug || ""
  );
  const [socialFacebook, setSocialFacebook] = useState(
    initialData.settings.headerConfig.socialLinks?.facebook || ""
  );
  const [socialTiktok, setSocialTiktok] = useState(
    initialData.settings.headerConfig.socialLinks?.tiktok || ""
  );
  const [socialInstagram, setSocialInstagram] = useState(
    initialData.settings.headerConfig.socialLinks?.instagram || ""
  );
  const [socialShopee, setSocialShopee] = useState(
    initialData.settings.headerConfig.socialLinks?.shopee || ""
  );
  const [socialYoutube, setSocialYoutube] = useState(
    initialData.settings.headerConfig.socialLinks?.youtube || ""
  );
  const [ga4Id, setGa4Id] = useState(initialData.settings.headerConfig.tracking?.ga4Id || "");
  const [fbPixelId, setFbPixelId] = useState(
    initialData.settings.headerConfig.tracking?.fbPixelId || ""
  );
  const [tiktokPixelId, setTiktokPixelId] = useState(
    initialData.settings.headerConfig.tracking?.tiktokPixelId || ""
  );
  const [leadNotifyEmails, setLeadNotifyEmails] = useState(
    initialData.settings.headerConfig.leadNotifications?.notifyEmails || "info@go-cafe.com"
  );
  const [telegramBotToken, setTelegramBotToken] = useState(
    initialData.settings.headerConfig.leadNotifications?.telegramBotToken || ""
  );
  const [telegramChatId, setTelegramChatId] = useState(
    initialData.settings.headerConfig.leadNotifications?.telegramChatId || ""
  );
  const [leadWebhookUrl, setLeadWebhookUrl] = useState(
    initialData.settings.headerConfig.leadNotifications?.webhookUrl || ""
  );
  const [ctaEnabled, setCtaEnabled] = useState(
    initialData.settings.headerConfig.ctaEnabled ?? false
  );
  const [ctaLabel, setCtaLabel] = useState(initialData.settings.headerConfig.ctaLabel || "");
  const [ctaHref, setCtaHref] = useState(initialData.settings.headerConfig.ctaHref || "");
  const [navFont, setNavFont] = useState<FontId>(
    initialData.settings.headerConfig.navFont || "lexend-deca"
  );
  const [navFontSize, setNavFontSize] = useState<number>(
    initialData.settings.headerConfig.navFontSize ?? 13
  );
  const [navBgColor, setNavBgColor] = useState(
    initialData.settings.headerConfig.navBgColor || "#FFFFFF"
  );
  const [navTextColor, setNavTextColor] = useState(
    initialData.settings.headerConfig.navTextColor || "#111111"
  );
  const [navActiveColor, setNavActiveColor] = useState(
    initialData.settings.headerConfig.navActiveColor || "#B88A44"
  );
  // Bố cục, kích thước, hiệu ứng & CTA mở rộng
  const [navLayout, setNavLayout] = useState<SiteNavLayout>(
    initialData.settings.headerConfig.navLayout || "classic"
  );
  const [navMaxWidth, setNavMaxWidth] = useState<SiteNavMaxWidth>(
    initialData.settings.headerConfig.navMaxWidth || "default"
  );
  const [navHeight, setNavHeight] = useState<SiteNavHeight>(
    initialData.settings.headerConfig.navHeight || "default"
  );
  const [logoHeight, setLogoHeight] = useState<number>(
    initialData.settings.headerConfig.logoHeight ?? 36
  );
  const [navGap, setNavGap] = useState<SiteNavGap>(
    initialData.settings.headerConfig.navGap || "normal"
  );
  const [navUppercase, setNavUppercase] = useState<boolean>(
    initialData.settings.headerConfig.navUppercase ?? false
  );
  const [navLetterSpacing, setNavLetterSpacing] = useState<SiteNavLetterSpacing>(
    initialData.settings.headerConfig.navLetterSpacing || "normal"
  );
  const [navWeight, setNavWeight] = useState<SiteNavWeight>(
    initialData.settings.headerConfig.navWeight || "500"
  );
  const [navActiveStyle, setNavActiveStyle] = useState<SiteNavActiveStyle>(
    initialData.settings.headerConfig.navActiveStyle || "text"
  );
  const [navBackdrop, setNavBackdrop] = useState<SiteNavBackdrop>(
    initialData.settings.headerConfig.navBackdrop || "glass"
  );
  const [navBgMode, setNavBgMode] = useState<SiteNavBgMode>(
    initialData.settings.headerConfig.navBgMode || "solid-color"
  );
  const [navBgGradientEnd, setNavBgGradientEnd] = useState<string>(
    initialData.settings.headerConfig.navBgGradientEnd || "#1A120D"
  );
  const [navBgGradientAngle, setNavBgGradientAngle] = useState<90 | 135 | 180>(
    initialData.settings.headerConfig.navBgGradientAngle || 90
  );
  const [navBgOpacity, setNavBgOpacity] = useState<number>(
    initialData.settings.headerConfig.navBgOpacity ?? 92
  );
  const [navBlur, setNavBlur] = useState<SiteNavBlur>(
    initialData.settings.headerConfig.navBlur || "md"
  );
  const [navShadow, setNavShadow] = useState<SiteNavShadow>(
    initialData.settings.headerConfig.navShadow || "none"
  );
  const [navBorder, setNavBorder] = useState<boolean>(
    initialData.settings.headerConfig.navBorder ?? true
  );
  const [dropdownRadius, setDropdownRadius] = useState<SiteDropdownRadius>(
    initialData.settings.headerConfig.dropdownRadius || "xl"
  );
  const [mobileDrawerSide, setMobileDrawerSide] = useState<SiteMobileDrawerSide>(
    initialData.settings.headerConfig.mobileDrawerSide || "right"
  );
  const [mobileDrawerShowContact, setMobileDrawerShowContact] = useState<boolean>(
    initialData.settings.headerConfig.mobileDrawerShowContact ?? false
  );
  const [ctaBgColor, setCtaBgColor] = useState(
    initialData.settings.headerConfig.ctaBgColor || "#111111"
  );
  const [ctaTextColor, setCtaTextColor] = useState(
    initialData.settings.headerConfig.ctaTextColor || "#FFFFFF"
  );
  const [ctaRadius, setCtaRadius] = useState<SiteCtaRadius>(
    initialData.settings.headerConfig.ctaRadius || "xl"
  );
  const [ctaIcon, setCtaIcon] = useState<SiteCtaIcon>(
    initialData.settings.headerConfig.ctaIcon || "none"
  );
  const [ctaSize, setCtaSize] = useState<SiteCtaSize>(
    initialData.settings.headerConfig.ctaSize || "md"
  );
  const [ctaShowOnMobile, setCtaShowOnMobile] = useState<boolean>(
    initialData.settings.headerConfig.ctaShowOnMobile ?? false
  );
  const [ctaSecondaryEnabled, setCtaSecondaryEnabled] = useState<boolean>(
    initialData.settings.headerConfig.ctaSecondaryEnabled ?? false
  );
  const [ctaSecondaryLabel, setCtaSecondaryLabel] = useState<string>(
    initialData.settings.headerConfig.ctaSecondaryLabel || ""
  );
  const [ctaSecondaryHref, setCtaSecondaryHref] = useState<string>(
    initialData.settings.headerConfig.ctaSecondaryHref || ""
  );
  const [ctaSecondaryStyle, setCtaSecondaryStyle] = useState<SiteCtaSecondaryStyle>(
    initialData.settings.headerConfig.ctaSecondaryStyle || "outline"
  );
  const [announcementEnabled, setAnnouncementEnabled] = useState<boolean>(
    initialData.settings.headerConfig.announcementEnabled ?? false
  );
  const [announcementBadge, setAnnouncementBadge] = useState<string>(
    initialData.settings.headerConfig.announcementBadge || ""
  );
  const [announcementText, setAnnouncementText] = useState(
    initialData.settings.headerConfig.announcementText || ""
  );
  const [announcementHref, setAnnouncementHref] = useState(
    initialData.settings.headerConfig.announcementHref || ""
  );
  const [announcementBgColor, setAnnouncementBgColor] = useState(
    initialData.settings.headerConfig.announcementBgColor || "#111111"
  );
  const [announcementBgGradientEnd, setAnnouncementBgGradientEnd] = useState<string>(
    initialData.settings.headerConfig.announcementBgGradientEnd || ""
  );
  const [announcementTextColor, setAnnouncementTextColor] = useState(
    initialData.settings.headerConfig.announcementTextColor || "#FFFFFF"
  );
  const [announcementFontSize, setAnnouncementFontSize] = useState<number>(
    initialData.settings.headerConfig.announcementFontSize ?? 12
  );
  const [announcementDismissible, setAnnouncementDismissible] = useState<boolean>(
    initialData.settings.headerConfig.announcementDismissible ?? false
  );
  const [announcementMode, setAnnouncementMode] = useState<SiteAnnouncementMode>(
    initialData.settings.headerConfig.announcementMode || "static"
  );
  // Footer style state
  const [footerLayout, setFooterLayout] = useState<SiteFooterLayout>(
    initialData.settings.headerConfig.footerStyle?.layout || "columns"
  );
  const [footerPadding, setFooterPadding] = useState<SiteFooterPadding>(
    initialData.settings.headerConfig.footerStyle?.padding || "default"
  );
  const [footerShowLogo, setFooterShowLogo] = useState<boolean>(
    initialData.settings.headerConfig.footerStyle?.showLogo ?? true
  );
  const [footerBgColor, setFooterBgColor] = useState(
    initialData.settings.headerConfig.footerStyle?.bgColor || "#F8F7F4"
  );
  const [footerTextColor, setFooterTextColor] = useState(
    initialData.settings.headerConfig.footerStyle?.textColor || "#111111"
  );
  const [footerAccentColor, setFooterAccentColor] = useState(
    initialData.settings.headerConfig.footerStyle?.accentColor || "#B88A44"
  );
  const [footerFont, setFooterFont] = useState<FontId>(
    initialData.settings.headerConfig.footerStyle?.font || "lexend-deca"
  );
  const [footerFontSize, setFooterFontSize] = useState<number>(
    initialData.settings.headerConfig.footerStyle?.fontSize ?? 14
  );
  const [socialDisplayStyle, setSocialDisplayStyle] = useState<SiteSocialDisplayStyle>(
    initialData.settings.headerConfig.footerStyle?.socialDisplayStyle || "icon"
  );
  const [socialColorMode, setSocialColorMode] = useState<SiteSocialColorMode>(
    initialData.settings.headerConfig.footerStyle?.socialColorMode || "brand"
  );
  const [socialPlacement, setSocialPlacement] = useState<SiteSocialPlacement>(
    initialData.settings.headerConfig.footerStyle?.socialPlacement || "column"
  );
  const [socialColumnIndex, setSocialColumnIndex] = useState<number>(
    initialData.settings.headerConfig.footerStyle?.socialColumnIndex ?? 1
  );
  const [socialHeading, setSocialHeading] = useState<string>(
    initialData.settings.headerConfig.footerStyle?.socialHeading || ""
  );
  const [copyrightText, setCopyrightText] = useState(initialData.settings.copyrightText || "");
  const [faviconUrl, setFaviconUrl] = useState(initialData.settings.headerConfig.faviconUrl || "");
  const [legalLinks, setLegalLinks] = useState<SiteFooterLink[]>(
    initialData.settings.headerConfig.legalLinks || []
  );

  // Floating contact state
  const [floatingEnabled, setFloatingEnabled] = useState(
    initialData.settings.floatingContact.enabled ?? false
  );
  const [floatingPosition, setFloatingPosition] = useState<"right" | "left">(
    initialData.settings.floatingContact.position ?? "right"
  );
  const [floatingStyle, setFloatingStyle] = useState<SiteFloatingStyle>(
    initialData.settings.floatingContact.style || "icon"
  );
  const [floatingSize, setFloatingSize] = useState<SiteFloatingSize>(
    initialData.settings.floatingContact.size || "md"
  );
  const [floatingVisibility, setFloatingVisibility] = useState<SiteFloatingVisibility>(
    initialData.settings.floatingContact.visibility || "all"
  );
  const [floatingBottomOffset, setFloatingBottomOffset] = useState<number>(
    initialData.settings.floatingContact.bottomOffset ?? 20
  );
  const [floatingSideOffset, setFloatingSideOffset] = useState<number>(
    initialData.settings.floatingContact.sideOffset ?? 20
  );
  const [floatingPulseCall, setFloatingPulseCall] = useState<boolean>(
    initialData.settings.floatingContact.pulseCall ?? false
  );
  const [showBackToTop, setShowBackToTop] = useState(
    initialData.settings.floatingContact.showBackToTop ?? false
  );
  const [showCall, setShowCall] = useState(initialData.settings.floatingContact.showCall ?? true);
  const [floatingPhone, setFloatingPhone] = useState(
    initialData.settings.floatingContact.phone || ""
  );
  const [floatingCallLabel, setFloatingCallLabel] = useState(
    initialData.settings.floatingContact.callLabel || "Gọi ngay"
  );
  const [floatingCallIconUrl, setFloatingCallIconUrl] = useState(
    initialData.settings.floatingContact.callIconUrl || ""
  );
  const [floatingCallBg, setFloatingCallBg] = useState(
    initialData.settings.floatingContact.callBgColor || "#111111"
  );
  const [floatingCallText, setFloatingCallText] = useState(
    initialData.settings.floatingContact.callTextColor || "#FFFFFF"
  );
  const [showZalo, setShowZalo] = useState(initialData.settings.floatingContact.showZalo ?? true);
  const [floatingZalo, setFloatingZalo] = useState(
    initialData.settings.floatingContact.zaloUrl || ""
  );
  const [floatingZaloLabel, setFloatingZaloLabel] = useState(
    initialData.settings.floatingContact.zaloLabel || "Nhắn Zalo"
  );
  const [floatingZaloIconUrl, setFloatingZaloIconUrl] = useState(
    initialData.settings.floatingContact.zaloIconUrl || ""
  );
  const [floatingZaloBg, setFloatingZaloBg] = useState(
    initialData.settings.floatingContact.zaloBgColor || "#0068FF"
  );
  const [floatingZaloText, setFloatingZaloText] = useState(
    initialData.settings.floatingContact.zaloTextColor || "#FFFFFF"
  );
  const [customFloatingButtons, setCustomFloatingButtons] = useState<SiteFloatingCustomButton[]>(
    initialData.settings.floatingContact.customButtons || []
  );
  const [floatingPageOverrides, setFloatingPageOverrides] = useState<SiteFloatingPageOverride[]>(
    initialData.settings.floatingContact.pageOverrides || []
  );
  const [showFloatingAdvanced, setShowFloatingAdvanced] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [jsonImportText, setJsonImportText] = useState("");

  // Footer columns state (max 3)
  const [footerColumns, setFooterColumns] = useState<SiteFooterColumn[]>(
    initialData.settings.footerColumns
  );

  // Media list state
  const [mediaList, setMediaList] = useState(initialData.availableMedia);

  // Nav modals state
  const [navModal, setNavModal] = useState<NavModalState>(null);
  const [deleteTarget, setDeleteTarget] = useState<SiteNavItemData | null>(null);
  const [shellModal, setShellModal] = useState<"create" | "rename" | null>(null);
  const [shellNameInput, setShellNameInput] = useState("");
  const [deleteShellConfirm, setDeleteShellConfirm] = useState(false);

  // Form fields inside NavModal
  const [formLabel, setFormLabel] = useState("");
  const [formTargetType, setFormTargetType] = useState<SiteNavTargetType>("page");
  const [formTargetPageId, setFormTargetPageId] = useState<string>("");
  const [formTargetValue, setFormTargetValue] = useState("");
  const [formSlug, setFormSlug] = useState("");

  const topItems = initialData.navItems
    .filter((i) => !i.parentId)
    .sort((a, b) => a.position - b.position);

  const getChildren = (parentId: string) =>
    initialData.navItems
      .filter((i) => i.parentId === parentId)
      .sort((a, b) => a.position - b.position);

  const openCreateNav = (parentId: string | null) => {
    setFormLabel("");
    setFormTargetType("page");
    setFormTargetPageId(initialData.availablePages[0]?.id || "");
    setFormTargetValue("");
    setNavModal({ mode: "create", parentId });
  };

  const openEditNav = (item: SiteNavItemData) => {
    setFormLabel(item.label);
    setFormTargetType(item.targetType);
    setFormTargetPageId(item.targetPageId || initialData.availablePages[0]?.id || "");
    setFormTargetValue(item.targetValue || "");
    setNavModal({ mode: "edit", item });
  };

  const openCreatePageForNav = (parentId: string | null) => {
    setFormLabel("");
    setFormSlug("");
    setNavModal({ mode: "create-page", parentId });
  };

  const handleLabelToSlug = (val: string) => {
    setFormLabel(val);
    const slug = val
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setFormSlug(slug);
  };

  const applyHeaderPreset = (cfg: Partial<SiteHeaderConfig>) => {
    if (cfg.navLayout) setNavLayout(cfg.navLayout);
    if (cfg.navMaxWidth) setNavMaxWidth(cfg.navMaxWidth);
    if (cfg.navHeight) setNavHeight(cfg.navHeight);
    if (typeof cfg.logoHeight === "number") setLogoHeight(cfg.logoHeight);
    if (cfg.navGap) setNavGap(cfg.navGap);
    if (cfg.navFont) setNavFont(cfg.navFont);
    if (typeof cfg.navFontSize === "number") setNavFontSize(cfg.navFontSize);
    if (typeof cfg.navUppercase === "boolean") setNavUppercase(cfg.navUppercase);
    if (cfg.navLetterSpacing) setNavLetterSpacing(cfg.navLetterSpacing);
    if (cfg.navWeight) setNavWeight(cfg.navWeight);
    if (cfg.navActiveStyle) setNavActiveStyle(cfg.navActiveStyle);
    if (cfg.navBackdrop) setNavBackdrop(cfg.navBackdrop);
    if (cfg.navBgMode) setNavBgMode(cfg.navBgMode);
    if (typeof cfg.navBgGradientEnd === "string") setNavBgGradientEnd(cfg.navBgGradientEnd);
    if (cfg.navBgGradientAngle) setNavBgGradientAngle(cfg.navBgGradientAngle);
    if (typeof cfg.navBgOpacity === "number") setNavBgOpacity(cfg.navBgOpacity);
    if (cfg.navBlur) setNavBlur(cfg.navBlur);
    if (cfg.navShadow) setNavShadow(cfg.navShadow);
    if (typeof cfg.navBorder === "boolean") setNavBorder(cfg.navBorder);
    if (cfg.navBgColor) setNavBgColor(cfg.navBgColor);
    if (cfg.navTextColor) setNavTextColor(cfg.navTextColor);
    if (cfg.navActiveColor) setNavActiveColor(cfg.navActiveColor);
    if (cfg.ctaBgColor) setCtaBgColor(cfg.ctaBgColor);
    if (cfg.ctaTextColor) setCtaTextColor(cfg.ctaTextColor);
    if (cfg.ctaRadius) setCtaRadius(cfg.ctaRadius);
  };

  const handleSaveSettings = () => {
    startTransition(async () => {
      const res = await saveSiteSettingsAction({
        shellId: initialData.activeShellId,
        siteName,
        logoMediaId,
        headerConfig: {
          sticky: stickyHeader,
          hideSiteName,
          homePageSlug,
          navLayout,
          navMaxWidth,
          navHeight,
          logoHeight,
          navGap,
          navFont,
          navFontSize,
          navUppercase,
          navLetterSpacing,
          navWeight,
          navActiveStyle,
          navBackdrop,
          navBgMode,
          navBgGradientEnd: navBgMode === "gradient" ? navBgGradientEnd : "",
          navBgGradientAngle,
          navBgOpacity,
          navBlur,
          navShadow,
          navBorder,
          navBgColor,
          navTextColor,
          navActiveColor,
          dropdownRadius,
          mobileDrawerSide,
          mobileDrawerShowContact,
          ctaEnabled,
          ctaLabel,
          ctaHref,
          ctaBgColor,
          ctaTextColor,
          ctaRadius,
          ctaIcon,
          ctaSize,
          ctaShowOnMobile,
          ctaSecondaryEnabled,
          ctaSecondaryLabel,
          ctaSecondaryHref,
          ctaSecondaryStyle,
          announcementEnabled,
          announcementBadge,
          announcementText,
          announcementHref,
          announcementBgColor,
          announcementBgGradientEnd,
          announcementTextColor,
          announcementFontSize,
          announcementDismissible,
          announcementMode,
          faviconUrl,
          copyrightText,
          legalLinks: legalLinks.filter((l) => l.label.trim() && l.href.trim()),
          footerStyle: {
            layout: footerLayout,
            padding: footerPadding,
            showLogo: footerShowLogo,
            bgColor: footerBgColor,
            textColor: footerTextColor,
            accentColor: footerAccentColor,
            font: footerFont,
            fontSize: footerFontSize,
            socialDisplayStyle,
            socialColorMode,
            socialPlacement,
            socialColumnIndex,
            socialHeading,
          },
          socialLinks: {
            facebook: socialFacebook,
            tiktok: socialTiktok,
            instagram: socialInstagram,
            shopee: socialShopee,
            youtube: socialYoutube,
          },
          tracking: {
            ga4Id,
            fbPixelId,
            tiktokPixelId,
          },
          leadNotifications: {
            notifyEmails: leadNotifyEmails,
            telegramBotToken,
            telegramChatId,
            webhookUrl: leadWebhookUrl,
          },
        },
        footerColumns,
        floatingContact: {
          enabled: floatingEnabled,
          position: floatingPosition,
          style: floatingStyle,
          size: floatingSize,
          visibility: floatingVisibility,
          bottomOffset: floatingBottomOffset,
          sideOffset: floatingSideOffset,
          pulseCall: floatingPulseCall,
          showBackToTop,
          showCall,
          phone: floatingPhone,
          callLabel: floatingCallLabel,
          callIconUrl: floatingCallIconUrl,
          callBgColor: floatingCallBg,
          callTextColor: floatingCallText,
          showZalo,
          zaloUrl: floatingZalo,
          zaloLabel: floatingZaloLabel,
          zaloIconUrl: floatingZaloIconUrl,
          zaloBgColor: floatingZaloBg,
          zaloTextColor: floatingZaloText,
          customButtons: customFloatingButtons.filter((b) => b.label.trim() && b.href.trim()),
          pageOverrides: floatingPageOverrides
            .filter((ov) => ov.pageSlug.trim() && (ov.phone?.trim() || ov.zaloUrl?.trim()))
            .map((ov) => ({
              pageSlug: ov.pageSlug.trim().toLowerCase().replace(/^\/+/, ""),
              phone: ov.phone?.trim() || "",
              zaloUrl: ov.zaloUrl?.trim() || "",
              callLabel: ov.callLabel?.trim() || "",
              zaloLabel: ov.zaloLabel?.trim() || "",
            })),
        },
      });
      if (res.success) {
        toast.success("Đã lưu cấu hình website!");
        router.refresh();
      } else {
        toast.error(res.error || "Không thể lưu cấu hình");
      }
    });
  };

  // Phím tắt Ctrl+S / Cmd+S để lưu nhanh
  const saveRef = useRef(handleSaveSettings);
  useEffect(() => {
    saveRef.current = handleSaveSettings;
  });
  useEffect(() => {
    if (!canEdit) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canEdit]);

  const handleSubmitNavModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!navModal) return;

    startTransition(async () => {
      if (navModal.mode === "create-page") {
        const res = await createPageAndLinkNavAction({
          shellId: initialData.activeShellId,
          parentId: navModal.parentId,
          label: formLabel,
          slug: formSlug,
          title: formLabel,
        });
        if (res.success) {
          toast.success(`Đã tạo trang mới & thêm tab "${formLabel}" vào menu!`);
          setNavModal(null);
          router.refresh();
        } else {
          toast.error(res.error || "Không thể tạo trang mới cho tab");
        }
        return;
      }

      if (navModal.mode === "create") {
        const res = await createNavItemAction({
          shellId: initialData.activeShellId,
          parentId: navModal.parentId,
          label: formLabel,
          targetType: formTargetType,
          targetPageId: formTargetType === "page" ? formTargetPageId || null : null,
          targetValue: formTargetType === "page" ? null : formTargetValue,
          isVisible: true,
        });
        if (res.success) {
          toast.success(`Đã thêm mục menu "${formLabel}"`);
          setNavModal(null);
          router.refresh();
        } else {
          toast.error(res.error || "Không thể thêm mục menu");
        }
        return;
      }

      const res = await updateNavItemAction({
        id: navModal.item.id,
        label: formLabel,
        targetType: formTargetType,
        targetPageId: formTargetType === "page" ? formTargetPageId || null : null,
        targetValue: formTargetType === "page" ? null : formTargetValue,
      });
      if (res.success) {
        toast.success("Đã cập nhật mục menu");
        setNavModal(null);
        router.refresh();
      } else {
        toast.error(res.error || "Không thể cập nhật mục menu");
      }
    });
  };

  const handleToggleVisible = (item: SiteNavItemData) => {
    startTransition(async () => {
      const res = await updateNavItemAction({
        id: item.id,
        label: item.label,
        targetType: item.targetType,
        targetPageId: item.targetPageId,
        targetValue: item.targetValue,
        isVisible: !item.isVisible,
      });
      if (res.success) {
        router.refresh();
      } else {
        toast.error(res.error || "Không thể đổi trạng thái hiển thị");
      }
    });
  };

  const handleMove = (siblings: SiteNavItemData[], index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= siblings.length) return;
    const reordered = [...siblings];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    startTransition(async () => {
      const res = await reorderNavItemsAction({
        items: reordered.map((it, idx) => ({
          id: it.id,
          parentId: it.parentId,
          position: idx,
        })),
      });
      if (res.success) {
        router.refresh();
      } else {
        toast.error(res.error || "Không thể đổi thứ tự");
      }
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    startTransition(async () => {
      const res = await deleteNavItemAction(target.id);
      setDeleteTarget(null);
      if (res.success) {
        toast.success(`Đã xóa mục "${target.label}"`);
        router.refresh();
      } else {
        toast.error(res.error || "Không thể xóa mục menu");
      }
    });
  };

  const describeTarget = (item: SiteNavItemData) => {
    if (item.targetType === "page") {
      if (!item.targetPageSlug) return "Trang chưa xác định";
      return item.targetPageStatus === "published"
        ? `/${item.targetPageSlug}`
        : `/${item.targetPageSlug} (Bản nháp — chưa hiện công khai)`;
    }
    return item.targetValue || "—";
  };

  const handleSubmitShellModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shellModal || !shellNameInput.trim()) return;
    startTransition(async () => {
      if (shellModal === "create") {
        const res = await createSiteShellAction(shellNameInput.trim());
        if (res.success && res.id) {
          toast.success(`Đã tạo bộ Menu "${shellNameInput.trim()}"`);
          setShellModal(null);
          router.push(`/admin/site?shell=${res.id}`);
        } else {
          toast.error(res.error || "Không thể tạo bộ Menu mới");
        }
        return;
      }
      const res = await renameSiteShellAction(initialData.activeShellId, shellNameInput.trim());
      if (res.success) {
        toast.success("Đã đổi tên bộ Menu");
        setShellModal(null);
        router.refresh();
      } else {
        toast.error(res.error || "Không thể đổi tên");
      }
    });
  };

  const handleSetDefaultShell = () => {
    startTransition(async () => {
      const res = await setDefaultSiteShellAction(initialData.activeShellId);
      if (res.success) {
        toast.success(`Đã đặt "${initialData.activeShellName}" làm bộ Menu mặc định`);
        router.refresh();
      } else {
        toast.error(res.error || "Không thể đặt mặc định");
      }
    });
  };

  const handleConfirmDeleteShell = () => {
    startTransition(async () => {
      const res = await deleteSiteShellAction(initialData.activeShellId);
      setDeleteShellConfirm(false);
      if (res.success) {
        toast.success(`Đã xóa bộ Menu "${initialData.activeShellName}"`);
        router.push("/admin/site");
      } else {
        toast.error(res.error || "Không thể xóa bộ Menu");
      }
    });
  };

  const liveSiteShell = useMemo<PublicSiteShell>(
    () => ({
      settings: {
        site_name: siteName,
        logo_url: logoUrl,
        header_config: {
          sticky: stickyHeader,
          hideSiteName,
          homePageSlug: homePageSlug.trim() || undefined,
          ctaEnabled,
          ctaLabel: ctaLabel.trim() || undefined,
          ctaHref: ctaHref.trim() || undefined,
          ctaIcon,
          ctaSize,
          ctaSecondaryEnabled,
          ctaSecondaryLabel: ctaSecondaryLabel.trim() || undefined,
          ctaSecondaryHref: ctaSecondaryHref.trim() || undefined,
          ctaSecondaryStyle,
          navFont,
          navFontSize,
          navBgColor,
          navTextColor,
          navActiveColor,
          navLayout,
          navMaxWidth,
          navHeight,
          logoHeight,
          navGap,
          navUppercase,
          navLetterSpacing,
          navWeight,
          navActiveStyle,
          navBackdrop,
          navBgMode,
          navBgGradientEnd: navBgMode === "gradient" ? navBgGradientEnd : undefined,
          navBgGradientAngle,
          navBgOpacity,
          navBlur,
          navShadow,
          navBorder,
          dropdownRadius,
          mobileDrawerSide,
          mobileDrawerShowContact,
          ctaBgColor,
          ctaTextColor,
          ctaRadius,
          ctaShowOnMobile,
          announcementEnabled,
          announcementBadge: announcementBadge.trim() || undefined,
          announcementText: announcementText.trim() || undefined,
          announcementHref: announcementHref.trim() || undefined,
          announcementBgColor,
          announcementBgGradientEnd: announcementBgGradientEnd.trim() || undefined,
          announcementTextColor,
          announcementFontSize,
          announcementDismissible,
          announcementMode,
          copyrightText: copyrightText.trim() || undefined,
          faviconUrl: faviconUrl.trim() || undefined,
          legalLinks,
          socialLinks: {
            facebook: socialFacebook.trim() || undefined,
            tiktok: socialTiktok.trim() || undefined,
            instagram: socialInstagram.trim() || undefined,
            shopee: socialShopee.trim() || undefined,
            youtube: socialYoutube.trim() || undefined,
          },
          footerStyle: {
            layout: footerLayout,
            padding: footerPadding,
            showLogo: footerShowLogo,
            bgColor: footerBgColor,
            textColor: footerTextColor,
            accentColor: footerAccentColor,
            font: footerFont,
            fontSize: footerFontSize,
            socialDisplayStyle,
            socialColorMode,
            socialPlacement,
            socialColumnIndex,
            socialHeading,
          },
        },
        footer_columns: footerColumns,
        floating_contact: {
          enabled: floatingEnabled,
          position: floatingPosition,
          style: floatingStyle,
          size: floatingSize,
          visibility: floatingVisibility,
          bottomOffset: floatingBottomOffset,
          sideOffset: floatingSideOffset,
          pulseCall: floatingPulseCall,
          showBackToTop,
          showCall,
          phone: floatingPhone.trim() || undefined,
          callLabel: floatingCallLabel.trim() || undefined,
          callIconUrl: floatingCallIconUrl.trim() || undefined,
          callBgColor: floatingCallBg,
          callTextColor: floatingCallText,
          showZalo,
          zaloUrl: floatingZalo.trim() || undefined,
          zaloLabel: floatingZaloLabel.trim() || undefined,
          zaloIconUrl: floatingZaloIconUrl.trim() || undefined,
          zaloBgColor: floatingZaloBg,
          zaloTextColor: floatingZaloText,
          customButtons: customFloatingButtons,
          pageOverrides: floatingPageOverrides,
        },
      },
      nav_items: initialData.navItems
        .filter((it) => it.isVisible)
        .map((it) => ({
          id: it.id,
          parent_id: it.parentId,
          label: it.label,
          target_type: it.targetType,
          target_slug: it.targetPageSlug,
          target_value: it.targetValue,
          position: it.position,
        })),
    }),
    [
      siteName,
      logoUrl,
      stickyHeader,
      hideSiteName,
      homePageSlug,
      ctaEnabled,
      ctaLabel,
      ctaHref,
      ctaIcon,
      ctaSize,
      ctaSecondaryEnabled,
      ctaSecondaryLabel,
      ctaSecondaryHref,
      ctaSecondaryStyle,
      navFont,
      navFontSize,
      navBgColor,
      navTextColor,
      navActiveColor,
      navLayout,
      navMaxWidth,
      navHeight,
      logoHeight,
      navGap,
      navUppercase,
      navLetterSpacing,
      navWeight,
      navActiveStyle,
      navBackdrop,
      navBgMode,
      navBgGradientEnd,
      navBgGradientAngle,
      navBgOpacity,
      navBlur,
      navShadow,
      navBorder,
      dropdownRadius,
      mobileDrawerSide,
      mobileDrawerShowContact,
      ctaBgColor,
      ctaTextColor,
      ctaRadius,
      ctaShowOnMobile,
      announcementEnabled,
      announcementBadge,
      announcementText,
      announcementHref,
      announcementBgColor,
      announcementBgGradientEnd,
      announcementTextColor,
      announcementFontSize,
      announcementDismissible,
      announcementMode,
      copyrightText,
      faviconUrl,
      legalLinks,
      socialFacebook,
      socialTiktok,
      socialInstagram,
      socialShopee,
      socialYoutube,
      footerLayout,
      footerPadding,
      footerShowLogo,
      footerBgColor,
      footerTextColor,
      footerAccentColor,
      footerFont,
      footerFontSize,
      socialDisplayStyle,
      socialColorMode,
      socialPlacement,
      socialColumnIndex,
      socialHeading,
      footerColumns,
      floatingEnabled,
      floatingPosition,
      floatingStyle,
      floatingSize,
      floatingVisibility,
      floatingBottomOffset,
      floatingSideOffset,
      floatingPulseCall,
      showBackToTop,
      showCall,
      floatingPhone,
      floatingCallLabel,
      floatingCallIconUrl,
      floatingCallBg,
      floatingCallText,
      showZalo,
      floatingZalo,
      floatingZaloLabel,
      floatingZaloIconUrl,
      floatingZaloBg,
      floatingZaloText,
      customFloatingButtons,
      floatingPageOverrides,
      initialData.navItems,
    ]
  );

  const handleExportShellJson = async () => {
    const payload = {
      headerConfig: liveSiteShell.settings.header_config,
      floatingContact: liveSiteShell.settings.floating_contact,
      footerColumns,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      toast.success("Đã sao chép cấu hình JSON vào bộ nhớ tạm!");
    } catch {
      toast.error("Không thể truy cập bộ nhớ tạm trình duyệt");
    }
  };

  const handleImportShellJson = () => {
    try {
      const parsed = JSON.parse(jsonImportText) as {
        headerConfig?: Partial<SiteHeaderConfig>;
        floatingContact?: Record<string, unknown>;
        footerColumns?: SiteFooterColumn[];
      };
      if (parsed.headerConfig) {
        applyHeaderPreset(parsed.headerConfig);
        if (typeof parsed.headerConfig.sticky === "boolean")
          setStickyHeader(parsed.headerConfig.sticky);
        if (typeof parsed.headerConfig.hideSiteName === "boolean")
          setHideSiteName(parsed.headerConfig.hideSiteName);
        if (typeof parsed.headerConfig.ctaEnabled === "boolean")
          setCtaEnabled(parsed.headerConfig.ctaEnabled);
        if (typeof parsed.headerConfig.ctaLabel === "string")
          setCtaLabel(parsed.headerConfig.ctaLabel);
        if (typeof parsed.headerConfig.ctaHref === "string")
          setCtaHref(parsed.headerConfig.ctaHref);
        if (typeof parsed.headerConfig.announcementEnabled === "boolean")
          setAnnouncementEnabled(parsed.headerConfig.announcementEnabled);
        if (typeof parsed.headerConfig.announcementText === "string")
          setAnnouncementText(parsed.headerConfig.announcementText);
      }
      if (Array.isArray(parsed.footerColumns)) {
        setFooterColumns(parsed.footerColumns.slice(0, 4));
      }
      setJsonModalOpen(false);
      setJsonImportText("");
      toast.success("Đã áp dụng cấu hình JSON! Bấm Lưu cấu hình để ghi lại.");
    } catch {
      toast.error("JSON không hợp lệ. Vui lòng kiểm tra lại định dạng.");
    }
  };

  return (
    <div
      className="flex flex-col h-screen h-dvh w-full bg-slate-50 dark:bg-slate-950 overflow-hidden"
      suppressHydrationWarning
    >
      {/* 1. TOP STUDIO NAVBAR (đồng bộ chuẩn với Page Editor) */}
      <header className="border-b border-border/80 bg-background shrink-0 z-30 shadow-2xs">
        <div className="h-14 md:h-16 px-2.5 sm:px-5 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Back + Quick Admin Menu + Title + Shell Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
            <Link
              href="/admin"
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
              title="Quay lại Bảng điều khiển"
              aria-label="Quay lại Bảng điều khiển"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            {/* Quick Admin Navigation Dropdown */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAdminMenuOpen((v) => !v)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                title="Menu quản trị nhanh"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {adminMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setAdminMenuOpen(false)} />
                  <div className="absolute left-0 top-full mt-1.5 w-52 rounded-2xl border border-border bg-popover shadow-xl p-1.5 z-50 text-xs">
                    <div className="px-2 py-1.5 font-bold text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border/60 mb-1">
                      Chuyển đến quản trị
                    </div>
                    <Link
                      href="/admin"
                      className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-muted text-foreground transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-blue-600" />
                      <span>Bảng điều khiển</span>
                    </Link>
                    <Link
                      href="/admin/pages"
                      className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-muted text-foreground transition-colors"
                    >
                      <FileText className="w-4 h-4 text-emerald-600" />
                      <span>Quản lý trang</span>
                    </Link>
                    <Link
                      href="/admin/branches"
                      className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-muted text-foreground transition-colors"
                    >
                      <MapPin className="w-4 h-4 text-amber-600" />
                      <span>Hệ thống chi nhánh</span>
                    </Link>
                    <Link
                      href="/admin/media"
                      className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-muted text-foreground transition-colors"
                    >
                      <ImageIcon className="w-4 h-4 text-purple-600" />
                      <span>Kho hình ảnh</span>
                    </Link>
                    <Link
                      href="/admin/leads"
                      className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-muted text-foreground transition-colors"
                    >
                      <Users className="w-4 h-4 text-cyan-600" />
                      <span>Khách hàng (Leads)</span>
                    </Link>
                    <Link
                      href="/admin/reports"
                      className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-muted text-foreground transition-colors"
                    >
                      <BarChart3 className="w-4 h-4 text-pink-600" />
                      <span>Báo cáo thống kê</span>
                    </Link>
                  </div>
                </>
              )}
            </div>

            <div className="h-5 w-px bg-border/80 hidden sm:block shrink-0" />

            <div className="hidden md:block shrink-0">
              <h1 className="text-sm font-bold text-foreground leading-tight">Cấu hình Website</h1>
              <p className="text-[11px] text-muted-foreground leading-tight">
                Menu 2 cấp, Header, Footer &amp; Nút nổi
              </p>
            </div>

            {/* Shell Switcher */}
            <div className="flex items-center gap-1.5 min-w-0 flex-1 sm:flex-none sm:w-[210px] md:w-[230px]">
              <Select
                value={initialData.activeShellId}
                onChange={(val) => router.push(`/admin/site?shell=${val}`)}
                className="w-full"
                options={initialData.shells.map((s) => ({
                  value: s.id,
                  label: s.isDefault ? `${s.name} (Mặc định)` : s.name,
                }))}
              />
            </div>

            {canEdit && (
              <div className="hidden xl:flex items-center gap-1 shrink-0">
                {!initialData.activeShellIsDefault && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleSetDefaultShell}
                    className="h-9 px-2.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1 cursor-pointer"
                    title="Đặt bộ Menu này làm mặc định"
                  >
                    <Star className="w-3.5 h-3.5" />
                    <span>Mặc định</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShellNameInput(initialData.activeShellName);
                    setShellModal("rename");
                  }}
                  className="h-9 w-9 flex items-center justify-center rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Đổi tên bộ Menu"
                  aria-label="Đổi tên bộ Menu"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {initialData.shells.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDeleteShellConfirm(true)}
                    className="h-9 w-9 flex items-center justify-center rounded-xl border border-red-500/30 text-red-600 hover:bg-red-500/10 cursor-pointer"
                    title="Xóa bộ Menu này"
                    aria-label="Xóa bộ Menu này"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShellNameInput("");
                    setShellModal("create");
                  }}
                  className="h-9 px-2.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground inline-flex items-center gap-1 cursor-pointer"
                  title="Tạo bộ Menu mới"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Bộ mới</span>
                </button>
              </div>
            )}
          </div>

          {/* Right: JSON Export/Import + Primary Save Button */}
          {canEdit && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleExportShellJson}
                className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                title="Sao chép cấu hình JSON của bộ Menu này"
                aria-label="Xuất JSON"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setJsonModalOpen(true)}
                className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                title="Nhập cấu hình JSON từ bộ Menu khác"
                aria-label="Nhập JSON"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveSettings}
                title="Lưu cấu hình (Ctrl+S)"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer shadow-xs"
              >
                {isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">Lưu cấu hình</span>
                <span className="sm:hidden">Lưu</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile/Tablet (< lg): Chuyển giữa Chỉnh sửa và Xem trước (giống Page Editor) */}
        <div className="lg:hidden px-2.5 sm:px-5 pb-2">
          <div className="grid grid-cols-2 rounded-xl border border-border p-1 bg-muted/50">
            <button
              type="button"
              onClick={() => setMobileView("edit")}
              aria-pressed={mobileView === "edit"}
              className={`flex items-center justify-center gap-1.5 h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mobileView === "edit"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Chỉnh sửa</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView("preview")}
              aria-pressed={mobileView === "preview"}
              className={`flex items-center justify-center gap-1.5 h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mobileView === "preview"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Xem trước</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN STUDIO WORKSPACE (Full-height Split-Screen giống Page Editor) */}
      <div
        className={`flex-1 flex overflow-hidden relative ${
          isResizingSplit ? "select-none cursor-col-resize" : ""
        }`}
      >
        {/* LEFT PANEL: Cấu hình (cuộn độc lập, kéo giãn độ rộng) */}
        <div
          className={`w-full lg:w-[var(--left-panel-width)] flex flex-col shrink-0 bg-background border-r border-border/80 overflow-hidden ${
            mobileView === "preview" ? "hidden lg:flex" : "flex"
          }`}
          style={{ ["--left-panel-width" as string]: `${leftPanelWidth}px` }}
        >
          {/* Studio Tabs Navigation */}
          <div
            role="tablist"
            className="flex items-stretch px-1 sm:px-3 border-b border-border/80 bg-muted/20 shrink-0 overflow-x-auto"
          >
            {(
              [
                { key: "nav", label: "Menu (2 cấp)", Icon: Menu },
                { key: "header", label: "Header & Nút nổi", Icon: PanelTop },
                { key: "footer", label: "Footer (1–4 cột)", Icon: PanelBottom },
              ] as const
            ).map(({ key, label, Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(key)}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-11 py-2.5 px-2.5 sm:px-3.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Left Panel Scroll Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 pb-28 space-y-5">
            {/* Compact Shell Actions on smaller screens (< xl) */}
            {canEdit && (
              <div className="flex xl:hidden flex-wrap items-center gap-1.5 pb-2 border-b border-border/60">
                {!initialData.activeShellIsDefault && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleSetDefaultShell}
                    className="px-2.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-[11px] font-semibold cursor-pointer"
                  >
                    Đặt mặc định
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShellNameInput(initialData.activeShellName);
                    setShellModal("rename");
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-[11px] font-semibold cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  <span>Đổi tên</span>
                </button>
                {initialData.shells.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDeleteShellConfirm(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-500/30 text-red-600 hover:bg-red-500/10 text-[11px] font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Xóa bộ</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShellNameInput("");
                    setShellModal("create");
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-semibold hover:bg-blue-700 transition-colors cursor-pointer ml-auto"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tạo bộ mới</span>
                </button>
              </div>
            )}

            {/* TAB 1: MENU 2 CẤP */}
            {activeTab === "nav" && (
              <SiteNavTab
                canEdit={canEdit}
                isPending={isPending}
                topItems={topItems}
                getChildren={getChildren}
                describeTarget={describeTarget}
                onOpenCreateNav={openCreateNav}
                onOpenCreatePageForNav={openCreatePageForNav}
                onOpenEditNav={openEditNav}
                onMove={handleMove}
                onToggleVisible={handleToggleVisible}
                onRequestDelete={setDeleteTarget}
              />
            )}

            {/* TAB 2: HEADER & NÚT NỔI (6 bước thu gọn/mở rộng trực quan) */}
            {activeTab === "header" && (
              <div className="space-y-3">
                {/* Hướng dẫn ngắn + nút Mở tất cả / Thu gọn */}
                <div className="flex items-center justify-between gap-2 px-1">
                  <p className="text-[11px] text-muted-foreground">
                    Chọn từng mục bên dưới để tuỳ chỉnh. Thay đổi hiển thị ngay ở khung mô phỏng bên
                    phải.
                  </p>
                  <button
                    type="button"
                    onClick={toggleAllHeaderSections}
                    className="text-[11px] font-semibold text-muted-foreground hover:text-foreground underline shrink-0 cursor-pointer"
                  >
                    {allHeaderOpen ? "Thu gọn hết" : "Mở tất cả"}
                  </button>
                </div>

                {/* BƯỚC 1: THƯƠNG HIỆU & TRANG CHỦ */}
                <SiteConfigSection
                  id="site-sec-brand"
                  step={1}
                  title="Thương hiệu & Trang chủ"
                  description="Tên thương hiệu, Logo, trang chủ mặc định và thanh menu dính."
                  highlighted={highlightedSectionKey === "brand"}
                  badge={
                    logoUrl ? (
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold">
                        Đã có Logo
                      </span>
                    ) : null
                  }
                  open={Boolean(openHeaderSections.brand)}
                  onToggle={() => toggleHeaderSection("brand")}
                >
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                      Tên thương hiệu hiển thị
                    </label>
                    <input
                      type="text"
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      disabled={!canEdit}
                      placeholder="VD: GỜ CAFÉ"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                    />
                  </div>

                  <MediaPickerField
                    label="Logo thương hiệu (Header & Footer)"
                    mediaId={logoMediaId}
                    mediaUrl={logoUrl}
                    availableMedia={mediaList}
                    onMediaAdded={(m) => setMediaList((prev) => [m, ...prev])}
                    onChange={(mId, mUrl) => {
                      setLogoMediaId(mId || null);
                      setLogoUrl(mUrl || null);
                    }}
                  />

                  <div className="pt-2 border-t border-border/60 space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground">
                      Trang chủ mặc định (<code>/</code>)
                    </label>
                    <p className="text-[11px] text-muted-foreground">
                      Trang mở ra khi khách truy cập trực tiếp tên miền gốc.
                    </p>
                    <Select
                      value={homePageSlug}
                      disabled={!canEdit}
                      onChange={setHomePageSlug}
                      options={[
                        { value: "", label: "Mặc định hệ thống (chuyển sang /login)" },
                        ...initialData.availablePages
                          .filter((p) => p.status === "published")
                          .map((p) => ({
                            value: p.primarySlug,
                            label: `${p.internalName} (/${p.primarySlug})`,
                          })),
                      ]}
                    />
                  </div>

                  <div className="pt-2 border-t border-border/60 space-y-3">
                    <ToggleRow
                      label="Chỉ hiện Logo (ẩn chữ tên thương hiệu)"
                      description="Nên bật khi ảnh Logo đã có sẵn chữ thương hiệu."
                      checked={hideSiteName}
                      disabled={!canEdit}
                      onChange={setHideSiteName}
                    />
                    <ToggleRow
                      label="Dính thanh Menu trên cùng khi cuộn (Sticky)"
                      description="Giữ thanh Menu luôn hiển thị khi khách đọc trang dài."
                      checked={stickyHeader}
                      disabled={!canEdit}
                      onChange={setStickyHeader}
                    />
                  </div>
                </SiteConfigSection>

                {/* BƯỚC 2 & 3: GIAO DIỆN THANH NAVBAR + NÚT CTA & THANH THÔNG BÁO */}
                <SiteNavbarCtaSections
                  canEdit={canEdit}
                  navbarHighlighted={highlightedSectionKey === "navbar"}
                  navbarOpen={Boolean(openHeaderSections.navbar)}
                  onToggleNavbar={() => toggleHeaderSection("navbar")}
                  onApplyHeaderPreset={(presetCfg, presetName) => {
                    applyHeaderPreset(presetCfg);
                    toast.success(`Đã áp dụng mẫu "${presetName}"`);
                  }}
                  navLayout={navLayout}
                  setNavLayout={setNavLayout}
                  navMaxWidth={navMaxWidth}
                  setNavMaxWidth={setNavMaxWidth}
                  navHeight={navHeight}
                  setNavHeight={setNavHeight}
                  logoHeight={logoHeight}
                  setLogoHeight={setLogoHeight}
                  navBackdrop={navBackdrop}
                  setNavBackdrop={setNavBackdrop}
                  navBgMode={navBgMode}
                  setNavBgMode={setNavBgMode}
                  navBgOpacity={navBgOpacity}
                  setNavBgOpacity={setNavBgOpacity}
                  navBlur={navBlur}
                  setNavBlur={setNavBlur}
                  navBgColor={navBgColor}
                  setNavBgColor={setNavBgColor}
                  navBgGradientEnd={navBgGradientEnd}
                  setNavBgGradientEnd={setNavBgGradientEnd}
                  navBgGradientAngle={navBgGradientAngle}
                  setNavBgGradientAngle={setNavBgGradientAngle}
                  navTextColor={navTextColor}
                  setNavTextColor={setNavTextColor}
                  navActiveColor={navActiveColor}
                  setNavActiveColor={setNavActiveColor}
                  navFont={navFont}
                  setNavFont={setNavFont}
                  navFontSize={navFontSize}
                  setNavFontSize={setNavFontSize}
                  navWeight={navWeight}
                  setNavWeight={setNavWeight}
                  navLetterSpacing={navLetterSpacing}
                  setNavLetterSpacing={setNavLetterSpacing}
                  navGap={navGap}
                  setNavGap={setNavGap}
                  navActiveStyle={navActiveStyle}
                  setNavActiveStyle={setNavActiveStyle}
                  navShadow={navShadow}
                  setNavShadow={setNavShadow}
                  dropdownRadius={dropdownRadius}
                  setDropdownRadius={setDropdownRadius}
                  mobileDrawerSide={mobileDrawerSide}
                  setMobileDrawerSide={setMobileDrawerSide}
                  navUppercase={navUppercase}
                  setNavUppercase={setNavUppercase}
                  navBorder={navBorder}
                  setNavBorder={setNavBorder}
                  mobileDrawerShowContact={mobileDrawerShowContact}
                  setMobileDrawerShowContact={setMobileDrawerShowContact}
                  ctaHighlighted={highlightedSectionKey === "cta"}
                  ctaOpen={Boolean(openHeaderSections.cta)}
                  onToggleCta={() => toggleHeaderSection("cta")}
                  ctaEnabled={ctaEnabled}
                  setCtaEnabled={setCtaEnabled}
                  ctaLabel={ctaLabel}
                  setCtaLabel={setCtaLabel}
                  ctaHref={ctaHref}
                  setCtaHref={setCtaHref}
                  ctaBgColor={ctaBgColor}
                  setCtaBgColor={setCtaBgColor}
                  ctaTextColor={ctaTextColor}
                  setCtaTextColor={setCtaTextColor}
                  ctaRadius={ctaRadius}
                  setCtaRadius={setCtaRadius}
                  ctaSize={ctaSize}
                  setCtaSize={setCtaSize}
                  ctaIcon={ctaIcon}
                  setCtaIcon={setCtaIcon}
                  ctaShowOnMobile={ctaShowOnMobile}
                  setCtaShowOnMobile={setCtaShowOnMobile}
                  ctaSecondaryEnabled={ctaSecondaryEnabled}
                  setCtaSecondaryEnabled={setCtaSecondaryEnabled}
                  ctaSecondaryLabel={ctaSecondaryLabel}
                  setCtaSecondaryLabel={setCtaSecondaryLabel}
                  ctaSecondaryHref={ctaSecondaryHref}
                  setCtaSecondaryHref={setCtaSecondaryHref}
                  ctaSecondaryStyle={ctaSecondaryStyle}
                  setCtaSecondaryStyle={setCtaSecondaryStyle}
                  announcementEnabled={announcementEnabled}
                  setAnnouncementEnabled={setAnnouncementEnabled}
                  announcementBadge={announcementBadge}
                  setAnnouncementBadge={setAnnouncementBadge}
                  announcementText={announcementText}
                  setAnnouncementText={setAnnouncementText}
                  announcementHref={announcementHref}
                  setAnnouncementHref={setAnnouncementHref}
                  announcementMode={announcementMode}
                  setAnnouncementMode={setAnnouncementMode}
                  announcementFontSize={announcementFontSize}
                  setAnnouncementFontSize={setAnnouncementFontSize}
                  announcementBgColor={announcementBgColor}
                  setAnnouncementBgColor={setAnnouncementBgColor}
                  announcementTextColor={announcementTextColor}
                  setAnnouncementTextColor={setAnnouncementTextColor}
                  announcementBgGradientEnd={announcementBgGradientEnd}
                  setAnnouncementBgGradientEnd={setAnnouncementBgGradientEnd}
                  announcementDismissible={announcementDismissible}
                  setAnnouncementDismissible={setAnnouncementDismissible}
                />

                {/* BƯỚC 4: CỤM NÚT LIÊN HỆ NỔI */}
                <SiteFloatingSection
                  canEdit={canEdit}
                  highlighted={highlightedSectionKey === "floating"}
                  open={Boolean(openHeaderSections.floating)}
                  onToggle={() => toggleHeaderSection("floating")}
                  availablePages={initialData.availablePages}
                  mediaList={mediaList}
                  onMediaAdded={(m) => setMediaList((prev) => [m, ...prev])}
                  floatingEnabled={floatingEnabled}
                  setFloatingEnabled={setFloatingEnabled}
                  floatingStyle={floatingStyle}
                  setFloatingStyle={setFloatingStyle}
                  showCall={showCall}
                  setShowCall={setShowCall}
                  floatingPhone={floatingPhone}
                  setFloatingPhone={setFloatingPhone}
                  showZalo={showZalo}
                  setShowZalo={setShowZalo}
                  floatingZalo={floatingZalo}
                  setFloatingZalo={setFloatingZalo}
                  floatingPageOverrides={floatingPageOverrides}
                  setFloatingPageOverrides={setFloatingPageOverrides}
                  floatingCallIconUrl={floatingCallIconUrl}
                  setFloatingCallIconUrl={setFloatingCallIconUrl}
                  floatingZaloIconUrl={floatingZaloIconUrl}
                  setFloatingZaloIconUrl={setFloatingZaloIconUrl}
                  floatingPosition={floatingPosition}
                  setFloatingPosition={setFloatingPosition}
                  floatingVisibility={floatingVisibility}
                  setFloatingVisibility={setFloatingVisibility}
                  showBackToTop={showBackToTop}
                  setShowBackToTop={setShowBackToTop}
                  floatingPulseCall={floatingPulseCall}
                  setFloatingPulseCall={setFloatingPulseCall}
                  showFloatingAdvanced={showFloatingAdvanced}
                  setShowFloatingAdvanced={setShowFloatingAdvanced}
                  floatingSize={floatingSize}
                  setFloatingSize={setFloatingSize}
                  floatingBottomOffset={floatingBottomOffset}
                  setFloatingBottomOffset={setFloatingBottomOffset}
                  floatingSideOffset={floatingSideOffset}
                  setFloatingSideOffset={setFloatingSideOffset}
                  floatingCallLabel={floatingCallLabel}
                  setFloatingCallLabel={setFloatingCallLabel}
                  floatingCallBg={floatingCallBg}
                  setFloatingCallBg={setFloatingCallBg}
                  floatingCallText={floatingCallText}
                  setFloatingCallText={setFloatingCallText}
                  floatingZaloLabel={floatingZaloLabel}
                  setFloatingZaloLabel={setFloatingZaloLabel}
                  floatingZaloBg={floatingZaloBg}
                  setFloatingZaloBg={setFloatingZaloBg}
                  floatingZaloText={floatingZaloText}
                  setFloatingZaloText={setFloatingZaloText}
                  customFloatingButtons={customFloatingButtons}
                  setCustomFloatingButtons={setCustomFloatingButtons}
                />

                {/* BƯỚC 5: FAVICON & LIÊN KẾT PHÁP LÝ */}
                <SiteConfigSection
                  id="site-sec-legal"
                  step={5}
                  title="Favicon & Pháp lý (White-Label)"
                  description="Biểu tượng tab trình duyệt, dòng bản quyền và liên kết Điều khoản / Bảo mật."
                  highlighted={highlightedSectionKey === "legal"}
                  badge={
                    legalLinks.length > 0 || faviconUrl.trim() ? (
                      <span className="px-1.5 py-0.5 rounded-md bg-muted text-foreground text-[10px] font-semibold">
                        {legalLinks.length} liên kết
                      </span>
                    ) : null
                  }
                  open={Boolean(openHeaderSections.legal)}
                  onToggle={() => toggleHeaderSection("legal")}
                >
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        URL Favicon riêng (.png / .ico / .svg)
                      </label>
                      <input
                        type="text"
                        value={faviconUrl}
                        disabled={!canEdit}
                        onChange={(e) => setFaviconUrl(e.target.value)}
                        placeholder="https://... hoặc /logo-gocafe.png"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        Dòng bản quyền (Copyright)
                      </label>
                      <input
                        type="text"
                        value={copyrightText}
                        disabled={!canEdit}
                        onChange={(e) => setCopyrightText(e.target.value)}
                        placeholder="VD: © 2026 Công ty TNHH Gờ Cafe"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                      />
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border/50">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          Liên kết pháp lý cuối trang ({legalLinks.length}/6)
                        </span>
                        {canEdit && legalLinks.length < 6 && (
                          <button
                            type="button"
                            onClick={() =>
                              setLegalLinks((prev) => [...prev, { label: "", href: "" }])
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-[11px] font-semibold hover:bg-muted cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            Thêm liên kết
                          </button>
                        )}
                      </div>
                      {legalLinks.map((lnk, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded-xl border border-border/70 bg-muted/20 space-y-1.5"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={lnk.label}
                              disabled={!canEdit}
                              onChange={(e) =>
                                setLegalLinks((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, label: e.target.value } : x
                                  )
                                )
                              }
                              placeholder="VD: Chính sách bảo mật"
                              className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                            />
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() =>
                                  setLegalLinks((prev) => prev.filter((_, i) => i !== idx))
                                }
                                aria-label="Xóa liên kết pháp lý"
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={lnk.href}
                            disabled={!canEdit}
                            onChange={(e) =>
                              setLegalLinks((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, href: e.target.value } : x))
                              )
                            }
                            placeholder="VD: /chinh-sach-bao-mat hoặc https://..."
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </SiteConfigSection>

                {/* BƯỚC 6: ĐO LƯỜNG & THÔNG BÁO LEADS (NÂNG CAO) */}
                <SiteIntegrationsSection
                  canEdit={canEdit}
                  open={Boolean(openHeaderSections.integrations)}
                  onToggle={() => toggleHeaderSection("integrations")}
                  ga4Id={ga4Id}
                  onChangeGa4Id={setGa4Id}
                  fbPixelId={fbPixelId}
                  onChangeFbPixelId={setFbPixelId}
                  tiktokPixelId={tiktokPixelId}
                  onChangeTiktokPixelId={setTiktokPixelId}
                  leadNotifyEmails={leadNotifyEmails}
                  onChangeLeadNotifyEmails={setLeadNotifyEmails}
                  telegramBotToken={telegramBotToken}
                  onChangeTelegramBotToken={setTelegramBotToken}
                  telegramChatId={telegramChatId}
                  onChangeTelegramChatId={setTelegramChatId}
                  leadWebhookUrl={leadWebhookUrl}
                  onChangeLeadWebhookUrl={setLeadWebhookUrl}
                />

                {canEdit && (
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleSaveSettings}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      <span>Lưu cấu hình Header &amp; Nút nổi</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: FOOTER ĐỘNG (1–4 CỘT + GIAO DIỆN + PREVIEW) */}
            {activeTab === "footer" && (
              <SiteFooterTab
                canEdit={canEdit}
                isPending={isPending}
                siteName={siteName}
                availablePages={initialData.availablePages}
                footerBgColor={footerBgColor}
                setFooterBgColor={setFooterBgColor}
                footerTextColor={footerTextColor}
                setFooterTextColor={setFooterTextColor}
                footerAccentColor={footerAccentColor}
                setFooterAccentColor={setFooterAccentColor}
                footerLayout={footerLayout}
                setFooterLayout={setFooterLayout}
                footerPadding={footerPadding}
                setFooterPadding={setFooterPadding}
                footerFont={footerFont}
                setFooterFont={setFooterFont}
                footerFontSize={footerFontSize}
                setFooterFontSize={setFooterFontSize}
                footerShowLogo={footerShowLogo}
                setFooterShowLogo={setFooterShowLogo}
                footerColumns={footerColumns}
                setFooterColumns={setFooterColumns}
                socialDisplayStyle={socialDisplayStyle}
                setSocialDisplayStyle={setSocialDisplayStyle}
                socialColorMode={socialColorMode}
                setSocialColorMode={setSocialColorMode}
                socialPlacement={socialPlacement}
                setSocialPlacement={setSocialPlacement}
                socialColumnIndex={socialColumnIndex}
                setSocialColumnIndex={setSocialColumnIndex}
                socialHeading={socialHeading}
                setSocialHeading={setSocialHeading}
                socialFacebook={socialFacebook}
                setSocialFacebook={setSocialFacebook}
                socialTiktok={socialTiktok}
                setSocialTiktok={setSocialTiktok}
                socialInstagram={socialInstagram}
                setSocialInstagram={setSocialInstagram}
                socialShopee={socialShopee}
                setSocialShopee={setSocialShopee}
                socialYoutube={socialYoutube}
                setSocialYoutube={setSocialYoutube}
                copyrightText={copyrightText}
                setCopyrightText={setCopyrightText}
                onSaveSettings={handleSaveSettings}
              />
            )}
          </div>
        </div>

        {/* RESIZABLE SPLIT DIVIDER (Desktop lg+) */}
        <div
          onPointerDown={onSplitPointerDown}
          onPointerMove={onSplitPointerMove}
          onPointerUp={onSplitPointerUp}
          onDoubleClick={() => setLeftPanelWidth(480)}
          className={`hidden lg:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center transition-colors z-20 touch-none ${
            isResizingSplit ? "bg-primary/40" : "bg-transparent hover:bg-primary/20"
          }`}
          title="Kéo để đổi độ rộng bảng cấu hình (nhấp đúp để đặt lại)"
        >
          <div className="w-0.5 h-10 rounded-full bg-border" />
        </div>

        {/* RIGHT PANEL: FULL-HEIGHT PREVIEW STAGE (giống hệt Page Editor) */}
        <div
          className={`flex-1 flex-col bg-[#e6ecf4] overflow-hidden relative ${
            mobileView === "preview" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Subtle Studio Dot Grid Backdrop */}
          <div
            className="absolute inset-0 pointer-events-none opacity-45 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:18px_18px]"
            aria-hidden="true"
          />

          {/* Floating Preview Header Controls (Desktop lg+) */}
          <div className="hidden lg:flex items-center justify-between px-4 py-2.5 absolute top-0 left-0 right-0 z-20 pointer-events-none gap-2">
            {/* Left Info & Quick Scroll */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-300/90 text-[11px] text-slate-600 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>
                  Bộ Menu: <strong className="text-slate-900">{initialData.activeShellName}</strong>
                </span>
              </div>

              <div className="flex items-center rounded-xl border border-slate-300/90 p-0.5 bg-white/95 backdrop-blur-md shadow-xs text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    setScrollSignal((s) => ({ target: "top", seq: (s?.seq ?? 0) + 1 }))
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  title="Cuộn lên Header"
                >
                  <ArrowUpToLine className="w-3 h-3" />
                  <span>Header</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setScrollSignal((s) => ({ target: "bottom", seq: (s?.seq ?? 0) + 1 }))
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  title="Cuộn xuống Footer"
                >
                  <ArrowDownToLine className="w-3 h-3" />
                  <span>Footer</span>
                </button>
                <div className="w-px h-3.5 bg-border/70 mx-0.5" />
                <button
                  type="button"
                  onClick={() => setCompactBody((v) => !v)}
                  className={`px-2 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                    !compactBody
                      ? "bg-muted text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                  title="Chuyển chiều cao phần thân mẫu để kiểm tra Sticky Header"
                >
                  {compactBody ? "Thân gọn" : "Thân dài"}
                </button>
              </div>
            </div>

            {/* Right Device Switcher + Zoom */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <div className="flex items-center rounded-xl border border-border/70 p-0.5 bg-background/90 backdrop-blur-md shadow-2xs">
                {(
                  [
                    { id: "mobile", label: "Điện thoại", Icon: Smartphone },
                    { id: "tablet", label: "Tablet", Icon: Tablet },
                    { id: "desktop", label: "Máy tính", Icon: Monitor },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPreviewMode(id)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      previewMode === id
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="hidden xl:flex items-center rounded-xl border border-border/70 p-0.5 bg-background/90 backdrop-blur-md shadow-2xs text-xs">
                {(["auto", 1, 0.9, 0.8] as const).map((z) => (
                  <button
                    key={String(z)}
                    type="button"
                    onClick={() => setZoomMode(z)}
                    className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-colors cursor-pointer ${
                      zoomMode === z
                        ? "bg-muted text-foreground font-bold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    title={z === "auto" ? "Tự động vừa khung" : `Thu phóng ${Math.round(z * 100)}%`}
                  >
                    {z === "auto" ? "Vừa" : `${Math.round(z * 100)}%`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <SiteLivePreview
            key={previewMode}
            siteShell={liveSiteShell}
            activeTab={activeTab}
            homePageSlug={homePageSlug}
            previewMode={previewMode}
            zoomMode={zoomMode}
            compactBody={compactBody}
            scrollSignal={scrollSignal}
            activeSection={activePreviewSection}
            onSelectSection={handleSelectPreviewSection}
            onDeviceChange={setPreviewMode}
          />
        </div>
      </div>

      <SiteConfigModals
        isPending={isPending}
        activeShellName={initialData.activeShellName}
        availablePages={initialData.availablePages}
        jsonModalOpen={jsonModalOpen}
        setJsonModalOpen={setJsonModalOpen}
        jsonImportText={jsonImportText}
        setJsonImportText={setJsonImportText}
        onImportShellJson={handleImportShellJson}
        navModal={navModal}
        setNavModal={setNavModal}
        formLabel={formLabel}
        setFormLabel={setFormLabel}
        onLabelToSlug={handleLabelToSlug}
        formSlug={formSlug}
        setFormSlug={setFormSlug}
        formTargetType={formTargetType}
        setFormTargetType={setFormTargetType}
        formTargetPageId={formTargetPageId}
        setFormTargetPageId={setFormTargetPageId}
        formTargetValue={formTargetValue}
        setFormTargetValue={setFormTargetValue}
        onSubmitNavModal={handleSubmitNavModal}
        shellModal={shellModal}
        setShellModal={setShellModal}
        shellNameInput={shellNameInput}
        setShellNameInput={setShellNameInput}
        onSubmitShellModal={handleSubmitShellModal}
        deleteShellConfirm={deleteShellConfirm}
        setDeleteShellConfirm={setDeleteShellConfirm}
        onConfirmDeleteShell={handleConfirmDeleteShell}
        deleteTarget={deleteTarget}
        setDeleteTarget={setDeleteTarget}
        onConfirmDeleteNav={handleConfirmDelete}
      />
    </div>
  );
}
