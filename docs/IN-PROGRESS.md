# Việc đang dở và quyết định của người dùng

Ghi ngày 02/01/2027. Chỉ giữ việc còn mở. Việc đã xong, số đo và lý do: `CHANGELOG.md`.

## Đang ở đâu

- Trên web là bản `develop` tối 30/12/2026 (v1.0.0 thêm đấu súng vòng bo, luật chiêu đua mới), đang được **thử theo `TEST-PLAN.md`**. Người dùng chốt thử xong mới triển khai chuẩn theo `DEPLOYMENT.md`.
- `develop` đã dọn mã và đổi tên tệp (`CLEANUP-PLAN.md`, bước 1 đến 4), đưa lên web tối 30/12/2026 cùng đấu súng mới và luật chiêu đua mới. Lỗi gấp trong lúc thử thì sửa trên `dev/release/v1.0.0` rồi ghép về.

## Chờ người dùng quyết

- **Bản công khai chỉ tham quan** (02/01/2027, `PUBLIC-TOUR.md`): làm xong, đã ghép vào `develop` trên máy, chưa đẩy lên git, chưa đưa lên web. Chờ người dùng điền người liên hệ và quyết định về biển hiệu thật. Chưa thử điện thoại thật.
- **Công tắc mở, tắt trò chơi ở `/quan-tri`** (02/01/2027, `MULTIPLAYER.md`): làm xong, đã ghép vào `develop` trên máy, chưa đẩy lên git, chưa đưa lên web. Cần `QUAN_TRI` trên máy chủ thì mới dùng được.
- **Làm đẹp đường đua, nhân vật, bảng điều khiển, trang chọn** (02/01/2027, lời người dùng): làm xong trên máy, đã lưu ở `develop` trên máy, **chưa đẩy lên git, chưa đưa lên web**. Chờ người dùng xem; chưa thử điện thoại thật.
- **Cờ X O bàn không giới hạn** (02/01/2027, `TIC-TAC-TOE.md`): làm xong; `test:tic-tac-toe` còn hỏng một mục: màn hình điện thoại tốn 203 (dọc) và 215 (ngang) lệnh vẽ lúc bàn rộng, mức cho phép 160; đã lưu ở `develop` trên máy, **chưa đẩy lên git, chưa đưa lên web**. Luật năm quân: người dùng đã chốt. Cùng ngày làm lại cảnh, cử động nhân vật và quân cờ theo lời người dùng (không hiệu ứng màu mè, ném chính quân cờ). Chờ người dùng chơi thử. Chưa thử điện thoại thật, chưa chơi qua mạng.
- **Tài khoản, chơi online, tham quan gọn, chat chung, ảnh nền điện ảnh** (02/01/2027, `ONLINE-PLAN.md`): làm xong, đạt mọi bài thử trên máy; đẩy lên `develop` cùng kho Postgres, **chưa đưa lên Render**. Đã bỏ Firebase theo lời người dùng, dự án `pick-info` đã xóa; kho tài khoản là Postgres. Render chưa có `DATABASE_URL` thì đừng đưa bản này lên, máy chủ sẽ không chạy. Chưa thử điện thoại thật, nhiều người thật.
- **Lời chỉ dẫn lần đầu và trang quản trị `/quan-tri`** (02/01/2027, lời người dùng): làm xong, chưa commit, chưa đưa lên web. Chờ người dùng đăng kí tài khoản quản trị rồi điền tên đăng nhập vào `QUAN_TRI` (`SETUP.md`). Chưa thử điện thoại thật.
- **Kho Postgres** (02/01/2027): viết xong, đạt bài thử trên Postgres 14 và 17 ở Windows. Người dùng cho đẩy lên `develop` để máy chủ Ubuntu pull về; **chưa biết kết quả trên máy chủ đó**. Cách cài: `SETUP.md`. Chưa có lệnh chuyển tài khoản từ kho cũ sang.
- **Chia web thành ba trang Tham quan, Học tập, Giải trí** (01/01/2027): đã làm trang chọn, bốn trường ở trung tâm xã và gói mã riêng từng trò; đã đưa lên web 01/01/2027, chưa thử điện thoại thật. Kế hoạch: `THREE-PAGES-PLAN.md`.
- **Học tiếng Anh bằng trò chơi cho bốn cấp** (01/01/2027): nội dung ở `ENGLISH-GAMES.md`. **Bài mẫu lớp 3 "My school things" đã chơi được trọn bài**, đã đưa lên web 01/01/2027, chưa thử điện thoại thật và với trẻ em thật. Chờ người dùng chơi thử rồi mới làm bài tiếp; cần giáo viên tiếng Anh rà chủ đề theo lớp, cần ảnh THCS Thạch Quảng và THPT Thạch Thành IV.
- **Lạc Hồng: màn chính mới, nút "Chơi với mọi người", chiêu gọn, hết khựng** (01/01/2027): xong, đã đưa lên web trưa 01/01/2027 theo lời người dùng. Chờ người dùng chơi thử; chưa thử điện thoại thật.
- **PickGunny nét hơn trên máy tính, súng rocket Hỏa Tiễn** (01/01/2027): xong, người dùng cho đưa lên web để duyệt. Tên game đổi từ PickGunny thành **Shoot** theo lời người dùng cùng ngày; mục cũ giữ tên cũ. Chữ ký "Pickgunny" trên phim là tên tác giả, không đổi.
- **PickGunny luật mới** (01/01/2027): máu không tự hồi, túi cứu thương, gục và cứu, khói, bảy khẩu súng. Làm xong, đưa lên web chiều 01/01/2027 theo lời người dùng. Chờ người dùng chơi thử xem độ khó đã vừa chưa; chưa thử điện thoại thật.
- **PickGunny và Ném Còn làm lại hình, màn vào chơi, tốc độ, độ nét, điều khiển** (01/01/2027): xong, đạt mọi bài thử, đã đưa lên web trưa 01/01/2027 theo lời người dùng. Chờ người dùng chơi thử; chưa thử điện thoại thật và nhiều người thật. Ảnh: `docs/lam-lai-2027-01/`.
- **Đêm hội Tết đang tạm ẩn** (01/01/2027, lời người dùng: quá lag), chỉ giữ trời tối theo giờ; mở lại ở `game/src/concert/on.js`. Cùng ngày bỏ nhạc nền, tiếng sáo và nút ngày đêm.
- **Đêm hội Tết 2027 ở Ngã Ba**: người dùng duyệt thiết kế và đã nối vào game tối 31/12/2026; tự lên đèn 18 giờ, về ban ngày 6 giờ sáng theo giờ Việt Nam. Người dùng cho đưa lên web cùng tối. **Nhạc đang ghép tạm** (bản remix tự soạn), người dùng sẽ chỉnh sau; bản nghe thử ở `docs/new-year-songs/`. Chưa thử trên điện thoại thật. Cách làm và chỗ sửa: `CONCERT.md`.
- **Đêm hội Tết, bản đi hội ngay trong xã**: làm xong tối 31/12/2026 theo lời người dùng (bản trước là màn xem riêng). Đã đưa lên web tối 31/12/2026. Người dùng báo rất lag: đã giảm ngày 01/01/2027 (`CHANGELOG.md`), chưa đưa lên web. Chưa thử điện thoại thật, chưa có nhiều người thật cùng vào. Trên máy không có card rời: mức Đẹp khoảng 15 đến 25 hình mỗi giây, mức Mượt trên 30.
- **Đấu súng "PickGunny"** (tên cũ Truy Kích, đổi ngày 31/12/2026) (`SHOOTER.md`) làm xong, đã đưa lên web tối 30/12/2026 theo lời người dùng. Người dùng chơi thử, báo xe bị mắc, khó lái, khe hẹp không lọt và muốn đánh tới khi một đội chết hết: đã sửa, đưa lên web 31/12/2026 (`CHANGELOG.md`). Còn cần người dùng xem lại: tay lái ô tô, độ khó, điện thoại thật.
- **Phim giới thiệu Thạch Quảng**: người dùng chê bản dọc 2 phút 57 giây quá chậm, nên đã dựng trailer dọc 60 giây `thach-quang-trailer-doc.mp4` (`tools/film/trailer.py`, bài hát ở `docs/videos/work/nhac/oldways.mp3`), **chờ người dùng chốt rồi mới dựng bản ngang** (cần vẽ tranh ngang cho 17 cảnh, thêm mục `ngang` trong `pictures.json`). Hai phim ngang đang có là bản cũ. Phim ở `docs/videos/`, không lên git; thư mục nháp `docs/videos/work/` giữ tới khi dựng xong bản ngang; dựng lại bằng `game/tools/film/` (tranh vẫn còn trong `pictures/`). Đền Vực Cả, Giếng Rồng cần ảnh mới dựng được.
- **Nhà thờ Giáo điểm Thạch Quảng** và nhà xung quanh: dựng xong ngày 31/12/2026, chờ người dùng xem. Đã đưa lên web chiều 31/12/2026. Cần ảnh hai bên hông, cổng và nhà xứ để thay phần đang đoán.
- **Tiệm nail Trang Hyn** ở đầu ngõ vào nhà thờ: dựng xong ngày 31/12/2026, chờ người dùng xem. Cần ảnh mặt tiền và biển thật để thay biển hiệu, đồ trong tiệm đang đoán.
- **Màn ném còn** (`NEM-CON.md`): làm xong ngày 31/12/2026, chờ người dùng chơi thử. Đã đưa lên web chiều 31/12/2026, chưa chơi qua mạng, chưa thử điện thoại thật. Người dùng ưng thì xóa phần súng (giữ các tệp dùng chung).
- **Loạn 12 Linh Thú** (tên cũ Đại Chiến Ném Còn, `NEM-CON.md`): 6 đấu 6 với máy, 12 con giáp không trùng, chiêu cuối là linh thú. Người dùng cho đưa lên web ngày 01/01/2027. Chờ người dùng chơi thử trên điện thoại thật; mặt lưng mô hình là phần đoán. Thêm sau đó, người dùng cho đưa lên web cùng ngày: chơi đội qua mạng, nhập vai, chiêu cuối đầy nhanh hơn, nhìn xa rõ hơn, nút ngồi trốn (cả Shoot), ảnh nền mới. Chưa thử với nhiều người thật.
- **Loạn 12 Linh Thú, luật ném mới** (01/01/2027): ném thẳng, câu xa, bớt mất máu, trái tim hồi máu. Đã đưa lên web ngày 01/01/2027 (bản `206753f`). Chưa thử điện thoại thật và nhiều người thật.
- **Nhân vật chibi cho ném còn**: người dùng đã duyệt mẫu ngày 31/12/2026; bốn người đã vào game. Chờ người dùng chơi thử. Đã đưa lên web chiều 31/12/2026.
- **Bản nhẹ hơn** (nén sẵn lúc dựng, tám anh hùng chỉ tải khi tạo nhân vật, tấm vẽ 32 bit): làm xong ngày 31/12/2026, đạt cả mười bài kiểm tra, đưa lên web tối 31/12/2026 theo lời người dùng. Chưa thử trên iPhone thật.
- Lần deploy sau: vẫn phải hỏi trước.
- Bước 5 của `CLEANUP-PLAN.md`: đổi tên biến và hàm sang tiếng Anh. Nên đợi thử xong v1.0.0.
- Đăng nhập bằng Facebook: `FACEBOOK-LOGIN-PLAN.md`.
- Duyệt hình: mặt và mũ của tám anh hùng (`HERO-BEAUTY-PLAN.md`), màn chọn tướng, dãy phố trung tâm, ngõ bê tông phía tây, cầu Quảng Công, quán Trịnh Tình.
- Nhạc Tết đang nổi: cần tệp được phép dùng, bỏ vào `game/src/music`. Hiện dùng bốn bài tự soạn.
- Tám tên anh hùng mới (Wren, Cliff, Reef, Anvil, Opal, Ward, Rory, Thorn): đổi xong và đưa lên web ngày 01/01/2027, chưa tra nhãn hiệu.
- Tên Lạc Hồng mới chỉ tìm trên mạng, chưa tra nhãn hiệu (ipvietnam.gov.vn).

