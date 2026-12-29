import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  GO_CAFE_WORKSPACE_ID,
  WORKSPACE_COOKIE,
  hasRole,
  normalizeWorkspaceFeatures,
  type WorkspaceContext,
  type WorkspacePlan,
  type WorkspaceRole,
  type WorkspaceSummary,
} from "./types";

/**
 * Ngữ cảnh workspace của request hiện tại:
 *   - người dùng đăng nhập, có phải quản trị hệ thống (admin_users) không
 *   - các workspace được phép vào (thành viên; quản trị hệ thống: mọi workspace)
 *   - workspace đang chọn (cookie gp_ws, chỉ nhận workspace được phép) + vai trò hiệu lực
 *
 * Quản trị hệ thống có vai trò hiệu lực "owner" ở mọi workspace.
 * Dùng React cache() để chỉ truy vấn một lần trong mỗi request.
 */
export const getWorkspaceContext = cache(async (): Promise<WorkspaceContext | null> => {
  const supabase = await createSupabaseServerClient();

  // Ưu tiên getClaims() (xác thực JWT cục bộ ~1ms); fallback sang getUser() khi môi trường/mock chỉ có getUser
  let userId: string | null = null;
  let userEmail: string | null = null;

  if (typeof supabase.auth.getClaims === "function") {
    const { data, error } = await supabase.auth.getClaims();
    if (!error && data?.claims?.sub) {
      userId = String(data.claims.sub);
      userEmail = typeof data.claims.email === "string" ? data.claims.email : null;
    }
  } else {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (!error && user) {
      userId = user.id;
      userEmail = user.email ?? null;
    }
  }

  if (!userId) return null;

  const [{ data: adminRow }, { data: memberRows }] = await Promise.all([
    supabase
      .from("admin_users")
      .select("display_name, is_active")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase.from("workspace_members").select("workspace_id, role").eq("user_id", userId),
  ]);

  const isPlatformAdmin = Boolean(adminRow?.is_active);
  const roleByWorkspace = new Map<string, WorkspaceRole>(
    (memberRows ?? []).map((m) => [m.workspace_id, m.role])
  );

  // RLS: thành viên chỉ đọc được workspace của mình; quản trị hệ thống đọc được tất cả
  let wsQuery = supabase
    .from("workspaces")
    .select("id, name, plan, features, max_pages, max_media_bytes, max_branches, max_shells")
    .is("archived_at", null)
    .order("name");
  if (!isPlatformAdmin) {
    const ids = [...roleByWorkspace.keys()];
    if (ids.length === 0) {
      return {
        user: { userId, email: userEmail, displayName: null },
        isPlatformAdmin,
        workspace: null,
        role: null,
        workspaces: [],
      };
    }
    wsQuery = wsQuery.in("id", ids);
  }
  const { data: wsRows } = await wsQuery;

  const workspaces: WorkspaceSummary[] = (wsRows ?? []).map((w) => ({
    id: w.id,
    name: w.name,
    plan: (w.plan as WorkspacePlan) ?? "pro",
    features: normalizeWorkspaceFeatures(w.features),
    role: roleByWorkspace.get(w.id) ?? null,
    maxPages: w.max_pages,
    maxMediaBytes: Number(w.max_media_bytes),
    maxBranches: w.max_branches ?? 100,
    maxShells: w.max_shells ?? 10,
  }));

  const cookieStore = await cookies();
  const requested = cookieStore.get(WORKSPACE_COOKIE)?.value;
  const current =
    workspaces.find((w) => w.id === requested) ??
    workspaces.find((w) => w.role !== null && w.id === GO_CAFE_WORKSPACE_ID) ??
    workspaces.find((w) => w.role !== null) ??
    workspaces[0] ??
    null;

  const role: WorkspaceRole | null = current
    ? isPlatformAdmin
      ? "owner"
      : (current.role ?? null)
    : null;

  return {
    user: {
      userId,
      email: userEmail,
      displayName: adminRow?.display_name ?? null,
    },
    isPlatformAdmin,
    workspace: current,
    role,
    workspaces,
  };
});

export type ActiveWorkspaceContext = WorkspaceContext & {
  workspace: WorkspaceSummary;
  role: WorkspaceRole;
};

/**
 * Dùng trong trang quản trị (server component): bắt buộc đăng nhập và có workspace với vai trò
 * tối thiểu `minRole`. Chưa đăng nhập -> /login; chưa thuộc workspace nào -> /admin/no-workspace;
 * không đủ quyền -> /admin.
 */
export async function requireWorkspace(
  minRole: WorkspaceRole = "viewer"
): Promise<ActiveWorkspaceContext> {
  const ctx = await getWorkspaceContext();
  if (!ctx) redirect("/login");
  if (!ctx.workspace || !ctx.role) redirect("/admin/no-workspace");
  if (!hasRole(ctx.role, minRole)) redirect("/admin");
  return ctx as ActiveWorkspaceContext;
}

/**
 * Dùng trong server action: trả về ngữ cảnh nếu đủ quyền, ngược lại null (không redirect).
 * Server action dùng service role (bỏ qua RLS) PHẢI kiểm tra bản ghi thuộc ctx.workspace.id.
 *
 * Khi `options.verifySession = true` (nên bật cho mọi thao tác nhạy cảm: quản lý thành viên,
 * lưu secret tích hợp, xóa dữ liệu), xác thực trực tiếp với Supabase Auth server bằng `getUser()`
 * để chặn ngay tài khoản đã bị khóa (banned) hoặc phiên đã bị thu hồi trước khi JWT hết hạn.
 */
export async function getWorkspaceForAction(
  minRole: WorkspaceRole,
  options?: { verifySession?: boolean }
): Promise<ActiveWorkspaceContext | null> {
  const ctx = await getWorkspaceContext();
  if (!ctx?.workspace || !ctx.role || !hasRole(ctx.role, minRole)) return null;

  if (options?.verifySession) {
    const supabase = await createSupabaseServerClient();
    if (typeof supabase.auth.getUser === "function") {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (error || !user || user.id !== ctx.user.userId) return null;
    }
  }

  return ctx as ActiveWorkspaceContext;
}

/**
 * SEC-09: Dùng cho mọi thao tác đặc quyền SuperAdmin (quản lý user, workspace, domain).
 * Luôn xác thực trực tiếp phiên với Supabase Auth server bằng getUser() để chặn ngay
 * tài khoản đã bị khóa (banned) hoặc phiên đã bị thu hồi trước khi JWT hết hạn.
 */
export async function requirePlatformAdmin(): Promise<WorkspaceContext | null> {
  const ctx = await getWorkspaceContext();
  if (!ctx?.isPlatformAdmin) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user || user.id !== ctx.user.userId) return null;

  return ctx;
}
