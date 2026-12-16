import "server-only";
import nodemailer from "nodemailer";
import { resolveSiteOrigin } from "@/lib/site-origin";

export interface LeadEmailPayload {
  formName: string;
  fullName: string;
  phone: string;
  email?: string;
  note?: string;
  pageSlug: string;
  utmSource?: string;
}

const DEFAULT_LEAD_RECIPIENT = "info@go-cafe.com";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseRecipientList(raw?: string | null): string[] {
  const source = raw?.trim() || process.env.LEADS_NOTIFY_EMAIL?.trim() || DEFAULT_LEAD_RECIPIENT;
  return source
    .split(",")
    .map((s) => s.trim())
    .filter((s) => EMAIL_REGEX.test(s))
    .slice(0, 5);
}

/**
 * Gửi email thông báo Lead mới qua Google Workspace SMTP (smtp.gmail.com + App Password).
 * - Mặc định gửi về `info@go-cafe.com` (có thể tùy biến trong Admin -> Cấu hình Website).
 * - Nếu chưa cấu hình `SMTP_USER` / `SMTP_PASS` trên Vercel -> bỏ qua êm ái, không làm lỗi API.
 */
export async function sendLeadNotificationEmail(
  payload: LeadEmailPayload,
  notifyEmails?: string
): Promise<{ sent: boolean; error?: string; recipients?: string[] }> {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "").trim();
  if (!smtpUser || !smtpPass) {
    return {
      sent: false,
      error: "Chưa cấu hình biến môi trường SMTP_USER hoặc SMTP_PASS trên server.",
    };
  }

  const recipients = parseRecipientList(notifyEmails);
  if (recipients.length === 0) {
    return { sent: false, error: "Chưa có địa chỉ email nhận hợp lệ." };
  }

  const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpSecure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === "true"
    : smtpPort === 465;
  const fromName = process.env.SMTP_FROM_NAME?.trim() || "Gờ Café Website";
  const fromEmail = process.env.SMTP_FROM_EMAIL?.trim() || smtpUser;

  const siteOrigin = resolveSiteOrigin();
  const adminLeadsUrl = `${siteOrigin}/admin/leads`;
  const pageUrl = `${siteOrigin}/${payload.pageSlug.replace(/^\/+/, "")}`;

  const safeFormName = escapeHtml(payload.formName);
  const safeName = escapeHtml(payload.fullName);
  const safePhone = escapeHtml(payload.phone || "—");
  const safeEmail = escapeHtml(payload.email || "—");
  const safeNote = escapeHtml(payload.note || "—").replace(/\n/g, "<br/>");
  const safeSlug = escapeHtml(`/${payload.pageSlug.replace(/^\/+/, "")}`);
  const safeUtm = payload.utmSource ? escapeHtml(payload.utmSource) : "";

  const html = `
<!DOCTYPE html>
<html lang="vi">
<body style="margin:0;padding:24px;background:#f7f5f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111111;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #e7e2d9;overflow:hidden;">
    <div style="background:#12100e;padding:20px 24px;color:#ffffff;">
      <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#eaa137;font-weight:700;">GỜ CAFÉ • THÔNG BÁO LIÊN HỆ MỚI</div>
      <h2 style="margin:6px 0 0;font-size:18px;font-weight:700;color:#ffffff;">${safeFormName}</h2>
    </div>
    <div style="padding:24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;color:#666666;width:140px;">Họ và tên</td>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;font-weight:700;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;color:#666666;">Số điện thoại</td>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;font-weight:700;">
            ${payload.phone ? `<a href="tel:${escapeHtml(payload.phone)}" style="color:#b37a1e;text-decoration:none;">${safePhone}</a>` : "—"}
          </td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;color:#666666;">Email khách</td>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;">
            ${payload.email ? `<a href="mailto:${escapeHtml(payload.email)}" style="color:#111111;">${safeEmail}</a>` : "—"}
          </td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;color:#666666;">Trang gửi form</td>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;">
            <a href="${escapeHtml(pageUrl)}" style="color:#111111;">${safeSlug}</a>
          </td>
        </tr>
        ${
          safeUtm
            ? `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;color:#666666;">Nguồn UTM</td>
          <td style="padding:10px 0;border-bottom:1px solid #f0ece4;">${safeUtm}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding:12px 0;color:#666666;vertical-align:top;">Nội dung liên hệ</td>
          <td style="padding:12px 0;line-height:1.6;">${safeNote}</td>
        </tr>
      </table>

      <div style="margin-top:24px;text-align:center;">
        <a href="${escapeHtml(adminLeadsUrl)}" style="display:inline-block;padding:12px 24px;background:#12100e;color:#eaa137;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;">
          Mở danh sách Liên hệ trong Admin →
        </a>
      </div>
    </div>
  </div>
