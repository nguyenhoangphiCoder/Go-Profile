import { cn } from "@/lib/utils";

type StatusTone = "success" | "warning" | "neutral" | "info";

const TONE_CLASSES: Record<StatusTone, string> = {
  success: "bg-emerald-100 text-emerald-800 border-emerald-300",
  warning: "bg-amber-100 text-amber-900 border-amber-300",
  info: "bg-blue-100 text-blue-800 border-blue-300",
  neutral: "bg-slate-200/80 text-slate-800 border-slate-300",
};

const DOT_CLASSES: Record<StatusTone, string> = {
  success: "bg-emerald-600",
  warning: "bg-amber-600",
  info: "bg-blue-600",
  neutral: "bg-slate-600",
};

export function StatusBadge({
  tone,
  children,
  dot = true,
  className,
}: {
  tone: StatusTone;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", DOT_CLASSES[tone])} />}
      {children}
    </span>
  );
}
