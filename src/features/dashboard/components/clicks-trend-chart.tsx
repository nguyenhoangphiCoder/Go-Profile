import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { DashboardDailyClickPoint, DashboardTopPage } from "../queries";

interface ClicksTrendChartProps {
  dailyClicks7d: DashboardDailyClickPoint[];
  clicksLast7Days: number;
  topPages: DashboardTopPage[];
}

export function ClicksTrendChart({
  dailyClicks7d,
  clicksLast7Days,
  topPages,
}: ClicksTrendChartProps) {
  const maxDayClicks = Math.max(...dailyClicks7d.map((d) => d.clicks), 1);
  const topPageMax = Math.max(...topPages.map((p) => p.clicks), 1);

  return (
    <div className="rounded-xl border border-slate-300/90 bg-white shadow-2xs overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="text-sm font-bold text-slate-950 truncate">Lượt bấm 7 ngày qua</h2>
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md tabular-nums shrink-0">
            {clicksLast7Days.toLocaleString("vi-VN")} lượt
          </span>
        </div>
        <Link
          href="/admin/reports"
          className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-0.5 shrink-0 transition-colors"
        >
          <span>Báo cáo chi tiết</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Bar Chart Body */}
      <div className="px-4 sm:px-5 pt-5 pb-4">
        <div className="relative h-40 flex items-end justify-between gap-2 sm:gap-3">
          {/* Subtle horizontal gridlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-6"
          >
            <div className="border-t border-dashed border-slate-200/90 w-full" />
            <div className="border-t border-dashed border-slate-200/90 w-full" />
            <div className="border-t border-slate-200 w-full" />
          </div>

          {dailyClicks7d.map((day) => {
            const pct =
              day.clicks > 0 ? Math.max(8, Math.round((day.clicks / maxDayClicks) * 100)) : 0;
            return (
              <div
                key={day.dateKey}
                className="relative z-10 flex-1 h-full flex flex-col items-center justify-end group"
              >
                {/* Value label above bar */}
                <span
                  className={`text-[11px] font-semibold tabular-nums mb-1 transition-colors ${
                    day.clicks > 0
                      ? day.isToday
                        ? "text-blue-700"
                        : "text-slate-700 group-hover:text-blue-700"
                      : "text-slate-400"
                  }`}
                >
                  {day.clicks}
                </span>

                {/* Track + Bar */}
                <div className="w-full max-w-[38px] h-[104px] rounded-t-md bg-slate-100/90 flex items-end overflow-hidden border border-slate-200/70">
                  <div
                    className={`w-full rounded-t-[4px] transition-all duration-300 ${
                      day.isToday ? "bg-blue-700" : "bg-blue-500/85 group-hover:bg-blue-700"
                    }`}
                    style={{ height: `${pct}%` }}
                    title={`${day.weekday} (${day.label}): ${day.clicks} lượt bấm`}
                  />
                </div>

                {/* X-axis label */}
                <div className="mt-1.5 text-center leading-tight">
                  <span
                    className={`text-[11px] block ${
                      day.isToday ? "font-bold text-blue-700" : "font-medium text-slate-600"
                    }`}
                  >
                    {day.isToday ? "Hôm nay" : day.weekday}
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums hidden sm:block">
                    {day.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Pages Inline Footer */}
      {topPages.length > 0 && (
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50/70 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Trang thu hút nhiều lượt bấm nhất
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {topPages.map((pg) => {
              const widthPct = Math.max(10, Math.round((pg.clicks / topPageMax) * 100));
              return (
                <Link
                  key={pg.id}
                  href={`/admin/pages/${pg.id}`}
                  className="group rounded-lg border border-slate-200/90 bg-white px-2.5 py-2 hover:border-blue-400 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800 group-hover:text-blue-700 truncate">
                      {pg.name}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-slate-900 tabular-nums shrink-0">
                      {pg.clicks.toLocaleString("vi-VN")}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
