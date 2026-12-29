"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { PUBLIC_SITEMAP_TAG } from "@/features/public/sitemap-data";
import { PUBLIC_PAGES_TAG } from "@/features/public/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/privileged";
import { toSafeDbErrorMessage } from "@/lib/errors";
import type { Json } from "@/types/database.generated";
import { getWorkspaceForAction } from "@/features/workspace/context";
import {
  canUseWorkspaceFeature,
  checkWorkspaceQuota,
  FEATURE_DISABLED_MESSAGES,
} from "@/features/workspace/guards";
import { FORBIDDEN_ERROR } from "@/features/workspace/types";
import {
  pageIdSchema,
  createPageSchema,
  renameSlugSchema,
  saveDraftSchema,
  publishPageSchema,
  unpublishPageSchema,
  type SaveDraftInput,
  type CreatePageInput,
} from "./schemas";
import { getLandingTemplate } from "./landing-templates";

const DRAFT_CONFLICT_ERROR =
  "Bản nháp đã được lưu từ một phiên khác. Vui lòng tải lại trang để tránh ghi đè nội dung.";

interface CreatePageResult {
  success: boolean;
  page_id?: string;
  revision_id?: string;
  slug?: string;
  page_kind?: "profile" | "landing";
}

interface RenameSlugResult {
  success: boolean;
  new_slug?: string;
}

interface SourceSlugRow {
  slug: string;
  is_current: boolean;
}

export async function createPageAction(input: CreatePageInput) {
  const parsed = createPageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ",
    };
  }

  const ctx = await getWorkspaceForAction("editor");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };
  if (parsed.data.pageKind === "landing" && !canUseWorkspaceFeature(ctx, "landing")) {
    return { success: false, error: FEATURE_DISABLED_MESSAGES.landing };
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.rpc("create_page", {
    p_workspace_id: ctx.workspace.id,
    p_internal_name: parsed.data.internalName,
    p_slug: parsed.data.slug,
    p_title: parsed.data.title,
    p_page_kind: parsed.data.pageKind,
  });

  if (error) {
    console.error("Lỗi RPC create_page:", error);
    return {
      success: false,
      error: error.message || "Không thể tạo trang mới",
    };
  }

  const res = data as unknown as CreatePageResult;

  // Nếu tạo Landing Page từ Template dựng sẵn (khác "blank"), tự động nạp bộ section mẫu
  if (
    parsed.data.pageKind === "landing" &&
    parsed.data.templateId &&
    parsed.data.templateId !== "blank" &&
    res?.page_id &&
    res?.revision_id
  ) {
    const template = getLandingTemplate(parsed.data.templateId);
    if (template && template.blocks.length > 0) {
      const privileged = createSupabaseAdminClient();
      await privileged.from("page_blocks").delete().eq("revision_id", res.revision_id);
      const rows = template.blocks.map((b, idx) => ({
        page_id: res.page_id!,
        revision_id: res.revision_id!,
        type: b.type,
        position: idx,
        is_visible: true,
        payload: b.payload as unknown as Json,
      }));
      const { error: tplErr } = await privileged.from("page_blocks").insert(rows);
      if (tplErr) {
        console.error("Lỗi nạp khối template Landing Page:", tplErr);
      }
    }
  }

  revalidatePath("/admin/pages");
  return {
    success: true,
    pageId: res?.page_id,
    slug: res?.slug,
    pageKind: res?.page_kind ?? parsed.data.pageKind,
  };
}

export async function renameSlugAction(
  pageId: string,
  newSlug: string,
  expectedPageVersion: number
) {
  const parsed = renameSlugSchema.safeParse({
    pageId,
    slug: newSlug,
    expectedPageVersion,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Đường dẫn không hợp lệ",
    };
  }

  const ctx = await getWorkspaceForAction("editor");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.rpc("rename_page_slug", {
    p_page_id: parsed.data.pageId,
    p_new_slug: parsed.data.slug,
    p_expected_page_version: parsed.data.expectedPageVersion,
  });

  if (error) {
    console.error("Lỗi RPC rename_page_slug:", error);
    return {
      success: false,
      error: error.message || "Không thể đổi đường dẫn trang",
    };
  }

  const res = data as unknown as RenameSlugResult;
  revalidatePath("/admin/pages");
  revalidatePath(`/admin/pages/${pageId}`);
  revalidateTag(PUBLIC_SITEMAP_TAG, "max");
  revalidateTag(PUBLIC_PAGES_TAG, "max");
  return {
    success: true,
    newSlug: res?.new_slug,
  };
}

