"use client";

import { useState } from "react";
import { Award } from "lucide-react";
import {
  DEFAULT_FRANCHISE_CONTENT,
  type FranchiseEditorialContent,
  type FranchiseEditorialPayload,
} from "@/features/renderer/blocks/franchise-editorial";
import { resolveMediaUrl } from "@/features/renderer/media";

interface FranchiseEditorialEditorProps {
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

export function FranchiseEditorialEditor({
  payload,
  updatePayload,
  availableMedia = [],
}: FranchiseEditorialEditorProps) {
  const p = payload as FranchiseEditorialPayload;
  const c: Required<FranchiseEditorialContent> = {
    ...DEFAULT_FRANCHISE_CONTENT,
    ...(p.content || {}),
  };

  const [tab, setTab] = useState<"hero" | "vision" | "support" | "steps" | "images">("hero");

  const updateContent = (patch: Partial<FranchiseEditorialContent>) => {
    updatePayload({ content: { ...(p.content || {}), ...patch } });
  };

  const labelCls = "block text-[11px] font-medium text-muted-foreground mb-1.5";
  const inputCls =
    "w-full px-3 py-2 text-[13px] rounded-xl border border-input/90 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all";
  const textareaCls = `${inputCls} leading-relaxed resize-y`;

  const imageSlots: Array<{ key: keyof FranchiseEditorialPayload; label: string }> = [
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
            { id: "hero", label: "1. Hero & Triết lý" },
            { id: "vision", label: "2. Tầm nhìn & Khó khăn" },
            { id: "support", label: "3. Hỗ trợ & Đối tác" },
            { id: "steps", label: "4. 6 Bước & Dịch vụ" },
            { id: "images", label: "5. Hình ảnh" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === t.id
                ? "bg-foreground text-background shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Mức giá</label>
              <input
                type="text"
                value={c.philosophyPrice}
                onChange={(e) => updateContent({ philosophyPrice: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Diện tích</label>
              <input
                type="text"
                value={c.philosophyArea}
                onChange={(e) => updateContent({ philosophyArea: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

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
        </div>
      )}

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
            {c.challenges.map((ch, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-2"
              >
                <div className="text-[11px] font-bold text-foreground">Khó khăn #{idx + 1}</div>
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
            <label className={labelCls}>7 Quyền lợi Gờ hỗ trợ (mỗi dòng 1 mục)</label>
            <textarea
              rows={7}
              value={c.supportBenefits.join("\n")}
              onChange={(e) => updateContent({ supportBenefits: linesToArray(e.target.value) })}
              className={textareaCls}
            />
          </div>
          <div>
            <label className={labelCls}>Yêu cầu với đối tác (mỗi dòng 1 ý)</label>
            <textarea
              rows={4}
              value={c.partnerReqs.join("\n")}
              onChange={(e) => updateContent({ partnerReqs: linesToArray(e.target.value) })}
              className={textareaCls}
            />
          </div>
          <div>
            <label className={labelCls}>Ràng buộc (mỗi dòng 1 ý)</label>
            <textarea
              rows={5}
              value={c.constraints.join("\n")}
              onChange={(e) => updateContent({ constraints: linesToArray(e.target.value) })}
              className={textareaCls}
            />
          </div>
        </div>
      )}

      {tab === "steps" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-foreground">6 Bước hợp tác</div>
            {c.steps.map((st, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-2"
              >
                <div className="text-[11px] font-bold text-foreground">Bước {st.num}</div>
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

          <div className="space-y-3">
            <div className="text-xs font-bold text-foreground">4 Nhóm Dịch vụ hỗ trợ</div>
            {c.supportServices.map((grp, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-border/70 bg-muted/15 space-y-2"
              >
                <input
                  type="text"
                  value={grp.title}
                  onChange={(e) => {
                    const next = c.supportServices.map((item, i) =>
                      i === idx ? { ...item, title: e.target.value } : item
                    );
                    updateContent({ supportServices: next });
                  }}
                  className={`${inputCls} font-semibold`}
                />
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

      {tab === "images" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          {imageSlots.map((slot) => {
            const val = (p[slot.key] as string | undefined) || "";
            const previewUrl = resolveMediaUrl(val);
            return (
              <div
                key={slot.key}
                className="space-y-1.5 pb-3 border-b border-border/60 last:border-0 last:pb-0"
              >
                <label className={labelCls}>{slot.label}</label>
                <div className="flex items-center gap-3">
                  {previewUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={previewUrl}
                      alt={slot.label}
                      className="w-12 h-12 rounded-xl object-cover border border-border shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => updatePayload({ [slot.key]: e.target.value })}
                      className={`${inputCls} font-mono text-xs`}
                    />
                    {availableMedia.length > 0 && (
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) updatePayload({ [slot.key]: e.target.value });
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
  );
}
