"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  ProductDisclosureItem,
  ProductDisclosurePayload,
} from "@/features/renderer/blocks/product-disclosure-table";

interface ProductDisclosureEditorProps {
  payload: Record<string, unknown>;
  updatePayload: (patch: Record<string, unknown>) => void;
}

function formatTodayVn(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export function ProductDisclosureEditor({ payload, updatePayload }: ProductDisclosureEditorProps) {
  const p = payload as ProductDisclosurePayload;
  const items = p.items ?? [];
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  const visibleCount = items.filter((it) => it.isVisible !== false).length;
  const hiddenCount = items.length - visibleCount;

  const setItems = (next: ProductDisclosureItem[]) => {
    updatePayload({ items: next });
  };

  const updateItem = (index: number, patch: Partial<ProductDisclosureItem>) => {
    setItems(items.map((it, idx) => (idx === index ? { ...it, ...patch } : it)));
  };

  const handleAdd = () => {
    const year = new Date().getFullYear();
    const newItem: ProductDisclosureItem = {
      title: `${year} – Bản Tự Công Bố Sản Phẩm Mới – Gờ Càfê`,
      date: formatTodayVn(),
      url: "https://drive.google.com/file/d/...",
      isVisible: true,
    };
    setItems([newItem, ...items]);
    setExpandedIdx(0);
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
    if (expandedIdx === index) setExpandedIdx(target);
  };

  const handleRemove = (index: number) => {
    setItems(items.filter((_, idx) => idx !== index));
    if (expandedIdx === index) setExpandedIdx(null);
  };

  const labelCls = "block text-[11px] font-medium text-muted-foreground mb-1.5";
  const inputCls =
    "w-full px-3 py-2 text-[13px] rounded-xl border border-input/90 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all";

  return (
    <div className="space-y-4">
      {/* Summary & Add button */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-border/80 bg-muted/30">
        <div className="space-y-1">
          <div className="text-[13px] font-bold text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <span>Bản Tự Công Bố ({items.length})</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold">
              Đang hiện: {visibleCount}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 font-semibold">
              Đang ẩn: {hiddenCount}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm văn bản</span>
        </button>
      </div>

      {/* General Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-2xl border border-border/80 bg-card">
        <div>
          <label className={labelCls}>Tiêu đề trang</label>
          <input
            type="text"
            value={p.title || "CÔNG BỐ SẢN PHẨM"}
            onChange={(e) => updatePayload({ title: e.target.value })}
            placeholder="CÔNG BỐ SẢN PHẨM"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Số văn bản mỗi trang</label>
          <input
            type="number"
            min={5}
            max={50}
            value={p.pageSize ?? 10}
            onChange={(e) =>
              updatePayload({
                pageSize: Math.min(50, Math.max(5, Number(e.target.value) || 10)),
              })
            }
            className={inputCls}
          />
        </div>
      </div>

      {/* Compact Collapsible Document List */}
      <div className="space-y-2.5">
        {items.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-border text-center text-xs text-muted-foreground">
            Chưa có văn bản công bố nào. Bấm <strong>&ldquo;Thêm văn bản&rdquo;</strong> để bắt đầu.
          </div>
        ) : (
          items.map((item, idx) => {
            const isVisible = item.isVisible !== false;
            const isExpanded = expandedIdx === idx;
            const validHref = /^https?:\/\//i.test(item.url || "");

            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isExpanded
                    ? "border-primary/40 bg-card shadow-sm"
                    : isVisible
                      ? "border-border/80 bg-card hover:border-border"
                      : "border-border/60 bg-muted/25 opacity-75"
                }`}
              >
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                    className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isVisible ? "bg-emerald-500" : "bg-zinc-400"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-foreground truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        #{idx + 1} • Ngày: {item.date} • {isVisible ? "Đang hiện" : "Đang ẩn"}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateItem(idx, { isVisible: !isVisible })}
                      title={isVisible ? "Ẩn văn bản" : "Hiện lại"}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-border bg-background hover:bg-muted cursor-pointer"
                    >
                      {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isVisible ? "Ẩn" : "Hiện"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 cursor-pointer text-muted-foreground"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 cursor-pointer text-muted-foreground"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                      className="p-1.5 rounded-lg hover:bg-muted cursor-pointer text-muted-foreground"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 pt-3 border-t border-border/70 bg-muted/10 space-y-3.5">
                    <div>
                      <label className={labelCls}>Tên văn bản công bố</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => updateItem(idx, { title: e.target.value })}
                        placeholder="2026 – Bản Tự Công Bố Sản Phẩm..."
                        className={inputCls}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className={labelCls}>Ngày tháng năm công bố</label>
                        <input
                          type="text"
                          value={item.date}
                          onChange={(e) => updateItem(idx, { date: e.target.value })}
                          placeholder="16/06/2026"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Link PDF / Google Drive</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="url"
                            value={item.url}
                            onChange={(e) => updateItem(idx, { url: e.target.value })}
                            placeholder="https://drive.google.com/file/d/..."
                            className={`${inputCls} font-mono text-xs`}
                          />
                          {validHref && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Mở kiểm tra PDF"
                              className="p-2 rounded-xl border border-input hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
