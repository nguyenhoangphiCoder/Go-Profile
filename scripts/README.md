# Hướng dẫn Phân loại Thư mục `scripts/`

Thư mục này chứa các script tiện ích Node.js. Để tránh nhầm lẫn khi vận hành production, các script được phân làm 3 nhóm:

## 1. Script Vận hành chuẩn (Được gắn trong `package.json`)
- `create-local-admin.mjs` (`db:seed-admin`): Tạo tài khoản admin cho môi trường Supabase local.
- `switch-db.mjs` (`db:use-local`, `db:use-cloud`, `db:status`): Chuyển đổi `.env.local` giữa DB local và cloud.
- `seed-go-cafe-demo.mjs` (`db:seed-gocafe`): Nạp dữ liệu demo cho Gờ Café.
- `backup-production.mjs`: Sao lưu dữ liệu các bảng ra thư mục `backups/` (đã nằm trong `.gitignore`).

## 2. Script Hủy diệt (Yêu cầu xác nhận kép)
- `wipe-production-content.mjs`: Lưu trữ/xóa toàn bộ nội dung ứng dụng (trừ `admin_users`). **Bắt buộc** truyền đồng thời `ALLOW_PRODUCTION_WIPE=YES` và cờ `--confirm-wipe`.

## 3. Script Kiểm tra / Di chuyển dữ liệu một lần (Legacy / Ad-hoc)
- Các script còn lại (`analyze-*`, `fetch-*`, `scrape-*`, `sync-*`, `inspect-*`, `get-*`, `find-*`, `populate-*`) là công cụ hỗ trợ di chuyển dữ liệu lịch sử; **không sử dụng trong luồng vận hành thường xuyên** và chỉ chạy khi đã kiểm tra kỹ môi trường `.env.local`.
