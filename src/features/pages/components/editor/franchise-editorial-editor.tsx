"use client";

import { useState } from "react";
import { Award, Plus, Trash2 } from "lucide-react";
import type { PreviewFocusTarget } from "@/features/renderer/types";
import { scrollPreviewToSection } from "./preview-focus";
import {
  DEFAULT_FRANCHISE_CONTENT,
  type FranchiseEditorialContent,
  type FranchiseEditorialPayload,
  type FranchiseSectionVisibility,
  type FranchiseTocGroup,
} from "@/features/renderer/blocks/franchise-editorial";
import { MediaPickerField } from "@/components/admin/media-picker-field";

interface FranchiseEditorialEditorProps {
  payload: Record<string, unknown>;
  updatePayload: (patch: Record<string, unknown>) => void;
  availableMedia?: {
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

function linesToArray(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function FranchiseEditorialEditor({
  payload,
  updatePayload,
  availableMedia = [],
  onMediaAdded,
  focusTarget,
}: FranchiseEditorialEditorProps) {
  const p = payload as FranchiseEditorialPayload;
  const c: Required<FranchiseEditorialContent> = {
    ...DEFAULT_FRANCHISE_CONTENT,
    ...(p.content || {}),
    visibility: {
      ...DEFAULT_FRANCHISE_CONTENT.visibility,
      ...(p.content?.visibility || {}),
    },
  };
  const vis = c.visibility;

  const [tab, setTab] = useState<
    "hero" | "philosophy" | "vision" | "support" | "steps" | "media"
  >("hero");
  const [showDecoImages, setShowDecoImages] = useState(false);
  const [lastFocusToken, setLastFocusToken] = useState(0);

  if (focusTarget?.token && focusTarget.token !== lastFocusToken) {
    setLastFocusToken(focusTarget.token);
    const sec = focusTarget.section;
    if (
      sec === "hero" ||
      sec === "philosophy" ||
      sec === "vision" ||
      sec === "support" ||
      sec === "steps" ||
      sec === "media"
    ) {
      setTab(sec);
    }
  }

  const updateContent = (patch: Partial<FranchiseEditorialContent>) => {
    updatePayload({ content: { ...(p.content || {}), ...patch } });
  };

  const updateVis = (key: keyof FranchiseSectionVisibility, val: boolean) => {
    updateContent({ visibility: { ...vis, [key]: val } });
  };

  const labelCls = "block text-[11px] font-medium text-muted-foreground mb-1.5";
  const inputCls =
    "w-full px-3 py-2 text-[13px] rounded-xl border border-input/90 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all";
  const textareaCls = `${inputCls} leading-relaxed resize-y`;

  const mainImageSlots: Array<{ key: keyof FranchiseEditorialPayload; label: string }> = [
    { key: "heroBgUrl", label: "Ảnh nền Hero (hạt rang)" },
    { key: "heroCupsUrl", label: "Ảnh tròn Hero (2 ly cà phê)" },
    { key: "icedCupsUrl", label: "Ảnh tròn Triết lý (2 ly cà phê đá)" },
    { key: "founderPhotoUrl", label: "Ảnh tròn Nhà sáng lập (Tầm nhìn)" },
    { key: "achievementsGraphicUrl", label: "Biểu đồ 4 vòng tròn Thành quả" },
    { key: "interiorLeftUrl", label: "Ảnh không gian quán trái" },
    { key: "interiorRightUrl", label: "Ảnh không gian quán phải" },
    { key: "teamMeetingBgUrl", label: "Ảnh nền Tóm tắt dịch vụ (đội ngũ)" },
    { key: "serviceTableGraphicUrl", label: "Bảng so sánh Gờ & Đối tác" },
    { key: "baristaPortraitUrl", label: "Ảnh pha chế dọc (Yêu cầu & Ràng buộc)" },
    { key: "feesVennGraphicUrl", label: "Biểu đồ 3 vòng tròn Các mức phí" },
    { key: "roasterRedApronUrl", label: "Ảnh thợ rang tạp dề đỏ (Dịch vụ hỗ trợ)" },
  ];

  const decoImageSlots: Array<{ key: keyof FranchiseEditorialPayload; label: string }> = [
    { key: "heroGoldOrbUrl", label: "Quả cầu vàng trang trí Hero" },
    { key: "tocBgUrl", label: "Ảnh nền Section Mục lục" },
    { key: "trietLyBgUrl", label: "Ảnh nền góc trái Triết lý" },
    { key: "drinkCoffeeIconUrl", label: "Icon đồ uống 1 (Cà phê)" },
    { key: "drinkTeaIconUrl", label: "Icon đồ uống 2 (Trà)" },
    { key: "drinkYogurtIconUrl", label: "Icon đồ uống 3 (Yogurt)" },
    { key: "roasteryOperatorBgUrl", label: "Ảnh nền Tầm nhìn & Thành quả" },
    { key: "quoteMarksUrl", label: "Ảnh dấu ngoặc kép Tầm nhìn" },
    { key: "pensivePortraitUrl", label: "Ảnh chân dung trắng đen (Khó khăn)" },
    { key: "goLogoWordmarkUrl", label: "Logo chữ Gờ Càfê (Hỗ trợ)" },
    { key: "rangBuocHeaderUrl", label: "Ảnh tiêu đề Ràng buộc (để trống = dùng chữ)" },
    { key: "coffeeScoopCircleUrl", label: "Ảnh tròn hạt cà phê (Các bước hợp tác)" },
    { key: "darkTextureBgUrl", label: "Ảnh nền tối (Mức phí & Dịch vụ)" },
  ];

  const sectionToggles: Array<{ key: keyof FranchiseSectionVisibility; label: string }> = [
    { key: "hero", label: "1. Banner Hero" },
    { key: "toc", label: "2. Mục lục" },
    { key: "philosophy", label: "3. Triết lý kinh doanh" },
    { key: "vision", label: "4a. Tầm nhìn" },
    { key: "achievements", label: "4b. Thành quả" },
    { key: "interior", label: "5a. Cặp ảnh không gian" },
    { key: "challenges", label: "5b. Khó khăn khởi nghiệp" },
    { key: "support", label: "6. Gờ hỗ trợ được gì" },
    { key: "serviceTable", label: "7. Tóm tắt dịch vụ" },
    { key: "partner", label: "8a. Yêu cầu & Ràng buộc" },
    { key: "steps", label: "8b. Các bước hợp tác" },
    { key: "fees", label: "9a. Các mức phí" },
    { key: "services", label: "9b. Dịch vụ hỗ trợ" },
  ];

  const renderImageSlot = (slot: { key: keyof FranchiseEditorialPayload; label: string }) => {
    const val = (p[slot.key] as string | undefined) || "";
    return (
      <div
        key={slot.key}
        className="pb-3 border-b border-border/60 last:border-0 last:pb-0"
      >
        <MediaPickerField
          label={slot.label}
          mediaUrl={val || null}
          availableMedia={availableMedia}
          onMediaAdded={onMediaAdded}
          onChange={(_mId, mUrl) => updatePayload({ [slot.key]: mUrl || "" })}
        />
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-2xl border border-border/80 bg-muted/30 flex items-center gap-2 text-[13px] font-bold text-foreground">
        <Award className="w-4 h-4 text-amber-600" />
        <span>Quản lý toàn bộ nội dung trang Nhượng quyền</span>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-muted/40 border border-border/70">
        {(
          [
            { id: "hero", label: "1. Hero & Mục lục" },
            { id: "philosophy", label: "2. Triết lý" },
            { id: "vision", label: "3. Tầm nhìn & Khó khăn" },
            { id: "support", label: "4. Hỗ trợ & Đối tác" },
            { id: "steps", label: "5. Bước & Dịch vụ" },
            { id: "media", label: "6. Ảnh & Bố cục" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              scrollPreviewToSection(t.id);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === t.id
                ? "bg-foreground text-background shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: HERO & MỤC LỤC */}
      {tab === "hero" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nhãn nhỏ Hero</label>
              <input
                type="text"
                value={c.heroEyebrow}
                onChange={(e) => updateContent({ heroEyebrow: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Phụ đề Hero</label>
              <input
                type="text"
                value={c.heroSubtitle}
                onChange={(e) => updateContent({ heroSubtitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Tiêu đề lớn dòng 1</label>
              <input
                type="text"
                value={c.heroTitleLine1}
                onChange={(e) => updateContent({ heroTitleLine1: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Tiêu đề lớn dòng 2</label>
              <input
                type="text"
                value={c.heroTitleLine2}
                onChange={(e) => updateContent({ heroTitleLine2: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <hr className="border-border/60" />

          <div>
            <label className={labelCls}>Tiêu đề phần Mục lục</label>
            <input
              type="text"
              value={c.tocTitle}
              onChange={(e) => updateContent({ tocTitle: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">
                Các nhóm Mục lục ({c.tocGroups.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateContent({
                    tocGroups: [
                      ...c.tocGroups,
                      {
                        num: String(c.tocGroups.length + 1),
                        title: "Nhóm mới",
                        links: [{ label: "MỤC MỚI", href: "#triet-ly" }],
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm nhóm</span>
              </button>
            </div>

            {c.tocGroups.map((grp: FranchiseTocGroup, gIdx: number) => (
              <div
                key={gIdx}
                className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={grp.num}
                    onChange={(e) => {
                      const next = c.tocGroups.map((g, i) =>
                        i === gIdx ? { ...g, num: e.target.value } : g
                      );
                      updateContent({ tocGroups: next });
                    }}
                    placeholder="Số"
                    className="w-14 px-2.5 py-1.5 text-xs font-bold rounded-lg border border-input bg-background text-center"
                  />
                  <input
                    type="text"
                    value={grp.title}
                    onChange={(e) => {
                      const next = c.tocGroups.map((g, i) =>
                        i === gIdx ? { ...g, title: e.target.value } : g
                      );
                      updateContent({ tocGroups: next });
                    }}
                    placeholder="Tên nhóm mục lục"
                    className={`${inputCls} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateContent({
                        tocGroups: c.tocGroups.filter((_, i) => i !== gIdx),
                      })
                    }
                    className="p-1.5 text-muted-foreground hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div>
                  <label className="block text-[10px] text-muted-foreground mb-1">
                    Các liên kết (mỗi dòng dạng: <code>NHÃN | #anchor</code>)
                  </label>
                  <textarea
                    rows={Math.max(2, grp.links.length)}
                    value={grp.links.map((lk) => `${lk.label} | ${lk.href}`).join("\n")}
                    onChange={(e) => {
                      const links = e.target.value
                        .split(/\r?\n/)
                        .map((line) => line.trim())
                        .filter(Boolean)
                        .map((line) => {
                          const [label, href] = line.split("|").map((s) => s.trim());
                          return { label: label || line, href: href || "#" };
                        });
                      const next = c.tocGroups.map((g, i) =>
                        i === gIdx ? { ...g, links } : g
                      );
                      updateContent({ tocGroups: next });
                    }}
                    className={`${textareaCls} font-mono text-xs`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TRIẾT LÝ KINH DOANH */}
      {tab === "philosophy" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tiêu đề khu vực (dòng 1)</label>
              <input
                type="text"
                value={c.philosophyHeadingLine1}
                onChange={(e) => updateContent({ philosophyHeadingLine1: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Tiêu đề khu vực (dòng 2)</label>
              <input
                type="text"
                value={c.philosophyHeadingLine2}
                onChange={(e) => updateContent({ philosophyHeadingLine2: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <hr className="border-border/60" />

          <div>
            <label className={labelCls}>Triết lý 1 — Tiêu đề</label>
            <input
              type="text"
              value={c.philosophyCol1Title}
              onChange={(e) => updateContent({ philosophyCol1Title: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Triết lý 1 — Nội dung (mỗi dòng 1 đoạn)</label>
            <textarea
              rows={3}
              value={c.philosophyCol1Body.join("\n")}
              onChange={(e) => updateContent({ philosophyCol1Body: linesToArray(e.target.value) })}
              className={textareaCls}
            />
          </div>

          {/* Hộp thông số 1 */}
          <div className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-3">
            <div className="text-xs font-bold text-foreground">Hộp thông số 1 (Giá, Không gian, Diện tích)</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Nhãn 1</label>
                <input
                  type="text"
                  value={c.labelPrice}
                  onChange={(e) => updateContent({ labelPrice: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Giá trị 1 (Mức giá)</label>
                <input
                  type="text"
                  value={c.philosophyPrice}
                  onChange={(e) => updateContent({ philosophyPrice: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Nhãn 2</label>
                <input
                  type="text"
                  value={c.labelArea}
                  onChange={(e) => updateContent({ labelArea: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Giá trị 2 (Diện tích)</label>
                <input
                  type="text"
                  value={c.philosophyArea}
                  onChange={(e) => updateContent({ philosophyArea: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Nhãn Không gian</label>
              <input
                type="text"
                value={c.labelSpace}
                onChange={(e) => updateContent({ labelSpace: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Danh sách đặc điểm Không gian (mỗi dòng 1 ý)</label>
              <textarea
                rows={4}
                value={c.philosophySpaces.join("\n")}
                onChange={(e) => updateContent({ philosophySpaces: linesToArray(e.target.value) })}
                className={textareaCls}
              />
            </div>
          </div>

          <hr className="border-border/60" />

          <div>
            <label className={labelCls}>Triết lý 2 — Tiêu đề</label>
            <input
              type="text"
              value={c.philosophyCol2Title}
              onChange={(e) => updateContent({ philosophyCol2Title: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Triết lý 2 — Nội dung (mỗi dòng 1 đoạn)</label>
            <textarea
              rows={3}
              value={c.philosophyCol2Body.join("\n")}
              onChange={(e) => updateContent({ philosophyCol2Body: linesToArray(e.target.value) })}
              className={textareaCls}
            />
          </div>

          {/* Hộp thông số 2 */}
          <div className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-3">
            <div className="text-xs font-bold text-foreground">Hộp thông số 2 (Thức uống, Khách hàng, Địa điểm)</div>
            <div>
              <label className={labelCls}>Nhãn Thức uống chủ đạo</label>
              <input
                type="text"
                value={c.labelDrinks}
                onChange={(e) => updateContent({ labelDrinks: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className={labelCls}>Tên món 1</label>
                <input
                  type="text"
                  value={c.drinkCoffeeLabel}
                  onChange={(e) => updateContent({ drinkCoffeeLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Tên món 2</label>
                <input
                  type="text"
                  value={c.drinkTeaLabel}
                  onChange={(e) => updateContent({ drinkTeaLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Tên món 3</label>
                <input
                  type="text"
                  value={c.drinkYogurtLabel}
                  onChange={(e) => updateContent({ drinkYogurtLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Nhãn Khách hàng</label>
                <input
                  type="text"
                  value={c.labelCustomers}
                  onChange={(e) => updateContent({ labelCustomers: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Nội dung Khách hàng</label>
                <input
                  type="text"
                  value={c.philosophyCustomers}
                  onChange={(e) => updateContent({ philosophyCustomers: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Nhãn Địa điểm mở</label>
                <input
                  type="text"
                  value={c.labelLocation}
                  onChange={(e) => updateContent({ labelLocation: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Nội dung Địa điểm mở</label>
                <input
                  type="text"
                  value={c.philosophyLocation}
                  onChange={(e) => updateContent({ philosophyLocation: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TẦM NHÌN, THÀNH QUẢ & KHÓ KHĂN */}
      {tab === "vision" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div>
            <label className={labelCls}>Trích dẫn Tầm nhìn</label>
            <textarea
              rows={3}
              value={c.visionQuote}
              onChange={(e) => updateContent({ visionQuote: e.target.value })}
              className={textareaCls}
            />
          </div>
          <div>
            <label className={labelCls}>Nội dung vòng tròn vàng (Tầm nhìn)</label>
            <textarea
              rows={3}
              value={c.visionBadge}
              onChange={(e) => updateContent({ visionBadge: e.target.value })}
              className={textareaCls}
            />
          </div>
          <div>
            <label className={labelCls}>Tiêu đề lớn Thành quả</label>
            <input
              type="text"
              value={c.achievementsTitle}
              onChange={(e) => updateContent({ achievementsTitle: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.04] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-foreground">
                4 vòng tròn Thành quả (sửa chữ &amp; số trực tiếp)
              </span>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(c.achievementsUseImage)}
                  onChange={(e) => updateContent({ achievementsUseImage: e.target.checked })}
                />
                Dùng ảnh PNG cũ
              </label>
            </div>
            {!c.achievementsUseImage && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {c.achievementCircles.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl border border-border/70 bg-background/90 space-y-1.5"
                  >
                    <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                      Vòng tròn #{idx + 1}
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                        Dòng chữ phía trên (tuỳ chọn)
                      </label>
                      <textarea
                        rows={2}
                        value={item.before || ""}
                        onChange={(e) => {
                          const next = c.achievementCircles.map((it, i) =>
                            i === idx ? { ...it, before: e.target.value } : it
                          );
                          updateContent({ achievementCircles: next });
                        }}
                        className={textareaCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                        Số / chữ nổi bật màu vàng
                      </label>
                      <input
                        type="text"
                        value={item.highlight || ""}
                        onChange={(e) => {
                          const next = c.achievementCircles.map((it, i) =>
                            i === idx ? { ...it, highlight: e.target.value } : it
                          );
                          updateContent({ achievementCircles: next });
                        }}
                        placeholder="VD: 34, 10, top 1/2/3, 4.6/5"
                        className={`${inputCls} font-semibold`}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                        Dòng chữ phía dưới
                      </label>
                      <textarea
                        rows={2}
                        value={item.after || ""}
                        onChange={(e) => {
                          const next = c.achievementCircles.map((it, i) =>
                            i === idx ? { ...it, after: e.target.value } : it
                          );
                          updateContent({ achievementCircles: next });
                        }}
                        className={textareaCls}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <hr className="border-border/60" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tiêu đề Khó khăn (dòng 1)</label>
              <input
                type="text"
                value={c.challengesHeading1}
                onChange={(e) => updateContent({ challengesHeading1: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Tiêu đề Khó khăn (dòng 2)</label>
              <input
                type="text"
                value={c.challengesHeading2}
                onChange={(e) => updateContent({ challengesHeading2: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">
                Danh sách Khó khăn ({c.challenges.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateContent({
                    challenges: [
                      ...c.challenges,
                      { lead: "KHÔNG", rest: " có kinh nghiệm vận hành.", detail: "" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm mục</span>
              </button>
            </div>
            {c.challenges.map((ch, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-foreground">Khó khăn #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateContent({ challenges: c.challenges.filter((_, i) => i !== idx) })
                    }
                    className="p-1 text-muted-foreground hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={`${ch.lead}${ch.rest}`}
                  onChange={(e) => {
                    const val = e.target.value;
                    const next = c.challenges.map((item, i) =>
                      i === idx
                        ? {
                            ...item,
                            lead: val.startsWith("KHÔNG") ? "KHÔNG" : "",
                            rest: val.startsWith("KHÔNG") ? val.slice(5) : val,
                          }
                        : item
                    );
                    updateContent({ challenges: next });
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={ch.detail}
                  placeholder="Giải thích thêm (tùy chọn)"
                  onChange={(e) => {
                    const next = c.challenges.map((item, i) =>
                      i === idx ? { ...item, detail: e.target.value } : item
                    );
                    updateContent({ challenges: next });
                  }}
                  className={inputCls}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: HỖ TRỢ, YÊU CẦU & RÀNG BUỘC */}
      {tab === "support" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div>
            <label className={labelCls}>Tiêu đề phần Hỗ trợ (cạnh logo Gờ)</label>
            <input
              type="text"
              value={c.supportHeading}
              onChange={(e) => updateContent({ supportHeading: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Các quyền lợi Gờ hỗ trợ (mỗi dòng 1 mục)</label>
            <textarea
              rows={7}
              value={c.supportBenefits.join("\n")}
              onChange={(e) => updateContent({ supportBenefits: linesToArray(e.target.value) })}
              className={textareaCls}
            />
          </div>

          <hr className="border-border/60" />

          <div>
            <label className={labelCls}>Tiêu đề Yêu cầu với đối tác</label>
            <input
              type="text"
              value={c.partnerReqTitle}
              onChange={(e) => updateContent({ partnerReqTitle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Nội dung Yêu cầu với đối tác (mỗi dòng 1 ý)</label>
            <textarea
              rows={4}
              value={c.partnerReqs.join("\n")}
              onChange={(e) => updateContent({ partnerReqs: linesToArray(e.target.value) })}
              className={textareaCls}
            />
          </div>

          <hr className="border-border/60" />

          <div>
            <label className={labelCls}>Tiêu đề Ràng buộc (khi không dùng ảnh tiêu đề)</label>
            <input
              type="text"
              value={c.constraintsTitle}
              onChange={(e) => updateContent({ constraintsTitle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Nội dung Ràng buộc (mỗi dòng 1 ý)</label>
            <textarea
              rows={5}
              value={c.constraints.join("\n")}
              onChange={(e) => updateContent({ constraints: linesToArray(e.target.value) })}
              className={textareaCls}
            />
          </div>
        </div>
      )}

      {/* TAB 5: CÁC BƯỚC, MỨC PHÍ & DỊCH VỤ */}
      {tab === "steps" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tiêu đề Các bước (dòng 1)</label>
              <input
                type="text"
                value={c.stepsHeadingLine1}
                onChange={(e) => updateContent({ stepsHeadingLine1: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Tiêu đề Các bước (dòng 2)</label>
              <input
                type="text"
                value={c.stepsHeadingLine2}
                onChange={(e) => updateContent({ stepsHeadingLine2: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">
                Các bước hợp tác ({c.steps.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateContent({
                    steps: [
                      ...c.steps,
                      { num: String(c.steps.length + 1), title: "Bước mới", sub: "" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm bước</span>
              </button>
            </div>
            {c.steps.map((st, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-foreground">Bước</span>
                    <input
                      type="text"
                      value={st.num}
                      onChange={(e) => {
                        const next = c.steps.map((item, i) =>
                          i === idx ? { ...item, num: e.target.value } : item
                        );
                        updateContent({ steps: next });
                      }}
                      className="w-12 px-2 py-0.5 text-xs font-bold rounded-md border border-input bg-background text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => updateContent({ steps: c.steps.filter((_, i) => i !== idx) })}
                    className="p-1 text-muted-foreground hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={st.title}
                  onChange={(e) => {
                    const next = c.steps.map((item, i) =>
                      i === idx ? { ...item, title: e.target.value } : item
                    );
                    updateContent({ steps: next });
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={st.sub}
                  placeholder="Mô tả phụ (tùy chọn)"
                  onChange={(e) => {
                    const next = c.steps.map((item, i) =>
                      i === idx ? { ...item, sub: e.target.value } : item
                    );
                    updateContent({ steps: next });
                  }}
                  className={inputCls}
                />
              </div>
            ))}
          </div>

          <hr className="border-border/60" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tiêu đề Các mức phí</label>
              <input
                type="text"
                value={c.feesTitle}
                onChange={(e) => updateContent({ feesTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Tiêu đề Dịch vụ hỗ trợ</label>
              <input
                type="text"
                value={c.servicesTitle}
                onChange={(e) => updateContent({ servicesTitle: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.04] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-foreground">
                3 vòng tròn Các mức phí (sửa nhãn &amp; số liệu trực tiếp)
              </span>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(c.feesUseImage)}
                  onChange={(e) => updateContent({ feesUseImage: e.target.checked })}
                />
                Dùng ảnh PNG cũ
              </label>
            </div>
            {!c.feesUseImage && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {c.feeCircles.map((fc, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl border border-border/70 bg-background/90 space-y-1.5"
                  >
                    <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                      Vòng #{idx + 1}
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                        Nhãn mô tả
                      </label>
                      <input
                        type="text"
                        value={fc.label || ""}
                        onChange={(e) => {
                          const next = c.feeCircles.map((it, i) =>
                            i === idx ? { ...it, label: e.target.value } : it
                          );
                          updateContent({ feeCircles: next });
                        }}
                        placeholder="VD: Đầu tư ban đầu"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-muted-foreground mb-0.5">
                        Số liệu màu vàng
                      </label>
                      <input
                        type="text"
                        value={fc.value || ""}
                        onChange={(e) => {
                          const next = c.feeCircles.map((it, i) =>
                            i === idx ? { ...it, value: e.target.value } : it
                          );
                          updateContent({ feeCircles: next });
                        }}
                        placeholder="VD: 400-600 triệu"
                        className={`${inputCls} font-semibold`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">
                Nhóm Dịch vụ hỗ trợ ({c.supportServices.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateContent({
                    supportServices: [
                      ...c.supportServices,
                      { title: "Nhóm dịch vụ mới", items: ["Hạng mục hỗ trợ 1"] },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm nhóm</span>
              </button>
            </div>
            {c.supportServices.map((grp, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={grp.title}
                    onChange={(e) => {
                      const next = c.supportServices.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item
                      );
                      updateContent({ supportServices: next });
                    }}
                    className={`${inputCls} font-semibold flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateContent({
                        supportServices: c.supportServices.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 text-muted-foreground hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={grp.items.join("\n")}
                  onChange={(e) => {
                    const next = c.supportServices.map((item, i) =>
                      i === idx ? { ...item, items: linesToArray(e.target.value) } : item
                    );
                    updateContent({ supportServices: next });
                  }}
                  className={textareaCls}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: ẢNH (ĐỦ 25 ẢNH) & BỐ CỤC / MÀU SẮC */}
      {tab === "media" && (
        <div className="space-y-4">
          {/* Màu nhấn & Ẩn/Hiện Section */}
          <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-foreground">Màu nhấn thương hiệu</div>
                <p className="text-[11px] text-muted-foreground">
                  Áp dụng cho tiêu đề vàng, viền ảnh, số thứ tự và mốc timeline.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={c.accentColor || "#C19646"}
                  onChange={(e) => updateContent({ accentColor: e.target.value })}
                  className="w-9 h-9 rounded-lg cursor-pointer border border-input bg-transparent"
                />
                <input
                  type="text"
                  value={c.accentColor || "#C19646"}
                  onChange={(e) => updateContent({ accentColor: e.target.value })}
                  className="w-24 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-input bg-background"
                />
              </div>
            </div>

            <hr className="border-border/60" />

            <div>
              <div className="text-xs font-bold text-foreground mb-2">
                Bật / Tắt hiển thị từng phần (13 khu vực)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sectionToggles.map((sec) => (
                  <label
                    key={sec.key}
                    className="flex items-center gap-2 text-xs text-foreground cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={vis[sec.key] !== false}
                      onChange={(e) => updateVis(sec.key, e.target.checked)}
                      className="w-4 h-4 accent-primary rounded"
                    />
                    <span>{sec.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* 12 Ảnh chính */}
          <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
            <div className="text-xs font-bold text-foreground">
              Ảnh chính & Biểu đồ (12 ảnh)
            </div>
            {mainImageSlots.map(renderImageSlot)}
          </div>

          {/* 13 Ảnh nền & Icon trang trí */}
          <div className="rounded-2xl border border-border/80 bg-card overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDecoImages((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-foreground hover:bg-muted/30 cursor-pointer"
            >
              <span>Ảnh nền, Icon & Đồ họa trang trí (13 ảnh)</span>
              <span className="text-primary">{showDecoImages ? "Thu gọn" : "Mở rộng"}</span>
            </button>
            {showDecoImages && (
              <div className="p-4 pt-2 border-t border-border/60 space-y-4">
                {decoImageSlots.map(renderImageSlot)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
