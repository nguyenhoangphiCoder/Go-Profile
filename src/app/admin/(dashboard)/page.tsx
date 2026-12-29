import Link from "next/link";
import {
  Plus,
  Link2,
  BarChart3,
  FileText,
  ArrowUpRight,
  Image as ImageIcon,
  ExternalLink,
  Pencil,
  Users,
  Globe,
  MapPin,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { requireWorkspace } from "@/features/workspace/context";
import { hasRole, ROLE_LABELS } from "@/features/workspace/types";
import { getDashboardSummary } from "@/features/dashboard/queries";
import { StatusBadge } from "@/components/ui/badge";

export const instant = false;

export default async function AdminDashboardPage() {
  const ctx = await requireWorkspace();
  const summary = await getDashboardSummary(ctx.workspace.id);
  const displayName = ctx.user.displayName || ctx.user.email || "Quản trị viên";
  const canEdit = hasRole(ctx.role, "editor");
  const roleLabel = ctx.isPlatformAdmin ? "SuperAdmin" : ROLE_LABELS[ctx.role];

  const publishedRatio =
    summary.totalPagesCount > 0
      ? Math.round((summary.publishedPagesCount / summary.totalPagesCount) * 100)
      : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-8">
      {/* 1. Executive Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 p-6 sm:p-7 text-white shadow-lg shadow-blue-600/15">
        {/* Decorative subtle light glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-sky-300/15 blur-3xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                <span>{ctx.workspace.name}</span>
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-950/30 border border-white/15 text-[11px] font-medium text-blue-100">
                {roleLabel}
              </span>
            </div>

            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight leading-tight">
              Xin chào, {displayName}
            </h1>
            <p className="text-sm text-blue-100/95 leading-relaxed">
              Theo dõi nhanh trạng thái xuất bản trang, lượt tương tác, khách hàng tiềm năng và thao
              tác quản trị trong workspace của bạn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {summary.primaryPublicSlug && (
              <a
                href={`/${summary.primaryPublicSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-[13px] font-semibold text-white transition-colors backdrop-blur-xs"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Xem trang chính</span>
              </a>
            )}
            <Link
              href="/admin/site"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-[13px] font-semibold text-white transition-colors backdrop-blur-xs"
            >
              <Globe className="w-4 h-4" />
              <span>Cấu hình Website</span>
            </Link>
            {canEdit && (
              <Link
                href="/admin/pages/new"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-[13px] font-bold shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Tạo trang mới</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. 4-Column KPI Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Trang xuất bản */}
        <div className="group rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Trang xuất bản
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {summary.publishedPagesCount}
                </span>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  / {summary.totalPagesCount} trang
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="w-full h-1.5 rounded-full bg-blue-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${publishedRatio}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{publishedRatio}% đã công khai</span>
              <span>{summary.draftPagesCount} bản nháp</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <Link
              href="/admin/pages"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 transition-colors"
            >
              <span>Quản lý tất cả trang</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* KPI 2: Lượt bấm ghi nhận */}
        <div className="group rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Tổng lượt bấm
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {summary.totalClicksCount.toLocaleString("vi-VN")}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {summary.clicksSummaryText}
          </p>

          <div className="pt-3 border-t border-slate-100">
            <Link
              href="/admin/reports"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 transition-colors"
            >
              <span>Xem báo cáo chi tiết</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* KPI 3: Khách hàng (Leads) */}
        <div className="group rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs hover:shadow-md hover:border-emerald-200 transition-all flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Khách hàng (Leads)
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {summary.totalLeadsCount.toLocaleString("vi-VN")}
                </span>
                {summary.newLeadsCount > 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                    +{summary.newLeadsCount} mới
                  </span>
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {summary.newLeadsCount > 0
              ? `Có ${summary.newLeadsCount} yêu cầu mới đang chờ đội ngũ liên hệ.`
              : "Tất cả yêu cầu khách hàng đã được cập nhật trạng thái."}
          </p>

          <div className="pt-3 border-t border-slate-100">
            <Link
              href="/admin/leads"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 transition-colors"
            >
              <span>Quản lý khách hàng</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* KPI 4: Kho liên kết & Chi nhánh */}
        <div className="group rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs hover:shadow-md hover:border-sky-200 transition-all flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Liên kết &amp; Chi nhánh
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {summary.totalLinksCount}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  liên kết · {summary.branchesCount} quán
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
              <Link2 className="w-5 h-5" />
            </div>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {summary.activeLinksCount}/{summary.totalLinksCount} liên kết đang bật ·{" "}
            {summary.linksSummaryText}
          </p>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <Link
              href="/admin/links"
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 inline-flex items-center gap-1 transition-colors"
            >
              <span>Kho liên kết</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/admin/branches"
              className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              Chi nhánh →
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Main Content Bento Grid: Recent Pages + Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2/3: Recent Pages */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/85 bg-white shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-[15px] font-bold text-slate-900 truncate">
                    Trang cập nhật gần đây
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600 tabular-nums">
                    {summary.totalPagesCount}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  Truy cập nhanh để chỉnh sửa nội dung hoặc mở xem trang công khai
                </p>
              </div>
            </div>
            <Link
              href="/admin/pages"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors shrink-0"
            >
              <span>Xem tất cả</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {summary.recentPages.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">Chưa có trang hồ sơ nào</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Bắt đầu tạo trang đầu tiên để xuất bản nội dung cho thương hiệu của bạn.
                </p>
              </div>
              {canEdit && (
                <Link
                  href="/admin/pages/new"
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tạo trang đầu tiên</span>
                </Link>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.recentPages.map((p) => {
                const isPublished = p.status === "published";
                return (
                  <li
                    key={p.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-blue-50/35 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                          isPublished
                            ? "bg-emerald-50 border-emerald-200/70 text-emerald-600"
                            : "bg-amber-50 border-amber-200/70 text-amber-600"
                        }`}
                      >
                        {isPublished ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/admin/pages/${p.id}`}
                            className="text-[13px] font-semibold text-slate-900 hover:text-blue-700 transition-colors truncate"
                          >
                            {p.internalName}
                          </Link>
                          <StatusBadge tone={isPublished ? "success" : "warning"}>
                            {isPublished ? "Đã xuất bản" : "Bản nháp"}
                          </StatusBadge>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                          {p.slug && (
                            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              /{p.slug}
                            </span>
                          )}
                          <span className="tabular-nums">
                            Cập nhật {new Date(p.updatedAt).toLocaleDateString("vi-VN")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Link
                        href={`/admin/pages/${p.id}`}
                        className="h-8 px-3 rounded-lg border border-blue-200/90 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 text-xs font-semibold shadow-2xs inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Sửa</span>
                      </Link>
                      {isPublished && p.slug ? (
                        <a
                          href={`/${p.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-8 h-8 rounded-lg border border-sky-200/90 bg-sky-50/70 text-sky-700 hover:bg-sky-600 hover:text-white hover:border-sky-600 inline-flex items-center justify-center transition-colors"
                          title="Xem trang công khai"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span
                          className="w-8 h-8 rounded-lg border border-slate-200/70 bg-slate-50 text-slate-300 inline-flex items-center justify-center cursor-not-allowed"
                          title="Trang chưa xuất bản"
                          aria-hidden="true"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right 1/3: Quick Shortcuts + Guide Card */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/85 bg-white shadow-2xs p-5 space-y-4">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">Lối tắt nhanh</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Truy cập nhanh các công cụ thường dùng
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {canEdit && (
                <Link
                  href="/admin/pages/new"
                  className="group flex items-center gap-3 p-3 rounded-xl border border-blue-200/80 bg-blue-50/50 hover:bg-blue-600 hover:border-blue-600 transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-600 text-white group-hover:bg-white group-hover:text-blue-600 flex items-center justify-center shrink-0 transition-colors">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[13px] font-semibold text-blue-950 group-hover:text-white block transition-colors">
                      Tạo trang hồ sơ mới
                    </span>
                    <span className="text-[11px] text-blue-700/80 group-hover:text-blue-100 block truncate transition-colors">
                      Khởi tạo slug và trình bày nội dung
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-blue-500 group-hover:text-white shrink-0 transition-colors" />
                </Link>
              )}

              <Link
                href="/admin/branches"
                className="group flex items-center gap-3 p-3 rounded-xl border border-slate-200/80 hover:border-teal-300 hover:bg-teal-50/40 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-semibold text-slate-900 block">
                    Hệ thống chi nhánh
                  </span>
                  <span className="text-[11px] text-slate-500 block truncate">
                    Quản lý {summary.branchesCount} cửa hàng &amp; tọa độ bản đồ
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 shrink-0 transition-colors" />
              </Link>

              <Link
                href="/admin/media"
                className="group flex items-center gap-3 p-3 rounded-xl border border-slate-200/80 hover:border-amber-300 hover:bg-amber-50/40 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-semibold text-slate-900 block">
                    Kho hình ảnh
                  </span>
                  <span className="text-[11px] text-slate-500 block truncate">
                    Tải lên ảnh đại diện, banner, icon
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 shrink-0 transition-colors" />
              </Link>

              <Link
                href="/admin/reports"
                className="group flex items-center gap-3 p-3 rounded-xl border border-slate-200/80 hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[13px] font-semibold text-slate-900 block">
                    Báo cáo hiệu suất
                  </span>
                  <span className="text-[11px] text-slate-500 block truncate">
                    Theo dõi lượt bấm theo ngày &amp; kênh
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 shrink-0 transition-colors" />
              </Link>
            </div>
          </div>

          {/* Guide & Support Mini Card */}
          <Link
            href="/admin/guide"
            className="group block rounded-2xl border border-blue-200/75 bg-gradient-to-br from-blue-50/90 to-sky-50/70 p-4 hover:border-blue-300 hover:shadow-xs transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white text-blue-600 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-2xs">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-bold text-blue-950">Hướng dẫn sử dụng CMS</span>
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <p className="text-xs text-blue-800/80 mt-0.5 leading-relaxed">
                  Tra cứu nhanh cách tạo trang, gắn menu 2 cấp, khôi phục trang đã xóa và quản lý
                  leads.
                </p>
              </div>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
