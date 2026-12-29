# Hướng dẫn Phân loại Thư mục `scripts/`

Thư mục này được tách gọn thành 2 tầng để tránh nhầm lẫn khi vận hành production:

## 1. Script Vận hành chuẩn (Nằm trực tiếp tại `scripts/`)

- `create-local-admin.mjs` (`pnpm db:seed-admin`): Tạo tài khoản admin cho môi trường Supabase local.
- `switch-db.mjs` (`pnpm db:use-local`, `pnpm db:use-cloud`, `pnpm db:status`): Chuyển đổi `.env.local` giữa DB local và cloud.
- `seed-go-cafe-demo.mjs` (`pnpm db:seed-gocafe`): Nạp dữ liệu demo cho Gờ Café.
- `backup-production.mjs`: Sao lưu dữ liệu các bảng ra thư mục `backups/` (đã nằm trong `.gitignore`).
- `inspect-db-schema.mjs` & `list-pages.mjs`: Công cụ kiểm tra nhanh schema và danh sách trang (chỉ đọc).

## 2. Script Hủy diệt (Yêu cầu xác nhận kép)

- `wipe-production-content.mjs` & `verify-wipe.mjs`: Lưu trữ/xóa toàn bộ nội dung ứng dụng (trừ `admin_users`). **Bắt buộc** truyền đồng thời `ALLOW_PRODUCTION_WIPE=YES` và cờ `--confirm-wipe`.

## 3. Thư mục `scripts/archive/` (Legacy / Ad-hoc)

- Toàn bộ 29 script cào dữ liệu, phân tích CSS và di chuyển dữ liệu một lần trước đây (`analyze-*`, `fetch-*`, `scrape-*`, `sync-*`, `inspect-*`, `get-*`, `find-*`, `populate-*`, `download-*`, `parse-*`, `test-*`, `upload-*`) đã được chuyển vào `scripts/archive/`.
- **Không sử dụng trong luồng vận hành thường xuyên**; chỉ giữ lại để tham khảo lịch sử.
