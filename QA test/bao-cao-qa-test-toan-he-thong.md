# BÁO CÁO KIỂM THỬ CHẤT LƯỢNG TOÀN HỆ THỐNG (QA AUDIT BE → FE)

- **Dự án:** Gờ Cafe Profile & CMS (`gocafe-profile`)
- **Môi trường kiểm thử:**
  - Codebase local: `main` (commit `b8c1ac1`)
  - Production live: `https://new.go-cafe.com`
  - Database: Supabase Production (`iuoxkoburrtmjajfrsdb`)
- **Ngày thực hiện:** 14/12/2026
- **Vai trò thực hiện:** Senior QA Engineer (10+ năm kinh nghiệm — Functional, API, DB, SEO, Performance & UX)

---

## 1. TỔNG QUAN KẾT QUẢ KIỂM THỬ (EXECUTIVE SUMMARY)

| Hạng mục kiểm thử | Kết quả | Chi tiết |
|---|---|---|
| **TypeScript (`tsc --noEmit`)** | **PASS (100%)** | 0 lỗi biên dịch toàn dự án |
| **Unit & DB Integration Tests (`vitest`)** | **PASS (100%)** | 40/40 test files — **333/333 test cases passed** |
| **Static Lint (`eslint .`)** | **PASS (100%)** | 0 errors, 0 warnings |
| **Live HTTP Routes (10 Landing + 7 System)** | **PASS (17/17)** | 10/10 trang trả `200 OK`, `/admin` → `307 /login`, `/e2e-fixtures/*` & slug ảo → `404` |
| **API Functional & Edge Cases (`/api/leads`, `/api/directions`)** | **PASS (10/10)** | Chặn tọa độ ngoài VN, >150km, NaN, JSON lỗi, SĐT sai, Honeypot hoạt động đúng |
| **Kiểm tra 53 URL hình ảnh trên 10 trang** | **PASS (53/53)** | 0 ảnh vỡ (`404`/`500`), toàn bộ tải hợp lệ |
| **Dữ liệu Chi nhánh (`branches`)** | **PASS (37/37)** | 37/37 đủ tọa độ GPS, SĐT, giờ mở cửa, quận, không trùng tên |
| **Security Headers trên Production** | **PASS** | `Strict-Transport-Security` bật, `X-Frame-Options: DENY` bật |
| **SEO / Sitemap / Social Sharing / Serverless Reliability** | **PHÁT HIỆN LỖI** | **1 lỗi P0**, **3 lỗi P1**, **4 lỗi P2**, **2 đề xuất P3** |

> **Đánh giá chung:** Nền tảng lõi (TypeScript, 333 unit/DB tests, bảo mật API, tốc độ phản hồi 270–540ms warm, cấu hình động 10/10 trang) đang ở mức **rất tốt**. Tuy nhiên, kiểm thử trực tiếp trên production đã phát hiện **1 lỗi P0 nghiêm trọng về SEO (`sitemap.xml` & `robots.txt` xuất `http://localhost:3000`)** và **3 lỗi P1** cần vá sớm trước khi chạy chiến dịch SEO/quảng cáo chính thức.

---

## 2. CHI TIẾT BẰNG CHỨNG KIỂM THỬ THỰC TẾ

### 2.1. Kiểm thử Live HTTP trên `https://new.go-cafe.com`

| Route | HTTP | Thời gian | Content-Type | Meta Desc | OG Image | Canonical | Security Headers |
|---|---:|---:|---|---|---|---|---|
| `/` | `200` | 1647 ms (cold) | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/trang-chu` | `200` | 1214 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/ve-chung-toi` | `200` | 757 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/danh-sach-chi-nhanh` | `200` | 272 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/menu` | `200` | 524 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/xuong-rang-ca-phe` | `200` | 303 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/qa` | `200` | 319 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/tuyen-dung` | `200` | 540 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/cong-bo-san-pham` | `200` | 512 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/nhuong-quyen` | `200` | 517 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/tai-cua-hang` | `200` | 502 ms | `text/html` | Có | **Thiếu** | **Thiếu** | HSTS + DENY |
| `/sitemap.xml` | `200` | 366 ms | `application/xml` | — | — | — | **Sai domain (`localhost:3000`)** |
| `/robots.txt` | `200` | 504 ms | `text/plain` | — | — | — | **Sai domain (`localhost:3000`)** |
| `/api/health` | `200` | 927 ms | `application/json` | — | — | — | HSTS + DENY |
| `/admin` (chưa login) | `307` | 127 ms | Redirect → `/login?redirectTo=%2Fadmin` | — | — | — | PASS |
| `/e2e-fixtures/default` | `404` | 344 ms | `text/html` | — | — | — | PASS (đã khóa trên prod) |
| `/khong-ton-tai-qa-test-404` | `404` | 398 ms | `text/html` | — | — | — | PASS |