export async function saveDraftAction(
  input: SaveDraftInput,
  options?: { skipRevalidate?: boolean }
) {
  const parsed = saveDraftSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Dữ liệu bản nháp không hợp lệ",
    };
  }

  const ctx = await getWorkspaceForAction("editor");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const privileged = createSupabaseAdminClient();
  const {
    pageId,
    draftId,
    expectedDraftVersion,
    internalName,
    title,
    description,
    theme,
    seo,
    blocks,
  } = parsed.data;

  const revisionFields = {
    title,
    description: description || null,
    theme,
    seo,
  };

  // 0. Trang phải tồn tại, chưa bị lưu trữ và thuộc workspace hiện tại (service role bỏ qua RLS)
  const { data: pageRow } = await privileged
    .from("pages")
    .select("id, internal_name")
    .eq("id", pageId)
    .eq("workspace_id", ctx.workspace.id)
    .is("archived_at", null)
    .maybeSingle();

  if (!pageRow) {
    return { success: false, error: "Trang không tồn tại hoặc đã bị lưu trữ" };
  }

  // Cập nhật tên nội bộ trang nếu có thay đổi (không tăng lock_version để tránh xung đột với đổi slug/xuất bản)
  if (internalName && internalName !== pageRow.internal_name) {
    const { error: nameErr } = await privileged
      .from("pages")
      .update({ internal_name: internalName, updated_at: new Date().toISOString() })
      .eq("id", pageId);
    if (nameErr) {
      console.error("Lỗi cập nhật tên nội bộ trang:", nameErr);
    }
  }

  // 1. Xác định bản nháp đích
  let currentDraft: { id: string; lock_version: number } | null = null;

  if (draftId) {
    const { data: rev } = await privileged
      .from("page_revisions")
      .select("id, page_id, state, lock_version")
      .eq("id", draftId)
      .maybeSingle();

    if (!rev || rev.page_id !== pageId) {
      return { success: false, error: "Không tìm thấy bản ghi revision" };
    }

    if (rev.state === "draft") {
      // Optimistic locking: chặn ghi đè khi bản nháp đã được lưu bởi phiên khác
      if (Number(rev.lock_version) !== expectedDraftVersion) {
        return { success: false, error: DRAFT_CONFLICT_ERROR };
      }
      currentDraft = { id: rev.id, lock_version: Number(rev.lock_version) };
    }
  }

  if (!currentDraft) {
    // Revision đã sealed hoặc chưa có draftId (ví dụ: trang vừa tạo bằng RPC create_page,
    // RPC này đã sinh sẵn 1 bản nháp) -> dùng lại bản nháp hiện có của trang nếu có.
    // Mỗi trang chỉ được phép có 1 draft (unique index uq_page_revisions_draft).
    const { data: existingDraft } = await privileged
      .from("page_revisions")
      .select("id, lock_version")
      .eq("page_id", pageId)
      .eq("state", "draft")
      .maybeSingle();

    if (existingDraft) {
      currentDraft = { id: existingDraft.id, lock_version: Number(existingDraft.lock_version) };
    }
  }

  let activeDraftId: string;
  let newLockVersion: number;

  if (currentDraft) {
    newLockVersion = currentDraft.lock_version + 1;

    const { data: updatedRev, error: updateRevErr } = await privileged
      .from("page_revisions")
      .update({
        ...revisionFields,
        lock_version: newLockVersion,
        updated_at: new Date().toISOString(),
      })
      .eq("id", currentDraft.id)
      .eq("state", "draft")
      .eq("lock_version", currentDraft.lock_version)
      .select("id");

    if (updateRevErr) {
      console.error("Lỗi cập nhật bản nháp:", updateRevErr);
      return { success: false, error: "Không thể cập nhật bản nháp" };
    }
    if (!updatedRev || updatedRev.length === 0) {
      return { success: false, error: DRAFT_CONFLICT_ERROR };
    }

    activeDraftId = currentDraft.id;
  } else {
    // Chưa có bản nháp nào -> sinh draft revision mới
    const { data: maxRevData } = await privileged
      .from("page_revisions")
      .select("revision_no")
      .eq("page_id", pageId)
      .order("revision_no", { ascending: false })
      .limit(1);

    const nextRevNo = maxRevData && maxRevData[0] ? maxRevData[0].revision_no + 1 : 1;

    const { data: newRev, error: newRevErr } = await privileged
      .from("page_revisions")
      .insert({
        page_id: pageId,
        revision_no: nextRevNo,
        state: "draft",
        lock_version: 1,
        ...revisionFields,
        created_by: ctx.user.userId,
      })
      .select("id, lock_version")
      .single();

    if (newRevErr || !newRev) {
      console.error("Lỗi tạo bản nháp:", newRevErr);
      return { success: false, error: "Không thể tạo bản nháp" };
    }

    activeDraftId = newRev.id;
    newLockVersion = Number(newRev.lock_version);
  }

  // 2. Đồng bộ nguyên tử toàn bộ khối (page_blocks), placements & revision_media_assets trong 1 transaction PostgreSQL
  const blocksPayload = blocks.map((b) => ({
    type: b.type,
    isVisible: b.isVisible,
    payload: b.payload,
    placements: (b.placements ?? []).map((p) => ({
      pageLinkId: p.pageLinkId ?? null,
      linkId: p.linkId,
      labelOverride: p.labelOverride ?? null,
      mediaOverrideId: p.mediaOverrideId ?? null,
    })),
  }));

  const { error: replaceErr } = await privileged.rpc("replace_draft_blocks_atomic", {
    p_workspace_id: ctx.workspace.id,
    p_page_id: pageId,
    p_revision_id: activeDraftId,
    p_blocks: blocksPayload as unknown as Json,
  });

  if (replaceErr) {
    console.error("Lỗi lưu nguyên tử khối nội dung bản nháp:", replaceErr);
    return {
      success: false,
      error: "Không thể lưu nội dung bản nháp. Dữ liệu cũ vẫn được giữ nguyên an toàn.",
    };
  }

  if (!options?.skipRevalidate) {
    revalidatePath(`/admin/pages/${pageId}`);
    revalidatePath("/admin/pages");
  }

  return {
    success: true,
    draftId: activeDraftId,
    newLockVersion,
  };
}

