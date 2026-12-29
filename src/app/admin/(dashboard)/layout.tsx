import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, ExternalLink } from "lucide-react";
import { requireWorkspace } from "@/features/workspace/context";
import { ROLE_LABELS } from "@/features/workspace/types";
import { WorkspaceSwitcher } from "@/components/admin/workspace-switcher";
import { getPrimaryPublicSlug } from "@/features/dashboard/queries";
import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/admin/logout-button";
import { MobileSidebar } from "@/components/admin/mobile-sidebar";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { clientEnv } from "@/lib/env.client";

export const instant = false;

async function getWorkspaceBranding(workspaceId: string, fallbackName: string) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: shell } = await supabase
      .from("site_shells")
      .select("site_name, logo_media_id")
      .eq("workspace_id", workspaceId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    let logoUrl: string | null = null;
    if (shell?.logo_media_id) {
      const { data: media } = await supabase
        .from("media_assets")
        .select("bucket_id, object_path")
        .eq("id", shell.logo_media_id)
        .eq("status", "ready")
        .is("archived_at", null)
        .maybeSingle();
      if (media?.bucket_id && media?.object_path) {
        const cleanPath = media.object_path.replace(/^\/+/, "");
        logoUrl = `${clientEnv.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${media.bucket_id}/${cleanPath}`;
      }
    }

    return {
      brandName: shell?.site_name?.trim() || fallbackName,
      logoUrl,
    };
  } catch {
    return { brandName: fallbackName, logoUrl: null };
  }
}

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireWorkspace();
  const [primarySlug, branding] = await Promise.all([
    getPrimaryPublicSlug(ctx.workspace.id),
    getWorkspaceBranding(ctx.workspace.id, ctx.workspace.name),
  ]);
  const admin = {
    userId: ctx.user.userId,
    email: ctx.user.email,
    displayName: ctx.user.displayName,
  };
  const nav = {
    showMembers: ctx.role === "owner",
    showSystem: ctx.isPlatformAdmin,
    features: ctx.workspace.features,
    isPlatformAdmin: ctx.isPlatformAdmin,
  };
  const switcher = {
    workspaces: ctx.workspaces.map((w) => ({ id: w.id, name: w.name, plan: w.plan })),
    currentId: ctx.workspace.id,
    currentPlan: ctx.workspace.plan,
    role: ctx.role,
    isPlatformAdmin: ctx.isPlatformAdmin,
  };

  const publicUrl = primarySlug ? `/${primarySlug}` : null;

  return (
    <div className="h-screen h-dvh flex bg-background text-foreground overflow-hidden">
      {/* Sidebar Desktop */}
      <aside className="w-60 border-r border-amber-500/15 bg-gradient-to-b from-amber-50/45 via-card to-stone-50/60 dark:from-amber-950/15 dark:via-card dark:to-zinc-950/40 flex-col shrink-0 hidden md:flex h-full select-none">
        {/* Brand Header (White-Label theo Workspace đang chọn) */}
        <div className="h-14 flex items-center px-4 border-b border-amber-500/15 bg-gradient-to-r from-amber-500/[0.08] via-amber-500/[0.03] to-transparent gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-amber-500/40 shadow-xs shrink-0 bg-black flex items-center justify-center">
            {branding.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={branding.logoUrl}
                alt={branding.brandName}
                className="w-full h-full object-contain p-0.5"
              />
            ) : (
              <Image
                src="/logo-gocafe.png"
                alt={branding.brandName}
                width={32}
                height={32}
                className="w-full h-full object-cover"
                priority
              />
            )}
          </div>
          <div className="min-w-0">
            <span className="font-bold text-[13px] leading-none block text-foreground truncate">
              {branding.brandName}
            </span>
            <span className="text-[11px] font-medium text-amber-700/80 dark:text-amber-400/80 leading-none block mt-1">
              Quản trị nội dung
            </span>
          </div>
        </div>

        {/* Workspace đang làm việc */}
        <div className="px-3.5 py-3 border-b border-amber-500/15 bg-amber-500/[0.03] shrink-0">
          <WorkspaceSwitcher {...switcher} />
        </div>

        {/* Navigation Links */}
        <div className="flex-1 px-2.5 py-4 overflow-y-auto">
          <AdminNav {...nav} />
        </div>

        {/* User Card */}
        <div className="p-3.5 border-t border-amber-500/15 bg-gradient-to-t from-amber-500/[0.07] to-transparent space-y-2.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs">
              {admin.displayName ? admin.displayName.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[13px] font-semibold block truncate text-foreground">
                {admin.displayName || "Quản trị viên"}
              </span>
              <span className="text-[11px] text-muted-foreground block truncate">
                {admin.email || admin.userId.slice(0, 8)}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-amber-500/15">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 min-w-0 truncate">
              {ctx.isPlatformAdmin && (
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              <span className="truncate">
                {ctx.isPlatformAdmin ? "SuperAdmin" : ROLE_LABELS[ctx.role]}
              </span>
            </span>
            <div className="shrink-0">
              <LogoutButton />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Mobile Header */}
        <header className="h-14 border-b border-border/70 flex items-center justify-between px-4 md:hidden bg-card/95 backdrop-blur-md shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <MobileSidebar admin={admin} nav={nav} branding={branding} />
            <div className="max-w-[9.5rem]">
              <WorkspaceSwitcher {...switcher} compact />
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {publicUrl ? (
              <Link
                href={publicUrl}
                className="text-xs text-foreground font-medium hover:underline inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-background"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Xem Web</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            ) : (
              <span className="text-xs text-muted-foreground">Chưa xuất bản</span>
            )}
            <LogoutButton />
          </div>
        </header>

        {/* Desktop Topbar */}
        <header className="h-14 border-b border-border/70 hidden md:flex items-center justify-between px-8 bg-card/90 backdrop-blur-md shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <span>Workspace</span>
            <span className="text-border">/</span>
            <span className="text-foreground font-semibold">{ctx.workspace.name}</span>
          </div>
          <div className="flex items-center gap-3">
            {publicUrl ? (
              <Link
                href={publicUrl}
                className="text-xs font-medium text-foreground hover:bg-muted transition-colors inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-background"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Xem trang công khai</span>
                <span className="font-mono text-[11px] text-muted-foreground">({publicUrl})</span>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
              </Link>
            ) : (
              <span
                className="text-xs font-medium text-muted-foreground inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-dashed border-border cursor-default opacity-75"
                title="Chưa có trang nào được xuất bản"
              >
                <span>Chưa có trang xuất bản</span>
              </span>
            )}
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
