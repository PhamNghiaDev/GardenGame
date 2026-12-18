# Tiến độ · Balcony Garden

## Đang làm

- UI Full mới theo thiết kế 1920 × 1080: vườn bên trái, cột phải gồm thông tin chủ vườn, Túi đồ / Thư / Bạn bè, dụng cụ và Shop. Asset ở `src/art/assets/ui/`. Shop popup dùng giỏ hàng (`src/game/systems/cart.ts`), bỏ khung xem trước đồ trang trí và cảnh. Còn lại: Intro Scene, kéo cắt tỉa (chưa có luật).

- M9 đã có chọn cảnh ban công, ghế đẩu và bàn trà theo [roadmap](ROADMAP.md).

## Xong

- Phản hồi beta · Vườn mới có nút nhận một hạt Cúc Rosie và làm sáng chậu để gieo. Save v20 giữ bước hướng dẫn khi tải lại. Bấm hoặc tưới cây hiện ước tính thời gian, kiểm tra Rosie từ khoảng 45 xuống 36 giây sau tưới và báo Sắp nở gần mốc cuối. Rosie nở dùng sprite tán gọn, nét mềm và có bóng gốc ở Full, Compact và Shop. Đã kiểm tra vườn trống, khung Full rộng 390 px, Compact 400 × 300, tải lại và thu hoạch. `pnpm check` qua 148 test, build thành công.

- Tặng cây · Cam lùn và xà lách trưởng thành có thể tặng qua Hộp thư. Người nhận thu Quả cam hoặc Xà lách vào Túi đồ, hoặc trồng lại ở chậu lớn/ống thủy canh còn trống với giai đoạn trưởng thành. Migration `20261202000002` đã áp dụng lên GardenGame Cloud. Hai tài khoản thử cả hai cách nhận cho từng loài, tải lại sau khi mất phản hồi nhận quà và thử lại mà không nhân đôi cây. Compact 400 × 300 hiển thị đúng hai cây nhận. `pnpm check` qua 144 test, PostgreSQL qua 95 test, build thành công.

- Ghé vườn · Đồng bộ băng ghế/chậu trái, chậu lớn/cam lùn và ống thủy canh/xà lách. Migration `20261202000001` đã áp dụng lên GardenGame Cloud. Hai người chơi thử xác nhận vườn hiển thị đúng trong Full và Compact 400 × 300, cất ghế hiện lại chậu trái khi khách đang ghé, thu hoạch rau để lại ống trống và tiến độ khách giữ nguyên. Bản web cũ tiếp tục đọc được bố cục cũ. `pnpm check` qua 141 test, kiểm tra PostgreSQL qua 84 test và build thành công.

- Phase Dynamic Tier 2 · Mèo lấy đà, nhảy lên băng ghế đệm kem, cuộn tròn ngủ rồi nhảy xuống. Có cả hai ghế thì luân phiên các lượt ngủ trên ghế đẩu và băng ghế, xen kẽ lượt trên sàn. Đã thử chuyển Full, Compact 400 × 300 và cửa sổ nổi khi đang ngủ, cất băng ghế giữa lượt và kiểm tra chuyển động giảm. `pnpm check` qua 140 test, build thành công.

- Phase Dynamic Tier 1 · Băng ghế gỗ đệm kem 180 vàng, xem thử cạnh bàn trà trong Shop. Đặt khi chậu trái trống, mua để cất khi chậu đang có cây hoặc chờ nhận quà. Cất ghế trả lại chậu trái, đặt lại miễn phí. Đã thử nâng save v17 lên v18, giữ cây, tải lại khi ghế đang đặt và đã cất, rồi gieo lại ở chậu trái. Đã kiểm tra Full, Compact 400 × 300 và cửa sổ nổi. `pnpm check` qua 137 test, build thành công.

