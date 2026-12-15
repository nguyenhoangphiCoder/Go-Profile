-- Migration: Nâng cấp Đa Website 100% Độc Lập (True Multi-Tenant Multi-Domain)
--
-- 1. Cô lập public.page_slugs theo workspace_id:
--    - Mỗi Workspace có không gian slug riêng (PK: workspace_id, slug).
--    - Web A và Web B đều có thể dùng /menu, /ve-chung-toi, /lien-he mà không đụng nhau.
--    - Trigger tự điền workspace_id từ public.pages nếu caller cũ chưa truyền.
-- 2. Cập nhật RPC create_page & rename_page_slug theo phạm vi workspace_id.
-- 3. Nâng cấp RPC get_public_page(p_slug text, p_workspace_id uuid DEFAULT NULL):
--    - Khi có p_workspace_id: chỉ tìm slug trong đúng workspace đó (cô lập 100%).
--    - Khi NULL (localhost / preview): ưu tiên workspace mặc định rồi mới fallback.
--    - Vẫn giữ nguyên cơ chế strip `leadNotifications` bảo mật (SEC-01).
-- 4. Bổ sung RPC public.resolve_public_host(p_host text) (SECURITY DEFINER, chỉ đọc
--    workspace_domains active của workspace chưa archived) để Proxy/Middleware
--    tra cứu tenant theo Host bằng anon key mà không lộ bảng workspace_domains.
-- 5. Tự động gắn go-cafe.com vào workspace mặc định Gờ Café nếu chưa có.
--
-- An toàn chạy lại nhiều lần (idempotent, 0-downtime).

-- ============================================================================
-- 1. CÔ LẬP public.page_slugs THEO workspace_id
-- ============================================================================

ALTER TABLE public.page_slugs
  ADD COLUMN IF NOT EXISTS workspace_id uuid;

-- Backfill workspace_id từ public.pages cho mọi dòng hiện có
UPDATE public.page_slugs ps
SET workspace_id = p.workspace_id
FROM public.pages p
WHERE ps.page_id = p.id
  AND ps.workspace_id IS NULL;

ALTER TABLE public.page_slugs
  ALTER COLUMN workspace_id SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'fk_page_slugs_workspace'
      AND conrelid = 'public.page_slugs'::regclass
  ) THEN
    ALTER TABLE public.page_slugs
      ADD CONSTRAINT fk_page_slugs_workspace
      FOREIGN KEY (workspace_id)
      REFERENCES public.workspaces(id)
      ON DELETE CASCADE;
  END IF;
END $$;

-- Trigger đảm bảo page_slugs.workspace_id luôn đồng bộ với pages.workspace_id
CREATE OR REPLACE FUNCTION public.sync_page_slug_workspace_id()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  v_page_ws uuid;
BEGIN
  SELECT workspace_id INTO v_page_ws
  FROM public.pages
  WHERE id = NEW.page_id;

  IF v_page_ws IS NULL THEN
    RAISE EXCEPTION 'Không tìm thấy trang (page_id=%) để gán slug', NEW.page_id
      USING ERRCODE = '23503';
  END IF;

  IF NEW.workspace_id IS NULL THEN
    NEW.workspace_id := v_page_ws;
  ELSIF NEW.workspace_id <> v_page_ws THEN
    RAISE EXCEPTION 'workspace_id của slug không khớp với workspace của trang'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_page_slugs_sync_workspace ON public.page_slugs;
CREATE TRIGGER trg_page_slugs_sync_workspace
  BEFORE INSERT OR UPDATE ON public.page_slugs
  FOR EACH ROW EXECUTE FUNCTION public.sync_page_slug_workspace_id();

-- Chuyển PRIMARY KEY từ (slug) sang (workspace_id, slug) nếu vẫn là PK cũ 1 cột
DO $$
DECLARE
  v_pk_cols text;
BEGIN
  SELECT string_agg(a.attname, ',' ORDER BY k.ord)
  INTO v_pk_cols
  FROM pg_constraint c
  JOIN LATERAL unnest(c.conkey) WITH ORDINALITY AS k(attnum, ord) ON true
  JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k.attnum
  WHERE c.conrelid = 'public.page_slugs'::regclass
    AND c.contype = 'p';

  IF v_pk_cols IS DISTINCT FROM 'workspace_id,slug' THEN
    ALTER TABLE public.page_slugs DROP CONSTRAINT IF EXISTS page_slugs_pkey;
    ALTER TABLE public.page_slugs ADD CONSTRAINT page_slugs_pkey PRIMARY KEY (workspace_id, slug);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_page_slugs_slug
  ON public.page_slugs (slug);

