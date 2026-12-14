"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  MapPin,
  Phone,
  Send,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { isSafeColor } from "@/config/theme-tokens";
import { resolveMediaUrl } from "../media";
import type { RenderContext } from "../types";

export interface InStoreHighlightCard {
  icon?: "coffee" | "clock" | "users";
  title: string;
  description: string;
}

export interface InStoreExperiencePayload {
  variant?: string;
  title?: string;
  subtitle?: string;
  showCtas?: boolean;
  showPhotos?: boolean;
  showHighlights?: boolean;
  showBookingForm?: boolean;
  highlightsColumns?: 2 | 3;
  accentColor?: string;
  bookingBgColor?: string;
  ctaPrimaryLabel?: string;
  ctaPrimaryHref?: string;
  ctaSecondaryLabel?: string;
  ctaSecondaryHref?: string;
  ctaBookingLabel?: string;
  highlights?: InStoreHighlightCard[];
  bookingEyebrow?: string;
  bookingTitle?: string;
  bookingPolicyLines?: string[];
  bookingSubmitLabel?: string;
  hotline?: string;
  hotlineHours?: string;
  hotlineLabel?: string;
  hotlineHoursLabel?: string;
  namePlaceholder?: string;
  emailPlaceholder?: string;
  phonePlaceholder?: string;
  branchPlaceholder?: string;
  specialRequestsLabel?: string;
  specialRequestsPlaceholder?: string;
  seatOptions?: string[];
  timeOptions?: string[];
  successMessage?: string;
  resetButtonLabel?: string;
  footerLinkLabel?: string;
  footerLinkHref?: string;
  heroPhotoUrl?: string;
  galleryLeftUrl?: string;
  galleryRightUrl?: string;
}

export const DEFAULT_INSTORE_HIGHLIGHTS: InStoreHighlightCard[] = [
  {
    icon: "coffee",
    title: "Không gian thân thuộc",
    description:
      "Diện tích rộng rãi 60–150m², không gian mở thoáng mát, phù hợp làm việc, họp nhóm hoặc gặp gỡ bạn bè mỗi ngày.",
  },
  {
    icon: "clock",
    title: "Mở cửa 06:00 – 22:00",
    description:
      "Hơn 37 chi nhánh phủ khắp trung tâm TP. Hồ Chí Minh, phục vụ liên tục từ sáng sớm đến tối muộn tất cả các ngày trong tuần.",
  },
  {
    icon: "users",
    title: "Nhận đặt bàn 15+ khách",
    description:
      "Dưới 15 khách mời quý khách ghé trực tiếp cửa hàng. Từ 15 khách trở lên, Gờ hỗ trợ sắp xếp khu vực riêng chu đáo.",
  },
];

export const DEFAULT_BOOKING_POLICY_LINES = [
  "Gờ café nhận đặt bàn trước với số lượng khách từ 15 khách trở lên.",
  "Dưới 15 khách, quý khách vui lòng đến trực tiếp cửa hàng không cần phải đặt bàn trước.",
];

export const DEFAULT_SEAT_OPTIONS = [
  "15 người",
  "16 người",
  "17 người",
  "18 người",
  "19 người",
  "20 người",
  "21 người",
  "22 người",
  "23 người",
  "24 người",
  "25 người",
  "26 người",
  "27 người",
  "28 người",
  "29 người",
  "30 người",
  "Trên 31 người",
];

export const DEFAULT_TIME_OPTIONS = [
  "06:00",
  "06:30",
  "07:00",
  "07:30",
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
];

function renderHighlightIcon(icon?: string) {
  if (icon === "clock") return <Clock className="w-5 h-5" />;
  if (icon === "users") return <Users className="w-5 h-5" />;
  return <Coffee className="w-5 h-5" />;
}