### 2.2. Kiểm thử API (`/api/directions` & `/api/leads`)

| Test Case | Endpoint | Input | Mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|---|
| Tìm đường hợp lệ nội thành HCM | `GET /api/directions` | `10.7769,106.7009 → 10.7626,106.6601` | `200` | `200` | **PASS** |
| Tọa độ ngoài lãnh thổ VN (Mỹ) | `GET /api/directions` | `37.77,-122.41 → 10.76,106.66` | `400` | `400` | **PASS** |
| Khoảng cách > 150km (HCM → HN) | `GET /api/directions` | `10.7769,106.7009 → 21.0285,105.8542` | `400` | `400` | **PASS** |
| Thiếu tham số tọa độ | `GET /api/directions` | `fromLat=10.77` | `400` | `400` | **PASS** |
| Injection giá trị `NaN` | `GET /api/directions` | `fromLat=abc` | `400` | `400` | **PASS** |
| Body rỗng | `POST /api/leads` | `{}` | `400` | `400` | **PASS** |
| JSON hỏng cú pháp | `POST /api/leads` | `{bad json` | `400` | `400` | **PASS** |
| SĐT sai định dạng | `POST /api/leads` | `phone: "abc"` | `400` | `400` | **PASS** |
| Honeypot bị bot điền | `POST /api/leads` | `website: "http://spam.test"` | `200` (không lưu DB) | `200` | **PASS** |
| `pageSlug` không tồn tại | `POST /api/leads` | `pageSlug: "non-existent-slug-qa"` | `404` | `404` | **PASS** |

---

## 3. DANH SÁCH LỖI PHÁT HIỆN & ĐỀ XUẤT VÁ LỖI (BE → FE)

### [P0 — NGHIÊM TRỌNG] `QA-01`: `sitemap.xml` và `robots.txt` trên Production đang xuất domain `http://localhost:3000`

- **Phạm vi:** Backend / Deployment Environment (`src/lib/env.client.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/layout.tsx`)
- **Bằng chứng thực tế từ `https://new.go-cafe.com`:**
  - `GET https://new.go-cafe.com/sitemap.xml` trả về:
    ```xml
    <loc>http://localhost:3000/cong-bo-san-pham</loc>
    <loc>http://localhost:3000/danh-sach-chi-nhanh</loc>
    ```
  - `GET https://new.go-cafe.com/robots.txt` trả về:
    ```text
    Sitemap: http://localhost:3000/sitemap.xml
    ```
- **Nguyên nhân gốc:**
  1. Biến môi trường `NEXT_PUBLIC_SITE_URL` chưa được cấu hình sang `https://new.go-cafe.com` trên Vercel (nên `env.client.ts` fallback về `"http://localhost:3000"`).
  2. `src/app/layout.tsx` chưa khai báo `metadataBase`, khiến Next.js cũng tự fallback OpenGraph URL về `http://localhost:3000`.
- **Tác động:** Googlebot từ chối toàn bộ sitemap, không index đúng domain chính, chia sẻ link lên Facebook/Zalo bị sai URL gốc.
- **Đề xuất vá lỗi:**
  1. **Trên Vercel Dashboard → Settings → Environment Variables:** đặt `NEXT_PUBLIC_SITE_URL=https://new.go-cafe.com` (hoặc `https://go-cafe.com` khi chuyển domain chính thức) và redeploy.
  2. **Trong code (`src/app/layout.tsx`):** thêm `metadataBase: new URL(clientEnv.NEXT_PUBLIC_SITE_URL)`.
  3. **Trong `src/app/sitemap.ts` & `src/app/robots.ts`:** bổ sung fallback động theo `VERCEL_PROJECT_PRODUCTION_URL` nếu `NEXT_PUBLIC_SITE_URL` bị quên cấu hình, đồng thời đưa URL gốc `/` (priority `1.0`) vào `sitemap.xml` thay cho `/trang-chu` trùng lặp.

