# Balcony Garden

Khi bắt đầu phiên mới, đọc phần bàn giao mới nhất trong [docs/PROGRESS.md](docs/PROGRESS.md) và kiểm tra `git status -sb` trước khi sửa. Tên hiển thị của game là Pocket Planter.

## Duyệt giao diện

Luôn hiển thị ảnh hoặc GIF preview trực tiếp trong khung chat để Cường xem và duyệt. Có thể gửi thêm đường dẫn mở riêng.

Trước mỗi thay đổi hình ảnh hoặc giao diện, chụp màn hình hiện trạng và gửi người dùng ảnh preview đề xuất. Dựng preview riêng, giữ nguyên game cho đến khi người dùng duyệt. Chỉ áp dụng phần đã được duyệt.

## Kiểu chữ

Dùng Quicksand từ `src/art/assets/Quicksand.ttf` cho toàn bộ chữ giao diện, kể cả UI mới. Kế thừa font chung trong `src/styles.css`. Giữ nguyên logo và chữ vẽ trong asset.

- 700 cho tiêu đề, nút, tên người chơi, số vàng, giá và số lượng.
- 600 cho tên vật phẩm, cây, bạn bè và nhãn tùy chỉnh.
- 500 cho thời gian, thông tin phụ và giá trị nhập.
- 400 cho nội dung thư và mô tả.

## Hạt giống trong Túi đồ

- Với mọi loài cây mới, dùng túi `shop/seed_pack` như Shop và đặt `FlowerIcon` tương ứng trên mặt túi. Không thêm icon hạt ở góc. Hoa đã thu hoạch chỉ hiện hình hoa. Giữ số lượng ở góc phải dưới.
- Dùng bố cục chung `.item-tile[data-seed]` trong `src/dashboard.css`. Túi chiếm khoảng 70% ô. Căn hoa theo tâm mặt kem, không tính hông túi. Kiểm tra từng loài ở kích thước thực, chỉnh riêng kích thước, vị trí và góc nghiêng nếu cần để cánh hoa nằm gọn trong viền. Góc 17° dành riêng cho Cúc Rosie.

## Git

- Chỉ tạo commit khi người dùng yêu cầu rõ ràng. Không tự động commit sau mỗi lần sửa hoặc tự push.
- Khi được yêu cầu commit, kiểm tra `git status`, diff và các file mới. Chỉ stage phần thuộc yêu cầu và giữ nguyên các thay đổi ngoài phạm vi.
- Trước khi commit, đọc lại `git diff --cached` và chạy `git diff --cached --check`. Tự đánh giá thay đổi thực tế để viết tiêu đề tiếng Anh ngắn gọn theo lịch sử repo, dạng `type(scope): summary`. Nếu có nhiều thay đổi liên quan, tóm tắt thêm trong phần thân.
- Sau khi commit, kiểm tra lại phạm vi bằng `git show --stat -1` và `git status`, rồi báo mã commit, tiêu đề và phần việc còn lại nếu có.

Đọc [CLAUDE.md](CLAUDE.md) trước khi chỉnh dự án. Đây là nguồn quy ước và các luật thiết kế bắt buộc cho mọi coding agent. Tra [GDD](docs/GDD.md) và [roadmap](docs/ROADMAP.md) khi làm một milestone.
