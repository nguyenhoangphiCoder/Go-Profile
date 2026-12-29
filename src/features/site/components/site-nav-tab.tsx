"use client";

import {
  ArrowDown,
  ArrowUp,
  CornerDownRight,
  Eye,
  EyeOff,
  Menu,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { SiteNavItemData } from "../types";

export interface SiteNavTabProps {
  canEdit: boolean;
  isPending: boolean;
  topItems: SiteNavItemData[];
  getChildren: (parentId: string) => SiteNavItemData[];
  describeTarget: (item: SiteNavItemData) => string;
  onOpenCreateNav: (parentId: string | null) => void;
  onOpenCreatePageForNav: (parentId: string | null) => void;
  onOpenEditNav: (item: SiteNavItemData) => void;
  onMove: (siblings: SiteNavItemData[], index: number, dir: -1 | 1) => void;
  onToggleVisible: (item: SiteNavItemData) => void;
  onRequestDelete: (item: SiteNavItemData) => void;
}

export function SiteNavTab({
  canEdit,
  isPending,
  topItems,
  getChildren,
  describeTarget,
  onOpenCreateNav,
  onOpenCreatePageForNav,
  onOpenEditNav,
  onMove,
  onToggleVisible,
  onRequestDelete,
}: SiteNavTabProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-foreground">Danh sách Tab điều hướng</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tự thêm/sửa/xóa và sắp xếp các tab (hỗ trợ menu thả xuống 2 cấp). Áp dụng đồng bộ cho
            mọi Landing Page.
          </p>
        </div>
        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenCreatePageForNav(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Tạo trang mới cho tab</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenCreateNav(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm Tab cấp 1</span>
            </button>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border/80 bg-card divide-y divide-border/60 overflow-hidden">
        {topItems.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Menu className="w-8 h-8 mx-auto text-muted-foreground/40" />
            <p className="text-sm font-semibold text-foreground">Chưa có tab menu nào</p>
            <p className="text-xs text-muted-foreground">
              Bấm &quot;Thêm Tab cấp 1&quot; hoặc &quot;Tạo trang mới cho tab&quot; để xây thanh
              điều hướng website.
            </p>
          </div>
        ) : (
          topItems.map((item, idx) => {
            const children = getChildren(item.id);
            return (
              <div key={item.id} className="p-3.5 sm:p-4 space-y-2.5">
                {/* Level 1 row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold truncate ${
                          item.isVisible ? "text-foreground" : "text-muted-foreground line-through"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground uppercase">
                        {item.targetType}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono truncate mt-0.5">
                      {describeTarget(item)}
                    </p>
                  </div>

                  {canEdit && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenCreateNav(item.id)}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-blue-200/90 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 text-[11px] font-semibold transition-colors cursor-pointer"
                        title="Thêm mục con (cấp 2)"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Mục con</span>
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0 || isPending}
                        onClick={() => onMove(topItems, idx, -1)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200/90 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Di chuyển lên"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === topItems.length - 1 || isPending}
                        onClick={() => onMove(topItems, idx, 1)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200/90 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Di chuyển xuống"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleVisible(item)}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
                          item.isVisible
                            ? "border-amber-200/90 bg-amber-50/70 text-amber-700 hover:bg-amber-500 hover:text-white hover:border-amber-500"
                            : "border-emerald-200/90 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600"
                        }`}
                        title={item.isVisible ? "Đang hiện — bấm để ẩn" : "Đang ẩn — bấm để hiện"}
                      >
                        {item.isVisible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenEditNav(item)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-blue-200/90 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors cursor-pointer"
                        title="Sửa"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete(item)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-red-200/90 bg-red-50/70 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors cursor-pointer"
                        title="Xóa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Level 2 children */}
                {children.length > 0 && (
                  <div className="pl-5 sm:pl-7 space-y-1.5 border-l-2 border-border/60 ml-2">
                    {children.map((child, cIdx) => (
                      <div
                        key={child.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-muted/40"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CornerDownRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-xs font-semibold truncate ${
                                  child.isVisible
                                    ? "text-foreground"
                                    : "text-muted-foreground line-through"
                                }`}
                              >
                                {child.label}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-background text-muted-foreground uppercase">
                                {child.targetType}
                              </span>
                            </div>
                            <p className="text-[11px] text-muted-foreground font-mono truncate">
                              {describeTarget(child)}
                            </p>
                          </div>
                        </div>

                        {canEdit && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={cIdx === 0 || isPending}
                              onClick={() => onMove(children, cIdx, -1)}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-slate-200/90 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-30 transition-colors cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={cIdx === children.length - 1 || isPending}
                              onClick={() => onMove(children, cIdx, 1)}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-slate-200/90 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-30 transition-colors cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleVisible(child)}
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-lg border transition-colors cursor-pointer ${
                                child.isVisible
                                  ? "border-amber-200/90 bg-amber-50/70 text-amber-700 hover:bg-amber-500 hover:text-white hover:border-amber-500"
                                  : "border-emerald-200/90 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600"
                              }`}
                            >
                              {child.isVisible ? (
                                <Eye className="w-3 h-3" />
                              ) : (
                                <EyeOff className="w-3 h-3" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenEditNav(child)}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-blue-200/90 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestDelete(child)}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-red-200/90 bg-red-50/70 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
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
