# BÁO CÁO KIỂM TOÁN BẢO MẬT & AN TOÀN THÔNG TIN (WHITE-HAT SECURITY AUDIT)

- **Hệ thống kiểm toán:** `gocafe.profile` (Next.js 16 App Router + Supabase PostgreSQL / Auth / Storage + Vercel)
- **Ngày thực hiện:** 14/12/2026
- **Phương pháp:** Kiểm toán mã nguồn trắng (White-box Static Security Audit), rà soát kiến trúc phân quyền Multi-tenant, SQL Migrations / RLS / RPC, API Routes, Server Actions, bộ lọc XSS/SSRF và cấu hình HTTP Security Headers (theo chuẩn **OWASP Top 10:2021** & **CWE**).
- **Lưu ý phạm vi:** Kiểm toán mô phỏng dựa trên mã nguồn và cấu hình thực tế — **không** thực hiện tấn công phá hoại hay xả lưu lượng thật lên môi trường production `new.go-cafe.com`.

---

## 1. TỔNG QUAN MỨC ĐỘ RỦI RO (EXECUTIVE SUMMARY)

| Mức độ | Số lượng | Mã lỗi |
| :--- | :---: | :--- |
| 🔴 **Nghiêm trọng (Critical)** | **1** | `SEC-01` |
| 🟠 **Cao (High)** | **3** | `SEC-02`, `SEC-03`, `SEC-04` |
| 🟡 **Trung bình (Medium)** | **3** | `SEC-05`, `SEC-06`, `SEC-07` |
| 🔵 **Thấp / Kiến nghị tăng cường (Low)** | **2** | `SEC-08`, `SEC-09` |
| **Tổng cộng** | **9** | |

### Các điểm bảo mật hệ thống đã làm tốt
- **Vá triệt để Race Condition (CWE-362) trên `/api/leads`:** Đã áp dụng hàm RPC `submit_lead_atomic` dùng `pg_advisory_xact_lock` theo `(workspace_id, ip_hash)` và thu hồi quyền `EXECUTE` khỏi `anon`/`authenticated`.
- **Chống CSV Formula Injection:** `leads-client.tsx` đã tiền tố `'` cho các ô bắt đầu bằng `=`, `+`, `-`, `@`.
- **Chống tiêm mã qua Tracking ID:** `tracking-scripts.tsx` kiểm tra regex chặt cho GA4, Meta Pixel, TikTok Pixel.
- **Chống Open Redirect trong luồng đăng nhập:** `auth/callback/route.ts` và `auth/actions.ts` sử dụng `safeRedirectPath`.
- **Phân tách Multi-tenant ở Server Actions:** Các hành động cập nhật/xóa (`leads`, `branches`, `media`, `pages`) đều kiểm tra `getWorkspaceForAction(...)` và ràng buộc `.eq("workspace_id", ctx.workspace.id)`.

---

## 2. CHI TIẾT CÁC LỖ HỔNG & ĐỀ XUẤT VÁ LỖI

---

### 🔴 SEC-01 [CRITICAL] — Lộ lọt bí mật Tenant (`telegramBotToken`, `webhookUrl`) trực tiếp qua RPC công khai `get_public_page`

- **Phân loại:** OWASP A01:2021 (Broken Access Control) · CWE-200 (Exposure of Sensitive Information)
- **Vị trí mã nguồn:**
  - `supabase/migrations/20261124000006_multi_site_shells.sql` (dòng 313–326)
  - `supabase/migrations/20261106000005_rpc_functions.sql` (dòng 117)
  - `src/features/public/queries.ts` (dòng 52–60)
- **Phân tích kỹ thuật:**
  - Trong `src/features/public/queries.ts`, tầng Next.js đã có đoạn xóa `delete safeHeader.leadNotifications` trước khi trả HTML ra trình duyệt.
  - **Tuy nhiên**, hàm SQL `public.get_public_page(p_slug text)` lại trả nguyên `s.header_config` (chứa `leadNotifications.telegramBotToken`, `telegramChatId`, `webhookUrl`) và được cấp quyền `GRANT EXECUTE ... TO anon`.
  - Vì `NEXT_PUBLIC_SUPABASE_ANON_KEY` luôn công khai ở phía client, bất kỳ ai gọi trực tiếp Supabase PostgREST RPC `/rest/v1/rpc/get_public_page` sẽ bỏ qua hoàn toàn tầng lọc JavaScript của Next.js và đọc được toàn bộ Telegram Bot Token & Webhook URL bí mật của mọi tenant.
