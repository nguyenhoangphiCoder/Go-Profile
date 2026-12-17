"use client";

import { useState, useEffect } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type {
  InfoCardsBlockPayload,
  PricingTableBlockPayload,
  ProductGridBlockPayload,
  SplitContentBlockPayload,
  StatsStripBlockPayload,
  TocBarBlockPayload,
} from "@/features/pages/types";
import { sanitizeRichTextHtml } from "@/lib/rich-text";
import { isSafeColor } from "@/config/theme-tokens";
import { getOptimizedMediaUrl } from "../media";
import { RoasteryEditorialView } from "./roastery-editorial";
import { RecruitmentBoardView, type RecruitmentBoardPayload } from "./recruitment-board";
import {
  ProductDisclosureTableView,
  type ProductDisclosurePayload,
} from "./product-disclosure-table";
import {
  FranchiseEditorialView,
  type FranchiseEditorialPayload,
} from "./franchise-editorial";
import {
  InStoreExperienceView,
  type InStoreExperiencePayload,
} from "./in-store-experience";
import type { BlockRenderProps } from "../types";

function isSafeHref(url?: string | null): boolean {
  if (!url) return false;
  const u = url.trim();
  return u.startsWith("/") || u.startsWith("#") || /^https?:\/\//i.test(u) || /^tel:/i.test(u);
}

