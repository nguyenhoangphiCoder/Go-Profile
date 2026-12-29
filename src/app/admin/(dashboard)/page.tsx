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
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* 1. Clean Operational Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-300">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">{ctx.workspace.name}</span>
            <span>·</span>
            <span className="font-medium">{roleLabel}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 truncate">
            Xin chào, {displayName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {summary.primaryPublicSlug && (
            <a
              href={`/${summary.primaryPublicSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-300 bg-white text-[13px] font-semibold text-slate-800 hover:bg-slate-100 hover:border-slate-400 transition-colors shadow-2xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
              <span>Xem trang chính</span>
            </a>
          )}
          <Link
            href="/admin/site"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-300 bg-white text-[13px] font-semibold text-slate-800 hover:bg-slate-100 hover:border-slate-400 transition-colors shadow-2xs"
          >
            <Globe className="w-3.5 h-3.5 text-slate-600" />
            <span>Cấu hình Website</span>
          </Link>
          {canEdit && (
            <Link
              href="/admin/pages/new"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-[13px] font-semibold hover:bg-blue-800 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo trang mới</span>
            </Link>
          )}
        </div>
      </div>

      {/* 2. Clean 4-Column Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Link
          href="/admin/pages"
          className="group rounded-xl border border-slate-300/90 bg-white p-4 shadow-2xs hover:border-blue-500 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Trang xuất bản</span>
            <FileText className="w-4 h-4 text-slate-500 group-hover:text-blue-700 transition-colors" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
                {summary.publishedPagesCount}
              </span>
              <span className="text-xs font-medium text-slate-600 tabular-nums">
                / {summary.totalPagesCount} trang
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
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
          </div>
        </Link>

        <Link
          href="/admin/reports"
          className="group rounded-xl border border-slate-300/90 bg-white p-4 shadow-2xs hover:border-blue-500 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Tổng lượt bấm</span>
            <BarChart3 className="w-4 h-4 text-slate-500 group-hover:text-blue-700 transition-colors" />
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-slate-950 tabular-nums block">
              {summary.totalClicksCount.toLocaleString("vi-VN")}
            </span>
            <p className="mt-1.5 text-[11px] font-medium text-slate-600 truncate">
              {summary.clicksSummaryText}
            </p>
          </div>
        </Link>

        <Link
          href="/admin/leads"
          className="group rounded-xl border border-slate-300/90 bg-white p-4 shadow-2xs hover:border-blue-500 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Khách hàng (Leads)</span>
            <Users className="w-4 h-4 text-slate-500 group-hover:text-blue-700 transition-colors" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
                {summary.totalLeadsCount.toLocaleString("vi-VN")}
              </span>
              {summary.newLeadsCount > 0 && (
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.5 rounded-md tabular-nums">
                  +{summary.newLeadsCount} mới
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-slate-600 truncate">
              {summary.newLeadsCount > 0
                ? `${summary.newLeadsCount} yêu cầu đang chờ liên hệ`
                : "Không có yêu cầu mới chưa xử lý"}
            </p>
          </div>
        </Link>

        <Link
          href="/admin/links"
          className="group rounded-xl border border-slate-300/90 bg-white p-4 shadow-2xs hover:border-blue-500 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Liên kết &amp; Chi nhánh</span>
            <Link2 className="w-4 h-4 text-slate-500 group-hover:text-blue-700 transition-colors" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
                {summary.totalLinksCount}
              </span>
              <span className="text-xs font-medium text-slate-600">liên kết</span>
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-slate-600 truncate tabular-nums">
              {summary.activeLinksCount} đang bật · {summary.branchesCount} chi nhánh
            </p>
          </div>
        </Link>
      </div>

      {/* 3. Main Operational Grid (Table 8 cols + Sidebar panel 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Recent Pages Table */}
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
            <div className="p-10 text-center space-y-2.5">
              <p className="text-sm font-medium text-slate-900">Chưa có trang nào</p>
              <p className="text-xs text-slate-500">
                Tạo trang đầu tiên để bắt đầu xuất bản nội dung cho workspace.
              </p>
              {canEdit && (
                <Link
                  href="/admin/pages/new"
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-blue-700 transition-colors mt-1"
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
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    <th className="py-2 pl-3.5 pr-2.5">Trang</th>
                    <th className="py-2 px-2.5 hidden sm:table-cell">Trạng thái</th>
                    <th className="py-2 px-2.5 hidden md:table-cell">Cập nhật</th>
                    <th className="py-2 pl-2.5 pr-3.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {summary.recentPages.map((p) => {
                    const isPublished = p.status === "published";
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2 pl-3.5 pr-2.5 max-w-[260px]">
                          <Link
                            href={`/admin/pages/${p.id}`}
                            className="font-medium text-slate-900 hover:text-blue-600 transition-colors block truncate"
                          >
                            {p.internalName}
                          </Link>
                          <div className="flex items-center gap-2 mt-0.5">
                            {p.slug && (
                              <span className="font-mono text-[11px] text-slate-500 truncate">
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

                        <td className="py-2 px-2.5 whitespace-nowrap text-xs text-slate-500 tabular-nums hidden md:table-cell">
                          {new Date(p.updatedAt).toLocaleDateString("vi-VN")}
                        </td>

                        <td className="py-2 pl-2.5 pr-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Link
                              href={`/admin/pages/${p.id}`}
                              className="h-7 px-2.5 rounded-lg border border-blue-200/90 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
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
                                className="w-7 h-7 rounded-lg border border-slate-200/70 bg-slate-50 text-slate-300 inline-flex items-center justify-center cursor-not-allowed"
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

        {/* Right: Clean Navigation List */}
        <div className="lg:col-span-4 rounded-xl border border-slate-300/90 bg-white shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-950">Truy cập nhanh</h2>
          </div>

          <nav className="divide-y divide-slate-200/70">
            {[
              {
                href: "/admin/branches",
                icon: MapPin,
                label: "Hệ thống chi nhánh",
                meta: `${summary.branchesCount} đang hoạt động`,
              },
              {
                href: "/admin/links",
                icon: Link2,
                label: "Danh mục liên kết",
                meta: `${summary.activeLinksCount}/${summary.totalLinksCount} đang bật`,
              },
              {
                href: "/admin/media",
                icon: ImageIcon,
                label: "Kho hình ảnh",
                meta: "Logo, banner, hình sản phẩm",
              },
              {
                href: "/admin/reports",
                icon: BarChart3,
                label: "Báo cáo hiệu suất",
                meta: "Lượt bấm theo ngày & trang",
              },
              {
                href: "/admin/guide",
                icon: BookOpen,
                label: "Hướng dẫn sử dụng",
                meta: "Tài liệu vận hành hệ thống",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0 transition-colors" />
                    <div className="min-w-0">
                      <span className="text-[13px] font-medium text-slate-800 group-hover:text-slate-950 block truncate">
                        {item.label}
                      </span>
                      <span className="text-[11px] text-slate-500 block truncate">{item.meta}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 shrink-0 transition-colors" />
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