- **Tác động:** Kẻ xấu chiếm quyền điều khiển Telegram Bot của doanh nghiệp, giả mạo thông báo, đọc/gửi tin nhắn tới nhóm nội bộ, hoặc gọi trái phép vào webhook nội bộ.
- **Đề xuất vá lỗi (Ưu tiên xử lý ngay — P0):**
  1. **Vá ngay trong SQL** bằng migration mới cập nhật `get_public_page`:
     ```sql
     SELECT jsonb_build_object(
       'site_name', s.site_name,
       'logo_url', ma.object_path,
       'header_config', COALESCE(s.header_config, '{}'::jsonb) - 'leadNotifications',
       'footer_columns', s.footer_columns,
       'floating_contact', s.floating_contact
     )
     ```
  2. **Tái cấu trúc dài hạn:** Tách `leadNotifications` ra bảng riêng `site_shell_secrets` (RLS không cấp quyền `SELECT` cho `anon`, chỉ `service_role` hoặc owner workspace được cập nhật).
  3. **Xoay vòng bí mật (Rotate):** Nếu đã từng cấu hình `telegramBotToken` hoặc `webhookUrl` trên production, cần tạo lại token mới sau khi vá.

---

### 🟠 SEC-02 [HIGH] — Stored XSS & Bypass kiểm tra tệp qua Upload SVG (`image/svg+xml`)

- **Phân loại:** OWASP A03:2021 (Injection / XSS) · CWE-434 (Unrestricted Upload of File with Dangerous Type) · CWE-79
- **Vị trí mã nguồn:**
  - `src/features/media/schemas.ts` (dòng 3–19)
  - `src/features/media/actions.ts` (dòng 25–96)
- **Phân tích kỹ thuật:**
  - `ALLOWED_MIME_TYPES` cho phép `image/svg+xml`.
  - `uploadMediaAction` chỉ kiểm tra `file.type` (header do trình duyệt/client tự gửi, dễ dàng giả mạo) mà **không kiểm tra chữ ký nhị phân (magic bytes)** của `fileBuffer`, cũng **không sanitize nội dung XML/SVG**.
  - Tệp được tải thẳng lên bucket công khai `public_media` với `contentType: file.type`. Nếu tệp SVG chứa thẻ `<script>` hoặc event handler (`onload=`), trình duyệt sẽ thực thi JavaScript khi mở trực tiếp URL ảnh trên domain Storage.
- **Tác động:** Stored XSS trên origin lưu trữ ảnh (lừa đảo, đánh cắp phiên/token nếu dùng chung domain, phát tán mã độc qua link ảnh chính chủ của Gờ Cafe).
- **Đề xuất vá lỗi (P1):**
  1. **Loại bỏ `image/svg+xml`** khỏi `ALLOWED_MIME_TYPES` nếu không thực sự cần upload SVG từ Admin; chỉ giữ ảnh raster (`image/jpeg`, `image/png`, `image/webp`, `image/gif`).
  2. **Kiểm tra Magic Bytes phía server** trên `fileBuffer` trước khi upload lên Storage:
     - JPEG: `FF D8 FF`
     - PNG: `89 50 4E 47 0D 0A 1A 0A`
     - GIF: `47 49 46 38`
     - WebP: `52 49 46 46 ... 57 45 50 50`
  3. Nếu bắt buộc hỗ trợ SVG, phải sanitize bằng `DOMPurify` (cấu hình `USE_PROFILES: { svg: true }`, chặn `<script>`, `<foreignObject>`, `on*`, `javascript:`) hoặc ép tải xuống (`Content-Disposition: attachment`).

---

### 🟠 SEC-03 [HIGH] — Vượt qua giới hạn tần suất (Rate-Limit Bypass) trên `/api/leads` bằng giả mạo `X-Forwarded-For`

- **Phân loại:** OWASP A07:2021 · CWE-307 (Improper Restriction of Excessive Authentication/Submission Attempts) · CWE-290
- **Vị trí mã nguồn:**
  - `src/app/api/leads/route.ts` (dòng 10–16)
- **Phân tích kỹ thuật:**
  ```ts
  function getClientIp(req: NextRequest): string {
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    const realIp = req.headers.get("x-real-ip");
    if (realIp) return realIp.trim();
    return "unknown";
  }
  ```
  - Lấy phần tử **trái nhất (`split(",")[0]`)** của `x-forwarded-for` đồng nghĩa với việc tin vào giá trị do client tự đính kèm. Khi chạy sau reverse proxy/CDN nối thêm IP thật vào cuối chuỗi, kẻ spam chỉ cần gửi một giá trị IP ngẫu nhiên khác nhau trong header `X-Forwarded-For` ở mỗi request để đổi `ipHash` liên tục, vô hiệu hóa hoàn toàn giới hạn `5 lần / 10 phút / IP`.