export async function publishPageAction(
  pageId: string,
  draftId: string,
  expectedPageVersion: number,
  expectedDraftVersion: number
) {
  const parsed = publishPageSchema.safeParse({
    pageId,
    draftId,
    expectedPageVersion,
    expectedDraftVersion,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Thông tin xuất bản không hợp lệ",
    };
  }

  const ctx = await getWorkspaceForAction("editor");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.rpc("publish_page", {
    p_page_id: parsed.data.pageId,
    p_draft_id: parsed.data.draftId,
    p_expected_page_version: parsed.data.expectedPageVersion,
    p_expected_draft_version: parsed.data.expectedDraftVersion,
  });

  if (error) {
    console.error("Lỗi RPC publish_page:", error);
    return {
      success: false,
      error: error.message || "Xuất bản trang thất bại",
    };
  }

  revalidatePath("/admin/pages");
  revalidatePath(`/admin/pages/${pageId}`);
  revalidatePath("/", "layout");
  revalidateTag(PUBLIC_SITEMAP_TAG, "max");
  revalidateTag(PUBLIC_PAGES_TAG, "max");

  return {
    success: true,
    data,
  };
}

export async function unpublishPageAction(pageId: string, expectedPageVersion: number) {
  const parsed = unpublishPageSchema.safeParse({
    pageId,
    expectedPageVersion,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ",
    };
  }

  const ctx = await getWorkspaceForAction("editor");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.rpc("unpublish_page", {
    p_page_id: parsed.data.pageId,
    p_expected_page_version: parsed.data.expectedPageVersion,
  });

  if (error) {
    console.error("Lỗi RPC unpublish_page:", error);
    return {
      success: false,
      error: error.message || "Hủy xuất bản trang thất bại",
    };
  }

  revalidatePath("/admin/pages");
  revalidatePath(`/admin/pages/${pageId}`);
  revalidatePath("/", "layout");
  revalidateTag(PUBLIC_SITEMAP_TAG, "max");
  revalidateTag(PUBLIC_PAGES_TAG, "max");

  return {
    success: true,
    data,
  };
}