- Phase Dynamic Tier 3 · Ống thủy canh giá 120 vàng có xem thử trong Kiểu chậu, lắp trên lan can và mở hạt xà lách giá 25 vàng. Rau lớn sau 70 giây, thu bằng xẻng và bán được 75 vàng. Đã thử nâng save v16 lên v17, tải lại khi ống trống và khi rau đang lớn, thu hoạch và bán. Đã kiểm tra Full, Compact 400 × 300 và cửa sổ nổi cùng cam lùn và ba chậu treo. `pnpm check` qua 133 test, build GitHub Pages thành công.

- Phase Dynamic Tier 3 · Chậu lớn giá 100 vàng có xem thử trong Kiểu chậu. Nâng chậu giữa giữ cây đang trồng và mở hạt cam lùn giá 30 vàng. Cam ra quả sau 150 giây, thu bằng xẻng và bán được 90 vàng/quả. Đã thử nâng save v15 lên v16, tải lại khi cây đang lớn và đã ra quả, kiểm tra tán trong Full, Compact 400 × 300 và cửa sổ nổi Chromium. `pnpm check` qua 131 test, build GitHub Pages thành công.

- Phase Dynamic Tier 2 · Độ thân thiết tăng khi xoa đầu (+2), cho ăn (+3) hoặc khi mèo đẩy len lăn (+4). Menu mèo hiển thị mốc hiện tại và tiến độ tới mốc tiếp theo. Đã kiểm tra Full, Compact 400 × 300, cửa sổ nổi, bản tiếng Anh, cộng đúng một lần mỗi lượt lăn, lên mốc 100 và tải lại từ save v14 đã nâng lên v15 mà vẫn giữ vườn. `pnpm check` qua 127 test, build thành công.
- Phase Dynamic Tier 2 · Cuộn len giá 40 vàng trong Trang trí, có xem trước, cất và đặt lại miễn phí. Mèo đẩy len lăn rồi bước theo ở Full, Compact 400 × 300 và cửa sổ nổi. Đã kiểm tra save v13 lên v14, mua và tải lại, cất hoặc đặt lại, giảm chuyển động và giữ vị trí len khi đổi chế độ. `pnpm check` qua 123 test.
- Phase Dynamic Tier 2 · Mèo thỉnh thoảng dừng ngửi hoa đã nở khi đi ngang chậu rồi tiếp tục từ đúng chỗ dừng. Đã kiểm tra chậu đặt, chậu treo, Full, Compact 400 × 300, cửa sổ nổi và thu hoạch giữa lượt. Cây chưa nở, cây chỉ có lá và chế độ giảm chuyển động không khởi động lượt ngửi. `pnpm check` qua 119 test, build thành công.
- Phase Dynamic Tier 2 · Mèo thỉnh thoảng chạy theo bướm ban ngày hoặc đom đóm ban đêm, vươn chân vờn rồi đi về chỗ nghỉ. Đã thử cả hai loại ở Full, Compact 400 × 300, chuyển qua cửa sổ nổi giữa lượt, hết lượt bướm, đủ ba đèn và giảm chuyển động. `pnpm check` qua 113 test.
- Phase Dynamic Tier 2 · Mèo có thể lấy đà, nhảy lên ghế đẩu, cuộn tròn chợp mắt rồi nhảy xuống. Đã kiểm tra điểm đáp trên đệm ở Full và Compact 400 × 300, giấc ngủ khi mở rộng từ cửa sổ nổi, giảm chuyển động và thao tác cất hoặc đặt lại ghế trong Cửa hàng.
- Phase Dynamic Tier 2 · Mèo thỉnh thoảng lăn ngửa khi nghỉ. Menu giữ tư thế để chọn Xoa bụng. Bé lim dim, co chân, hiện hai trái tim rồi tiếp tục lượt nghỉ. Đã thử ở Full, Compact 400 × 300, cửa sổ nổi, bằng bàn phím và khi bật giảm chuyển động. Phản ứng tiếp tục khi mở rộng từ cửa sổ nổi.
- Phase Dynamic Tier 2 · Mèo thỉnh thoảng liếm chân trước rồi vuốt mặt tại chỗ trong lúc ngồi nghỉ. Đã kiểm tra trọn chuỗi ở Full và Compact 400 × 300, lượt ngồi xen kẽ và chế độ giảm chuyển động. Test xác nhận bé tiếp tục đúng tư thế sau khi được cho ăn.
- Phase Dynamic Tier 2 · Mèo ngẩng đầu, vươn vai và ngáp sau khi ngủ cuộn tròn. Cả chuỗi diễn ra tại chỗ trong khoảng 2,5 giây trước khi bé ngồi nghỉ rồi đi tiếp. Đã kiểm tra thứ tự tư thế ở Full và Compact, kể cả khi bật giảm chuyển động.
- Phase Dynamic Tier 2 · Mèo đi qua lại với bốn khung chân bước. Bấm mèo để xoa đầu hoặc cho ăn, sau đó bé tiếp tục từ chỗ đã dừng. Đã thử bấm khi mèo đang đi, cho ăn trong Compact và cửa sổ nổi, tiếp tục ăn khi mở rộng và dùng bình tưới với chậu bên cạnh. Chế độ giảm chuyển động hiển thị khung tĩnh.
- Phase Dynamic Tier 2 · Mèo mướp vàng có sẵn ở vườn nhà, ngồi, nằm thu chân và cuộn tròn ngủ theo mốc thời gian chung cho Full và Compact. Đã kiểm tra đủ ba tư thế, tải lại, cửa sổ nổi Chromium và tùy chọn giảm chuyển động.

