import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  action?: ReactNode;
}

export function PageHeader({ title, description, badge, action }: PageHeaderProps) {
  return (
    <div className="rounded-xl border border-slate-300/90 bg-white px-4 py-3 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-stretch gap-3 min-w-0">
        <span aria-hidden="true" className="w-1 rounded-full bg-primary shrink-0 my-0.5" />
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-950 leading-tight">
              {title}
            </h1>
            {badge}
          </div>
          {description && (
            <p className="text-xs text-slate-600 mt-0.5 leading-snug">{description}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0 flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}
