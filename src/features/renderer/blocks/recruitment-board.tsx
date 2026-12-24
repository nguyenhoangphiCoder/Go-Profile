"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  HelpCircle,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import { isSafeColor } from "@/config/theme-tokens";
import { resolveMediaUrl } from "../media";
import type { RenderContext } from "../types";

export interface RecruitmentJobItem {
  id: string;
  title: string;
  isOpen?: boolean;
  company?: string;
  category: "store" | "office";
  salary: string;
  hourlySummary?: string;
  location: string;
  openings: number;
  experience: string;
  employmentType: string;
  postedDate: string;
  deadlineDate: string;
  shifts: string[];
  descriptions: string[];
  requirements: string[];
  benefits: string[];
  workplaceNote?: string;
  originalUrl?: string;
}

export interface RecruitmentBoardPayload {
  variant?: string;
  companyName?: string;
  heroImageUrl?: string;
  logoUrl?: string;
  aboutImageUrl?: string;
  detailBannerUrl?: string;
  hrPhone?: string;
  hrZaloUrl?: string;
  hqAddress?: string;
  showAboutSection?: boolean;
  aboutTitle?: string;
  aboutBody?: string;
  ctaApplyLabel?: string;
  qaLabel?: string;
  qaHref?: string;
  branchesLabel?: string;
  branchesHref?: string;
  showOpeningsBadge?: boolean;
  openingsBadgePrefix?: string;
  openingsBadgeSuffix?: string;
  zaloButtonLabel?: string;
  jobsSectionTitle?: string;
  showSearch?: boolean;
  searchPlaceholder?: string;
  showFilterTabs?: boolean;
  filterAllLabel?: string;
  filterStoreLabel?: string;
  filterOfficeLabel?: string;
  filterNoExpLabel?: string;
  cardDetailLabel?: string;
  cardApplyLabel?: string;
  emptySearchMessage?: string;
  modalDescTitle?: string;
  modalShiftsTitle?: string;
  modalWorkplaceTitle?: string;
  modalReqTitle?: string;
  modalBenefitsTitle?: string;
  modalApplyBtnLabel?: string;
  applyFormEyebrow?: string;
  applySubmitLabel?: string;
  applySuccessMessage?: string;
  applyNotePlaceholder?: string;
  jobsColumns?: 1 | 2;
  primaryColor?: string;
  headingColor?: string;
  pageBgColor?: string;
  jobs?: RecruitmentJobItem[];
}

