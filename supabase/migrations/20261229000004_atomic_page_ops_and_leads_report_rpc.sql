-- Migration: Hướng A — Toàn vẹn dữ liệu & Mở rộng (Data Integrity & Scalability)
--
-- 1. `public.restore_revision_to_draft_atomic`: Khôi phục toàn bộ nội dung từ 1 phiên bản sealed
--    vào bản nháp (draft) trong duy nhất 1 transaction PostgreSQL (loại bỏ N+1 & rủi ro mất dữ liệu nháp).
-- 2. `public.duplicate_page_atomic`: Nhân bản toàn bộ trang (pages, page_slugs, draft revision,
--    page_blocks, page_links, revision_link_placements, sync media) trong 1 transaction nguyên tử.
-- 3. `public.get_leads_report_summary`: Tổng hợp báo cáo Leads bằng SQL GROUP BY trực tiếp
--    (triệt tiêu lỗi cắt dữ liệu âm thầm tại trần 1.000 dòng của PostgREST).
--
-- Idempotent, an toàn chạy lại nhiều lần (0-downtime).

-- ============================================================================
-- 1. public.restore_revision_to_draft_atomic
-- ============================================================================

CREATE OR REPLACE FUNCTION public.restore_revision_to_draft_atomic(
  p_workspace_id uuid,
  p_page_id uuid,
  p_source_revision_id uuid,
  p_actor_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_source record;
  v_draft_id uuid;
  v_next_rev_no integer;
  v_block record;
  v_new_block_id uuid;
  v_blocks_count integer := 0;
BEGIN
  -- Khóa trang để chống xung đột ghi đồng thời
  PERFORM 1
    FROM public.pages p
   WHERE p.id = p_page_id
     AND p.workspace_id = p_workspace_id
     AND p.archived_at IS NULL
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy trang hợp lệ trong workspace' USING ERRCODE = 'P0002';
  END IF;

  SELECT id, title, description, theme, seo
    INTO v_source
    FROM public.page_revisions
   WHERE id = p_source_revision_id
     AND page_id = p_page_id
     AND state = 'sealed';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy phiên bản nguồn đã niêm phong' USING ERRCODE = 'P0002';
  END IF;

  -- Tìm hoặc tạo mới bản draft hiện tại của trang
  SELECT id
    INTO v_draft_id
    FROM public.page_revisions
   WHERE page_id = p_page_id
     AND state = 'draft'
     FOR UPDATE;

  IF v_draft_id IS NULL THEN
    SELECT COALESCE(MAX(revision_no), 0) + 1
      INTO v_next_rev_no
      FROM public.page_revisions
     WHERE page_id = p_page_id;

    INSERT INTO public.page_revisions (
      page_id,
      revision_no,
      state,
      lock_version,
      title,
      description,
      theme,
      seo,
      created_by
    ) VALUES (
      p_page_id,
      v_next_rev_no,
      'draft',
      1,
      v_source.title,
      v_source.description,
      v_source.theme,
      v_source.seo,
      p_actor_id
    )
    RETURNING id INTO v_draft_id;
  ELSE
    UPDATE public.page_revisions
       SET title = v_source.title,
           description = v_source.description,
           theme = v_source.theme,
           seo = v_source.seo,
           lock_version = lock_version + 1,
           updated_at = now()
     WHERE id = v_draft_id;
  END IF;

  -- Xóa sạch placements & blocks cũ của bản nháp và sao chép lại nguyên tử trong cùng transaction
  DELETE FROM public.revision_link_placements WHERE revision_id = v_draft_id;
  DELETE FROM public.page_blocks WHERE revision_id = v_draft_id;

  FOR v_block IN
    SELECT id, type, position, is_visible, payload
      FROM public.page_blocks
     WHERE revision_id = p_source_revision_id
     ORDER BY position ASC
  LOOP
    v_blocks_count := v_blocks_count + 1;

    INSERT INTO public.page_blocks (
      page_id,
      revision_id,
      type,
      position,
      is_visible,
      payload
    ) VALUES (
      p_page_id,
      v_draft_id,
      v_block.type,
      v_block.position,
      v_block.is_visible,
      v_block.payload
    )
    RETURNING id INTO v_new_block_id;

    INSERT INTO public.revision_link_placements (
      page_id,
      revision_id,
      block_id,
      page_link_id,
      position,
      label_override,
      media_override_id
    )
    SELECT
      p_page_id,
      v_draft_id,
      v_new_block_id,
      rlp.page_link_id,
      rlp.position,
      rlp.label_override,
      rlp.media_override_id
    FROM public.revision_link_placements rlp
    WHERE rlp.revision_id = p_source_revision_id
      AND rlp.block_id = v_block.id
    ORDER BY rlp.position ASC;
  END LOOP;

  PERFORM public.sync_revision_media_assets(v_draft_id);

  RETURN jsonb_build_object(
    'success', true,
    'draft_id', v_draft_id,
    'blocks_count', v_blocks_count
  );
END;
$$;

REVOKE ALL ON FUNCTION public.restore_revision_to_draft_atomic(uuid, uuid, uuid, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.restore_revision_to_draft_atomic(uuid, uuid, uuid, uuid)
  TO service_role;

-- ============================================================================
-- 2. public.duplicate_page_atomic
-- ============================================================================

CREATE OR REPLACE FUNCTION public.duplicate_page_atomic(
  p_workspace_id uuid,
  p_source_page_id uuid,
  p_new_internal_name text,
  p_new_slug text,
  p_created_by uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_norm_slug text := lower(trim(p_new_slug));
  v_internal_name text := trim(p_new_internal_name);
  v_workspace record;
  v_page_count integer;
  v_source_page record;
  v_source_rev record;
  v_new_page_id uuid;
  v_new_draft_id uuid;
  v_block record;
  v_new_block_id uuid;
  v_placement record;
  v_new_page_link_id uuid;
BEGIN
  -- 1. Khóa workspace và kiểm tra hạn mức max_pages
  SELECT id, max_pages
    INTO v_workspace
    FROM public.workspaces
   WHERE id = p_workspace_id
     AND archived_at IS NULL
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace không tồn tại hoặc đã bị lưu trữ' USING ERRCODE = 'P0002';
  END IF;

  SELECT count(*)::integer
    INTO v_page_count
    FROM public.pages
   WHERE workspace_id = p_workspace_id
     AND archived_at IS NULL;

  IF v_page_count >= v_workspace.max_pages THEN
    RAISE EXCEPTION 'Workspace đã đạt giới hạn % trang', v_workspace.max_pages USING ERRCODE = '23514';
  END IF;

  IF EXISTS (SELECT 1 FROM public.reserved_slugs WHERE slug = v_norm_slug) THEN
    RAISE EXCEPTION 'Đường dẫn "%" là slug hệ thống được bảo lưu', v_norm_slug USING ERRCODE = '23514';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.page_slugs
     WHERE workspace_id = p_workspace_id
       AND slug = v_norm_slug
  ) THEN
    RAISE EXCEPTION 'Đường dẫn "%" đã tồn tại trong website này', v_norm_slug USING ERRCODE = '23505';
  END IF;

  -- 2. Xác minh trang nguồn thuộc đúng workspace
  SELECT id, page_kind, site_shell_id, published_revision_id
    INTO v_source_page
    FROM public.pages
   WHERE id = p_source_page_id
     AND workspace_id = p_workspace_id
     AND archived_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy trang nguồn để nhân bản' USING ERRCODE = 'P0002';
  END IF;

  -- Chọn revision nguồn: ưu tiên bản nháp -> bản đang xuất bản -> bản mới nhất
  SELECT id, title, description, theme, seo
    INTO v_source_rev
    FROM public.page_revisions
   WHERE page_id = p_source_page_id
   ORDER BY
     (state = 'draft') DESC,
     (id = v_source_page.published_revision_id) DESC,
     revision_no DESC
   LIMIT 1;

  -- 3. Tạo trang mới + slug + draft revision nguyên tử
  INSERT INTO public.pages (
    workspace_id,
    page_kind,
    site_shell_id,
    internal_name,
    status,
    created_by
  ) VALUES (
    p_workspace_id,
    v_source_page.page_kind,
    v_source_page.site_shell_id,
    v_internal_name,
    'unpublished',
    p_created_by
  )
  RETURNING id INTO v_new_page_id;

  INSERT INTO public.page_slugs (workspace_id, slug, page_id, is_current)
  VALUES (p_workspace_id, v_norm_slug, v_new_page_id, true);

  INSERT INTO public.page_revisions (
    page_id,
    revision_no,
    state,
    lock_version,
    title,
    description,
    theme,
    seo,
    created_by
  ) VALUES (
    v_new_page_id,
    1,
    'draft',
    1,
    COALESCE(NULLIF(trim(v_source_rev.title), ''), v_internal_name),
    v_source_rev.description,
    COALESCE(
      v_source_rev.theme,
      jsonb_build_object(
        'preset',
        CASE WHEN v_source_page.page_kind = 'landing' THEN 'go-minimal-luxury' ELSE 'go-original' END
      )
    ),
    COALESCE(v_source_rev.seo, '{}'::jsonb),
    p_created_by
  )
  RETURNING id INTO v_new_draft_id;

  -- 4. Sao chép toàn bộ blocks, page_links và placements nếu trang nguồn có revision
  IF v_source_rev.id IS NOT NULL THEN
    FOR v_block IN
      SELECT id, type, position, is_visible, payload
        FROM public.page_blocks
       WHERE revision_id = v_source_rev.id
       ORDER BY position ASC
    LOOP
      INSERT INTO public.page_blocks (
        page_id,
        revision_id,
        type,
        position,
        is_visible,
        payload
      ) VALUES (
        v_new_page_id,
        v_new_draft_id,
        v_block.type,
        v_block.position,
        v_block.is_visible,
        v_block.payload
      )
      RETURNING id INTO v_new_block_id;

      FOR v_placement IN
        SELECT
          rlp.position,
          rlp.label_override,
          rlp.media_override_id,
          plk.link_id
        FROM public.revision_link_placements rlp
        JOIN public.page_links plk ON plk.id = rlp.page_link_id
        WHERE rlp.revision_id = v_source_rev.id
          AND rlp.block_id = v_block.id
        ORDER BY rlp.position ASC
      LOOP
        INSERT INTO public.page_links (page_id, link_id)
        VALUES (v_new_page_id, v_placement.link_id)
        RETURNING id INTO v_new_page_link_id;

        INSERT INTO public.revision_link_placements (
          page_id,
          revision_id,
          block_id,
          page_link_id,
          position,
          label_override,
          media_override_id
        ) VALUES (
          v_new_page_id,
          v_new_draft_id,
          v_new_block_id,
          v_new_page_link_id,
          v_placement.position,
          v_placement.label_override,
          v_placement.media_override_id
        );
      END LOOP;
    END LOOP;
  END IF;

  PERFORM public.sync_revision_media_assets(v_new_draft_id);

  RETURN jsonb_build_object(
    'success', true,
    'page_id', v_new_page_id,
    'revision_id', v_new_draft_id,
    'slug', v_norm_slug
  );
END;
$$;

REVOKE ALL ON FUNCTION public.duplicate_page_atomic(uuid, uuid, text, text, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.duplicate_page_atomic(uuid, uuid, text, text, uuid)
  TO service_role;

-- ============================================================================
-- 3. public.get_leads_report_summary (SQL GROUP BY, không bị cắt ở 1.000 dòng)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_leads_report_summary(
  p_workspace_id uuid,
  p_from timestamptz,
  p_to timestamptz,
  p_page_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_total integer := 0;
  v_new integer := 0;
  v_contacted integer := 0;
  v_converted integer := 0;
  v_spam integer := 0;
  v_non_spam integer := 0;
  v_conv_pct numeric := 0;
  v_by_page jsonb := '[]'::jsonb;
  v_by_form jsonb := '[]'::jsonb;
BEGIN
  IF current_user <> 'service_role' AND NOT private.can_read_workspace(p_workspace_id) THEN
    RAISE EXCEPTION 'Bạn không có quyền xem báo cáo leads của workspace này' USING ERRCODE = '42501';
  END IF;

  SELECT
    count(*)::integer,
    count(*) FILTER (WHERE status = 'new')::integer,
    count(*) FILTER (WHERE status = 'contacted')::integer,
    count(*) FILTER (WHERE status = 'converted')::integer,
    count(*) FILTER (WHERE status = 'spam')::integer
  INTO v_total, v_new, v_contacted, v_converted, v_spam
  FROM public.leads
  WHERE workspace_id = p_workspace_id
    AND created_at >= p_from
    AND created_at < p_to
    AND (p_page_id IS NULL OR page_id = p_page_id);

  v_non_spam := GREATEST(0, v_total - v_spam);
  IF v_non_spam > 0 THEN
    v_conv_pct := round((v_converted::numeric / v_non_spam::numeric) * 100.0, 1);
  END IF;

  WITH grouped_pages AS (
    SELECT
      l.page_id,
      COALESCE(p.internal_name, 'Trang không xác định') AS page_name,
      ps.slug AS page_slug,
      count(*)::integer AS total,
      count(*) FILTER (WHERE l.status = 'converted')::integer AS converted
    FROM public.leads l
    LEFT JOIN public.pages p ON p.id = l.page_id
    LEFT JOIN public.page_slugs ps ON ps.page_id = p.id AND ps.is_current = true
    WHERE l.workspace_id = p_workspace_id
      AND l.created_at >= p_from
      AND l.created_at < p_to
      AND (p_page_id IS NULL OR l.page_id = p_page_id)
    GROUP BY l.page_id, p.internal_name, ps.slug
    ORDER BY total DESC, page_name ASC
  )
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'pageName', gp.page_name,
        'pageSlug', gp.page_slug,
        'total', gp.total,
        'converted', gp.converted
      )
    ),
    '[]'::jsonb
  )
  INTO v_by_page
  FROM grouped_pages gp;

  WITH grouped_forms AS (
    SELECT
      COALESCE(NULLIF(trim(l.form_name), ''), 'Form liên hệ') AS form_name,
      count(*)::integer AS total,
      count(*) FILTER (WHERE l.status = 'converted')::integer AS converted
    FROM public.leads l
    WHERE l.workspace_id = p_workspace_id
      AND l.created_at >= p_from
      AND l.created_at < p_to
      AND (p_page_id IS NULL OR l.page_id = p_page_id)
    GROUP BY COALESCE(NULLIF(trim(l.form_name), ''), 'Form liên hệ')
    ORDER BY total DESC, form_name ASC
  )
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'formName', gf.form_name,
        'total', gf.total,
        'converted', gf.converted
      )
    ),
    '[]'::jsonb
  )
  INTO v_by_form
  FROM grouped_forms gf;

  RETURN jsonb_build_object(
    'total', v_total,
    'byStatus', jsonb_build_object(
      'new', v_new,
      'contacted', v_contacted,
      'converted', v_converted,
      'spam', v_spam
    ),
    'conversionRatePct', v_conv_pct,
    'byPage', v_by_page,
    'byForm', v_by_form
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_leads_report_summary(uuid, timestamptz, timestamptz, uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_leads_report_summary(uuid, timestamptz, timestamptz, uuid)
  TO authenticated, service_role;
