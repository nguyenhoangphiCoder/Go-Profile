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
    activeItem: "bg-amber-50 text-amber-950 font-semibold shadow-2xs ring-1 ring-amber-200/90",
    activeBar: "bg-amber-500",
    activeIconWrap: "bg-amber-100",
    activeIcon: "text-amber-700",
    idleIcon: "text-amber-600 group-hover:text-amber-700",
    hoverItem: "hover:bg-amber-50/70 hover:text-stone-900",
  },
  sky: {
    activeItem: "bg-sky-50 text-sky-950 font-semibold shadow-2xs ring-1 ring-sky-200/90",
    activeBar: "bg-sky-500",
    activeIconWrap: "bg-sky-100",
    activeIcon: "text-sky-700",
    idleIcon: "text-sky-600 group-hover:text-sky-700",
    hoverItem: "hover:bg-sky-50/70 hover:text-stone-900",
  },
  indigo: {
    activeItem: "bg-indigo-50 text-indigo-950 font-semibold shadow-2xs ring-1 ring-indigo-200/90",
    activeBar: "bg-indigo-500",
    activeIconWrap: "bg-indigo-100",
    activeIcon: "text-indigo-700",
    idleIcon: "text-indigo-600 group-hover:text-indigo-700",
    hoverItem: "hover:bg-indigo-50/70 hover:text-stone-900",
  },
  violet: {
    activeItem: "bg-violet-50 text-violet-950 font-semibold shadow-2xs ring-1 ring-violet-200/90",
    activeBar: "bg-violet-500",
    activeIconWrap: "bg-violet-100",
    activeIcon: "text-violet-700",
    idleIcon: "text-violet-600 group-hover:text-violet-700",
    hoverItem: "hover:bg-violet-50/70 hover:text-stone-900",
  },
  emerald: {
    activeItem:
      "bg-emerald-50 text-emerald-950 font-semibold shadow-2xs ring-1 ring-emerald-200/90",
    activeBar: "bg-emerald-500",
    activeIconWrap: "bg-emerald-100",
    activeIcon: "text-emerald-700",
    idleIcon: "text-emerald-600 group-hover:text-emerald-700",
    hoverItem: "hover:bg-emerald-50/70 hover:text-stone-900",
  },
  rose: {
    activeItem: "bg-rose-50 text-rose-950 font-semibold shadow-2xs ring-1 ring-rose-200/90",
    activeBar: "bg-rose-500",
    activeIconWrap: "bg-rose-100",
    activeIcon: "text-rose-700",
    idleIcon: "text-rose-600 group-hover:text-rose-700",
    hoverItem: "hover:bg-rose-50/70 hover:text-stone-900",
  },
  cyan: {
    activeItem: "bg-cyan-50 text-cyan-950 font-semibold shadow-2xs ring-1 ring-cyan-200/90",
    activeBar: "bg-cyan-500",
    activeIconWrap: "bg-cyan-100",
    activeIcon: "text-cyan-700",
    idleIcon: "text-cyan-600 group-hover:text-cyan-700",
    hoverItem: "hover:bg-cyan-50/70 hover:text-stone-900",
  },
  orange: {
    activeItem: "bg-orange-50 text-orange-950 font-semibold shadow-2xs ring-1 ring-orange-200/90",
    activeBar: "bg-orange-500",
    activeIconWrap: "bg-orange-100",
    activeIcon: "text-orange-700",
    idleIcon: "text-orange-600 group-hover:text-orange-700",
    hoverItem: "hover:bg-orange-50/70 hover:text-stone-900",
  },
  teal: {
    activeItem: "bg-teal-50 text-teal-950 font-semibold shadow-2xs ring-1 ring-teal-200/90",
    activeBar: "bg-teal-500",
    activeIconWrap: "bg-teal-100",
    activeIcon: "text-teal-700",
    idleIcon: "text-teal-600 group-hover:text-teal-700",
    hoverItem: "hover:bg-teal-50/70 hover:text-stone-900",
  },
  blue: {
    activeItem: "bg-blue-50 text-blue-950 font-semibold shadow-2xs ring-1 ring-blue-200/90",
    activeBar: "bg-blue-500",
    activeIconWrap: "bg-blue-100",
    activeIcon: "text-blue-700",
    idleIcon: "text-blue-600 group-hover:text-blue-700",
    hoverItem: "hover:bg-blue-50/70 hover:text-stone-900",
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
          <p className="px-3 text-[10.5px] font-bold uppercase tracking-wider text-stone-500">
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
