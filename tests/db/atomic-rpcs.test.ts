// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { asUser, createDb } from "./harness";
import { createPlatformAdmin } from "./seed";

const GO_CAFE = "00000000-0000-4000-8000-000000000001";

let db: PGlite;
let adminId: string;
let pageId: string;
let draftId: string;
let linkId: string;
let otherWsId: string;
let otherLinkId: string;

beforeAll(async () => {
  db = await createDb();
  adminId = await createPlatformAdmin(db, "admin@gocafe.vn");

  // Tạo trang draft trong Gờ Cafe
  const created = (
    await asUser(db, adminId, (tx) =>
      tx.query<{ r: { page_id: string; revision_id: string } }>(
        "SELECT public.create_page($1, 'Trang Atomic', 'trang-atomic', 'Trang Atomic') AS r",
        [GO_CAFE]
      )
    )
  ).rows[0].r;
  pageId = created.page_id;
  draftId = created.revision_id;

  linkId = (
    await db.query<{ id: string }>(
      "INSERT INTO public.links (workspace_id, default_label, target_url) VALUES ($1, 'Menu', 'https://go-cafe.com/menu') RETURNING id",
      [GO_CAFE]
    )
  ).rows[0].id;

  // Tạo workspace thứ 2 + link của workspace đó để test rollback khi gắn nhầm link khác workspace
  otherWsId = (
    await db.query<{ id: string }>(
      "INSERT INTO public.workspaces (name) VALUES ('Workspace Khác') RETURNING id"
    )
  ).rows[0].id;
  otherLinkId = (
    await db.query<{ id: string }>(
      "INSERT INTO public.links (workspace_id, default_label, target_url) VALUES ($1, 'Link Khác', 'https://other.vn') RETURNING id",
      [otherWsId]
    )
  ).rows[0].id;
}, 30_000);

afterAll(() => db?.close());

