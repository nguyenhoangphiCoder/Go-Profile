"use client";

import type { Dispatch, SetStateAction } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { Select } from "@/components/ui/select";
import { MediaPickerField } from "@/components/admin/media-picker-field";
import { SiteConfigSection, ToggleRow } from "./site-config-section";
import type {
  SiteFloatingButtonIcon,
  SiteFloatingCustomButton,
  SiteFloatingPageOverride,
  SiteFloatingSize,
  SiteFloatingStyle,
  SiteFloatingVisibility,
} from "../types";

export interface MediaListOption {
  id: string;
  originalFilename: string | null;
  publicUrl: string | null;
}

export interface SiteFloatingSectionProps {
  canEdit: boolean;
  highlighted: boolean;
  open: boolean;
  onToggle: () => void;
  availablePages: {
    id: string;
    internalName: string;
    primarySlug: string;
  }[];
  mediaList: MediaListOption[];
  onMediaAdded: (m: MediaListOption) => void;
  floatingEnabled: boolean;
  setFloatingEnabled: (val: boolean) => void;
  floatingStyle: SiteFloatingStyle;
  setFloatingStyle: (val: SiteFloatingStyle) => void;
  showCall: boolean;
  setShowCall: (val: boolean) => void;
  floatingPhone: string;
  setFloatingPhone: (val: string) => void;
  showZalo: boolean;
  setShowZalo: (val: boolean) => void;
  floatingZalo: string;
  setFloatingZalo: (val: string) => void;
  floatingPageOverrides: SiteFloatingPageOverride[];
  setFloatingPageOverrides: Dispatch<SetStateAction<SiteFloatingPageOverride[]>>;
  floatingCallIconUrl: string;
  setFloatingCallIconUrl: (val: string) => void;
  floatingZaloIconUrl: string;
  setFloatingZaloIconUrl: (val: string) => void;
  floatingPosition: "right" | "left";
  setFloatingPosition: (val: "right" | "left") => void;
  floatingVisibility: SiteFloatingVisibility;
  setFloatingVisibility: (val: SiteFloatingVisibility) => void;
  showBackToTop: boolean;
  setShowBackToTop: (val: boolean) => void;
  floatingPulseCall: boolean;
  setFloatingPulseCall: (val: boolean) => void;
  showFloatingAdvanced: boolean;
  setShowFloatingAdvanced: Dispatch<SetStateAction<boolean>>;
  floatingSize: SiteFloatingSize;
  setFloatingSize: (val: SiteFloatingSize) => void;
  floatingBottomOffset: number;
  setFloatingBottomOffset: (val: number) => void;
  floatingSideOffset: number;
  setFloatingSideOffset: (val: number) => void;
  floatingCallLabel: string;
  setFloatingCallLabel: (val: string) => void;
  floatingCallBg: string;
  setFloatingCallBg: (val: string) => void;
  floatingCallText: string;
  setFloatingCallText: (val: string) => void;
  floatingZaloLabel: string;
  setFloatingZaloLabel: (val: string) => void;
  floatingZaloBg: string;
  setFloatingZaloBg: (val: string) => void;
  floatingZaloText: string;
  setFloatingZaloText: (val: string) => void;
  customFloatingButtons: SiteFloatingCustomButton[];
  setCustomFloatingButtons: Dispatch<SetStateAction<SiteFloatingCustomButton[]>>;
}

