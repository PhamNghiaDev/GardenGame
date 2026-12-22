# Tiến độ · Balcony Garden

## Đang làm

### Bàn giao mới nhất · Công cụ và đặt chậu

- Mở game chính tại http://localhost:5173/ để chơi. Trang pot-placement-preview.html chỉ mô phỏng kéo thả, các nút khác là ảnh tĩnh.
- Chậu giá 30 vàng. Kéo từ Túi đồ lên lan can hoặc sàn. Save v4 lưu vị trí và cây trong từng chậu. Đã thử cả hai vùng, thả trùng, tải lại, đổi tab, gieo hạt và mở Shop trên bản lưu riêng.
- Chuột phải bỏ công cụ. Xẻng chạm đất rồi mới lấy cây, cây non trả hạt, cây trưởng thành hiện icon hoa. Kéo mới có hình khi cầm.
- Đã chốt bình theo con trỏ. Giữ chuột trái để xoay tại chỗ và phun liên tục, rê qua nhiều chậu thì mỗi chậu nhận một lượt trong lần giữ đó. Thả để ngừng phun, các giọt đang bay rơi hết và bình trở lại góc ban đầu. Không lật bình sát mép phải. Cho phép hiệu ứng phủ panel, không chặn thao tác UI.
- Ba tia xanh ngọc sáng có highlight trắng, xòe rộng theo đường cong từ ba lỗ vòi. Giữ điểm xoay cố định, không cho bình nhảy khi nhấn. Bản hiện tại dùng vùng chậu để quyết định hiệu ứng bắn nước, chưa kiểm tra va chạm theo từng pixel lá trong game.
- Đã qua lint, TypeScript, 56 test và build.
- Chạy từ `GardenGame` bằng `pnpm.cmd dev`. Nếu pnpm đề nghị xóa thư viện đã có thì dùng `node node_modules/vite/bin/vite.js --port 5173 --strictPort` sau khi kiểm tra server chưa chạy. Không xóa save.
- Trước thay đổi visual mới, gửi ảnh hiện trạng và preview riêng hoặc GIF chuyển động cho Cường duyệt. Hỏi trước khi thêm chữ trong game. Không coi việc duyệt animation là lệnh push.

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
