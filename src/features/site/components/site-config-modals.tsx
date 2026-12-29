"use client";

import type { FormEvent } from "react";
import { ExternalLink, Loader2, X } from "lucide-react";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { SiteNavItemData, SiteNavTargetType } from "../types";

export type NavModalState =
  | { mode: "create"; parentId: string | null }
  | { mode: "edit"; item: SiteNavItemData }
  | { mode: "create-page"; parentId: string | null }
  | null;

export interface SiteConfigModalsProps {
  isPending: boolean;
  activeShellName: string;
  availablePages: {
    id: string;
    internalName: string;
    primarySlug: string;
    status: "published" | "unpublished";
  }[];
  // JSON import modal
  jsonModalOpen: boolean;
  setJsonModalOpen: (open: boolean) => void;
  jsonImportText: string;
  setJsonImportText: (val: string) => void;
  onImportShellJson: () => void;
  // Nav modal
  navModal: NavModalState;
  setNavModal: (state: NavModalState) => void;
  formLabel: string;
  setFormLabel: (val: string) => void;
  onLabelToSlug: (val: string) => void;
  formSlug: string;
  setFormSlug: (val: string) => void;
  formTargetType: SiteNavTargetType;
  setFormTargetType: (val: SiteNavTargetType) => void;
  formTargetPageId: string;
  setFormTargetPageId: (val: string) => void;
  formTargetValue: string;
  setFormTargetValue: (val: string) => void;
  onSubmitNavModal: (e: FormEvent) => void;
  // Shell modal
  shellModal: "create" | "rename" | null;
  setShellModal: (state: "create" | "rename" | null) => void;
  shellNameInput: string;
  setShellNameInput: (val: string) => void;
  onSubmitShellModal: (e: FormEvent) => void;
  // Confirm dialogs
  deleteShellConfirm: boolean;
  setDeleteShellConfirm: (open: boolean) => void;
  onConfirmDeleteShell: () => void;
  deleteTarget: SiteNavItemData | null;
  setDeleteTarget: (item: SiteNavItemData | null) => void;
  onConfirmDeleteNav: () => void;
}