- **Tác động:** Spam hàng nghìn bản ghi rác vào `/admin/leads`, làm nhiễu dữ liệu khách hàng thật và spam kênh Telegram/Webhook của bộ phận kinh doanh.
- **Đề xuất vá lỗi (P1):**
  1. Trên Vercel, ưu tiên đọc header do hạ tầng Vercel gắn trực tiếp và không cho client giả mạo:
     ```ts
     const ip =
       req.headers.get("x-vercel-forwarded-for")?.split(",").pop()?.trim() ||
       req.headers.get("x-real-ip")?.trim() ||
       req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
       "unknown";
     ```
  2. Bổ sung giới hạn phụ theo `(workspace_id, phone)` hoặc `(workspace_id, email)` (ví dụ tối đa 3 lần / giờ cho cùng một SĐT/Email) và cân nhắc tích hợp **Cloudflare Turnstile** cho các form công khai.

---

### 🟠 SEC-04 [HIGH] — Lỗ hổng SSRF & DNS Rebinding tại chức năng Webhook thông báo Lead

- **Phân loại:** OWASP A10:2021 (Server-Side Request Forgery) · CWE-918
- **Vị trí mã nguồn:**
  - `src/app/api/leads/route.ts` (dòng 23–47 và dòng 94–109)
- **Phân tích kỹ thuật:**
  - Hàm `isSafePublicWebhookUrl` chỉ kiểm tra chuỗi hostname bằng regex cơ bản (`localhost`, `127.`, `10.`, `192.168.`, `169.254.`, `172.16-31`).
  - Các điểm hở còn tồn tại:
    1. **DNS Rebinding / Tên miền trỏ IP nội bộ:** Tên miền hợp lệ như `internal.attacker.tld` có bản ghi `A` trỏ về `127.0.0.1` hoặc `169.254.169.254` sẽ vượt qua kiểm tra chuỗi hostname.
    2. **Chưa chặn đầy đủ dải IP đặc biệt:** Thiếu `0.0.0.0/8`, `100.64.0.0/10` (CGNAT), IPv6 ULA (`fc00::/7`), IPv6 link-local (`fe80::/10`), IPv4-mapped IPv6 (`::ffff:127.0.0.1`), và dạng IP mã hóa số nguyên/hex.
    3. **HTTP Redirect:** `fetch(webhookUrl, ...)` mặc định `redirect: "follow"` — máy chủ ngoài có thể trả về `302 Location: http://169.254.169.254/...`.
    4. **Thiếu Timeout:** Không đặt `AbortSignal.timeout`, webhook cố tình treo kết nối có thể làm cạn tài nguyên hàm serverless.
- **Tác động:** Quản trị viên workspace (trong mô hình SaaS Multi-tenant) có thể lợi dụng cấu hình `webhookUrl` để thăm dò mạng nội bộ hoặc dịch vụ metadata đám mây.
- **Đề xuất vá lỗi (P1):**
  1. Dùng `dns.lookup(hostname, { all: true })` trước khi gọi `fetch`, kiểm tra **tất cả** IP trả về phải thuộc dải public unicast (không thuộc private/loopback/link-local/reserved IPv4 & IPv6).
  2. Đặt `redirect: "error"` và `signal: AbortSignal.timeout(5000)` cho cả `fetch` Webhook lẫn `fetch` Telegram.

---

### 🟡 SEC-05 [MEDIUM] — API `/api/directions` không có Rate Limit & có thể bị lạm dụng làm Open OSRM Proxy

- **Phân loại:** OWASP A04:2021 (Insecure Design) · CWE-770 (Allocation of Resources Without Limits)
- **Vị trí mã nguồn:**
  - `src/app/api/directions/route.ts` (dòng 93–119)
- **Phân tích kỹ thuật:**
  - Endpoint `GET /api/directions` công khai, không có rate limit theo IP, chấp nhận mọi cặp tọa độ trên toàn cầu (`-90..90`, `-180..180`) và chuyển tiếp thẳng sang `https://router.project-osrm.org`.
