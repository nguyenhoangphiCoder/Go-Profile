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
  Settings2,
  Trash2,
} from "lucide-react";
import type {
  RecruitmentBoardPayload,
  RecruitmentJobItem,
} from "@/features/renderer/blocks/recruitment-board";

interface RecruitmentBoardEditorProps {
  payload: Record<string, unknown>;
  updatePayload: (patch: Record<string, unknown>) => void;
}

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

export function RecruitmentBoardEditor({ payload, updatePayload }: RecruitmentBoardEditorProps) {
  const p = payload as RecruitmentBoardPayload;
  const jobs = p.jobs ?? [];

  const [showGeneral, setShowGeneral] = useState(false);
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

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-border/80 bg-muted/30">
        <div className="space-y-1">
          <div className="text-[13px] font-bold text-foreground flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-amber-600" />
            <span>Tin tuyển dụng ({jobs.length})</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold">
              Đang mở: {openCount}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 font-semibold">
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

      {/* Collapsible General Settings */}
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowGeneral((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-foreground hover:bg-muted/30 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Settings2 className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Thông tin công ty & Liên hệ Nhân sự</span>
          </span>
          {showGeneral ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showGeneral && (
          <div className="p-4 pt-3 border-t border-border/70 space-y-3.5 bg-muted/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Tên công ty</label>
                <input
                  type="text"
                  value={p.companyName || ""}
                  onChange={(e) => updatePayload({ companyName: e.target.value })}
                  placeholder="Công ty TNHH Gờ càfê"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>SĐT / Zalo Nhân sự</label>
                <input
                  type="text"
                  value={p.hrPhone || ""}
                  onChange={(e) => updatePayload({ hrPhone: e.target.value })}
                  placeholder="0799.709.246"
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Địa chỉ trụ sở phỏng vấn</label>
              <input
                type="text"
                value={p.hqAddress || ""}
                onChange={(e) => updatePayload({ hqAddress: e.target.value })}
                placeholder="535 Kênh Tân Hóa, phường Hòa Thạnh, quận Tân Phú"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Giới thiệu &ldquo;Về chúng tôi&rdquo;</label>
              <textarea
                rows={4}
                value={p.aboutBody || ""}
                onChange={(e) => updatePayload({ aboutBody: e.target.value })}
                className={textareaCls}
              />
            </div>
          </div>
        )}
      </div>

      {/* Job items list */}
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
                {/* Card Header */}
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
                      title={isOpen ? "Đóng tin (ẩn khỏi web)" : "Mở lại tin"}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        isOpen
                          ? "border-amber-500/35 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20"
                          : "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20"
                      }`}
                    >
                      {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isOpen ? "Đóng" : "Mở"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      title="Đưa lên"
                      className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 cursor-pointer text-muted-foreground"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === jobs.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      title="Đưa xuống"
                      className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-25 cursor-pointer text-muted-foreground"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      title="Xóa tin"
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

                {/* Expanded Tabbed Editor (gọn gàng, không rối mắt) */}
                {isExpanded && (
                  <div className="border-t border-border/70 bg-muted/10">
                    {/* Sub-tabs */}
                    <div className="px-4 pt-3 pb-2 flex items-center gap-1.5 border-b border-border/60 bg-background/60">
                      {(
                        [
                          { id: "basic", label: "1. Cơ bản" },
                          { id: "desc", label: "2. Mô tả & Ca làm" },
                          { id: "req", label: "3. Yêu cầu & Quyền lợi" },
                        ] as const
                      ).map((tab) => {
                        const active = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? "bg-foreground text-background shadow-xs"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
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
                                placeholder="VD: 4 - 7 Triệu"
                                className={inputCls}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                              <label className={labelCls}>Yêu cầu kinh nghiệm</label>
                              <input
                                type="text"
                                value={job.experience}
                                onChange={(e) => updateJob(idx, { experience: e.target.value })}
                                placeholder="Không yêu cầu / Từ 6 tháng"
                                className={inputCls}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={labelCls}>Khu vực làm việc</label>
                              <input
                                type="text"
                                value={job.location}
                                onChange={(e) => updateJob(idx, { location: e.target.value })}
                                placeholder="Hồ Chí Minh"
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Hình thức làm việc</label>
                              <input
                                type="text"
                                value={job.employmentType}
                                onChange={(e) => updateJob(idx, { employmentType: e.target.value })}
                                placeholder="Part-time / Full-time"
                                className={inputCls}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={labelCls}>Ngày đăng</label>
                              <input
                                type="text"
                                value={job.postedDate}
                                onChange={(e) => updateJob(idx, { postedDate: e.target.value })}
                                placeholder="01/07/2026"
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Hạn ứng tuyển</label>
                              <input
                                type="text"
                                value={job.deadlineDate}
                                onChange={(e) => updateJob(idx, { deadlineDate: e.target.value })}
                                placeholder="01/01/2027"
                                className={inputCls}
                              />
                            </div>
                          </div>
                        </>
                      )}

                      {activeTab === "desc" && (
                        <>
                          <div>
                            <label className={labelCls}>
                              Tóm tắt lương giờ & phụ cấp (hiện ngay trên thẻ tin)
                            </label>
                            <input
                              type="text"
                              value={job.hourlySummary || ""}
                              onChange={(e) => updateJob(idx, { hourlySummary: e.target.value })}
                              placeholder="VD: 22.000 - 23.000đ/h + thưởng chuyên cần +1.000đ/h"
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
                              onChange={(e) => updateJob(idx, { workplaceNote: e.target.value })}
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
    </div>
  );
}
