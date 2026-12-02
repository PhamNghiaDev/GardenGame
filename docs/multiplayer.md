# Multiplayer · ID và kết bạn

Người chơi mở Hộp thư trong Full để tạo phiên Supabase Auth ẩn danh và nhận mã kết bạn. Mã gồm 12 ký tự. Tab **Bạn bè** có ô tìm theo mã, nút gửi lời mời và danh sách bạn bè. Tab **Thông báo** hiển thị lời mời đến và đã gửi, kèm nút chấp nhận hoặc từ chối cho lời mời đến. Hộp thư tự làm mới khi đang mở và có nút Làm mới trong cả hai tab.

Sau khi một người xác nhận **Xóa bạn**, danh sách của cả hai sẽ cập nhật. Người chơi có thể gửi lời mời mới nếu muốn kết bạn lại.

## Tặng cây

Trong **Bạn bè**, bấm **Tặng cây**, chọn cây trưởng thành còn trong chậu và bấm **Gửi cây**. Khi gửi thành công, chậu đó trống và người nhận thấy cây trong **Thông báo → Quà từ bạn bè**. Người nhận có thể thu hoạch vào Túi đồ hoặc chọn chậu trống phù hợp để trồng lại. Cây giữ giai đoạn trưởng thành. Trầu bà lá tim cần chậu treo đã mở, cam lùn cần chậu lớn và xà lách cần ống thủy canh. Người nhận luôn có thể thu hoạch quà vào Túi đồ. Hộp thư bản mới gọi `garden_plant_gifts_v2` để thấy cam và xà lách. Hai loại quà này chờ trong Hộp thư đến khi người nhận mở bản web mới.

Save ghi giao dịch đang chờ trước khi gọi Supabase. Save v19 hỗ trợ giao dịch cam lùn và xà lách. Nếu mất mạng hoặc tải lại giữa chừng, mở Hộp thư và bấm **Thử lại giao dịch**. Supabase xác nhận lại cùng một giao dịch, và game hoàn tất phần lưu vườn một lần. Chậu đang dùng trong giao dịch được giữ chỗ trong lúc chờ.

Supabase kiểm tra quan hệ bạn bè và người nhận, đồng thời ghi nhận mỗi quà một lần. Tuổi và quyền sở hữu cây được kiểm tra từ save cục bộ. Kiểm chứng quyền sở hữu trên máy chủ cần đồng bộ vườn lên server.

Mã và danh sách bạn bè gắn với phiên Supabase. Tải lại trên cùng địa chỉ web giữ phiên hiện tại. Khi xóa dữ liệu trình duyệt hoặc đổi thiết bị, tài khoản ẩn danh cần được liên kết với một phương thức đăng nhập mới có thể truy cập lại. Tiến độ vườn dùng save cục bộ như trước. Chơi lại từ đầu đặt lại vườn, còn Hộp thư dùng phiên Supabase riêng.

## Ghé chơi

Trong Full, mở **Hộp thư → Bạn bè** và chọn **Ghé chơi**. Compact có nút Bạn bè để mở danh sách ngay trong cửa sổ nhỏ. Trong chuyến ghé, nút **Về nhà** quay lại vườn riêng. Mở rộng hoặc Thu gọn giữ vườn đang xem.

Sau khi người chơi đã mở Hộp thư lần đầu, game đồng bộ cảnh ban công đang dùng cùng cây và mốc lớn trong chậu, đèn đang treo, rèm đang lắp và chu kỳ ngày đêm. Mỗi lần ghé chỉ đọc bản xem mới nhất của người bạn, kể cả khi họ đã đóng game. Cây tiếp tục hiển thị theo mốc thời gian. Tiến độ chính, vàng, túi đồ, danh sách cảnh đã mua, quyền sở hữu rèm và tùy chọn âm thanh lưu trong trình duyệt. Bản xem chỉ khả dụng khi quan hệ bạn bè còn hiệu lực.

Bản xem hiện tại có thêm băng ghế thay chậu trái, chậu lớn và cam lùn ở giữa, ống thủy canh và xà lách. Cất băng ghế sẽ hiện lại chậu trái. Sau khi thu hoạch, ống đã mua vẫn xuất hiện dưới dạng ống trống. RPC `visit_friend_garden_v2` trả bố cục này cho bản web mới. Bản web cũ tiếp tục gọi `visit_friend_garden` để nhận các loại cây và vật trang trí mà nó có thể hiển thị.

## Chạy cục bộ trên Windows

1. Mở Docker Desktop. Trong thư mục dự án, chạy `npx.cmd --yes supabase@3.4.0 start`. CLI đọc [cấu hình local](../supabase/config.toml) và áp dụng các [migration](../supabase/migrations/).
2. Sao chép [.env.example](../.env.example) thành `.env.local`. Điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` bằng API URL và publishable key từ `npx.cmd --yes supabase@3.4.0 status`.
3. Chạy `pnpm.cmd dev`. Dùng hai hồ sơ trình duyệt riêng để gửi lời mời từ Bạn bè và chấp nhận trong Thông báo. Thử Hủy và Xác nhận xóa trong Bạn bè. Tải lại cả hai để kiểm tra ID và danh sách.
4. Chạy `npx.cmd --yes supabase@3.4.0 test db` để kiểm tra quyền truy cập và các trạng thái lời mời trong PostgreSQL.

## Dùng một dự án Supabase Cloud

Chọn dự án Garden Game và áp dụng migration bằng `npx.cmd --yes supabase@3.4.0 db push --remote=<project-ref>`. Bật Anonymous Sign-Ins cho dự án. Dùng URL và publishable key của dự án cho hai biến môi trường ở bước build frontend. Giữ các khóa quản trị và thông tin kết nối database ở máy chủ.

Các bảng nằm trong schema riêng. Frontend gọi các hàm giới hạn theo người đang đăng nhập. Người nhận có thể chấp nhận hoặc từ chối lời mời. Mỗi cặp có tối đa một lời mời đang chờ hoặc một quan hệ bạn bè. Một trong hai người bạn có thể xóa quan hệ đã chấp nhận.
