"use client";

import { memo, useEffect, useMemo, useState, useRef } from "react";
import { PageRenderer } from "@/features/renderer/page-renderer";
import { LandingShell, type SitePreviewSection } from "@/features/renderer/landing-shell";
import type { PreviewFocusHint } from "@/features/renderer/types";
import { fromEditorBlocks } from "@/features/renderer/adapters";
import { resolveDisplayDomain } from "@/lib/site-origin";
import type { PublicSiteShell } from "@/features/public/types";
import type { PublicBranchItem } from "@/features/branches/types";
import type { EditorBlockItem, PageKind, PageThemeConfig } from "../../types";
import { GripVertical, RotateCcw } from "lucide-react";

interface LivePreviewProps {
  pageKind?: PageKind;
  siteShell?: PublicSiteShell | null;
  showSiteShell?: boolean;
  currentSlug?: string;
  branches?: PublicBranchItem[];
  themeConfig: PageThemeConfig;
  title: string;
  blocks: EditorBlockItem[];
  showFooterBadge?: boolean;
  footerBadgeText?: string;
  previewMode: "mobile" | "tablet" | "desktop";
  zoomScale?: number;
  selectedBlockId?: string | null;
  onSelectBlock?: (blockId: string, hint?: PreviewFocusHint) => void;
  onSelectSiteSection?: (section: SitePreviewSection) => void;
}

