# Multiplayer · ID và kết bạn

Người chơi mở Hộp thư trong Full để tạo phiên Supabase Auth ẩn danh và nhận mã kết bạn. Mã gồm 12 ký tự, dùng để tìm người chơi và gửi lời mời. Hộp thư tự làm mới khi đang mở và có nút Làm mới để kiểm tra ngay. Người nhận có thể chấp nhận hoặc từ chối.

Mã và danh sách bạn bè gắn với phiên Supabase. Tải lại trên cùng địa chỉ web giữ phiên hiện tại. Khi xóa dữ liệu trình duyệt hoặc đổi thiết bị, tài khoản ẩn danh cần được liên kết với một phương thức đăng nhập mới có thể truy cập lại. Tiến độ vườn dùng save cục bộ như trước. Chơi lại từ đầu đặt lại vườn, còn Hộp thư dùng phiên Supabase riêng.

## Chạy cục bộ trên Windows

1. Mở Docker Desktop. Trong thư mục dự án, chạy `npx.cmd --yes supabase@3.4.0 start`. CLI đọc [cấu hình local](../supabase/config.toml) và áp dụng [migration kết bạn](../supabase/migrations/20261130000000_garden_friends.sql).
2. Sao chép [.env.example](../.env.example) thành `.env.local`. Điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` bằng API URL và publishable key từ `npx.cmd --yes supabase@3.4.0 status`.
3. Chạy `pnpm.cmd dev`. Dùng hai hồ sơ trình duyệt riêng để mở Hộp thư, sao chép ID, gửi lời mời và chấp nhận. Tải lại cả hai để kiểm tra ID và danh sách.
4. Chạy `npx.cmd --yes supabase@3.4.0 test db` để kiểm tra quyền truy cập và các trạng thái lời mời trong PostgreSQL.

## Dùng một dự án Supabase Cloud

Chọn dự án Garden Game và áp dụng migration bằng `npx.cmd --yes supabase@3.4.0 db push --remote=<project-ref>`. Bật Anonymous Sign-Ins cho dự án. Dùng URL và publishable key của dự án cho hai biến môi trường ở bước build frontend. Giữ các khóa quản trị và thông tin kết nối database ở máy chủ.

Các bảng nằm trong schema riêng. Frontend gọi các hàm giới hạn theo người đang đăng nhập. Chỉ người nhận mới được chấp nhận hoặc từ chối lời mời, và hai người chơi chỉ có một lời mời đang chờ hoặc một quan hệ bạn bè cho mỗi cặp.
