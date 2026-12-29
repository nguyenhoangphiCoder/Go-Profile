"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Globe,
  MapPin,
  Inbox,
  Link2,
  Image as ImageIcon,
  BarChart3,
  Users,
  ShieldCheck,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { WorkspaceFeatures } from "@/features/workspace/types";

function NavPendingSpinner() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return <Loader2 className="w-3.5 h-3.5 animate-spin ml-auto shrink-0 opacity-70" />;
}

type NavAccent =
  "amber" | "sky" | "indigo" | "violet" | "emerald" | "rose" | "cyan" | "orange" | "teal" | "blue";

const ACCENT_STYLES: Record<
  NavAccent,
  {
    activeItem: string;
    activeBar: string;
    activeIconWrap: string;
    activeIcon: string;
    idleIcon: string;
    hoverItem: string;
  }
> = {
  amber: {
    activeItem:
      "bg-amber-500/12 text-amber-950 dark:text-amber-100 font-semibold shadow-2xs ring-1 ring-amber-500/20",
    activeBar: "bg-amber-500",
    activeIconWrap: "bg-amber-500/15",
    activeIcon: "text-amber-600 dark:text-amber-400",
    idleIcon: "text-amber-600/80 dark:text-amber-400/80 group-hover:text-amber-600",
    hoverItem: "hover:bg-amber-500/[0.07] hover:text-foreground",
  },
  sky: {
    activeItem:
      "bg-sky-500/12 text-sky-950 dark:text-sky-100 font-semibold shadow-2xs ring-1 ring-sky-500/20",
    activeBar: "bg-sky-500",
    activeIconWrap: "bg-sky-500/15",
    activeIcon: "text-sky-600 dark:text-sky-400",
    idleIcon: "text-sky-600/80 dark:text-sky-400/80 group-hover:text-sky-600",
    hoverItem: "hover:bg-sky-500/[0.07] hover:text-foreground",
  },
  indigo: {
    activeItem:
      "bg-indigo-500/12 text-indigo-950 dark:text-indigo-100 font-semibold shadow-2xs ring-1 ring-indigo-500/20",
    activeBar: "bg-indigo-500",
    activeIconWrap: "bg-indigo-500/15",
    activeIcon: "text-indigo-600 dark:text-indigo-400",
    idleIcon: "text-indigo-600/80 dark:text-indigo-400/80 group-hover:text-indigo-600",
    hoverItem: "hover:bg-indigo-500/[0.07] hover:text-foreground",
  },
  violet: {
    activeItem:
      "bg-violet-500/12 text-violet-950 dark:text-violet-100 font-semibold shadow-2xs ring-1 ring-violet-500/20",
    activeBar: "bg-violet-500",
    activeIconWrap: "bg-violet-500/15",
    activeIcon: "text-violet-600 dark:text-violet-400",
    idleIcon: "text-violet-600/80 dark:text-violet-400/80 group-hover:text-violet-600",
    hoverItem: "hover:bg-violet-500/[0.07] hover:text-foreground",
  },
  emerald: {
    activeItem:
      "bg-emerald-500/12 text-emerald-950 dark:text-emerald-100 font-semibold shadow-2xs ring-1 ring-emerald-500/20",
    activeBar: "bg-emerald-500",
    activeIconWrap: "bg-emerald-500/15",
    activeIcon: "text-emerald-600 dark:text-emerald-400",
    idleIcon: "text-emerald-600/80 dark:text-emerald-400/80 group-hover:text-emerald-600",
    hoverItem: "hover:bg-emerald-500/[0.07] hover:text-foreground",
  },
  rose: {
    activeItem:
      "bg-rose-500/12 text-rose-950 dark:text-rose-100 font-semibold shadow-2xs ring-1 ring-rose-500/20",
    activeBar: "bg-rose-500",
    activeIconWrap: "bg-rose-500/15",
    activeIcon: "text-rose-600 dark:text-rose-400",
    idleIcon: "text-rose-600/80 dark:text-rose-400/80 group-hover:text-rose-600",
    hoverItem: "hover:bg-rose-500/[0.07] hover:text-foreground",
  },
  cyan: {
    activeItem:
      "bg-cyan-500/12 text-cyan-950 dark:text-cyan-100 font-semibold shadow-2xs ring-1 ring-cyan-500/20",
    activeBar: "bg-cyan-500",
    activeIconWrap: "bg-cyan-500/15",
    activeIcon: "text-cyan-600 dark:text-cyan-400",
    idleIcon: "text-cyan-600/80 dark:text-cyan-400/80 group-hover:text-cyan-600",
    hoverItem: "hover:bg-cyan-500/[0.07] hover:text-foreground",
  },
  orange: {
    activeItem:
      "bg-orange-500/12 text-orange-950 dark:text-orange-100 font-semibold shadow-2xs ring-1 ring-orange-500/20",
    activeBar: "bg-orange-500",
    activeIconWrap: "bg-orange-500/15",
    activeIcon: "text-orange-600 dark:text-orange-400",
    idleIcon: "text-orange-600/80 dark:text-orange-400/80 group-hover:text-orange-600",
    hoverItem: "hover:bg-orange-500/[0.07] hover:text-foreground",
  },
  teal: {
    activeItem:
      "bg-teal-500/12 text-teal-950 dark:text-teal-100 font-semibold shadow-2xs ring-1 ring-teal-500/20",
    activeBar: "bg-teal-500",
    activeIconWrap: "bg-teal-500/15",
    activeIcon: "text-teal-600 dark:text-teal-400",
    idleIcon: "text-teal-600/80 dark:text-teal-400/80 group-hover:text-teal-600",
    hoverItem: "hover:bg-teal-500/[0.07] hover:text-foreground",
  },
  blue: {
    activeItem:
      "bg-blue-500/12 text-blue-950 dark:text-blue-100 font-semibold shadow-2xs ring-1 ring-blue-500/20",
    activeBar: "bg-blue-500",
    activeIconWrap: "bg-blue-500/15",
    activeIcon: "text-blue-600 dark:text-blue-400",
    idleIcon: "text-blue-600/80 dark:text-blue-400/80 group-hover:text-blue-600",
    hoverItem: "hover:bg-blue-500/[0.07] hover:text-foreground",
  },
};

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  accent: NavAccent;
  exact?: boolean;
  feature?: keyof WorkspaceFeatures;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const BASE_GROUPS: NavGroup[] = [
  {
    label: "Tổng quan",
    items: [
      {
        name: "Bảng điều khiển",
        href: "/admin",
        icon: LayoutDashboard,
        accent: "amber",
        exact: true,
      },
      {
        name: "Hướng dẫn sử dụng",
        href: "/admin/guide",
        icon: BookOpen,
        accent: "sky",
      },
    ],
  },
  {
    label: "Nội dung",
    items: [
      { name: "Quản lý trang", href: "/admin/pages", icon: FileText, accent: "indigo" },
      {
        name: "Cấu hình Website",
        href: "/admin/site",
        icon: Globe,
        accent: "violet",
        feature: "landing",
      },
      {
        name: "Hệ thống chi nhánh",
        href: "/admin/branches",
        icon: MapPin,
        accent: "emerald",
        feature: "branches",
      },
      {
        name: "Khách hàng (Leads)",
        href: "/admin/leads",
        icon: Inbox,
        accent: "rose",
        feature: "leads",
      },
      { name: "Danh mục liên kết", href: "/admin/links", icon: Link2, accent: "cyan" },
      { name: "Kho hình ảnh", href: "/admin/media", icon: ImageIcon, accent: "orange" },
    ],
  },
  {
    label: "Phân tích",
    items: [{ name: "Báo cáo thống kê", href: "/admin/reports", icon: BarChart3, accent: "teal" }],
  },
];