-- ============================================================================
-- 2. CẬP NHẬT RPC create_page & rename_page_slug THEO workspace_id
-- ============================================================================

CREATE OR REPLACE FUNCTION public.create_page(
  p_workspace_id uuid,
  p_internal_name text,
  p_slug text,
  p_title text,
  p_page_kind text DEFAULT 'profile'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_norm_slug text := lower(trim(p_slug));
  v_page_kind text := lower(trim(coalesce(p_page_kind, 'profile')));
  v_workspace record;
  v_page_count integer;
  v_page_id uuid;
  v_revision_id uuid;
  v_default_preset text;
BEGIN
  IF v_page_kind NOT IN ('profile', 'landing') THEN
    RAISE EXCEPTION 'Loại trang không hợp lệ: % (chỉ chấp nhận profile hoặc landing)', p_page_kind;
  END IF;

  IF NOT private.can_edit_workspace(p_workspace_id) THEN
    RAISE EXCEPTION 'Bạn không có quyền tạo trang trong workspace này';
  END IF;

  SELECT id, max_pages INTO v_workspace
  FROM public.workspaces
  WHERE id = p_workspace_id AND archived_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace không tồn tại hoặc đã bị lưu trữ';
  END IF;

  SELECT count(*) INTO v_page_count
  FROM public.pages
  WHERE workspace_id = p_workspace_id AND archived_at IS NULL;

  IF v_page_count >= v_workspace.max_pages THEN
    RAISE EXCEPTION 'Workspace đã đạt giới hạn % trang', v_workspace.max_pages;
  END IF;

  IF EXISTS (SELECT 1 FROM public.reserved_slugs WHERE slug = v_norm_slug) THEN
    RAISE EXCEPTION 'Đường dẫn "%" là slug hệ thống được bảo lưu, không thể sử dụng', v_norm_slug;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.page_slugs
    WHERE workspace_id = p_workspace_id AND slug = v_norm_slug
  ) THEN
    RAISE EXCEPTION 'Đường dẫn "%" đã tồn tại trong website này', v_norm_slug
      USING ERRCODE = '23505';
  END IF;

  INSERT INTO public.pages (workspace_id, page_kind, internal_name, status, created_by)
  VALUES (p_workspace_id, v_page_kind, trim(p_internal_name), 'unpublished', auth.uid())
  RETURNING id INTO v_page_id;

  INSERT INTO public.page_slugs (workspace_id, slug, page_id, is_current)
  VALUES (p_workspace_id, v_norm_slug, v_page_id, true);

  v_default_preset := CASE
    WHEN v_page_kind = 'landing' THEN 'go-minimal-luxury'
    ELSE 'go-original'
  END;

  INSERT INTO public.page_revisions (page_id, revision_no, state, title, theme, created_by)
  VALUES (
    v_page_id,
    1,
    'draft',
    trim(p_title),
    jsonb_build_object('preset', v_default_preset),
    auth.uid()
  )
  RETURNING id INTO v_revision_id;

  IF v_page_kind = 'landing' THEN
    INSERT INTO public.page_blocks (page_id, revision_id, type, position, payload)
    VALUES (
      v_page_id,
      v_revision_id,
      'hero_section',
      0,
      jsonb_build_object(
        'eyebrow', 'GỜ CAFÉ',
        'title', trim(p_title),
        'subtitle', 'Không gian cà phê nguyên bản & trải nghiệm trọn vẹn mỗi ngày.',
        'primaryCta', jsonb_build_object('label', 'Khám phá ngay', 'url', '#menu'),
        'overlayOpacity', 45,
        'align', 'center',
        'height', 'lg'
      )
    );
  ELSE
    INSERT INTO public.page_blocks (page_id, revision_id, type, position, payload)
    VALUES (
      v_page_id,
      v_revision_id,
      'header',
      0,
      jsonb_build_object('displayName', trim(p_title), 'bio', '', 'avatarUrl', NULL)
    );
  END IF;

  RETURN jsonb_build_object(
    'page_id', v_page_id,
    'revision_id', v_revision_id,
    'slug', v_norm_slug,
    'page_kind', v_page_kind
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_page(uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_page(uuid, text, text, text, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.rename_page_slug(
  p_page_id uuid,
  p_new_slug text,
  p_expected_page_version bigint
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_norm_slug text := lower(trim(p_new_slug));
  v_existing_page_id uuid;
  v_page record;
BEGIN
  SELECT id, lock_version, workspace_id INTO v_page
  FROM public.pages
  WHERE id = p_page_id AND archived_at IS NULL
  FOR UPDATE;

  IF NOT FOUND OR NOT private.can_edit_workspace(v_page.workspace_id) THEN
    RAISE EXCEPTION 'Trang không tồn tại hoặc bạn không có quyền đổi đường dẫn trang này';
  END IF;

  IF v_page.lock_version <> p_expected_page_version THEN
    RAISE EXCEPTION 'Xung đột phiên bản trang';
  END IF;

  IF EXISTS (SELECT 1 FROM public.reserved_slugs WHERE slug = v_norm_slug) THEN
    RAISE EXCEPTION 'Slug "%" nằm trong danh sách từ khóa hệ thống', v_norm_slug;
  END IF;

  SELECT page_id INTO v_existing_page_id
  FROM public.page_slugs
  WHERE workspace_id = v_page.workspace_id
    AND slug = v_norm_slug;

  IF FOUND AND v_existing_page_id <> p_page_id THEN
    RAISE EXCEPTION 'Slug "%" đã được sử dụng bởi trang khác trong website này', v_norm_slug;
  END IF;

  UPDATE public.page_slugs
  SET is_current = false
  WHERE page_id = p_page_id AND is_current = true;

  INSERT INTO public.page_slugs (workspace_id, slug, page_id, is_current)
  VALUES (v_page.workspace_id, v_norm_slug, p_page_id, true)
  ON CONFLICT (workspace_id, slug) DO UPDATE SET is_current = true;

  UPDATE public.pages
  SET lock_version = lock_version + 1, updated_at = now()
  WHERE id = p_page_id;

  RETURN jsonb_build_object('success', true, 'new_slug', v_norm_slug);
END;
$$;

REVOKE ALL ON FUNCTION public.rename_page_slug(uuid, text, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rename_page_slug(uuid, text, bigint) TO authenticated, service_role;

-- ============================================================================
-- 3. NÂNG CẤP RPC get_public_page HỖ TRỢ CÔ LẬP p_workspace_id
-- ============================================================================

DROP FUNCTION IF EXISTS public.get_public_page(text);

CREATE OR REPLACE FUNCTION public.get_public_page(
  p_slug text,
  p_workspace_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_norm_slug text := lower(trim(p_slug));
  v_page_id uuid;
  v_workspace_id uuid;
  v_page_kind text;
  v_page_shell_id uuid;
  v_resolved_shell_id uuid;
  v_is_current boolean;
  v_canonical_slug text;
  v_page_status text;
  v_published_rev_id uuid;
  v_revision record;
  v_blocks jsonb;
  v_site_settings jsonb;
  v_nav_items jsonb;
  v_site_shell jsonb := NULL;
  v_result jsonb;
BEGIN
  IF p_workspace_id IS NOT NULL THEN
    -- Chế độ Đa Website: cô lập tuyệt đối trong đúng workspace của tên miền
    SELECT ps.page_id, ps.is_current
    INTO v_page_id, v_is_current
    FROM public.page_slugs ps
    WHERE ps.workspace_id = p_workspace_id
      AND ps.slug = v_norm_slug
    LIMIT 1;
  ELSE
    -- Chế độ Fallback (localhost / preview chưa gắn domain):
    -- ưu tiên workspace mặc định Gờ Café, sau đó mới tới workspace hoạt động khác
    SELECT ps.page_id, ps.is_current
    INTO v_page_id, v_is_current
    FROM public.page_slugs ps
    JOIN public.pages p ON p.id = ps.page_id AND p.archived_at IS NULL
    JOIN public.workspaces w ON w.id = ps.workspace_id AND w.archived_at IS NULL
    WHERE ps.slug = v_norm_slug
    ORDER BY
      (ps.workspace_id = '00000000-0000-4000-8000-000000000001'::uuid) DESC,
      (p.status = 'published') DESC,
      ps.is_current DESC,
      ps.created_at ASC
    LIMIT 1;
  END IF;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false, 'reason', 'NOT_FOUND');
  END IF;

  IF NOT v_is_current THEN
    SELECT slug INTO v_canonical_slug
    FROM public.page_slugs
    WHERE page_id = v_page_id AND is_current = true;

    RETURN jsonb_build_object('found', true, 'is_alias', true, 'canonical_slug', v_canonical_slug);
  END IF;

  SELECT workspace_id, page_kind, site_shell_id, status, published_revision_id
  INTO v_workspace_id, v_page_kind, v_page_shell_id, v_page_status, v_published_rev_id
  FROM public.pages
  WHERE id = v_page_id
    AND archived_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.workspaces w
      WHERE w.id = public.pages.workspace_id AND w.archived_at IS NULL
    );

  IF v_page_status IS DISTINCT FROM 'published' OR v_published_rev_id IS NULL THEN
    RETURN jsonb_build_object('found', false, 'reason', 'PAGE_UNPUBLISHED');
  END IF;

  SELECT id, title, description, theme, seo INTO v_revision
  FROM public.page_revisions
  WHERE id = v_published_rev_id AND state = 'sealed';

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false, 'reason', 'REVISION_NOT_SEALED');
  END IF;

  WITH block_items AS (
    SELECT
      b.id AS block_id,
      b.type,
      b.position,
      b.payload,
      COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'page_link_id', pl.page_link_id,
            'position', pl.position,
            'label', COALESCE(pl.resolved_label, l.default_label),
            'kind', l.kind,
            'target_url', l.target_url,
            'media_url', ma.object_path
          ) ORDER BY pl.position ASC
        ) FILTER (WHERE pl.id IS NOT NULL),
        '[]'::jsonb
      ) AS links
    FROM public.page_blocks b
    LEFT JOIN public.revision_link_placements pl ON pl.block_id = b.id AND pl.revision_id = v_published_rev_id
    LEFT JOIN public.page_links plk ON plk.id = pl.page_link_id AND plk.archived_at IS NULL
    LEFT JOIN public.links l ON l.id = plk.link_id AND l.is_active = true AND l.archived_at IS NULL
    LEFT JOIN public.media_assets ma ON ma.id = COALESCE(pl.resolved_media_id, l.default_media_id) AND ma.status = 'ready' AND ma.visibility = 'public'
    WHERE b.revision_id = v_published_rev_id AND b.is_visible = true
    GROUP BY b.id, b.type, b.position, b.payload
    ORDER BY b.position ASC
  )
  SELECT COALESCE(jsonb_agg(to_jsonb(bi)), '[]'::jsonb) INTO v_blocks FROM block_items bi;

  IF v_page_kind = 'landing' THEN
    IF v_page_shell_id IS NOT NULL THEN
      SELECT id INTO v_resolved_shell_id
      FROM public.site_shells
      WHERE id = v_page_shell_id AND workspace_id = v_workspace_id;
    END IF;

    IF v_resolved_shell_id IS NULL THEN
      SELECT id INTO v_resolved_shell_id
      FROM public.site_shells
      WHERE workspace_id = v_workspace_id
      ORDER BY is_default DESC, created_at ASC
      LIMIT 1;
    END IF;

    IF v_resolved_shell_id IS NOT NULL THEN
      SELECT jsonb_build_object(
        'site_name', s.site_name,
        'logo_url', ma.object_path,
        'header_config', COALESCE(s.header_config, '{}'::jsonb) - 'leadNotifications',
        'footer_columns', s.footer_columns,
        'floating_contact', s.floating_contact
      )
      INTO v_site_settings
      FROM public.site_shells s
      LEFT JOIN public.media_assets ma
        ON ma.id = s.logo_media_id
       AND ma.status = 'ready'
       AND ma.visibility = 'public'
      WHERE s.id = v_resolved_shell_id;

      WITH visible_nav AS (
        SELECT
          n.id,
          n.parent_id,
          n.label,
          n.target_type,
          n.target_value,
          n.position,
          ps.slug AS target_slug
        FROM public.site_nav_items n
        LEFT JOIN public.pages p
          ON p.id = n.target_page_id
         AND p.archived_at IS NULL
         AND p.status = 'published'
        LEFT JOIN public.page_slugs ps
          ON ps.page_id = p.id
         AND ps.is_current = true
        WHERE n.shell_id = v_resolved_shell_id
          AND n.is_visible = true
          AND (n.target_type <> 'page' OR ps.slug IS NOT NULL)
        ORDER BY n.parent_id NULLS FIRST, n.position ASC, n.created_at ASC
      )
      SELECT COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'id', vn.id,
            'parent_id', vn.parent_id,
            'label', vn.label,
            'target_type', vn.target_type,
            'target_slug', vn.target_slug,
            'target_value', vn.target_value,
            'position', vn.position
          )
        ),
        '[]'::jsonb
      )
      INTO v_nav_items
      FROM visible_nav vn;
    END IF;

    v_site_shell := jsonb_build_object(
      'settings', COALESCE(
        v_site_settings,
        jsonb_build_object(
          'site_name', NULL,
          'logo_url', NULL,
          'header_config', '{}'::jsonb,
          'footer_columns', '[]'::jsonb,
          'floating_contact', '{}'::jsonb
        )
      ),
      'nav_items', COALESCE(v_nav_items, '[]'::jsonb)
    );
  END IF;

  v_result := jsonb_build_object(
    'found', true,
    'is_alias', false,
    'workspace_id', v_workspace_id,
    'page_kind', v_page_kind,
    'slug', v_norm_slug,
    'title', v_revision.title,
    'description', v_revision.description,
    'theme', v_revision.theme,
    'seo', v_revision.seo,
    'blocks', v_blocks,
    'site_shell', v_site_shell
  );

  RETURN v_result;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_public_page(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_page(text, uuid) TO anon, authenticated, service_role;

-- ============================================================================
-- 4. RPC NHẸ public.resolve_public_host(p_host text) CHO PROXY / ROUTING
-- ============================================================================

CREATE OR REPLACE FUNCTION public.resolve_public_host(p_host text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_clean text;
  v_alt text;
  v_row record;
  v_home_slug text;
BEGIN
  v_clean := lower(trim(coalesce(p_host, '')));
  IF position(',' IN v_clean) > 0 THEN
    v_clean := trim(split_part(v_clean, ',', 1));
  END IF;
  v_clean := regexp_replace(v_clean, '^https?://', '');
  v_clean := split_part(v_clean, '/', 1);
  v_clean := split_part(v_clean, '?', 1);
  v_clean := regexp_replace(v_clean, ':\d+$', '');
  v_clean := rtrim(v_clean, '.');

  IF v_clean = '' OR v_clean = 'localhost' OR v_clean LIKE '%.localhost' THEN
    RETURN jsonb_build_object('matched', false);
  END IF;

  IF v_clean LIKE 'www.%' THEN
    v_alt := substr(v_clean, 5);
  ELSE
    v_alt := 'www.' || v_clean;
  END IF;

  SELECT wd.workspace_id, wd.domain, wd.home_page_id
  INTO v_row
  FROM public.workspace_domains wd
  JOIN public.workspaces w ON w.id = wd.workspace_id AND w.archived_at IS NULL
  WHERE wd.is_active = true
    AND wd.domain IN (v_clean, v_alt)
  ORDER BY (wd.domain = v_clean) DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('matched', false);
  END IF;

  IF v_row.home_page_id IS NOT NULL THEN
    SELECT ps.slug INTO v_home_slug
    FROM public.page_slugs ps
    WHERE ps.page_id = v_row.home_page_id AND ps.is_current = true
    LIMIT 1;
  END IF;

  IF v_home_slug IS NULL THEN
    SELECT lower(trim(s.header_config->>'homePageSlug')) INTO v_home_slug
    FROM public.site_shells s
    WHERE s.workspace_id = v_row.workspace_id
      AND coalesce(trim(s.header_config->>'homePageSlug'), '') <> ''
    ORDER BY s.is_default DESC, s.updated_at DESC
    LIMIT 1;
  END IF;

  RETURN jsonb_build_object(
    'matched', true,
    'workspace_id', v_row.workspace_id,
    'domain', v_row.domain,
    'home_page_slug', v_home_slug
  );
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_public_host(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resolve_public_host(text) TO anon, authenticated, service_role;

-- ============================================================================
-- 5. ĐĂNG KÝ SẴN go-cafe.com CHO WORKSPACE MẶC ĐỊNH GỜ CAFÉ (NẾU CHƯA CÓ)
-- ============================================================================

INSERT INTO public.workspace_domains (workspace_id, domain, home_page_id, is_active)
SELECT
  '00000000-0000-4000-8000-000000000001'::uuid,
  'go-cafe.com',
  (
    SELECT ps.page_id
    FROM public.page_slugs ps
    WHERE ps.workspace_id = '00000000-0000-4000-8000-000000000001'::uuid
      AND ps.slug = 'trang-chu'
      AND ps.is_current = true
    LIMIT 1
  ),
  true
WHERE EXISTS (
  SELECT 1 FROM public.workspaces
  WHERE id = '00000000-0000-4000-8000-000000000001'::uuid
)
ON CONFLICT (domain) DO NOTHING;