export function SiteConfigModals({
  isPending,
  activeShellName,
  availablePages,
  jsonModalOpen,
  setJsonModalOpen,
  jsonImportText,
  setJsonImportText,
  onImportShellJson,
  navModal,
  setNavModal,
  formLabel,
  setFormLabel,
  onLabelToSlug,
  formSlug,
  setFormSlug,
  formTargetType,
  setFormTargetType,
  formTargetPageId,
  setFormTargetPageId,
  formTargetValue,
  setFormTargetValue,
  onSubmitNavModal,
  shellModal,
  setShellModal,
  shellNameInput,
  setShellNameInput,
  onSubmitShellModal,
  deleteShellConfirm,
  setDeleteShellConfirm,
  onConfirmDeleteShell,
  deleteTarget,
  setDeleteTarget,
  onConfirmDeleteNav,
}: SiteConfigModalsProps) {
  return (
    <>
      {/* MODAL NHẬP CẤU HÌNH JSON */}
      {jsonModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setJsonModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <h3 className="text-sm font-bold text-foreground">Nhập cấu hình Site Shell (JSON)</h3>
              <button
                type="button"
                onClick={() => setJsonModalOpen(false)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Dán chuỗi JSON đã xuất từ một Bộ Menu khác để áp dụng nhanh Header &amp; Footer.
            </p>
            <textarea
              rows={8}
              value={jsonImportText}
              onChange={(e) => setJsonImportText(e.target.value)}
              placeholder='{"headerConfig": { ... }, "footerColumns": [ ... ]}'
              className="w-full p-3 text-xs font-mono rounded-xl border border-input bg-background"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setJsonModalOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-muted cursor-pointer"
              >
                Huỷ
              </button>
              <button
                type="button"
                onClick={onImportShellJson}
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                Áp dụng JSON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL THÊM / SỬA MỤC MENU */}
      {navModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <h3 className="text-sm font-bold text-foreground">
                {navModal.mode === "create-page"
                  ? "Tạo Landing Page mới cho Tab"
                  : navModal.mode === "create"
                    ? navModal.parentId
                      ? "Thêm mục con (Cấp 2)"
                      : "Thêm Tab cấp 1"
                    : "Chỉnh sửa mục Menu"}
              </h3>
              <button
                type="button"
                onClick={() => setNavModal(null)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={onSubmitNavModal} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Tên hiển thị trên Menu <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={formLabel}
                  onChange={(e) =>
                    navModal.mode === "create-page"
                      ? onLabelToSlug(e.target.value)
                      : setFormLabel(e.target.value)
                  }
                  placeholder="VD: Nhượng quyền, Xưởng rang, Hệ thống quán"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                />
              </div>

              {navModal.mode === "create-page" ? (
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Đường dẫn (Slug) cho trang mới <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center rounded-xl border border-input bg-muted/30 overflow-hidden">
                    <span className="px-2.5 text-xs text-muted-foreground">/</span>
                    <input
                      type="text"
                      required
                      value={formSlug}
                      onChange={(e) => setFormSlug(e.target.value.toLowerCase().trim())}
                      placeholder="nhuong-quyen"
                      className="w-full py-2 pr-3 text-xs bg-transparent focus:outline-hidden"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Hệ thống sẽ tự khởi tạo 1 Landing Page mẫu Gờ Minimal Luxury và gắn thẳng vào
                    menu.
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      Loại liên kết đích
                    </label>
                    <Select
                      value={formTargetType}
                      onChange={(val) => setFormTargetType(val as SiteNavTargetType)}
                      options={[
                        { value: "page", label: "Trang nội bộ trong hệ thống" },
                        { value: "anchor", label: "Nhảy tới mục lục (#anchor)" },
                        { value: "url", label: "Đường dẫn tuỳ chỉnh (https://...)" },
                      ]}
                    />
                  </div>

                  {formTargetType === "page" ? (
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        Chọn trang đích
                      </label>
                      {availablePages.length === 0 ? (
                        <p className="text-xs text-amber-600">
                          Chưa có trang nào. Hãy dùng nút &quot;Tạo trang mới cho tab&quot;.
                        </p>
                      ) : (
                        <Select
                          value={formTargetPageId}
                          onChange={(val) => setFormTargetPageId(val)}
                          options={availablePages.map((p) => ({
                            value: p.id,
                            label: `${p.internalName} (/${p.primarySlug})${
                              p.status !== "published" ? " • Nháp" : ""
                            }`,
                          }))}
                        />
                      )}
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {formTargetType === "anchor" ? "Mã neo (#anchor)" : "Đường dẫn URL"}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={formTargetValue}
                          onChange={(e) => setFormTargetValue(e.target.value)}
                          placeholder={
                            formTargetType === "anchor" ? "#bang-gia" : "https://go-cafe.com"
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                        />
                        {formTargetType === "url" && (
                          <ExternalLink className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setNavModal(null)}
                  className="px-3.5 py-2 text-xs font-medium rounded-xl border border-border hover:bg-muted cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isPending || !formLabel.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {navModal.mode === "create-page"
                      ? "Tạo trang & gắn Tab"
                      : navModal.mode === "create"
                        ? "Thêm vào Menu"
                        : "Lưu thay đổi"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TẠO / ĐỔI TÊN BỘ MENU (SITE SHELL) */}
      {shellModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setShellModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <h3 className="text-sm font-bold text-foreground">
                {shellModal === "create"
                  ? "Tạo bộ Menu / Website mới"
                  : "Đổi tên bộ Menu / Website"}
              </h3>
              <button
                type="button"
                onClick={() => setShellModal(null)}
                className="p-1 rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={onSubmitShellModal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Tên bộ Menu / Website <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={shellNameInput}
                  onChange={(e) => setShellNameInput(e.target.value)}
                  placeholder="VD: Website Thương hiệu mới / Landing Nhượng quyền"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Mỗi bộ có thanh Menu 2 cấp, Logo, Màu sắc, Footer và Nút nổi hoàn toàn độc lập.
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShellModal(null)}
                  className="px-4 py-2 text-xs font-medium rounded-xl border border-border hover:bg-muted cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isPending || !shellNameInput.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{shellModal === "create" ? "Tạo bộ mới" : "Lưu tên"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE SHELL */}
      <ConfirmDialog
        open={deleteShellConfirm}
        variant="danger"
        title="Xóa bộ Menu / Website này?"
        description={`Bộ "${activeShellName}" cùng toàn bộ các tab Menu bên trong sẽ bị xóa. Các trang Landing Page đang gắn bộ này sẽ tự chuyển về bộ Menu mặc định.`}
        confirmLabel="Xóa bộ này"
        loading={isPending}
        onConfirm={onConfirmDeleteShell}
        onCancel={() => setDeleteShellConfirm(false)}
      />

      {/* CONFIRM DELETE NAV ITEM */}
      <ConfirmDialog
        open={deleteTarget !== null}
        variant="danger"
        title="Xóa mục Menu?"
        description={
          deleteTarget
            ? `Mục "${deleteTarget.label}" (và các mục con bên trong nếu có) sẽ bị xóa khỏi thanh điều hướng.`
            : ""
        }
        confirmLabel="Xóa"
        loading={isPending}
        onConfirm={onConfirmDeleteNav}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
