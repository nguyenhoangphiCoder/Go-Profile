"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Select } from "@/components/ui/select";
import { MediaPickerField } from "@/components/admin/media-picker-field";
import type { EditorialBannerSlide, ProductGridBlockPayload, ProductGridItem } from "../../types";
import type { PreviewFocusTarget } from "@/features/renderer/types";
import { resolveMediaUrl } from "@/features/renderer/media";

const MediaPickerModal = dynamic(
  () => import("@/components/admin/media-picker-modal").then((m) => m.MediaPickerModal),
  { ssr: false }
);

export interface ProductGridEditorProps {
  payload: Record<string, unknown>;
  updatePayload: (patch: Record<string, unknown>) => void;
  availableMedia: {
    id: string;
    originalFilename: string | null;
    publicUrl: string | null;
  }[];
  onMediaAdded?: (newMedia: {
    id: string;
    originalFilename: string | null;
    publicUrl: string | null;
  }) => void;
  focusTarget?: PreviewFocusTarget | null;
}

function normalizeVi(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function ProductGridEditor({
  payload,
  updatePayload,
  availableMedia,
  onMediaAdded,
  focusTarget,
}: ProductGridEditorProps) {
  const p = payload as ProductGridBlockPayload;
  const items = useMemo(() => p.items || [], [p.items]);
  const categories = useMemo(() => p.categories || [], [p.categories]);
  const isEditorial = p.layout === "editorial";
  const isMenuBoard = p.layout === "menu-board" || isEditorial;
  const showPriceL = isMenuBoard && p.showCol2 !== false;
  const editorialSlides = useMemo<EditorialBannerSlide[]>(
    () => (Array.isArray(p.editorialSlides) ? p.editorialSlides : []),
    [p.editorialSlides]
  );

  const updateEditorialSlide = (idx: number, patch: Partial<EditorialBannerSlide>) => {
    const next = editorialSlides.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    updatePayload({ editorialSlides: next });
  };

  const addEditorialSlide = () => {
    if (editorialSlides.length >= 10) return;
    const next: EditorialBannerSlide[] = [
      ...editorialSlides,
      {
        imageUrl: "",
        layout: "split",
        heading: "Gờ càfê",
        body: "",
        footnote: "",
      },
    ];
    updatePayload({ editorialSlides: next });
  };

  const removeEditorialSlide = (idx: number) => {
    updatePayload({ editorialSlides: editorialSlides.filter((_, i) => i !== idx) });
  };

  const moveEditorialSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= editorialSlides.length) return;
    const next = [...editorialSlides];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    updatePayload({ editorialSlides: next });
  };

  const [tab, setTab] = useState<"items" | "settings">("items");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rowMode, setRowMode] = useState<"1-row" | "2-row">("1-row");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCat, setFilterCat] = useState<string>("all");
  const [mediaTargetIdx, setMediaTargetIdx] = useState<number | null>(null);
  const [lastFocusToken, setLastFocusToken] = useState(0);

  if (focusTarget?.token && focusTarget.token !== lastFocusToken) {
    setLastFocusToken(focusTarget.token);
    if (
      focusTarget.field === "title" ||
      focusTarget.field === "categoryImages" ||
      focusTarget.section === "editorial-banner"
    ) {
      setTab("settings");
    } else if (focusTarget.field === "items") {
      setTab("items");
    }
  }

  // Esc đóng Fullscreen (chỉ khi không mở Popup Media)
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mediaTargetIdx === null) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen, mediaTargetIdx]);

  const orderedCats = useMemo(() => {
    const list = [...categories];
    for (const it of items) {
      const c = (it.category || "").trim();
      if (c && !list.includes(c)) list.push(c);
    }
    return list;
  }, [categories, items]);

  const filteredEntries = useMemo(() => {
    const q = normalizeVi(searchQuery);
    return items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (filterCat !== "all" && (item.category || "").trim() !== filterCat) return false;
        if (!q) return true;
        return normalizeVi(
          `${item.name} ${item.category || ""} ${item.badge || ""} ${item.description || ""} ${item.price || ""}`
        ).includes(q);
      });
  }, [items, searchQuery, filterCat]);

  const updateItem = (idx: number, patch: Partial<ProductGridItem>) => {
    updatePayload({
      items: items.map((x, i) => (i === idx ? { ...x, ...patch } : x)),
    });
  };

  const handleAddItem = () => {
    const defaultCat = filterCat !== "all" ? filterCat : orderedCats[0] || "";
    updatePayload({
      items: [
        ...items,
        {
          name: "Món mới",
          category: defaultCat,
          price: "",
          priceL: "",
          badge: "",
          description: "",
          buyUrl: "",
        },
      ],
    });
  };

  const handleDuplicateItem = (idx: number) => {
    const src = items[idx];
    if (!src) return;
    const copy: ProductGridItem = { ...src, name: `${src.name} (bản sao)` };
    const next = [...items];
    next.splice(idx + 1, 0, copy);
    updatePayload({ items: next });
  };

  const handleMoveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    updatePayload({ items: next });
  };

  const handleRemoveItem = (idx: number) => {
    updatePayload({ items: items.filter((_, i) => i !== idx) });
  };

  const compactInput =
    "h-8 px-2 text-xs rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 min-w-0";

  const renderThumbButton = (item: ProductGridItem, idx: number, sizeCls = "w-8 h-8") => {
    const thumbSrc = resolveMediaUrl(item.imageUrl);
    return (
      <div className="relative shrink-0 group/thumb">
        <button
          type="button"
          onClick={() => setMediaTargetIdx(idx)}
          title={thumbSrc ? "Bấm để đổi ảnh sản phẩm" : "Bấm để chọn ảnh từ Thư viện Media"}
          className={`${sizeCls} rounded-lg border border-input bg-muted/40 hover:border-primary overflow-hidden flex items-center justify-center cursor-pointer transition-colors`}
        >
          {thumbSrc ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={thumbSrc} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-3.5 h-3.5 text-muted-foreground" />
          )}
        </button>
        {thumbSrc && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              updateItem(idx, { mediaId: undefined, imageUrl: undefined });
            }}
            title="Xóa ảnh"
            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 text-white hidden group-hover/thumb:flex items-center justify-center shadow cursor-pointer"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        )}
      </div>
    );
  };

  const renderCategorySelect = (item: ProductGridItem, idx: number, className: string) => {
    const currentCat = (item.category || "").trim();
    const catOptions =
      currentCat && !orderedCats.includes(currentCat) ? [currentCat, ...orderedCats] : orderedCats;
    if (catOptions.length === 0) {
      return (
        <input
          type="text"
          value={item.category || ""}
          onChange={(e) => updateItem(idx, { category: e.target.value })}
          placeholder="Nhóm"
          className={`${compactInput} ${className}`}
        />
      );
    }
    return (
      <select
        value={item.category || ""}
        onChange={(e) => updateItem(idx, { category: e.target.value })}
        aria-label="Nhóm món"
        className={`${compactInput} cursor-pointer ${className}`}
      >
        <option value="">-- Nhóm --</option>
        {catOptions.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    );
  };

  const renderItemRows = (fullscreen: boolean) => {
    const useSingleRow = fullscreen && rowMode === "1-row";

    if (filteredEntries.length === 0) {
      return (
        <div className="p-8 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground">
          {items.length === 0
            ? 'Chưa có món nào. Bấm "+ Thêm món" để bắt đầu.'
            : "Không tìm thấy món phù hợp với bộ lọc hiện tại."}
        </div>
      );
    }

    if (useSingleRow) {
      return (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <div className="min-w-[1060px] divide-y divide-border/70">
            {/* Sticky table header */}
            <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 text-[11px] font-bold text-muted-foreground uppercase tracking-wide sticky top-0 z-10">
              <div className="w-12 text-center shrink-0">STT</div>
              <div className="w-9 text-center shrink-0">Ảnh</div>
              <div className="flex-[1.5] min-w-[150px]">Tên món</div>
              <div className="w-[88px] shrink-0">
                {isMenuBoard ? p.col1Label || "Giá M" : "Giá"}
              </div>
              {showPriceL && <div className="w-[88px] shrink-0">{p.col2Label || "Giá L"}</div>}
              <div className="w-[150px] shrink-0">Nhóm</div>
              <div className="w-[96px] shrink-0">Nhãn</div>
              <div className="flex-[1.2] min-w-[140px]">Mô tả</div>
              <div className="w-[145px] shrink-0">Link đặt mua</div>
              <div className="w-14 text-right shrink-0">Thao tác</div>
            </div>

            {filteredEntries.map(({ item, idx }) => (
              <div
                key={idx}
                className="flex items-center gap-2 px-3 py-1.5 hover:bg-muted/25 transition-colors"
              >
                <div className="w-12 shrink-0 flex items-center justify-center gap-0.5 text-[11px] font-mono text-muted-foreground">
                  <span className="w-5 text-center">{idx + 1}</span>
                  <div className="flex flex-col">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveItem(idx, -1)}
                      className="p-0.5 hover:text-foreground disabled:opacity-20 cursor-pointer"
                      title="Lên"
                    >
                      <ArrowUp className="w-2.5 h-2.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => handleMoveItem(idx, 1)}
                      className="p-0.5 hover:text-foreground disabled:opacity-20 cursor-pointer"
                      title="Xuống"
                    >
                      <ArrowDown className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>

                {renderThumbButton(item, idx, "w-9 h-9")}

                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                  placeholder="Tên món..."
                  className={`${compactInput} flex-[1.5] min-w-[150px] font-semibold`}
                />

                <input
                  type="text"
                  value={item.price || ""}
                  onChange={(e) => updateItem(idx, { price: e.target.value })}
                  placeholder="26.000đ"
                  className={`${compactInput} w-[88px] shrink-0 tabular-nums`}
                />

                {showPriceL && (
                  <input
                    type="text"
                    value={item.priceL || ""}
                    onChange={(e) => updateItem(idx, { priceL: e.target.value })}
                    placeholder="32.000đ"
                    className={`${compactInput} w-[88px] shrink-0 tabular-nums`}
                  />
                )}

                {renderCategorySelect(item, idx, "w-[150px] shrink-0")}

                <input
                  type="text"
                  value={item.badge || ""}
                  onChange={(e) => updateItem(idx, { badge: e.target.value })}
                  placeholder="Bán chạy"
                  className={`${compactInput} w-[96px] shrink-0`}
                />

                <input
                  type="text"
                  value={item.description || ""}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="Mô tả ngắn..."
                  className={`${compactInput} flex-[1.2] min-w-[140px]`}
                />

                <input
                  type="text"
                  value={item.buyUrl || ""}
                  onChange={(e) => updateItem(idx, { buyUrl: e.target.value })}
                  placeholder="https://..."
                  className={`${compactInput} w-[145px] shrink-0 font-mono text-[11px]`}
                />

                <div className="w-14 shrink-0 flex items-center justify-end gap-0.5">
                  <button
                    type="button"
                    onClick={() => handleDuplicateItem(idx)}
                    title="Nhân bản món"
                    className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    title="Xóa món"
                    className="p-1.5 rounded-md text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Chế độ 2 dòng gọn (Sidebar hoặc Fullscreen chế độ 2 dòng):
    // Dòng 1: [↑↓] Tên món — Giá M — Giá L — Nhóm — Nhãn — [Copy/Xóa]
    // Dòng 2: Mô tả — Link đặt mua — [Ảnh thu gọn mở Popup Media]
    return (
      <div className="space-y-2">
        {filteredEntries.map(({ item, idx }) => (
          <div
            key={idx}
            className="p-2.5 rounded-xl border border-border/80 bg-card hover:border-border space-y-1.5"
          >
            {/* Dòng 1: Tên món - Giá - Nhóm - Nhãn */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveItem(idx, -1)}
                  className="p-1 rounded hover:bg-muted text-muted-foreground disabled:opacity-20 cursor-pointer"
                  title="Lên"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => handleMoveItem(idx, 1)}
                  className="p-1 rounded hover:bg-muted text-muted-foreground disabled:opacity-20 cursor-pointer"
                  title="Xuống"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>

              <input
                type="text"
                value={item.name}
                onChange={(e) => updateItem(idx, { name: e.target.value })}
                placeholder="Tên món"
                className={`${compactInput} flex-[1.6] min-w-[110px] font-semibold`}
              />

              <input
                type="text"
                value={item.price || ""}
                onChange={(e) => updateItem(idx, { price: e.target.value })}
                placeholder={isMenuBoard ? p.col1Label || "Giá M" : "Giá"}
                className={`${compactInput} w-[78px] shrink-0 tabular-nums`}
              />

              {showPriceL && (
                <input
                  type="text"
                  value={item.priceL || ""}
                  onChange={(e) => updateItem(idx, { priceL: e.target.value })}
                  placeholder={p.col2Label || "Giá L"}
                  className={`${compactInput} w-[78px] shrink-0 tabular-nums`}
                />
              )}

              {renderCategorySelect(item, idx, "flex-1 min-w-[96px] max-w-[150px]")}

              <input
                type="text"
                value={item.badge || ""}
                onChange={(e) => updateItem(idx, { badge: e.target.value })}
                placeholder="Nhãn"
                className={`${compactInput} w-[82px] shrink-0`}
              />

              <div className="flex items-center gap-0.5 shrink-0 ml-auto">
                <button
                  type="button"
                  onClick={() => handleDuplicateItem(idx)}
                  title="Nhân bản món"
                  className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveItem(idx)}
                  title="Xóa món"
                  className="p-1 rounded text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Dòng 2: Mô tả - Link đặt mua - Ảnh sản phẩm (bấm mở Popup Media) */}
            <div className="flex items-center gap-1.5 pl-1">
              <input
                type="text"
                value={item.description || ""}
                onChange={(e) => updateItem(idx, { description: e.target.value })}
                placeholder="Mô tả ngắn..."
                className={`${compactInput} flex-[1.3]`}
              />
              <input
                type="text"
                value={item.buyUrl || ""}
                onChange={(e) => updateItem(idx, { buyUrl: e.target.value })}
                placeholder="Link đặt mua (tùy chọn)"
                className={`${compactInput} flex-1 font-mono text-[11px]`}
              />
              {renderThumbButton(item, idx, "w-8 h-8")}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderFilterToolbar = (fullscreen: boolean) => (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên món, giá, mô tả..."
            className="w-full h-8 pl-8 pr-7 text-xs rounded-lg border border-input bg-background"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {fullscreen && (
          <div className="inline-flex items-center p-0.5 rounded-lg border border-border bg-muted/40">
            <button
              type="button"
              onClick={() => setRowMode("1-row")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                rowMode === "1-row"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              1 dòng (Bảng)
            </button>
            <button
              type="button"
              onClick={() => setRowMode("2-row")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                rowMode === "2-row"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              2 dòng (Gọn)
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleAddItem}
          className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm món</span>
        </button>

        {!fullscreen ? (
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            title="Mở rộng bảng quản lý Menu toàn màn hình"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Mở rộng</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground cursor-pointer shrink-0"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Thu gọn</span>
          </button>
        )}
      </div>

      {orderedCats.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
              filterCat === "all"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            Tất cả ({items.length})
          </button>
          {orderedCats.map((cat) => {
            const count = items.filter((it) => (it.category || "").trim() === cat).length;
            const active = filterCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const catImages = p.categoryImages || {};
  const mediaItem = mediaTargetIdx !== null ? items[mediaTargetIdx] : null;

  return (
    <div className="space-y-3.5">
      {/* 2 Top Sub-tabs */}
      <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl bg-muted/40 border border-border/70">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab("items")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              tab === "items"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            1. Danh sách món ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              tab === "settings"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            2. Giao diện & Ảnh nhóm
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          title="Mở bảng Menu toàn màn hình"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-primary hover:bg-primary/10 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Full màn hình</span>
        </button>
      </div>

      {/* TAB 1: DANH SÁCH MÓN (2 dòng gọn + nút Full màn hình) */}
      {tab === "items" && (
        <div data-editor-field="items" className="space-y-3">
          {renderFilterToolbar(false)}
          {renderItemRows(false)}
        </div>
      )}

      {/* TAB 2: GIAO DIỆN, MÀU SẮC & ẢNH NHÓM */}
      {tab === "settings" && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Kiểu hiển thị
              </label>
              <Select
                size="sm"
                value={p.layout || "grid"}
                onChange={(v) =>
                  updatePayload({ layout: v as "grid" | "menu-board" | "editorial" })
                }
                options={[
                  { value: "grid", label: "Lưới thẻ sản phẩm" },
                  { value: "menu-board", label: "Bảng Menu nền ảnh (mẫu cũ)" },
                  { value: "editorial", label: "Menu Tạp chí Size M / L (mẫu mới)" },
                ]}
                className="w-full"
              />
            </div>
            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Nhãn thương hiệu trên tiêu đề
              </label>
              <input
                type="text"
                value={p.eyebrow || ""}
                onChange={(e) => updatePayload({ eyebrow: e.target.value })}
                placeholder="VD: GỜ CAFE"
                className="w-full px-3 py-1.5 rounded-lg border border-input bg-background"
              />
            </div>
          </div>

          <div data-editor-field="title">
            <label className="block font-semibold text-muted-foreground mb-1">
              Tiêu đề khu vực
            </label>
            <input
              type="text"
              value={p.title || ""}
              onChange={(e) => updatePayload({ title: e.target.value })}
              placeholder="VD: MENU hoặc Danh mục Cà phê & Thức uống"
              className="w-full px-3 py-1.5 rounded-lg border border-input bg-background"
            />
          </div>

          <div>
            <label className="block font-semibold text-muted-foreground mb-1">
              Đoạn giới thiệu ngắn
            </label>
            <textarea
              rows={2}
              value={p.subtitle || ""}
              onChange={(e) => updatePayload({ subtitle: e.target.value })}
              placeholder="VD: Từng ly cà phê được làm ra bởi niềm đam mê..."
              className="w-full px-3 py-1.5 rounded-lg border border-input bg-background"
            />
          </div>

          <div>
            <label className="block font-semibold text-muted-foreground mb-1">
              Danh sách nhóm món (phân cách bằng dấu phẩy)
            </label>
            <input
              type="text"
              value={categories.join(", ")}
              onChange={(e) =>
                updatePayload({
                  categories: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 12),
                })
              }
              placeholder="CÀ PHÊ TRUYỀN THỐNG, CÀ PHÊ PHA MÁY, TRÀ..."
              className="w-full px-3 py-1.5 rounded-lg border border-input bg-background"
            />
          </div>

          {isMenuBoard && (
            <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 space-y-3.5">
              {!isEditorial && (
                <MediaPickerField
                  label="Ảnh nền tràn viền phía sau bảng Menu"
                  mediaUrl={p.backgroundImageUrl}
                  availableMedia={availableMedia}
                  onMediaAdded={onMediaAdded}
                  onChange={(_mId, mUrl) => updatePayload({ backgroundImageUrl: mUrl || "" })}
                />
              )}

              {isEditorial && (
                <div
                  data-editor-section="editorial-banner"
                  className="p-3 rounded-xl border border-border bg-background space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        Banner đầu trang (nhiều slide)
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Thêm, xóa, đổi ảnh &amp; nội dung từng slide hiển thị phía trên thực đơn.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addEditorialSlide}
                      disabled={editorialSlides.length >= 10}
                      className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground hover:bg-blue-700 transition-colors disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm slide</span>
                    </button>
                  </div>

                  {/* Tự động chạy & Tốc độ */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                    <label className="inline-flex items-center gap-2 text-xs text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={p.editorialAutoplay !== false}
                        onChange={(e) => updatePayload({ editorialAutoplay: e.target.checked })}
                        className="rounded border-input accent-primary"
                      />
                      <span>Tự động chuyển slide</span>
                    </label>
                    {p.editorialAutoplay !== false && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-muted-foreground">Tốc độ:</span>
                        <select
                          value={String(p.editorialIntervalMs || 6500)}
                          onChange={(e) =>
                            updatePayload({ editorialIntervalMs: Number(e.target.value) })
                          }
                          className="h-7 px-2 rounded-md border border-input bg-background text-[11px]"
                        >
                          <option value="4000">4 giây</option>
                          <option value="6500">6.5 giây (Mặc định)</option>
                          <option value="10000">10 giây</option>
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Danh sách từng slide */}
                  {editorialSlides.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border p-3 text-center text-[11px] text-muted-foreground">
                      Chưa có slide tùy chỉnh (đang dùng 3 slide mặc định). Bấm{" "}
                      <strong>+ Thêm slide</strong> để tự cấu hình từng slide.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {editorialSlides.map((slide, sIdx) => {
                        const slideLayout = slide.layout || "split";
                        return (
                          <div
                            key={sIdx}
                            className="p-3 rounded-lg border border-border/80 bg-muted/20 space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-foreground">
                                Slide #{sIdx + 1}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => moveEditorialSlide(sIdx, -1)}
                                  disabled={sIdx === 0}
                                  title="Di chuyển lên"
                                  className="p-1 rounded border border-border bg-background text-muted-foreground hover:text-foreground disabled:opacity-35 cursor-pointer"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveEditorialSlide(sIdx, 1)}
                                  disabled={sIdx === editorialSlides.length - 1}
                                  title="Di chuyển xuống"
                                  className="p-1 rounded border border-border bg-background text-muted-foreground hover:text-foreground disabled:opacity-35 cursor-pointer"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeEditorialSlide(sIdx)}
                                  title="Xóa slide"
                                  className="p-1 rounded border border-border bg-background text-muted-foreground hover:text-destructive cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <MediaPickerField
                              label={`Ảnh nền Slide #${sIdx + 1}`}
                              mediaId={slide.mediaId}
                              mediaUrl={slide.imageUrl}
                              availableMedia={availableMedia}
                              onMediaAdded={onMediaAdded}
                              onChange={(mId, mUrl) =>
                                updateEditorialSlide(sIdx, {
                                  mediaId: mId || undefined,
                                  imageUrl: mUrl || "",
                                })
                              }
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                                  Bố cục chữ trên ảnh
                                </label>
                                <select
                                  value={slideLayout}
                                  onChange={(e) =>
                                    updateEditorialSlide(sIdx, {
                                      layout: e.target.value as "split" | "centered" | "line",
                                    })
                                  }
                                  className="w-full h-8 px-2 text-xs rounded-lg border border-input bg-background"
                                >
                                  <option value="split">Trái – Phải (như Slide 1)</option>
                                  <option value="centered">Căn giữa (như Slide 2)</option>
                                  <option value="line">Gạch ngang 2 bên (như Slide 3)</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                                  {slideLayout === "line" ? "Tiêu đề bên trái" : "Tiêu đề lớn"}
                                </label>
                                <input
                                  type="text"
                                  value={slide.heading || ""}
                                  onChange={(e) =>
                                    updateEditorialSlide(sIdx, { heading: e.target.value })
                                  }
                                  placeholder={slideLayout === "line" ? "VD: Gờ" : "VD: Gờ càfê"}
                                  className="w-full h-8 px-2.5 text-xs rounded-lg border border-input bg-background"
                                />
                              </div>
                            </div>

                            {slideLayout === "line" && (
                              <div>
                                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                                  Tiêu đề bên phải đường kẻ
                                </label>
                                <input
                                  type="text"
                                  value={slide.headingRight || ""}
                                  onChange={(e) =>
                                    updateEditorialSlide(sIdx, { headingRight: e.target.value })
                                  }
                                  placeholder="VD: giữ trọn vị cà phê"
                                  className="w-full h-8 px-2.5 text-xs rounded-lg border border-input bg-background"
                                />
                              </div>
                            )}

                            <div>
                              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                                Đoạn chữ giới thiệu
                              </label>
                              <textarea
                                rows={2}
                                value={slide.body || ""}
                                onChange={(e) =>
                                  updateEditorialSlide(sIdx, { body: e.target.value })
                                }
                                placeholder="Nội dung hiển thị trên ảnh banner..."
                                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                              />
                            </div>

                            {slideLayout === "split" && (
                              <div>
                                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                                  Dòng nhấn phía dưới (tuỳ chọn)
                                </label>
                                <input
                                  type="text"
                                  value={slide.footnote || ""}
                                  onChange={(e) =>
                                    updateEditorialSlide(sIdx, { footnote: e.target.value })
                                  }
                                  placeholder="VD: Bạn đã cà phê sáng chưa?"
                                  className="w-full h-8 px-2.5 text-xs rounded-lg border border-input bg-background"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Tên cột giá 1
                  </label>
                  <input
                    type="text"
                    value={p.col1Label || ""}
                    onChange={(e) => updatePayload({ col1Label: e.target.value })}
                    placeholder="Size M"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Tên cột giá 2
                  </label>
                  <input
                    type="text"
                    value={p.col2Label || ""}
                    onChange={(e) => updatePayload({ col2Label: e.target.value })}
                    placeholder="Size L"
                    disabled={p.showCol2 === false}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Độ tối lớp phủ ảnh nền ({p.overlayOpacity ?? 14}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={2}
                  value={p.overlayOpacity ?? 14}
                  onChange={(e) => updatePayload({ overlayOpacity: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.showCol2 !== false}
                    onChange={(e) => updatePayload({ showCol2: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Hiện cột giá 2</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.showCategoryThumbnails !== false}
                    onChange={(e) => updatePayload({ showCategoryThumbnails: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Hiện ảnh tròn nhóm</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.parallaxBg !== false}
                    onChange={(e) => updatePayload({ parallaxBg: e.target.checked })}
                    className="w-4 h-4 accent-primary"
                  />
                  <span>Nền cố định (Parallax)</span>
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 border-t border-border/60">
                <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
                  <span className="block">Màu nhãn trên</span>
                  <input
                    type="color"
                    value={p.eyebrowColor || "#111111"}
                    onChange={(e) => updatePayload({ eyebrowColor: e.target.value })}
                    className="w-full h-7 rounded cursor-pointer border border-input bg-transparent"
                  />
                </label>
                <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
                  <span className="block">Màu tiêu đề</span>
                  <input
                    type="color"
                    value={p.titleColor || "#000000"}
                    onChange={(e) => updatePayload({ titleColor: e.target.value })}
                    className="w-full h-7 rounded cursor-pointer border border-input bg-transparent"
                  />
                </label>
                <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
                  <span className="block">Màu mô tả</span>
                  <input
                    type="color"
                    value={p.subtitleColor || "#ffffff"}
                    onChange={(e) => updatePayload({ subtitleColor: e.target.value })}
                    className="w-full h-7 rounded cursor-pointer border border-input bg-transparent"
                  />
                </label>
                <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
                  <span className="block">Nền bảng Menu</span>
                  <input
                    type="color"
                    value={p.boardBgColor || "#ffffff"}
                    onChange={(e) => updatePayload({ boardBgColor: e.target.value })}
                    className="w-full h-7 rounded cursor-pointer border border-input bg-transparent"
                  />
                </label>
                <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
                  <span className="block">Chữ bảng Menu</span>
                  <input
                    type="color"
                    value={p.boardTextColor || "#333333"}
                    onChange={(e) => updatePayload({ boardTextColor: e.target.value })}
                    className="w-full h-7 rounded cursor-pointer border border-input bg-transparent"
                  />
                </label>
              </div>

              {orderedCats.length > 0 && p.showCategoryThumbnails !== false && (
                <div
                  data-editor-field="categoryImages"
                  className="pt-2.5 border-t border-border/60 space-y-2.5"
                >
                  <div className="text-[11px] font-bold text-foreground">
                    Ảnh tròn đại diện cho từng nhóm món ({orderedCats.length})
                  </div>
                  <div className="space-y-3">
                    {orderedCats.map((cat) => {
                      const imgVal = catImages[cat] || "";
                      return (
                        <div
                          key={cat}
                          className="p-2.5 rounded-xl border border-border/70 bg-background/80"
                        >
                          <MediaPickerField
                            label={`Nhóm: ${cat}`}
                            mediaUrl={imgVal || null}
                            aspectHint="circle"
                            availableMedia={availableMedia}
                            onMediaAdded={onMediaAdded}
                            onChange={(_mId, mUrl) =>
                              updatePayload({
                                categoryImages: {
                                  ...catImages,
                                  [cat]: mUrl || "",
                                },
                              })
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Cấu hình Nút nổi Giao tận nơi (Web Order) */}
          <div
            data-editor-section="floating-order"
            className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.04] space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-foreground">
                  Nút nổi Giao tận nơi (Web Order)
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Chạy theo màn hình khi khách xem Menu, bấm mở thẳng trang đặt món.
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={Boolean(p.floatingOrderEnabled)}
                  onChange={(e) =>
                    updatePayload({
                      floatingOrderEnabled: e.target.checked,
                      floatingOrderLabel: p.floatingOrderLabel || "Giao tận nơi",
                      floatingOrderUrl:
                        p.floatingOrderUrl ||
                        "https://order.ipos.vn/?pos_parent=GIOCF&source=DEFAULT",
                    })
                  }
                />
                Bật nút
              </label>
            </div>

            {p.floatingOrderEnabled && (
              <div className="space-y-2.5 pt-2 border-t border-border/60">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Chữ hiển thị trên nút
                    </label>
                    <input
                      type="text"
                      value={p.floatingOrderLabel ?? "Giao tận nơi"}
                      onChange={(e) => updatePayload({ floatingOrderLabel: e.target.value })}
                      placeholder="VD: Giao tận nơi"
                      className={compactInput}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Kiểu hiển thị
                    </label>
                    <select
                      value={p.floatingOrderStyle || "pill"}
                      onChange={(e) =>
                        updatePayload({
                          floatingOrderStyle: e.target.value as "pill" | "circle",
                        })
                      }
                      className={compactInput}
                    >
                      <option value="pill">Viên thuốc (Icon + Chữ)</option>
                      <option value="circle">Nút tròn (Chỉ Icon)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                    Link Web Order
                  </label>
                  <input
                    type="url"
                    value={p.floatingOrderUrl || ""}
                    onChange={(e) => updatePayload({ floatingOrderUrl: e.target.value })}
                    placeholder="https://order.ipos.vn/?pos_parent=GIOCF&source=DEFAULT"
                    className={`${compactInput} font-mono text-[11px]`}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Vị trí
                    </label>
                    <select
                      value={p.floatingOrderPosition || "bottom-right"}
                      onChange={(e) =>
                        updatePayload({
                          floatingOrderPosition: e.target.value as "bottom-left" | "bottom-right",
                        })
                      }
                      className={compactInput}
                    >
                      <option value="bottom-left">Góc dưới trái</option>
                      <option value="bottom-right">Góc dưới phải</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Màu nền
                    </label>
                    <input
                      type="color"
                      value={p.floatingOrderBgColor || "#eaa137"}
                      onChange={(e) => updatePayload({ floatingOrderBgColor: e.target.value })}
                      className="h-8 w-full rounded-lg border border-input bg-background px-1 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Màu chữ/icon
                    </label>
                    <input
                      type="color"
                      value={p.floatingOrderTextColor || "#111111"}
                      onChange={(e) => updatePayload({ floatingOrderTextColor: e.target.value })}
                      className="h-8 w-full rounded-lg border border-input bg-background px-1 cursor-pointer"
                    />
                  </div>
                </div>

                <MediaPickerField
                  label="Ảnh icon giao hàng tuỳ chọn (để trống dùng icon xe giao hàng mặc định)"
                  mediaUrl={p.floatingOrderIconUrl || null}
                  aspectHint="circle"
                  availableMedia={availableMedia}
                  onMediaAdded={onMediaAdded}
                  onChange={(_mId, mUrl) => updatePayload({ floatingOrderIconUrl: mUrl || "" })}
                />
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-border/50">
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Mã neo mục lục (Anchor ID — tuỳ chọn)
            </label>
            <input
              type="text"
              value={p.anchorId || ""}
              onChange={(e) =>
                updatePayload({
                  anchorId: e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-_]/g, "")
                    .slice(0, 64),
                })
              }
              placeholder="VD: menu, bang-gia"
              className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-input bg-background"
            />
          </div>
        </div>
      )}

      {/* FULLSCREEN OVERLAY MODAL (z-40 để MediaPickerModal z-50 luôn nổi lên trên) */}
      {isFullscreen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
            <div className="w-[98vw] max-w-[1480px] h-[94vh] rounded-2xl border border-border bg-background text-foreground shadow-2xl flex flex-col overflow-hidden">
              {/* Modal Header */}
              <div className="px-4 sm:px-6 py-3.5 border-b border-border bg-card flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-foreground">
                    Quản lý Danh sách Menu ({items.length} món)
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Mọi thay đổi tự động đồng bộ vào trang. Bấm vào ô Ảnh để mở Popup Thư viện
                    Media.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Xong & Quay lại</span>
                </button>
              </div>

              {/* Sticky Search & Category Filter Toolbar */}
              <div className="px-4 sm:px-6 py-3 border-b border-border bg-muted/20 shrink-0">
                {renderFilterToolbar(true)}
              </div>

              {/* Scrollable Items Table / Compact Rows */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">{renderItemRows(true)}</div>
            </div>
          </div>,
          document.body
        )}

      {/* Shared Media Picker Modal (z-50 — nổi trên cả Fullscreen Overlay) */}
      <MediaPickerModal
        isOpen={mediaTargetIdx !== null}
        onClose={() => setMediaTargetIdx(null)}
        title={mediaItem ? `Chọn ảnh cho: ${mediaItem.name}` : "Chọn ảnh sản phẩm"}
        selectedMediaId={mediaItem?.mediaId || null}
        availableMedia={availableMedia}
        onMediaAdded={onMediaAdded}
        onSelect={(mId, mUrl) => {
          if (mediaTargetIdx !== null) {
            updateItem(mediaTargetIdx, {
              mediaId: mId || undefined,
              imageUrl: mUrl || undefined,
            });
          }
          setMediaTargetIdx(null);
        }}
      />
    </div>
  );
}
