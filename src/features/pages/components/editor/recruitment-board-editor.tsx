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

interface RecruitmentBoardEditorProps {
  payload: Record<string, unknown>;
  updatePayload: (patch: Record<string, unknown>) => void;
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

  const inputCls =
    "w-full px-2.5 py-1.5 text-xs rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25";

  return (
    <div className="space-y-4">
      {/* Header summary + Add button */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-border bg-muted/35">
        <div className="space-y-0.5">
          <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-amber-600" />
            <span>Quản lý tin tuyển dụng ({jobs.length})</span>
          </div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-2">
            <span className="text-emerald-600 font-semibold">Đang mở: {openCount}</span>
            <span>•</span>
            <span className="text-zinc-500 font-semibold">Đã đóng: {closedCount}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddJob}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm tin tuyển dụng</span>
        </button>
      </div>

      {/* Collapsible General Settings */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowGeneral((v) => !v)}
          className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
        >
          <span>Thông tin công ty & Liên hệ Nhân sự</span>
          {showGeneral ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showGeneral && (
          <div className="p-3 pt-1 border-t border-border space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  Tên công ty
                </label>
                <input
                  type="text"
                  value={p.companyName || ""}
                  onChange={(e) => updatePayload({ companyName: e.target.value })}
                  placeholder="Công ty TNHH Gờ càfê"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                  SĐT / Zalo Nhân sự
                </label>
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
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Địa chỉ trụ sở phỏng vấn
              </label>
              <input
                type="text"
                value={p.hqAddress || ""}
                onChange={(e) => updatePayload({ hqAddress: e.target.value })}
                placeholder="535 Kênh Tân Hóa, phường Hòa Thạnh, quận Tân Phú"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                Giới thiệu &ldquo;Về chúng tôi&rdquo;
              </label>
              <textarea
                rows={3}
                value={p.aboutBody || ""}
                onChange={(e) => updatePayload({ aboutBody: e.target.value })}
                className={`${inputCls} resize-y`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Job items list */}
      <div className="space-y-2.5">
        {jobs.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground">
            Chưa có tin tuyển dụng nào. Bấm <strong>&ldquo;Thêm tin tuyển dụng&rdquo;</strong> để
            tạo vị trí đầu tiên.
          </div>
        ) : (
          jobs.map((job, idx) => {
            const isOpen = job.isOpen !== false;
            const isExpanded = expandedId === job.id;

            return (
              <div
                key={job.id || idx}
                className={`rounded-xl border transition-colors ${
                  isOpen
                    ? "border-border bg-card"
                    : "border-border/70 bg-muted/30 opacity-80"
                }`}
              >
                {/* Card Header */}
                <div className="p-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : job.id)}
                    className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer"
                  >
                    <span
                      className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isOpen
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {isOpen ? "Đang mở" : "Đã đóng"}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-foreground truncate">{job.title}</div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {job.salary} • SL: {job.openings} • Hạn: {job.deadlineDate}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateJob(idx, { isOpen: !isOpen })}
                      title={isOpen ? "Đóng tin tuyển dụng (ẩn khỏi trang công khai)" : "Mở lại tin tuyển dụng"}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        isOpen
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20"
                          : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20"
                      }`}
                    >
                      {isOpen ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{isOpen ? "Đóng tin" : "Mở lại"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      title="Đưa lên"
                      className="p-1 rounded-md border border-border hover:bg-muted disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === jobs.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      title="Đưa xuống"
                      className="p-1 rounded-md border border-border hover:bg-muted disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : job.id)}
                      title={isExpanded ? "Thu gọn" : "Chỉnh sửa chi tiết"}
                      className="p-1 rounded-md border border-border hover:bg-muted cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      title="Xóa tin này"
                      className="p-1 rounded-md text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Job Detail Editor */}
                {isExpanded && (
                  <div className="p-3 pt-2 border-t border-border space-y-3 bg-muted/15">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Tiêu đề vị trí
                        </label>
                        <input
                          type="text"
                          value={job.title}
                          onChange={(e) => updateJob(idx, { title: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Nhóm vị trí
                        </label>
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
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Mức lương
                        </label>
                        <input
                          type="text"
                          value={job.salary}
                          onChange={(e) => updateJob(idx, { salary: e.target.value })}
                          placeholder="4 - 7 Triệu"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Số lượng tuyển
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={job.openings}
                          onChange={(e) =>
                            updateJob(idx, { openings: Math.max(1, Number(e.target.value) || 1) })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Kinh nghiệm
                        </label>
                        <input
                          type="text"
                          value={job.experience}
                          onChange={(e) => updateJob(idx, { experience: e.target.value })}
                          placeholder="Không yêu cầu / Từ 6 tháng"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Khu vực
                        </label>
                        <input
                          type="text"
                          value={job.location}
                          onChange={(e) => updateJob(idx, { location: e.target.value })}
                          placeholder="Hồ Chí Minh"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Hình thức làm việc
                        </label>
                        <input
                          type="text"
                          value={job.employmentType}
                          onChange={(e) => updateJob(idx, { employmentType: e.target.value })}
                          placeholder="Part-time / Full-time"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Ngày đăng
                        </label>
                        <input
                          type="text"
                          value={job.postedDate}
                          onChange={(e) => updateJob(idx, { postedDate: e.target.value })}
                          placeholder="01/07/2026"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Hạn ứng tuyển
                        </label>
                        <input
                          type="text"
                          value={job.deadlineDate}
                          onChange={(e) => updateJob(idx, { deadlineDate: e.target.value })}
                          placeholder="01/01/2027"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        Tóm tắt lương giờ & phụ cấp (hiện trên thẻ)
                      </label>
                      <input
                        type="text"
                        value={job.hourlySummary || ""}
                        onChange={(e) => updateJob(idx, { hourlySummary: e.target.value })}
                        placeholder="VD: 22.000 - 23.000đ/h + thưởng chuyên cần +1.000đ/h"
                        className={inputCls}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Ca làm việc (mỗi dòng 1 ca)
                        </label>
                        <textarea
                          rows={3}
                          value={arrayToLines(job.shifts)}
                          onChange={(e) => updateJob(idx, { shifts: linesToArray(e.target.value) })}
                          className={`${inputCls} resize-y`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Ghi chú địa điểm làm việc
                        </label>
                        <textarea
                          rows={3}
                          value={job.workplaceNote || ""}
                          onChange={(e) => updateJob(idx, { workplaceNote: e.target.value })}
                          className={`${inputCls} resize-y`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                        Mô tả công việc (mỗi dòng 1 ý)
                      </label>
                      <textarea
                        rows={3}
                        value={arrayToLines(job.descriptions)}
                        onChange={(e) =>
                          updateJob(idx, { descriptions: linesToArray(e.target.value) })
                        }
                        className={`${inputCls} resize-y`}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Yêu cầu công việc (mỗi dòng 1 ý)
                        </label>
                        <textarea
                          rows={3}
                          value={arrayToLines(job.requirements)}
                          onChange={(e) =>
                            updateJob(idx, { requirements: linesToArray(e.target.value) })
                          }
                          className={`${inputCls} resize-y`}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
                          Quyền lợi & Thăng tiến (mỗi dòng 1 ý)
                        </label>
                        <textarea
                          rows={3}
                          value={arrayToLines(job.benefits)}
                          onChange={(e) =>
                            updateJob(idx, { benefits: linesToArray(e.target.value) })
                          }
                          className={`${inputCls} resize-y`}
                        />
                      </div>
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
