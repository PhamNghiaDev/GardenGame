# Game Design Document · Balcony Garden

## Trải nghiệm

Balcony Garden là game làm vườn thư giãn, zero-stress. Bối cảnh là ban công ấm áp với đồ họa 2D flat đáng yêu, màu pastel dịu, góc bo mềm và chuyển động nhẹ.

**KHÔNG CÓ CƠ CHẾ CÂY CHẾT.** Người chơi có thể tắt game bao lâu, quên tưới hoặc quên thu hoạch. Cây vẫn đạt tối đa rồi chờ thu hoạch. Không có héo, sâu bệnh, phạt hay đồng hồ đếm ngược gây áp lực.

## Vòng lặp chính

1. Mua hạt giống ở Shop và gieo vào chậu trống. Có sẵn ba chậu đặt. Trong Shop → Mua → Kiểu chậu, mua chậu treo với 60 vàng để mở vĩnh viễn một vị trí trồng phía trên ban công.
2. Tưới và để cây lớn theo thời gian.
3. Khi trưởng thành, thu hoạch cây vào Túi đồ.
4. Bán cây trong Shop lấy vàng.
5. Dùng vàng để mở khóa vĩnh viễn loài cây mới. Mở rộng trang trí ban công ở M9.

Xẻng thu hoạch cây trưởng thành. Sau khi người chơi xác nhận nhổ một cây non, chậu trống và Túi đồ nhận lại một hạt cùng loài. Tên hạt trong Túi đồ có hậu tố `(hạt)`. Cây quên chăm vẫn đạt trưởng thành.

Tưới cây đang lớn tăng tốc 30% trong 30 giây như prototype. Tưới lại làm mới thời lượng. Cây tiếp tục lớn theo thời gian kể cả khi chưa tưới.

Trong vườn mới, bấm chậu trống khi chưa có hạt sẽ hiện **Nhận hạt Cúc Rosie đầu tiên**. Người chơi nhận một hạt miễn phí rồi bấm chậu được làm sáng để gieo. Save v20 nhớ bước hướng dẫn qua lần tải lại. Bấm cây đang lớn hoặc tưới cây sẽ hiện ước tính thời gian nở hay trưởng thành trên thanh điều khiển, tính cùng phần tăng tốc còn lại. Khi gần tới giai đoạn cuối, game báo **Sắp nở rồi** hoặc **Sắp trưởng thành rồi**.

## Cây trồng

Chuỗi ngọc, Dây trái tim, Hoa giấy và Dây chuông tím dùng cùng điều kiện chậu treo, giá và bốn mốc lớn với Trầu bà. Các loài có thể kết hợp để đạt điều kiện tiếng chim.

Trầu bà lá tim mở bán khi có chậu treo, giá hạt 30 vàng, bán cây 90 vàng. Chỉ gieo loài này ở chậu treo. Cây nhú mầm khi gieo, ra lá ở giây 30, thành bụi ở giây 60 và rũ qua miệng chậu ở giây 90 trước khi tính tăng tốc tưới. Giai đoạn cuối chờ người chơi thu hoạch.

Cúc Rosie mở khóa sẵn. Trong mục Hạt giống, mỗi loài cần mở khóa có giá mở một lần và giá mua từng hạt. Khi đủ vàng và chọn Mở khóa, Shop trừ phí và đổi nút trên cùng thẻ sang mua hạt. Quyền mở của loài đó được lưu cùng tiến độ vườn.

Các giá dưới đây tính bằng vàng. Thời gian tính từ khi gieo ở mốc 0, chưa áp dụng hiệu ứng tưới. Bản React dùng số liệu prototype cho Rosie. Các thông số cho bốn loài khóa là số tạm. [Config cây](../src/game/config/plants.ts)

| Loài             | Lúc bắt đầu | Giá hạt | Giá bán | Mầm (giây) | Trưởng thành (giây) | Giá mở khóa |
| ---------------- | ----------- | ------: | ------: | ---------: | ------------------: | ----------: |
| Cúc Rosie        | Mở          |      20 |      60 |         20 |                  45 |           0 |
| Oải hương        | Khóa        |      30 |      90 |         30 |                  60 |         150 |
| Sen đá           | Khóa        |      45 |     135 |         45 |                  90 |         300 |
| Dâu tây          | Khóa        |      60 |     180 |         60 |                 120 |         500 |
| Dương xỉ         | Khóa        |      80 |     240 |         75 |                 150 |         800 |