describe("Atomic RPCs (Giai đoạn 3)", () => {
  it("replace_draft_blocks_atomic lưu toàn bộ blocks + placements trong 1 transaction và rollback hoàn toàn nếu lỗi", async () => {
    const validBlocks = [
      {
        type: "header",
        isVisible: true,
        payload: { displayName: "Bản gốc an toàn", bio: "OK" },
      },
      {
        type: "link_list",
        isVisible: true,
        payload: { layout: "list" },
        placements: [{ linkId, labelOverride: "Xem Menu" }],
      },
    ];

    // 1. Lưu hợp lệ -> có đủ 2 blocks & 1 placement
    const res = await db.query<{ r: { success: boolean; blocks_count: number } }>(
      "SELECT public.replace_draft_blocks_atomic($1, $2, $3, $4::jsonb) AS r",
      [GO_CAFE, pageId, draftId, JSON.stringify(validBlocks)]
    );
    expect(res.rows[0].r).toEqual({ success: true, blocks_count: 2 });

    // 2. Cố tình gửi payload có link thuộc workspace khác -> trigger chặn và ROLLBACK toàn bộ!
    const badBlocks = [
      {
        type: "header",
        isVisible: true,
        payload: { displayName: "Bản lỗi không được phép ghi đè" },
      },
      {
        type: "link_list",
        isVisible: true,
        payload: {},
        placements: [{ linkId: otherLinkId }],
      },
    ];

    await expect(
      db.query("SELECT public.replace_draft_blocks_atomic($1, $2, $3, $4::jsonb)", [
        GO_CAFE,
        pageId,
        draftId,
        JSON.stringify(badBlocks),
      ])
    ).rejects.toThrow();

    // 3. Xác minh bản nháp cũ KHÔNG bị mất/xóa trắng sau khi transaction lỗi
    const blocksAfter = (
      await db.query<{ type: string; payload: { displayName?: string } }>(
        "SELECT type, payload FROM public.page_blocks WHERE revision_id = $1 ORDER BY position ASC",
        [draftId]
      )
    ).rows;
    expect(blocksAfter).toHaveLength(2);
    expect(blocksAfter[0].payload.displayName).toBe("Bản gốc an toàn");
  });

  it("reorder_site_nav_items_atomic cập nhật thứ tự hàng loạt trong 1 transaction và cô lập workspace", async () => {
    const shellId = (
      await db.query<{ id: string }>(
        "SELECT id FROM public.site_shells WHERE workspace_id = $1 LIMIT 1",
        [GO_CAFE]
      )
    ).rows[0].id;

    const nav1 = (
      await db.query<{ id: string }>(
        "INSERT INTO public.site_nav_items (workspace_id, shell_id, label, target_type, target_value, position) VALUES ($1, $2, 'Tab 1', 'url', '/tab-1', 0) RETURNING id",
        [GO_CAFE, shellId]
      )
    ).rows[0].id;
    const nav2 = (
      await db.query<{ id: string }>(
        "INSERT INTO public.site_nav_items (workspace_id, shell_id, label, target_type, target_value, position) VALUES ($1, $2, 'Tab 2', 'url', '/tab-2', 1) RETURNING id",
        [GO_CAFE, shellId]
      )
    ).rows[0].id;

    // Đảo vị trí 2 tab bằng 1 lời gọi RPC
    const updatedCount = (
      await asUser(db, adminId, (tx) =>
        tx.query<{ c: number }>("SELECT public.reorder_site_nav_items_atomic($1, $2::jsonb) AS c", [
          GO_CAFE,
          JSON.stringify([
            { id: nav2, parentId: null, position: 0 },
            { id: nav1, parentId: null, position: 1 },
          ]),
        ])
      )
    ).rows[0].c;

    expect(updatedCount).toBe(2);

    const rows = (
      await db.query<{ id: string; position: number }>(
        "SELECT id, position FROM public.site_nav_items WHERE id IN ($1, $2) ORDER BY position ASC",
        [nav1, nav2]
      )
    ).rows;
    expect(rows.map((r) => r.id)).toEqual([nav2, nav1]);

    // Chặn vòng lặp tự tham chiếu (parent_id = id)
    await expect(
      asUser(db, adminId, (tx) =>
        tx.query("SELECT public.reorder_site_nav_items_atomic($1, $2::jsonb)", [
          GO_CAFE,
          JSON.stringify([{ id: nav1, parentId: nav1, position: 0 }]),
        ])
      )
    ).rejects.toThrow();
  });

  it("Security Phase 2: trigger tự động strip leadNotifications khỏi site_shells và cô lập workspace_notification_secrets khỏi viewer/editor", async () => {
    const shellId = (
      await db.query<{ id: string }>(
        "SELECT id FROM public.site_shells WHERE workspace_id = $1 LIMIT 1",
        [GO_CAFE]
      )
    ).rows[0].id;

    // 1. Ghi thử leadNotifications vào site_shells.header_config -> trigger phải tự strip ngay
    await db.query(
      "UPDATE public.site_shells SET header_config = jsonb_build_object('sticky', true, 'leadNotifications', jsonb_build_object('telegramBotToken', '123456:SECRET')) WHERE id = $1",
      [shellId]
    );
    const shellAfter = (
      await db.query<{ header_config: Record<string, unknown> }>(
        "SELECT header_config FROM public.site_shells WHERE id = $1",
        [shellId]
      )
    ).rows[0];
    expect(shellAfter.header_config.leadNotifications).toBeUndefined();
    expect(shellAfter.header_config.sticky).toBe(true);

    // 2. Lưu secret vào bảng riêng workspace_notification_secrets
    await db.query(
      `INSERT INTO public.workspace_notification_secrets (workspace_id, notify_emails, telegram_bot_token)
       VALUES ($1, 'owner@gocafe.vn', 'enc:v1:secret-token')
       ON CONFLICT (workspace_id) DO UPDATE SET telegram_bot_token = EXCLUDED.telegram_bot_token`,
      [GO_CAFE]
    );

    // Tạo 1 user viewer và 1 user editor trong workspace Gờ Cafe
    const viewerId = (
      await db.query<{ id: string }>(
        "INSERT INTO auth.users (id, email) VALUES (gen_random_uuid(), 'viewer-sec@gocafe.vn') RETURNING id"
      )
    ).rows[0].id;
    const editorId = (
      await db.query<{ id: string }>(
        "INSERT INTO auth.users (id, email) VALUES (gen_random_uuid(), 'editor-sec@gocafe.vn') RETURNING id"
      )
    ).rows[0].id;
    await db.query(
      "INSERT INTO public.workspace_members (workspace_id, user_id, role) VALUES ($1, $2, 'viewer'), ($1, $3, 'editor')",
      [GO_CAFE, viewerId, editorId]
    );

    // Viewer & Editor không đọc được bất kỳ dòng nào trong workspace_notification_secrets
    const viewerRows = (
      await asUser(db, viewerId, (tx) =>
        tx.query("SELECT * FROM public.workspace_notification_secrets WHERE workspace_id = $1", [
          GO_CAFE,
        ])
      )
    ).rows;
    expect(viewerRows).toHaveLength(0);

    const editorRows = (
      await asUser(db, editorId, (tx) =>
        tx.query("SELECT * FROM public.workspace_notification_secrets WHERE workspace_id = $1", [
          GO_CAFE,
        ])
      )
    ).rows;
    expect(editorRows).toHaveLength(0);

    // Platform Admin / Owner đọc được bình thường
    const adminRows = (
      await asUser(db, adminId, (tx) =>
        tx.query("SELECT * FROM public.workspace_notification_secrets WHERE workspace_id = $1", [
          GO_CAFE,
        ])
      )
    ).rows;
    expect(adminRows).toHaveLength(1);
  });

  it("Hướng A: duplicate_page_atomic & restore_revision_to_draft_atomic sao chép/khôi phục nguyên tử toàn bộ blocks và placements", async () => {
    // 1. Nhân bản trang `pageId` (đang có 2 blocks & 1 placement từ test đầu)
    const dupRes = (
      await db.query<{
        r: { success: boolean; page_id: string; revision_id: string; slug: string };
      }>(
        "SELECT public.duplicate_page_atomic($1, $2, 'Trang Atomic (Bản sao)', 'trang-atomic-copy', $3) AS r",
        [GO_CAFE, pageId, adminId]
      )
    ).rows[0].r;

    expect(dupRes.success).toBe(true);
    expect(dupRes.slug).toBe("trang-atomic-copy");

    const dupBlocks = (
      await db.query<{ type: string; payload: { displayName?: string } }>(
        "SELECT type, payload FROM public.page_blocks WHERE revision_id = $1 ORDER BY position ASC",
        [dupRes.revision_id]
      )
    ).rows;
    expect(dupBlocks).toHaveLength(2);
    expect(dupBlocks[0].payload.displayName).toBe("Bản gốc an toàn");

    const dupPlacements = (
      await db.query<{ label_override: string | null }>(
        "SELECT label_override FROM public.revision_link_placements WHERE revision_id = $1",
        [dupRes.revision_id]
      )
    ).rows;
    expect(dupPlacements).toHaveLength(1);
    expect(dupPlacements[0].label_override).toBe("Xem Menu");

    // 2. Xuất bản trang `pageId` (niêm phong draft -> sealed)
    const revRow = (
      await db.query<{ lock_version: number }>(
        "SELECT lock_version FROM public.page_revisions WHERE id = $1",
        [draftId]
      )
    ).rows[0];
    const pageRow = (
      await db.query<{ lock_version: number }>(
        "SELECT lock_version FROM public.pages WHERE id = $1",
        [pageId]
      )
    ).rows[0];

    await asUser(db, adminId, (tx) =>
      tx.query("SELECT public.publish_page($1, $2, $3, $4)", [
        pageId,
        draftId,
        pageRow.lock_version,
        revRow.lock_version,
      ])
    );

    // 3. Khôi phục từ bản sealed (`draftId`) vào bản draft mới bằng restore_revision_to_draft_atomic
    const restoreRes = (
      await db.query<{ r: { success: boolean; draft_id: string; blocks_count: number } }>(
        "SELECT public.restore_revision_to_draft_atomic($1, $2, $3, $4) AS r",
        [GO_CAFE, pageId, draftId, adminId]
      )
    ).rows[0].r;

    expect(restoreRes.success).toBe(true);
    expect(restoreRes.blocks_count).toBe(2);
    expect(restoreRes.draft_id).not.toBe(draftId);

    const restoredBlocks = (
      await db.query<{ type: string; payload: { displayName?: string } }>(
        "SELECT type, payload FROM public.page_blocks WHERE revision_id = $1 ORDER BY position ASC",
        [restoreRes.draft_id]
      )
    ).rows;
    expect(restoredBlocks).toHaveLength(2);
    expect(restoredBlocks[0].payload.displayName).toBe("Bản gốc an toàn");
  });

  it("Hướng A: get_leads_report_summary tổng hợp bằng SQL GROUP BY chuẩn xác và cô lập workspace", async () => {
    await db.query(
      `INSERT INTO public.leads (workspace_id, page_id, form_name, full_name, phone, status)
       VALUES
         ($1, $2, 'Nhượng quyền', 'Khách 1', '0901000001', 'new'),
         ($1, $2, 'Nhượng quyền', 'Khách 2', '0901000002', 'converted'),
         ($1, $2, 'Liên hệ', 'Khách 3', '0901000003', 'spam'),
         ($3, NULL, 'Form Khác', 'Khách Other', '0909999999', 'converted')`,
      [GO_CAFE, pageId, otherWsId]
    );

    const from = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const to = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const summary = (
      await asUser(db, adminId, (tx) =>
        tx.query<{
          r: {
            total: number;
            byStatus: { new: number; contacted: number; converted: number; spam: number };
            conversionRatePct: number;
            byForm: { formName: string; total: number; converted: number }[];
          };
        }>("SELECT public.get_leads_report_summary($1, $2::timestamptz, $3::timestamptz) AS r", [
          GO_CAFE,
          from,
          to,
        ])
      )
    ).rows[0].r;

    expect(summary.total).toBe(3);
    expect(summary.byStatus).toEqual({ new: 1, contacted: 0, converted: 1, spam: 1 });
    // 1 converted / (3 total - 1 spam) = 50%
    expect(summary.conversionRatePct).toBe(50);
    expect(summary.byForm[0]).toEqual({ formName: "Nhượng quyền", total: 2, converted: 1 });
  });
});
