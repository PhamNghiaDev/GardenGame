# Multiplayer · ID và kết bạn

Người chơi mở Hộp thư trong Full để tạo phiên Supabase Auth ẩn danh và nhận mã kết bạn. Mã gồm 12 ký tự. Tab **Bạn bè** có ô tìm theo mã, nút gửi lời mời và danh sách bạn bè. Tab **Thông báo** hiển thị lời mời đến và đã gửi, kèm nút chấp nhận hoặc từ chối cho lời mời đến. Hộp thư tự làm mới khi đang mở và có nút Làm mới trong cả hai tab.

Sau khi một người xác nhận **Xóa bạn**, danh sách của cả hai sẽ cập nhật. Người chơi có thể gửi lời mời mới nếu muốn kết bạn lại.

## Tặng cây

Trong **Bạn bè**, bấm **Tặng cây**, chọn cây trưởng thành còn trong chậu và bấm **Gửi cây**. Khi gửi thành công, chậu đó trống và người nhận thấy cây trong **Thông báo → Quà từ bạn bè**. Người nhận có thể thu hoạch vào Túi đồ hoặc chọn chậu trống phù hợp để trồng lại. Cây giữ giai đoạn trưởng thành. Trầu bà lá tim cần chậu treo đã mở.

Save v9 ghi giao dịch đang chờ trước khi gọi Supabase. Nếu mất mạng hoặc tải lại giữa chừng, mở Hộp thư và bấm **Thử lại giao dịch**. Supabase xác nhận lại cùng một giao dịch, và game hoàn tất phần lưu vườn một lần. Chậu đang dùng trong giao dịch được giữ chỗ trong lúc chờ.

Supabase kiểm tra quan hệ bạn bè và người nhận, đồng thời ghi nhận mỗi quà một lần. Tuổi và quyền sở hữu cây được kiểm tra từ save cục bộ. Kiểm chứng quyền sở hữu trên máy chủ cần đồng bộ vườn lên server.

Mã và danh sách bạn bè gắn với phiên Supabase. Tải lại trên cùng địa chỉ web giữ phiên hiện tại. Khi xóa dữ liệu trình duyệt hoặc đổi thiết bị, tài khoản ẩn danh cần được liên kết với một phương thức đăng nhập mới có thể truy cập lại. Tiến độ vườn dùng save cục bộ như trước. Chơi lại từ đầu đặt lại vườn, còn Hộp thư dùng phiên Supabase riêng.

## Chạy cục bộ trên Windows

1. Mở Docker Desktop. Trong thư mục dự án, chạy `npx.cmd --yes supabase@3.4.0 start`. CLI đọc [cấu hình local](../supabase/config.toml) và áp dụng các [migration](../supabase/migrations/).
2. Sao chép [.env.example](../.env.example) thành `.env.local`. Điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` bằng API URL và publishable key từ `npx.cmd --yes supabase@3.4.0 status`.
3. Chạy `pnpm.cmd dev`. Dùng hai hồ sơ trình duyệt riêng để gửi lời mời từ Bạn bè và chấp nhận trong Thông báo. Thử Hủy và Xác nhận xóa trong Bạn bè. Tải lại cả hai để kiểm tra ID và danh sách.
4. Chạy `npx.cmd --yes supabase@3.4.0 test db` để kiểm tra quyền truy cập và các trạng thái lời mời trong PostgreSQL.

## Dùng một dự án Supabase Cloud

Chọn dự án Garden Game và áp dụng migration bằng `npx.cmd --yes supabase@3.4.0 db push --remote=<project-ref>`. Bật Anonymous Sign-Ins cho dự án. Dùng URL và publishable key của dự án cho hai biến môi trường ở bước build frontend. Giữ các khóa quản trị và thông tin kết nối database ở máy chủ.

Các bảng nằm trong schema riêng. Frontend gọi các hàm giới hạn theo người đang đăng nhập. Người nhận có thể chấp nhận hoặc từ chối lời mời. Mỗi cặp có tối đa một lời mời đang chờ hoặc một quan hệ bạn bè. Một trong hai người bạn có thể xóa quan hệ đã chấp nhận.