Các mốc Rosie lấy từ prototype. Vàng ban đầu cũng lấy giá trị tạm của prototype. [Config kinh tế](../src/game/config/economy.ts)

## Giao diện

Scene giữ khung 4:3 và vị trí ba chậu từ [ver2.2.html](prototype/ver2.2.html). [Asset scene](../src/art/assets/scene/) chứa ảnh gốc của nền, ban công và chậu. [Asset Rosie](../src/art/assets/rosie/) chứa ba giai đoạn lớn và ảnh hoa vàng dùng chung cho hạt giống và hoa thu hoạch.

Rosie khi nở dùng bản vẽ viền mềm, tán gọn và có bóng nhẹ ở điểm gốc. Sprite dùng chung cho ban công Full, Compact và hình xem trong Shop.

Full đặt thanh điều khiển phía trên và phía dưới khung tranh. Thanh trên có vàng, Túi đồ, Cài đặt, Thu gọn, tắt tiếng và Thoát. Thanh dưới có Cửa hàng, Bình tưới, Xẻng và dòng phản hồi thao tác. Nút dụng cụ đang chọn có dấu tích và viền đậm. Bấm lại hoặc nhấn Esc để cất dụng cụ. Trên máy tính, rê chuột vào chậu để xem trạng thái cây, hoặc thấy hình dụng cụ cạnh con trỏ khi đang cầm dụng cụ.

**Compact / Widget** giữ khung ban công tối giản để xem ở góc màn hình trong lúc làm việc. Thu gọn mở cửa sổ nổi Document PiP khoảng 400 × 300, gồm cả chậu treo đã mua, nút Bạn bè để ghé thăm và nút Mở rộng. Mở rộng hoặc đóng cửa sổ nổi đưa người chơi về Full cùng tiến độ. Khi trình duyệt thiếu hoặc chặn Document PiP, Compact mở ngay trong tab.

Phím `C` đổi giữa Full và Compact. Mở `/?compact` để vào thẳng Compact. Exit hiển thị thông báo như prototype.

**Ngày và đêm** mặc định tự lặp theo chu kỳ 26 phút. Ngày 15 phút, hoàng hôn 30 giây, đêm 10 phút, bình minh 30 giây. Full và Compact dùng chung ánh sáng tính theo timestamp, nên tải lại vẫn tiếp tục cùng chu kỳ. Ánh sáng chỉ thay đổi cảnh, cây vẫn lớn và giao dịch diễn ra như bình thường. Nền ban công chuyển dần sang ảnh đêm trong hoàng hôn và trở lại ảnh ngày trong bình minh.

Ngôn ngữ mặc định là Tiếng Việt. Chọn English hoặc Tiếng Việt trong Cài đặt để đổi ngay cho Full và Compact. Lựa chọn được lưu cùng vườn.

Độ phân giải trong Cài đặt áp dụng cho ban công ở Full. Chọn Tự động hoặc 640 × 480, 960 × 720 hay 1280 × 960. Lựa chọn áp dụng và lưu ngay. Ban công co vừa màn hình khi cần và giữ tỉ lệ 4:3. Compact dùng khung khoảng 400 × 300.

**Chơi lại từ đầu** nằm cuối Cài đặt. Sau khi xác nhận Xóa toàn bộ dữ liệu, game thay tiến độ bằng vườn mới gồm 100 vàng, ba chậu trống và Túi đồ trống. Cài đặt trở về mặc định. Dữ liệu của prototype trên cùng địa chỉ cũng được xóa để vườn cũ không được nhập lại.

Trong Full, mở Cài đặt để chỉnh số phút ngày và đêm hoặc tắt chu kỳ. Bấm Lưu cài đặt để áp dụng cho Full và Compact. Khi tắt, ban công luôn sáng ban ngày.