- M9 · Bàn trà gỗ có tách gốm giá 140 vàng, đặt cạnh chậu đầu tiên. Shop cho xem thử, mua một lần rồi cất hoặc đặt lại miễn phí. Save v13 giữ tiến độ và ghế đẩu khi nâng cấp từ v12. Đã kiểm tra Full, Compact 400 × 300, chậu trái với cây trưởng thành và hai phiên trên GardenGame Cloud. Khách thấy bàn xuất hiện hoặc biến mất khi chủ vườn đặt hoặc cất.

- M9 · Ghế đẩu gỗ giá 100 vàng, đặt ở góc sàn bên phải và đổi màu đệm theo cảnh. Shop cho xem thử, mua một lần rồi cất hoặc đặt lại miễn phí. Save v12 nâng cấp v11 và giữ tiến độ. Đã kiểm tra Full, Compact 400 × 300 và thao tác trên chậu bên phải khi cả ba cây đã lớn. Migration đã chạy trên GardenGame Cloud. Hai phiên xác nhận khách thấy ghế hiện hoặc biến mất khi chủ vườn đặt hoặc cất.

- M9 · Shop cho thử bốn cảnh ngày/đêm, mua một lần và đổi miễn phí giữa các cảnh đã sở hữu. Save v11 nâng cấp v10, giữ nguyên cây và tiến độ. Đã thử mua cả bốn cảnh, tải lại, xem Compact và ghé vườn bằng hai phiên trên GardenGame Cloud. Khách thấy cả lần đổi cảnh khi đang ghé.

- Thêm Chuỗi ngọc, Dây trái tim, Hoa giấy và Dây chuông tím. Mỗi loài có bốn hình theo giai đoạn, mở hạt khi có chậu treo. Đã thử mua hạt và xem cây ở Full, Compact. Migration đã chạy trên GardenGame Cloud. Đã kiểm tra gửi, nhận quà và ghé vườn bằng hai người chơi thử cho cả bốn loài.

- M6 · Shop cho mở khóa vĩnh viễn oải hương, sen đá, dâu tây và dương xỉ. Mỗi loài có ba hình theo giai đoạn. Đã kiểm tra cả bốn lượt mở khóa, mua hạt, gieo và tải lại trong trình duyệt. Compact hiển thị cây trong vườn vừa lưu.

