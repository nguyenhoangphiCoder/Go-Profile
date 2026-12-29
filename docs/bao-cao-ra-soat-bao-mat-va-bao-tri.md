# Báo cáo Rà soát Chuyên sâu: Bảo mật, An toàn Thông tin & Độ Bảo trì Hệ thống (`gocafe.profile`)

> **Ngày rà soát:** 29/12/2026  
> **Phạm vi rà soát:** Toàn bộ mã nguồn `src/` (222 file TS/TSX), `supabase/migrations/` (22 migration SQL), cấu hình hạ tầng (`next.config.ts`, `vercel.json`, `.github/workflows/ci.yml`, `eslint.config.mjs`) và thư mục vận hành `scripts/` (36 script).  
> **Stack công nghệ:** Next.js 16.4.5 (App Router, `cacheComponents`, `proxy.ts`), React 19.3, TypeScript 5 (`strict: true`), Supabase (PostgreSQL + RLS + Auth + Storage), Tailwind CSS v4, Zod v4, Nodemailer, Leaflet, Vitest + Playwright.

---

## 1. Tóm tắt Điều hành & Chấm điểm Tổng quan

| Hạng mục | Điểm đánh giá | Nhận định tổng quan |
| :--- | :---: | :--- |
| **Bảo mật ứng dụng (AppSec)** | **7.2 / 10** | Nền tảng tư duy bảo mật tốt (đã xử lý nhiều lỗ hổng kinh điển như SSRF, TOCTOU rate limit, SQL trigger cô lập tenant). Tuy nhiên còn **lỗ hổng định tuyến đa tenant ở `/api/leads`**, **thiếu HTTP Security Headers**, **lộ secret `telegramBotToken` cho role `viewer`**, **bất nhất kiểm tra phiên SuperAdmin**, và **endpoint `/api/geocode` mở hoàn toàn không auth/rate-limit**. |
| **An toàn thông tin (InfoSec & Data)** | **7.0 / 10** | RLS + trigger DB khá chặt, không commit `.env` hay `backups/` lên Git. Điểm yếu: secret tích hợp (Telegram bot token, Webhook URL) lưu plaintext trong JSONB, fallback `LEADS_IP_SALT` cứng, lỗi DB raw trả thẳng ra client ở nhiều action, thiếu audit log cho thao tác cấp quyền trong workspace. |
| **Độ bảo trì & Kiến trúc (Maintainability)** | **6.2 / 10** | Kỷ luật TypeScript tốt (0 `as any`, 0 `@ts-ignore`, 0 `console.log`, có unit/DB/E2E/visual test). Tuy nhiên **nợ kỹ thuật lớn ở tầng UI**: **12 file vượt 1.000 dòng** (lớn nhất **4.894 dòng**), nhiều Server Action ghi DB không có transaction (dễ hỏng dữ liệu khi lỗi giữa chừng), N+1 query trong vòng lặp, và 36 script rời rạc trong `scripts/`. |

---

## 2. Đánh giá Chi tiết Bảo mật & An toàn Thông tin

### 🔴 Mức độ Nghiêm trọng / Cao (P0 — Cần xử lý ngay)

