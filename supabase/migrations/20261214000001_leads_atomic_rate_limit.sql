-- Atomic rate-limited lead submission to prevent TOCTOU (CWE-362) race conditions
-- Serializes concurrent requests per (workspace_id, ip_hash) using pg_advisory_xact_lock.

CREATE OR REPLACE FUNCTION public.submit_lead_atomic(
  p_workspace_id uuid,
  p_page_id uuid,
  p_form_name text,
  p_full_name text,
  p_phone text,
  p_email text,
  p_note text,
  p_utm_source text,
  p_utm_medium text,
  p_utm_campaign text,
  p_ip_hash text,
  p_window_seconds integer DEFAULT 600,
  p_max_requests integer DEFAULT 5
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_recent_count integer;
  v_lead_id uuid;
BEGIN
  -- Serialize concurrent submissions from the same (workspace, ip_hash) within this transaction
  PERFORM pg_advisory_xact_lock(
    hashtextextended(p_workspace_id::text || ':' || COALESCE(p_ip_hash, ''), 0)
  );

  SELECT count(*)::integer
    INTO v_recent_count
    FROM public.leads
   WHERE workspace_id = p_workspace_id
     AND ip_hash = p_ip_hash
     AND created_at >= (now() - make_interval(secs => GREATEST(1, p_window_seconds)));

  IF v_recent_count >= GREATEST(1, p_max_requests) THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'recent_count', v_recent_count
    );
  END IF;

  INSERT INTO public.leads (
    workspace_id,
    page_id,
    form_name,
    full_name,
    phone,
    email,
    note,
    status,
    utm_source,
    utm_medium,
    utm_campaign,
    ip_hash
  ) VALUES (
    p_workspace_id,
    p_page_id,
    p_form_name,
    p_full_name,
    COALESCE(p_phone, ''),
    NULLIF(p_email, ''),
    NULLIF(p_note, ''),
    'new',
    NULLIF(p_utm_source, ''),
    NULLIF(p_utm_medium, ''),
    NULLIF(p_utm_campaign, ''),
    p_ip_hash
  )
  RETURNING id INTO v_lead_id;

  RETURN jsonb_build_object(
    'allowed', true,
    'lead_id', v_lead_id,
    'recent_count', v_recent_count + 1
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_lead_atomic(
  uuid, uuid, text, text, text, text, text, text, text, text, text, integer, integer
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.submit_lead_atomic(
  uuid, uuid, text, text, text, text, text, text, text, text, text, integer, integer
) TO service_role;