export async function duplicatePageAction(sourcePageId: string) {
  if (!pageIdSchema.safeParse(sourcePageId).success) {
    return { success: false, error: "ID trang không hợp lệ" };
  }

  const ctx = await getWorkspaceForAction("editor");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const supabase = await createSupabaseServerClient();
  const privileged = createSupabaseAdminClient();

  // 1. Lấy thông tin trang nguồn để xác định tên & slug bản sao
  const { data: sourcePage, error: pErr } = await supabase
    .from("pages")
    .select("internal_name, page_kind, page_slugs(slug, is_current)")
    .eq("id", sourcePageId)
    .eq("workspace_id", ctx.workspace.id)
    .is("archived_at", null)
    .single();

  if (pErr || !sourcePage) {
    return { success: false, error: "Không tìm thấy trang nguồn để nhân bản" };
  }

  if (sourcePage.page_kind === "landing" && !canUseWorkspaceFeature(ctx, "landing")) {
    return { success: false, error: FEATURE_DISABLED_MESSAGES.landing };
  }

  const slugs = (sourcePage.page_slugs || []) as unknown as SourceSlugRow[];
  const primarySlug = slugs.find((s) => s.is_current)?.slug || "trang";
  const newInternalName = `${sourcePage.internal_name} (Bản sao)`;

  // Tìm slug duy nhất trong đúng workspace hiện tại dạng `${primarySlug}-copy`
  let candidateSlug = `${primarySlug}-copy`;
  let suffix = 1;
  const MAX_SLUG_ATTEMPTS = 50;
  while (suffix <= MAX_SLUG_ATTEMPTS) {
    const { data: existing } = await privileged
      .from("page_slugs")
      .select("slug")
      .eq("workspace_id", ctx.workspace.id)
      .eq("slug", candidateSlug)
      .maybeSingle();

    if (!existing) break;
    suffix += 1;
    candidateSlug =
      suffix <= MAX_SLUG_ATTEMPTS
        ? `${primarySlug}-copy-${suffix}`
        : `${primarySlug}-copy-${Date.now().toString(36)}`;
  }

  // 2. Nhân bản toàn bộ trang, khối, placements & đồng bộ media trong 1 transaction PostgreSQL nguyên tử
  const { data: dupData, error: dupErr } = await privileged.rpc("duplicate_page_atomic", {
    p_workspace_id: ctx.workspace.id,
    p_source_page_id: sourcePageId,
    p_new_internal_name: newInternalName,
    p_new_slug: candidateSlug,
    p_created_by: ctx.user.userId,
  });

  if (dupErr || !dupData) {
    console.error("Lỗi nhân bản trang (atomic RPC):", dupErr);
    return {
      success: false,
      error: toSafeDbErrorMessage(dupErr, "Không thể khởi tạo bản sao trang"),
    };
  }

  const createdResult = dupData as unknown as CreatePageResult;
  const newPageId = createdResult.page_id!;

  revalidatePath("/admin/pages");
  return {
    success: true,
    newPageId,
  };
}

