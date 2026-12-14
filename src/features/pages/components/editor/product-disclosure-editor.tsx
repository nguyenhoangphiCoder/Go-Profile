"use client";

import {
  ArrowDown,
  ArrowUp,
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
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
  };

  const handleRemove = (index: number) => {
    setItems(items.filter((_, idx) => idx !== index));
  };

  const inputCls =
    "w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25";

  return (
    <div className="space-y-4">
      {/* Summary & Add button */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-border bg-muted/35">
        <div className="space-y-0.5">
          <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-amber-600" />
            <span>Quản lý Bản Tự Công Bố Sản Phẩm ({items.length})</span>
          </div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-2">
            <span className="text-emerald-600 font-semibold">Đang hiện: {visibleCount}</span>
            <span>•</span>
            <span className="text-zinc-500 font-semibold">Đang ẩn: {hiddenCount}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm bản công bố</span>
        </button>
      </div>

      {/* General Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl border border-border bg-card">
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
            Tiêu đề trang
          </label>
          <input
            type="text"
            value={p.title || "CÔNG BỐ SẢN PHẨM"}
            onChange={(e) => updatePayload({ title: e.target.value })}
            placeholder="CÔNG BỐ SẢN PHẨM"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
            Số dòng mỗi trang
          </label>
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

      {/* Document list */}
      <div className="space-y-2.5">
        {items.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground">
            Chưa có văn bản công bố nào. Bấm <strong>&ldquo;Thêm bản công bố&rdquo;</strong> để bắt
            đầu.
          </div>
        ) : (
          items.map((item, idx) => {
            const isVisible = item.isVisible !== false;
            const validHref = /^https?:\/\//i.test(item.url || "");

            return (
              <div
                key={idx}
                className={`p-3 rounded-xl border space-y-2.5 transition-colors ${
                  isVisible
                    ? "border-border bg-card"
                    : "border-border/70 bg-muted/30 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-bold text-muted-foreground">#{idx + 1}</span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isVisible
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {isVisible ? "Đang hiện" : "Đang ẩn"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateItem(idx, { isVisible: !isVisible })}
                      title={isVisible ? "Ẩn khỏi trang công khai" : "Hiển thị lại"}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border border-border bg-background hover:bg-muted cursor-pointer"
                    >
                      {isVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{isVisible ? "Ẩn" : "Hiện"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      title="Đưa lên"
                      className="p-1 rounded-md border border-border hover:bg-muted disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      title="Đưa xuống"
                      className="p-1 rounded-md border border-border hover:bg-muted disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      title="Xóa văn bản này"
                      className="p-1 rounded-md text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                      Tên văn bản công bố
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateItem(idx, { title: e.target.value })}
                      placeholder="2026 – Bản Tự Công Bố Sản Phẩm..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                      Ngày công bố
                    </label>
                    <input
                      type="text"
                      value={item.date}
                      onChange={(e) => updateItem(idx, { date: e.target.value })}
                      placeholder="16/06/2026"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                    Link PDF / Google Drive
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="url"
                      value={item.url}
                      onChange={(e) => updateItem(idx, { url: e.target.value })}
                      placeholder="https://drive.google.com/file/d/..."
                      className={`${inputCls} font-mono`}
                    />
                    {validHref && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Mở kiểm tra link PDF"
                        className="p-1.5 rounded-lg border border-border hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
