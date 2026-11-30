---
paths:
  - 'src/ui/**/*'
---

# Giao diện

- Đọc dữ liệu từ store và gọi action. Dùng hàm thuần sẵn có để suy ra nội dung hiển thị, giữ luật tăng trưởng, kinh tế và khóa cây trong `src/game`.
- Dùng scene chung cho Full và Compact. Compact ẩn HUD, Coin, Túi đồ, Shop, Exit và lớp tương tác với chậu. Mở rộng chuyển về Full, Bạn bè mở danh sách ghé thăm, Về nhà quay lại vườn mình.
- Dùng token pastel, bo góc mềm và chuyển động nhẹ theo [phong cách hình ảnh](../../docs/art-style.md).
- Gọi adapter platform cho cửa sổ nổi. Kiểm tra cả Full và Compact sau thay đổi UI.