- **Tác động:** Bên thứ ba có thể nhúng `/api/directions` vào ứng dụng của họ để dùng ké OSRM qua máy chủ Vercel của Gờ Cafe, gây tốn hạn mức Function Invocations hoặc làm IP egress của dự án bị OSRM chặn (dẫn đến tính năng "Tìm đường" trên `/danh-sach-chi-nhanh` ngưng hoạt động).
- **Đề xuất vá lỗi (P2):**
  1. Giới hạn phạm vi tọa độ hợp lệ trong lãnh thổ Việt Nam (`lat: 8.0–24.0`, `lng: 102.0–110.5`) và giới hạn khoảng cách Haversine tối đa (VD: `<= 150 km`).
  2. Làm tròn tọa độ đến 4 chữ số thập phân (~11m) để tăng tỉ lệ cache hit (`next: { revalidate: 300 }`).
  3. Kiểm tra `Origin` / `Referer` cùng domain (hoặc áp dụng rate-limit theo IP tại edge/Upstash).

---

### 🟡 SEC-06 [MEDIUM] — Thiếu `Content-Security-Policy` (CSP) và `Strict-Transport-Security` (HSTS)

- **Phân loại:** OWASP A05:2021 (Security Misconfiguration) · CWE-693
- **Vị trí mã nguồn:**
  - `vercel.json` (dòng 5–26)
