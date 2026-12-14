"use client";

import Link from "next/link";
import { Calendar, Image as ImageIcon, Phone, Store } from "lucide-react";
import type { InStoreExperiencePayload } from "@/features/renderer/blocks/in-store-experience";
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
          <span>Quản lý trang Tại cửa hàng & Đặt bàn</span>
        </div>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Danh sách đặt bàn (/admin/leads) →</span>
        </Link>
      </div>

      {/* Title & Subtitle */}
      <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-3.5">
        <div>
          <label className={labelCls}>Tiêu đề trang</label>
          <input
            type="text"
            value={p.title || "TẠI CỬA HÀNG"}
            onChange={(e) => updatePayload({ title: e.target.value })}
            placeholder="TẠI CỬA HÀNG"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Mô tả giới thiệu ngắn</label>
          <textarea
            rows={4}
            value={p.subtitle || ""}
            onChange={(e) => updatePayload({ subtitle: e.target.value })}
            placeholder="Không gian mở thân thuộc, cà phê rang xay mỗi ngày..."
            className={`${inputCls} leading-relaxed resize-y`}
          />
        </div>
      </div>

      {/* Hotline & Hours */}
      <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-3.5">
        <div className="text-xs font-bold text-foreground flex items-center gap-2">
          <Phone className="w-4 h-4 text-amber-600" />
          <span>Thông tin hỗ trợ đặt bàn (nhóm 15+ khách)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={labelCls}>Số tổng đài đặt bàn</label>
            <input
              type="text"
              value={p.hotline || "1900-9246"}
              onChange={(e) => updatePayload({ hotline: e.target.value })}
              placeholder="1900-9246"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Giờ làm việc CSKH</label>
            <input
              type="text"
              value={p.hotlineHours || "7:30 – 16:30"}
              onChange={(e) => updatePayload({ hotlineHours: e.target.value })}
              placeholder="7:30 – 16:30"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* 3 Store Photos */}
      <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
        <div className="text-xs font-bold text-foreground flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-amber-600" />
          <span>Bộ 3 ảnh không gian cửa hàng</span>
        </div>

        {photoSlots.map((slot) => {
          const val = p[slot.key] || "";
          const previewUrl = resolveMediaUrl(val);
          return (
            <div key={slot.key} className="space-y-1.5 pb-2.5 border-b border-border/60 last:border-0 last:pb-0">
              <label className="block text-[11px] font-semibold text-muted-foreground">
                {slot.label}
              </label>
              <div className="flex items-center gap-2.5">
                {previewUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={previewUrl}
                    alt={slot.label}
                    className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => updatePayload({ [slot.key]: e.target.value })}
                    placeholder="https://... hoặc chọn từ thư viện bên dưới"
                    className={`${inputCls} font-mono`}
                  />
                  {availableMedia.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) updatePayload({ [slot.key]: e.target.value });
                      }}
                      className={inputCls}
                    >
                      <option value="">-- Chọn nhanh ảnh từ Thư viện Media --</option>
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
    </div>
  );
}