export async function archivePageAction(pageId: string) {
  if (!pageIdSchema.safeParse(pageId).success) {
    return { success: false, error: "ID trang không hợp lệ" };
  }

  // Bắt buộc kiểm tra quyền (xác thực phiên trực tiếp): action này dùng service-role (bỏ qua RLS)
  const ctx = await getWorkspaceForAction("editor", { verifySession: true });
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const privileged = createSupabaseAdminClient();

  const { data: archived, error } = await privileged
    .from("pages")
    .update({
      archived_at: new Date().toISOString(),
      status: "unpublished",
    })
    .eq("id", pageId)
    .eq("workspace_id", ctx.workspace.id)
    .is("archived_at", null)
    .select("id");

  if (error) {
    console.error("Lỗi lưu trữ trang:", error);
    return { success: false, error: "Không thể lưu trữ trang" };
  }

  if (!archived || archived.length === 0) {
    return { success: false, error: "Trang không tồn tại hoặc đã được lưu trữ trước đó" };
  }

  revalidatePath("/admin/pages");
  revalidatePath("/", "layout");
  revalidateTag(PUBLIC_SITEMAP_TAG, "max");
  revalidateTag(PUBLIC_PAGES_TAG, "max");
  return { success: true };
}

/** Khôi phục một trang đã xóa mềm (`archived_at IS NOT NULL`) trở lại danh sách hoạt động. */
export async function restorePageAction(
  pageId: string,
  options?: { republish?: boolean }
): Promise<{ success: true; republished: boolean } | { success: false; error: string }> {
  if (!pageIdSchema.safeParse(pageId).success) {
    return { success: false, error: "ID trang không hợp lệ" };
  }

  const ctx = await getWorkspaceForAction("editor", { verifySession: true });
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const privileged = createSupabaseAdminClient();

  const { data: pageRow, error: fetchErr } = await privileged
    .from("pages")
    .select("id, page_kind, published_revision_id")
    .eq("id", pageId)
    .eq("workspace_id", ctx.workspace.id)
    .not("archived_at", "is", null)
    .maybeSingle();

  if (fetchErr || !pageRow) {
    return { success: false, error: "Trang không tồn tại trong mục Đã lưu trữ" };
  }

  if (pageRow.page_kind === "landing" && !canUseWorkspaceFeature(ctx, "landing")) {
    return { success: false, error: FEATURE_DISABLED_MESSAGES.landing };
  }

  // Kiểm tra giới hạn số lượng trang của workspace trước khi khôi phục
  const { count: activePageCount } = await privileged
    .from("pages")
    .select("id", { count: "exact", head: true })
    .eq("workspace_id", ctx.workspace.id)
    .is("archived_at", null);

  const quota = checkWorkspaceQuota({
    isPlatformAdmin: ctx.isPlatformAdmin,
    current: activePageCount ?? 0,
    max: ctx.workspace.maxPages,
    resourceLabel: "trang",
  });
  if (!quota.ok) {
    return { success: false, error: quota.error };
  }

  let canRepublish = false;
  if (options?.republish && pageRow.published_revision_id) {
    const { data: sealedRev } = await privileged
      .from("page_revisions")
      .select("id")
      .eq("id", pageRow.published_revision_id)
      .eq("page_id", pageId)
      .eq("state", "sealed")
      .maybeSingle();
    canRepublish = Boolean(sealedRev?.id);
  }

  const { data: restored, error } = await privileged
    .from("pages")
    .update({
      archived_at: null,
      status: canRepublish ? "published" : "unpublished",
      updated_at: new Date().toISOString(),
    })
    .eq("id", pageId)
    .eq("workspace_id", ctx.workspace.id)
    .not("archived_at", "is", null)
    .select("id");

  if (error) {
    console.error("Lỗi khôi phục trang:", error);
    return { success: false, error: toSafeDbErrorMessage(error, "Không thể khôi phục trang") };
  }

  if (!restored || restored.length === 0) {
    return { success: false, error: "Trang không tồn tại hoặc đã được khôi phục trước đó" };
  }

  revalidatePath("/admin/pages");
  revalidatePath(`/admin/pages/${pageId}`);
  revalidatePath("/", "layout");
  revalidateTag(PUBLIC_SITEMAP_TAG, "max");
  revalidateTag(PUBLIC_PAGES_TAG, "max");
  return { success: true, republished: canRepublish };
}

export interface PageRevisionSummary {
  id: string;
  revisionNo: number;
  title: string;
  sealedAt: string | null;
  createdAt: string;
  isPublished: boolean;
  blocksCount: number;
}

