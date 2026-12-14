"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Coffee, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import type {
  PricingTableBlockPayload,
  RoasteryEditorialConfig,
  RoasteryEditorialStat,
} from "../../types";
import { resolveMediaUrl } from "@/features/renderer/media";

interface RoasteryEditorialEditorProps {
  payload: Record<string, unknown>;
  updatePayload: (patch: Record<string, unknown>) => void;
  availableMedia?: {
    id: string;
    originalFilename: string | null;
    publicUrl: string | null;
  }[];
}

function linesToArray(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function arrayToLines(arr?: string[]): string {
  return (arr || []).join("\n");
}

export function RoasteryEditorialEditor({
  payload,
  updatePayload,
  availableMedia = [],
}: RoasteryEditorialEditorProps) {
  const p = payload as PricingTableBlockPayload;
  const ed: RoasteryEditorialConfig = p.editorial || {};

  const [openSec, setOpenSec] = useState<string | null>("intro");

  const updateEditorial = (patch: Partial<RoasteryEditorialConfig>) => {
    updatePayload({ editorial: { ...ed, ...patch } });
  };

  const stats: RoasteryEditorialStat[] = ed.stats || [];
  const updateStat = (idx: number, patch: Partial<RoasteryEditorialStat>) => {
    updateEditorial({
      stats: stats.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  };

  const toggle = (key: string) => setOpenSec((cur) => (cur === key ? null : key));

  const inputCls =
    "w-full px-3 py-2 text-[13px] rounded-xl border border-input/90 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all";

  const imageFields: Array<{ key: keyof RoasteryEditorialConfig; label: string }> = [
    { key: "circlePhotoUrl", label: "Ảnh tròn chính (hạt/máy rang)" },
    { key: "logoBadgeUrl", label: "Huy hiệu logo Gờ (chồng góc ảnh tròn)" },
    { key: "packagingImageUrl", label: "Dải ảnh bao bì 5 gói cà phê" },
    { key: "harvestLeftUrl", label: "Ảnh thu hoạch trái" },
    { key: "harvestRightUrl", label: "Ảnh thu hoạch phải" },
    { key: "bg1Url", label: "Ảnh nền Section 1 (Giới thiệu)" },
    { key: "bg1bUrl", label: "Ảnh nền Section 2 (Ảnh tròn & Chỉ số)" },
    { key: "bg2Url", label: "Ảnh nền Section 3 (Triết lý & Bảng giá)" },
    { key: "bg3Url", label: "Ảnh nền Section 4 (Cam kết & Quyền lợi)" },
  ];

  return (
    <div className="pt-3 mt-3 border-t border-border space-y-2.5">
      <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
        <Coffee className="w-3.5 h-3.5 text-amber-600" />
        <span>Nội dung biên tập & Hình ảnh Xưởng rang</span>
      </div>
      <p className="text-[11px] text-muted-foreground">
        Mẹo: Bọc chữ trong <code>**từ khóa**</code> để tự động nhấn màu vàng <code>#eaa137</code>.
      </p>

      {/* 1. Giới thiệu & 3 Chỉ số */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle("intro")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold hover:bg-muted/40 cursor-pointer"
        >
          <span>1. Đoạn giới thiệu & 3 Chỉ số nổi bật</span>
          {openSec === "intro" ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
        {openSec === "intro" && (
          <div className="p-3 pt-2 border-t border-border space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Các đoạn giới thiệu đầu trang (mỗi dòng 1 đoạn)
              </label>
              <textarea
                rows={4}
                value={arrayToLines(ed.introParagraphs)}
                onChange={(e) =>
                  updateEditorial({ introParagraphs: linesToArray(e.target.value) })
                }
                className={`${inputCls} resize-y`}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-muted-foreground">
                  Chỉ số nổi bật ({stats.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateEditorial({
                      stats: [
                        ...stats,
                        { topLabel: "", highlight: "Chỉ số mới", subLabel: "", iconUrl: "" },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Thêm chỉ số</span>
                </button>
              </div>
              {stats.map((st, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-lg border border-border/70 bg-muted/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground">
                      Chỉ số #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateEditorial({ stats: stats.filter((_, i) => i !== idx) })
                      }
                      className="text-muted-foreground hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={st.topLabel || ""}
                        onChange={(e) => updateStat(idx, { topLabel: e.target.value })}
                        placeholder="Nhãn trên (VD: Hơn)"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={st.highlight || ""}
                        onChange={(e) => updateStat(idx, { highlight: e.target.value })}
                        placeholder="Con số nổi bật (VD: 10 NĂM)"
                        className={inputCls}
                      />
                    </div>
                    <input
                      type="text"
                      value={st.subLabel || ""}
                      onChange={(e) => updateStat(idx, { subLabel: e.target.value })}
                      placeholder="Mô tả dưới"
                      className={inputCls}
                    />
                  </div>
                  <input
                    type="text"
                    value={st.iconUrl || ""}
                    onChange={(e) => updateStat(idx, { iconUrl: e.target.value })}
                    placeholder="URL icon (tùy chọn)"
                    className={`${inputCls} font-mono`}
                  />
                  {availableMedia.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) updateStat(idx, { iconUrl: e.target.value });
                      }}
                      className={inputCls}
                    >
                      <option value="">-- Chọn icon từ Thư viện Media --</option>
                      {availableMedia
                        .filter((m) => Boolean(m.publicUrl))
                        .map((m) => (
                          <option key={m.id} value={m.publicUrl || ""}>
                            {m.originalFilename || m.publicUrl}
                          </option>
                        ))}
                    </select>
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={st.highlightGold !== false}
                        onChange={(e) => updateStat(idx, { highlightGold: e.target.checked })}
                        className="w-3.5 h-3.5 accent-primary"
                      />
                      <span>Con số màu nhấn</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(st.subLabelGold)}
                        onChange={(e) => updateStat(idx, { subLabelGold: e.target.checked })}
                        className="w-3.5 h-3.5 accent-primary"
                      />
                      <span>Mô tả dưới màu nhấn</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Triết lý rang */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle("philosophy")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold hover:bg-muted/40 cursor-pointer"
        >
          <span>2. Khung Triết lý rang</span>
          {openSec === "philosophy" ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
        {openSec === "philosophy" && (
          <div className="p-3 pt-2 border-t border-border space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Tiêu đề dòng 1
                </label>
                <input
                  type="text"
                  value={ed.philosophyTitleLine1 || ""}
                  onChange={(e) => updateEditorial({ philosophyTitleLine1: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Tiêu đề dòng 2 (nhấn vàng)
                </label>
                <input
                  type="text"
                  value={ed.philosophyTitleLine2 || ""}
                  onChange={(e) => updateEditorial({ philosophyTitleLine2: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Nội dung triết lý (mỗi dòng 1 đoạn)
              </label>
              <textarea
                rows={4}
                value={arrayToLines(ed.philosophyParagraphs)}
                onChange={(e) =>
                  updateEditorial({ philosophyParagraphs: linesToArray(e.target.value) })
                }
                className={`${inputCls} resize-y`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. Cam kết & Quyền lợi */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle("commitments")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold hover:bg-muted/40 cursor-pointer"
        >
          <span>3. Cam kết chất lượng & Quyền lợi khách hàng</span>
          {openSec === "commitments" ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
        {openSec === "commitments" && (
          <div className="p-3 pt-2 border-t border-border space-y-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Tiêu đề Cam kết
              </label>
              <input
                type="text"
                value={ed.commitmentsTitle || ""}
                onChange={(e) => updateEditorial({ commitmentsTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Cam kết mở (mỗi dòng 1 ý)
              </label>
              <textarea
                rows={3}
                value={arrayToLines(ed.openCommitments)}
                onChange={(e) =>
                  updateEditorial({ openCommitments: linesToArray(e.target.value) })
                }
                className={`${inputCls} resize-y`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Cam kết trong khung viền (mỗi dòng 1 ý)
              </label>
              <textarea
                rows={3}
                value={arrayToLines(ed.boxedCommitments)}
                onChange={(e) =>
                  updateEditorial({ boxedCommitments: linesToArray(e.target.value) })
                }
                className={`${inputCls} resize-y`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Tiêu đề Quyền lợi khách hàng
              </label>
              <input
                type="text"
                value={ed.benefitsTitle || ""}
                onChange={(e) => updateEditorial({ benefitsTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Các dòng quyền lợi (mỗi dòng 1 ý)
              </label>
              <textarea
                rows={3}
                value={arrayToLines(ed.benefitLines)}
                onChange={(e) => updateEditorial({ benefitLines: linesToArray(e.target.value) })}
                className={`${inputCls} resize-y`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Hình ảnh */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle("images")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold hover:bg-muted/40 cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
            <span>4. Hình ảnh nền & Minh họa (9 ảnh)</span>
          </span>
          {openSec === "images" ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
        {openSec === "images" && (
          <div className="p-3 pt-2 border-t border-border space-y-2.5">
            {imageFields.map((field) => {
              const val = (ed[field.key] as string | undefined) || "";
              const previewUrl = resolveMediaUrl(val);
              return (
                <div key={field.key} className="space-y-1">
                  <label className="block text-[10px] font-semibold text-muted-foreground">
                    {field.label}
                  </label>
                  <div className="flex items-center gap-2">
                    {previewUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={previewUrl}
                        alt={field.label}
                        className="w-10 h-10 rounded-md object-cover border border-border shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0 space-y-1">
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => updateEditorial({ [field.key]: e.target.value })}
                        className={`${inputCls} font-mono`}
                      />
                      {availableMedia.length > 0 && (
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) updateEditorial({ [field.key]: e.target.value });
                          }}
                          className={inputCls}
                        >
                          <option value="">-- Chọn từ Thư viện Media --</option>
                          {availableMedia
                            .filter((m) => Boolean(m.publicUrl))
                            .map((m) => (
                              <option key={m.id} value={m.publicUrl || ""}>
                                {m.originalFilename || m.publicUrl}
                              </option>
                            ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {/* 5. Nhãn bảng giá, Bố cục & Màu sắc */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle("layout")}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold hover:bg-muted/40 cursor-pointer"
        >
          <span>5. Nhãn bảng giá, Ẩn/Hiện Section & Màu sắc</span>
          {openSec === "layout" ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
        {openSec === "layout" && (
          <div className="p-3 pt-2 border-t border-border space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Tiêu đề cột 1 bảng giá
                </label>
                <input
                  type="text"
                  value={ed.colCoffeeLabel ?? "LOẠI CÀ PHÊ"}
                  onChange={(e) => updateEditorial({ colCoffeeLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Tiêu đề cột 2 bảng giá
                </label>
                <input
                  type="text"
                  value={ed.colDescLabel ?? "MÔ TẢ"}
                  onChange={(e) => updateEditorial({ colDescLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Gợi ý vuốt bảng giá trên điện thoại
              </label>
              <input
                type="text"
                value={ed.mobileSwipeHint ?? "Vuốt phải xem bảng giá →"}
                onChange={(e) => updateEditorial({ mobileSwipeHint: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-border/60">
              <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
                <span className="block">Màu nhấn vàng</span>
                <input
                  type="color"
                  value={ed.accentColor || "#eaa137"}
                  onChange={(e) => updateEditorial({ accentColor: e.target.value })}
                  className="w-full h-8 rounded cursor-pointer border border-input bg-transparent"
                />
              </label>
              <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
                <span className="block">Màu nền cột chính</span>
                <input
                  type="color"
                  value={ed.columnBgColor || "#0f0f0f"}
                  onChange={(e) => updateEditorial({ columnBgColor: e.target.value })}
                  className="w-full h-8 rounded cursor-pointer border border-input bg-transparent"
                />
              </label>
              <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
                <span className="block">Màu nền ngoài</span>
                <input
                  type="color"
                  value={ed.pageBgColor || "#ffffff"}
                  onChange={(e) => updateEditorial({ pageBgColor: e.target.value })}
                  className="w-full h-8 rounded cursor-pointer border border-input bg-transparent"
                />
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Độ rộng cột nội dung ({ed.maxWidthPx || 1140}px)
              </label>
              <input
                type="range"
                min={840}
                max={1400}
                step={20}
                value={ed.maxWidthPx || 1140}
                onChange={(e) => updateEditorial({ maxWidthPx: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            <div className="pt-2 border-t border-border/60 space-y-2">
              <div className="text-[11px] font-bold text-foreground">
                Bật / Tắt từng khu vực trên trang
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {(
                  [
                    { key: "showIntro", label: "1. Đoạn giới thiệu" },
                    { key: "showCircleStats", label: "2. Ảnh tròn & 3 Chỉ số" },
                    { key: "showPhilosophy", label: "3. Khung Triết lý rang" },
                    { key: "showPricing", label: "4. Bảng báo giá" },
                    { key: "showPackaging", label: "5. Ảnh 5 gói cà phê" },
                    { key: "showCommitments", label: "6. Cam kết chất lượng" },
                    { key: "showHarvest", label: "7. Cặp ảnh thu hoạch" },
                    { key: "showBenefits", label: "8. Quyền lợi khách hàng" },
                    { key: "showDecoRings", label: "Vòng cung nét đứt trang trí" },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-2 text-xs text-foreground cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={ed[item.key] !== false}
                      onChange={(e) => updateEditorial({ [item.key]: e.target.checked })}
                      className="w-3.5 h-3.5 accent-primary"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
