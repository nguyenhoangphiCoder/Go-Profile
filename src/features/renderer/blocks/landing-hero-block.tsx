import type { HeroSectionBlockPayload } from "@/features/pages/types";
import { isSafeColor } from "@/config/theme-tokens";
import { getOptimizedMediaUrl } from "../media";
import type { BlockRenderProps } from "../types";

function isSafeHref(url?: string | null): boolean {
  if (!url) return false;
  const u = url.trim();
  return u.startsWith("/") || u.startsWith("#") || /^https?:\/\//i.test(u) || /^tel:/i.test(u);
}

/**
 * Khối Banner mở đầu (Hero Section) dành riêng cho Landing Page.
 * Thiết kế theo phong cách Gờ Minimal Luxury: thoáng, chữ không chân Lexend Deca, nhấn vàng đồng.
 */
export function HeroSectionBlock({ block, ctx }: BlockRenderProps) {
  const p = block.payload as HeroSectionBlockPayload;
  const layout = p.layout || "split";
  const imgSrc = getOptimizedMediaUrl(p.imageUrl, 1200, 75);
  const videoSrc =
    p.videoUrl && /^https?:\/\//i.test(p.videoUrl.trim()) ? p.videoUrl.trim() : undefined;
  const overlayOpacity =
    typeof p.overlayOpacity === "number" ? Math.min(85, Math.max(0, p.overlayOpacity)) : 55;
  const heightClass =
    p.height === "compact"
      ? "py-10 @min-[48rem]:py-14"
      : p.height === "tall"
        ? "py-24 @min-[48rem]:py-36"
        : "py-16 @min-[48rem]:py-24";
  const title = p.title?.trim() || ctx.pageTitle || "GỜ CAFÉ";
  const subtitle = p.subtitle?.trim();
  const eyebrow = p.eyebrow?.trim();
  const isPublic = ctx.mode === "public";

  const focalClass =
    p.imageFocalPoint === "top"
      ? "object-top"
      : p.imageFocalPoint === "bottom"
        ? "object-bottom"
        : p.imageFocalPoint === "left"
          ? "object-left"
          : p.imageFocalPoint === "right"
            ? "object-right"
            : "object-center";

  const hasPrimary = Boolean(p.primaryCtaLabel?.trim());
  const hasSecondary = Boolean(p.secondaryCtaLabel?.trim());

  const customPrimaryBg = isSafeColor(p.primaryCtaBg) ? p.primaryCtaBg : undefined;
  const customPrimaryText = isSafeColor(p.primaryCtaText) ? p.primaryCtaText : undefined;

  const renderCtas = (align: "left" | "center" | "right", onDark = false) => {
    if (!hasPrimary && !hasSecondary) return null;
    const justifyCls =
      align === "center"
        ? "justify-center"
        : align === "right"
          ? "justify-end"
          : "justify-start";
    return (
      <div className={`flex flex-wrap items-center gap-3 pt-2 ${justifyCls}`}>
        {hasPrimary && (
          <a
            href={isPublic && isSafeHref(p.primaryCtaHref) ? p.primaryCtaHref : undefined}
            onClick={isPublic ? undefined : (e) => e.preventDefault()}
            className="inline-flex items-center justify-center px-6 h-12 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
            style={
              customPrimaryBg || customPrimaryText
                ? {
                    backgroundColor: customPrimaryBg || (onDark ? "#FFFFFF" : "var(--gp-surface)"),
                    color: customPrimaryText || (onDark ? "#111111" : "var(--gp-surface-text)"),
                  }
                : onDark
                  ? { backgroundColor: "#FFFFFF", color: "#111111" }
                  : { backgroundColor: "var(--gp-surface)", color: "var(--gp-surface-text)" }
            }
          >
            {p.primaryCtaLabel}
          </a>
        )}
        {hasSecondary && (
          <a
            href={isPublic && isSafeHref(p.secondaryCtaHref) ? p.secondaryCtaHref : undefined}
            onClick={isPublic ? undefined : (e) => e.preventDefault()}
            className={`inline-flex items-center justify-center px-6 h-12 rounded-xl text-sm font-semibold border transition-colors ${
              onDark ? "hover:bg-white/10" : "hover:opacity-80"
            }`}
            style={
              onDark
                ? { borderColor: "rgba(255, 255, 255, 0.5)", color: "#FFFFFF" }
                : { borderColor: "var(--gp-surface-border)", color: "var(--gp-text)" }
            }
          >
            {p.secondaryCtaLabel}
          </a>
        )}
      </div>
    );
  };

  if (layout === "full-bg") {
    const isFullBleed = Boolean(p.fullBleed);
    const hideText = Boolean(p.hideText);
    const fullBg = isSafeColor(p.bgColor) ? p.bgColor : "#111111";
    const fullText = isSafeColor(p.textColor) ? p.textColor : "#FFFFFF";
    const fullAlign = p.textAlign || "center";
    const fullAlignCls =
      fullAlign === "left"
        ? "text-left items-start"
        : fullAlign === "right"
          ? "text-right items-end"
          : "text-center items-center";
    const fullBleedHeightClass =
      p.height === "compact"
        ? isPublic
          ? "h-[52vh] min-h-[380px]"
          : "h-[300px]"
        : p.height === "tall"
          ? isPublic
            ? "h-screen min-h-[560px]"
            : "h-[440px]"
          : isPublic
            ? "h-[72vh] min-h-[460px]"
            : "h-[360px]";

    return (
      <section
        id={p.anchorId || undefined}
        className={`relative overflow-hidden ${
          isFullBleed
            ? `w-full flex items-center justify-center ${fullBleedHeightClass}`
            : `rounded-3xl px-6 @min-[48rem]:px-14 text-center ${heightClass}`
        }`}
        style={{
          backgroundColor: fullBg,
          color: fullText,
          ...(isFullBleed && p.height === "tall" && isPublic ? { height: "100vh" } : {}),
        }}
      >
        {videoSrc ? (
          <video
            src={videoSrc}
            poster={imgSrc || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className={`absolute inset-0 w-full h-full object-cover ${focalClass}`}
          />
        ) : imgSrc ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={imgSrc}
            alt={title}
            fetchPriority="high"
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover ${focalClass}`}
          />
        ) : null}
        {(videoSrc || imgSrc) && overlayOpacity > 0 && (
          <div
            className="absolute inset-0"
            style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity / 100})` }}
          />
        )}
        {!hideText && (
          <div
            className={`relative z-10 w-full max-w-4xl mx-auto px-6 flex flex-col space-y-5 ${fullAlignCls}`}
          >
            {eyebrow && (
              <p
                data-edit-field="eyebrow"
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--gp-accent)" }}
              >
                {eyebrow}
              </p>
            )}
            <h1
              data-edit-field="title"
              className="text-3xl @min-[48rem]:text-5xl font-bold leading-tight tracking-tight"
              style={{ fontFamily: "var(--gp-font-heading)", color: fullText }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                data-edit-field="subtitle"
                className={`text-sm @min-[48rem]:text-lg opacity-85 leading-relaxed max-w-2xl whitespace-pre-line ${
                  fullAlign === "center" ? "mx-auto" : ""
                }`}
              >
                {subtitle}
              </p>
            )}
            {renderCtas(fullAlign, true)}
          </div>
        )}
      </section>
    );
  }

  if (layout === "centered" || !imgSrc) {
    const centerAlign = p.textAlign || "center";
    const centerAlignCls =
      centerAlign === "left"
        ? "text-left"
        : centerAlign === "right"
          ? "text-right"
          : "text-center";
    return (
      <section
        id={p.anchorId || undefined}
        className={`py-10 @min-[48rem]:py-16 max-w-3xl mx-auto space-y-5 ${centerAlignCls}`}
      >
        {eyebrow && (
          <p
            className="text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: "var(--gp-accent)" }}
          >
            {eyebrow}
          </p>
        )}
        <h1
          className="text-3xl @min-[48rem]:text-5xl font-bold leading-tight tracking-tight"
          style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-base @min-[48rem]:text-lg opacity-80 leading-relaxed whitespace-pre-line">
            {subtitle}
          </p>
        )}
        {renderCtas(centerAlign)}
        {imgSrc && (
          <div className="pt-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imgSrc}
              alt={title}
              className={`w-full max-h-[480px] object-cover ${focalClass} rounded-3xl border`}
              style={{ borderColor: "var(--gp-surface-border)" }}
            />
          </div>
        )}
      </section>
    );
  }

  // Default: split (2 cột trên Desktop, xếp dọc trên Mobile)
  if (p.fullBleed) {
    const panelBg = isSafeColor(p.panelBgColor) ? p.panelBgColor : "#555859";
    const panelText = isSafeColor(p.panelTextColor) ? p.panelTextColor : "#FFFFFF";
    const imageRight = p.imagePosition === "right";
    const titleAlign = p.textAlign || "center";
    const titleAlignCls =
      titleAlign === "left"
        ? "text-left"
        : titleAlign === "right"
          ? "text-right"
          : "text-center";
    const minH =
      typeof p.minHeightPx === "number" && p.minHeightPx >= 360 && p.minHeightPx <= 1100
        ? p.minHeightPx
        : 830;
    const paragraphs = subtitle
      ? subtitle
          .split(/\n\s*\n/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const imgPane = (
      <div
        data-edit-field="image"
        className="relative min-h-[360px] @min-[52rem]:min-h-full bg-[#111111] overflow-hidden"
      >
        {imgSrc && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={imgSrc}
            alt={title}
            className={`w-full h-full object-cover ${focalClass} block`}
          />
        )}
      </div>
    );

    const textPane = (
      <div
        className="flex flex-col justify-center px-7 py-14 @min-[52rem]:px-[70px] @min-[68rem]:px-[85px] @min-[52rem]:pt-[116px] @min-[52rem]:pb-[85px]"
        style={{ backgroundColor: panelBg, color: panelText }}
      >
        <div className="w-full max-w-[740px] mx-auto">
          {eyebrow && (
            <p
              data-edit-field="eyebrow"
              className={`text-xs font-semibold uppercase tracking-[0.2em] ${titleAlignCls} mb-3`}
              style={{ color: "var(--gp-accent)" }}
            >
              {eyebrow}
            </p>
          )}
          <h1
            data-edit-field="title"
            className={`text-[24px] @min-[48rem]:text-[28px] font-bold uppercase tracking-[2px] leading-[1.5] ${titleAlignCls} mb-6`}
            style={{ fontFamily: "var(--gp-font-heading)", color: panelText }}
          >
            {title}
          </h1>
          {paragraphs.length > 0 && (
            <div
              data-edit-field="subtitle"
              className="space-y-[21px] text-[15px] @min-[48rem]:text-[16px] font-normal leading-[1.62] text-left"
              style={{ fontFamily: "var(--gp-font-body)", color: panelText }}
            >
              {paragraphs.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          )}
          {(hasPrimary || hasSecondary) && (
            <div className="pt-6">{renderCtas(titleAlign === "center" ? "left" : titleAlign, true)}</div>
          )}
        </div>
      </div>
    );

    return (
      <section
        id={p.anchorId || undefined}
        className="w-full grid grid-cols-1 @min-[52rem]:grid-cols-2"
        style={{ minHeight: isPublic ? `${minH}px` : "480px" }}
      >
        {imageRight ? (
          <>
            {textPane}
            {imgPane}
          </>
        ) : (
          <>
            {imgPane}
            {textPane}
          </>
        )}
      </section>
    );
  }

  const stdImageLeft = p.imagePosition === "left";
  const stdTextCol = (
    <div className="@min-[48rem]:col-span-6 space-y-5 text-left">
      {eyebrow && (
        <p
          className="text-xs font-semibold uppercase tracking-[0.2em]"
          style={{ color: "var(--gp-accent)" }}
        >
          {eyebrow}
        </p>
      )}
      <h1
        className="text-3xl @min-[48rem]:text-5xl font-bold leading-tight tracking-tight"
        style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
      >
        {title}
      </h1>
      {subtitle && (
        <p className="text-base @min-[48rem]:text-lg opacity-80 leading-relaxed whitespace-pre-line">
          {subtitle}
        </p>
      )}
      {renderCtas("left")}
    </div>
  );
  const stdImgCol = (
    <div className="@min-[48rem]:col-span-6 flex items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgSrc}
        alt={title}
        className={
          /\.png(?:\?|$)/i.test(imgSrc)
            ? "w-full max-w-[420px] max-h-[420px] object-contain mx-auto drop-shadow-md"
            : `w-full aspect-[4/3] object-cover ${focalClass} rounded-3xl border shadow-sm`
        }
        style={
          /\.png(?:\?|$)/i.test(imgSrc) ? undefined : { borderColor: "var(--gp-surface-border)" }
        }
      />
    </div>
  );

  return (
    <section
      id={p.anchorId || undefined}
      className="py-8 @min-[48rem]:py-14 grid grid-cols-1 @min-[48rem]:grid-cols-12 gap-8 @min-[48rem]:gap-12 items-center"
    >
      {stdImageLeft ? (
        <>
          {stdImgCol}
          {stdTextCol}
        </>
      ) : (
        <>
          {stdTextCol}
          {stdImgCol}
        </>
      )}
    </section>
  );
}
