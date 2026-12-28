-- Bổ sung trường từ khóa tìm kiếm ẩn (Quận cũ, Phường cũ, địa danh lân cận) cho từng chi nhánh.
-- Không hiển thị lên giao diện địa chỉ khách hàng, chỉ dùng cho bộ máy tìm kiếm trên bản đồ.
ALTER TABLE public.branches
  ADD COLUMN IF NOT EXISTS search_keywords text
    CHECK (search_keywords IS NULL OR length(trim(search_keywords)) <= 400);

-- Cập nhật RPC công khai trả thêm search_keywords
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
        'search_keywords', b.search_keywords,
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

-- Tự động điền sẵn Quận cũ cho các chi nhánh TP.HCM hiện có (chỉ điền khi search_keywords đang trống)
UPDATE public.branches
SET search_keywords = CASE lower(trim(district))
  WHEN 'phường sài gòn' THEN 'Quận 1'
  WHEN 'phường cầu ông lãnh' THEN 'Quận 1'
  WHEN 'phường tân định' THEN 'Quận 1'
  WHEN 'phường xuân hòa' THEN 'Quận 3'
  WHEN 'phường xuân hoà' THEN 'Quận 3'
  WHEN 'phường an đông' THEN 'Quận 5'
  WHEN 'phường chợ lớn' THEN 'Quận 5'
  WHEN 'phường chợ quán' THEN 'Quận 5'
  WHEN 'phường chánh hưng' THEN 'Quận 8'
  WHEN 'phường diên hồng' THEN 'Quận 10'
  WHEN 'phường bình thới' THEN 'Quận 11'
  WHEN 'phường minh phụng' THEN 'Quận 11'
  WHEN 'phường phú thọ' THEN 'Quận 11'
  WHEN 'phường bình thạnh' THEN 'Quận Bình Thạnh'
  WHEN 'phường thạnh mỹ tây' THEN 'Quận Bình Thạnh'
  WHEN 'phường cầu kiệu' THEN 'Quận Phú Nhuận'
  WHEN 'phường đức nhuận' THEN 'Quận Phú Nhuận'
  WHEN 'phường phú nhuận' THEN 'Quận Phú Nhuận'
  WHEN 'phường bảy hiền' THEN 'Quận Tân Bình'
  WHEN 'phường tân bình' THEN 'Quận Tân Bình'
  WHEN 'phường tân sơn hòa' THEN 'Quận Tân Bình'
  WHEN 'phường tân sơn hoà' THEN 'Quận Tân Bình'
  WHEN 'phường tân sơn nhì' THEN 'Quận Tân Phú'
  ELSE search_keywords
END
WHERE archived_at IS NULL
  AND (search_keywords IS NULL OR trim(search_keywords) = '');