---

### [P1 — CAO] `QA-02`: Thông báo Telegram & Webhook trong `POST /api/leads` có thể bị ngắt giữa chừng trên Vercel Serverless

- **Phạm vi:** Backend (`src/app/api/leads/route.ts`, dòng 309)
- **Hiện trạng code:**
  ```ts
  void notifyTenantLeadChannels({ ... }, leadNotifications);
  return NextResponse.json({ success: true });
  ```
- **Nguyên nhân gốc:** Trên Vercel Serverless Functions, ngay khi `POST` trả `NextResponse.json(...)`, container có thể bị đóng băng/thu hồi tức thì trước khi các lệnh `fetch()` bất đồng bộ tới Telegram API hoặc Webhook hoàn tất.
- **Tác động:** Khách hàng vẫn thấy "Gửi thành công", lead có trong DB, nhưng **Telegram Bot & Webhook bị rớt thông báo ngẫu nhiên**, làm nhân sự bỏ sót đơn đặt bàn / hồ sơ ứng tuyển / khách nhượng quyền.
- **Đề xuất vá lỗi:** Dùng hàm `after()` có sẵn của `next/server` (Next.js 15/16) để giữ serverless function sống cho đến khi gửi xong thông báo mà vẫn trả response ngay lập tức cho khách:
  ```ts
  import { after, NextRequest, NextResponse } from "next/server";
  // ...
  after(async () => {
    await notifyTenantLeadChannels({ ... }, leadNotifications);
  });
  return NextResponse.json({ success: true });
  ```

---

### [P1 — CAO] `QA-03`: `GET /r/[id]` có nguy cơ ném `500 Internal Server Error` nếu `targetUrl` là đường dẫn tương đối hoặc `tel:`

- **Phạm vi:** Backend (`src/app/r/[id]/route.ts`, dòng 47)
- **Hiện trạng code:**
  ```ts
  return NextResponse.redirect(result.targetUrl, { status: 307, headers: NO_CACHE_HEADERS });
  ```
- **Nguyên nhân gốc:** `NextResponse.redirect()` của Next.js bắt buộc tham số đầu vào phải là **URL tuyệt đối hợp lệ (`http://` hoặc `https://`)**. Nếu admin cấu hình một link trỏ nội bộ (`/menu`, `/tuyen-dung`) hoặc `tel:19009246`, gọi `NextResponse.redirect("/menu")` sẽ ném `TypeError: Invalid URL` → trả `500`.
- **Đề xuất vá lỗi:** Chuẩn hóa URL đích trước khi redirect:
  - Nếu `targetUrl.startsWith("/")` → dùng `new URL(result.targetUrl, req.nextUrl.origin)`.
  - Nếu `targetUrl` không thuộc `http:` / `https:` (ví dụ `tel:` / `mailto:`) → trả `new NextResponse(null, { status: 307, headers: { ...NO_CACHE_HEADERS, Location: result.targetUrl } })` an toàn hơn và bọc `try/catch` trả `400` thay vì `500`.

---

### [P1 — CAO] `QA-04`: 10/10 trang Landing Page thiếu `og:image` và thiếu `<link rel="canonical">`

- **Phạm vi:** Backend SEO Metadata + DB Content (`src/app/page.tsx`, `src/app/[slug]/page.tsx`, `page_revisions`)
- **Bằng chứng thực tế:**
  - Cả `/` và `/trang-chu` đều trả `200 OK` cùng nội dung nhưng **không có thẻ `<link rel="canonical">`**, dẫn đến rủi ro Google đánh trùng lặp nội dung (Duplicate Content).
  - Toàn bộ **10/10 trang** hiện có `ogImg=false` → khi dán link lên Zalo, Facebook, Messenger sẽ chỉ hiện hộp trắng không có hình ảnh đại diện.
- **Đề xuất vá lỗi:**
  1. **Trong `src/app/page.tsx`:** thêm `alternates: { canonical: "/" }`.
  2. **Trong `src/app/[slug]/page.tsx`:** thêm `alternates: { canonical: isHomeSlug ? "/" : "/${page.slug}" }`, và nếu `ogImageUrl` trống thì tự động fallback sang ảnh banner đầu tiên của trang hoặc ảnh OG mặc định của thương hiệu Gờ Cafe.
  3. Điền `ogImageUrl` & `metaDescription` chuẩn SEO cho cả 10 trang trong Admin SEO Editor (hoặc seed 1 lần vào DB).

