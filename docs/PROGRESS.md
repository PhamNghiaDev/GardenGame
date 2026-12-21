# Tiến độ · Balcony Garden

## Đang làm

### Pocket Planter

- Intro dùng logo gốc và nút PLAY, OPTION. Giao diện dùng Quicksand theo quy chuẩn trong `AGENTS.md`.
- Shop giới hạn giỏ hàng theo số vàng hiện có. Túi đồ dùng hình túi hạt của Shop với hoa căn giữa mặt túi.
- Mail chỉ nhận thông báo bạn bè, quà, sự kiện, tin nhà phát triển và thưởng đăng nhập. Hiện chỉ có nguồn kết bạn cục bộ. Hoạt động mua, bán và thu hoạch cũ được giữ riêng.
- Build và 46 bài test đã qua. Cần kiểm tra trực quan Full và Compact.

### Bàn giao trước đó

- Đang chỉnh Shop trên nền commit `09dfcb7` (giao diện màn hình rộng, di chuyển chậu, hoa hồng và ánh sáng ngày đêm). Các thay đổi Shop còn ở máy local, chưa commit khi bàn giao.
- Theo yêu cầu của người dùng, dùng asset trong `../ASSET/UI/UI asset/` và để trống phần thiếu asset hoặc dữ liệu. Bản hiện tại ưu tiên vị trí nút theo `layout.json`. Người dùng có nhắc đến hướng dẫn Markdown đính kèm chat cũ. Khi bàn giao chưa đọc được tệp đính kèm và chưa thấy tệp Markdown trong thư mục asset này.
- Phiên trước ghi nhận 12 asset, ba tab Hạt giống, Chậu và Trang trí, giỏ hàng có chỉnh số lượng, tổng tiền và xác nhận mua. Giữ chức năng bán hoa.
- Phiên trước báo build thành công và 44/44 test đạt. Còn kiểm tra trực quan Shop ở Full và kiểm tra Compact. Chạy `pnpm.cmd dev` trong `GardenGame` và mở địa chỉ Local do Vite in ra.

### Kế hoạch trước đó

- Sẵn sàng lên kế hoạch M6 theo [roadmap](ROADMAP.md). Cần chốt tên, thông số và asset của bốn loài đang khóa trước khi đưa chúng vào vòng chơi.

## Xong

- M1–M5 cho Cúc Rosie. Scene dùng asset gốc, có mua hạt, gieo, tưới, thu hoạch, Túi đồ và bán hoa.
- Phase 1 Tier 3 · Xẻng hoàn lại một hạt khi xác nhận nhổ cây non. Túi đồ hiển thị hậu tố `(hạt)` cho hạt giống.
- Save v2 và nhập save prototype cùng địa chỉ web. Full và Compact dùng chung scene, đổi bằng phím `C` hoặc mở `/?compact`.
- Sắp lại hướng dẫn Claude Code, hook Node, rule theo đường dẫn, skills, hai reviewer chỉ đọc và cấu hình Playwright MCP.

- Đã chạy trực tiếp ba hook bằng Node, kiểm tra Full/Compact và chụp ảnh qua Playwright MCP. `pnpm check` đã qua 15 test.

## Việc dở

- M6 · Mở khóa vĩnh viễn bốn loài và hiển thị đủ các giai đoạn của mỗi loài.
- M7 · Mở cửa sổ nổi Document PiP.
- M8 · Nhạc và hiệu ứng âm thanh.
- M9 · Mua và đặt vật trang trí.

## Quyết định mới

- Dùng `CLAUDE.md` cho luật cốt lõi và `.claude/rules/` cho quy tắc theo thư mục. Giữ thông tin bàn giao trong file này.
- Hook `PreCompact` nhắc lưu tiến độ trong chỉ dẫn nén. Cập nhật file trước khi chủ động dùng `/compact` và khi kết thúc milestone.
- Playwright MCP chạy Edge headless với phiên trình duyệt riêng. Ảnh kiểm tra tự động đi vào `.playwright-mcp/`.
