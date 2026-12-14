-- SEC-01 (P0): Strip sensitive `leadNotifications` (telegramBotToken, telegramChatId, webhookUrl)
-- inside SQL `get_public_page` so direct PostgREST `anon` RPC calls never expose tenant secrets.

CREATE OR REPLACE FUNCTION public.get_public_page(p_slug text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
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
  SELECT page_id, is_current INTO v_page_id, v_is_current
  FROM public.page_slugs
  WHERE slug = lower(trim(p_slug));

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
    'slug', lower(trim(p_slug)),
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
