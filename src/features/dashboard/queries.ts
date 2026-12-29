import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface DashboardRecentPage {
  id: string;
  internalName: string;
  status: string;
  slug: string | null;
  updatedAt: string;
}

export interface DashboardDailyClickPoint {
  dateKey: string;
  label: string;
  weekday: string;
  clicks: number;
  isToday: boolean;
}

export interface DashboardTopPage {
  id: string;
  name: string;
  slug: string | null;
  clicks: number;
}

export interface DashboardRecentLead {
  id: string;
  fullName: string;
  phone: string;
  formName: string;
  status: string;
  createdAt: string;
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
  clicksLast7Days: number;
  clicksSummaryText: string;
  dailyClicks7d: DashboardDailyClickPoint[];
  topPages: DashboardTopPage[];
  totalLeadsCount: number;
  newLeadsCount: number;
  recentLeads: DashboardRecentLead[];
  branchesCount: number;
  recentPages: DashboardRecentPage[];
}

const WEEKDAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Pure helper: gom nhóm sự kiện click theo 7 ngày gần nhất (tính đến `now`).
 */
export function buildDailyClickSeries(
  events: Array<{ created_at?: string | null }>,
  now: Date = new Date()
): { series: DashboardDailyClickPoint[]; total7d: number } {
  const counts = new Map<string, number>();
  const series: DashboardDailyClickPoint[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - offset);
    const key = toLocalDateKey(d);
    counts.set(key, 0);
    series.push({
      dateKey: key,
      label: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
      weekday: WEEKDAY_SHORT[d.getDay()],
      clicks: 0,
      isToday: offset === 0,
    });
  }

  let total7d = 0;
  for (const ev of events) {
    if (!ev.created_at) continue;
    const parsed = new Date(ev.created_at);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = toLocalDateKey(parsed);
    if (counts.has(key)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      total7d += 1;
    }
  }

  for (const point of series) {
    point.clicks = counts.get(point.dateKey) ?? 0;
  }

  return { series, total7d };
}

export async function getDashboardSummary(workspaceId: string): Promise<DashboardSummary> {
  const supabase = await createSupabaseServerClient();

  const [pagesRes, linksRes, totalLeadsRes, newLeadsRes, recentLeadsRes, branchesRes] =
    await Promise.all([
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
        .from("leads")
        .select("id, full_name, phone, form_name, status, created_at")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(4),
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
          supabase
            .from("click_events")
            .select("page_id, created_at")
            .in("page_id", pageIds)
            .order("created_at", { ascending: false })
            .limit(1000),
        ])
      : [{ count: 0 }, { data: [] as { page_id: string; created_at?: string | null }[] }];

  const links = linksRes.data || [];
  const totalClicks = clicksCountRes.count ?? 0;
  const clickEvents = (clickEventsRes.data || []) as Array<{
    page_id: string;
    created_at?: string | null;
  }>;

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

  // 3. Clicks summary + 7-day trend + top pages
  const totalClicksCount = totalClicks;
  const { series: dailyClicks7d, total7d: clicksLast7Days } = buildDailyClickSeries(clickEvents);

  const countByPage: Record<string, number> = {};
  for (const c of clickEvents) {
    if (c.page_id) {
      countByPage[c.page_id] = (countByPage[c.page_id] || 0) + 1;
    }
  }

  const pageMetaMap = new Map<string, { name: string; slug: string | null }>();
  for (const p of pages) {
    const slugs = Array.isArray(p.page_slugs) ? p.page_slugs : [];
    const cur = slugs.find((s) => s.is_current)?.slug || slugs[0]?.slug || null;
    pageMetaMap.set(p.id, { name: p.internal_name, slug: cur });
  }

  const sortedPageEntries = Object.entries(countByPage).sort((a, b) => b[1] - a[1]);

  const topPages: DashboardTopPage[] = sortedPageEntries.slice(0, 3).map(([pid, cnt]) => {
    const meta = pageMetaMap.get(pid);
    return {
      id: pid,
      name: meta?.name ?? "Trang",
      slug: meta?.slug ?? null,
      clicks: cnt,
    };
  });

  let clicksSummaryText = "Chưa ghi nhận lượt click nào";
  if (totalClicksCount > 0) {
    const pageEntries = sortedPageEntries.slice(0, 2);
    if (pageEntries.length > 0) {
      const breakdown = pageEntries
        .map(([pid, cnt]) => {
          const meta = pageMetaMap.get(pid);
          const label = meta?.slug ? `/${meta.slug}` : meta?.name || "trang";
          return `${cnt} click (${label})`;
        })
        .join(" + ");

      clicksSummaryText =
        breakdown || `${totalClicksCount.toLocaleString("vi-VN")} lượt click hợp lệ`;
    } else {
      clicksSummaryText = `${totalClicksCount.toLocaleString("vi-VN")} lượt click hợp lệ`;
    }
  }

  const recentPages: DashboardRecentPage[] = pages.slice(0, 6).map((p) => {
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

  const recentLeads: DashboardRecentLead[] = (recentLeadsRes.data || []).map((l) => ({
    id: l.id,
    fullName: l.full_name || "Khách hàng",
    phone: l.phone || "",
    formName: l.form_name || "Liên hệ",
    status: l.status || "new",
    createdAt: l.created_at,
  }));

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
    clicksLast7Days,
    clicksSummaryText,
    dailyClicks7d,
    topPages,
    totalLeadsCount: totalLeadsRes.count ?? 0,
    newLeadsCount: newLeadsRes.count ?? 0,
    recentLeads,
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