---

### [P2 — TRUNG BÌNH] `QA-05`: `resolveDefaultHomeSlug()` trong `src/app/page.tsx` không lọc theo workspace đang hoạt động và chạy lặp 2 lần/request

- **Phạm vi:** Backend (`src/app/page.tsx`, dòng 12–45)
- **Chi tiết:**
  1. Truy vấn `.from("site_shells").select("header_config")` không join/lọc `workspaces.archived_at IS NULL`. Nếu về sau có workspace phụ bị lưu trữ nhưng vẫn còn `is_default = true`, nó có thể bị đọc nhầm.
  2. `resolveHomeSlugForCurrentRequest()` được gọi cả trong `generateMetadata()` lẫn `HomePage()`, gây lặp truy vấn DB trên mỗi lần truy cập `/` (góp phần làm cold request `/` mất `1647ms`).
- **Đề xuất vá lỗi:**
  - Lọc `.select("header_config, workspaces!inner(archived_at)").is("workspaces.archived_at", null)`.
  - Bọc `resolveHomeSlugForCurrentRequest` bằng `cache()` của `react` để deduplicate hoàn toàn trong cùng 1 request lifecycle.

---

### [P2 — TRUNG BÌNH] `QA-06`: `sitemap.xml` đang lẫn cả trang Bio cũ/test (`/cafe-sang-chua`, `/go-gang`, `/gocafe-official`) cùng mức ưu tiên với trang chính

- **Phạm vi:** Backend (`src/app/sitemap.ts`, `src/features/public/sitemap-data.ts`)
- **Chi tiết:** `sitemap.xml` đang trả toàn bộ trang có `status = 'published'` với cùng `priority: 0.8` và không gom `/` làm trang chủ ưu tiên `1.0`.
- **Đề xuất vá lỗi:**
  - Chuyển slug trang chủ (`trang-chu`) thành URL gốc `/` với `priority: 1.0`.
  - Gán `priority: 0.9` cho các trang `page_kind = 'landing'` chính và `0.5` (hoặc ẩn nếu là trang thử nghiệm) cho các trang bio cũ.

---

### [P2 — TRUNG BÌNH] `QA-07`: Dữ liệu Tiện ích chi nhánh (`has_ac`, `has_car_parking`, `note`) mới phủ 3/37 quán

- **Phạm vi:** Dữ liệu vận hành (`branches` table — `/danh-sach-chi-nhanh`)
- **Chi tiết:** Qua kiểm tra DB thực tế, 37/37 chi nhánh đã đủ tọa độ, SĐT, giờ mở cửa, nhưng mới có **3/37 quán** có nhãn tiện ích (*Có máy lạnh / Đậu xe hơi / Ghi chú*). 34 quán còn lại chưa hiển thị badge tiện ích.
- **Đề xuất vá lỗi:** Bổ sung dữ liệu tiện ích cho 34 chi nhánh còn lại trong **Admin → Hệ thống chi nhánh (`/admin/branches`)** để trải nghiệm khách hàng đồng đều.

---

### [P2 — TRUNG BÌNH] `QA-08`: Thiếu khả năng đóng Popup bằng phím `Escape` & khóa cuộn nền trên `/tuyen-dung`

- **Phạm vi:** Frontend UX / Accessibility (`src/features/renderer/blocks/recruitment-board.tsx`)
- **Chi tiết:** 2 modal (Chi tiết công việc và Form Ứng tuyển) hiện chỉ đóng được khi bấm nút `X` hoặc click vùng đen bên ngoài; chưa lắng nghe phím `Escape` và chưa khóa `document.body.style.overflow = "hidden"` khi mở modal trên mobile/desktop (có thể cuộn nhầm trang phía sau).
- **Đề xuất vá lỗi:** Thêm `useEffect` lắng nghe `keydown` (`Escape`) để đóng modal đang mở và khóa scroll body khi `Boolean(selectedJob || applyingJob)`.

---