**Âm thanh** gồm nhạc piano điện lặp nhẹ và tiếng tưới, thu hoạch, mua, bán. Nhạc bắt đầu sau tương tác đầu tiên và tiếp tục khi chuyển giữa Full và Compact. Trong Cài đặt, hai thanh Nhạc nền và Hiệu ứng âm thanh chỉnh từ 0–100% và lưu ngay khi thay đổi. Mặc định là 32% cho nhạc và 65% cho hiệu ứng. Tiếng chim dùng cùng mức hiệu ứng. Nút loa tắt hoặc bật cả hai mà vẫn giữ mức đã chọn.

## Chuyển động và sinh vật trên ban công

Cây đung đưa nhẹ quanh miệng chậu. Có thể mua đủ ba chậu treo (60 vàng mỗi chậu) và chọn móc trái, giữa hoặc phải cho từng đèn (40 vàng). Chậu treo đầu tiên vẫn ở giữa. Save giữ từng chậu, cây và móc đã có đèn.

Trong **Shop → Mua → Cảnh ban công**, người chơi xem thử ban ngày hoặc ban đêm với cây và đồ trang trí của mình. Ban công gốc có sẵn. Làng ven hồ giá 240 vàng, Đồi trà trong sương 360, Phố đèn lồng 540 và Hải đăng đón gió 720. Mua lần đầu sẽ dùng cảnh ngay. Chuyển về cảnh đã sở hữu miễn phí. Full, Compact và khách ghé vườn đều hiển thị cảnh đang dùng.

Bước đầu của **Phase Dynamic Tier 1** thêm **Shop → Mua → Trang trí**. Đèn hoa chuông nằm trong danh mục này, vẫn giá 40 vàng và dùng các móc hiện có. Rèm vải xanh giá 120 vàng, lắp ở cửa sổ trái. Người chơi có thể bật hoặc tắt rèm trong hình xem trước. Mua rèm sẽ lắp ngay, sau đó có thể tháo và lắp lại miễn phí. Save giữ quyền sở hữu và trạng thái lắp.

**Băng ghế gỗ đệm kem** giá 180 vàng. Shop cho xem thử bố cục cạnh bàn trà. Ghế chiếm vị trí chậu trái khi đặt. Nếu chậu trái có cây hoặc đang giữ chỗ nhận quà, người chơi có thể mua ghế để cất. Khi vị trí trống và sẵn sàng, người chơi đặt ghế miễn phí. Cất ghế trả lại chậu trái để gieo hoặc nhận cây. Save v18 giữ quyền sở hữu và trạng thái đặt trong vườn nhà, dùng chung ở Full và Compact.

**Ghế đẩu gỗ** giá 100 vàng trong mục Trang trí. Người chơi có thể xem thử ghế ở góc sàn bên phải, cạnh chậu thứ ba. Mua một lần rồi cất hoặc đặt lại miễn phí. Ghế dùng đệm màu theo cảnh đang chọn và hiện ở Full, Compact và vườn bạn bè khi đã đặt.

**Bàn trà gỗ** kèm tách gốm giá 140 vàng, đặt ở góc sàn bên trái cạnh chậu đầu tiên. Người chơi có thể xem thử ngay tại vị trí đó. Mua một lần rồi cất hoặc đặt lại miễn phí. Save giữ quyền sở hữu và trạng thái đặt bàn. Bạn bè ghé vườn thấy bàn khi chủ vườn đã đặt.

**Phase Dynamic Tier 2 · Mèo ban công.** Bé mèo mướp vàng có sẵn ở vườn nhà. Mèo đi qua lại trước dãy chậu rồi ngồi, nằm thu chân hoặc cuộn tròn ngủ. Khi tỉnh dậy, mèo ngẩng đầu, duỗi hai chân trước để vươn vai rồi ngáp nhẹ tại chỗ trước khi tiếp tục sinh hoạt. Xen kẽ các lượt ngồi nghỉ, mèo nhấc một chân trước, liếm nhẹ rồi vuốt mặt trước khi hạ chân.

Bấm vào mèo để xoa đầu hoặc đặt bát thức ăn miễn phí. Trong một số lượt nghỉ, bé lăn ngửa và menu có nút **Xoa bụng**. Mèo giữ tư thế khi menu mở, lim dim co chân và hiện hai trái tim khi được xoa bụng, sau đó tiếp tục nghỉ tại chỗ. Full, Compact và cửa sổ nổi dùng chung trạng thái trong phiên. Khi bật giảm chuyển động, chuyển tư thế dùng khung tĩnh, lượt liếm lông hiện mèo ngồi yên và vẫn có thể xoa bụng khi bé nằm ngửa.

