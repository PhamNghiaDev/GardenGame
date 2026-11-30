<h1 align="center">Balcony Garden</h1>

<p align="center"><strong>Một ban công nhỏ để trồng cây, treo đèn và thư giãn giữa ngày làm việc.</strong></p>

<p align="center">
  <a href="#chạy-cục-bộ">Chạy cục bộ</a> ·
  <a href="#multiplayer-với-supabase">Cấu hình multiplayer</a> ·
  <a href="#tài-liệu">Tài liệu dự án</a>
</p>

<p align="center">
  <img src="docs/media/balcony-garden-full.webp" alt="Balcony Garden ở chế độ Full với cúc Rosie, trầu bà lá tim, rèm xanh và đèn hoa chuông" width="960">
</p>

## Trải nghiệm

Balcony Garden là game làm vườn 2D trên trình duyệt. Bạn gieo hạt, tưới cây, thu hoạch và bán hoa để trang trí ban công. Cây vẫn lớn khi bạn đóng game và chờ thu hoạch khi trưởng thành. **Cây không chết.**

| Trong game        | Bạn có thể làm gì                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| **Trồng và chăm** | Trồng cúc Rosie, mở chậu treo cho trầu bà lá tim, tưới để cây lớn nhanh hơn và bán hoa trong Cửa hàng. |
| **Trang trí**     | Xem trước rèm vải và đèn hoa chuông trên ban công, chọn móc treo đèn và cất hoặc lắp lại rèm đã mua.   |
| **Chơi lúc rảnh** | Chăm cây ở Full, thu gọn thành cửa sổ nổi khoảng 400 × 300 hoặc mở Compact ngay trong tab trình duyệt. |
| **Bạn bè**        | Kết bạn bằng ID, gửi cây trưởng thành và ghé xem ban công của nhau ở Full hoặc Compact.                |
| **Tùy chỉnh**     | Chọn Tiếng Việt hoặc English, chỉnh nhạc và hiệu ứng riêng, đổi độ phân giải Full và chu kỳ ngày đêm.  |

<p align="center">
  <img src="docs/media/balcony-garden-compact.webp" alt="Ban công ở chế độ Compact ban đêm, với đèn hoa chuông đang sáng" width="400">
  <br><sub>Compact 400 × 300 vào ban đêm</sub>
</p>

## Chạy cục bộ

Cần **Node.js 22.13+ trong dòng 22 hoặc Node.js 24+**, **pnpm 10.15.0** và Git.

```sh
git clone https://github.com/PhamNghiaDev/GardenGame.git
cd GardenGame
pnpm install --frozen-lockfile
pnpm dev
```

Mở [Full](http://localhost:5173/) để bắt đầu hoặc [Compact](http://localhost:5173/?compact) để vào thẳng khung nhỏ. Nhấn <kbd>C</kbd> trong game để chuyển chế độ. Trên trình duyệt hỗ trợ Document Picture-in-Picture, nút **Thu gọn** mở cửa sổ nổi. Trên các trình duyệt khác, Compact hiển thị trong tab.

> Nếu PowerShell chặn các script `.ps1`, dùng `pnpm.cmd install --frozen-lockfile` và `pnpm.cmd dev`. Với các lệnh Supabase bên dưới, dùng `npx.cmd` thay cho `npx`.

## Multiplayer với Supabase

Vườn cá nhân chạy ngay sau khi khởi động. Để dùng **Hộp thư**, tặng cây và ghé ban công bạn bè, kết nối Supabase. Nếu dùng Supabase local, mở Docker rồi chạy lệnh sau để khởi tạo database với các migration trong repo.

```sh
npx --yes supabase@3.4.0 start
```

Sao chép [`.env.example`](.env.example) thành `.env.local` và điền hai biến bên dưới bằng API URL và publishable key của Supabase. Nếu dùng Supabase Cloud, bật **Anonymous Sign-Ins** và áp dụng migration theo [hướng dẫn multiplayer](docs/multiplayer.md).

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Khởi động lại Vite sau khi cập nhật biến môi trường. Mở **Hộp thư** lần đầu để nhận ID của bạn. Tiến độ vườn và cài đặt lưu trong trình duyệt. Supabase lưu quan hệ bạn bè, giao dịch quà và bản xem ban công dành cho bạn bè đã kết nối.

## Phát triển

Ứng dụng dùng **React 19**, **TypeScript 6**, **Vite 8** và **Tailwind CSS 4**. Zustand quản lý trạng thái và save theo phiên bản. Cảnh 2D dùng SVG và ảnh gốc của game. Howler phát âm thanh, Supabase Auth và PostgreSQL hỗ trợ multiplayer.

```text
src/game/            Luật trồng cây, kinh tế, cấu hình và unit test
src/store/           Trạng thái game, migration save và đồng bộ cảnh
src/ui/              Ban công, HUD, Cửa hàng, Túi đồ và Hộp thư
src/art/             Ảnh và SVG của game
src/multiplayer/     Kết nối Supabase và các thao tác multiplayer
supabase/            Migration PostgreSQL và bài kiểm tra database
docs/                Thiết kế, roadmap và hướng dẫn kỹ thuật
```

| Lệnh                               | Công dụng                                     |
| ---------------------------------- | --------------------------------------------- |
| `pnpm check`                       | Chạy ESLint, kiểm tra kiểu và Vitest.         |
| `pnpm build`                       | Tạo bản build tĩnh trong `dist/`.             |
| `pnpm preview`                     | Chạy thử bản build trên máy.                  |
| `npx --yes supabase@3.4.0 test db` | Chạy pgTAP khi Supabase local đang hoạt động. |

## Tài liệu

- [Thiết kế game](docs/GDD.md) · Vòng chơi, thiết kế Full/Compact và các tính năng đã định nghĩa.
- [Roadmap](docs/ROADMAP.md) và [tiến độ](docs/PROGRESS.md) · Các mốc phát triển và phần đã triển khai.
- [Phong cách hình ảnh](docs/art-style.md) · Bảng màu pastel, hình dáng và chuyển động.
- [Thiết lập multiplayer](docs/multiplayer.md) · Supabase local, Supabase Cloud và cách xác minh các luồng bạn bè.