### [P3 — NHỎ / TỐI ƯU] `QA-09`: Cảnh báo React `act(...)` trong 3 test của `theme-editor-render.test.tsx`

- **Phạm vi:** Test Suite (`tests/unit/theme-editor-render.test.tsx`)
- **Chi tiết:** Tuy cả 333/333 test đều PASS, stderr xuất hiện 3 cảnh báo `An update to ThemeEditor inside a test was not wrapped in act(...)`.
- **Đề xuất vá lỗi:** Bọc các thao tác trigger state async bằng `await waitFor(...)` hoặc `act(...)` để log test hoàn toàn sạch sẽ.

---

### [P3 — NHỎ / TỐI ƯU] `QA-10`: `src/features/pages/components/editor/block-item-editor.tsx` & `landing-block-editors.tsx` có kích thước lớn (~1.850 – 2.100 dòng)

- **Phạm vi:** Frontend Maintainability
- **Chi tiết:** Các file editor tổng hợp đang khá dài (`block-item-editor.tsx` ~82KB, `landing-block-editors.tsx` ~80KB), dễ gây chậm IDE và khó bảo trì lâu dài.
- **Đề xuất vá lỗi:** Tách dần `HeroSectionEditor`, `ProductGridEditor`, và `StoreLocatorEditor` ra các file riêng tương tự như đã làm rất gọn cho `recruitment-board-editor.tsx`, `franchise-editorial-editor.tsx`, `in-store-experience-editor.tsx`.

---

## 4. KẾ HOẠCH & TRẠNG THÁI VÁ LỖI (REMEDIATION TRACKER)

| Mã lỗi | Mức độ | Trạng thái | Chi tiết bản vá đã áp dụng |
|---|---|---|---|
| `QA-01` | **P0** | **ĐÃ VÁ (Code)** | Tạo `src/lib/site-origin.ts` tự động lấy `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` khi `NEXT_PUBLIC_SITE_URL` chưa đặt hoặc trỏ localhost; thêm `metadataBase` vào `src/app/layout.tsx`; cập nhật `sitemap.ts` & `robots.ts` |
| `QA-02` | **P1** | **ĐÃ VÁ** | Bọc `notifyTenantLeadChannels` trong `after()` của `next/server` tại `src/app/api/leads/route.ts` để đảm bảo Telegram/Webhook chạy trọn vẹn trên Vercel Serverless |
| `QA-03` | **P1** | **ĐÃ VÁ** | Chuẩn hóa đích chuyển hướng trong `src/app/r/[id]/route.ts` (hỗ trợ an toàn `http/https`, đường dẫn nội bộ `/...`, `tel:/mailto:` và trả `400` thay vì `500` nếu sai) |
| `QA-04` | **P1** | **ĐÃ VÁ** | Thêm `alternates.canonical` cho `src/app/page.tsx` & `src/app/[slug]/page.tsx`, tạo `src/features/public/og-fallback.ts` tự động lấy ảnh banner đầu tiên / logo làm `og:image` cho 10/10 trang |
| `QA-05` | **P2** | **ĐÃ VÁ** | Lọc `workspaces.archived_at IS NULL` và bọc `resolveHomeSlugForCurrentRequest` bằng `React.cache()` trong `src/app/page.tsx` |
| `QA-06` | **P2** | **ĐÃ VÁ** | Chuẩn hóa `src/app/sitemap.ts` đưa `trang-chu` về `/` (`priority: 1.0`), phân cấp `landing` (`0.9`) vs `bio` (`0.6`) |
| `QA-08` | **P2** | **ĐÃ VÁ** | Bổ sung phím `Escape` để đóng modal & khóa cuộn nền (`body.overflow = "hidden"`) trên `/tuyen-dung` (`recruitment-board.tsx`) |
| `QA-09` | **P3** | **ĐÃ VÁ** | Sửa toàn bộ warning `act(...)` trong `tests/unit/theme-editor-render.test.tsx` |
| `QA-07` | **P2 (Data)** | Vận hành | Admin điền tiện ích máy lạnh / đậu xe hơi cho 34 chi nhánh còn lại tại `/admin/branches` |
| `QA-10` | **P3 (Refactor)** | Tùy chọn | Tách nhỏ file editor lớn khi mở rộng thêm tính năng |

---

*Báo cáo được xuất và cập nhật trạng thái vá lỗi ngày 14/12/2026.*