**Chợp mắt trên ghế.** Mèo đi tới ghế đẩu hoặc băng ghế đệm kem, lấy đà, nhảy lên đệm, cuộn tròn ngủ rồi thức dậy và nhảy xuống. Khi có cả hai, mèo luân phiên ghế giữa các lượt chợp mắt trên ghế, xen kẽ với các lượt nghỉ trên sàn. Nếu cất ghế mèo đang dùng, bé đáp xuống gần chỗ cũ rồi đi về chỗ nghỉ trên sàn. Ghế vừa đặt sẽ được dùng từ lượt phù hợp tiếp theo. Chế độ giảm chuyển động dùng tư thế tĩnh để chuyển giữa sàn và ghế. Full, Compact và cửa sổ nổi giữ cùng lượt nghỉ.

Bình minh và ban ngày, từ ba cây trưởng thành trở lên có một lượt bướm ghé tối đa hai phút mỗi ngày trong game, ở các vị trí ngẫu nhiên. Ba trầu bà trưởng thành trong ba chậu treo thêm tiếng chim thưa và nhẹ. Ban đêm có đom đóm khi ban công có tối đa hai đèn của người chơi. Tùy chọn giảm chuyển động của thiết bị giữ cây và côn trùng đứng yên. Nút tắt tiếng áp dụng cho tiếng chim.

**Vờn bướm và đom đóm.** Khi vườn nhà đang có côn trùng, mèo thỉnh thoảng chú ý tới một con bay thấp, chạy theo và khẽ vươn chân. Côn trùng bay lên rồi mèo thong thả quay lại nơi vừa ngồi. Nếu lượt bướm kết thúc hoặc đom đóm tắt, mèo dừng theo và quay về. Khi bật giảm chuyển động, mèo bỏ qua lượt đuổi.

**Ngửi hoa.** Trong một số lượt đi dạo, mèo dừng bên chậu có hoa đã nở và khẽ ngẩng mũi khoảng hai giây. Với hoa ở chậu treo, bé ngửi từ sàn. Mèo đi tiếp từ chỗ dừng sau khi ngửi hoặc khi hoa được thu hoạch. Khi bật giảm chuyển động, mèo bỏ qua lượt ngửi tự động.

**Chơi cuộn len.** Shop → Mua → Trang trí bán cuộn len giá 40 vàng và cho xem thử trên sàn. Mua một lần sẽ đặt ngay. Cất và đặt lại miễn phí. Khi len đang đặt ở vườn nhà, mèo thỉnh thoảng tiến lại, khẽ đẩy bằng chân và bước theo trước khi quay về nghỉ. Len lăn chậm dần rồi dừng. Save giữ quyền sở hữu và trạng thái đặt. Khi tải lại, cuộn len bắt đầu ở vị trí ban đầu. Full, Compact và cửa sổ nổi dùng chung vị trí len trong phiên. Khi bật giảm chuyển động, cuộn len nằm yên trên sàn.

**Độ thân thiết.** Xoa đầu cộng 2 điểm, cho ăn cộng 3 điểm và mỗi lượt mèo đẩy cuộn len lăn cộng 4 điểm. Bấm vào mèo để xem điểm, mốc hiện tại và mục tiêu tiếp theo. Các mốc là Làm quen (0), Quen mặt (20), Thân thiết (50) và Bạn thân (100). Điểm được lưu cùng vườn và giữ nguyên theo thời gian.

**Phase Dynamic Tier 3 · Chậu lớn và cam lùn.** Shop → Mua → Kiểu chậu cho xem thử cam đã ra quả ở chậu giữa. Mua chậu lớn một lần với giá 100 vàng sẽ giữ cây đang trồng ở vị trí đó và mở bán hạt cam lùn giá 30 vàng. Chậu lớn vẫn dùng được cho các cây đặt sàn khác. Cam lùn chỉ gieo trong chậu lớn. Cây đi qua bốn giai đoạn theo timestamp gồm hạt, mầm sau 30 giây, cây có hoa sau 80 giây và cây có quả sau 150 giây. Dùng xẻng để thu quả vào Túi đồ và bán mỗi quả với giá 90 vàng. Save v16 lưu quyền sở hữu và tiến độ cây. Full và Compact dùng chung hình chậu và cây.

