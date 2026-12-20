# Balcony Garden

## Git

- Chỉ tạo commit khi người dùng yêu cầu rõ ràng. Không tự động commit sau mỗi lần sửa hoặc tự push.
- Khi được yêu cầu commit, kiểm tra `git status`, diff và các file mới. Chỉ stage phần thuộc yêu cầu và giữ nguyên các thay đổi ngoài phạm vi.
- Trước khi commit, đọc lại `git diff --cached` và chạy `git diff --cached --check`. Tự đánh giá thay đổi thực tế để viết tiêu đề tiếng Anh ngắn gọn theo lịch sử repo, dạng `type(scope): summary`. Nếu có nhiều thay đổi liên quan, tóm tắt thêm trong phần thân.
- Sau khi commit, kiểm tra lại phạm vi bằng `git show --stat -1` và `git status`, rồi báo mã commit, tiêu đề và phần việc còn lại nếu có.

Đọc [CLAUDE.md](CLAUDE.md) trước khi chỉnh dự án. Đây là nguồn quy ước và các luật thiết kế bắt buộc cho mọi coding agent. Tra [GDD](docs/GDD.md) và [roadmap](docs/ROADMAP.md) khi làm một milestone.
