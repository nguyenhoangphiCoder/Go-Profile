import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/privileged";

/** Tag cache của danh sách trang công khai — xoá khi xuất bản / ẩn / đổi slug / lưu trữ trang. */
export const PUBLIC_SITEMAP_TAG = "public-sitemap";

export interface PublishedPageEntry {
  slug: string;
  updatedAt: string;
  pageKind: string | null;
}

/**
 * Danh sách trang đang xuất bản (slug chính hiện tại) cho sitemap.xml.
 * - Khi truyền `workspaceId`: chỉ liệt kê các trang thuộc đúng website (workspace) đó.
 * - Khi không truyền (fallback dev/preview): liệt kê tất cả workspace đang hoạt động.
 */
export async function getPublishedPages(
  workspaceId?: string | null
): Promise<PublishedPageEntry[]> {
  "use cache";
  const scopedWorkspaceId = workspaceId?.trim() || null;
  cacheLife("hours");
  cacheTag(
    PUBLIC_SITEMAP_TAG,
    scopedWorkspaceId ? `${PUBLIC_SITEMAP_TAG}:${scopedWorkspaceId}` : PUBLIC_SITEMAP_TAG
  );

  const db = createSupabaseAdminClient();

  let targetWorkspaceIds: string[];
  if (scopedWorkspaceId) {
    const { data: ws } = await db
      .from("workspaces")
      .select("id")
      .eq("id", scopedWorkspaceId)
      .is("archived_at", null)
      .maybeSingle();
    if (!ws) return [];
    targetWorkspaceIds = [ws.id];
  } else {
    // Trang của workspace đã lưu trữ không còn hiển thị công khai (migration 20261117000002)
    const { data: activeWorkspaces } = await db
      .from("workspaces")
      .select("id")
      .is("archived_at", null);
    targetWorkspaceIds = (activeWorkspaces ?? []).map((w) => w.id);
    if (targetWorkspaceIds.length === 0) return [];
  }

  const { data: pages, error } = await db
    .from("pages")
    .select("id, updated_at, page_kind, published_revision_id")
    .in("workspace_id", targetWorkspaceIds)
    .eq("status", "published")
    .is("archived_at", null)
    .not("published_revision_id", "is", null);

  if (error || !pages || pages.length === 0) {
    if (error) console.error("Không tải được danh sách trang cho sitemap:", error.message);
    return [];
  }

  // Lọc bỏ các trang đã bật `seo.noIndex = true` khỏi sitemap.xml
  const revIds = pages
    .map((p) => p.published_revision_id)
    .filter((id): id is string => Boolean(id));
  const noIndexRevIds = new Set<string>();
  if (revIds.length > 0) {
    const { data: revRows } = await db
      .from("page_revisions")
      .select("id, seo")
      .in("id", revIds);
    for (const r of revRows ?? []) {
      const seoObj = (r.seo || {}) as { noIndex?: boolean };
      if (seoObj.noIndex === true) {
        noIndexRevIds.add(r.id);
      }
    }
  }

  const indexablePages = pages.filter(
    (p) => !p.published_revision_id || !noIndexRevIds.has(p.published_revision_id)
  );
  if (indexablePages.length === 0) return [];

  const { data: slugs } = await db
    .from("page_slugs")
    .select("page_id, slug")
    .eq("is_current", true)
    .in(
      "page_id",
      indexablePages.map((p) => p.id)
    );

  const slugByPage = new Map((slugs ?? []).map((s) => [s.page_id, s.slug]));
  return indexablePages
    .map((p) => ({
      slug: slugByPage.get(p.id),
      updatedAt: p.updated_at,
      pageKind: (p as { page_kind?: string | null }).page_kind ?? null,
    }))
    .filter((p): p is PublishedPageEntry => Boolean(p.slug))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}