export const LivePreview = memo(function LivePreview({
  pageKind = "profile",
  siteShell,
  showSiteShell = true,
  currentSlug,
  branches,
  themeConfig,
  title,
  blocks,
  showFooterBadge,
  footerBadgeText,
  previewMode,
  zoomScale = 1,
  selectedBlockId,
  onSelectBlock,
  onSelectSiteSection,
}: LivePreviewProps) {
  const isLanding = pageKind === "landing";
  const defaultWidth =
    previewMode === "mobile" ? 375 : previewMode === "tablet" ? 768 : isLanding ? 1280 : 620;
  const [frameWidth, setFrameWidth] = useState<number>(defaultWidth);
  const [isDragging, setIsDragging] = useState<"left" | "right" | null>(null);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 960, h: 760 });
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef(0);
  const startWidthRef = useRef(frameWidth);
  const renderBlocks = useMemo(() => fromEditorBlocks(blocks), [blocks]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const maxFrameWidth = isLanding ? 1440 : 960;
  const isPhoneView = frameWidth <= 460;
  const horizontalMargin = 48;
  const topToolbarSpace = 96; // floating header + width preset bar
  const usableWidth = Math.max(320, stageSize.w - horizontalMargin);
  const usableHeight = Math.max(420, stageSize.h - topToolbarSpace - 16);
  const fitZoom = Math.min(1, usableWidth / frameWidth);
  const effectiveZoom = Number(Math.max(0.45, Math.min(zoomScale, fitZoom)).toFixed(3));
  const targetVisualHeight = isPhoneView ? Math.min(760, usableHeight) : usableHeight;
  const baseFrameHeight = Math.max(520, Math.round(targetVisualHeight / effectiveZoom));
  const scaledWidth = Math.round(frameWidth * effectiveZoom);
  const scaledHeight = Math.round(baseFrameHeight * effectiveZoom);

  const onPointerDownHandle = (e: React.PointerEvent, side: "left" | "right") => {
    e.preventDefault();
    setIsDragging(side);
    dragStartXRef.current = e.clientX;
    startWidthRef.current = frameWidth;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMoveHandle = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartXRef.current;
    const multiplier = isDragging === "right" ? 2 : -2;
    const nextWidth = Math.max(
      320,
      Math.min(maxFrameWidth, Math.round(startWidthRef.current + deltaX * multiplier))
    );
    setFrameWidth(nextWidth);
  };

  const onPointerUpHandle = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(null);
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  return (
    <div
      ref={stageRef}
      className="flex flex-col items-center justify-start h-full w-full p-0 lg:px-3 lg:pt-12 lg:pb-3 select-none relative overflow-hidden"
    >
      {/* DevTools Responsive Controls Toolbar (chỉ desktop: trên điện thoại bản xem trước đã đúng kích thước thật) */}
      <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-300/90 text-xs shadow-xs z-30 mb-2.5 shrink-0">
        <div className="flex items-center gap-1 font-mono text-[11px] font-bold text-foreground bg-muted/80 px-2 py-0.5 rounded-md">
          <span>{frameWidth}</span>
          <span className="text-[10px] text-muted-foreground font-normal">px</span>
        </div>

        <div className="h-3 w-px bg-border/80 mx-1" />

        {/* Quick Presets */}
        {(isLanding ? [375, 768, 1024, 1280] : [360, 375, 430, 620, 768]).map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setFrameWidth(w)}
            className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
              frameWidth === w
                ? "bg-primary text-primary-foreground font-bold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
            title={`${w}px`}
          >
            {w}
          </button>
        ))}

        <div className="h-3 w-px bg-border/80 mx-1" />

        <button
          type="button"
          onClick={() => setFrameWidth(defaultWidth)}
          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          title={`Đặt lại kích thước mặc định (${defaultWidth}px)`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Device frame container with auto-fit scaling and DevTools Drag Handles */}
      <div className="relative flex items-center justify-center group w-full flex-1 min-h-0 lg:flex-none lg:w-auto lg:h-auto">
        <div
          className="relative w-full h-full lg:w-[var(--scaled-w)] lg:h-[var(--scaled-h)]"
          style={{
            ["--scaled-w" as string]: `${scaledWidth}px`,
            ["--scaled-h" as string]: `${scaledHeight}px`,
          }}
        >
          {/* Left Drag Handle */}
          <div
            onPointerDown={(e) => onPointerDownHandle(e, "left")}
            onPointerMove={onPointerMoveHandle}
            onPointerUp={onPointerUpHandle}
            onDoubleClick={() => setFrameWidth(defaultWidth)}
            className={`absolute -left-5 top-1/2 -translate-y-1/2 z-40 hidden lg:flex items-center justify-center w-3.5 h-14 rounded-full border border-slate-300 bg-white hover:border-blue-600 hover:bg-blue-600 hover:text-white text-slate-400 shadow-sm cursor-ew-resize transition-all duration-150 touch-none select-none ${
              isDragging === "left"
                ? "border-blue-600 bg-blue-600 text-white scale-110 ring-2 ring-blue-500/30"
                : "opacity-75 group-hover:opacity-100"
            }`}
            title="Kéo sang ngang để thu nhỏ / phóng to (nhấp đúp để đặt lại)"
          >
            <GripVertical className="w-3 h-3" />
          </div>

          {/* Scaled inner box */}
          <div
            className="w-full h-full lg:origin-top-left lg:transition-transform lg:duration-150 lg:ease-out lg:w-[var(--frame-w)] lg:h-[var(--frame-h)] lg:[transform:var(--preview-zoom)]"
            style={{
              ["--frame-w" as string]: `${frameWidth}px`,
              ["--frame-h" as string]: `${baseFrameHeight}px`,
              ["--preview-zoom" as string]: `scale(${effectiveZoom})`,
            }}
          >
            {/* Device frame */}
            <div
              className={`transition-all duration-75 overflow-hidden relative w-full h-full flex flex-col rounded-2xl border border-slate-300/90 bg-white shadow-sm ${
                isPhoneView
                  ? "lg:rounded-[44px] lg:border-[8px] lg:border-slate-800 lg:bg-slate-800 lg:shadow-[0_24px_60px_-12px_rgba(15,23,42,0.28)] lg:ring-1 lg:ring-slate-950/10"
                  : "lg:rounded-2xl lg:border lg:border-slate-300/90 lg:bg-white lg:shadow-[0_20px_50px_-12px_rgba(15,23,42,0.16)]"
              }`}
              suppressHydrationWarning
            >
              {/* While dragging, show floating width badge */}
              {isDragging && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-lg animate-in fade-in zoom-in-95 pointer-events-none tabular-nums">
                  {frameWidth} px
                </div>
              )}

              {/* Desktop/Tablet Browser Bar (Crisp Light Studio Chrome) */}
              {!isPhoneView && (
                <div className="hidden lg:flex items-center gap-3 px-3.5 py-2 bg-slate-50 border-b border-slate-200/90 shrink-0">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400/90" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
                  </div>
                  <div className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-200/90 rounded-lg px-3 py-1 text-[11px] text-slate-600 font-medium shadow-2xs min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="truncate">
                      https://{resolveDisplayDomain()}/
                      {currentSlug || title.toLowerCase().replace(/[^a-z0-9]/g, "") || "profile"}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-700 text-[10px] font-semibold tabular-nums shrink-0">
                    {frameWidth}px
                  </span>
                </div>
              )}

              {/* Device screen: dùng chung bộ render với trang công khai để xem trước đúng như thật */}
              <div
                data-preview-root=""
                className={`flex-1 w-full overflow-y-auto overscroll-contain bg-white ${
                  isPhoneView ? "lg:rounded-[36px]" : ""
                } relative select-none scrollbar-thin scrollbar-thumb-slate-400/20`}
                suppressHydrationWarning
              >
                {(() => {
                  const useShell = isLanding && showSiteShell && Boolean(siteShell);
                  const rendered = (
                    <PageRenderer
                      mode="preview"
                      pageKind={pageKind}
                      currentSlug={currentSlug}
                      branches={branches}
                      title={title}
                      theme={themeConfig}
                      blocks={renderBlocks}
                      showFooterBadge={useShell ? false : showFooterBadge}
                      footerBadgeText={footerBadgeText}
                      selectedBlockId={selectedBlockId}
                      onSelectBlock={onSelectBlock}
                    />
                  );
                  return useShell && siteShell ? (
                    <LandingShell
                      mode="preview"
                      siteShell={siteShell}
                      currentSlug={currentSlug}
                      onSelectSection={onSelectSiteSection}
                    >
                      {rendered}
                    </LandingShell>
                  ) : (
                    rendered
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Right Drag Handle */}
          <div
            onPointerDown={(e) => onPointerDownHandle(e, "right")}
            onPointerMove={onPointerMoveHandle}
            onPointerUp={onPointerUpHandle}
            onDoubleClick={() => setFrameWidth(defaultWidth)}
            className={`absolute -right-5 top-1/2 -translate-y-1/2 z-40 hidden lg:flex items-center justify-center w-3.5 h-14 rounded-full border border-slate-300 bg-white hover:border-blue-600 hover:bg-blue-600 hover:text-white text-slate-400 shadow-sm cursor-ew-resize transition-all duration-150 touch-none select-none ${
              isDragging === "right"
                ? "border-blue-600 bg-blue-600 text-white scale-110 ring-2 ring-blue-500/30"
                : "opacity-75 group-hover:opacity-100"
            }`}
            title="Kéo sang ngang để thu nhỏ / phóng to (nhấp đúp để đặt lại)"
          >
            <GripVertical className="w-3 h-3" />
          </div>
        </div>
      </div>
    </div>
  );
});