- Năm cảnh dùng năm cặp rèm và đèn treo riêng trong vườn và Shop. Đồ đã lắp dùng hình tương ứng với cảnh. Đã kiểm tra ban ngày, ban đêm, Full, Compact 400×300 và xem trước móc treo ở cả năm cảnh.

- Mỗi cảnh có một chậu đặt và một chậu treo riêng, dùng trong vườn, thẻ sản phẩm và khung xem trước đồ trang trí. Mười ảnh WebP dùng chung điểm neo ở mặt đất trong chậu. Đã kiểm tra cả năm cảnh ở Full và Compact 400×300, ban ngày và ban đêm, với chậu trống, Cúc Rosie và Trầu bà lá tim.

- Vẽ năm lan can cho ban công gốc, Làng ven hồ, Đồi trà trong sương, Phố đèn lồng và Hải đăng đón gió. Mỗi lan can dùng chung sàn gỗ gốc. Có thể xem trước bốn cảnh mới bằng `?scene=lakeside-village`, `?scene=misty-tea-hills`, `?scene=lantern-river` hoặc `?scene=seabreeze-lighthouse`. Đã đối chiếu cả năm cảnh ban ngày và ban đêm ở Full và Compact 400×300.

- Phase Dynamic Tier 1 · Shop có tab Trang trí cho đèn hoa chuông và rèm vải xanh ở cửa sổ trái. Rèm giá 120 vàng, xem trước được, tháo và lắp lại miễn phí. Save v10 giữ trạng thái rèm và tiến độ v9. Đã kiểm tra mua, tải lại, tiếng Việt và English ở Full, màn hình rộng 320 px và Compact. Migration đã chạy trên GardenGame Cloud. Hai phiên thử nghiệm xác nhận khách thấy rèm thay đổi ở vườn bạn mà không đổi save của mình.

- Làm mới Hộp thư theo phong cách bưu thiếp. Thông báo có số lời mời và quà đang chờ. Tìm bạn báo lỗi ngay dưới ô ID, danh sách ưu tiên Ghé chơi và vẫn xác nhận khi xóa bạn. Đã kiểm tra Tiếng Việt và English ở Full, màn hình rộng 320 px và Compact.

- Phase 4 Tier 4 · Ghé ban công bạn bè ở Full, Compact và cửa sổ nổi. Supabase chỉ chia sẻ cảnh vườn cho bạn bè đã chấp nhận. Đã thử hai phiên trên GardenGame Cloud, gồm ghé qua lại, cập nhật cây sau khi chủ vườn thu hoạch, thu hồi quyền khi xóa bạn và giữ tiến độ khi về nhà.

- Phase 4 Tier 3 · Tặng cây trưởng thành còn trong chậu. Người nhận thu hoạch vào Túi đồ hoặc trồng lại ở chậu trống phù hợp và giữ giai đoạn trưởng thành. Save v9 lưu giao dịch đang chờ. Đã thử hai phiên trên Supabase Cloud, gồm mất phản hồi ở cả lượt gửi và lượt nhận, tải lại và thử lại.

- Phase 4 Tier 2 · Hộp thư có tab Thông báo cho lời mời đến và đã gửi, tab Bạn bè cho tìm theo ID và xóa bạn có xác nhận. Migration đã áp dụng lên GardenGame Cloud. Hai phiên độc lập nhận đúng danh sách sau khi xóa và tải lại. Tiến độ vườn được giữ.

- Phase 4 Tier 1 · Hộp thư tạo ID, tìm người chơi, gửi và phản hồi lời mời qua Supabase. Đã áp dụng migration lên GardenGame Cloud và kiểm tra hai phiên độc lập trên cả local lẫn cloud. Kiểm tra đã bao gồm quyền truy cập, tải lại và giữ save vườn. [Thiết lập multiplayer](multiplayer.md)

