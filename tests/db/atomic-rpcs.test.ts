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
});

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
  });
});
