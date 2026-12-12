-- Bổ sung thông tin tiện ích & ghi chú cho từng chi nhánh (máy lạnh, đậu xe hơi, ghi chú riêng)
ALTER TABLE public.branches
  ADD COLUMN IF NOT EXISTS has_ac boolean,
  ADD COLUMN IF NOT EXISTS has_car_parking boolean,
  ADD COLUMN IF NOT EXISTS note text CHECK (note IS NULL OR length(trim(note)) <= 200);

-- Cập nhật RPC công khai trả thêm has_ac, has_car_parking, note
CREATE OR REPLACE FUNCTION public.get_public_branches(p_workspace_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', b.id,
        'code', b.code,
        'name', b.name,
        'address', b.address,
        'district', b.district,
        'city', b.city,
        'phone', b.phone,
        'hours', b.hours,
        'lat', b.lat,
        'lng', b.lng,
        'maps_url', b.maps_url,
        'has_ac', b.has_ac,
        'has_car_parking', b.has_car_parking,
        'note', b.note,
        'position', b.position
      )
      ORDER BY b.position ASC, b.name ASC
    ),
    '[]'::jsonb
  )
  FROM public.branches b
  JOIN public.workspaces w
    ON w.id = b.workspace_id
   AND w.archived_at IS NULL
  WHERE b.workspace_id = p_workspace_id
    AND b.is_active = true
    AND b.archived_at IS NULL;
$$;

REVOKE ALL ON FUNCTION public.get_public_branches(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_branches(uuid) TO anon, authenticated, service_role;
