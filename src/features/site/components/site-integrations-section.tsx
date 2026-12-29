"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { sendTestLeadEmailAction } from "../actions";
import { SiteConfigSection } from "./site-config-section";

export interface SiteIntegrationsSectionProps {
  canEdit: boolean;
  open: boolean;
  onToggle: () => void;
  ga4Id: string;
  onChangeGa4Id: (val: string) => void;
  fbPixelId: string;
  onChangeFbPixelId: (val: string) => void;
  tiktokPixelId: string;
  onChangeTiktokPixelId: (val: string) => void;
  leadNotifyEmails: string;
  onChangeLeadNotifyEmails: (val: string) => void;
  telegramBotToken: string;
  onChangeTelegramBotToken: (val: string) => void;
  telegramChatId: string;
  onChangeTelegramChatId: (val: string) => void;
  leadWebhookUrl: string;
  onChangeLeadWebhookUrl: (val: string) => void;
}

export function SiteIntegrationsSection({
  canEdit,
  open,
  onToggle,
  ga4Id,
  onChangeGa4Id,
  fbPixelId,
  onChangeFbPixelId,
  tiktokPixelId,
  onChangeTiktokPixelId,
  leadNotifyEmails,
  onChangeLeadNotifyEmails,
  telegramBotToken,
  onChangeTelegramBotToken,
  telegramChatId,
  onChangeTelegramChatId,
  leadWebhookUrl,
  onChangeLeadWebhookUrl,
}: SiteIntegrationsSectionProps) {
  const toast = useToast();
  const [testingEmail, setTestingEmail] = useState(false);

  const isConnected = Boolean(
    ga4Id.trim() ||
    fbPixelId.trim() ||
    tiktokPixelId.trim() ||
    telegramBotToken.trim() ||
    leadWebhookUrl.trim()
  );

  return (
    <SiteConfigSection
      step={6}
      title="Đo lường & Thông báo Leads"
      description="Mã GA4, Facebook/TikTok Pixel và tự động bắn tin nhắn Telegram / Webhook."
      badge={
        isConnected ? (
          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold">
            Đã kết nối
          </span>
        ) : (
          <span className="px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-medium">
            Tuỳ chọn
          </span>
        )
      }
      open={open}
      onToggle={onToggle}
    >
      <div className="space-y-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
          Tracking &amp; Pixel Quảng cáo
        </span>
        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Google Analytics 4 (GA4)
            </label>
            <input
              type="text"
              value={ga4Id}
              disabled={!canEdit}
              onChange={(e) => onChangeGa4Id(e.target.value)}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-input bg-background"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Meta / Facebook Pixel ID
            </label>
            <input
              type="text"
              value={fbPixelId}
              disabled={!canEdit}
              onChange={(e) => onChangeFbPixelId(e.target.value)}
              placeholder="123456789012345"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-input bg-background"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              TikTok Pixel ID
            </label>
            <input
              type="text"
              value={tiktokPixelId}
              disabled={!canEdit}
              onChange={(e) => onChangeTiktokPixelId(e.target.value)}
              placeholder="CXXXXXXXXXXXXX"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-input bg-background"
            />
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-border/60 space-y-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
          Thông báo Khách hàng mới (Email / Telegram / Webhook)
        </span>
        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Email nhận thông báo Liên hệ (mặc định info@go-cafe.com)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={leadNotifyEmails}
                disabled={!canEdit}
                onChange={(e) => onChangeLeadNotifyEmails(e.target.value)}
                placeholder="info@go-cafe.com"
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono rounded-xl border border-input bg-background"
              />
              <button
                type="button"
                disabled={!canEdit || testingEmail}
                onClick={async () => {
                  setTestingEmail(true);
                  try {
                    const res = await sendTestLeadEmailAction(leadNotifyEmails);
                    if (res.success) {
                      toast.success(res.message || "Đã gửi email test thành công!");
                    } else {
                      toast.error(res.error || "Không gửi được email test");
                    }
                  } finally {
                    setTestingEmail(false);
                  }
                }}
                className="shrink-0 px-3 py-2 rounded-xl border border-input bg-background hover:bg-muted text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {testingEmail ? "Đang gửi..." : "Gửi thư test"}
              </button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">
              Có thể nhập nhiều email cách nhau bằng dấu phẩy (tối đa 5 email). Cần gắn{" "}
              <code>SMTP_USER</code> &amp; <code>SMTP_PASS</code> (App Password Google Workspace)
              trên Vercel để kích hoạt gửi thư.
            </p>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Telegram Bot Token
            </label>
            <input
              type="password"
              value={telegramBotToken}
              disabled={!canEdit}
              onChange={(e) => onChangeTelegramBotToken(e.target.value)}
              placeholder="123456789:ABC-DEF..."
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-input bg-background"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Telegram Chat / Group ID
            </label>
            <input
              type="text"
              value={telegramChatId}
              disabled={!canEdit}
              onChange={(e) => onChangeTelegramChatId(e.target.value)}
              placeholder="-1001234567890"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-input bg-background"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground mb-1">
              Webhook URL (https://)
            </label>
            <input
              type="url"
              value={leadWebhookUrl}
              disabled={!canEdit}
              onChange={(e) => onChangeLeadWebhookUrl(e.target.value)}
              placeholder="https://hook.eu2.make.com/..."
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-input bg-background"
            />
          </div>
        </div>
      </div>
    </SiteConfigSection>
  );
}