const MEMBERS_ITEM: NavItem = {
  name: "Thành viên",
  href: "/admin/members",
  icon: Users,
  accent: "blue",
};
const SYSTEM_ITEM: NavItem = {
  name: "Quản trị hệ thống",
  href: "/admin/system",
  icon: ShieldCheck,
  accent: "amber",
};

export interface AdminNavProps {
  showMembers?: boolean;
  showSystem?: boolean;
  features?: WorkspaceFeatures;
  isPlatformAdmin?: boolean;
}

export function AdminNav({
  showMembers = false,
  showSystem = false,
  features,
  isPlatformAdmin = false,
}: AdminNavProps) {
  const pathname = usePathname();

  const adminItems: NavItem[] = [
    ...(showMembers ? [MEMBERS_ITEM] : []),
    ...(showSystem ? [SYSTEM_ITEM] : []),
  ];

  const filteredBaseGroups: NavGroup[] = BASE_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (!item.feature || isPlatformAdmin || !features) return true;
      return Boolean(features[item.feature]);
    }),
  })).filter((group) => group.items.length > 0);

  const groups: NavGroup[] = [
    ...filteredBaseGroups,
    ...(adminItems.length > 0 ? [{ label: "Quản trị", items: adminItems }] : []),
  ];

  return (
    <nav className="space-y-5" aria-label="Điều hướng chính">
      {groups.map((group) => (
        <div key={group.label} className="space-y-1">
          <p className="px-3 text-[10.5px] font-bold uppercase tracking-wider text-amber-900/55 dark:text-amber-300/60">
            {group.label}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const style = ACCENT_STYLES[item.accent];
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-[13px] transition-all",
                    isActive
                      ? style.activeItem
                      : cn("text-muted-foreground font-medium", style.hoverItem)
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full",
                        style.activeBar
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                      isActive
                        ? style.activeIconWrap
                        : "bg-transparent group-hover:bg-background/70"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0 transition-colors",
                        isActive ? style.activeIcon : style.idleIcon
                      )}
                    />
                  </span>
                  <span className="truncate">{item.name}</span>
                  <NavPendingSpinner />
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
