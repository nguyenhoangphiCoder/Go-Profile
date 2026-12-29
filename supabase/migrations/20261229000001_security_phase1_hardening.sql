-- Security Phase 1 Hardening:
-- Thu hồi quyền EXECUTE trên trigger function sync_page_slug_workspace_id() được tạo sau migration 20261214000003.

REVOKE ALL ON FUNCTION public.sync_page_slug_workspace_id() FROM PUBLIC, anon, authenticated;