#### 1. Lỗi cô lập Multi-Tenant nghiêm trọng tại `/api/leads` (Đổ nhầm Lead / DoS khi trùng slug)
- **Vị trí:** [`src/app/api/leads/route.ts` (L218–L225)](../src/app/api/leads/route.ts#L218-L225) và [`supabase/migrations/20261215000001_multi_website_isolation.sql` (L96–L102)](../supabase/migrations/20261215000001_multi_website_isolation.sql#L96-L102)
- **Phân tích:** Migration `20261215000001` đã đổi khóa chính bảng `page_slugs` từ `(slug)` sang `(workspace_id, slug)` để các website độc lập (Tenant A và Tenant B) đều có thể dùng chung slug như `/lien-he`, `/nhuong-quyen`. Tuy nhiên, API `/api/leads` lại truy vấn:
  ```ts
  const { data: slugRow, error: slugErr } = await admin
    .from("page_slugs")
    .select("page_id, pages!inner(...)")
    .eq("slug", normalizedSlug)
    .maybeSingle(); // <-- KHÔNG lọc theo workspace_id từ Host!
  ```
- **Tác động:**
  1. **Từ chối dịch vụ (DoS logic):** Ngay khi 2 tenant cùng có trang `/lien-he`, `.maybeSingle()` sẽ ném lỗi PostgREST `PGRST116` (multiple rows) → **100% form liên hệ trên cả 2 website đều chết (trả 404)**.
  2. **Rò rỉ dữ liệu liên tenant (Cross-Tenant Data Routing):** Khách truy cập domain Tenant A gửi POST tới `/api/leads` với `pageSlug` thuộc Tenant B → PII của khách (tên, SĐT, email) bị ghi sang database & gửi về Telegram/Email của Tenant B.
- **Lỗi tương tự:** [`src/features/pages/actions.ts` (L636–L642)](../src/features/pages/actions.ts#L636-L642) (`duplicatePageAction`) cũng check trùng `candidateSlug` toàn bảng `page_slugs` mà thiếu `.eq("workspace_id", ctx.workspace.id)`.
- **Khuyến nghị:** Resolve `workspace_id` từ `Host` header (tái sử dụng `resolveTenantByHost` / `resolve_public_host`), lọc `.eq("workspace_id", workspaceId)` (có fallback hợp lý cho localhost/default workspace) trong `/api/leads`, và thêm `.eq("workspace_id", ctx.workspace.id)` trong `duplicatePageAction`.

---

#### 2. Thiếu toàn bộ HTTP Security Headers ở tầng Edge/App
- **Vị trí:** [`next.config.ts`](../next.config.ts), [`vercel.json`](../vercel.json), [`src/proxy.ts`](../src/proxy.ts)
- **Phân tích:** Không có bất kỳ cấu hình `headers()` nào cho:
  - `Content-Security-Policy` (CSP)
  - `Strict-Transport-Security` (HSTS)
  - `X-Frame-Options` / `frame-ancestors` (chống Clickjacking cho `/admin/*` và `/login`)
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy`
- **Tác động:** Khu vực `/admin/*` có thể bị nhúng vào `<iframe>` bởi trang độc hại (Clickjacking để ép SuperAdmin/Owner bấm nút); nếu có bất kỳ bypass XSS nào ở rich text, việc thiếu CSP khiến mã độc chạy tự do và đánh cắp phiên/dữ liệu.
- **Khuyến nghị:** Bổ sung `async headers()` trong `next.config.ts` với `X-Frame-Options: DENY` (cho `/admin/:path*`, `/login`, `/auth/:path*`), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, HSTS, và CSP (report-only trước, sau đó enforce).

---

#### 3. Lộ Secret tích hợp (`telegramBotToken`, `webhookUrl`) cho role `viewer` & lưu plaintext
- **Vị trí:** [`supabase/migrations/20261124000006_multi_site_shells.sql` (L55–L58)](../supabase/migrations/20261124000006_multi_site_shells.sql#L55-L58), [`src/app/api/leads/route.ts` (L140–L154)](../src/app/api/leads/route.ts#L140-L154), [`src/features/site/schemas.ts` (L139–L140)](../src/features/site/schemas.ts#L139-L140)
- **Phân tích:**
  1. Mặc dù migration `20261214000002` đã strip `leadNotifications` khỏi RPC công khai `get_public_page` (rất tốt), nhưng policy RLS `site_shells_read` vẫn cho phép **mọi thành viên `authenticated` có quyền `can_read_workspace` (bao gồm cả role `viewer`)** đọc toàn bộ cột `header_config` trực tiếp qua PostgREST API bằng `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  2. `telegramBotToken` được lưu dạng **plaintext** trong cột JSONB `site_shells.header_config`.
  3. Schema `siteLeadNotificationsSchema` chỉ kiểm tra `telegramBotToken: z.string().trim().max(120)` mà **không kiểm tra định dạng token Telegram** (`/^\d+:[A-Za-z0-9_-]{20,80}$/`). Trong `/api/leads`, token được nội suy trực tiếp vào URL: `` `https://api.telegram.org/bot${token}/sendMessage` `` → rủi ro Path Traversal trên endpoint `api.telegram.org`.
- **Khuyến nghị:**
  - Tách bảng `workspace_notification_secrets` riêng (chỉ `service_role` hoặc `owner/admin` mới được đọc/ghi, hoặc mã hóa AES-256-GCM ở tầng server trước khi lưu).
  - Thêm regex chặt cho `telegramBotToken` và `telegramChatId` (`/^-?\d{5,20}$/`).

---

#### 4. Bất nhất kiểm tra thu hồi phiên (Revoked/Banned Session) ở tầng SuperAdmin & Workspace
- **Vị trí:**
  - [`src/features/workspace/context.ts` (L33–L48)](../src/features/workspace/context.ts#L33-L48)
  - [`src/features/workspace/manage-actions.ts` (L213–L216)](../src/features/workspace/manage-actions.ts#L213-L216)
  - [`src/features/workspace/domains-actions.ts` (L22–L25)](../src/features/workspace/domains-actions.ts#L22-L25)
  - [`src/features/workspace/users-actions.ts` (L25–L35)](../src/features/workspace/users-actions.ts#L25-L35)
- **Phân tích:** `users-actions.ts` đã áp dụng `SEC-09` (gọi `supabase.auth.getUser()` để xác thực live với Auth server thay vì tin JWT cục bộ). Tuy nhiên, **cả `manage-actions.ts` và `domains-actions.ts` lại quên bước này** và chỉ gọi `getWorkspaceContext()` (vốn dùng `getClaims()` kiểm tra JWT offline).
- **Tác động:** Khi một SuperAdmin bị khóa tài khoản (`ban_duration`) hoặc bị thu hồi phiên vì lộ token, người này **vẫn có thể tạo/lưu trữ workspace, nâng gói, và chiếm quyền/đổi trỏ Custom Domain** trong suốt thời gian sống còn lại của JWT (mặc định lên đến 60 phút). Tương tự, user thường bị ban vẫn thao tác được mọi Server Action khác cho đến khi JWT hết hạn.
- **Khuyến nghị:** Gom `requirePlatformAdmin()` thành **1 hàm dùng chung duy nhất** trong `src/features/workspace/context.ts` luôn gọi `supabase.auth.getUser()` + kiểm tra `admin_users.is_active`. Khi ban user hoặc reset mật khẩu trong `users-actions.ts`, chủ động thu hồi refresh token (`admin.signOut(userId, 'global')`).

---

#### 5. Endpoint `/api/geocode` mở công khai hoàn toàn, không Auth, không Rate Limit (Rủi ro đốt Quota trả phí)
- **Vị trí:** [`src/app/api/geocode/route.ts` (L229–L300)](../src/app/api/geocode/route.ts#L229-L300) và [`src/proxy.ts` (L5–L15)](../src/proxy.ts#L5-L15)
- **Phân tích:**
  - `src/proxy.ts` đưa `/api/geocode` qua `updateSession()`, nhưng `updateSession()` **chỉ redirect khi path là `/admin/*`**, không hề chặn request chưa đăng nhập vào `/api/*`.
  - `/api/geocode` không có rate limit, cache chỉ là `Map` 200 phần tử trong bộ nhớ từng lambda instance, và ưu tiên gọi **Goong Maps API trả phí** (`GOONG_API_KEY`) rồi fallback sang Nominatim/Photon.
  - Tương tự, `/api/directions` ([`src/app/api/directions/route.ts`](../src/app/api/directions/route.ts)) cũng không có rate limit ở tầng IP.
- **Tác động:** Kẻ tấn công gửi request lặp với các chuỗi `q` ngẫu nhiên có thể **đốt sạch hạn mức/chi phí `GOONG_API_KEY`** hoặc làm IP server Vercel bị Nominatim/OSRM chặn vĩnh viễn.
- **Khuyến nghị:** Áp dụng rate limit phân tán (Upstash Redis / Vercel Firewall / WAF) theo IP cho `/api/geocode` và `/api/directions`; cân nhắc kiểm tra `Origin`/`Referer` hoặc chỉ dùng Goong API cho endpoint có auth (như `geocodeBranchAddressAction`).

---

### 🟠 Mức độ Trung bình (P1 — Nên khắc phục sớm)

#### 6. Lỗ hổng Bypass Feature Gate & Quota + Lạm dụng SMTP Relay
- **Vị trí:**
  - [`src/features/site/actions.ts` (L425–L479)](../src/features/site/actions.ts#L425-L479) (`createPageAndLinkNavAction`): Thiếu kiểm tra `canUseWorkspaceFeature(ctx, "landing")` (dù RPC `create_page` có check `max_pages` nhưng không check `features.landing`).
  - [`src/features/site/actions.ts` (L483–L508)](../src/features/site/actions.ts#L483-L508) (`sendTestLeadEmailAction`): Bất kỳ `editor` nào cũng có thể gửi email tùy ý đến tối đa 5 địa chỉ bất kỳ qua SMTP chung của hệ thống (`SMTP_USER`/`SMTP_PASS`) mà **không có rate limit** và không kiểm tra `canUseWorkspaceFeature(ctx, "leads")` → rủi ro biến server thành công cụ spam email, ảnh hưởng reputation tên miền `go-cafe.com`.
  - [`src/features/branches/actions.ts` (L160–L189)](../src/features/branches/actions.ts#L160-L189) (`toggleBranchActiveAction`, `archiveBranchAction`): Thiếu `canUseWorkspaceFeature(ctx, "branches")` và thiếu validate UUID cho `branchId`.
- **Khuyến nghị:** Bổ sung đầy đủ feature guard, UUID validation, và giới hạn `sendTestLeadEmailAction` chỉ cho role `admin`/`owner` kèm rate limit (tối đa 3 lần/15 phút/workspace) và chỉ gửi tới email đã lưu trong cấu hình hoặc email của chính user đang đăng nhập.

---

#### 7. Regex-based HTML Sanitizer (`sanitizeRichTextHtml`) dễ gặp rủi ro mXSS / Bypass
- **Vị trí:** [`src/lib/rich-text.ts` (L126–L197)](../src/lib/rich-text.ts#L126-L197)
- **Phân tích:** Hệ thống tự viết bộ lọc HTML bằng biểu thức chính quy (`RegExp`) rồi đẩy trực tiếp vào `dangerouslySetInnerHTML` tại [`src/features/public/components/lnkbio-format.tsx` (L24)](../src/features/public/components/lnkbio-format.tsx#L24) và [`src/features/renderer/blocks/landing-blocks.tsx` (L160)](../src/features/renderer/blocks/landing-blocks.tsx#L160). Regex không thể parse đúng đặc tả HTML5 (đặc biệt với thẻ lồng bất thường, ký tự `>` nằm trong giá trị thuộc tính, hoặc mutation XSS khi trình duyệt tự sửa DOM).
- **Khuyến nghị:** Thay thế bằng thư viện chuẩn đã được kiểm chứng bảo mật như `isomorphic-dompurify` hoặc `sanitize-html` với whitelist tag/attribute tương đương.

---

#### 8. In-memory Rate Limit trên Vercel Serverless không hiệu quả
- **Vị trí:** [`src/app/api/admin/ai-guide/route.ts` (L18–L35)](../src/app/api/admin/ai-guide/route.ts#L18-L35)
- **Phân tích:** `userRequestTimestamps = new Map<string, number[]>()` lưu trong RAM của tiến trình Node.js. Trên Vercel Serverless (`vercel.json` region `sin1`), mỗi cold start hoặc instance song song có bộ nhớ độc lập nên rate limit dễ bị vượt qua; đồng thời `Map` không có cơ chế dọn key cũ khi user không quay lại. Ngoài ra, `GEMINI_API_KEY` đang truyền qua query string (`?key=...`) thay vì header `x-goog-api-key` (dễ lộ trong access log/tracing).
- **Khuyến nghị:** Chuyển rate limit sang PostgreSQL (tương tự `submit_lead_atomic`) hoặc Upstash Redis; chuyển `GEMINI_API_KEY` sang header `x-goog-api-key`.

---

#### 9. Fallback Salt cứng & DNS Rebinding TOCTOU trong `/api/leads`
- **Vị trí:** [`src/app/api/leads/route.ts` (L35–L38)](../src/app/api/leads/route.ts#L35-L38) và [`src/app/api/leads/route.ts` (L85–L115)](../src/app/api/leads/route.ts#L85-L115)
- **Phân tích:**
  - `const salt = process.env.LEADS_IP_SALT || "gocafe-leads-v1";` — Nếu quên cấu hình `LEADS_IP_SALT` trên production, toàn bộ `ip_hash` trong bảng `leads` có thể bị đảo ngược nhanh chóng bằng bảng băm IPv4 (2^32 địa chỉ) vì salt nằm công khai trong source code.
  - `isSafePublicWebhookUrl()` gọi `dns.lookup()` trước rồi `fetch(webhookUrl)` tự phân giải DNS lần 2 → tồn tại khe hở DNS Rebinding (TTL=0).
- **Khuyến nghị:** Bắt buộc `LEADS_IP_SALT` trên production (fail-fast hoặc cảnh báo ở `/api/health`); cân nhắc dùng `undici` custom `lookup` hook để pin IP đã kiểm tra khi thực hiện `fetch` webhook.

---

#### 10. Rò rỉ thông báo lỗi DB thô & thiếu Audit Log cho thao tác cấp quyền Workspace
- **Vị trí:** [`src/features/links/actions.ts` (L106)](../src/features/links/actions.ts#L106), [`src/features/leads/actions.ts` (L31)](../src/features/leads/actions.ts#L31), [`src/features/branches/actions.ts` (L105)](../src/features/branches/actions.ts#L105), [`src/features/site/actions.ts` (L254)](../src/features/site/actions.ts#L254), [`src/features/workspace/manage-actions.ts` (L100–L200)](../src/features/workspace/manage-actions.ts#L100-L200)
- **Phân tích:**
  - Nhiều Server Action nối thẳng `error.message` từ PostgreSQL/PostgREST trả về UI (CWE-209: Information Exposure Through an Error Message), có thể lộ tên bảng, tên constraint, tên cột nội bộ.
  - Các thao tác nhạy cảm của Workspace Owner (`inviteMemberAction`, `updateMemberRoleAction`, `removeMemberAction`, `revokeInvitationAction`) **chưa ghi vào `platform_audit_logs`**, gây khó khăn khi điều tra sự cố nội bộ (incident forensics).
- **Khuyến nghị:** Chỉ log `error` chi tiết phía server và map sang thông báo tiếng Việt thân thiện cố định (theo mã lỗi `23505`, `23503`, `42501`...); ghi audit log cho mọi thay đổi thành viên/vai trò.

---

### 🟡 Mức độ Thấp / Củng cố Phòng thủ (P2 — Hardening)

1. **Silent Fallback ở `serverEnv` ([`src/lib/env.server.ts` (L11–L18)](../src/lib/env.server.ts#L11-L18)):** Thay vì fail-fast khi thiếu `SUPABASE_SERVICE_ROLE_KEY` ở runtime production, code tự điền `"placeholder-service-role-key"`. Nên chỉ cho phép placeholder khi `NEXT_PHASE === "phase-production-build"` hoặc `NODE_ENV === "test"`.
2. **`HEAD /r/[id]` thiếu validate protocol ([`src/app/r/[id]/route.ts` (L92–L97)](../src/app/r/[id]/route.ts#L92-L97)):** Khác với `GET` (đã chặn mọi scheme ngoài `http/https/tel/mailto` và `/`), handler `HEAD` đặt thẳng `result.targetUrl` vào header `Location`. Nên trích xuất helper `validateRedirectTarget()` dùng chung cho cả `GET` và `HEAD`.
3. **Thiếu `REVOKE EXECUTE` cho trigger function mới ([`supabase/migrations/20261215000001_multi_website_isolation.sql` (L48)](../supabase/migrations/20261215000001_multi_website_isolation.sql#L48)):** Hàm `public.sync_page_slug_workspace_id()` được tạo *sau* migration `20261214000003_revoke_public_trigger_execute.sql`, nên chưa bị thu hồi quyền `EXECUTE` từ `PUBLIC`/`anon`/`authenticated`.
4. **Race condition (TOCTOU) hạn mức dung lượng Media ([`src/features/media/actions.ts` (L57–L71)](../src/features/media/actions.ts#L57-L71)):** Kiểm tra `usedBytes + file.size > maxMediaBytes` bằng SELECT trước khi INSERT không có lock; upload đồng thời nhiều file có thể vượt quota. Ngoài ra `objectPath` nên phân cấp theo `uploads/${workspaceId}/...` để dễ kiểm toán/xóa dữ liệu khi xóa tenant.
5. **Chính sách mật khẩu yếu khi nhận lời mời ([`src/app/auth/accept-invite/accept-invite-form.tsx` (L69)](../src/app/auth/accept-invite/accept-invite-form.tsx#L69)):** Chỉ yêu cầu `password.length >= 8`, chưa kiểm tra độ phức tạp hoặc mật khẩu phổ biến.

---

## 3. Những Điểm Mạnh Đáng Ghi Nhận (Security & Engineering Strengths)

Ở góc độ Senior review khách quan, dự án này có nhiều điểm làm **rất bài bản**, vượt trội so với mặt bằng chung các dự án CMS Next.js:
- **Phòng thủ chiều sâu tại Database (Defense-in-Depth):** RLS bật đầy đủ trên các bảng, có bộ trigger kiểm tra tính bất biến `workspace_id` (`check_workspace_immutable`), trigger chặn gắn chéo media/link giữa các workspace (`trg_page_links_workspace`, `trg_placements_media_workspace`, `trg_site_shells_logo_workspace`), và bảo vệ revision đã niêm phong (`sealed`).
- **Chống TOCTOU ở `/api/leads`:** Sử dụng `pg_advisory_xact_lock` trong RPC `submit_lead_atomic` để đảm bảo atomic rate-limiting.
- **Xác thực file upload bằng Magic Bytes:** `detectImageMimeFromBytes()` kiểm tra chữ ký nhị phân thực sự của JPEG/PNG/WebP/GIF thay vì tin `file.type` từ client.
- **Chống XSS ở Tracking Scripts & Embeds:** `TrackingScripts` và `embeds.ts` dùng whitelist domain + regex ID chặt, tự dựng URL nhúng thay vì nhận URL thô từ user; `store-locator-map.tsx` đã `escapeHtml()` đầy đủ trước khi gán `popupEl.innerHTML`.
- **Chống Open Redirect:** `safeRedirectPath()` xử lý tốt `//`, `/\`, control chars.
- **Kỷ luật TypeScript & Testing:** 0 `as any`, 0 `@ts-ignore`, 0 `console.log`, có CI pipeline kiểm tra `format:check`, `lint`, `typecheck`, `test`, `build`, kèm DB test (`pglite`) và Playwright visual regression tests.
- **Vệ sinh Git sạch:** `.gitignore` loại trừ đúng `.env*.local` và `backups/`, không phát hiện production secret bị commit.

---

## 4. Đánh giá Chuyên sâu Độ Bảo trì & Kiến trúc Hệ thống

### 1. Báo động đỏ về "God Components" (File siêu lớn, khó bảo trì)
Thống kê kích thước mã nguồn trong `src/` cho thấy **12 file vượt mốc 1.000 dòng**:

| File | Số dòng | Đánh giá rủi ro bảo trì |
| :--- | :---: | :--- |
| [`src/features/site/components/site-config-client.tsx`](../src/features/site/components/site-config-client.tsx) | **4.894** | **Rất cao** — Ôm trọn state của Header, Footer, Nav 2 cấp, Floating Contact, Tracking, Lead Notifications, Presets, Live Preview. Mọi thay đổi nhỏ đều dễ gây regression và re-render nặng. |
| [`src/features/renderer/landing-shell.tsx`](../src/features/renderer/landing-shell.tsx) | **1.992** | **Cao** — Dồn chung Header, Mobile Drawer, Announcement Bar, Footer, Contact Form, Floating Buttons vào 1 file. |
| [`src/features/pages/components/editor/block-item-editor.tsx`](../src/features/pages/components/editor/block-item-editor.tsx) | **1.972** | **Cao** — Switch/case khổng lồ cho hàng chục loại block. |
| [`src/features/pages/components/editor/landing-block-editors.tsx`](../src/features/pages/components/editor/landing-block-editors.tsx) | **1.911** | **Cao** — Gom nhiều editor block vào chung 1 file. |
| [`src/features/pages/components/editor/page-editor.tsx`](../src/features/pages/components/editor/page-editor.tsx) | **1.773** | **Cao** — Quản lý state editor, undo/redo, auto-save, publish, preview, revision history trong cùng 1 component. |
| [`src/features/renderer/blocks/store-locator-block.tsx`](../src/features/renderer/blocks/store-locator-block.tsx) | **1.754** | **Cao** — Vừa xử lý geolocation, tìm đường, lọc quận, vừa render UI danh sách + bản đồ. |
| [`src/features/renderer/blocks/landing-blocks.tsx`](../src/features/renderer/blocks/landing-blocks.tsx) | **1.384** | **Trung bình - Cao** — Nên tách mỗi block thành 1 file riêng theo pattern registry. |

- **Khuyến nghị:** Tách `site-config-client.tsx` thành 6–7 sub-component theo từng tab (`HeaderConfigTab`, `NavBuilderTab`, `FooterConfigTab`, `FloatingContactTab`, `IntegrationsTab`, `SiteShellSwitcher`) kết hợp custom hook quản lý state/dirty-tracking. Áp dụng nguyên tắc **< 350 dòng/component**.

---

### 2. Tính toàn vẹn dữ liệu (Non-Atomic Writes) & Hiệu năng DB (N+1 Queries)
- **`saveDraftAction` ([`src/features/pages/actions.ts` (L358–L482)](../src/features/pages/actions.ts#L358-L482)) và `restoreRevisionToDraftAction`:**
  - Thực hiện chuỗi thao tác rời rạc qua HTTP PostgREST: `DELETE placements` → `DELETE blocks` → `INSERT blocks` → vòng lặp `for` `INSERT page_links` → `INSERT placements`.
  - **Rủi ro:** Không nằm trong 1 database transaction. Nếu bước 3 hoặc bước 4 lỗi (mất mạng, timeout, vi phạm constraint), **toàn bộ blocks/placements cũ của bản nháp đã bị xóa sạch**, gây mất dữ liệu của biên tập viên.
  - **Hiệu năng:** Với 1 trang có 20 link placements, hành động lưu nháp có thể phát sinh **25–45 roundtrip tuần tự** tới Supabase.
- **`duplicatePageAction` ([`src/features/pages/actions.ts` (L635–L735)](../src/features/pages/actions.ts#L635-L735)):**
  - Vòng lặp `while (true)` tìm slug duy nhất không có giới hạn số lần lặp (`maxAttempts`).
  - Vòng lặp lồng nhau `for (sb of sourceBlocks)` → `for (sp of placementsTyped)` chèn tuần tự từng dòng.
- **`reorderNavItemsAction` ([`src/features/site/actions.ts` (L397–L408)](../src/features/site/actions.ts#L397-L408)):** Cập nhật từng `nav_item` trong vòng lặp `for` tuần tự thay vì 1 RPC batch update.
- **`findAuthUserIdByEmail` ([`src/features/workspace/manage-actions.ts` (L86–L92)](../src/features/workspace/manage-actions.ts#L86-L92)):** Quét toàn bộ `auth.users` qua `listAllAuthUsers(db)` — sẽ chậm dần theo tuyến tính `O(N)` khi số user tăng lên hàng nghìn.
- **Khuyến nghị:** Đóng gói `saveDraftAction`, `restoreRevisionToDraftAction`, `duplicatePageAction`, và `reorderNavItemsAction` thành **PostgreSQL RPC Functions** chạy trong 1 transaction nguyên tử duy nhất (giống cách hệ thống đã làm rất tốt với `create_page` và `publish_page`).

---

### 3. Hiệu năng Frontend & Tối ưu hóa Tài nguyên
- **63 thẻ `<img>` thuần kèm 63 `eslint-disable`:** Hầu hết block công khai đang dùng `<img>` thay vì `next/image` (dù `next.config.ts` đã cấu hình `formats: ["image/avif", "image/webp"]` và `remotePatterns` cho `**.supabase.co`). Điều này làm ảnh không được resize theo viewport mobile, ảnh hưởng trực tiếp tới điểm LCP và băng thông Supabase Storage egress.
- **43 lần ép kiểu `as unknown as`:** Tập trung ở các câu query Supabase join lồng nhau và parse JSONB. Nên dùng Zod schema hoặc helper type-narrowing chuẩn hóa thay vì ép kiểu đôi.

---

### 4. Vệ sinh Kho mã nguồn & Vận hành (`scripts/`, `supabase/`, CI/CD)
- **Thư mục `scripts/` có 36 file hỗn hợp `.mjs`/`.cjs`:** Chứa lẫn lộn script vận hành thiết yếu (`create-local-admin.mjs`, `switch-db.mjs`, `backup-production.mjs`) với hàng chục script one-off cào dữ liệu/debug cũ (`scrape-gogang.mjs`, `fetch-beacons.cjs`, `find-bg-styles.mjs`, `wipe-production-content.mjs`).
  - **Rủi ro vận hành:** Script hủy diệt như `wipe-production-content.mjs` nằm chung thư mục với script thường ngày rất dễ bị chạy nhầm.
  - **Khuyến nghị:** Dọn bỏ hoặc chuyển các script one-off vào nhánh archive/xóa hẳn; giữ lại các script vận hành chuẩn và yêu cầu cờ `--confirm-wipe` + biến môi trường bảo vệ cho script xóa dữ liệu.
- **CI/CD ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)):** Đã chạy format, lint, typecheck, unit test, build. Tuy nhiên **chưa có bước security scan tự động** (`pnpm audit --audit-level=high`, secret scanning như Gitleaks, hoặc chạy DB migration tests trong CI).

---

## 5. Lộ trình Khắc phục Đề xuất (Prioritized Action Plan)

### Giai đoạn 1 — Hotfix Bảo mật & Multi-Tenant (Ưu tiên ngay, 2–3 ngày)
1. **Sửa `/api/leads` & `duplicatePageAction`:** Lọc `page_slugs` theo `workspace_id` phân giải từ `Host` header.
2. **Thêm HTTP Security Headers:** Cấu hình `headers()` trong `next.config.ts` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `HSTS`, `CSP`).
3. **Đồng bộ `requirePlatformAdmin()`:** Bắt buộc gọi `supabase.auth.getUser()` trong `manage-actions.ts` và `domains-actions.ts` (giống `users-actions.ts`), và revoke session khi ban user.
4. **Khóa lỗ hổng Secret & Quota:**
   - Validate regex chặt cho `telegramBotToken` và `telegramChatId`.
   - Không cho role `viewer` đọc `leadNotifications` (tách bảng hoặc chỉ trả trường an toàn).
   - Rate-limit `/api/geocode`, `/api/directions`, và khóa quyền + rate-limit `sendTestLeadEmailAction`.
   - Thêm `canUseWorkspaceFeature` cho `createPageAndLinkNavAction`, `toggleBranchActiveAction`, `archiveBranchAction`.

### Giai đoạn 2 — Củng cố An toàn Thông tin (1–2 tuần)
1. Thay `sanitizeRichTextHtml` tự viết bằng `isomorphic-dompurify` / `sanitize-html`.
2. Bắt buộc `LEADS_IP_SALT` và fail-fast `serverEnv` trên môi trường production.
3. Chuyển rate-limit của `/api/admin/ai-guide` sang DB/Redis và đổi `GEMINI_API_KEY` sang header `x-goog-api-key`.
4. Chuẩn hóa error handler chung để không rò rỉ `error.message` thô từ PostgreSQL ra client; ghi audit log cho các hành động quản lý thành viên workspace.
5. Bổ sung `REVOKE EXECUTE` cho `sync_page_slug_workspace_id()`, chuẩn hóa `HEAD /r/[id]`, thêm `pnpm audit` vào CI.

### Giai đoạn 3 — Tái cấu trúc Bảo trì & Hiệu năng (2–4 tuần)
1. Đóng gói `saveDraftAction`, `restoreRevisionToDraftAction`, `duplicatePageAction`, `reorderNavItemsAction` thành **PostgreSQL RPC atomic** (loại bỏ mất dữ liệu giữa chừng & N+1 query).
2. Tách dần các God Component theo thứ tự ưu tiên: `site-config-client.tsx` (4.894 dòng) → `landing-shell.tsx` → `page-editor.tsx` → `block-item-editor.tsx`.
3. Chuyển các thẻ `<img>` trên trang công khai sang `next/image` (hoặc wrapper tối ưu ảnh) cho ảnh từ Supabase Storage để cải thiện LCP & giảm egress.
4. Dọn dẹp thư mục `scripts/`, tách biệt hoàn toàn script vận hành production với script tiện ích dev.