export function SiteFloatingSection({
  canEdit,
  highlighted,
  open,
  onToggle,
  availablePages,
  mediaList,
  onMediaAdded,
  floatingEnabled,
  setFloatingEnabled,
  floatingStyle,
  setFloatingStyle,
  showCall,
  setShowCall,
  floatingPhone,
  setFloatingPhone,
  showZalo,
  setShowZalo,
  floatingZalo,
  setFloatingZalo,
  floatingPageOverrides,
  setFloatingPageOverrides,
  floatingCallIconUrl,
  setFloatingCallIconUrl,
  floatingZaloIconUrl,
  setFloatingZaloIconUrl,
  floatingPosition,
  setFloatingPosition,
  floatingVisibility,
  setFloatingVisibility,
  showBackToTop,
  setShowBackToTop,
  floatingPulseCall,
  setFloatingPulseCall,
  showFloatingAdvanced,
  setShowFloatingAdvanced,
  floatingSize,
  setFloatingSize,
  floatingBottomOffset,
  setFloatingBottomOffset,
  floatingSideOffset,
  setFloatingSideOffset,
  floatingCallLabel,
  setFloatingCallLabel,
  floatingCallBg,
  setFloatingCallBg,
  floatingCallText,
  setFloatingCallText,
  floatingZaloLabel,
  setFloatingZaloLabel,
  floatingZaloBg,
  setFloatingZaloBg,
  floatingZaloText,
  setFloatingZaloText,
  customFloatingButtons,
  setCustomFloatingButtons,
}: SiteFloatingSectionProps) {
  return (
    <SiteConfigSection
      id="site-sec-floating"
      step={4}
      title="Cụm nút liên hệ nổi (Floating Bar)"
      description="Nút Gọi Hotline, Zalo, Messenger và Lên đầu trang nổi ở góc màn hình."
      highlighted={highlighted}
      badge={
        floatingEnabled ? (
          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold">
            Đang bật
          </span>
        ) : (
          <span className="px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-medium">
            Đang tắt
          </span>
        )
      }
      open={open}
      onToggle={onToggle}
    >
      <ToggleRow
        label="Hiển thị cụm nút liên hệ nổi"
        description="Cố định ở góc dưới mọi Landing Page dùng bộ Menu này."
        checked={floatingEnabled}
        disabled={!canEdit}
        onChange={setFloatingEnabled}
      />

      {floatingEnabled && (
        <div className="space-y-3 pt-2 border-t border-border/60">
          {/* 4 Chế độ hiển thị cụm nút nổi */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-muted-foreground">
              Kiểu hiển thị cụm nút nổi
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "icon", title: "Icon tròn", desc: "Gọn gàng góc màn hình" },
                  { id: "pill", title: "Viên thuốc có chữ", desc: "Rõ nhãn Gọi / Zalo" },
                  { id: "bottom-bar", title: "Thanh đáy Mobile", desc: "Cố định đáy điện thoại" },
                  { id: "speed-dial", title: "Nút gom mở quạt", desc: "Bấm mới bung danh sách" },
                ] as const
              ).map((opt) => {
                const active = floatingStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!canEdit}
                    onClick={() => setFloatingStyle(opt.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                        : "border-border/80 bg-background hover:bg-muted/40"
                    }`}
                  >
                    <div className="text-xs font-bold text-foreground">{opt.title}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <ToggleRow
                label="Nút Gọi điện"
                checked={showCall}
                disabled={!canEdit}
                onChange={setShowCall}
              />
              <input
                type="text"
                value={floatingPhone}
                disabled={!canEdit || !showCall}
                onChange={(e) => setFloatingPhone(e.target.value)}
                placeholder="VD: 0779200020"
                className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background disabled:opacity-50"
              />
            </div>
            <div className="space-y-1.5">
              <ToggleRow
                label="Nút Nhắn Zalo"
                checked={showZalo}
                disabled={!canEdit}
                onChange={setShowZalo}
              />
              <input
                type="text"
                value={floatingZalo}
                disabled={!canEdit || !showZalo}
                onChange={(e) => setFloatingZalo(e.target.value)}
                placeholder="SĐT hoặc https://zalo.me/..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-input bg-background disabled:opacity-50"
              />
            </div>
          </div>

          {/* Ghi đè SĐT / Zalo riêng theo từng trang */}
          {(showCall || showZalo) && (
            <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.04] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-foreground">
                    Số điện thoại / Zalo riêng theo từng trang
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    VD: Xưởng rang dùng số Sale, Đặt bàn dùng số Quản lý. Trang không có trong danh
                    sách sẽ dùng số mặc định phía trên.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!canEdit || floatingPageOverrides.length >= 30}
                  onClick={() => {
                    const used = new Set(
                      floatingPageOverrides.map((o) => o.pageSlug.trim().toLowerCase())
                    );
                    const nextPage = availablePages.find(
                      (pg) => !used.has(pg.primarySlug.toLowerCase())
                    );
                    setFloatingPageOverrides((prev) => [
                      ...prev,
                      {
                        pageSlug: nextPage?.primarySlug || "",
                        phone: "",
                        zaloUrl: "",
                        callLabel: "",
                        zaloLabel: "",
                      },
                    ]);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-primary text-primary-foreground hover:bg-blue-700 transition-colors disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  Thêm trang
                </button>
              </div>

              {floatingPageOverrides.length > 0 && (
                <div className="space-y-2">
                  {floatingPageOverrides.map((ov, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl border border-border/70 bg-background/90 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <select
                          value={ov.pageSlug}
                          disabled={!canEdit}
                          onChange={(e) =>
                            setFloatingPageOverrides((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, pageSlug: e.target.value } : item
                              )
                            )
                          }
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-input bg-background"
                        >
                          <option value="">-- Chọn trang áp dụng --</option>
                          {availablePages.map((pg) => (
                            <option key={pg.id} value={pg.primarySlug}>
                              {pg.internalName} (/{pg.primarySlug})
                            </option>
                          ))}
                          {ov.pageSlug &&
                            !availablePages.some((pg) => pg.primarySlug === ov.pageSlug) && (
                              <option value={ov.pageSlug}>/{ov.pageSlug}</option>
                            )}
                        </select>
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() =>
                            setFloatingPageOverrides((prev) => prev.filter((_, i) => i !== idx))
                          }
                          title="Xoá dòng này"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                            SĐT gọi riêng
                          </label>
                          <input
                            type="text"
                            value={ov.phone || ""}
                            disabled={!canEdit}
                            onChange={(e) =>
                              setFloatingPageOverrides((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, phone: e.target.value } : item
                                )
                              )
                            }
                            placeholder="VD: 0909123456"
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                            Zalo riêng (để trống = dùng SĐT bên trái)
                          </label>
                          <input
                            type="text"
                            value={ov.zaloUrl || ""}
                            disabled={!canEdit}
                            onChange={(e) =>
                              setFloatingPageOverrides((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, zaloUrl: e.target.value } : item
                                )
                              )
                            }
                            placeholder="SĐT hoặc https://zalo.me/..."
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Ảnh / Icon riêng cho nút Gọi & Zalo */}
          {(showCall || showZalo) && (
            <div className="space-y-2.5 pt-2 border-t border-border/50">
              {showCall && (
                <MediaPickerField
                  label="Ảnh / Icon riêng cho nút Gọi (tuỳ chọn)"
                  mediaId={null}
                  mediaUrl={floatingCallIconUrl || null}
                  availableMedia={mediaList}
                  onMediaAdded={onMediaAdded}
                  onChange={(_mId, mUrl) => setFloatingCallIconUrl(mUrl || "")}
                />
              )}
              {showZalo && (
                <MediaPickerField
                  label="Ảnh / Icon riêng cho nút Zalo (tuỳ chọn)"
                  mediaId={null}
                  mediaUrl={floatingZaloIconUrl || null}
                  availableMedia={mediaList}
                  onMediaAdded={onMediaAdded}
                  onChange={(_mId, mUrl) => setFloatingZaloIconUrl(mUrl || "")}
                />
              )}
            </div>
          )}

          <div className="pt-2 border-t border-border/50 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Vị trí cụm nút nổi
                </label>
                <Select
                  size="sm"
                  value={floatingPosition}
                  disabled={!canEdit}
                  onChange={(v) => setFloatingPosition(v as "right" | "left")}
                  options={[
                    { value: "right", label: "Góc dưới bên phải" },
                    { value: "left", label: "Góc dưới bên trái" },
                  ]}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Hiển thị theo thiết bị
                </label>
                <Select
                  size="sm"
                  value={floatingVisibility}
                  disabled={!canEdit}
                  onChange={(v) => setFloatingVisibility(v as SiteFloatingVisibility)}
                  options={[
                    { value: "all", label: "Cả Desktop & Mobile" },
                    { value: "mobile-only", label: "Chỉ hiện trên Mobile" },
                    { value: "desktop-only", label: "Chỉ hiện trên Desktop" },
                  ]}
                  className="w-full"
                />
              </div>
            </div>
            <ToggleRow
              label="Hiện nút Lên đầu trang (Back-to-Top)"
              checked={showBackToTop}
              disabled={!canEdit}
              onChange={setShowBackToTop}
            />
            <ToggleRow
              label="Hiệu ứng nhịp sóng (Pulse) cho tất cả các nút"
              checked={floatingPulseCall}
              disabled={!canEdit}
              onChange={setFloatingPulseCall}
            />
          </div>

          {/* Tuỳ chỉnh nâng cao thu gọn */}
          <div className="pt-2 border-t border-border/50">
            <button
              type="button"
              onClick={() => setShowFloatingAdvanced((v) => !v)}
              className="w-full flex items-center justify-between py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <span>Tuỳ chỉnh nâng cao (màu nút, nhãn chữ, kích thước, khoảng cách lề)</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showFloatingAdvanced ? "rotate-180" : ""
                }`}
              />
            </button>

            {showFloatingAdvanced && (
              <div className="mt-2.5 p-3 rounded-xl bg-muted/30 border border-border/60 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Kích thước nút
                    </label>
                    <Select
                      size="sm"
                      value={floatingSize}
                      disabled={!canEdit}
                      onChange={(v) => setFloatingSize(v as SiteFloatingSize)}
                      options={[
                        { value: "sm", label: "Nhỏ (40px)" },
                        { value: "md", label: "Chuẩn (48px)" },
                        { value: "lg", label: "Lớn (56px)" },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Cách đáy ({floatingBottomOffset}px)
                    </label>
                    <input
                      type="range"
                      min={12}
                      max={96}
                      step={4}
                      disabled={!canEdit}
                      value={floatingBottomOffset}
                      onChange={(e) => setFloatingBottomOffset(Number(e.target.value))}
                      className="w-full h-8 accent-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                      Cách lề ngang ({floatingSideOffset}px)
                    </label>
                    <input
                      type="range"
                      min={12}
                      max={48}
                      step={4}
                      disabled={!canEdit}
                      value={floatingSideOffset}
                      onChange={(e) => setFloatingSideOffset(Number(e.target.value))}
                      className="w-full h-8 accent-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-border/50">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-muted-foreground">
                      Nhãn &amp; màu nút Gọi
                    </label>
                    <input
                      type="text"
                      value={floatingCallLabel}
                      disabled={!canEdit}
                      onChange={(e) => setFloatingCallLabel(e.target.value)}
                      placeholder="Gọi ngay"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        disabled={!canEdit}
                        value={/^#[0-9a-f]{6}$/i.test(floatingCallBg) ? floatingCallBg : "#111111"}
                        onChange={(e) => setFloatingCallBg(e.target.value)}
                        title="Màu nền nút Gọi"
                        className="w-7 h-7 rounded border border-input bg-background cursor-pointer"
                      />
                      <input
                        type="color"
                        disabled={!canEdit}
                        value={
                          /^#[0-9a-f]{6}$/i.test(floatingCallText) ? floatingCallText : "#FFFFFF"
                        }
                        onChange={(e) => setFloatingCallText(e.target.value)}
                        title="Màu chữ nút Gọi"
                        className="w-7 h-7 rounded border border-input bg-background cursor-pointer"
                      />
                      <span className="text-[10px] text-muted-foreground">Nền / Chữ</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-muted-foreground">
                      Nhãn &amp; màu nút Zalo
                    </label>
                    <input
                      type="text"
                      value={floatingZaloLabel}
                      disabled={!canEdit}
                      onChange={(e) => setFloatingZaloLabel(e.target.value)}
                      placeholder="Nhắn Zalo"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        disabled={!canEdit}
                        value={/^#[0-9a-f]{6}$/i.test(floatingZaloBg) ? floatingZaloBg : "#0068FF"}
                        onChange={(e) => setFloatingZaloBg(e.target.value)}
                        title="Màu nền nút Zalo"
                        className="w-7 h-7 rounded border border-input bg-background cursor-pointer"
                      />
                      <input
                        type="color"
                        disabled={!canEdit}
                        value={
                          /^#[0-9a-f]{6}$/i.test(floatingZaloText) ? floatingZaloText : "#FFFFFF"
                        }
                        onChange={(e) => setFloatingZaloText(e.target.value)}
                        title="Màu chữ nút Zalo"
                        className="w-7 h-7 rounded border border-input bg-background cursor-pointer"
                      />
                      <span className="text-[10px] text-muted-foreground">Nền / Chữ</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Nút nổi mở rộng */}
          <div className="space-y-2 pt-2 border-t border-border/50">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                Nút nổi mở rộng ({customFloatingButtons.length}/6)
              </span>
              {canEdit && customFloatingButtons.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    setCustomFloatingButtons((prev) => [
                      ...prev,
                      {
                        id: `fb-${Date.now()}`,
                        label: "Messenger",
                        href: "",
                        icon: "messenger",
                        imageUrl: "",
                        bgColor: "#0084FF",
                        textColor: "#FFFFFF",
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-[11px] font-semibold hover:bg-muted cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Thêm nút
                </button>
              )}
            </div>

            {customFloatingButtons.map((btn, idx) => (
              <div
                key={btn.id}
                className="p-2.5 rounded-xl border border-border/70 bg-muted/20 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <div className="w-32 shrink-0">
                    <Select
                      size="sm"
                      value={btn.icon}
                      disabled={!canEdit}
                      onChange={(v) =>
                        setCustomFloatingButtons((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, icon: v as SiteFloatingButtonIcon } : x
                          )
                        )
                      }
                      options={[
                        { value: "messenger", label: "Messenger" },
                        { value: "zalo", label: "Zalo" },
                        { value: "facebook", label: "Facebook" },
                        { value: "instagram", label: "Instagram" },
                        { value: "tiktok", label: "TikTok" },
                        { value: "shopee", label: "Shopee" },
                        { value: "youtube", label: "YouTube" },
                        { value: "phone", label: "Điện thoại" },
                        { value: "maps", label: "Google Maps" },
                        { value: "calendar", label: "Đặt lịch" },
                        { value: "shopping-bag", label: "Giỏ hàng" },
                        { value: "link", label: "Link khác" },
                      ]}
                      className="w-full"
                    />
                  </div>
                  <input
                    type="text"
                    value={btn.label}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setCustomFloatingButtons((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                      )
                    }
                    placeholder="Tên nút"
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                  />
                  <input
                    type="color"
                    value={btn.bgColor || "#111111"}
                    disabled={!canEdit}
                    onChange={(e) =>
                      setCustomFloatingButtons((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, bgColor: e.target.value } : x))
                      )
                    }
                    title="Màu nền nút"
                    className="w-7 h-7 rounded border border-input cursor-pointer p-0.5 bg-background shrink-0"
                  />
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        setCustomFloatingButtons((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Xóa nút nổi"
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={btn.href}
                  disabled={!canEdit}
                  onChange={(e) =>
                    setCustomFloatingButtons((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, href: e.target.value } : x))
                    )
                  }
                  placeholder="Đường dẫn đích: https://m.me/... hoặc /slug"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background"
                />
                <MediaPickerField
                  label="Ảnh / Icon riêng (tuỳ chọn — thay thế icon mặc định)"
                  mediaId={null}
                  mediaUrl={btn.imageUrl || null}
                  availableMedia={mediaList}
                  onMediaAdded={onMediaAdded}
                  onChange={(_mId, mUrl) =>
                    setCustomFloatingButtons((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, imageUrl: mUrl || "" } : x))
                    )
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </SiteConfigSection>
  );
}
