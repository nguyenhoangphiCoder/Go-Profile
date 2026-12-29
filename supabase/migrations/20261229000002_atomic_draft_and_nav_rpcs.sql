-- Migration: Atomic RPCs cho lưu bản nháp (replace_draft_blocks_atomic) & sắp xếp Menu (reorder_site_nav_items_atomic)
--
-- Loại bỏ rủi ro mất dữ liệu bản nháp khi DELETE + INSERT rời rạc gặp lỗi giữa chừng,
-- đồng thời triệt tiêu N+1 DB roundtrips trong saveDraftAction và reorderNavItemsAction.
-- Idempotent, an toàn chạy lại nhiều lần.

-- ============================================================================
-- 1. public.replace_draft_blocks_atomic
-- ============================================================================

CREATE OR REPLACE FUNCTION public.replace_draft_blocks_atomic(
  p_workspace_id uuid,
  p_page_id uuid,
  p_revision_id uuid,
  p_blocks jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_rev record;
  v_block jsonb;
  v_block_pos integer := 0;
  v_block_id uuid;
  v_placement jsonb;
  v_placement_pos integer;
  v_page_link_id uuid;
  v_req_page_link_id uuid;
  v_link_id uuid;
  v_media_override_id uuid;
  v_used_page_link_ids uuid[] := ARRAY[]::uuid[];
BEGIN
  IF p_blocks IS NULL OR jsonb_typeof(p_blocks) <> 'array' THEN
    RAISE EXCEPTION 'Danh sách khối nội dung không hợp lệ' USING ERRCODE = '22023';
  END IF;

  -- Khóa và xác minh revision draft thuộc đúng trang & workspace chưa lưu trữ
  SELECT r.id, r.page_id, r.state
    INTO v_rev
    FROM public.page_revisions r
    JOIN public.pages p ON p.id = r.page_id
   WHERE r.id = p_revision_id
     AND r.page_id = p_page_id
     AND p.workspace_id = p_workspace_id
     AND p.archived_at IS NULL
     FOR UPDATE OF r;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy bản nháp hợp lệ trong workspace' USING ERRCODE = 'P0002';
  END IF;

  IF v_rev.state <> 'draft' THEN
    RAISE EXCEPTION 'Chỉ có thể cập nhật khối nội dung của bản nháp (draft)' USING ERRCODE = '23514';
  END IF;

  -- Xóa placements & blocks cũ trong cùng 1 transaction (rollback toàn bộ nếu bước sau lỗi)
  DELETE FROM public.revision_link_placements WHERE revision_id = p_revision_id;
  DELETE FROM public.page_blocks WHERE revision_id = p_revision_id;

  FOR v_block IN SELECT value FROM jsonb_array_elements(p_blocks)
  LOOP
    v_block_pos := v_block_pos + 1;

    INSERT INTO public.page_blocks (
      page_id,
      revision_id,
      type,
      position,
      is_visible,
      payload
    ) VALUES (
      p_page_id,
      p_revision_id,
      v_block->>'type',
      v_block_pos,
      COALESCE((v_block->>'isVisible')::boolean, true),
      COALESCE(v_block->'payload', '{}'::jsonb)
    )
    RETURNING id INTO v_block_id;

    IF v_block ? 'placements' AND jsonb_typeof(v_block->'placements') = 'array' THEN
      v_placement_pos := 0;

      FOR v_placement IN SELECT value FROM jsonb_array_elements(v_block->'placements')
      LOOP
        v_req_page_link_id := NULLIF(v_placement->>'pageLinkId', '')::uuid;
        v_link_id := NULLIF(v_placement->>'linkId', '')::uuid;
        v_media_override_id := NULLIF(v_placement->>'mediaOverrideId', '')::uuid;
        v_page_link_id := NULL;

        IF v_req_page_link_id IS NOT NULL THEN
          SELECT id INTO v_page_link_id
            FROM public.page_links
           WHERE id = v_req_page_link_id
             AND page_id = p_page_id;
        END IF;

        IF v_page_link_id IS NULL AND v_link_id IS NOT NULL THEN
          SELECT id INTO v_page_link_id
            FROM public.page_links
           WHERE page_id = p_page_id
             AND link_id = v_link_id
             AND archived_at IS NULL
           ORDER BY created_at ASC
           LIMIT 1;
        END IF;

        IF v_page_link_id IS NULL THEN
          IF v_link_id IS NULL THEN
            RAISE EXCEPTION 'Thiếu linkId cho placement' USING ERRCODE = '22023';
          END IF;

          INSERT INTO public.page_links (page_id, link_id)
          VALUES (p_page_id, v_link_id)
          RETURNING id INTO v_page_link_id;
        END IF;

        -- Mỗi page_link chỉ xuất hiện 1 lần trong 1 revision (uq_placements_revision_link)
        IF v_page_link_id = ANY(v_used_page_link_ids) THEN
          CONTINUE;
        END IF;

        v_used_page_link_ids := array_append(v_used_page_link_ids, v_page_link_id);
        v_placement_pos := v_placement_pos + 1;

        INSERT INTO public.revision_link_placements (
          page_id,
          revision_id,
          block_id,
          page_link_id,
          position,
          label_override,
          media_override_id
        ) VALUES (
          p_page_id,
          p_revision_id,
          v_block_id,
          v_page_link_id,
          v_placement_pos,
          NULLIF(v_placement->>'labelOverride', ''),
          v_media_override_id
        );
      END LOOP;
    END IF;
  END LOOP;

  -- Đồng bộ danh sách media đang dùng của bản nháp ngay trong cùng transaction
  PERFORM public.sync_revision_media_assets(p_revision_id);

  RETURN jsonb_build_object(
    'success', true,
    'blocks_count', v_block_pos
  );
END;
$$;

REVOKE ALL ON FUNCTION public.replace_draft_blocks_atomic(uuid, uuid, uuid, jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.replace_draft_blocks_atomic(uuid, uuid, uuid, jsonb)
  TO service_role;

-- ============================================================================
-- 2. public.reorder_site_nav_items_atomic
-- ============================================================================

CREATE OR REPLACE FUNCTION public.reorder_site_nav_items_atomic(
  p_workspace_id uuid,
  p_items jsonb
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_item jsonb;
  v_updated integer := 0;
  v_row_count integer;
BEGIN
  IF current_user <> 'service_role' AND NOT private.can_edit_workspace(p_workspace_id) THEN
    RAISE EXCEPTION 'Bạn không có quyền sắp xếp menu trong workspace này' USING ERRCODE = '42501';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'Danh sách sắp xếp menu không hợp lệ' USING ERRCODE = '22023';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    UPDATE public.site_nav_items
       SET parent_id = NULLIF(v_item->>'parentId', '')::uuid,
           position = COALESCE((v_item->>'position')::integer, 0)
     WHERE id = (v_item->>'id')::uuid
       AND workspace_id = p_workspace_id;

    GET DIAGNOSTICS v_row_count = ROW_COUNT;
    v_updated := v_updated + v_row_count;
  END LOOP;

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.reorder_site_nav_items_atomic(uuid, jsonb)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reorder_site_nav_items_atomic(uuid, jsonb)
  TO authenticated, service_role;