- Phase 2 Tier 2 · Chơi lại từ đầu trong Cài đặt. Xác nhận trước khi đưa vườn và tùy chọn về mặc định. Đã kiểm tra Hủy, lỗi ghi dữ liệu, tải lại và đồng bộ với một tab Compact đang mở.

- Phase 2 Tier 2 · Cài đặt độ phân giải Full với Tự động, 640 × 480, 960 × 720 và 1280 × 960. Đổi kích thước và lưu ngay. Đã kiểm tra khung 4:3 trên màn hình nhỏ, chuyển Compact và tải lại save v7 cùng tiến độ.

- M8 · Nhạc piano điện, tiếng tưới, thu hoạch, mua và bán. Cài đặt lưu riêng âm lượng nhạc và hiệu ứng trong save v7. Tiếng chim dùng mức hiệu ứng. Đã kiểm tra phát âm thanh, tắt tiếng chung, tải lại save v6 và chuyển Full/Compact trên bản build.

- Phase 3 Tier 1 · Vẽ lại bình tưới, xẻng và icon Cửa hàng, dùng dấu tích và viền đậm cho dụng cụ đang chọn. Các nút và phản hồi nằm ngoài khung cảnh Full. Đã kiểm tra Full rộng 320 px với ba chậu treo và ba đèn, cùng luồng Compact 400 × 300 quay về Full.

- Phase 3 Tier 2–3 · Cây đung đưa, bướm ghé, tiếng chim và đom đóm ở Full/Compact. Mở rộng đến ba chậu treo, mua đèn vào móc tự chọn; save v6 giữ vị trí.

- Phase 2 Tier 2 · Chọn Tiếng Việt hoặc English trong Cài đặt. Save v5 giữ ngôn ngữ và tiến độ.

- Phase 2 Tier 2 · Cài đặt thời lượng ngày, đêm và bật/tắt chu kỳ. Save v4 giữ tùy chọn và tiến độ cũ.

- Phase 2 Tier 1 · Thu gọn mở Document PiP 400 × 300, dùng chung cây và tiến độ. Mở rộng hoặc đóng cửa sổ để quay về Full. Compact trong tab dùng khi PiP không khả dụng.

- Phase 1 Tier 5 · Shop bán một chậu treo giá 60 vàng. Save v3 giữ vị trí và cây qua lần tải lại. Trầu bà lá tim đã có 4 giai đoạn, rũ qua thành chậu khi trưởng thành.

- M1–M5 cho Cúc Rosie. Scene dùng asset gốc, có mua hạt, gieo, tưới, thu hoạch, Túi đồ và bán hoa.
- Phase 1 Tier 3 · Xẻng hoàn lại một hạt khi xác nhận nhổ cây non. Túi đồ hiển thị hậu tố `(hạt)` cho hạt giống.
- Phase 1 Tier 6 · Chu kỳ ngày/đêm 26 phút và ảnh nền đêm chuyển dần theo ánh sáng ở Full và Compact.
- Save v2 và nhập save prototype cùng địa chỉ web. Full và Compact dùng chung scene, đổi bằng phím `C` hoặc mở `/?compact`.
- Sắp lại hướng dẫn Claude Code, hook Node, rule theo đường dẫn, skills, hai reviewer chỉ đọc và cấu hình Playwright MCP.

- Đã chạy trực tiếp ba hook bằng Node, kiểm tra Full/Compact và chụp ảnh qua Playwright MCP. `pnpm check` đã qua 15 test.

## Quyết định mới

- Dùng `CLAUDE.md` cho luật cốt lõi và `.claude/rules/` cho quy tắc theo thư mục. Giữ thông tin bàn giao trong file này.
- Hook `PreCompact` nhắc lưu tiến độ trong chỉ dẫn nén. Cập nhật file trước khi chủ động dùng `/compact` và khi kết thúc milestone.
- Playwright MCP chạy Edge headless với phiên trình duyệt riêng. Ảnh kiểm tra tự động đi vào `.playwright-mcp/`.