/** Lấy danh sách tối đa 20 phiên bản đã niêm phong (sealed) của trang để xem lịch sử & khôi phục. */
export async function listPageRevisionsAction(
  pageId: string
): Promise<
  { success: true; revisions: PageRevisionSummary[] } | { success: false; error: string }
> {
  if (!pageIdSchema.safeParse(pageId).success) {
    return { success: false, error: "ID trang không hợp lệ" };
  }

  const ctx = await getWorkspaceForAction("viewer");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const privileged = createSupabaseAdminClient();
  const { data: pageRow } = await privileged
    .from("pages")
    .select("id, published_revision_id")
    .eq("id", pageId)
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();

  if (!pageRow) {
    return { success: false, error: "Không tìm thấy trang" };
  }

  const { data: revs, error } = await privileged
    .from("page_revisions")
    .select("id, revision_no, title, sealed_at, created_at, page_blocks(id)")
    .eq("page_id", pageId)
    .eq("state", "sealed")
    .order("revision_no", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Lỗi tải lịch sử phiên bản:", error);
    return { success: false, error: "Không thể tải lịch sử phiên bản" };
  }

  const revisions: PageRevisionSummary[] = (revs || []).map((r) => ({
    id: r.id,
    revisionNo: r.revision_no,
    title: r.title || "(Không tiêu đề)",
    sealedAt: r.sealed_at,
    createdAt: r.created_at,
    isPublished: r.id === pageRow.published_revision_id,
    blocksCount: Array.isArray(r.page_blocks) ? r.page_blocks.length : 0,
  }));

  return { success: true, revisions };
}

/** Khôi phục nội dung từ 1 phiên bản sealed cũ vào bản nháp (draft) hiện tại trong 1 transaction nguyên tử. */
export async function restoreRevisionToDraftAction(
  pageId: string,
  sourceRevisionId: string
): Promise<{ success: true } | { success: false; error: string }> {
  if (
    !pageIdSchema.safeParse(pageId).success ||
    !pageIdSchema.safeParse(sourceRevisionId).success
  ) {
    return { success: false, error: "ID không hợp lệ" };
  }

  const ctx = await getWorkspaceForAction("editor");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const privileged = createSupabaseAdminClient();
  const { error } = await privileged.rpc("restore_revision_to_draft_atomic", {
    p_workspace_id: ctx.workspace.id,
    p_page_id: pageId,
    p_source_revision_id: sourceRevisionId,
    p_actor_id: ctx.user.userId,
  });

  if (error) {
    console.error("Lỗi khôi phục phiên bản về bản nháp (atomic RPC):", error);
    return {
      success: false,
      error: toSafeDbErrorMessage(
        error,
        "Không thể khôi phục phiên bản. Nội dung bản nháp cũ vẫn được giữ nguyên."
      ),
    };
  }

  revalidatePath(`/admin/pages/${pageId}`);
  return { success: true };
}

/** Gán bộ Menu / Site Shell riêng cho 1 trang Landing Page (null = dùng bộ mặc định của workspace). */
export async function updatePageSiteShellAction(
  pageId: string,
  siteShellId: string | null
): Promise<{ success: true } | { success: false; error: string }> {
  if (!pageIdSchema.safeParse(pageId).success) {
    return { success: false, error: "ID trang không hợp lệ" };
  }
  if (siteShellId && !pageIdSchema.safeParse(siteShellId).success) {
    return { success: false, error: "ID bộ Menu không hợp lệ" };
  }

  const ctx = await getWorkspaceForAction("editor");
  if (!ctx) return { success: false, error: FORBIDDEN_ERROR };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("pages")
    .update({ site_shell_id: siteShellId })
    .eq("id", pageId)
    .eq("workspace_id", ctx.workspace.id);

  if (error) {
    console.error("Lỗi gán bộ Menu cho trang:", error);
    return {
      success: false,
      error: toSafeDbErrorMessage(error, "Không thể đổi bộ Menu cho trang"),
    };
  }

  revalidatePath(`/admin/pages/${pageId}`);
  revalidatePath("/");
  revalidateTag(PUBLIC_PAGES_TAG, "max");
  return { success: true };
}
