import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface DashboardRecentPage {
  id: string;
  internalName: string;
  status: string;
  slug: string | null;
  updatedAt: string;
}

export interface DashboardSummary {
  publishedPagesCount: number;
  draftPagesCount: number;
  totalPagesCount: number;
  primaryPublicSlug: string | null;
  pagesSummaryText: string;
  totalLinksCount: number;
  activeLinksCount: number;
  linksSummaryText: string;
  totalClicksCount: number;
  clicksSummaryText: string;
  totalLeadsCount: number;
  newLeadsCount: number;
  branchesCount: number;
  recentPages: DashboardRecentPage[];
}

export async function getDashboardSummary(workspaceId: string): Promise<DashboardSummary> {
  const supabase = await createSupabaseServerClient();

  const [pagesRes, linksRes, totalLeadsRes, newLeadsRes, branchesRes] = await Promise.all([
    supabase
      .from("pages")
      .select("id, internal_name, status, updated_at, page_slugs(slug, is_current)")
      .eq("workspace_id", workspaceId)
      .is("archived_at", null)
      .order("updated_at", { ascending: false }),
    supabase
      .from("links")
      .select("id, default_label, is_active")
      .eq("workspace_id", workspaceId)
      .is("archived_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("workspace_id", workspaceId),
    supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("workspace_id", workspaceId)
      .eq("status", "new"),
    supabase
      .from("branches")
      .select("*", { count: "exact", head: true })
      .eq("workspace_id", workspaceId)
      .eq("is_active", true),
  ]);

  const pages = pagesRes.data || [];

  // Click của các trang thuộc workspace
  const pageIds = pages.map((p) => p.id);
  const [clicksCountRes, clickEventsRes] =
    pageIds.length > 0
      ? await Promise.all([
          supabase
            .from("click_events")
            .select("*", { count: "exact", head: true })
            .in("page_id", pageIds),
          supabase.from("click_events").select("page_id").in("page_id", pageIds).limit(200),
        ])
      : [{ count: 0 }, { data: [] as { page_id: string }[] }];
  const links = linksRes.data || [];
  const totalClicks = clicksCountRes.count ?? 0;
  const clickEvents = clickEventsRes.data || [];

  // 1. Pages summary
  const publishedPages = pages.filter((p) => p.status === "published");
  const publishedPagesCount = publishedPages.length;
  const draftPagesCount = Math.max(0, pages.length - publishedPagesCount);
  const firstPubSlugs = publishedPages[0]
    ? Array.isArray(publishedPages[0].page_slugs)
      ? publishedPages[0].page_slugs
      : []
    : [];
  const primaryPublicSlug =
    firstPubSlugs.find((s) => s.is_current)?.slug || firstPubSlugs[0]?.slug || null;

  let pagesSummaryText = "Chưa có trang nào được xuất bản";
  if (publishedPagesCount > 0) {
    const slugLabels = publishedPages.map((p) => {
      const slugs = Array.isArray(p.page_slugs) ? p.page_slugs : [];
      const cur = slugs.find((s) => s.is_current)?.slug || slugs[0]?.slug;
      return cur ? `/${cur}` : p.internal_name;
    });
    pagesSummaryText = slugLabels.slice(0, 3).join(", ") + (slugLabels.length > 3 ? "..." : "");
  } else if (pages.length > 0) {
    pagesSummaryText = `${pages.length} trang nháp (chưa xuất bản)`;
  }

  // 2. Links summary
  const totalLinksCount = links.length;
  const activeLinksCount = links.filter((l) => l.is_active).length;
  let linksSummaryText = "Kho liên kết đang trống";
  if (totalLinksCount > 0) {
    const labels = links.slice(0, 4).map((l) => l.default_label);
    linksSummaryText = labels.join(", ") + (totalLinksCount > 4 ? "..." : "");
  }

  // 3. Clicks summary
  const totalClicksCount = totalClicks;
  let clicksSummaryText = "Chưa ghi nhận lượt click nào";
  if (totalClicksCount > 0) {
    const countByPage: Record<string, number> = {};
    for (const c of clickEvents) {
      if (c.page_id) {
        countByPage[c.page_id] = (countByPage[c.page_id] || 0) + 1;
      }
    }
    const pageEntries = Object.entries(countByPage)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);

    if (pageEntries.length > 0) {
      const pageSlugMap = new Map<string, string>();
      for (const p of pages) {
        const slugs = Array.isArray(p.page_slugs) ? p.page_slugs : [];
        const cur = slugs.find((s) => s.is_current)?.slug || slugs[0]?.slug;
        pageSlugMap.set(p.id, cur ? `/${cur}` : p.internal_name);
      }

      const breakdown = pageEntries
        .map(([pid, cnt]) => `${cnt} click (${pageSlugMap.get(pid) || "trang"})`)
        .join(" + ");

      clicksSummaryText =
        breakdown || `${totalClicksCount.toLocaleString("vi-VN")} lượt click hợp lệ`;
    } else {
      clicksSummaryText = `${totalClicksCount.toLocaleString("vi-VN")} lượt click hợp lệ`;
    }
  }

  const recentPages: DashboardRecentPage[] = pages.slice(0, 5).map((p) => {
    const slugs = Array.isArray(p.page_slugs) ? p.page_slugs : [];
    const cur = slugs.find((s) => s.is_current)?.slug || slugs[0]?.slug || null;
    return {
      id: p.id,
      internalName: p.internal_name,
      status: p.status,
      slug: cur,
      updatedAt: p.updated_at,
    };
  });

  return {
    publishedPagesCount,
    draftPagesCount,
    totalPagesCount: pages.length,
    primaryPublicSlug,
    pagesSummaryText,
    totalLinksCount,
    activeLinksCount,
    linksSummaryText,
    totalClicksCount,
    clicksSummaryText,
    totalLeadsCount: totalLeadsRes.count ?? 0,
    newLeadsCount: newLeadsRes.count ?? 0,
    branchesCount: branchesRes.count ?? 0,
    recentPages,
  };
}

export async function getPrimaryPublicSlug(workspaceId: string): Promise<string | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("pages")
    .select("page_slugs(slug, is_current)")
    .eq("workspace_id", workspaceId)
    .eq("status", "published")
    .is("archived_at", null)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data?.page_slugs) return null;
  const slugs = Array.isArray(data.page_slugs) ? data.page_slugs : [data.page_slugs];
  const cur = slugs.find((s) => s.is_current)?.slug || slugs[0]?.slug;
  return cur ? cur : null;
}
