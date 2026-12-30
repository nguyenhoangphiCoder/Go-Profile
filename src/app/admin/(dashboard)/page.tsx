import Link from "next/link";
import {
  Plus,
  Link2,
  BarChart3,
  FileText,
  ChevronRight,
  Image as ImageIcon,
  ExternalLink,
  Pencil,
  Users,
  Globe,
  MapPin,
  BookOpen,
  Phone,
} from "lucide-react";
import { requireWorkspace } from "@/features/workspace/context";
import { hasRole, ROLE_LABELS } from "@/features/workspace/types";
import { getDashboardSummary } from "@/features/dashboard/queries";
import { ClicksTrendChart } from "@/features/dashboard/components/clicks-trend-chart";
import { StatusBadge } from "@/components/ui/badge";

export const instant = false;

const LEAD_STATUS_META: Record<
  string,
  { label: string; tone: "info" | "warning" | "success" | "neutral" }
> = {
  new: { label: "Mới", tone: "info" },
  contacted: { label: "Đã liên hệ", tone: "warning" },
  converted: { label: "Đã chốt", tone: "success" },
  spam: { label: "Spam", tone: "neutral" },
};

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

  const todayFormatted = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-8">
      {/* 1. Operational Header */}
      <div className="pb-3 border-b border-slate-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-stretch gap-2.5 min-w-0">
          <span aria-hidden="true" className="w-1 rounded-full bg-primary shrink-0 my-0.5" />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 leading-tight truncate">
              Bảng điều khiển
            </h1>
            <p className="text-xs text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-snug">
              <span className="font-semibold text-slate-800">{displayName}</span>
              <span className="text-slate-400">·</span>
              <span>{roleLabel}</span>
              <span className="text-slate-400">·</span>
              <span className="capitalize">{todayFormatted}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {summary.primaryPublicSlug && (
            <a
              href={`/${summary.primaryPublicSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-100 hover:border-slate-400 transition-colors shadow-2xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
              <span>Xem trang chính</span>
            </a>
          )}
          <Link
            href="/admin/site"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-100 hover:border-slate-400 transition-colors shadow-2xs"
          >
            <Globe className="w-3.5 h-3.5 text-slate-600" />
            <span>Cấu hình Website</span>
          </Link>
          {canEdit && (
            <Link
              href="/admin/pages/new"
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-800 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo trang mới</span>
            </Link>
          )}
        </div>
      </div>

      {/* 2. Unified 4-Column Segmented KPI Strip (Stripe / Vercel style) */}
      <section className="rounded-xl border border-slate-300/90 bg-white shadow-2xs overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {/* Metric 1: Pages */}
          <Link
            href="/admin/pages"
            className="group p-4 hover:bg-blue-50/35 transition-colors flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Trang xuất bản
              </span>
              <FileText className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[26px] leading-none font-bold tracking-tight text-slate-950 tabular-nums">
                {summary.publishedPagesCount}
              </span>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                / {summary.totalPagesCount} trang
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-700"
                  style={{ width: `${publishedRatio}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-600 tabular-nums shrink-0">
                {summary.draftPagesCount} nháp
              </span>
            </div>
          </Link>

          {/* Metric 2: Clicks */}
          <Link
            href="/admin/reports"
            className="group p-4 hover:bg-blue-50/35 transition-colors flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Tổng lượt bấm
              </span>
              <BarChart3 className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[26px] leading-none font-bold tracking-tight text-slate-950 tabular-nums">
                {summary.totalClicksCount.toLocaleString("vi-VN")}
              </span>
              {summary.clicksLast7Days > 0 && (
                <span className="text-[11px] font-semibold text-blue-800 bg-blue-100/80 px-1.5 py-0.5 rounded tabular-nums">
                  +{summary.clicksLast7Days} / 7 ngày
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-slate-600 truncate">
              {summary.clicksSummaryText}
            </p>
          </Link>

          {/* Metric 3: Leads */}
          <Link
            href="/admin/leads"
            className="group p-4 hover:bg-blue-50/35 transition-colors flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Khách hàng (Leads)
              </span>
              <Users className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[26px] leading-none font-bold tracking-tight text-slate-950 tabular-nums">
                {summary.totalLeadsCount.toLocaleString("vi-VN")}
              </span>
              {summary.newLeadsCount > 0 && (
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.5 rounded tabular-nums">
                  +{summary.newLeadsCount} mới
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-slate-600 truncate">
              {summary.newLeadsCount > 0
                ? `${summary.newLeadsCount} yêu cầu chờ liên hệ`
                : "Đã xử lý toàn bộ yêu cầu"}
            </p>
          </Link>

          {/* Metric 4: Links & Branches */}
          <Link
            href="/admin/links"
            className="group p-4 hover:bg-blue-50/35 transition-colors flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Liên kết &amp; Chi nhánh
              </span>
              <Link2 className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[26px] leading-none font-bold tracking-tight text-slate-950 tabular-nums">
                {summary.totalLinksCount}
              </span>
              <span className="text-xs font-medium text-slate-500">liên kết</span>
            </div>
            <p className="text-[11px] font-medium text-slate-600 truncate tabular-nums">
              {summary.activeLinksCount} đang bật · {summary.branchesCount} chi nhánh
            </p>
          </Link>
        </div>
      </section>

      {/* 3. Analytics & Live Leads Inbox (8 cols + 4 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8">
          <ClicksTrendChart
            dailyClicks7d={summary.dailyClicks7d}
            clicksLast7Days={summary.clicksLast7Days}
            topPages={summary.topPages}
          />
        </div>

        {/* Recent Leads Live Queue */}
        <div className="lg:col-span-4 rounded-xl border border-slate-300/90 bg-white shadow-2xs overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-950">Khách hàng gần đây</h2>
              {summary.newLeadsCount > 0 && (
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.5 rounded-full tabular-nums">
                  {summary.newLeadsCount} mới
                </span>
              )}
            </div>
            <Link
              href="/admin/leads"
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-0.5 transition-colors"
            >
              <span>Tất cả</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {summary.recentLeads.length === 0 ? (
            <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
              <Users className="w-6 h-6 text-slate-300 mb-2" />
              <p className="text-xs font-semibold text-slate-700">Chưa có khách hàng gửi form</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Yêu cầu từ form nhượng quyền, tuyển dụng sẽ hiện tại đây.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 flex-1">
              {summary.recentLeads.map((lead) => {
                const statusMeta = LEAD_STATUS_META[lead.status] ?? {
                  label: lead.status,
                  tone: "neutral" as const,
                };
                return (
                  <li
                    key={lead.id}
                    className="px-4 py-2.5 hover:bg-slate-50/90 transition-colors flex items-start justify-between gap-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-slate-900 truncate">
                          {lead.fullName}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600">
                        {lead.phone && (
                          <a
                            href={`tel:${lead.phone}`}
                            className="inline-flex items-center gap-1 font-mono font-semibold text-slate-800 hover:text-blue-700"
                          >
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{lead.phone}</span>
                          </a>
                        )}
                        <span className="text-slate-400">·</span>
                        <span className="truncate">{lead.formName}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <StatusBadge tone={statusMeta.tone} className="text-[10px] px-2 py-0">
                        {statusMeta.label}
                      </StatusBadge>
                      <span className="text-[10px] text-slate-500 tabular-nums">
                        {new Date(lead.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* 4. Compact Recent Pages Table + Operational Shortcuts (8 cols + 4 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Compact Recent Pages Table */}
        <div className="lg:col-span-8 rounded-xl border border-slate-300/90 bg-white shadow-2xs overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-950">Trang cập nhật gần đây</h2>
              <span className="text-[11px] font-semibold text-slate-700 bg-slate-200/80 px-1.5 py-0.5 rounded tabular-nums">
                {summary.totalPagesCount}
              </span>
            </div>
            <Link
              href="/admin/pages"
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-0.5 transition-colors"
            >
              <span>Tất cả trang</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {summary.recentPages.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900">Chưa có trang nào</p>
              <p className="text-xs text-slate-600">
                Tạo trang đầu tiên để bắt đầu xuất bản nội dung cho workspace.
              </p>
              {canEdit && (
                <Link
                  href="/admin/pages/new"
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-blue-800 transition-colors mt-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo trang mới</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    <th className="py-2 pl-3 pr-1.5 w-10 text-center whitespace-nowrap">STT</th>
                    <th className="py-2 px-2.5">Trang</th>
                    <th className="py-2 px-2.5 hidden sm:table-cell">Trạng thái</th>
                    <th className="py-2 px-2.5 hidden md:table-cell">Cập nhật</th>
                    <th className="py-2 pl-2.5 pr-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 text-[13px]">
                  {summary.recentPages.map((p, idx) => {
                    const isPublished = p.status === "published";
                    return (
                      <tr key={p.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="py-2 pl-3 pr-1.5 text-center text-xs font-medium text-slate-500 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-2 px-2.5 max-w-[260px]">
                          <Link
                            href={`/admin/pages/${p.id}`}
                            className="font-semibold text-slate-900 hover:text-blue-700 transition-colors block truncate"
                          >
                            {p.internalName}
                          </Link>
                          <div className="flex items-center gap-2 mt-0.5">
                            {p.slug && (
                              <span className="font-mono text-[11px] text-slate-600 truncate">
                                /{p.slug}
                              </span>
                            )}
                            <span className="sm:hidden">
                              <StatusBadge tone={isPublished ? "success" : "warning"}>
                                {isPublished ? "Xuất bản" : "Nháp"}
                              </StatusBadge>
                            </span>
                          </div>
                        </td>

                        <td className="py-2 px-2.5 whitespace-nowrap hidden sm:table-cell">
                          <StatusBadge tone={isPublished ? "success" : "warning"}>
                            {isPublished ? "Đã xuất bản" : "Bản nháp"}
                          </StatusBadge>
                        </td>

                        <td className="py-2 px-2.5 whitespace-nowrap text-xs text-slate-600 tabular-nums hidden md:table-cell">
                          {new Date(p.updatedAt).toLocaleDateString("vi-VN")}
                        </td>

                        <td className="py-2 pl-2.5 pr-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Link
                              href={`/admin/pages/${p.id}`}
                              className="h-7 px-2.5 rounded-lg border border-blue-200/90 bg-blue-50 text-blue-700 hover:bg-blue-700 hover:text-white hover:border-blue-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Sửa</span>
                            </Link>
                            {isPublished && p.slug ? (
                              <a
                                href={`/${p.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-7 h-7 rounded-lg border border-sky-200/90 bg-sky-50/70 text-sky-700 hover:bg-sky-600 hover:text-white hover:border-sky-600 inline-flex items-center justify-center transition-colors"
                                title={`Mở /${p.slug}`}
                                aria-label="Xem trang công khai"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            ) : (
                              <span
                                className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-100 text-slate-400 inline-flex items-center justify-center cursor-not-allowed"
                                title="Trang chưa xuất bản"
                                aria-hidden="true"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Compact 2x2 Operational Shortcuts */}
        <div className="lg:col-span-4 rounded-xl border border-slate-300/90 bg-white shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-950">Điều hướng nhanh</h2>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-slate-200/80">
            {[
              {
                href: "/admin/branches",
                icon: MapPin,
                label: "Chi nhánh",
                meta: `${summary.branchesCount} cửa hàng`,
              },
              {
                href: "/admin/links",
                icon: Link2,
                label: "Liên kết",
                meta: `${summary.activeLinksCount}/${summary.totalLinksCount} đang bật`,
              },
              {
                href: "/admin/media",
                icon: ImageIcon,
                label: "Kho hình ảnh",
                meta: "Logo & banner",
              },
              {
                href: "/admin/reports",
                icon: BarChart3,
                label: "Báo cáo",
                meta: "Phân tích click",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group p-3.5 hover:bg-blue-50/40 transition-colors flex flex-col gap-2"
                >
                  <Icon className="w-4 h-4 text-slate-500 group-hover:text-blue-700 transition-colors" />
                  <div className="min-w-0">
                    <span className="text-[13px] font-semibold text-slate-900 group-hover:text-blue-800 block truncate">
                      {item.label}
                    </span>
                    <span className="text-[11px] text-slate-600 block truncate">{item.meta}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          <Link
            href="/admin/guide"
            className="group flex items-center justify-between gap-2 px-4 py-2.5 border-t border-slate-200 bg-slate-50/80 hover:bg-blue-50/50 transition-colors"
          >
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 group-hover:text-blue-800">
              <BookOpen className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-700" />
              <span>Hướng dẫn vận hành CMS</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700" />
          </Link>
        </div>
      </section>
    </div>
  );
}