function normalizeVietnamese(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function RecruitmentBoardView({
  payload,
  ctx,
}: {
  payload: RecruitmentBoardPayload;
  ctx: RenderContext;
}) {
  const isPreview = ctx.mode === "preview";
  const allJobs = useMemo(() => payload.jobs ?? [], [payload.jobs]);
  const jobs = useMemo(() => allJobs.filter((j) => j.isOpen !== false), [allJobs]);

  const [query, setQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "store" | "office" | "no-exp">("all");
  const [selectedJob, setSelectedJob] = useState<RecruitmentJobItem | null>(null);
  const [applyingJob, setApplyingJob] = useState<RecruitmentJobItem | null>(null);

  // Đóng modal bằng phím Escape và khóa cuộn nền khi modal đang mở (QA-08)
  useEffect(() => {
    if (!selectedJob && !applyingJob) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedJob(null);
        setApplyingJob(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedJob, applyingJob]);

  // Form ứng tuyển state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [preferredShift, setPreferredShift] = useState("");
  const [preferredArea, setPreferredArea] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: "ok" | "err"; message: string } | null>(
    null
  );

  const heroSrc = resolveMediaUrl(payload.heroImageUrl);
  const logoSrc = resolveMediaUrl(payload.logoUrl);
  const aboutSrc = resolveMediaUrl(payload.aboutImageUrl);
  const detailBannerSrc = resolveMediaUrl(payload.detailBannerUrl);

  const companyName = payload.companyName || "Công ty TNHH Gờ càfê";
  const hrPhone = payload.hrPhone || "0799.709.246";
  const hrPhoneDigits = hrPhone.replace(/\D/g, "");
  const hrZaloUrl = payload.hrZaloUrl || `https://zalo.me/${hrPhoneDigits}`;
  const hqAddress = payload.hqAddress || "535 Kênh Tân Hóa, phường Hòa Thạnh, quận Tân Phú";
  const qaHref = payload.qaHref || "/qa";
  const branchesHref = payload.branchesHref || "/danh-sach-chi-nhanh";

  const showAboutSection = payload.showAboutSection !== false;
  const showOpeningsBadge = payload.showOpeningsBadge !== false;
  const showSearch = payload.showSearch !== false;
  const showFilterTabs = payload.showFilterTabs !== false;
  const jobsSectionTitle = payload.jobsSectionTitle || "Tin tuyển dụng";
  const searchPlaceholder =
    payload.searchPlaceholder ||
    "Tìm kiếm nhanh (ví dụ: pha chế, phục vụ, bảo vệ, đóng gói, ca tối...)";
  const primaryColor = isSafeColor(payload.primaryColor) ? payload.primaryColor : "#1A63EB";
  const headingColor = isSafeColor(payload.headingColor) ? payload.headingColor : "#102A52";
  const pageBgColor = isSafeColor(payload.pageBgColor) ? payload.pageBgColor : "#F4F6FA";
  const jobsColsClass = payload.jobsColumns === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2";

  const filteredJobs = useMemo(() => {
    const q = normalizeVietnamese(query);
    return jobs.filter((job) => {
      if (filterTab === "store" && job.category !== "store") return false;
      if (filterTab === "office" && job.category !== "office") return false;
      if (
        filterTab === "no-exp" &&
        !normalizeVietnamese(job.experience).includes("khong yeu cau")
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = normalizeVietnamese(
        [
          job.title,
          job.salary,
          job.hourlySummary || "",
          job.location,
          job.experience,
          job.employmentType,
          ...job.shifts,
          ...job.descriptions,
        ].join(" ")
      );
      return haystack.includes(q);
    });
  }, [jobs, query, filterTab]);

  const openApplyModal = (job: RecruitmentJobItem) => {
    setSelectedJob(null);
    setApplyingJob(job);
    setPreferredShift(job.shifts[0] || "");
    setSubmitStatus(null);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreview || submitting || !applyingJob) return;
    if (!fullName.trim() || !phone.trim()) {
      setSubmitStatus({
        type: "err",
        message: "Vui lòng nhập đầy đủ Họ tên và Số điện thoại / Zalo.",
      });
      return;
    }

    setSubmitting(true);
    setSubmitStatus(null);
    try {
      const composedNote = [
        `Vị trí: ${applyingJob.title}`,
        birthYear.trim() ? `Năm sinh: ${birthYear.trim()}` : null,
        preferredShift.trim() ? `Ca làm mong muốn: ${preferredShift.trim()}` : null,
        preferredArea.trim() ? `Khu vực / Quận: ${preferredArea.trim()}` : null,
        note.trim() ? `Ghi chú: ${note.trim()}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug: ctx.currentSlug || "tuyen-dung",
          formName: `Ứng tuyển - ${applyingJob.title}`,
          fullName: fullName.trim(),
          phone: phone.trim(),
          note: composedNote,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitStatus({
          type: "err",
          message: data?.error || "Không thể gửi hồ sơ lúc này. Vui lòng thử lại.",
        });
      } else {
        setSubmitStatus({
          type: "ok",
          message:
            payload.applySuccessMessage?.trim() ||
            "Đã gửi thông tin ứng tuyển thành công! Bộ phận Nhân sự Gờ Cafe sẽ liên hệ bạn trong 1–3 ngày qua Zalo.",
        });
        setFullName("");
        setPhone("");
        setBirthYear("");
        setPreferredArea("");
        setNote("");
      }
    } catch {
      setSubmitStatus({
        type: "err",
        message: "Lỗi kết nối. Bạn có thể nhắn trực tiếp Zalo Nhân sự để được hỗ trợ ngay.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const totalOpenings = jobs.reduce((sum, j) => sum + (j.openings || 0), 0);
  const storeCount = jobs.filter((j) => j.category === "store").length;
  const officeCount = jobs.filter((j) => j.category === "office").length;
  const noExpCount = jobs.filter((j) =>
    normalizeVietnamese(j.experience).includes("khong yeu cau")
  ).length;

  const modalThemeStyle = {
    ["--rb-primary" as string]: primaryColor,
    ["--rb-heading" as string]: headingColor,
  };

  const renderModal = (node: ReactNode) => {
    if (typeof document === "undefined") return node;
    return createPortal(node, document.body);
  };

  return (
    <div
      className="w-full text-[#212529] select-text pb-16"
      style={{
        backgroundColor: pageBgColor,
        ...modalThemeStyle,
      }}
    >
      <div className="w-full max-w-[1140px] mx-auto px-4 pt-6 md:pt-8 space-y-8">
        {/* 1. Hero Banner + Company Header Strip */}
        <section className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.06)] overflow-hidden">
          {heroSrc && (
            <div
              data-edit-section="banner"
              className="relative w-full aspect-[16/7] md:aspect-[21/8] min-h-[200px] bg-[#1a1a1a] overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroSrc}
                alt={companyName}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            </div>
          )}

          <div
            data-edit-section="about"
            className="relative px-5 md:px-8 pb-6 pt-4 md:pt-5 flex flex-col md:flex-row md:items-center gap-4 md:gap-6"
          >
            {logoSrc && (
              <div
                data-edit-section="banner"
                className="-mt-12 md:-mt-16 shrink-0 w-[108px] h-[68px] md:w-[132px] md:h-[82px] rounded-xl bg-black border-4 border-white shadow-md overflow-hidden flex items-center justify-center p-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoSrc} alt={companyName} className="w-full h-full object-contain" />
              </div>
            )}

            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1
                  className="text-xl md:text-2xl font-bold text-[var(--rb-heading)] tracking-tight"
                  style={{ fontFamily: 'var(--font-josefin-sans), "Josefin Sans", sans-serif' }}
                >
                  {companyName}
                </h1>
                {showOpeningsBadge && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDF7ED] text-[#1E7E34] text-xs font-semibold">
                    <Users className="w-3.5 h-3.5" />
                    {payload.openingsBadgePrefix || "Đang tuyển"} {totalOpenings}{" "}
                    {payload.openingsBadgeSuffix || "vị trí"}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
                <a
                  href={`tel:${hrPhoneDigits}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E1EBFB] text-[var(--rb-primary)] font-semibold hover:opacity-85 transition-opacity"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{hrPhone}</span>
                </a>
                <a
                  href={hrZaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E1EBFB] text-[var(--rb-primary)] font-semibold hover:opacity-85 transition-opacity"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{payload.zaloButtonLabel || "Zalo Nhân sự"}</span>
                </a>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3F4F6] text-[#4B5563]">
                  <MapPin className="w-3.5 h-3.5 text-[var(--rb-primary)] shrink-0" />
                  <span>{hqAddress}</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Về chúng tôi (2-column HRONLINE style) */}
        {showAboutSection && (
          <section
            data-edit-section="about"
            className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.06)] p-5 md:p-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
              {aboutSrc && (
                <div className="md:col-span-5">
                  <div className="rounded-xl overflow-hidden bg-[#f0f2f5] aspect-[4/3]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={aboutSrc}
                      alt={payload.aboutTitle || "Về chúng tôi"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              <div className={aboutSrc ? "md:col-span-7 space-y-4" : "md:col-span-12 space-y-4"}>
                <div>
                  <div className="w-12 h-1 rounded-full bg-[var(--rb-primary)] mb-3" />
                  <h2
                    className="text-2xl font-bold text-[var(--rb-heading)]"
                    style={{ fontFamily: 'var(--font-josefin-sans), "Josefin Sans", sans-serif' }}
                  >
                    {payload.aboutTitle || "Về chúng tôi"}
                  </h2>
                </div>

                <p className="text-[15px] leading-[1.75] text-[#4A5568] text-justify">
                  {payload.aboutBody ||
                    "Gờ càfê là chuỗi có hơn 50+ quán cà phê TRUYỀN THỐNG tại Sài Gòn. Không phải các cửa hàng có không gian sang chảnh, vị trí đắc địa hay bắt kịp các thức uống theo thời, Gờ càfê chú trọng vào chất lượng cà phê, những trải nghiệm thoải mái, không gian thân thuộc, giá cả phù hợp đủ để khách hàng có thể đến hàng ngày."}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#tin-tuyen-dung"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--rb-primary)] text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm"
                  >
                    <span>{payload.ctaApplyLabel || "Ứng tuyển ngay"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link
                    href={qaHref}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D8E1EE] bg-[#F8FAFC] text-[var(--rb-heading)] text-sm font-semibold hover:bg-[#EEF2F8] transition-colors"
                  >
                    <HelpCircle className="w-4 h-4 text-[#b38302]" />
                    <span>{payload.qaLabel || "Câu hỏi thường gặp"}</span>
                  </Link>
                  <Link
                    href={branchesHref}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D8E1EE] bg-white text-[#4A5568] text-sm font-medium hover:bg-[#F8FAFC] transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-[var(--rb-primary)]" />
                    <span>{payload.branchesLabel || "Xem 50+ chi nhánh"}</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. Tin tuyển dụng (Search + Filter + Cards) */}
        <section id="tin-tuyen-dung" data-edit-section="search" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <div className="w-12 h-1 rounded-full bg-[var(--rb-primary)] mb-2.5" />
              <h2
                className="text-2xl font-bold text-[var(--rb-heading)]"
                style={{ fontFamily: 'var(--font-josefin-sans), "Josefin Sans", sans-serif' }}
              >
                {jobsSectionTitle}
              </h2>
            </div>
            <p className="text-sm text-[#666666]">
              Hiển thị <strong className="text-[var(--rb-heading)]">{filteredJobs.length}</strong> /{" "}
              {jobs.length} vị trí đang mở
            </p>
          </div>

          {/* Search bar pill */}
          {showSearch && (
            <div className="bg-white rounded-full shadow-[0_2px_14px_rgba(0,0,0,0.06)] p-1.5 pl-4 flex items-center gap-2 border border-[#E5EAF2]">
              <Search className="w-4 h-4 text-[#6B7280] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#212529] placeholder:text-[#8E96A4] py-2"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="p-1.5 text-[#8E96A4] hover:text-[#212529] cursor-pointer"
                  aria-label="Xóa tìm kiếm"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <span className="w-9 h-9 rounded-full bg-[var(--rb-primary)] text-white inline-flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          )}

          {/* Filter pills */}
          {showFilterTabs && (
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: `${payload.filterAllLabel || "Tất cả"} (${jobs.length})` },
                  {
                    id: "store",
                    label: `${payload.filterStoreLabel || "Tại cửa hàng"} (${storeCount})`,
                  },
                  {
                    id: "office",
                    label: `${payload.filterOfficeLabel || "Kho / Văn phòng"} (${officeCount})`,
                  },
                  {
                    id: "no-exp",
                    label: `${payload.filterNoExpLabel || "Không yêu cầu kinh nghiệm"} (${noExpCount})`,
                  },
                ] as const
              ).map((tab) => {
                const active = filterTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--rb-primary)] text-white shadow-sm"
                        : "bg-white text-[#4A5568] border border-[#E2E8F0] hover:border-[var(--rb-primary)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Job Cards Grid */}
          {filteredJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center text-sm text-[#666666] shadow-[0_2px_16px_rgba(0,0,0,0.05)]">
              {payload.emptySearchMessage?.trim() ||
                `Không tìm thấy vị trí phù hợp với từ khóa "${query}". Bạn có thể xóa bộ lọc để xem tất cả ${jobs.length} vị trí đang tuyển.`}
            </div>
          ) : (
            <div className={`grid ${jobsColsClass} gap-5`}>
              {filteredJobs.map((job) => (
                <article
                  key={job.id}
                  data-edit-section="jobs"
                  data-edit-item={job.id}
                  className="bg-white rounded-2xl p-5 shadow-[0_2px_19px_rgba(0,0,0,0.06)] border border-[#EEF1F6] hover:border-[#1A63EB]/35 hover:shadow-[0_6px_24px_rgba(26,99,235,0.1)] transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3.5">
                      {logoSrc && (
                        <div className="w-14 h-14 rounded-xl bg-black shrink-0 overflow-hidden flex items-center justify-center p-1.5 border border-black/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={logoSrc}
                            alt={job.title}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => setSelectedJob(job)}
                          className="text-left text-[17px] font-bold text-[#102A52] hover:text-[#1A63EB] transition-colors leading-snug cursor-pointer"
                        >
                          {job.title}
                        </button>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          {job.company || companyName}
                        </p>
                      </div>
                    </div>

                    {/* Metadata pills */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F4F6] text-[#111827] font-semibold">
                        <DollarSign className="w-3.5 h-3.5 text-[#1A63EB]" />
                        {job.salary}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F4F6] text-[#374151]">
                        <MapPin className="w-3.5 h-3.5 text-[#6B7280]" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F4F6] text-[#374151]">
                        <Users className="w-3.5 h-3.5 text-[#6B7280]" />
                        SL: {job.openings}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3F4F6] text-[#374151]">
                        <Briefcase className="w-3.5 h-3.5 text-[#6B7280]" />
                        {job.experience}
                      </span>
                    </div>

                    {job.hourlySummary && (
                      <p className="text-xs text-[#4B5563] leading-relaxed bg-[#F8FAFC] border border-[#EDF2F7] rounded-lg px-3 py-2">
                        {job.hourlySummary}
                      </p>
                    )}
                  </div>

                  {/* Footer: dates + actions */}
                  <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDF7ED] text-[#1E7E34]">
                        <Calendar className="w-3 h-3" />
                        Đăng: {job.postedDate}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF3EC] text-[#D9531E]">
                        <Clock className="w-3 h-3" />
                        Hạn: {job.deadlineDate}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className="px-3 py-1.5 rounded-lg border border-[#D8E1EE] text-xs font-semibold text-[var(--rb-heading)] hover:bg-[#F4F6FA] transition-colors cursor-pointer"
                      >
                        {payload.cardDetailLabel || "Chi tiết"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openApplyModal(job)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--rb-primary)] text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        <span>{payload.cardApplyLabel || "Ứng tuyển"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Modal Chi tiết công việc */}
      {selectedJob &&
        renderModal(
          <div
            className="fixed inset-0 z-[9999] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 md:p-6 text-[#212529] select-text"
            style={modalThemeStyle}
            onClick={() => setSelectedJob(null)}
          >
            <div
              className="bg-white rounded-2xl w-full max-w-[780px] max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="relative bg-[var(--rb-heading)] text-white p-5 md:p-6 shrink-0">
                {detailBannerSrc && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={detailBannerSrc}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-20"
                  />
                )}
                <div className="relative flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-white">
                      {selectedJob.employmentType}
                    </span>
                    <h3 className="text-xl md:text-2xl font-bold leading-snug">
                      {selectedJob.title}
                    </h3>
                    <p className="text-xs text-white/80">
                      {selectedJob.company || companyName} • Hạn ứng tuyển:{" "}
                      {selectedJob.deadlineDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedJob(null)}
                    className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
                    aria-label="Đóng"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto p-5 md:p-6 space-y-6 text-sm text-[#333333] leading-relaxed">
                {/* Summary grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-[#F4F6FA] p-3">
                    <div className="text-[11px] text-[#6B7280]">Mức lương</div>
                    <div className="font-bold text-[#102A52] mt-0.5">{selectedJob.salary}</div>
                  </div>
                  <div className="rounded-xl bg-[#F4F6FA] p-3">
                    <div className="text-[11px] text-[#6B7280]">Số lượng</div>
                    <div className="font-bold text-[#102A52] mt-0.5">
                      {selectedJob.openings} nhân sự
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F4F6FA] p-3">
                    <div className="text-[11px] text-[#6B7280]">Kinh nghiệm</div>
                    <div className="font-bold text-[#102A52] mt-0.5">{selectedJob.experience}</div>
                  </div>
                  <div className="rounded-xl bg-[#F4F6FA] p-3">
                    <div className="text-[11px] text-[#6B7280]">Khu vực</div>
                    <div className="font-bold text-[#102A52] mt-0.5">{selectedJob.location}</div>
                  </div>
                </div>

                {/* Mô tả công việc */}
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-[var(--rb-heading)] flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full bg-[var(--rb-primary)]" />
                    {payload.modalDescTitle || "Mô tả công việc"}
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5">
                    {selectedJob.descriptions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Ca làm việc */}
                {selectedJob.shifts.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-base font-bold text-[var(--rb-heading)] flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full bg-[var(--rb-primary)]" />
                      {payload.modalShiftsTitle || "Thời gian làm việc"}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.shifts.map((shift, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 rounded-lg bg-[#E1EBFB]/70 text-[var(--rb-heading)] text-xs font-semibold"
                        >
                          {shift}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Địa điểm làm việc */}
                {selectedJob.workplaceNote && (
                  <div className="rounded-xl bg-[#FFFBF2] border border-[#F3E2B8] p-3.5 space-y-1.5 text-[13px]">
                    <div className="font-bold text-[#8A6500]">
                      {payload.modalWorkplaceTitle || "Địa điểm làm việc & Liên hệ nhanh"}
                    </div>
                    <p className="text-[#4B4436]">{selectedJob.workplaceNote}</p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href={branchesHref}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--rb-primary)] hover:underline"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Xem danh sách chi nhánh Gờ Cafe
                      </Link>
                      <a
                        href={hrZaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--rb-primary)] hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {payload.zaloButtonLabel || "Zalo Nhân sự"}: {hrPhone}
                      </a>
                    </div>
                  </div>
                )}

                {/* Yêu cầu công việc */}
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-[var(--rb-heading)] flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full bg-[var(--rb-primary)]" />
                    {payload.modalReqTitle || "Yêu cầu công việc"}
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5">
                    {selectedJob.requirements.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Quyền lợi */}
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-[var(--rb-heading)] flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full bg-[var(--rb-primary)]" />
                    {payload.modalBenefitsTitle || "Quyền lợi & Thăng tiến"}
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5">
                    {selectedJob.benefits.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-t border-[#E5EAF2] bg-[#F8FAFC] p-4 md:px-6 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <a
                    href={hrZaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D8E1EE] bg-white text-[#102A52] text-xs font-semibold hover:bg-[#EEF2F8] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#1A63EB]" />
                    Nhắn Zalo Nhân sự
                  </a>
                  {selectedJob.originalUrl && (
                    <a
                      href={selectedJob.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-[#6B7280] hover:text-[#102A52]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      HRONLINE
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openApplyModal(selectedJob)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--rb-primary)] text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>{payload.modalApplyBtnLabel || "Ứng tuyển vị trí này"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Modal Form Ứng tuyển (gửi trực tiếp về /api/leads) */}
      {applyingJob &&
        renderModal(
          <div
            className="fixed inset-0 z-[9999] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 md:p-6 text-[#212529] select-text"
            style={modalThemeStyle}
            onClick={() => setApplyingJob(null)}
          >
            <div
              className="bg-white rounded-2xl w-full max-w-[540px] max-h-[92vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[var(--rb-heading)] text-white p-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/75 font-semibold">
                    {payload.applyFormEyebrow || "Ứng tuyển trực tuyến • Gờ Cafe"}
                  </p>
                  <h3 className="text-lg font-bold mt-0.5">{applyingJob.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setApplyingJob(null)}
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  aria-label="Đóng"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleApplySubmit} className="p-5 space-y-4">
                {submitStatus?.type === "ok" ? (
                  <div className="py-6 text-center space-y-4">
                    <CheckCircle2 className="w-12 h-12 text-[#1E7E34] mx-auto" />
                    <p className="text-sm font-medium text-[#102A52] leading-relaxed">
                      {submitStatus.message}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                      <a
                        href={hrZaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A63EB] text-white text-xs font-semibold hover:bg-[#1552c7]"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Nhắn Zalo Nhân sự ngay ({hrPhone})
                      </a>
                      <button
                        type="button"
                        onClick={() => setApplyingJob(null)}
                        className="px-4 py-2 rounded-xl border border-[#D8E1EE] text-xs font-semibold text-[#4A5568] hover:bg-[#F4F6FA] cursor-pointer"
                      >
                        Đóng
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-[#374151]">
                          Họ và tên <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Nguyễn Văn A"
                          className="w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1A63EB]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-[#374151]">
                          Số điện thoại / Zalo <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="09xx xxx xxx"
                          className="w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1A63EB]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-[#374151]">
                          Năm sinh
                        </label>
                        <input
                          type="text"
                          value={birthYear}
                          onChange={(e) => setBirthYear(e.target.value)}
                          placeholder="VD: 2004"
                          className="w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1A63EB]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-[#374151]">
                          Khu vực / Quận mong muốn
                        </label>
                        <input
                          type="text"
                          value={preferredArea}
                          onChange={(e) => setPreferredArea(e.target.value)}
                          placeholder="VD: Quận 3, Tân Phú..."
                          className="w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1A63EB]"
                        />
                      </div>
                    </div>

                    {applyingJob.shifts.length > 0 && (
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-[#374151]">
                          Ca làm mong muốn
                        </label>
                        <select
                          value={preferredShift}
                          onChange={(e) => setPreferredShift(e.target.value)}
                          className="w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1A63EB] bg-white"
                        >
                          {applyingJob.shifts.map((shift, idx) => (
                            <option key={idx} value={shift}>
                              {shift}
                            </option>
                          ))}
                          <option value="Linh hoạt / Trao đổi khi phỏng vấn">
                            Linh hoạt / Trao đổi khi phỏng vấn
                          </option>
                        </select>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-[#374151]">
                        Kinh nghiệm / Ghi chú thêm
                      </label>
                      <textarea
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={
                          payload.applyNotePlaceholder ||
                          "Chia sẻ ngắn gọn kinh nghiệm làm việc hoặc thời gian có thể nhận việc..."
                        }
                        className="w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--rb-primary)] resize-none"
                      />
                    </div>

                    {submitStatus?.type === "err" && (
                      <p className="text-xs font-medium text-red-600">{submitStatus.message}</p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <a
                        href={hrZaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[var(--rb-primary)] hover:underline inline-flex items-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Hoặc nhắn Zalo: {hrPhone}
                      </a>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--rb-primary)] text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                        <span>
                          {submitting
                            ? "Đang gửi..."
                            : payload.applySubmitLabel || "Gửi hồ sơ ứng tuyển"}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </form>
            </div>
          </div>
        )}
    </div>
  );
}
