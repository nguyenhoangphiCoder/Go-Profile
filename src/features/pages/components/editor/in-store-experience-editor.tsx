"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Plus, Store, Trash2 } from "lucide-react";
import {
  DEFAULT_BOOKING_POLICY_LINES,
  DEFAULT_INSTORE_HIGHLIGHTS,
  DEFAULT_SEAT_OPTIONS,
  DEFAULT_TIME_OPTIONS,
  type InStoreExperiencePayload,
  type InStoreHighlightCard,
} from "@/features/renderer/blocks/in-store-experience";
import { resolveMediaUrl } from "@/features/renderer/media";

interface InStoreExperienceEditorProps {
  payload: Record<string, unknown>;
  updatePayload: (patch: Record<string, unknown>) => void;
  availableMedia?: {
    id: string;
    originalFilename: string | null;
    publicUrl: string | null;
  }[];
}

export function InStoreExperienceEditor({
  payload,
  updatePayload,
  availableMedia = [],
}: InStoreExperienceEditorProps) {
  const p = payload as InStoreExperiencePayload;
  const [tab, setTab] = useState<"hero" | "cards" | "booking" | "photos" | "layout">("hero");

  const highlights: InStoreHighlightCard[] =
    p.highlights && p.highlights.length > 0 ? p.highlights : DEFAULT_INSTORE_HIGHLIGHTS;
  const policyLines =
    p.bookingPolicyLines && p.bookingPolicyLines.length > 0
      ? p.bookingPolicyLines
      : DEFAULT_BOOKING_POLICY_LINES;

  const updateCard = (idx: number, patch: Partial<InStoreHighlightCard>) => {
    updatePayload({
      highlights: highlights.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  };

  const labelCls = "block text-[11px] font-medium text-muted-foreground mb-1.5";
  const inputCls =
    "w-full px-3 py-2 text-[13px] rounded-xl border border-input/90 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all";

  const photoSlots: Array<{
    key: "heroPhotoUrl" | "galleryLeftUrl" | "galleryRightUrl";
    label: string;
  }> = [
    { key: "heroPhotoUrl", label: "Ảnh không gian chính (bên trái, khổ ngang)" },
    { key: "galleryLeftUrl", label: "Ảnh phụ 1 (ở giữa)" },
    { key: "galleryRightUrl", label: "Ảnh phụ 2 (bên phải)" },
  ];

  return (
    <div className="space-y-4">
      {/* Header banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl border border-border/80 bg-muted/30">
        <div className="text-[13px] font-bold text-foreground flex items-center gap-2">
          <Store className="w-4 h-4 text-amber-600" />
          <span>Trang Tại cửa hàng & Đặt bàn</span>
        </div>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Khách đặt bàn (/admin/leads) →</span>
        </Link>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-muted/40 border border-border/70">
        {(
          [
            { id: "hero", label: "1. Đầu trang & Nút" },
            { id: "cards", label: `2. Thẻ nổi bật (${highlights.length})` },
            { id: "booking", label: "3. Form Đặt bàn" },
            { id: "photos", label: "4. Hình ảnh" },
            { id: "layout", label: "5. Bố cục & Màu" },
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
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-3.5">
          <div>
            <label className={labelCls}>Tiêu đề trang</label>
            <input
              type="text"
              value={p.title || "TẠI CỬA HÀNG"}
              onChange={(e) => updatePayload({ title: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Mô tả giới thiệu ngắn</label>
            <textarea
              rows={3}
              value={p.subtitle || ""}
              onChange={(e) => updatePayload({ subtitle: e.target.value })}
              className={`${inputCls} leading-relaxed resize-y`}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nút 1 (Chính)</label>
              <input
                type="text"
                value={p.ctaPrimaryLabel ?? "Tìm chi nhánh gần bạn"}
                onChange={(e) => updatePayload({ ctaPrimaryLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Link Nút 1</label>
              <input
                type="text"
                value={p.ctaPrimaryHref ?? "/danh-sach-chi-nhanh"}
                onChange={(e) => updatePayload({ ctaPrimaryHref: e.target.value })}
                className={`${inputCls} font-mono text-xs`}
              />
            </div>
            <div>
              <label className={labelCls}>Nút 2 (Phụ)</label>
              <input
                type="text"
                value={p.ctaSecondaryLabel ?? "Xem Menu tại quán"}
                onChange={(e) => updatePayload({ ctaSecondaryLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Link Nút 2</label>
              <input
                type="text"
                value={p.ctaSecondaryHref ?? "/menu"}
                onChange={(e) => updatePayload({ ctaSecondaryHref: e.target.value })}
                className={`${inputCls} font-mono text-xs`}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Nút 3 (Cuộn xuống Đặt bàn)</label>
            <input
              type="text"
              value={p.ctaBookingLabel ?? "Đặt bàn nhóm 15+ khách"}
              onChange={(e) => updatePayload({ ctaBookingLabel: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      )}

      {tab === "cards" && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                updatePayload({
                  highlights: [
                    ...highlights,
                    { icon: "coffee", title: "Điểm nổi bật mới", description: "Mô tả ngắn..." },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm thẻ</span>
            </button>
          </div>
          {highlights.map((card, idx) => (
            <div key={idx} className="p-4 rounded-2xl border border-border/80 bg-card space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground">Thẻ #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updatePayload({ highlights: highlights.filter((_, i) => i !== idx) })
                  }
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Biểu tượng</label>
                  <select
                    value={card.icon || "coffee"}
                    onChange={(e) =>
                      updateCard(idx, {
                        icon: e.target.value as "coffee" | "clock" | "users",
                      })
                    }
                    className={inputCls}
                  >
                    <option value="coffee">Ly cà phê</option>
                    <option value="clock">Đồng hồ</option>
                    <option value="users">Nhóm khách</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Tiêu đề thẻ</label>
                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) => updateCard(idx, { title: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Nội dung mô tả</label>
                <textarea
                  rows={3}
                  value={card.description}
                  onChange={(e) => updateCard(idx, { description: e.target.value })}
                  className={`${inputCls} leading-relaxed resize-y`}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "booking" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>Nhãn nhỏ phía trên</label>
              <input
                type="text"
                value={p.bookingEyebrow ?? "ĐẶT BÀN TRƯỚC"}
                onChange={(e) => updatePayload({ bookingEyebrow: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Tiêu đề khu vực Đặt bàn</label>
              <input
                type="text"
                value={p.bookingTitle ?? "ĐẶT BÀN TẠI CỬA HÀNG"}
                onChange={(e) => updatePayload({ bookingTitle: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Quy định đặt bàn (mỗi dòng 1 câu)</label>
            <textarea
              rows={3}
              value={policyLines.join("\n")}
              onChange={(e) =>
                updatePayload({
                  bookingPolicyLines: e.target.value
                    .split(/\r?\n/)
                    .map((l) => l.trim())
                    .filter(Boolean),
                })
              }
              className={`${inputCls} leading-relaxed resize-y`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>Số tổng đài đặt bàn</label>
              <input
                type="text"
                value={p.hotline || "1900-9246"}
                onChange={(e) => updatePayload({ hotline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Giờ làm việc CSKH</label>
              <input
                type="text"
                value={p.hotlineHours || "7:30 – 16:30"}
                onChange={(e) => updatePayload({ hotlineHours: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Chữ trên nút gửi</label>
            <input
              type="text"
              value={p.bookingSubmitLabel ?? "GỬI YÊU CẦU ĐẶT BÀN"}
              onChange={(e) => updatePayload({ bookingSubmitLabel: e.target.value })}
              className={inputCls}
            />
          </div>

          <hr className="border-border/60" />

          <div className="text-xs font-bold text-foreground">
            Nhãn & Chữ gợi ý bên trong Form Đặt bàn
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nhãn dòng Hotline</label>
              <input
                type="text"
                value={p.hotlineLabel ?? "Số điện thoại đặt bàn:"}
                onChange={(e) => updatePayload({ hotlineLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nhãn dòng Giờ làm việc</label>
              <input
                type="text"
                value={p.hotlineHoursLabel ?? "Giờ làm việc:"}
                onChange={(e) => updatePayload({ hotlineHoursLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Gợi ý ô Họ tên</label>
              <input
                type="text"
                value={p.namePlaceholder ?? "Họ tên (*)"}
                onChange={(e) => updatePayload({ namePlaceholder: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Gợi ý ô Email</label>
              <input
                type="text"
                value={p.emailPlaceholder ?? "Email (*)"}
                onChange={(e) => updatePayload({ emailPlaceholder: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Gợi ý ô Điện thoại</label>
              <input
                type="text"
                value={p.phonePlaceholder ?? "Điện thoại (*)"}
                onChange={(e) => updatePayload({ phonePlaceholder: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Gợi ý ô Chi nhánh</label>
              <input
                type="text"
                value={p.branchPlaceholder ?? "Chi nhánh mong muốn (tùy chọn)"}
                onChange={(e) => updatePayload({ branchPlaceholder: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Tiêu đề mục Ghi chú đặc biệt</label>
            <input
              type="text"
              value={p.specialRequestsLabel ?? "Yêu cầu đặc biệt"}
              onChange={(e) => updatePayload({ specialRequestsLabel: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Gợi ý trong ô Ghi chú đặc biệt</label>
            <input
              type="text"
              value={
                p.specialRequestsPlaceholder ??
                "Ghi chú thêm về chỗ ngồi (có máy lạnh, đậu xe hơi, chuẩn bị trước nước uống...)"
              }
              onChange={(e) => updatePayload({ specialRequestsPlaceholder: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Danh sách mức số khách (phân cách dấu phẩy)</label>
              <textarea
                rows={3}
                value={(p.seatOptions?.length ? p.seatOptions : DEFAULT_SEAT_OPTIONS).join(", ")}
                onChange={(e) =>
                  updatePayload({
                    seatOptions: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className={`${inputCls} resize-y`}
              />
            </div>
            <div>
              <label className={labelCls}>Danh sách khung giờ (phân cách dấu phẩy)</label>
              <textarea
                rows={3}
                value={(p.timeOptions?.length ? p.timeOptions : DEFAULT_TIME_OPTIONS).join(", ")}
                onChange={(e) =>
                  updatePayload({
                    timeOptions: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className={`${inputCls} resize-y`}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>
              Thông báo gửi thành công (hỗ trợ <code>{"{seats}"}</code> và <code>{"{hours}"}</code>)
            </label>
            <textarea
              rows={2}
              value={
                p.successMessage ??
                "Gờ Cafe đã tiếp nhận yêu cầu đặt bàn ({seats}). Bộ phận CSKH sẽ liên hệ xác nhận trong khung giờ {hours}."
              }
              onChange={(e) => updatePayload({ successMessage: e.target.value })}
              className={`${inputCls} resize-y`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nút đặt lại bàn mới</label>
              <input
                type="text"
                value={p.resetButtonLabel ?? "Đặt thêm bàn khác"}
                onChange={(e) => updatePayload({ resetButtonLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Link phụ chân Form (để trống = ẩn)</label>
              <input
                type="text"
                value={p.footerLinkLabel ?? "Bạn đang tìm việc làm tại cửa hàng Gờ Cafe? →"}
                onChange={(e) => updatePayload({ footerLinkLabel: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Đường dẫn của link phụ chân Form</label>
            <input
              type="text"
              value={p.footerLinkHref ?? "/tuyen-dung"}
              onChange={(e) => updatePayload({ footerLinkHref: e.target.value })}
              className={`${inputCls} font-mono text-xs`}
            />
          </div>
        </div>
      )}

      {tab === "photos" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          {photoSlots.map((slot) => {
            const val = p[slot.key] || "";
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
                      className="w-14 h-14 rounded-xl object-cover border border-border shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => updatePayload({ [slot.key]: e.target.value })}
                      placeholder="https://... hoặc chọn từ thư viện"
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
                        <option value="">-- Chọn nhanh từ Thư viện Media --</option>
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
      {tab === "layout" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-foreground">Bật / Tắt từng khu vực</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={p.showCtas !== false}
                  onChange={(e) => updatePayload({ showCtas: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                />
                <span>Hiện 3 nút CTA đầu trang</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={p.showPhotos !== false}
                  onChange={(e) => updatePayload({ showPhotos: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                />
                <span>Hiện dải 3 ảnh không gian</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={p.showHighlights !== false}
                  onChange={(e) => updatePayload({ showHighlights: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                />
                <span>Hiện các thẻ điểm nổi bật</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={p.showBookingForm !== false}
                  onChange={(e) => updatePayload({ showBookingForm: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                />
                <span>Hiện Form Đặt bàn</span>
              </label>
            </div>
          </div>

          <hr className="border-border/60" />

          <div>
            <label className={labelCls}>Số cột lưới Thẻ nổi bật</label>
            <div className="grid grid-cols-2 gap-2">
              {([2, 3] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => updatePayload({ highlightsColumns: cols })}
                  className={`py-1.5 rounded-xl border text-xs cursor-pointer ${
                    (p.highlightsColumns || 3) === cols
                      ? "border-primary bg-primary/10 text-primary font-bold"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {cols} cột
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              <span className="block">Màu nhấn thương hiệu</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={p.accentColor || "#b7985b"}
                  onChange={(e) => updatePayload({ accentColor: e.target.value })}
                  className="w-9 h-9 rounded-lg cursor-pointer border border-input bg-transparent"
                />
                <input
                  type="text"
                  value={p.accentColor || "#b7985b"}
                  onChange={(e) => updatePayload({ accentColor: e.target.value })}
                  className={`${inputCls} font-mono text-xs`}
                />
              </div>
            </label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              <span className="block">Màu nền khu vực Đặt bàn</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={p.bookingBgColor || "#F7F6F3"}
                  onChange={(e) => updatePayload({ bookingBgColor: e.target.value })}
                  className="w-9 h-9 rounded-lg cursor-pointer border border-input bg-transparent"
                />
                <input
                  type="text"
                  value={p.bookingBgColor || "#F7F6F3"}
                  onChange={(e) => updatePayload({ bookingBgColor: e.target.value })}
                  className={`${inputCls} font-mono text-xs`}
                />
              </div>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