## Chưa làm hoặc chưa thử

- Thử trên điện thoại thật: độ mượt, âm thanh trên iPhone, đấu súng, mạng chậm. Người dùng mới xác nhận điện thoại của mình vào được game (bản `84f63dd`).
- Chơi trọn màn hình (`ui/loading/app-mode.js`): chưa thử trên Android và iPhone thật, nhất là chỗ tai thỏ và thanh giờ khi mở từ biểu tượng.
- Đấu súng qua mạng (bốn phòng có mã, sẵn sàng, ghép nhanh): đã làm ngày 31/12/2026, qua bài thử với người máy, **chưa có người thật đấu với nhau**, chưa thử điện thoại thật, đã đưa lên web chiều 31/12/2026. Đánh nhiều hiệp, đổi bên, lời nhắn nhanh thì chưa làm (`SHOOTER-TEAM-PLAN.md`).
- Dốc phía nam, chợ, trạm y tế, bệnh viện, phòng khám 115: đã dựng và đưa lên web ngày 31/12/2026. Bệnh viện cần ảnh thật mặt trước.
- Nút Bỏ trận của đấu súng bấm không ăn: đã sửa và đưa lên web ngày 31/12/2026.
- Các đường đua ngoài phố trung tâm vẫn tự dựng cảnh riêng.
- Điện thoại yếu chưa tới 30 hình mỗi giây; tự chỉnh đồ họa vẫn giảm độ nét dù nghẽn ở bộ xử lý.
- Hình: vết rách của Âu Cơ, Lê Lợi; ngón tay và nét mặt không cử động.
- Mức Vừa và Khó vẫn khó hơn mong muốn.
- `npm run export-cover` đang hỏng: nó mở trang bằng `file://`, còn bản web cần máy chủ; mở qua máy chủ thì báo `G is not defined`, chưa tìm ra vì sao. Vì vậy chưa đo lại chỗ nấp sau khi thêm quán Trịnh Tình.