export function InStoreExperienceView({
  payload,
  ctx,
}: {
  payload: InStoreExperiencePayload;
  ctx: RenderContext;
}) {
  const isPreview = ctx.mode === "preview";
  const heroPhoto = resolveMediaUrl(payload.heroPhotoUrl);
  const galleryLeft = resolveMediaUrl(payload.galleryLeftUrl);
  const galleryRight = resolveMediaUrl(payload.galleryRightUrl);

  const hotline = payload.hotline || "1900-9246";
  const hotlineDigits = hotline.replace(/\D/g, "");
  const hotlineHours = payload.hotlineHours || "7:30 – 16:30";
  const accentColor = isSafeColor(payload.accentColor) ? payload.accentColor : "#b7985b";
  const bookingBgColor = isSafeColor(payload.bookingBgColor) ? payload.bookingBgColor : "#F7F6F3";
  const showCtas = payload.showCtas !== false;
  const showPhotos = payload.showPhotos !== false;
  const showHighlights = payload.showHighlights !== false;
  const showBookingForm = payload.showBookingForm !== false;
  const highlightsColsClass =
    payload.highlightsColumns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3";
  const seatOptions =
    payload.seatOptions && payload.seatOptions.length > 0
      ? payload.seatOptions
      : DEFAULT_SEAT_OPTIONS;
  const timeOptions =
    payload.timeOptions && payload.timeOptions.length > 0
      ? payload.timeOptions
      : DEFAULT_TIME_OPTIONS;
  const highlights =
    payload.highlights && payload.highlights.length > 0
      ? payload.highlights
      : DEFAULT_INSTORE_HIGHLIGHTS;
  const policyLines =
    payload.bookingPolicyLines && payload.bookingPolicyLines.length > 0
      ? payload.bookingPolicyLines
      : DEFAULT_BOOKING_POLICY_LINES;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [seats, setSeats] = useState(seatOptions[0] || "15 người");
  const [date, setDate] = useState("");
  const [time, setTime] = useState(timeOptions.includes("09:00") ? "09:00" : timeOptions[0] || "09:00");
  const [branch, setBranch] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreview || submitting) return;
    if (!fullName.trim() || !phone.trim()) {
      setFeedback({ type: "err", text: "Vui lòng nhập Họ tên và Số điện thoại để Gờ xác nhận bàn." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const noteParts = [
        `Số lượng: ${seats}`,
        date ? `Ngày: ${date}` : null,
        time ? `Giờ: ${time}` : null,
        branch.trim() ? `Chi nhánh: ${branch.trim()}` : null,
        specialRequests.trim() ? `Yêu cầu đặc biệt: ${specialRequests.trim()}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug: ctx.currentSlug || "tai-cua-hang",
          formName: "Đặt bàn tại cửa hàng",
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          note: noteParts,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data?.error || "Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi hotline.",
        });
      } else {
        const defaultOk = `Gờ Cafe đã tiếp nhận yêu cầu đặt bàn (${seats}). Bộ phận CSKH sẽ liên hệ xác nhận trong khung giờ ${hotlineHours}.`;
        const customOk = payload.successMessage?.trim()
          ? payload.successMessage
              .replace(/\{seats\}/g, seats)
              .replace(/\{hours\}/g, hotlineHours)
          : defaultOk;
        setFeedback({
          type: "ok",
          text: customOk,
        });
        setFullName("");
        setEmail("");
        setPhone("");
        setBranch("");
        setSpecialRequests("");
      }
    } catch {
      setFeedback({
        type: "err",
        text: `Lỗi kết nối. Quý khách vui lòng gọi trực tiếp ${hotline} (${hotlineHours}).`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-white text-black placeholder:text-[#8E8E8E] border border-[#dcdcdc] rounded-none px-4 py-3 text-[14px] outline-none focus:border-black transition-colors";

  return (
    <div
      className="w-full bg-white text-black select-text"
      style={{
        fontFamily:
          'var(--font-open-sans), "Open Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
    >
      {/* 1. Title & Intro */}
      <section
        data-edit-section="hero"
        className="w-full max-w-[1140px] mx-auto px-5 pt-10 md:pt-[64px] pb-10 md:pb-14 text-center space-y-4"
      >
        <h1
          className="uppercase text-black font-extrabold text-[26px] sm:text-[34px] md:text-[42px] leading-[1.3] md:leading-[54px] tracking-[4px] sm:tracking-[7px] md:tracking-[10px]"
          style={{ fontFamily: 'var(--font-josefin-sans), "Josefin Sans", sans-serif' }}
        >
          {payload.title || "TẠI CỬA HÀNG"}
        </h1>
        <p className="max-w-[700px] mx-auto text-[15px] md:text-[16px] leading-[1.7] text-[#555555]">
          {payload.subtitle ||
            "Không gian mở thân thuộc, cà phê rang xay mỗi ngày và trải nghiệm thoải mái đủ để bạn ghé lại thường xuyên tại hệ thống cửa hàng Gờ Cafe TP. Hồ Chí Minh."}
        </p>

        {showCtas && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={payload.ctaPrimaryHref || "/danh-sach-chi-nhanh"}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-black text-white text-[13px] font-bold uppercase tracking-[0.08em] hover:opacity-85 transition-opacity"
            >
              <MapPin className="w-4 h-4" />
              <span>{payload.ctaPrimaryLabel || "Tìm chi nhánh gần bạn"}</span>
            </Link>
            <Link
              href={payload.ctaSecondaryHref || "/menu"}
              className="inline-flex items-center gap-2 px-5 py-2.5 border-2 border-black text-black text-[13px] font-bold uppercase tracking-[0.08em] hover:bg-black hover:text-white transition-colors"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>{payload.ctaSecondaryLabel || "Xem Menu tại quán"}</span>
            </Link>
            {showBookingForm && (
              <a
                href="#dat-ban"
                className="inline-flex items-center gap-2 px-5 py-2.5 border-2 text-[13px] font-bold uppercase tracking-[0.08em] hover:opacity-85 transition-opacity"
                style={{ borderColor: accentColor, color: accentColor }}
              >
                <Calendar className="w-4 h-4" />
                <span>{payload.ctaBookingLabel || "Đặt bàn nhóm 15+ khách"}</span>
              </a>
            )}
          </div>
        )}
      </section>

      {/* 2. Store Atmosphere Photo Strip + Dynamic Highlight Cards */}
      {(showPhotos || showHighlights) && (
      <section className="w-full max-w-[1140px] mx-auto px-5 pb-14 md:pb-20 space-y-10">
        {showPhotos && (heroPhoto || galleryLeft || galleryRight) && (
          <div data-edit-section="photos" className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {heroPhoto && (
              <div className="md:col-span-6 overflow-hidden bg-[#1a1a1a] aspect-[16/10] md:aspect-auto md:h-[360px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroPhoto}
                  alt="Không gian cửa hàng Gờ Cafe"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            {galleryLeft && (
              <div className="md:col-span-3 overflow-hidden bg-[#1a1a1a] aspect-[4/3] md:aspect-auto md:h-[360px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={galleryLeft}
                  alt="Góc quán Gờ Cafe"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            {galleryRight && (
              <div className="md:col-span-3 overflow-hidden bg-[#1a1a1a] aspect-[4/3] md:aspect-auto md:h-[360px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={galleryRight}
                  alt="Khách thưởng thức cà phê tại Gờ"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        )}

        {showHighlights && (
        <div data-edit-section="cards" className={`grid ${highlightsColsClass} gap-6`}>
          {highlights.map((card, idx) => (
            <div key={idx} className="border border-[#e5e5e5] p-6 space-y-2.5 bg-[#fafafa]">
              <div
                className="w-10 h-10 bg-black flex items-center justify-center"
                style={{ color: accentColor }}
              >
                {renderHighlightIcon(card.icon)}
              </div>
              <h2
                className="text-[18px] font-bold uppercase tracking-[0.06em] text-black pt-1"
                style={{ fontFamily: 'var(--font-josefin-sans), "Josefin Sans", sans-serif' }}
              >
                {card.title}
              </h2>
              <p className="text-[14px] leading-[1.65] text-[#555555]">{card.description}</p>
            </div>
          ))}
        </div>
        )}
      </section>
      )}

      {/* 3. Đặt bàn tại cửa hàng (Reservation Form) */}
      {showBookingForm && (
      <section
        id="dat-ban"
        data-edit-section="booking"
        className="w-full border-t border-[#e8e5de] py-14 md:py-20 scroll-mt-20"
        style={{ backgroundColor: bookingBgColor }}
      >
        <div className="w-full max-w-[920px] mx-auto px-5 space-y-8">
          <div className="text-center space-y-3">
            <p
              className="text-[12px] font-bold uppercase tracking-[0.2em]"
              style={{ color: accentColor }}
            >
              {payload.bookingEyebrow || "ĐẶT BÀN TRƯỚC"}
            </p>
            <h2
              className="text-[28px] md:text-[36px] font-extrabold uppercase tracking-[4px] text-black"
              style={{ fontFamily: 'var(--font-josefin-sans), "Josefin Sans", sans-serif' }}
            >
              {payload.bookingTitle || "ĐẶT BÀN TẠI CỬA HÀNG"}
            </h2>
            <div className="max-w-[660px] mx-auto text-[14.5px] leading-[1.7] text-[#444444] space-y-1">
              {policyLines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
              <p className="pt-1 font-semibold text-black">
                {payload.hotlineLabel || "Số điện thoại đặt bàn:"}{" "}
                <a
                  href={`tel:${hotlineDigits}`}
                  className="hover:underline"
                  style={{ color: accentColor }}
                >
                  {hotline}
                </a>{" "}
                – {payload.hotlineHoursLabel || "Giờ làm việc:"} {hotlineHours}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#e5e5e5] p-6 md:p-10 shadow-sm space-y-5"
          >
            {feedback?.type === "ok" ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#1E7E34] mx-auto" />
                <p className="text-[15px] font-medium text-black max-w-md mx-auto leading-relaxed">
                  {feedback.text}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    className="px-5 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-[0.08em] hover:opacity-85 transition-opacity cursor-pointer"
                  >
                    {payload.resetButtonLabel || "Đặt thêm bàn khác"}
                  </button>
                  <a
                    href={`tel:${hotlineDigits}`}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 border-2 border-black text-black text-xs font-bold uppercase tracking-[0.08em] hover:bg-black hover:text-white transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Gọi {hotline}
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={payload.namePlaceholder || "Họ tên (*)"}
                    className={inputClass}
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={payload.emailPlaceholder || "Email (*)"}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={payload.phonePlaceholder || "Điện thoại (*)"}
                    className={inputClass}
                  />
                  <select
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    aria-label="Số lượng khách"
                    className={inputClass}
                  >
                    {seatOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    aria-label="Ngày đặt bàn"
                    className={inputClass}
                  />
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    aria-label="Giờ đặt bàn"
                    className={inputClass}
                  >
                    {timeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder={payload.branchPlaceholder || "Chi nhánh mong muốn (tùy chọn)"}
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-[14px] font-bold uppercase tracking-[0.06em] text-black">
                    {payload.specialRequestsLabel || "Yêu cầu đặc biệt"}
                  </label>
                  <textarea
                    rows={4}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder={
                      payload.specialRequestsPlaceholder ||
                      "Ghi chú thêm về chỗ ngồi (có máy lạnh, đậu xe hơi, chuẩn bị trước nước uống...)"
                    }
                    className={`${inputClass} resize-y`}
                  />
                </div>

                {feedback?.type === "err" && (
                  <p className="text-xs font-medium text-red-600">{feedback.text}</p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  {(payload.footerLinkLabel ?? "Bạn đang tìm việc làm tại cửa hàng Gờ Cafe? →").trim() ? (
                    <Link
                      href={payload.footerLinkHref || "/tuyen-dung"}
                      className="text-xs font-semibold text-[#666666] hover:text-black underline underline-offset-4"
                    >
                      {payload.footerLinkLabel || "Bạn đang tìm việc làm tại cửa hàng Gờ Cafe? →"}
                    </Link>
                  ) : (
                    <span />
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-8 py-3 bg-black text-white border-2 border-black text-[13px] font-bold uppercase tracking-[0.1em] hover:opacity-85 transition-opacity cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {submitting
                        ? "ĐANG GỬI..."
                        : payload.bookingSubmitLabel || "GỬI YÊU CẦU ĐẶT BÀN"}
                    </span>
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </section>
      )}
    </div>
  );
}