</body>
</html>`.trim();

  const text = [
    `[Gờ Café] Liên hệ mới — ${payload.formName}`,
    `Họ tên: ${payload.fullName}`,
    `SĐT: ${payload.phone || "—"}`,
    `Email: ${payload.email || "—"}`,
    `Trang: ${pageUrl}`,
    payload.utmSource ? `Nguồn UTM: ${payload.utmSource}` : null,
    `Nội dung: ${payload.note || "—"}`,
    `Quản lý tại: ${adminLeadsUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 10_000,
  });

  try {
    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: recipients.join(", "),
      replyTo: payload.email && EMAIL_REGEX.test(payload.email) ? payload.email : undefined,
      subject: `[Gờ Café] Liên hệ mới từ ${payload.fullName} (${payload.formName})`,
      text,
      html,
    });
    return { sent: true, recipients };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Không gửi được email thông báo Lead:", msg);
    return { sent: false, error: msg };
  }
}

export interface WorkspaceInviteEmailPayload {
  toEmail: string;
  workspaceName: string;
  roleLabel: string;
  inviteLink: string;
  isExistingUser?: boolean;
}

/**
 * Gửi email mời thành viên tham gia Workspace bằng tiếng Việt qua SMTP trên Vercel
 * (dùng chung SMTP_USER / SMTP_PASS đang chạy cho thông báo Lead).
 */
export async function sendWorkspaceInviteEmail(
  payload: WorkspaceInviteEmailPayload
): Promise<{ sent: boolean; error?: string }> {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "").trim();
  if (!smtpUser || !smtpPass) {
    return { sent: false, error: "SMTP_NOT_CONFIGURED" };
  }

  const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpSecure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === "true"
    : smtpPort === 465;
  const fromName = process.env.SMTP_FROM_NAME?.trim() || "Gờ Càfê Admin";
  const fromEmail = process.env.SMTP_FROM_EMAIL?.trim() || smtpUser;

  const safeWs = escapeHtml(payload.workspaceName);
  const safeRole = escapeHtml(payload.roleLabel);
  const safeLink = escapeHtml(payload.inviteLink);
  const ctaText = payload.isExistingUser
    ? "Đăng nhập để truy cập Workspace →"
    : "Chấp nhận lời mời & Đặt mật khẩu →";
  const introText = payload.isExistingUser
    ? `Bạn vừa được mời tham gia quản trị không gian làm việc <strong>${safeWs}</strong> với vai trò <strong>${safeRole}</strong>. Tài khoản của bạn đã tồn tại — chỉ cần đăng nhập là hệ thống sẽ tự động kích hoạt quyền truy cập.`
    : `Bạn vừa được mời tham gia quản trị không gian làm việc <strong>${safeWs}</strong> với vai trò <strong>${safeRole}</strong>. Bấm nút bên dưới để xác nhận email và đặt mật khẩu đăng nhập.`;

  const html = `
<!DOCTYPE html>
<html lang="vi">
<body style="margin:0;padding:24px;background:#f7f5f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111111;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #e7e2d9;overflow:hidden;">
    <div style="background:#12100e;padding:22px 24px;color:#ffffff;">
      <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#eaa137;font-weight:700;">GỜ CÀFÊ • LỜI MỜI QUẢN TRỊ</div>
      <h2 style="margin:6px 0 0;font-size:18px;font-weight:700;color:#ffffff;">Mời tham gia ${safeWs}</h2>
    </div>
    <div style="padding:24px;font-size:14px;line-height:1.65;color:#222222;">
      <p style="margin:0 0 16px;">Xin chào,</p>
      <p style="margin:0 0 22px;">${introText}</p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${safeLink}" style="display:inline-block;padding:13px 26px;background:#12100e;color:#eaa137;text-decoration:none;border-radius:10px;font-size:14px;font-weight:700;">
          ${ctaText}
        </a>
      </div>
      <p style="margin:18px 0 0;font-size:12px;color:#666666;">
        Lời mời có hiệu lực trong 7 ngày. Nếu nút trên không bấm được, hãy sao chép đường dẫn sau dán vào trình duyệt:<br/>
        <a href="${safeLink}" style="color:#b37a1e;word-break:break-all;">${safeLink}</a>
      </p>
    </div>
  </div>
</body>
</html>`.trim();

  const text = [
    `[Gờ Càfê] Lời mời tham gia quản trị ${payload.workspaceName}`,
    `Vai trò: ${payload.roleLabel}`,
    `Truy cập đường dẫn sau để chấp nhận lời mời (hiệu lực 7 ngày):`,
    payload.inviteLink,
  ].join("\n\n");

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: { user: smtpUser, pass: smtpPass },
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 10_000,
  });

  try {
    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: payload.toEmail,
      subject: `[Gờ Càfê] Lời mời quản trị ${payload.workspaceName}`,
      text,
      html,
    });
    return { sent: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Không gửi được email mời thành viên:", msg);
    return { sent: false, error: msg };
  }
}