## Quyết định cần nhớ

- Lấy điện thoại làm chính: nút to, ít chữ, chạm một hai lần là vào chơi. Không có nút chọn đồ họa. Hình chiêu lúc đua phải đơn giản, không thêm lại lớp sáng hay hoa văn (01/01/2027).
- Không dùng tên, danh hiệu, sự tích nhân vật lịch sử hay truyền thuyết cho anh hùng, chiêu, bẫy trong chữ người chơi thấy. Mã bên trong (`trung-trac`...) giữ nguyên. Bảng tên cũ, mới: `CHANGELOG.md`.
- Người dùng chỉ làm việc với nhánh `develop`.
- Tối đa 8 người chơi, hai đội, không trùng tướng trong phòng; đi trong xã thì được trùng.
- Nhảy không né được chiêu, chỉ để qua bẫy.
- Chiêu trúng cả đồng đội. Chiêu 2 (giữ chân) chỉ trói một người gần nhất, trước hay sau. Chiêu 1 (làm chậm) chặn cả hai phía, từ người xa nhất vào gần; không có ai trong phạm vi vẫn ra chiêu, rơi trước mặt người gần nhất.
- Một bản đồ duy nhất, ba chế độ tách nhau, mỗi chế độ chỉ tải phần cần.
- Tên game là Lạc Hồng, còn địa danh và lời chào trong tham quan giữ "Xã Thạch Quảng".
- Con hổ của Nguyễn Huệ giữ nguyên, không sửa nữa. Rồng dựng cả con từ một tranh, không ghép đầu vào thân ống.
- Chữ trên biển và số điện thoại trong cảnh: chỉ dùng thứ người dùng cho phép.
