-- Security Phase 2 Hardening:
-- 1. Tách cấu hình nhạy cảm `leadNotifications` (telegramBotToken, webhookUrl, notifyEmails)
--    khỏi `public.site_shells.header_config` sang bảng riêng `public.workspace_notification_secrets`
--    với RLS chặn tuyệt đối `anon`, `viewer` và `editor` (chỉ `owner` / Platform Admin & `service_role`).
-- 2. Tự động di chuyển dữ liệu hiện có từ `site_shells.header_config->'leadNotifications'` sang bảng mới
--    và xóa khóa `leadNotifications` khỏi `site_shells.header_config`.
-- 3. Trigger chặn ghi ngược `leadNotifications` vào `site_shells.header_config` để không bao giờ lộ qua PostgREST.
-- 4. Bổ sung ràng buộc `CHECK (parent_id IS NULL OR parent_id <> id)` trên `public.site_nav_items`
--    chống vòng lặp tự tham chiếu (self-parent cycle).
--
-- Idempotent, an toàn chạy lại nhiều lần (0-downtime).

-- ============================================================================
-- 1. BẢNG public.workspace_notification_secrets
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.workspace_notification_secrets (
  workspace_id uuid PRIMARY KEY REFERENCES public.workspaces(id) ON DELETE CASCADE,
  notify_emails text,
  telegram_bot_token text,
  telegram_chat_id text,
  webhook_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_workspace_notification_secrets_updated_at
  ON public.workspace_notification_secrets;
CREATE TRIGGER trg_workspace_notification_secrets_updated_at
  BEFORE UPDATE ON public.workspace_notification_secrets
  FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

ALTER TABLE public.workspace_notification_secrets ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.workspace_notification_secrets FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.workspace_notification_secrets
  TO authenticated, service_role;

DROP POLICY IF EXISTS workspace_notification_secrets_owner_all
  ON public.workspace_notification_secrets;
CREATE POLICY workspace_notification_secrets_owner_all
  ON public.workspace_notification_secrets
  FOR ALL TO authenticated
  USING (
    private.is_active_admin()
    OR private.workspace_role(workspace_id) = 'owner'
  )
  WITH CHECK (
    private.is_active_admin()
    OR private.workspace_role(workspace_id) = 'owner'
  );

-- ============================================================================
-- 2. MIGRATE DỮ LIỆU HIỆN CÓ TỪ site_shells.header_config -> BẢNG MỚI
-- ============================================================================

INSERT INTO public.workspace_notification_secrets (
  workspace_id,
  notify_emails,
  telegram_bot_token,
  telegram_chat_id,
  webhook_url
)
SELECT DISTINCT ON (s.workspace_id)
  s.workspace_id,
  NULLIF(trim(s.header_config->'leadNotifications'->>'notifyEmails'), ''),
  NULLIF(trim(s.header_config->'leadNotifications'->>'telegramBotToken'), ''),
  NULLIF(trim(s.header_config->'leadNotifications'->>'telegramChatId'), ''),
  NULLIF(trim(s.header_config->'leadNotifications'->>'webhookUrl'), '')
FROM public.site_shells s
WHERE s.header_config ? 'leadNotifications'
  AND jsonb_typeof(s.header_config->'leadNotifications') = 'object'
ORDER BY s.workspace_id, s.is_default DESC, s.updated_at DESC
ON CONFLICT (workspace_id) DO NOTHING;

-- Gỡ bỏ toàn bộ khóa `leadNotifications` khỏi `site_shells.header_config`
UPDATE public.site_shells
SET header_config = header_config - 'leadNotifications'
WHERE header_config ? 'leadNotifications';

-- ============================================================================
-- 3. TRIGGER TỰ ĐỘNG LOẠI BỎ `leadNotifications` KHỎI site_shells.header_config
-- ============================================================================

CREATE OR REPLACE FUNCTION public.strip_site_shell_secrets()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.header_config IS NOT NULL AND NEW.header_config ? 'leadNotifications' THEN
    NEW.header_config := NEW.header_config - 'leadNotifications';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.strip_site_shell_secrets() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_site_shells_strip_secrets ON public.site_shells;
CREATE TRIGGER trg_site_shells_strip_secrets
  BEFORE INSERT OR UPDATE ON public.site_shells
  FOR EACH ROW EXECUTE FUNCTION public.strip_site_shell_secrets();

-- ============================================================================
-- 4. CHỐNG VÒNG LẶP TỰ THAM CHIẾU (SELF-PARENT) TRÊN site_nav_items
-- ============================================================================

UPDATE public.site_nav_items
SET parent_id = NULL
WHERE parent_id = id;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_site_nav_items_no_self_parent'
      AND conrelid = 'public.site_nav_items'::regclass
  ) THEN
    ALTER TABLE public.site_nav_items
      ADD CONSTRAINT chk_site_nav_items_no_self_parent
      CHECK (parent_id IS NULL OR parent_id <> id);
  END IF;
END $$;