/** 1. Thanh mục lục nhảy mục (TOC Bar) */
export function TocBarBlock({ block, ctx }: BlockRenderProps) {
  const p = block.payload as TocBarBlockPayload;
  const items = (p.items || []).filter((it) => it.label?.trim());
  if (items.length === 0) return null;

  const isSticky = p.sticky !== false && ctx.mode === "public";

  return (
    <nav
      aria-label={p.title || "Mục lục nội dung"}
      className={`${
        isSticky ? "sticky top-16 z-30" : ""
      } w-full py-3 px-4 rounded-2xl border backdrop-blur-md`}
      style={{
        backgroundColor: "color-mix(in srgb, var(--gp-bg) 92%, transparent)",
        borderColor: "var(--gp-surface-border)",
      }}
    >
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {p.title?.trim() && (
          <span
            className="text-[11px] font-bold uppercase tracking-[0.15em] shrink-0 pr-2 border-r"
            style={{ color: "var(--gp-accent)", borderColor: "var(--gp-surface-border)" }}
          >
            {p.title}
          </span>
        )}
        {items.map((item, idx) => {
          const cleanAnchor = (item.anchorId || "").replace(/^#/, "").trim();
          return (
            <a
              key={idx}
              href={ctx.mode === "public" && cleanAnchor ? `#${cleanAnchor}` : undefined}
              onClick={ctx.mode === "public" ? undefined : (e) => e.preventDefault()}
              className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors hover:opacity-80"
              style={{
                borderColor: "var(--gp-surface-border)",
                color: "var(--gp-text)",
              }}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/** 2. Dải chỉ số uy tín (Stats Strip) */
export function StatsStripBlock({ block }: BlockRenderProps) {
  const p = block.payload as StatsStripBlockPayload;
  const items = (p.items || []).filter((it) => it.value?.trim() || it.label?.trim());
  if (items.length === 0) return null;

  const colsClass =
    p.columns === 4
      ? "grid-cols-2 @min-[48rem]:grid-cols-4"
      : "grid-cols-1 @min-[36rem]:grid-cols-3";

  return (
    <section
      id={p.anchorId || undefined}
      className={`grid ${colsClass} gap-4 @min-[48rem]:gap-6 py-4 scroll-mt-24`}
    >
      {items.map((item, idx) => (
        <div
          key={idx}
          className="p-6 rounded-2xl border text-center space-y-1.5"
          style={{
            backgroundColor: "#F8F7F4",
            borderColor: "var(--gp-surface-border)",
          }}
        >
          <div
            className="text-3xl @min-[48rem]:text-4xl font-bold tracking-tight"
            style={{ color: "var(--gp-accent)", fontFamily: "var(--gp-font-heading)" }}
          >
            {item.value}
          </div>
          <div className="text-sm font-semibold" style={{ color: "var(--gp-heading-color)" }}>
            {item.label}
          </div>
          {item.sublabel?.trim() && (
            <div className="text-xs opacity-70 leading-relaxed">{item.sublabel}</div>
          )}
        </div>
      ))}
    </section>
  );
}

/** 3. Khối 2 cột Ảnh – Chữ (Split Content) */
export function SplitContentBlock({ block, ctx }: BlockRenderProps) {
  const p = block.payload as SplitContentBlockPayload;
  const imgSrc = getOptimizedMediaUrl(p.imageUrl, 1080, 75);
  const imageRight = p.imagePosition === "right";
  const isPublic = ctx.mode === "public";
  const safeHtml = p.content ? sanitizeRichTextHtml(p.content) : "";

  const textCol = (
    <div className="@min-[48rem]:col-span-6 space-y-4 text-left">
      {p.eyebrow?.trim() && (
        <p
          className="text-xs font-bold uppercase tracking-[0.18em]"
          style={{ color: "var(--gp-accent)" }}
        >
          {p.eyebrow}
        </p>
      )}
      {p.title?.trim() && (
        <h2
          className="text-2xl @min-[48rem]:text-3xl font-bold leading-snug tracking-tight"
          style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
        >
          {p.title}
        </h2>
      )}
      {safeHtml && (
        <div
          className="text-sm @min-[48rem]:text-base opacity-85 leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      )}
      {p.ctaLabel?.trim() && (
        <div className="pt-2">
          <a
            href={isPublic && isSafeHref(p.ctaHref) ? p.ctaHref : undefined}
            onClick={isPublic ? undefined : (e) => e.preventDefault()}
            className="inline-flex items-center gap-2 px-5 h-11 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--gp-surface)",
              color: "var(--gp-surface-text)",
            }}
          >
            <span>{p.ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  );

  const isPngCutout = Boolean(imgSrc && /\.png(?:\?|$)/i.test(imgSrc));
  const mediaCol = imgSrc ? (
    <div className="@min-[48rem]:col-span-6 flex items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgSrc}
        alt={p.title || "Hình ảnh minh họa"}
        className={
          isPngCutout
            ? "w-full max-w-[420px] max-h-[420px] object-contain mx-auto drop-shadow-md"
            : "w-full aspect-[4/3] object-cover rounded-3xl border shadow-xs"
        }
        style={isPngCutout ? undefined : { borderColor: "var(--gp-surface-border)" }}
      />
    </div>
  ) : null;

  return (
    <section
      id={p.anchorId || undefined}
      className="py-6 @min-[48rem]:py-10 grid grid-cols-1 @min-[48rem]:grid-cols-12 gap-8 @min-[48rem]:gap-12 items-center scroll-mt-24"
    >
      {imageRight ? (
        <>
          {textCol}
          {mediaCol}
        </>
      ) : (
        <>
          {mediaCol}
          {textCol}
        </>
      )}
    </section>
  );
}

/** 4. Thẻ thông số / Quy trình (Info Cards) */
export function InfoCardsBlock({ block }: BlockRenderProps) {
  const p = block.payload as InfoCardsBlockPayload;
  const items = (p.items || []).filter((it) => it.title?.trim() || it.description?.trim());
  const variant = p.variant || "card";
  const cols = p.columns || 3;

  const colsClass =
    cols === 2
      ? "grid-cols-1 @min-[40rem]:grid-cols-2"
      : cols === 4
        ? "grid-cols-1 @min-[40rem]:grid-cols-2 @min-[60rem]:grid-cols-4"
        : "grid-cols-1 @min-[48rem]:grid-cols-3";

  return (
    <section
      id={p.anchorId || undefined}
      className="py-6 @min-[48rem]:py-10 space-y-6 scroll-mt-24"
    >
      {(p.title?.trim() || p.subtitle?.trim()) && (
        <div className="max-w-2xl space-y-2 text-left">
          {p.title?.trim() && (
            <h2
              className="text-2xl @min-[48rem]:text-3xl font-bold tracking-tight"
              style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
            >
              {p.title}
            </h2>
          )}
          {p.subtitle?.trim() && (
            <p className="text-sm @min-[48rem]:text-base opacity-75 leading-relaxed">
              {p.subtitle}
            </p>
          )}
        </div>
      )}

      <div className={`grid ${colsClass} gap-4 @min-[48rem]:gap-5`}>
        {items.map((item, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl border space-y-2.5 text-left transition-colors"
            style={{
              backgroundColor: variant === "steps" ? "#FFFFFF" : "#F8F7F4",
              borderColor: "var(--gp-surface-border)",
            }}
          >
            {variant === "steps" ? (
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold"
                style={{
                  backgroundColor: "var(--gp-surface)",
                  color: "var(--gp-surface-text)",
                }}
              >
                {item.badge?.trim() || String(idx + 1).padStart(2, "0")}
              </span>
            ) : (
              item.badge?.trim() && (
                <span
                  className="inline-block text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--gp-accent)" }}
                >
                  {item.badge}
                </span>
              )
            )}
            <h3
              className="text-base font-bold leading-snug"
              style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
            >
              {item.title}
            </h3>
            {item.description?.trim() && (
              <p className="text-sm opacity-80 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/** 5. Bảng báo giá đa cột (Pricing Table — VD: 20KG | 10KG | 5KG) */
export function PricingTableBlock({ block, ctx }: BlockRenderProps) {
  const p = block.payload as PricingTableBlockPayload;
  if (p.variant === "roastery-editorial") {
    return <RoasteryEditorialView payload={p} />;
  }
  if (p.variant === "recruitment-board") {
    return <RecruitmentBoardView payload={block.payload as RecruitmentBoardPayload} ctx={ctx} />;
  }
  if (p.variant === "product-disclosure") {
    return <ProductDisclosureTableView payload={block.payload as ProductDisclosurePayload} />;
  }
  if (p.variant === "franchise-editorial") {
    return <FranchiseEditorialView payload={block.payload as FranchiseEditorialPayload} />;
  }
  if (p.variant === "in-store-experience") {
    return <InStoreExperienceView payload={block.payload as InStoreExperiencePayload} ctx={ctx} />;
  }
  const columns = (p.columns || []).filter((c) => c.trim());
  const rows = (p.rows || []).filter((r) => r.name?.trim());
  if (rows.length === 0) return null;

  return (
    <section
      id={p.anchorId || undefined}
      className="py-6 @min-[48rem]:py-10 space-y-5 scroll-mt-24"
    >
      {(p.title?.trim() || p.effectiveNote?.trim()) && (
        <div className="flex flex-col @min-[48rem]:flex-row @min-[48rem]:items-end justify-between gap-2 text-left">
          {p.title?.trim() && (
            <h2
              className="text-2xl @min-[48rem]:text-3xl font-bold tracking-tight"
              style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
            >
              {p.title}
            </h2>
          )}
          {p.effectiveNote?.trim() && (
            <span className="text-xs font-medium opacity-70">{p.effectiveNote}</span>
          )}
        </div>
      )}

      <div
        className="rounded-2xl border overflow-hidden shadow-2xs"
        style={{ borderColor: "var(--gp-surface-border)", backgroundColor: "#FFFFFF" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead>
              <tr
                className="border-b text-xs uppercase tracking-wider"
                style={{
                  backgroundColor: "#111111",
                  color: "#FFFFFF",
                  borderColor: "var(--gp-surface-border)",
                }}
              >
                <th className="py-4 px-5 font-semibold">Sản phẩm / Quy cách</th>
                {columns.map((col, idx) => (
                  <th key={idx} className="py-4 px-4 text-right font-semibold whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--gp-surface-border)" }}>
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  style={{
                    backgroundColor: row.highlight ? "#FBF8F1" : "#FFFFFF",
                  }}
                >
                  <td className="py-4 px-5 align-top">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-sm font-bold"
                        style={{ color: "var(--gp-heading-color)" }}
                      >
                        {row.name}
                      </span>
                      {row.highlight && (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: "rgba(184, 138, 68, 0.16)",
                            color: "var(--gp-accent)",
                          }}
                        >
                          <Sparkles className="w-3 h-3" />
                          Bán chạy
                        </span>
                      )}
                    </div>
                    {row.subtitle?.trim() && (
                      <div className="text-xs font-medium opacity-75 mt-0.5">{row.subtitle}</div>
                    )}
                    {row.description?.trim() && (
                      <div className="text-xs opacity-65 mt-1 leading-relaxed">
                        {row.description}
                      </div>
                    )}
                  </td>
                  {columns.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      className="py-4 px-4 text-right align-middle whitespace-nowrap font-bold text-sm tabular-nums"
                      style={{
                        color: row.highlight ? "var(--gp-accent)" : "var(--gp-heading-color)",
                      }}
                    >
                      {row.prices?.[cIdx] || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-[11px] opacity-55 @min-[48rem]:hidden text-right">
        ← Vuốt ngang để xem đầy đủ các mức giá →
      </p>
    </section>
  );
}

/** SVG icon xe máy giao hàng (giao tận nơi) sắc nét, nhẹ 0KB. */
function DeliveryScooterIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="5.5" cy="17.5" r="2.5" />
      <circle cx="18.5" cy="17.5" r="2.5" />
      <path d="M8 17.5h7.5L14 10h3.5l2 5" />
      <path d="M12 10H6.5L5 14h9" />
      <path d="M5 9.5h4.5V7H5z" />
      <path d="M15.5 7h2.5l1 3" />
    </svg>
  );
}

/** Nút nổi "Giao tận nơi" chạy theo màn hình trên trang Menu, đổ về Web Order của Gờ. */
function FloatingDeliveryOrderButton({
  payload,
  isPublic,
}: {
  payload: ProductGridBlockPayload;
  isPublic: boolean;
}) {
  if (!payload.floatingOrderEnabled) return null;
  const href = payload.floatingOrderUrl?.trim() || "";
  if (!isSafeHref(href)) return null;

  const label = payload.floatingOrderLabel?.trim() || "Giao tận nơi";
  const style = payload.floatingOrderStyle || "pill";
  const position = payload.floatingOrderPosition || "bottom-right";
  const bg = isSafeColor(payload.floatingOrderBgColor) ? payload.floatingOrderBgColor! : "#eaa137";
  const fg = isSafeColor(payload.floatingOrderTextColor) ? payload.floatingOrderTextColor! : "#111111";
  const iconSrc = payload.floatingOrderIconUrl?.trim()
    ? getOptimizedMediaUrl(payload.floatingOrderIconUrl, 256, 80)
    : "";

  const posClass = isPublic
    ? position === "bottom-right"
      ? "fixed bottom-24 right-5 z-40"
      : "fixed bottom-5 left-5 z-40"
    : position === "bottom-right"
      ? "sticky bottom-4 ml-auto mr-4 z-20 w-fit"
      : "sticky bottom-4 ml-4 z-20 w-fit";

  return (
    <div data-edit-section="floating-order" className={posClass}>
      <a
        href={isPublic ? href : undefined}
        onClick={isPublic ? undefined : (e) => e.preventDefault()}
        target={isPublic ? "_blank" : undefined}
        rel={isPublic ? "noopener noreferrer" : undefined}
        aria-label={label}
        title={label}
        style={{ backgroundColor: bg, color: fg }}
        className={`group relative inline-flex items-center justify-center font-bold shadow-[0_10px_28px_-6px_rgba(0,0,0,0.42)] ring-2 ring-white/80 transition-transform duration-200 hover:scale-105 active:scale-95 ${
          style === "circle"
            ? "h-14 w-14 rounded-full"
            : "gap-2.5 rounded-full px-4 py-3 sm:px-5 text-xs sm:text-sm tracking-wide"
        }`}
      >
        <span
          aria-hidden="true"
          style={{ backgroundColor: bg }}
          className="pointer-events-none absolute inset-0 -z-10 rounded-full opacity-35 animate-ping [animation-duration:2.6s]"
        />
        {iconSrc ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={iconSrc}
            alt=""
            className={`${style === "circle" ? "h-8 w-8" : "h-6 w-6"} rounded-full object-cover shrink-0`}
          />
        ) : (
          <DeliveryScooterIcon className={style === "circle" ? "h-6 w-6" : "h-5 w-5 shrink-0"} />
        )}
        {style === "pill" && (
          <>
            <span className="whitespace-nowrap">{label}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </>
        )}
      </a>
    </div>
  );
}

/** Banner nhiều slide chuẩn thiết kế Figma Menu_op2 — cấu hình động 100% từ CMS Admin. */
function EditorialMenuHeroBanner({
  payload,
  bgSrc,
  subtitleParts,
  isPublic,
}: {
  payload: ProductGridBlockPayload;
  bgSrc: string;
  subtitleParts: string[];
  isPublic: boolean;
}) {
  const [activeSlide, setActiveSlide] = useState(0);

  const defaultMainParagraph =
    subtitleParts[0] ||
    "Ở đây có cà phê ngon, không gian mộc mạc, đủ để ngồi lại, nói đôi ba câu chuyện đời, hay chỉ chào nhau bằng nụ cười quen vào mỗi buổi sáng rồi bắt đầu một ngày mới.";
  const defaultFootnote = subtitleParts[1] || "Bạn đã cà phê sáng chưa?";

  const configuredSlides = (payload.editorialSlides || []).filter((s) => s.imageUrl?.trim());

  const slides =
    configuredSlides.length > 0
      ? configuredSlides.map((s, idx) => {
          const rawUrl = (s.imageUrl || "").trim();
          const img = rawUrl.startsWith("/") ? rawUrl : getOptimizedMediaUrl(rawUrl, 1200, 82);
          return {
            id: `cfg-${idx}`,
            img,
            objPos: rawUrl.includes("banner-1.png") ? "object-[center_45%]" : "object-center",
            layout: s.layout || "split",
            heading: s.heading?.trim() || "",
            headingRight: s.headingRight?.trim() || "",
            body: s.body?.trim() || "",
            footnote: s.footnote?.trim() || "",
          };
        })
      : bgSrc
        ? [
            {
              id: "default-1",
              img: bgSrc,
              objPos: "object-[center_45%]",
              layout: "split" as const,
              heading: "Gờ càfê",
              headingRight: "",
              body: defaultMainParagraph,
              footnote: defaultFootnote,
            },
            {
              id: "default-2",
              img: "/images/menu-editorial/banner-2.png",
              objPos: "object-center",
              layout: "centered" as const,
              heading: "Gờ càfê",
              headingRight: "",
              body: "Từng ly cà phê được làm ra bởi niềm đam mê với hương vị, sự chăm chút cho hạnh phúc của khách hàng, niềm hào hứng được phục vụ và sự tỉ mỉ để đạt tới chất lượng cà phê tuyệt vời nhất.",
              footnote: "",
            },
            {
              id: "default-3",
              img: "/images/menu-editorial/banner-3.png",
              objPos: "object-center",
              layout: "line" as const,
              heading: "Gờ",
              headingRight: "giữ trọn vị cà phê",
              body: "“Chọn một ly giống buổi sáng của bạn nhất”",
              footnote: "",
            },
          ]
        : [];

  const autoplay = payload.editorialAutoplay !== false;
  const intervalMs =
    typeof payload.editorialIntervalMs === "number" && payload.editorialIntervalMs >= 3000
      ? payload.editorialIntervalMs
      : 6500;

  useEffect(() => {
    if (!isPublic || !autoplay || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPublic, autoplay, intervalMs, slides.length]);

  if (slides.length === 0) return null;

  const safeIdx = activeSlide < slides.length ? activeSlide : 0;
  const current = slides[safeIdx];

  return (
    <div
      data-edit-section="editorial-banner"
      className="relative w-full h-[520px] @min-[48rem]:h-[680px] @min-[64rem]:h-[746px] overflow-hidden bg-black"
    >
      {/* Background slides with crossfade */}
      {slides.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            idx === safeIdx ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.img}
            alt={slide.heading || "Gờ càfê"}
            className={`absolute inset-0 w-full h-full object-cover ${slide.objPos}`}
          />
        </div>
      ))}

      {/* Subtle top scrim for transparent navbar legibility + Figma bottom gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.06) 24%, rgba(0,0,0,0.35) 77%, rgba(0,0,0,0.98) 100%)",
        }}
      />

      {/* Slide Content Overlay */}
      <div className="relative z-10 h-full max-w-[1200px] mx-auto px-5 @min-[48rem]:px-8 pt-28 pb-14 @min-[48rem]:pb-16 flex flex-col justify-end">
        {current.layout === "split" && (
          <div className="grid grid-cols-1 @min-[48rem]:grid-cols-[minmax(0,1fr)_auto_360px] items-end gap-6">
            {current.heading && (
              <p
                className="text-[56px] @min-[48rem]:text-[96px] @min-[64rem]:text-[124px] italic leading-[0.95] text-white select-none"
                style={{ fontFamily: "var(--font-source-serif-4), Georgia, serif" }}
              >
                {current.heading}
              </p>
            )}
            <div className="hidden @min-[48rem]:block" />
            {(current.body || current.footnote) && (
              <div
                className="space-y-4 text-[14px] @min-[48rem]:text-[16px] font-light leading-[1.6] text-white/95 text-justify"
                style={{ fontFamily: "var(--font-lexend-deca), sans-serif" }}
              >
                {current.body && <p>{current.body}</p>}
                {current.footnote && <p className="text-left text-white/90 pt-1">{current.footnote}</p>}
              </div>
            )}
          </div>
        )}

        {current.layout === "centered" && (
          <div className="my-auto text-center max-w-[560px] mx-auto space-y-5">
            {current.heading && (
              <p
                className="text-[48px] @min-[48rem]:text-[64px] italic leading-[1.05] text-white select-none"
                style={{ fontFamily: "var(--font-source-serif-4), Georgia, serif" }}
              >
                {current.heading}
              </p>
            )}
            {current.body && (
              <p
                className="text-[14px] @min-[48rem]:text-[16px] font-light leading-[1.65] text-white/95 text-justify"
                style={{ fontFamily: "var(--font-lexend-deca), sans-serif" }}
              >
                {current.body}
              </p>
            )}
          </div>
        )}

        {current.layout === "line" && (
          <div className="my-auto w-full max-w-[1120px] mx-auto space-y-4">
            <div className="flex items-center gap-4 @min-[48rem]:gap-8">
              {current.heading && (
                <p
                  className="text-[44px] @min-[48rem]:text-[64px] italic leading-none text-white shrink-0"
                  style={{ fontFamily: "var(--font-source-serif-4), Georgia, serif" }}
                >
                  {current.heading}
                </p>
              )}
              <div className="flex-1 h-[1px] bg-white/75" />
              {current.headingRight && (
                <p
                  className="text-[28px] @min-[48rem]:text-[48px] italic leading-none text-white shrink-0"
                  style={{ fontFamily: "var(--font-source-serif-4), Georgia, serif" }}
                >
                  {current.headingRight}
                </p>
              )}
            </div>
            {current.body && (
              <p
                className="text-[14px] @min-[48rem]:text-[16px] font-normal text-white/90 pl-0 @min-[48rem]:pl-24"
                style={{ fontFamily: "var(--font-lexend-deca), sans-serif" }}
              >
                {current.body}
              </p>
            )}
          </div>
        )}

        {/* Pagination Dots centered at bottom */}
        {slides.length > 1 && (
          <div
            className="absolute bottom-6 @min-[48rem]:bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-5"
            role="tablist"
            aria-label="Chuyển ảnh banner"
          >
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                aria-label={`Banner ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-2 w-2 rounded-full transition-all cursor-pointer ${
                  idx === safeIdx ? "bg-white scale-110" : "bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** 6. Lưới sản phẩm / Menu có lọc nhóm (Product Grid & Menu Board) */
function renderMenuPrice(raw?: string) {
  const txt = (raw || "").trim();
  if (!txt) return null;
  if (txt.endsWith("*")) {
    return (
      <>
        <span>{txt.slice(0, -1).trim()}</span>
        <span className="text-[#c0392b] font-bold ml-0.5">*</span>
      </>
    );
  }
  return txt;
}

export function ProductGridBlock({ block, ctx }: BlockRenderProps) {
  const p = block.payload as ProductGridBlockPayload;
  const items = (p.items || []).filter((it) => it.name?.trim());
  const categories = (p.categories || []).filter((c) => c.trim());
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const isPublic = ctx.mode === "public";

  if (items.length === 0) return null;

  if (p.layout === "editorial") {
    const bgSrc = p.backgroundImageUrl?.trim()
      ? p.backgroundImageUrl.startsWith("/")
        ? p.backgroundImageUrl
        : getOptimizedMediaUrl(p.backgroundImageUrl, 1200, 82)
      : "";
    const col1Label = p.col1Label?.trim() || "size M";
    const col2Label = p.col2Label?.trim() || "size L";
    const catImages = p.categoryImages || {};
    const showCategoryThumbnails = p.showCategoryThumbnails !== false;
    const showCol2Global = p.showCol2 !== false;
    const accentGold = isSafeColor(p.titleColor) ? p.titleColor! : "#c79453";
    const boardBgColor = isSafeColor(p.boardBgColor) ? p.boardBgColor! : "#FFFFFF";
    const boardTextColor = isSafeColor(p.boardTextColor) ? p.boardTextColor! : "#000000";
    const eyebrowColor = isSafeColor(p.eyebrowColor) ? p.eyebrowColor! : "#000000";

    const orderedCats = [...categories];
    for (const it of items) {
      const c = (it.category || "").trim();
      if (c && !orderedCats.includes(c)) orderedCats.push(c);
    }
    if (orderedCats.length === 0) orderedCats.push("Menu");

    const subtitleParts = (p.subtitle || "")
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);

    function splitEditorialCategory(raw: string): { left: string; sep: string; right: string } {
      if (raw.includes(" | ")) {
        const [left, ...rest] = raw.split(" | ");
        return { left: left.trim(), sep: "|", right: rest.join(" | ").trim() };
      }
      if (raw.includes(" - ")) {
        const [left, ...rest] = raw.split(" - ");
        return { left: left.trim(), sep: "", right: rest.join(" - ").trim() };
      }
      return { left: raw.trim(), sep: "", right: "" };
    }

    return (
      <section
        id={p.anchorId || undefined}
        className="relative w-full scroll-mt-24 overflow-x-clip"
        style={{ backgroundColor: boardBgColor, color: boardTextColor }}
      >
        {/* Top Hero Banner nhiều slide (chuẩn thiết kế Figma Menu_op2) */}
        <EditorialMenuHeroBanner
          payload={p}
          bgSrc={bgSrc}
          subtitleParts={subtitleParts}
          isPublic={isPublic}
        />

        {/* Editorial Menu Body */}
        <div className="max-w-[1200px] mx-auto px-5 @min-[48rem]:px-8 pt-12 @min-[48rem]:pt-20 pb-20 @min-[48rem]:pb-28">
          {/* Header Row: Left slogan + Center 'menu' */}
          <div
            data-edit-field="title"
            className="grid grid-cols-1 @min-[48rem]:grid-cols-3 items-end gap-4 pb-6 @min-[48rem]:pb-8 border-b-[3px]"
            style={{ borderColor: accentGold }}
          >
            <div className="order-2 @min-[48rem]:order-1 text-center @min-[48rem]:text-left">
              {p.eyebrow?.trim() && (
                <p
                  className="text-[16px] @min-[48rem]:text-[20px] font-semibold italic leading-[1.35] whitespace-pre-line"
                  style={{
                    fontFamily: "var(--font-source-serif-4), Georgia, serif",
                    color: eyebrowColor,
                  }}
                >
                  {p.eyebrow}
                </p>
              )}
            </div>
            <div className="order-1 @min-[48rem]:order-2 text-center">
              <h1
                className="text-[52px] @min-[48rem]:text-[72px] font-bold italic leading-[1.02] tracking-tight"
                style={{
                  fontFamily: "var(--font-source-serif-4), Georgia, serif",
                  color: accentGold,
                }}
              >
                {p.title?.trim() || "menu"}
              </h1>
            </div>
            <div className="hidden @min-[48rem]:block order-3" />
          </div>

          {/* Categories */}
          <div className="divide-y" style={{ borderColor: `${accentGold}66` }}>
            {orderedCats.map((cat, catIdx) => {
              const catItems = items.filter((it) => (it.category || "").trim() === cat);
              if (catItems.length === 0) return null;

              const { left, sep, right } = splitEditorialCategory(cat);
              const catHasSizeL =
                showCol2Global && catItems.some((it) => Boolean(it.priceL?.trim()));
              const rawCatImg = catImages[cat]?.trim() || "";
              const catImgSrc = rawCatImg
                ? rawCatImg.startsWith("/")
                  ? rawCatImg
                  : getOptimizedMediaUrl(rawCatImg, 640, 82)
                : "";

              return (
                <div
                  key={cat}
                  data-edit-section={`cat:${cat}`}
                  className={
                    catIdx === 0
                      ? "pt-8 @min-[48rem]:pt-10 pb-8 @min-[48rem]:pb-10"
                      : "py-8 @min-[48rem]:py-10"
                  }
                  style={{ borderColor: `${accentGold}55` }}
                >
                  {/* Category Header Grid: matches 1200px Figma proportions */}
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] @min-[48rem]:grid-cols-[192px_minmax(0,1fr)_110px_110px_210px] items-center gap-x-3 @min-[48rem]:gap-x-4 gap-y-3 mb-5 @min-[48rem]:mb-7">
                    {/* Mobile combined heading */}
                    <h2
                      className="@min-[48rem]:hidden text-[28px] font-semibold italic leading-tight"
                      style={{ fontFamily: "var(--font-source-serif-4), Georgia, serif" }}
                    >
                      {left}
                      {sep ? (
                        <span
                          className="mx-2 not-italic font-medium text-[24px]"
                          style={{ fontFamily: "var(--font-lexend-deca), sans-serif" }}
                        >
                          {sep}
                        </span>
                      ) : right ? (
                        " "
                      ) : null}
                      {right}
                    </h2>

                    {/* Desktop split heading col 1 */}
                    <div className="hidden @min-[48rem]:flex items-center justify-between pr-2">
                      <h2
                        className="text-[40px] @min-[64rem]:text-[44px] font-semibold italic leading-[1.1] whitespace-nowrap"
                        style={{ fontFamily: "var(--font-source-serif-4), Georgia, serif" }}
                      >
                        {left}
                      </h2>
                      {sep && (
                        <span
                          className="text-[36px] font-medium leading-none"
                          style={{ fontFamily: "var(--font-lexend-deca), sans-serif" }}
                        >
                          {sep}
                        </span>
                      )}
                    </div>

                    {/* Desktop split heading col 2 */}
                    <div className="hidden @min-[48rem]:block">
                      {right && (
                        <span
                          className="text-[40px] @min-[64rem]:text-[44px] font-semibold italic leading-[1.1] whitespace-nowrap"
                          style={{ fontFamily: "var(--font-source-serif-4), Georgia, serif" }}
                        >
                          {right}
                        </span>
                      )}
                    </div>

                    {/* Mobile size pills */}
                    <div className="@min-[48rem]:hidden flex items-center gap-2">
                      <span
                        className="inline-flex items-center justify-center rounded-full border-[1.5px] px-3 py-0.5 text-[13px] font-normal whitespace-nowrap"
                        style={{
                          borderColor: accentGold,
                          color: accentGold,
                          fontFamily: "var(--font-lexend-deca), sans-serif",
                        }}
                      >
                        {col1Label}
                      </span>
                      {catHasSizeL && (
                        <span
                          className="inline-flex items-center justify-center rounded-full border-[1.5px] px-3 py-0.5 text-[13px] font-normal whitespace-nowrap"
                          style={{
                            borderColor: accentGold,
                            color: accentGold,
                            fontFamily: "var(--font-lexend-deca), sans-serif",
                          }}
                        >
                          {col2Label}
                        </span>
                      )}
                    </div>

                    {/* Desktop size M pill */}
                    <div className="hidden @min-[48rem]:flex justify-center">
                      <span
                        className="inline-flex items-center justify-center h-[30px] min-w-[85px] rounded-full border-[1.5px] px-3 text-[18px] @min-[64rem]:text-[20px] font-normal leading-none whitespace-nowrap"
                        style={{
                          borderColor: accentGold,
                          color: accentGold,
                          fontFamily: "var(--font-lexend-deca), sans-serif",
                        }}
                      >
                        {col1Label}
                      </span>
                    </div>

                    {/* Desktop size L pill */}
                    <div className="hidden @min-[48rem]:flex justify-center">
                      {catHasSizeL && (
                        <span
                          className="inline-flex items-center justify-center h-[30px] min-w-[85px] rounded-full border-[1.5px] px-3 text-[18px] @min-[64rem]:text-[20px] font-normal leading-none whitespace-nowrap"
                          style={{
                            borderColor: accentGold,
                            color: accentGold,
                            fontFamily: "var(--font-lexend-deca), sans-serif",
                          }}
                        >
                          {col2Label}
                        </span>
                      )}
                    </div>

                    {/* Desktop right image column spacer */}
                    <div className="hidden @min-[48rem]:block" />
                  </div>

                  {/* Category Body: Rows + Right Cup Visual */}
                  <div className="grid grid-cols-1 @min-[48rem]:grid-cols-[192px_minmax(0,1fr)_110px_110px_210px] items-center gap-x-4">
                    {/* Items list spanning first 4 columns on desktop */}
                    <div className="@min-[48rem]:col-span-4 space-y-1.5 @min-[48rem]:space-y-1">
                      {catItems.map((it, idx) => {
                        const isBestSeller = Boolean(it.badge?.trim());
                        const safeBuy = isPublic && isSafeHref(it.buyUrl) ? it.buyUrl : undefined;
                        return (
                          <div
                            key={`${it.name}-${idx}`}
                            data-edit-item={String(items.indexOf(it))}
                            className="grid grid-cols-[20px_minmax(0,1fr)_64px_64px] @min-[48rem]:grid-cols-[192px_minmax(0,1fr)_110px_110px] items-center gap-x-2 @min-[48rem]:gap-x-4 min-h-[30px]"
                            style={{ fontFamily: "var(--font-lexend-deca), sans-serif" }}
                          >
                            {/* Best-seller thumbs-up icon */}
                            <div className="flex items-center justify-start @min-[48rem]:justify-center">
                              {isBestSeller && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src="/images/menu-editorial/best-seller-thumb.svg"
                                  alt="Món nổi bật"
                                  width={20}
                                  height={20}
                                  className="w-4 h-4 @min-[48rem]:w-6 @min-[48rem]:h-6 object-contain"
                                />
                              )}
                            </div>

                            {/* Item name */}
                            <div className="min-w-0">
                              {safeBuy ? (
                                <a
                                  href={safeBuy}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[15px] @min-[48rem]:text-[19px] @min-[64rem]:text-[20px] font-medium leading-[1.5] hover:underline"
                                >
                                  {it.name}
                                </a>
                              ) : (
                                <span className="text-[15px] @min-[48rem]:text-[19px] @min-[64rem]:text-[20px] font-medium leading-[1.5]">
                                  {it.name}
                                </span>
                              )}
                            </div>

                            {/* Price Size M */}
                            <div className="text-right @min-[48rem]:text-center text-[15px] @min-[48rem]:text-[19px] @min-[64rem]:text-[20px] font-medium leading-[1.5] tabular-nums">
                              {renderMenuPrice(it.price)}
                            </div>

                            {/* Price Size L */}
                            <div className="text-right @min-[48rem]:text-center text-[15px] @min-[48rem]:text-[19px] @min-[64rem]:text-[20px] font-medium leading-[1.5] tabular-nums">
                              {catHasSizeL ? renderMenuPrice(it.priceL) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Right Cup Illustration with Figma floor shadow */}
                    {showCategoryThumbnails && catImgSrc && (
                      <div className="mt-6 @min-[48rem]:mt-0 flex items-center justify-center">
                        <div className="relative w-[132px] @min-[48rem]:w-[152px] h-[160px] @min-[48rem]:h-[178px] flex items-end justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/images/menu-editorial/cup-shadow.png"
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-1 right-0 w-[115px] h-[44px] object-contain opacity-15 mix-blend-multiply"
                          />
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={catImgSrc}
                            alt={cat}
                            loading="lazy"
                            decoding="async"
                            className="relative z-10 max-h-[156px] @min-[48rem]:max-h-[174px] w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.08)]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <FloatingDeliveryOrderButton payload={p} isPublic={isPublic} />
      </section>
    );
  }

  if (p.layout === "menu-board") {
    const bgSrc = getOptimizedMediaUrl(p.backgroundImageUrl, 1200, 75);
    const col1Label = p.col1Label?.trim() || "Size M";
    const col2Label = p.col2Label?.trim() || "Size L";
    const catImages = p.categoryImages || {};
    const overlayOpacity =
      typeof p.overlayOpacity === "number" ? Math.min(85, Math.max(0, p.overlayOpacity)) : 14;
    const parallaxBg = p.parallaxBg !== false;
    const showCategoryThumbnails = p.showCategoryThumbnails !== false;
    const showCol2 = p.showCol2 !== false;
    const eyebrowColor = isSafeColor(p.eyebrowColor) ? p.eyebrowColor : "#111111";
    const titleColor = isSafeColor(p.titleColor) ? p.titleColor : "#000000";
    const subtitleColor = isSafeColor(p.subtitleColor) ? p.subtitleColor : "#FFFFFF";
    const boardBgColor = isSafeColor(p.boardBgColor) ? p.boardBgColor : "#FFFFFF";
    const boardTextColor = isSafeColor(p.boardTextColor) ? p.boardTextColor : "#333333";

    // Gom món theo đúng thứ tự danh mục (ưu tiên p.categories, sau đó các nhóm phát sinh)
    const orderedCats = [...categories];
    for (const it of items) {
      const c = (it.category || "").trim();
      if (c && !orderedCats.includes(c)) orderedCats.push(c);
    }
    if (orderedCats.length === 0) orderedCats.push("MENU");

    return (
      <section
        id={p.anchorId || undefined}
        className="relative w-full pt-[128px] pb-16 @min-[48rem]:pt-[148px] @min-[48rem]:pb-20 px-4 @min-[48rem]:px-6 scroll-mt-24 overflow-hidden"
        style={
          bgSrc
            ? {
                backgroundImage: `url(${bgSrc})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundAttachment: isPublic && parallaxBg ? "fixed" : "scroll",
              }
            : { backgroundColor: "#2a2018" }
        }
      >
        {overlayOpacity > 0 && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity / 100})` }}
          />
        )}

        <div className="relative z-10 max-w-[1140px] mx-auto">
          {/* Header trên ảnh nền */}
          <div data-edit-field="title" className="text-center mb-14 @min-[48rem]:mb-20 pt-4 @min-[48rem]:pt-10">
            {p.eyebrow?.trim() && (
              <p
                className="text-[48px] @min-[48rem]:text-[72px] font-normal uppercase tracking-[0.05em] leading-[1.05]"
                style={{
                  fontFamily: "var(--font-cormorant-garamond), Georgia, serif",
                  color: eyebrowColor,
                }}
              >
                {p.eyebrow}
              </p>
            )}
            {p.title?.trim() && (
              <h1
                className="text-[28px] @min-[48rem]:text-[42px] font-bold uppercase tracking-[0.18em] mt-1 leading-tight"
                style={{ fontFamily: "var(--font-josefin-sans), sans-serif", color: titleColor }}
              >
                {p.title}
              </h1>
            )}
            {p.subtitle?.trim() && (
              <p
                className="max-w-[680px] mx-auto mt-6 text-[14px] @min-[48rem]:text-[16px] leading-[1.7] font-normal"
                style={{
                  fontFamily: "var(--font-open-sans), sans-serif",
                  color: subtitleColor,
                  textShadow: "0 1px 4px rgba(0, 0, 0, 0.5)",
                }}
              >
                {p.subtitle}
              </p>
            )}
          </div>

          {/* Bảng Menu đặt nổi giữa ảnh */}
          <div
            className="px-6 py-8 @min-[48rem]:px-14 @min-[48rem]:py-12 shadow-[0_14px_45px_rgba(0,0,0,0.18)] space-y-12"
            style={{
              fontFamily: "var(--font-open-sans), sans-serif",
              backgroundColor: boardBgColor,
              color: boardTextColor,
            }}
          >
            {orderedCats.map((cat) => {
              const catItems =
                orderedCats.length === 1 && categories.length === 0
                  ? items
                  : items.filter((it) => (it.category || "").trim() === cat);
              if (catItems.length === 0) return null;
              const catThumb = showCategoryThumbnails
                ? getOptimizedMediaUrl(catImages[cat] || catItems[0]?.imageUrl, 384, 75)
                : "";

              return (
                <div key={cat}>
                  {/* Tiêu đề nhóm + cột Size M / Size L */}
                  <div className="flex items-center gap-5">
                    {catThumb && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={catThumb}
                        alt={cat}
                        data-edit-field="categoryImages"
                        className="w-14 h-14 @min-[48rem]:w-[72px] @min-[48rem]:h-[72px] rounded-full object-cover shrink-0 border border-zinc-200 bg-zinc-50"
                        loading="lazy"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="grid grid-cols-12 items-baseline gap-3 pb-3 border-b border-[#e0e0e0]">
                        <h2
                          className={`${
                            showCol2 ? "col-span-6" : "col-span-8"
                          } text-[15px] @min-[48rem]:text-[18px] font-bold uppercase tracking-[0.06em]`}
                          style={{
                            fontFamily: "var(--font-josefin-sans), sans-serif",
                            color: titleColor,
                          }}
                        >
                          {cat}
                        </h2>
                        <div
                          className={`${
                            showCol2 ? "col-span-3" : "col-span-4 text-right"
                          } text-left text-[14px] @min-[48rem]:text-[16px] font-medium opacity-90`}
                        >
                          {col1Label}
                        </div>
                        {showCol2 && (
                          <div className="col-span-3 text-left text-[14px] @min-[48rem]:text-[16px] font-medium opacity-90">
                            {col2Label}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Danh sách món */}
                  <div
                    data-edit-field="items"
                    className={`mt-4 space-y-3.5 ${
                      catThumb ? "@min-[36rem]:pl-[76px] @min-[48rem]:pl-[92px]" : ""
                    }`}
                  >
                    {catItems.map((item, idx) => (
                      <div
                        key={`${cat}-${idx}`}
                        className="grid grid-cols-12 items-baseline gap-3 text-[14px] @min-[48rem]:text-[15px] leading-[1.6]"
                      >
                        <div className={`${showCol2 ? "col-span-6" : "col-span-8"} font-normal`}>
                          {item.name}
                          {item.description?.trim() && (
                            <span className="block text-[12px] opacity-60">
                              {item.description}
                            </span>
                          )}
                        </div>
                        <div
                          className={`${
                            showCol2 ? "col-span-3 text-left" : "col-span-4 text-right"
                          } tabular-nums`}
                        >
                          {renderMenuPrice(item.price)}
                        </div>
                        {showCol2 && (
                          <div className="col-span-3 text-left tabular-nums">
                            {renderMenuPrice(item.priceL)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <FloatingDeliveryOrderButton payload={p} isPublic={isPublic} />
      </section>
    );
  }

  const visibleItems =
    selectedCat === "all"
      ? items
      : items.filter((it) => (it.category || "").trim() === selectedCat);

  return (
    <section
      id={p.anchorId || undefined}
      className="py-6 @min-[48rem]:py-10 space-y-6 scroll-mt-24"
    >
      <div className="flex flex-col @min-[48rem]:flex-row @min-[48rem]:items-end justify-between gap-4">
        {(p.title?.trim() || p.subtitle?.trim()) && (
          <div className="space-y-1.5 text-left">
            {p.title?.trim() && (
              <h2
                className="text-2xl @min-[48rem]:text-3xl font-bold tracking-tight"
                style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
              >
                {p.title}
              </h2>
            )}
            {p.subtitle?.trim() && (
              <p className="text-sm opacity-75 leading-relaxed">{p.subtitle}</p>
            )}
          </div>
        )}

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCat("all")}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
              style={
                selectedCat === "all"
                  ? {
                      backgroundColor: "var(--gp-surface)",
                      color: "var(--gp-surface-text)",
                      borderColor: "var(--gp-surface)",
                    }
                  : {
                      backgroundColor: "transparent",
                      color: "var(--gp-text)",
                      borderColor: "var(--gp-surface-border)",
                    }
              }
            >
              Tất cả
            </button>
            {categories.map((cat) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
                  style={
                    active
                      ? {
                          backgroundColor: "var(--gp-surface)",
                          color: "var(--gp-surface-text)",
                          borderColor: "var(--gp-surface)",
                        }
                      : {
                          backgroundColor: "transparent",
                          color: "var(--gp-text)",
                          borderColor: "var(--gp-surface-border)",
                        }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 @min-[36rem]:grid-cols-2 @min-[60rem]:grid-cols-3 gap-5">
        {visibleItems.map((item, idx) => {
          const imgSrc = getOptimizedMediaUrl(item.imageUrl, 640, 75);
          return (
            <div
              key={idx}
              className="rounded-2xl border overflow-hidden flex flex-col text-left transition-shadow hover:shadow-md"
              style={{
                backgroundColor: "#FFFFFF",
                borderColor: "var(--gp-surface-border)",
              }}
            >
              {imgSrc && (
                <div className="relative aspect-square bg-[#F8F7F4] overflow-hidden flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={item.name}
                    className={
                      /\.png(?:\?|$)/i.test(imgSrc)
                        ? "w-full h-full object-contain p-2"
                        : "w-full h-full object-cover"
                    }
                    loading="lazy"
                  />
                  {item.badge?.trim() && (
                    <span
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        backgroundColor: "#111111",
                        color: "#FFFFFF",
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="text-base font-bold leading-snug"
                      style={{
                        fontFamily: "var(--gp-font-heading)",
                        color: "var(--gp-heading-color)",
                      }}
                    >
                      {item.name}
                    </h3>
                    {item.price?.trim() && (
                      <span
                        className="text-sm font-bold shrink-0 tabular-nums"
                        style={{ color: "var(--gp-accent)" }}
                      >
                        {item.price}
                      </span>
                    )}
                  </div>
                  {item.description?.trim() && (
                    <p className="text-xs opacity-75 leading-relaxed">{item.description}</p>
                  )}
                </div>

                {item.buyUrl?.trim() && (
                  <a
                    href={isPublic && isSafeHref(item.buyUrl) ? item.buyUrl : undefined}
                    onClick={isPublic ? undefined : (e) => e.preventDefault()}
                    target={isPublic && /^https?:\/\//i.test(item.buyUrl) ? "_blank" : undefined}
                    rel={
                      isPublic && /^https?:\/\//i.test(item.buyUrl)
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="inline-flex items-center justify-center gap-1.5 w-full h-10 rounded-xl text-xs font-semibold border transition-colors hover:opacity-85"
                    style={{
                      borderColor: "var(--gp-surface-border)",
                      color: "var(--gp-heading-color)",
                    }}
                  >
                    <span>Đặt mua / Xem chi tiết</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <FloatingDeliveryOrderButton payload={p} isPublic={isPublic} />
    </section>
  );
}
