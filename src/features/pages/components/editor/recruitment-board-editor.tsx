"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  RecruitmentBoardPayload,
  RecruitmentJobItem,
} from "@/features/renderer/blocks/recruitment-board";
import { resolveMediaUrl } from "@/features/renderer/media";

interface RecruitmentBoardEditorProps {
  payload: Record<string, unknown>;
  updatePayload: (patch: Record<string, unknown>) => void;
  availableMedia?: {
    id: string;
    originalFilename: string | null;
    publicUrl: string | null;
  }[];
}

type TopSectionTab = "jobs" | "banner" | "about" | "search" | "popup";
type JobEditorTab = "basic" | "desc" | "req";

function linesToArray(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function arrayToLines(arr?: string[]): string {
  return (arr || []).join("\n");
}

function formatTodayVn(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export function RecruitmentBoardEditor({
  payload,
  updatePayload,
  availableMedia = [],
}: RecruitmentBoardEditorProps) {
  const p = payload as RecruitmentBoardPayload;
  const jobs = p.jobs ?? [];

  const [sectionTab, setSectionTab] = useState<TopSectionTab>("jobs");
  const [expandedId, setExpandedId] = useState<string | null>(jobs[0]?.id ?? null);
  const [activeTab, setActiveTab] = useState<JobEditorTab>("basic");

  const openCount = jobs.filter((j) => j.isOpen !== false).length;
  const closedCount = jobs.length - openCount;

  const setJobs = (next: RecruitmentJobItem[]) => {
    updatePayload({ jobs: next });
  };

  const updateJob = (index: number, patch: Partial<RecruitmentJobItem>) => {
    setJobs(jobs.map((j, idx) => (idx === index ? { ...j, ...patch } : j)));
  };

  const handleAddJob = () => {
    const newId = `job-${Date.now()}`;
    const today = formatTodayVn();
    const newJob: RecruitmentJobItem = {
      id: newId,
      title: "VỊ TRÍ MỚI - GỜ CAFE",
      isOpen: true,
      company: p.companyName || "Công ty TNHH Gờ càfê",
      category: "store",
      salary: "4 - 7 Triệu",
      hourlySummary: "Lương theo giờ + thưởng chuyên cần",
      location: "Hồ Chí Minh",
      openings: 5,
      experience: "Không yêu cầu",
      employmentType: "Part-time / Full-time",
      postedDate: today,
      deadlineDate: "31/12/2026",
      shifts: ["Ca Sáng: 06:00 - 12:00", "Ca Trưa: 12:00 - 17:00", "Ca Tối: 17:00 - 22:00"],
      descriptions: ["Thực hiện công việc theo quy trình chuẩn của Gờ Cafe."],
      requirements: ["Nam/nữ từ 16 – 26 tuổi, vui vẻ, trung thực, có trách nhiệm."],
      benefits: ["Lương cạnh tranh + thưởng chuyên cần + cơ hội thăng tiến."],
      workplaceNote: "Làm việc tại hệ thống chi nhánh Gờ Cafe TP.HCM, ưu tiên gần nhà.",
    };
    setJobs([newJob, ...jobs]);
    setSectionTab("jobs");
    setExpandedId(newId);
    setActiveTab("basic");
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= jobs.length) return;
    const next = [...jobs];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setJobs(next);
  };

  const handleRemove = (index: number) => {
    const target = jobs[index];
    setJobs(jobs.filter((_, idx) => idx !== index));
    if (target && expandedId === target.id) {
      setExpandedId(null);
    }
  };

  const labelCls = "block text-[11px] font-medium text-muted-foreground mb-1.5";
  const inputCls =
    "w-full px-3 py-2 text-[13px] rounded-xl border border-input/90 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all";
  const textareaCls =
    "w-full px-3 py-2.5 text-[13px] leading-relaxed rounded-xl border border-input/90 bg-background text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all resize-y";

  const imageSlots: Array<{
    key: "heroImageUrl" | "logoUrl" | "aboutImageUrl" | "detailBannerUrl";
    label: string;
  }> = [
    { key: "heroImageUrl", label: "Ảnh Banner đội ngũ đầu trang" },
    { key: "logoUrl", label: "Logo Gờ Cafe (trên thanh công ty & thẻ tin)" },
    { key: "aboutImageUrl", label: "Ảnh khối Về chúng tôi" },
    { key: "detailBannerUrl", label: "Ảnh bìa Modal chi tiết công việc" },
  ];

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-border/80 bg-muted/30">
        <div className="space-y-1">
          <div className="text-[13px] font-bold text-foreground flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-amber-600" />
            <span>Trang Tuyển dụng ({jobs.length} tin)</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold">
              Đang mở: {openCount}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 font-semibold">
              Đã đóng: {closedCount}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddJob}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm tin mới</span>
        </button>
      </div>

      {/* Main Section Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-muted/40 border border-border/70">
        {(
          [
            { id: "jobs", label: `1. Tin tuyển dụng (${jobs.length})` },
            { id: "banner", label: "2. Banner & Ảnh" },
            { id: "about", label: "3. Công ty & Về chúng tôi" },
            { id: "search", label: "4. Tìm kiếm, Lọc & Màu" },
            { id: "popup", label: "5. Popup & Form ứng tuyển" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSectionTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              sectionTab === t.id
                ? "bg-foreground text-background shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: JOBS */}
      {sectionTab === "jobs" && (
        <div className="space-y-3">
          {jobs.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-border text-center text-xs text-muted-foreground">
              Chưa có tin tuyển dụng nào. Bấm <strong>&ldquo;Thêm tin mới&rdquo;</strong> để tạo vị
              trí đầu tiên.
            </div>
          ) : (
            jobs.map((job, idx) => {
              const isOpen = job.isOpen !== false;
              const isExpanded = expandedId === job.id;

              return (
                <div
                  key={job.id || idx}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isExpanded
                      ? "border-primary/40 bg-card shadow-sm"
                      : isOpen
                        ? "border-border/80 bg-card hover:border-border"
                        : "border-border/60 bg-muted/25 opacity-80"
                  }`}
                >
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedId(isExpanded ? null : job.id);
                        setActiveTab("basic");
                      }}
                      className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isOpen ? "bg-emerald-500" : "bg-zinc-400"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-foreground truncate">
                          {job.title}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {job.salary} • SL: {job.openings} • {isOpen ? "Đang mở" : "Đã đóng"}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateJob(idx, { isOpen: !isOpen })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          isOpen
                            ? "border-amber-500/35 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20"
                            : "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20"
                        }`}
                      >
                        {isOpen ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        <span>{isOpen ? "Đóng" : "Mở"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 cursor-pointer text-muted-foreground"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === jobs.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 cursor-pointer text-muted-foreground"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedId(isExpanded ? null : job.id);
                          setActiveTab("basic");
                        }}
                        className="p-1.5 rounded-lg hover:bg-muted cursor-pointer text-muted-foreground"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-border/70 bg-muted/10">
                      <div className="px-4 pt-3 pb-2 flex items-center gap-1.5 border-b border-border/60 bg-background/60">
                        {(
                          [
                            { id: "basic", label: "1. Cơ bản" },
                            { id: "desc", label: "2. Mô tả & Ca làm" },
                            { id: "req", label: "3. Yêu cầu & Quyền lợi" },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              activeTab === tab.id
                                ? "bg-foreground text-background shadow-xs"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="p-4 space-y-4">
                        {activeTab === "basic" && (
                          <>
                            <div>
                              <label className={labelCls}>Tiêu đề vị trí</label>
                              <input
                                type="text"
                                value={job.title}
                                onChange={(e) => updateJob(idx, { title: e.target.value })}
                                className={inputCls}
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label className={labelCls}>Nhóm vị trí</label>
                                <select
                                  value={job.category}
                                  onChange={(e) =>
                                    updateJob(idx, {
                                      category: e.target.value === "office" ? "office" : "store",
                                    })
                                  }
                                  className={inputCls}
                                >
                                  <option value="store">Tại cửa hàng</option>
                                  <option value="office">Kho / Văn phòng</option>
                                </select>
                              </div>
                              <div>
                                <label className={labelCls}>Mức lương hiển thị</label>
                                <input
                                  type="text"
                                  value={job.salary}
                                  onChange={(e) => updateJob(idx, { salary: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className={labelCls}>Số lượng cần tuyển</label>
                                <input
                                  type="number"
                                  min={1}
                                  value={job.openings}
                                  onChange={(e) =>
                                    updateJob(idx, {
                                      openings: Math.max(1, Number(e.target.value) || 1),
                                    })
                                  }
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className={labelCls}>Kinh nghiệm</label>
                                <input
                                  type="text"
                                  value={job.experience}
                                  onChange={(e) => updateJob(idx, { experience: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className={labelCls}>Khu vực</label>
                                <input
                                  type="text"
                                  value={job.location}
                                  onChange={(e) => updateJob(idx, { location: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className={labelCls}>Hình thức làm việc</label>
                                <input
                                  type="text"
                                  value={job.employmentType}
                                  onChange={(e) =>
                                    updateJob(idx, { employmentType: e.target.value })
                                  }
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className={labelCls}>Ngày đăng</label>
                                <input
                                  type="text"
                                  value={job.postedDate}
                                  onChange={(e) => updateJob(idx, { postedDate: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className={labelCls}>Hạn ứng tuyển</label>
                                <input
                                  type="text"
                                  value={job.deadlineDate}
                                  onChange={(e) => updateJob(idx, { deadlineDate: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                            </div>
                          </>
                        )}

                        {activeTab === "desc" && (
                          <>
                            <div>
                              <label className={labelCls}>Tóm tắt lương giờ & phụ cấp</label>
                              <input
                                type="text"
                                value={job.hourlySummary || ""}
                                onChange={(e) =>
                                  updateJob(idx, { hourlySummary: e.target.value })
                                }
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Ca làm việc (mỗi dòng 1 ca)</label>
                              <textarea
                                rows={4}
                                value={arrayToLines(job.shifts)}
                                onChange={(e) =>
                                  updateJob(idx, { shifts: linesToArray(e.target.value) })
                                }
                                className={textareaCls}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Mô tả công việc (mỗi dòng 1 ý)</label>
                              <textarea
                                rows={5}
                                value={arrayToLines(job.descriptions)}
                                onChange={(e) =>
                                  updateJob(idx, { descriptions: linesToArray(e.target.value) })
                                }
                                className={textareaCls}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Ghi chú địa điểm làm việc</label>
                              <textarea
                                rows={3}
                                value={job.workplaceNote || ""}
                                onChange={(e) =>
                                  updateJob(idx, { workplaceNote: e.target.value })
                                }
                                className={textareaCls}
                              />
                            </div>
                          </>
                        )}

                        {activeTab === "req" && (
                          <>
                            <div>
                              <label className={labelCls}>Yêu cầu công việc (mỗi dòng 1 ý)</label>
                              <textarea
                                rows={5}
                                value={arrayToLines(job.requirements)}
                                onChange={(e) =>
                                  updateJob(idx, { requirements: linesToArray(e.target.value) })
                                }
                                className={textareaCls}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Quyền lợi & Thăng tiến (mỗi dòng 1 ý)</label>
                              <textarea
                                rows={5}
                                value={arrayToLines(job.benefits)}
                                onChange={(e) =>
                                  updateJob(idx, { benefits: linesToArray(e.target.value) })
                                }
                                className={textareaCls}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: BANNER & IMAGES */}
      {sectionTab === "banner" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          {imageSlots.map((slot) => {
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
                      className="w-14 h-14 rounded-xl object-cover border border-border shrink-0 bg-muted"
                    />
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => updatePayload({ [slot.key]: e.target.value })}
                      placeholder="https://... hoặc chọn từ Thư viện Media"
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

      {/* TAB 3: COMPANY & ABOUT US */}
      {sectionTab === "about" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>Tên công ty</label>
              <input
                type="text"
                value={p.companyName || ""}
                onChange={(e) => updatePayload({ companyName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>SĐT / Zalo Nhân sự</label>
              <input
                type="text"
                value={p.hrPhone || ""}
                onChange={(e) => updatePayload({ hrPhone: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Link Zalo Nhân sự</label>
              <input
                type="url"
                value={p.hrZaloUrl || ""}
                onChange={(e) => updatePayload({ hrZaloUrl: e.target.value })}
                placeholder="https://zalo.me/0799709246"
                className={`${inputCls} font-mono text-xs`}
              />
            </div>
            <div>
              <label className={labelCls}>Địa chỉ trụ sở</label>
              <input
                type="text"
                value={p.hqAddress || ""}
                onChange={(e) => updatePayload({ hqAddress: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={p.showAboutSection !== false}
              onChange={(e) => updatePayload({ showAboutSection: e.target.checked })}
            />
            <span>Hiển thị khối &ldquo;Về chúng tôi&rdquo;</span>
          </label>

          {p.showAboutSection !== false && (
            <div className="space-y-3.5 pt-1">
              <div>
                <label className={labelCls}>Tiêu đề khối Về chúng tôi</label>
                <input
                  type="text"
                  value={p.aboutTitle || "Về chúng tôi"}
                  onChange={(e) => updatePayload({ aboutTitle: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Nội dung giới thiệu</label>
                <textarea
                  rows={4}
                  value={p.aboutBody || ""}
                  onChange={(e) => updatePayload({ aboutBody: e.target.value })}
                  className={textareaCls}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Nút Ứng tuyển</label>
                  <input
                    type="text"
                    value={p.ctaApplyLabel ?? "Ứng tuyển ngay"}
                    onChange={(e) => updatePayload({ ctaApplyLabel: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Nút Q&A</label>
                  <input
                    type="text"
                    value={p.qaLabel ?? "Câu hỏi thường gặp"}
                    onChange={(e) => updatePayload({ qaLabel: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Nút Chi nhánh</label>
                  <input
                    type="text"
                    value={p.branchesLabel ?? "Xem 50+ chi nhánh"}
                    onChange={(e) => updatePayload({ branchesLabel: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SEARCH & FILTER */}
      {sectionTab === "search" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div>
            <label className={labelCls}>Tiêu đề khu vực danh sách việc làm</label>
            <input
              type="text"
              value={p.jobsSectionTitle ?? "Tin tuyển dụng"}
              onChange={(e) => updatePayload({ jobsSectionTitle: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={p.showOpeningsBadge !== false}
                onChange={(e) => updatePayload({ showOpeningsBadge: e.target.checked })}
              />
              <span>Hiển thị nhãn tổng số vị trí đang tuyển (góc phải thanh công ty)</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={p.showSearch !== false}
                onChange={(e) => updatePayload({ showSearch: e.target.checked })}
              />
              <span>Hiển thị thanh tìm kiếm nhanh</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={p.showFilterTabs !== false}
                onChange={(e) => updatePayload({ showFilterTabs: e.target.checked })}
              />
              <span>Hiển thị các nút lọc nhóm (Tất cả / Tại cửa hàng / Kho / Không cần KN)</span>
            </label>
          </div>

          {p.showSearch !== false && (
            <div>
              <label className={labelCls}>Chữ gợi ý (Placeholder) trên thanh tìm kiếm</label>
              <input
                type="text"
                value={
                  p.searchPlaceholder ??
                  "Tìm kiếm nhanh (ví dụ: pha chế, phục vụ, bảo vệ, đóng gói, ca tối...)"
                }
                onChange={(e) => updatePayload({ searchPlaceholder: e.target.value })}
                className={inputCls}
              />
            </div>
          )}

          <hr className="border-border/60" />

          <div className="text-xs font-bold text-foreground">Nhãn nút, thẻ & bộ lọc</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Tiền tố badge tuyển</label>
              <input
                type="text"
                value={p.openingsBadgePrefix ?? "Đang tuyển"}
                onChange={(e) => updatePayload({ openingsBadgePrefix: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Hậu tố badge tuyển</label>
              <input
                type="text"
                value={p.openingsBadgeSuffix ?? "vị trí"}
                onChange={(e) => updatePayload({ openingsBadgeSuffix: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nhãn nút Zalo HR</label>
              <input
                type="text"
                value={p.zaloButtonLabel ?? "Zalo Nhân sự"}
                onChange={(e) => updatePayload({ zaloButtonLabel: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nhãn tab lọc 1</label>
              <input
                type="text"
                value={p.filterAllLabel ?? "Tất cả"}
                onChange={(e) => updatePayload({ filterAllLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nhãn tab lọc 2 (Cửa hàng)</label>
              <input
                type="text"
                value={p.filterStoreLabel ?? "Tại cửa hàng"}
                onChange={(e) => updatePayload({ filterStoreLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nhãn tab lọc 3 (Kho / VP)</label>
              <input
                type="text"
                value={p.filterOfficeLabel ?? "Kho / Văn phòng"}
                onChange={(e) => updatePayload({ filterOfficeLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nhãn tab lọc 4 (Không KN)</label>
              <input
                type="text"
                value={p.filterNoExpLabel ?? "Không yêu cầu kinh nghiệm"}
                onChange={(e) => updatePayload({ filterNoExpLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nút Xem chi tiết trên thẻ</label>
              <input
                type="text"
                value={p.cardDetailLabel ?? "Chi tiết"}
                onChange={(e) => updatePayload({ cardDetailLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nút Ứng tuyển trên thẻ</label>
              <input
                type="text"
                value={p.cardApplyLabel ?? "Ứng tuyển"}
                onChange={(e) => updatePayload({ cardApplyLabel: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Thông báo khi tìm không ra tin (để trống = mặc định)</label>
            <input
              type="text"
              value={p.emptySearchMessage || ""}
              onChange={(e) => updatePayload({ emptySearchMessage: e.target.value })}
              placeholder="Không tìm thấy vị trí phù hợp..."
              className={inputCls}
            />
          </div>

          <hr className="border-border/60" />

          <div>
            <label className={labelCls}>Số cột danh sách tin (Desktop)</label>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => updatePayload({ jobsColumns: cols })}
                  className={`py-1.5 rounded-xl border text-xs cursor-pointer ${
                    (p.jobsColumns || 2) === cols
                      ? "border-primary bg-primary/10 text-primary font-bold"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {cols} cột
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
              <span className="block">Màu chủ đạo (Nút)</span>
              <input
                type="color"
                value={p.primaryColor || "#1A63EB"}
                onChange={(e) => updatePayload({ primaryColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer border border-input bg-transparent"
              />
            </label>
            <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
              <span className="block">Màu tiêu đề</span>
              <input
                type="color"
                value={p.headingColor || "#102A52"}
                onChange={(e) => updatePayload({ headingColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer border border-input bg-transparent"
              />
            </label>
            <label className="space-y-1 text-[10px] font-medium text-muted-foreground">
              <span className="block">Màu nền trang</span>
              <input
                type="color"
                value={p.pageBgColor || "#F4F6FA"}
                onChange={(e) => updatePayload({ pageBgColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer border border-input bg-transparent"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 5: POPUP CHI TIẾT & FORM ỨNG TUYỂN */}
      {sectionTab === "popup" && (
        <div className="p-4 rounded-2xl border border-border/80 bg-card space-y-4">
          <div className="text-xs font-bold text-foreground">Tiêu đề các mục trong Popup Chi tiết</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Mục 1 (Mô tả)</label>
              <input
                type="text"
                value={p.modalDescTitle ?? "Mô tả công việc"}
                onChange={(e) => updatePayload({ modalDescTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Mục 2 (Ca làm)</label>
              <input
                type="text"
                value={p.modalShiftsTitle ?? "Thời gian làm việc"}
                onChange={(e) => updatePayload({ modalShiftsTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Mục 3 (Địa điểm)</label>
              <input
                type="text"
                value={p.modalWorkplaceTitle ?? "Địa điểm làm việc & Liên hệ nhanh"}
                onChange={(e) => updatePayload({ modalWorkplaceTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Mục 4 (Yêu cầu)</label>
              <input
                type="text"
                value={p.modalReqTitle ?? "Yêu cầu công việc"}
                onChange={(e) => updatePayload({ modalReqTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Mục 5 (Quyền lợi)</label>
              <input
                type="text"
                value={p.modalBenefitsTitle ?? "Quyền lợi & Thăng tiến"}
                onChange={(e) => updatePayload({ modalBenefitsTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nút Ứng tuyển trong Popup</label>
              <input
                type="text"
                value={p.modalApplyBtnLabel ?? "Ứng tuyển vị trí này"}
                onChange={(e) => updatePayload({ modalApplyBtnLabel: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <hr className="border-border/60" />

          <div className="text-xs font-bold text-foreground">Nội dung Form Ứng tuyển trực tuyến</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nhãn nhỏ đầu Form</label>
              <input
                type="text"
                value={p.applyFormEyebrow ?? "Ứng tuyển trực tuyến • Gờ Cafe"}
                onChange={(e) => updatePayload({ applyFormEyebrow: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Chữ trên nút Gửi hồ sơ</label>
              <input
                type="text"
                value={p.applySubmitLabel ?? "Gửi hồ sơ ứng tuyển"}
                onChange={(e) => updatePayload({ applySubmitLabel: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Gợi ý ô Ghi chú kinh nghiệm</label>
            <input
              type="text"
              value={
                p.applyNotePlaceholder ??
                "Chia sẻ ngắn gọn kinh nghiệm làm việc hoặc thời gian có thể nhận việc..."
              }
              onChange={(e) => updatePayload({ applyNotePlaceholder: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Thông báo gửi hồ sơ thành công</label>
            <textarea
              rows={2}
              value={
                p.applySuccessMessage ??
                "Đã gửi thông tin ứng tuyển thành công! Bộ phận Nhân sự Gờ Cafe sẽ liên hệ bạn trong 1–3 ngày qua Zalo."
              }
              onChange={(e) => updatePayload({ applySuccessMessage: e.target.value })}
              className={textareaCls}
            />
          </div>
        </div>
      )}
    </div>
  );
}
