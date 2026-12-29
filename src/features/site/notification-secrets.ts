import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/privileged";
import { decryptSecret, encryptSecret } from "@/lib/secret-crypto";
import type { SiteLeadNotificationsConfig } from "./types";

/**
 * Đọc cấu hình thông báo Lead (đã giải mã AES-256-GCM) từ bảng riêng `workspace_notification_secrets`.
 * Có fallback đọc dữ liệu cũ từ `fallbackHeaderConfig.leadNotifications` để đảm bảo 0-downtime
 * trước khi áp dụng migration `20261229000003_security_phase2_hardening.sql`.
 */
export async function getWorkspaceNotificationSecrets(
  workspaceId: string,
  fallbackHeaderConfig?: { leadNotifications?: SiteLeadNotificationsConfig } | null
): Promise<SiteLeadNotificationsConfig | undefined> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("workspace_notification_secrets")
    .select("notify_emails, telegram_bot_token, telegram_chat_id, webhook_url")
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (!error && data) {
    return {
      notifyEmails: data.notify_emails ?? undefined,
      telegramBotToken: decryptSecret(data.telegram_bot_token) || undefined,
      telegramChatId: data.telegram_chat_id ?? undefined,
      webhookUrl: decryptSecret(data.webhook_url) || undefined,
    };
  }

  // Fallback tương thích ngược nếu chưa chạy migration hoặc chưa có bản ghi trong bảng mới
  const legacy = fallbackHeaderConfig?.leadNotifications;
  if (legacy) {
    return {
      notifyEmails: legacy.notifyEmails,
      telegramBotToken: decryptSecret(legacy.telegramBotToken) || undefined,
      telegramChatId: legacy.telegramChatId,
      webhookUrl: decryptSecret(legacy.webhookUrl) || undefined,
    };
  }

  return undefined;
}

/**
 * Lưu cấu hình thông báo Lead (mã hóa AES-256-GCM cho `telegramBotToken` và `webhookUrl`)
 * vào bảng riêng `workspace_notification_secrets`.
 */
export async function saveWorkspaceNotificationSecrets(
  workspaceId: string,
  config: SiteLeadNotificationsConfig
): Promise<{ ok: boolean; error?: string }> {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("workspace_notification_secrets").upsert(
    {
      workspace_id: workspaceId,
      notify_emails: config.notifyEmails?.trim() || null,
      telegram_bot_token: encryptSecret(config.telegramBotToken),
      telegram_chat_id: config.telegramChatId?.trim() || null,
      webhook_url: encryptSecret(config.webhookUrl),
    },
    { onConflict: "workspace_id" }
  );

  if (error) {
    console.error("Lỗi lưu workspace_notification_secrets:", error);
    return { ok: false, error: "Không thể lưu cấu hình thông báo bí mật." };
  }

  return { ok: true };
}