**Phase Dynamic Tier 3 · Ống thủy canh và xà lách.** Shop → Mua → Kiểu chậu cho xem thử xà lách đã lớn trong ống gắn trên lan can. Mua ống với giá 120 vàng sẽ mở thêm một vị trí riêng giữa chậu trái và chậu giữa, đồng thời mở bán hạt xà lách giá 25 vàng. Xà lách chỉ gieo trong ống. Rau nảy mầm sau 18 giây, lên lá sau 42 giây và thu hoạch được sau 70 giây. Dùng xẻng thu rau vào Túi đồ, bán được 75 vàng. Save v17 giữ ống và tiến độ rau. Full và Compact dùng chung hình ống và rau.

## Kiến trúc triển khai

**Phase 4 Tier 1** thêm Hộp thư cạnh Túi đồ trong Full. Supabase Auth cấp ID khi mở Hộp thư lần đầu. PostgreSQL lưu lời mời và danh sách bạn bè. Người chơi tìm theo ID, gửi lời mời và chấp nhận hoặc từ chối lời mời đến. Cây, vàng và Túi đồ tiếp tục dùng save cục bộ. [Thiết lập và kiểm tra multiplayer](multiplayer.md)

**Phase 4 Tier 2** chia Hộp thư thành Thông báo và Bạn bè. Thông báo hiển thị lời mời đến và đã gửi. Trong Bạn bè, người chơi tìm theo ID và có thể xóa một người bạn sau khi xác nhận. Quan hệ được xóa khỏi danh sách của cả hai.

**Phase 4 Tier 3** cho phép chọn một cây trưởng thành còn trong chậu để tặng từ tab Bạn bè. Gửi thành công giải phóng chậu của người gửi. Trong Thông báo, người nhận thu hoạch cây vào Túi đồ hoặc chọn chậu trống phù hợp để trồng lại ở giai đoạn trưởng thành. Trầu bà lá tim cần chậu treo đã mở, cam lùn cần chậu lớn và xà lách cần ống thủy canh. Thu hoạch quà cam lùn cho Quả cam. Save v19 có thể tiếp tục giao dịch cam và xà lách đang chờ sau khi tải lại.

**Phase 4 Tier 4** cho phép ghé ban công của bạn bè đã chấp nhận từ tab Bạn bè ở Full hoặc nút Bạn bè trong Compact. Bản xem trên Supabase gồm cảnh ban công đang dùng, cây trong chậu, vị trí đèn, rèm đang lắp và chu kỳ ngày đêm. Khách thấy băng ghế đệm kem hoặc chậu trái theo bố cục chủ vườn, chậu lớn với cam lùn và ống thủy canh với xà lách theo giai đoạn hiện tại. Thu hoạch rau để lại ống trống. Người ghé xem cảnh và nghe nhạc game theo âm lượng của mình. Về nhà đưa người chơi về vườn riêng ở chế độ đang mở.

Bản web dùng Vite, TypeScript strict, React 19, Tailwind CSS 4 và scene SVG. Zustand lưu save có phiên bản vào localStorage. Adapter cửa sổ nổi dành cho Document PiP và wrapper âm thanh dùng Howler. Vitest, ESLint và Prettier dùng để kiểm tra và định dạng code.

## Quyết định còn mở

- M2 / M5 / M6 — Thời gian lớn, tên bốn loài, giá và số vàng hoặc hạt khởi đầu chính thức.
- Save prototype được nhập từ `balcony-garden-v1` khi cùng địa chỉ web và bản React chưa có tiến độ. File HTML mở trực tiếp và địa chỉ web khác dùng vùng lưu trữ riêng. Đọc mô tả checkpoint trong [ADR 0001](decisions/0001-growth-timestamps.md).
- M7 — Hành vi Exit.
- M9 — Chọn mẫu và vị trí cho các món nội thất bổ sung.