- **Phân tích kỹ thuật:**
  - Cấu hình hiện đã có `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.
  - Thiếu `Strict-Transport-Security` (HSTS) và `Content-Security-Policy` (CSP) — lớp phòng vệ quan trọng nhất để giảm thiểu thiệt hại nếu phát sinh lỗi XSS ở bất kỳ đâu trong ứng dụng.
- **Đề xuất vá lỗi (P2):**
  1. Thêm ngay header HSTS vào `vercel.json`:
     ```json
     { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" }
     ```
  2. Bổ sung `Content-Security-Policy-Report-Only` trước để kiểm thử không làm vỡ Leaflet/Google Fonts/Pixel, sau đó chuyển sang `Content-Security-Policy` chính thức (chặn `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`).

---

### 🟡 SEC-07 [MEDIUM] — Bộ lọc `sanitizeRichTextHtml` dùng Regex có điểm hở thoát thuộc tính `style` & entity encoding

- **Phân loại:** OWASP A03:2021 (Injection / XSS) · CWE-79
- **Vị trí mã nguồn:**
  - `src/lib/rich-text.ts` (dòng 101–192)
  - `src/features/public/components/lnkbio-format.tsx` (dòng 24)
  - `src/features/renderer/blocks/landing-blocks.tsx` (dòng 159)
- **Phân tích kỹ thuật:**
  - Tại dòng 108 của `src/lib/rich-text.ts`:
    ```ts
    } else if (/^[a-zA-Z0-9\s,'"-]+$/.test(val) && val.length <= 120) {
      safeParts.push(`font-family: ${val}`);
    }
    ```
    Regex cho phép ký tự dấu ngoặc kép `"` bên trong giá trị `font-family`. Sau đó dòng 185 lại ghép trực tiếp vào `style="${safeStyle}"` **không escape dấu `"`** — một chuỗi `font-family` chứa `"` có thể phá vỡ chuỗi thuộc tính `style="..."` và tạo ra thuộc tính HTML không mong muốn.
  - Ngoài ra, `sanitizeHref` kiểm tra chuỗi thô trước khi decode HTML entities (ví dụ `&#106;avascript:` có thể được trình duyệt giải mã khi gắn vào `href` trong một số ngữ cảnh).
- **Tác động:** Nguy cơ Stored XSS nếu Editor cố ý hoặc vô tình dán HTML độc hại vào khối văn bản Rich Text.
- **Đề xuất vá lỗi (P2):**
  1. **Sửa nhanh ngay:** Loại bỏ dấu `"` khỏi regex `font-family` (`/^[a-zA-Z0-9\s,'-]+$/`), và giải mã HTML entities trước khi kiểm tra protocol trong `sanitizeHref`.
  2. **Giải pháp chuẩn công nghiệp:** Thay thế parser regex tự viết bằng thư viện chuẩn DOM-based như `sanitize-html` hoặc `isomorphic-dompurify`.

---

### 🔵 SEC-08 [LOW] — Lộ nhẹ trạng thái tài khoản ở luồng đăng nhập & `proxy.ts` chạy `updateSession` thừa cho API công khai

- **Phân loại:** OWASP A07:2021 · CWE-204 (Observable Response Discrepancy)
- **Vị trí mã nguồn:**
  - `src/features/auth/actions.ts` (dòng 36–67)
  - `src/proxy.ts` (dòng 5–13)
- **Phân tích kỹ thuật:**
  - Khi đăng nhập đúng mật khẩu nhưng chưa thuộc workspace, hệ thống trả thông báo khác biệt so với sai mật khẩu (`"Tài khoản này chưa thuộc workspace nào..."`), cho phép nhận biết mật khẩu đúng của một email đã đăng ký trên Supabase Auth.
  - Trong `src/proxy.ts`, hàm `needsAuthSession` khớp toàn bộ `pathname.startsWith("/api/")`, khiến các API hoàn toàn công khai (`/api/health`, `/api/directions`, `/api/leads`) đều tốn thêm bước khởi tạo Supabase SSR client & `getClaims()`.
- **Đề xuất vá lỗi (P3):**
  1. Loại trừ `/api/health`, `/api/directions`, `/api/leads` khỏi `needsAuthSession` trong `src/proxy.ts`.
  2. Bật MFA (TOTP) cho các tài khoản Super Admin trong Supabase Auth.

---

### 🔵 SEC-09 [LOW / INFO] — Cửa sổ thu hồi phiên (JWT Session Revocation) trên thao tác đặc quyền & Thông tin môi trường tại `/api/health`

- **Phân loại:** CWE-613 (Insufficient Session Expiration) · CWE-200
- **Vị trí mã nguồn:**
  - `src/features/workspace/context.ts` (dòng 33–48)
  - `src/features/workspace/users-actions.ts` (dòng 24–27)
  - `src/app/api/health/route.ts` (dòng 50–61)
- **Phân tích kỹ thuật:**
  - `getWorkspaceContext` dùng `supabase.auth.getClaims()` (xác thực chữ ký JWT cục bộ) để tối ưu tốc độ (~1ms). Dù quyền `admin_users.is_active` và `workspace_members` vẫn được kiểm tra trực tiếp từ DB mỗi request, nếu một tài khoản chỉ bị `ban`/`signOut` từ phía Auth mà chưa tắt `is_active`, JWT cũ vẫn có thể dùng cho đến khi hết hạn (tối đa 1 giờ).
  - `/api/health` công khai trả về `region`, `environment`, `latencyMs` — không nhạy cảm cao nhưng có thể tối giản chỉ trả `{ status: "ok" }` cho khách bên ngoài.
- **Đề xuất vá lỗi (P3):**
  1. Với các hành động đặc quyền cao (tạo Super Admin, reset mật khẩu người dùng khác, xóa workspace), xác thực thêm bằng `supabase.auth.getUser()` để đảm bảo phiên chưa bị thu hồi ở Auth server.
  2. Giữ `/api/health` tối giản hoặc yêu cầu header bí mật `x-health-token` nếu muốn xem chi tiết `region`/`latencyMs`.

---

## 3. LỘ TRÌNH KHẮC PHỤC & TRẠNG THÁI VÁ LỖI (REMEDIATION STATUS)

| Ưu tiên | Hạng mục | Trạng thái |
| :--- | :--- | :--- |
| **P0 — Nghiêm trọng** | `SEC-01`: Loại bỏ `leadNotifications` ngay trong hàm SQL `get_public_page` & áp dụng lên DB production | ✅ **Đã vá (14/12/2026)** |
| **P1 — Cao** | `SEC-02` (chặn SVG + kiểm tra magic bytes), `SEC-03` (chống spoof `X-Forwarded-For`), `SEC-04` (DNS lookup + `redirect: "error"` + timeout cho Webhook) | ✅ **Đã vá (14/12/2026)** |
| **P2 — Trung bình** | `SEC-05` (giới hạn vùng VN, max 150km & làm tròn tọa độ `/api/directions`), `SEC-06` (bật `HSTS` & `CSP-Report-Only`), `SEC-07` (vá regex `font-family` & entity decoding trong `rich-text.ts`) | ✅ **Đã vá (14/12/2026)** |
| **P3 — Cải tiến** | `SEC-08` (bỏ `updateSession` thừa trên public API trong `proxy.ts`), `SEC-09` (xác thực `getUser()` cho tác vụ đặc quyền Super Admin & ẩn thông tin hạ tầng ở `/api/health`) | ✅ **Đã vá (14/12/2026)** |
| **Vòng 2 — DB Advisor** | `SEC-10` (thu hồi `EXECUTE` của `PUBLIC`/`anon`/`authenticated` trên toàn bộ 9 Trigger Functions trong schema `public`) | ✅ **Đã vá (14/12/2026)** |
| **Vòng 2 — Auth Dashboard** | `SEC-11` (bật *Leaked Password Protection* & MFA Super Admin trong Supabase Dashboard) | ⚙️ Cấu hình trên Dashboard |
