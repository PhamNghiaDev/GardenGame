# Roadmap · Balcony Garden

Chạy `pnpm check` và `pnpm build` ở mỗi milestone. Sau từng bước, `pnpm dev` phải mở được phần đã xây. Kiểm tra Full ở `/` và Compact bằng phím `C` hoặc `/?compact`. M1–M5 đã triển khai cho Rosie.

| Mốc                 | Phạm vi                                                                                                                                                                      | Cách kiểm tra                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| M1 · Ban công       | Hoàn thiện scene SVG với ảnh gốc của nền, ban công và ba chậu ở vị trí prototype.                                                                                            | Mở Full và Compact, đổi kích thước cửa sổ và kiểm tra chậu không tràn khung.              |
| M2 · Gieo và lớn    | Gieo Rosie, tính giai đoạn từ timestamp, lưu checkpoint và tải lại save. Dùng ba ảnh gốc của Rosie cho các giai đoạn và dữ liệu mẫu trong dev để kiểm tra trước khi có Shop. | Gieo, reload và xem cây tiếp tục. Test ngưỡng, offline 30 ngày và đồng hồ lùi.            |
| M3 · Tưới           | Nối bình tưới với thao tác tưới với hiệu ứng tăng tốc của prototype.                                                                                                         | Kiểm tra cây được tưới và cây bỏ quên đều có thể đạt trưởng thành.                        |
| M4 · Thu hoạch      | Thu hoạch cây trưởng thành vào Túi đồ, dùng ảnh hoa gốc của Rosie và giải phóng chậu để gieo tiếp.                                                                           | Thu hoạch, kiểm tra Túi đồ, reload và gieo tiếp.                                          |
| M5 · Shop và Coin   | Tab mua hạt và bán cây. Nối các giao dịch với số vàng và số lượng trong Túi đồ.                                                                                              | Mua rồi bán, kiểm tra số dư và số lượng sau tải lại. Test giao dịch thiếu vàng hoặc hàng. |
| M6 · Mở khóa        | Hiện bốn loài khóa, mua quyền mở vĩnh viễn và cập nhật SVG theo loài/giai đoạn.                                                                                              | Mở từng loài, mua hạt, gieo và xác nhận quyền mở còn sau reload.                          |
| M7 · Compact và PiP | Hoàn thiện luồng mở cửa sổ nổi từ Full. Render scene dùng chung trong Document PiP qua adapter.                                                                              | Mở/đóng PiP trên trình duyệt có hỗ trợ, kiểm tra scene và nút Mở rộng trong Compact.             |
| M8 · Âm thanh       | Thêm nhạc nền, SFX tưới, thu hoạch, mua/bán và hoàn thiện điều khiển âm thanh.                                                                                               | Kiểm tra âm thanh sau tương tác và tùy chọn mute đọc đúng khi tải lại.                    |
| M9 · Trang trí      | Thêm danh mục, mua/đặt vật trang trí theo thiết kế đã duyệt và lưu bố cục.                                                                                                   | Mua, đặt và reload. Kiểm tra cả Full và Compact.                                          |

## Phase Dynamic · Tier 1 — Trang trí

- Băng ghế gỗ đệm kem thay chậu trái. Xem thử ở Shop và mua một lần. Đặt khi chậu trống, cất để gieo ở vị trí cũ và tải lại để kiểm tra trạng thái.

## Phase Dynamic · Tier 2 — Mèo ban công

Mèo đã có thể đi lại, đổi tư thế, được xoa đầu và cho ăn trong bản phát triển. Các hạng mục dưới đây mở rộng hành vi theo thứ tự ưu tiên. Kiểm tra mỗi hành vi ở Full và Compact, kể cả khi bật giảm chuyển động.

| Thứ tự | Hạng mục | Trạng thái | Cách kiểm tra |
| ---: | --- | --- | --- |
| 1 | Ngủ cuộn tròn | Đã có | Mèo dừng lại, cuộn tròn ngủ và quay về nhịp sinh hoạt sau khi nghỉ. |
| 2 | Vươn vai và ngáp | Đã có | Mèo ngẩng đầu khi thức dậy, duỗi chân vươn vai và ngáp tại chỗ trước khi tiếp tục sinh hoạt. |
| 3 | Liếm lông | Đã có | Xen kẽ các lượt nghỉ, mèo liếm chân trước, vuốt mặt rồi hạ chân ngồi tiếp. |
| 4 | Nằm ngửa và xoa bụng | Đã có | Mèo thỉnh thoảng lăn ngửa khi nghỉ. Bấm mèo rồi chọn Xoa bụng để bé lim dim, co chân và hiện hai trái tim. |
| 5 | Nhảy lên ghế ngủ | Đã có | Mèo chợp mắt trên ghế đẩu và băng ghế đệm kem, luân phiên khi có cả hai. Cất ghế đang dùng, mèo đáp xuống và đi về chỗ nghỉ trên sàn. |
| 6 | Đuổi bướm và đom đóm | Đã có | Khi có bướm hoặc đom đóm, mèo thỉnh thoảng chạy theo một con bay thấp, vươn chân vờn nhẹ rồi quay về nghỉ. |
| 7 | Ngửi hoa | Đã có | Mèo thỉnh thoảng ghé chậu có hoa nở, dừng ngửi rồi đi tiếp từ chỗ vừa dừng. |
| 8 | Chơi cuộn len | Đã có | Mua cuộn len giá 40 vàng trong Shop. Mèo thỉnh thoảng chạm chân đẩy len lăn trên sàn ở Full và Compact. |
| 9 | Hệ thống Bond | Đã có | Xoa đầu, cho ăn và chơi len tăng độ thân thiết. Menu mèo hiện mốc và điểm ở Full lẫn Compact, lưu sau khi tải lại. |

## Phase Dynamic · Tier 3

| Hạng mục | Trạng thái | Cách kiểm tra |
| --- | --- | --- |
| Chậu lớn và cây cam lùn | Đã có | Xem thử, mua chậu, gieo cam, tải lại và dùng xẻng thu quả. Kiểm tra hình cam ra quả ở Full và Compact. |
| Ống thủy canh và xà lách | Đã có | Xem thử, mua và gieo rau vào ống gắn trên lan can. Tải lại, kiểm tra Full và Compact, thu hoạch bằng xẻng và bán trong Shop. |

Ghé vườn bạn ở Full và Compact hiển thị băng ghế hoặc chậu trái, chậu lớn và cam lùn, ống thủy canh và xà lách. Cam lùn và xà lách trưởng thành có thể tặng qua Hộp thư. Người nhận có thể thu hoạch hoặc trồng lại vào chậu tương ứng còn trống.
