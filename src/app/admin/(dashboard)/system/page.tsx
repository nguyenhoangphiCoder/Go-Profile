import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPlatformAuditLogs } from "@/features/workspace/audit";
import { requireWorkspace } from "@/features/workspace/context";
import { getPlatformDomainsOverview } from "@/features/workspace/domains";
import { getWorkspacesOverview } from "@/features/workspace/members";
import { getPlatformUsersOverview } from "@/features/workspace/users";
import { SystemManager } from "@/features/workspace/components/system-manager";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Trung tâm SuperAdmin | Gờ Cafe Admin",
};

export const instant = false;

export default async function AdminSystemPage() {
  const ctx = await requireWorkspace();
  if (!ctx.isPlatformAdmin) redirect("/admin");

  const [workspaces, users, auditLogs, domainsData] = await Promise.all([
    getWorkspacesOverview(),
    getPlatformUsersOverview(),
    getPlatformAuditLogs(100),
    getPlatformDomainsOverview(),
  ]);

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <PageHeader
        title="Trung tâm SuperAdmin"
        badge={
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-900 border border-amber-300">
            Đa Tenant
          </span>
        }
        description="Quản lý tập trung toàn bộ Workspace (Tenant), tài khoản người dùng, phân quyền, gói tính năng, tên miền riêng và nhật ký hệ thống."
      />
      <SystemManager
        workspaces={workspaces}
        users={users}
        auditLogs={auditLogs}
        domains={domainsData.domains}
        pages={domainsData.pages}
        currentUserId={ctx.user.userId}
        activeWorkspaceId={ctx.workspace.id}
      />
    </div>
  );
}
