# Nhật ký thay đổi

Việc đã làm, số đo và lý do chọn, mới ở trên. Mỗi mục ghi theo lúc nó được viết: các dòng "chờ duyệt", "chưa đưa lên web" có thể đã cũ. Việc còn dở hiện nay: `IN-PROGRESS.md`.

## Cờ X O nhẹ hơn (02/01/2027)

- Bàn cờ, quân cờ, người bị vẽ lại một lần nữa vào bóng hồ dù không cần: three.js chép cả lớp của máy quay chính. Sửa ở `matNuoc`.
- Gộp ba dãy núi, bốn cột đèn; bỏ bóng đổ của bục và nẹp vàng vì không ai thấy.
- Khung nặng nhất lúc bàn rộng, trước và sau: điện thoại dọc 206 xuống 140 lệnh vẽ, ngang 218 xuống 147, máy tính 216 xuống 149.
- Thời gian vẽ, đo hai bản xen kẽ trên máy đang làm, cỡ điện thoại dọc, đầu ván: khung thường 16,4 xuống 15,7 ms; khung vẽ lại bóng hồ 23,3 xuống 20,3 ms. Số ms trong bài thử chạy ba màn hình cùng lúc nên lên xuống gấp đôi, đừng dùng để so.
- Bài thử nay lấy khung tốn nhất trong 40 khung; trước chỉ xem khung cuối nên lúc đạt lúc hỏng.

## Công tắc mở, tắt trò chơi ở trang quản trị (02/01/2027)

Theo lời người dùng: tự mở hay tắt trò cho trang web, không phải sửa máy chủ.

- `/quan-tri` có công tắc cho từng trò và công tắc "Chỉ cho tham quan". Chặn ở máy chủ, có tác dụng ngay, nhớ qua lần khởi động lại. Cách chạy: `MULTIPLAYER.md`, mục Trang quản trị.
- Bài thử: `npm run test:switches`; kho Postgres thử trong `test:postgres`.

## Bản công khai chỉ tham quan (02/01/2027)

- Theo đánh giá pháp lý, thêm chế độ `CHI_THAM_QUAN=1`: máy chủ chỉ phát trang dạo xã một mình và trang Thông tin. Cách bật, lý do: `PUBLIC-TOUR.md`.
- Tách phần phát tệp ra `server/files.mjs`, phần mở cảnh xã không có mạng ra `village/open.js`. Bản online giữ nguyên cách chạy.

## Làm đẹp đường đua, nhân vật, bảng điều khiển và trang chọn (02/01/2027)

Theo lời người dùng: bản đồ, nhân vật, hiệu ứng và bảng hiển thị còn xấu. **Chưa commit, chưa đưa lên web.**

- Ánh sáng chung của đua, Shoot, Linh Thú (`shooter/light-render.js`): nắng ấm, bóng râm lạnh, mây và trời mới, sương xa ngả theo nắng. Người có bóng nắng đổ xuống đất (`graphics/sun-shadow.js`).
- Sông có sóng, bọt, lòng sâu (`graphics/water.js`). Cỏ mọc lấn mép đường (`leDat` ở `building-materials.js`).
- Máy tính có thêm bóng góc và quầng sáng nhẹ (`graphics/sharpen.js`), ở đường đua chỉ bật khi card còn dư sức. Điện thoại không có hai phần này.
- Trâu nặn lại một khối liền. Vệt gió vuốt nhọn; bỏ vệt của người chạy sau lưng vì nó thành mảng sơn trên đường.
- Khi đua: thẻ hạng đỏ vàng, thanh đường đua ở giữa có chân dung từng người, nút tròn chỉ có hình, ba chiêu to hơn. Tên trên đầu không đè nhau. Bảng kết quả có chân dung.
- Trang chọn có nền ảnh sáng, thẻ to bo tròn. Màu bảng đổi từ nâu sang xanh đêm. Chụp lại ảnh năm đường đua.
- Đo lúc nặng nhất trên máy đang làm, khung giữa: máy tính từ 15,2 lên 18,5 ms (vẽ 880 nghìn điểm ảnh thay vì 410 nghìn, máy đuối thì tự tụt về mức cũ); giả điện thoại từ 13,7 lên 15,3 ms.

## Cờ X O: làm lại hình và cử động (02/01/2027)

Theo lời người dùng: cảnh cũ xấu; không dùng hiệu ứng màu mè gây lag mà nâng cử động, chi tiết nhân vật và quân cờ; ném chính quân cờ thay quả còn. **Chưa đưa lên web.** Chi tiết: `TIC-TAC-TOE.md`.

- Cảnh mới: hồ đêm hội, bàn đá lam ngọc viền sơn son thếp vàng, đình ba mái, cây đào, đèn lồng, mặt hồ soi bóng.
- Nhân vật có phần diễn riêng (`acting.js`); quân X, O có vân đá và nạm vàng, rơi xuống thì nảy, phiến đá lún.
- Đã thử rồi bỏ: lóa sáng hậu kỳ, quầng đèn, cánh hoa rơi, hạt sáng, pháo hoa.
- `nem-con/fighter.js` nhận thêm dáng tay đưa từ ngoài (`s.rieng`); trò Ném còn không đổi.

## Bỏ Firebase (02/01/2027)

Theo lời người dùng: kho tài khoản chỉ còn Postgres, hoặc tệp trên máy khi không khai `DATABASE_URL`.

- Xóa `server/account/firestore.mjs`, bài thử `test:firestore`, các biến `FIREBASE_*`. Dự án Firebase `pick-info` đã xóa, bên trong chưa có dữ liệu.
- Sửa lỗi: trên Render mà thiếu kho thì máy chủ vẫn mở và ghi vào tệp tạm, tài khoản sẽ mất khi khởi động lại. Nay báo lỗi rồi dừng.

## Kho tài khoản Postgres (02/01/2027)

Theo lời người dùng, cho máy chủ riêng Ubuntu 32 GB. Dùng chung database đang chạy ở đó, bảng của game nằm trong lược đồ riêng `lac_hong`. Cách cài: `SETUP.md`.

- Chọn Postgres thay Firebase vì máy riêng có ổ đĩa: không có hạn mức ghi mỗi ngày, mất mạng ra ngoài vẫn đăng kí được. Firebase vẫn còn trong mã, dùng khi không khai `DATABASE_URL`.
- Trận đấu và vị trí vẫn ở trong bộ nhớ, không đụng kho. Ghi gộp như cũ; kho tắt thì giữ trong hàng rồi ghi bù.
- Thêm thư viện `pg`, chỉ máy chủ dùng, không vào trang web.
- Đo trên máy Windows đang làm, 50.000 tài khoản: mở kho 0,75 giây; ghi 350 người một lượt làm máy chủ bận 4,6 ms (ghi tệp như cũ: đứng 954 ms).

## Cờ X O nhập vai (02/01/2027)

Theo lời người dùng. **Chưa đưa lên web.** Luật, điều khiển, số đo: `TIC-TAC-TOE.md`.

- Trò mới trong mục Giải trí: hai con giáp đứng trên bục trống giữa hồ sen, ném còn vào ô thành quân X hoặc O.
- **Bàn không giới hạn**, năm quân thẳng hàng là thắng. Bản đầu ba nhân ba ô đã bỏ theo lời người dùng.
- Ba mức máy, hoặc hai người một máy. Thắng thì linh thú chạy dọc hàng quân.

## Tài khoản, chơi online, chat chung, tham quan gọn, ảnh nền điện ảnh (02/01/2027)

Theo lời người dùng. **Chưa đưa lên web.** Kế hoạch và các quyết định: `ONLINE-PLAN.md`; luồng: `FLOW.md`.

- **Tài khoản** bằng tên đăng nhập và mật khẩu, không hỏi email. Lưu ở Firestore.
- **Tham quan** bỏ hẳn phần chiến trường. Ai có tài khoản thì mọi người thấy; rời đi thì nhân vật đứng yên đúng chỗ.
- **Danh sách online, lời mời, chat chung** trên mọi trang, kiểu kính trong, tự thu lại. Trong trận thì ẩn hết.
- **Sáu phòng đua** thay cho một phòng.
- **Ảnh nền mới** cho Shoot, Loạn 12 Linh Thú, Chạy đua: dựng từ nhân vật và bản đồ thật của game.
- **Tách mã**: xã và đua thành hai gói, chat là gói riêng tải sau.
- **Lời chỉ dẫn lần đầu** ở mọi màn: ô nhỏ chỉ thẳng vào nút, không phủ tối, không chặn bấm; trong trận tự sang câu sau 6,5 giây. Xem một lần rồi thôi, nút "?" để xem lại.
- **Trang quản trị** `/quan-tri`: tài khoản, số lượt và lịch sử truy cập, đổi tên, đặt mật khẩu, khóa, xóa.
- **Rà lại mã máy chủ**, sửa chín lỗi: hai máy chủ chạy chồng nhau làm mất tài khoản; mở nhiều thẻ làm đầy chỗ nối; gửi dồn để dò mật khẩu; nhận lời mời khi đang ngồi phòng khác; hết phiên không nối lại được; tài khoản xóa rồi sống lại; đổi người ở thẻ khác; tên bị từ chối vẫn đổi anh hùng; ghi kho quá dày.
- **Shoot: máy đấu có lúc làm hỏng trận** (có từ trước, hiếm gặp): đang cứu đồng đội mà quên chỗ đến thì lỗi, trong trận online có thể làm dừng máy chủ. Đã sửa (`shooter/bots.js`), 60 trận máy đấu máy không gặp lại.
- **Nét hơn mà nhanh hơn** ở Tham quan: vẽ đúng số điểm ảnh của màn hình, phóng to có làm nét, xếp vật gần vẽ trước. Người dùng xin nét và tối ưu 100 lần: không làm được theo nghĩa đen, số đo thật ở bảng dưới.

| Tham quan, máy i3-12100, 1280×720 | Trước | Sau |
|---|---|---|
| Tải lần đầu | 12,8 MB | 11,9 MB |
| Mã phải tải | 0,54 MB | 0,45 MB |
| Mỗi khung hình | 15,4 ms | 11,5 đến 12,4 ms |
| Bộ nhớ | 181 MB | 172 MB |

Đua, Shoot và ném còn giữ nguyên tốc độ.

## Loạn 12 Linh Thú: ném thẳng, câu xa, bớt mất máu, trái tim hồi máu (01/01/2027)

Theo lời người dùng. **Đã đưa lên web** ngày 01/01/2027 (bản `206753f`) theo lời người dùng. Luật đầy đủ: `NEM-CON.md`.

- **Quả thường ném thẳng** như đạn tới chỗ tâm chỉ, chỉ trúng một người, giữ nút là ném liên tục. **Chiêu** vẫn giữ để lấy lực câu xa, tầm tới chừng 90 m.
- **Nút đổi kiểu ném** (điện thoại: thay nút mũi tên cong cạnh nút Ném; máy tính: phím `E`): câu xa bằng quả thường, lấy lực rồi thả.
- **Bớt mất máu**: một quả thường 6,5 tới 15,5 máu, trước một quả trúng giữa người mất chừng 58; chiêu giảm một phần tư.
- **12 trái tim hồi máu** rải ngẫu nhiên, mỗi trái 35 máu, nhặt xong 15 giây mọc chỗ khác.
- **Tốc độ**: xếp lại thứ tự vẽ, nhanh hơn 5 tới 16% tùy chỗ đứng (đo trên card Intel UHD 730, 1764 x 992). **Độ nét**: mặt đường và tường nhìn nghiêng rõ hơn; card mạnh thì vẽ dày hơn màn hình cho mép hết răng cưa. Người dùng xin nhanh 100 lần, nét 200 lần: không làm được, màn hình có chừng ấy điểm ảnh và card đã gần hết sức.
- Máy biết giơ khiên khi quả ném thẳng bay tới, câu xa khi địch ngoài tầm hay vừa nấp.
- **Bộ nhớ** còn 126 MB, trước 130,5: bỏ bản trong máy của pháp tuyến và màu lưới cảnh sau khi lên card.
- Cân sức: 36 trận máy đấu máy, hai đội 18 và 18, từng con thắng 39 tới 61%.
- Sửa cách đo cân sức: trước đây ba mức khó dùng chung một kiểu chia đội nên số trận thật chỉ bằng một phần ba.

## Loạn 12 Linh Thú: chơi đội qua mạng, nhập vai, chiêu cuối nhanh hơn, nhìn xa rõ (01/01/2027)

Theo lời người dùng, đưa lên web cùng ngày.

- **Chơi đội qua mạng**: bốn phòng `LT01` tới `LT04`, hai đội 6 người thật, 12 con giáp không trùng. Thử với 12 người máy có độ trễ 60 tới 90 ms: không giật khung nào, máy chủ 0,7 ms mỗi nhịp, mỗi người tải 13 KB mỗi giây. Chưa thử với nhiều người thật.
- **Chiêu cuối**: bản cũ trung bình 169 giây mới đầy lần đầu, 16 trên 36 người hết trận chưa dùng được. Nay tự đầy theo thời gian và đánh trúng được nhiều hơn: 43 giây, ai cũng dùng được (đo 3 trận máy đấu máy mỗi bản).
- **Góc nhìn**: lúc đầu hơi ngẩng lên; khi dồn lực máy quay không cúi xuống nữa; góc ném sẵn cao hơn 4 độ; dồn đầy lực còn 1,25 giây thay vì 1,5.
- **Nhập vai** là mặc định, đổi bằng phím `V` hay nút góc phải trên.
- **Nhìn xa**: cảnh mờ là do sương bắt đầu từ 45 m, che cả trong tầm đánh nhau. Đẩy ra 120 m (điện thoại 85 m), chung cho Shoot. Không vẽ thêm gì nên không nặng hơn. Thêm dấu đỏ trên đầu địch đang nhìn thấy.
- **Nút ngồi trốn** ở cả hai game (phím `C`): máy và linh thú ở xa khó thấy người ngồi yên.
- **Ảnh nền** chụp lại ở Ngã Ba, 1600x900 thay vì 800x450; màn tải của Shoot và Loạn 12 Linh Thú dùng ảnh riêng; viết lại mẹo chơi đã cũ.

## Loạn 12 Linh Thú: 12 người, chiêu cuối là linh thú, nhẹ cho điện thoại (01/01/2027)

Người dùng muốn 12 con giáp không trùng, mỗi bên 6 người, chiêu cân bằng và khôn hơn, chiêu cuối là linh thú, bớt hiệu ứng nặng; rồi đổi tên game từ "Đại Chiến Ném Còn".

- **Đã đưa lên web** ngày 01/01/2027 (bản `0337445`) theo lời người dùng, cùng ba trang Tham quan, Học tập, Giải trí và bài tiếng Anh mẫu.
- Thêm Tý, Ngọ, Tuất, Hợi. Hình trong trận là 12 mô hình con giáp mới; màu đội ở viền người, vòng chân và quả còn.
- Chiêu cuối của cả 12 con là linh thú (`spirits.js`, `spirit-view.js`). Dựng thêm chuột, trâu, hổ, khỉ bằng mã.
- Bỏ Mưa Còn, Gọi Gió, Pháo Tép, Xoáy Nước, Màn Sương, Hội Xuân, Dậm Đất, Bão Còn. Choáng có 1,6 giây miễn sau mỗi lần.
- Máy để dành linh thú cho lúc trúng đông hoặc địch yếu, dồn đòn vào địch yếu, biết né linh thú.
- **Hai đội xuất phát lệch**: Đội Đỏ gần Ngã Ba hơn 62 m nên thắng 51 trên 72 trận. Cho cách đều thì 144 trận sau là 68 và 76.
- Điện thoại: bớt hạt khói còn bốn phần mười, bỏ sương và mưa, nhà cách quá 200 m không vẽ (bớt khoảng một phần tư lệnh vẽ), người ở xa cử động thưa hơn. Ảnh trong mô hình nén lại (`shrink-images.py`): màn này tải 20 MB thay vì 26 MB.
- Đo giả lập điện thoại trên máy tính, 12 người đứng gần, linh thú ra liên tục: 46 tới 60 hình mỗi giây; ép bộ xử lý chậm bốn lần còn 29 tới 33. 12 người chỉ tốn thêm chừng 1,5 ms so với 1 người. **Chưa thử điện thoại thật.**
- Bỏ bắt còn và nút lấy còn (máy tự lấy); lời báo trúng đòn và ra chiêu thu nhỏ, dời sang góc phải trên để không che lúc giao tranh.
- Bài đo bộ nhớ: mức cho phép của Cảnh 3 lên 180 MB, vì trang một tệp `game.html` nay ôm thêm 21 MB mô hình; bản web không bị.

## Ném còn theo con giáp: nhìn là biết chiêu của ai (01/01/2027)

Người dùng muốn giao diện chiêu theo 12 con giáp, đẹp và dễ nhận ra ai tung chiêu, và ảnh từng nhân vật ở màn chọn.

- Mỗi con giáp một màu, một mặt thú trên nút chiêu, quả còn, dấu trên đất, vùng, thẻ báo chiêu. Chi tiết và kế hoạch ghép mô hình 3D: `NEM-CON.md`.
- Tám nhân vật đổi tên theo con giáp; Thìn thành nam theo tranh. Chiêu và số liệu giữ nguyên. Hình 3D trong trận vẫn là bốn người cũ.
- Màn chọn: 12 ảnh chân dung và cả người cắt từ tranh của người dùng; hai người mẫu dời sang phải nhường chỗ cho thẻ.
- Bài thử Mưa Còn trước chỉ thử một lượt nên đạt hay hỏng là do may rủi (địch đứng yên vẫn khoảng một phần tư không trúng quả nào); nay lấy trung bình 12 lượt: 24 sát thương.

## Ném còn: canh góc và lực như Gunny, còn to, nổ rộng (01/01/2027)

Người dùng muốn chỗ rơi do sức ném và góc chuột quyết định, quả còn to, nổ rộng hơn, trúng gần mất nhiều máu hơn.

- Góc ném theo chuột từng độ một (trước là 0,9). Đầy lực 1,5 giây (trước 1 giây) cho dễ canh. Màn hình ghi số góc và lực; lúc dồn lực máy quay ngẩng ít hơn góc ném để vẫn thấy chỗ rơi.
- Quả còn vẽ to gấp 1,3 tới 2 lần, thân còn dày gấp đôi. Bán kính nổ thêm một phần ba, vùng để lại thêm một phần năm, sát thương ghi trong bảng thêm một phần năm.
- Sát thương theo khoảng cách dốc hơn: lõi một phần tư bán kính ăn trọn, mép còn 20% (trước 45%).
- Lỗi sửa luôn: trên điện thoại, tay giữ nút ném mà có địch trước mặt thì máy tự thả ở lực nó tính.

## Ném còn làm lại luật: đi như PUBG, đánh như Gunny (01/01/2027)

Người dùng thấy ném còn giống bắn súng thông thường; muốn chiêu bay và trúng diện rộng như Gunny, nhiều nhân vật hơn, mỗi bên ít nhất bốn người. Hình nhân vật làm sau.

- Luật, tám nhân vật, chiến thuật và lý do: `NEM-CON.md`. Mã: viết lại `throws.js`, `rules.js`, phần đánh của `bots.js`, màn vào chơi.
- Lỗi cũ sửa luôn: vạch đỏ báo hướng bị đánh chỉ ngược trái phải (cả Shoot); nút chiêu trên điện thoại bị nền trắng che nửa trên.
- Đo 96 trận: hai đội 47 và 49, tám nhân vật 45 tới 53%. Lần đo đầu báo Đỏ thắng 32 trên 48, hóa ra do người chơi thế chỗ luôn là Ớt Hiểm ở Đội Xanh.
- Bài thử chuột (`test:mouse`) lúc đạt lúc hỏng, Shoot cũng vậy; nghi do chuột thật của máy lẫn vào lúc chạy, chưa chắc.

## Tạm ẩn Đêm hội Tết, bỏ nút ngày đêm (01/01/2027)

- Theo lời người dùng: chế độ này quá lag nên tạm ẩn. Công tắc `CO_HOI` ở `game/src/concert/on.js`, đổi thành `true` là có lại. Địa chỉ cũ `#xa=1&tet=1` thì vào xã như thường.
- Xã vẫn tự tối lúc 18 giờ, sáng lúc 6 giờ: `concert/night-only.js`, chỉ có trời tối, đèn đường, cửa sổ sáng; không sân khấu, khán giả, pháo hoa, nhạc, hiệu ứng lóa. Một hình 1280×720 trên Intel UHD 730: ngày khoảng 24 ms, đêm khoảng 27 ms (`npm run test:night`).
- Bỏ nút đổi ngày đêm trong xã.

## Bỏ nhạc nền và tiếng sáo (01/01/2027)

- Theo lời người dùng: bỏ nhạc lúc tham quan (sáo, đàn tranh, đàn bầu, nhạc Tết) và vòng nhạc trống lúc chạy đua, xóa luôn mã và chỗ nạp tệp nhạc. Bảng Âm thanh còn tiếng chim gió và tắt mọi tiếng.
- Giữ: tiếng chim gió, bước chân, chiêu, trống đếm ngược, súng, và nhạc biểu diễn của Đêm hội Tết.

## PickGunny đổi tên thành Shoot (01/01/2027)

- Đổi ở màn chọn, màn chờ, màn vào chơi, lời mời vào phòng, chú thích mã và tài liệu. Các mục cũ dưới đây giữ tên cũ. Địa chỉ trang và mã phòng không đổi nên lời mời cũ vẫn dùng được.

## PickGunny: hình nét trên máy tính, súng rocket (01/01/2027)

Người dùng thấy hình trên máy tính quá mờ, khó nhìn cho game bắn súng; muốn thêm rocket.

- Vì sao mờ: game vẽ ở 1006 × 566 rồi phóng lên 1920 × 1080, lại có luật thấy chậm là hạ tiếp và không lên nữa. Đo trên Intel UHD 730: 4 mẫu khử răng cưa 1920 × 1080 mất 28,6 ms, 2 mẫu 19,7 ms mà nhìn gần như nhau. Nay dùng 2 mẫu, vẽ 1764 × 992 tới đủ điểm ảnh.
- Chọn độ nét bằng thời gian card vẽ thật, không đoán qua nhịp màn hình. Màn hình điều khiển từ xa chỉ nhận chừng 30 hình mỗi giây; nhìn nhịp thì tưởng máy yếu và hạ nét mãi.
- Điều khiển từ xa còn làm số đo thẳng của chuột bằng 0: `mouse.js` nhận ra và đổi sang cách lấy thường.
- Lúc đầu quả đạn bay thẳng và tự nổ giữa trời sau 3 giây; người dùng đòi bắn cầu như thật, lên cao phải rơi xuống đất mới nổ. Nay có trọng lực: 24/24 quả bắn lên trời đủ hướng đều rơi xuống mới nổ, cao nhất 153 m, xa nhất 306 m. Dây cờ giăng ngang đường từng bị tưởng là mái nhà, đạn nổ giữa phố; nay che kín cả một khoảng mới tính là mái.
- Hỏa Tiễn: bài thử luật cho thấy cách 30 m người ở tâm còn 7 máu, người bên cạnh còn 18; cách 80 m trúng 12/12. Máy đấu máy vẫn xong trong 3 tới 4 phút. Đổi gói tin nên `PB_BAN` lên 3.

## Trailer dọc một phút về Thạch Quảng (01/01/2027)

Người dùng thấy phim 2 phút 57 giây quá chậm, thiếu điện ảnh; muốn trailer nhanh, nhạc có lời, dùng bài có sẵn chứ không tự sáng tác.

- `tools/film/trailer.py`: 60 giây, 52 cảnh, cắt đúng phách của bài hát, cảnh ngắn dần từ 2,5 giây xuống 0,3 giây rồi lặng một nhịp trước tên xã. Máy quay giật theo trống, chớp trắng, vụt ngang, chữ lớn.
- Hai cú máy mới trong game: `pho` chạy sát đường dưới hàng cờ, `troixuong` lao từ trời xuống Ngã Ba.
- Nhạc: "The Old Ways Know" của MoonpetalMedia trên Pixabay, giọng nữ hát tiếng Anh, tác giả ghi là làm bằng AI. Giấy phép Pixabay cho dùng trong phim nhưng cấm phát tán riêng tệp nhạc, nên tệp nhạc không lên git. Chưa tìm được bài tiếng Việt có lời vừa hay vừa chắc được phép dùng.

## Bài học mẫu lớp 3 "My school things" (01/01/2027)

Theo lời người dùng "Làm bài mẫu". Vào từ Học tập, Tiểu học, hoặc `#bai=lop3-do-dung`.

- Chơi trọn sáu bước của `ENGLISH-GAMES.md` mục 5: gió lùa, chạm nghe tên, nhặt theo lời, ghép câu sai khiến nghé Bi, cho và hỏi mượn bạn Lan, đóng dấu.
- Lớp học là căn phòng riêng dựng bằng mã, không tải bản đồ xã, không nối máy chủ. Cả trang và bài tải chừng 130 tới 200 KB. Cảnh 115 nghìn tam giác, 394 lần vẽ (tính cả bóng đổ).
- Giọng đọc lấy của trình duyệt. Giọng hỏng hay không có thì chữ tự hiện. Chưa có tệp thu giọng người thật.
- Khung chữ nằm dưới; điện thoại xoay ngang thì nằm bên phải, không thì cảnh chỉ còn một dải.
- Bài thử `npm run test:learn` chơi cả bài ở ba cỡ màn hình, có cố ý làm sai. Nó bắt được lỗi bấm nút lúc nhân vật còn đang nói thì mất lượt.
- Bút mực lúc đầu giống hệt bút chì, đã làm lại có nắp và cài túi.

## PickGunny trên máy tính: chuột đi đúng theo tay; tên hai đội mới (01/01/2027)

Người dùng thấy chơi bằng điện thoại thì được, còn máy tính thì chuột không mượt, khó ngắm, không theo tay. Phần chuột gom về `shooter/mouse.js`, Ném Còn dùng chung.

- Lấy thẳng số đo của chuột (`unadjustedMovement`), bỏ phần Windows tự tăng tốc.
- Bản cũ bỏ hẳn mọi cú rê quá 400 nấc trong một khung nên vẩy nhanh thì tâm đứng im. Nay tính đủ.
- Bản cũ cho tâm chậm lại 25% khi nằm trên địch và nhanh lên khi chạy. Nay với chuột thì tốc độ luôn như nhau, chỉ đổi khi ngắm. Điện thoại giữ nguyên.
- Độ nhạy gốc giảm còn hơn một nửa (`NHAY` = .0012), thanh Độ nhạy trong Cài đặt vẫn chỉnh được.
- Bấm Esc rồi bấm Chơi tiếp ngay thì trình duyệt từ chối khoá chuột hơn một giây; nay game tự thử lại. Chưa khoá được thì có dòng nhắc, rê vẫn xoay, tới mép màn hình thì quay tiếp.
- Máy tính lỡ quá 5% số khung thì tự bớt nét một bậc (`light-render.js`).
- Bỏ chữ "Cảnh sát", "113", "Trộm" trên áo, súng, bom, ảnh bìa và mọi màn. Hai đội là **Đội Sấm** (xanh) và **Đội Hổ** (cam); mã bên trong (`canh-sat`, `ke-trom`) giữ nguyên. Chữ sửa thẳng trong `models/fighters/*.model`, **nguồn ở nhánh `nguon-hinh` chưa sửa**: đóng gói lại từ đó thì chữ cũ quay về.
- Bài thử mới `npm run test:mouse`, rê và bấm bằng chuột thật của trình duyệt.

## PickGunny: luật mới, nhiều súng, máu phải nhặt (01/01/2027)

Người dùng thấy chết quá nhanh, muốn nhiều vũ khí, nhiều cách đánh, và máu phải nhặt đồ cứu thương rồi bơm chứ không tự tăng.

- Sát thương giảm còn chừng một nửa: trúng thân liên tục 0,9 giây mới hết máu, trước là 0,4. Hết máu còn được gục chờ đồng đội cứu.
- Bỏ tự hồi máu. Túi cứu thương, ống máu, lựu đạn khói, súng lục, bốn khẩu nhặt được. Chi tiết: `SHOOTER.md`.
- Máy biết nhặt túi, bơm máu, cứu đồng đội, thả khói khi cứu. Hai mươi bốn trận máy đấu máy đều xong, mỗi trận 2 tới gần 4 phút.
- Súng mới dựng bằng mã nên không tải thêm tệp nào. Chơi mạng dùng gói tin mới (`PB_BAN` = 2).
- Ném Còn giữ luật cũ, máu vẫn tự hồi.
- Bài thử mới `npm run test:shooter-rules`.

## Trang chọn ba thể loại, bốn trường học (01/01/2027)

- Mở web chỉ hỏi Tham quan, Học tập hay Giải trí. Học tập hỏi tiếp trường, Giải trí hỏi tiếp trò. Trước khi chọn xong không tải bản đồ hay mã 3D nào. Nút Quay lại của trình duyệt dùng được.
- Bốn trường ở trung tâm xã theo lời người dùng: `village/region/schools.js`. Vị trí THCS Thạch Quảng, Tiểu học lấy trên Google Maps; THPT dời từ mặt đường vào dãy nhà. THCS, THPT mới là khối nhà theo ảnh vệ tinh. Không phải dựng lại xã.
- Mỗi trò một gói mã: dạo xã 536 KB, PickGunny và Ném còn 408 KB, trước đây chung 610 KB.
- Đã thử tách phần chung bằng `splitting` của esbuild rồi bỏ: mã chạy kiểu module là nghiêm ngặt, một chỗ gán vào thuộc tính chỉ đọc thành lỗi làm PickGunny không mở được. Bài `shooter-online` bắt được.
- Bài thử mới `npm run test:home`.

## Đưa lên web, sửa nút "Vào phòng" (01/01/2027)

- Đưa `fec4802` lên web trưa 01/01/2027 theo lời người dùng: màn chính mới, chiêu gọn, PickGunny và Ném Còn mới, cùng các phần đã có sẵn trên `develop`.
- Kiểm trên trang thật thì lộ lỗi: người chưa có tên mở phòng đua, bấm "Vào phòng" không ăn. Ô tên dùng lớp `ten`, trùng nhãn tên nhân vật trong `style.css` (`pointer-events:none`). Nay là `hoi-ten`.
- Các bài thử cũ điền sẵn tên nên không thấy. `tests/app-mode.mjs` nay chạm thật vào nút này.

## PickGunny và Ném Còn: nét hơn, dễ điều khiển hơn (01/01/2027)

- Mờ vì cảnh chỉ vẽ 1066×600 rồi trình duyệt kéo giãn lên màn hình. Nay `shooter/sharpen.js` phóng to và làm rõ mép ở đúng số điểm ảnh của màn hình; ảnh biển hiệu cũng lấy bản rõ hơn. Trận đua dùng chung.
- Giá phải trả ở 1920×1080, Intel UHD 730: thêm chừng 0,5 đến 1,3 ms mỗi khung, đo một lượt xen kẽ cũ và mới. Máy đuối thì game tự bớt nét sớm hơn trước (18,8 thay cho 21 ms). Chưa đo trên điện thoại thật.
- Nhân vật PickGunny sáng hơn, có viền màu đội, dễ thấy từ xa.
- Điều khiển: đẩy tới là chạy luôn (Shift thành đi bộ); tâm nằm trên địch thì tay chậm lại; điện thoại thì tâm bám theo địch, nhích chậm để ngắm, vuốt nhanh để quay người; súng giật nhẹ hơn; rảnh tay thì tự nạp đạn trên mọi máy.
- Ảnh: `lam-lai-2027-01/net-hon.jpg`.

## Lạc Hồng: màn chính mới, lối chơi với mọi người, chiêu gọn và hết khựng (01/01/2027)

Người dùng chê màn chọn xấu, khó chọn, không thấy chỗ chơi với người khác, chiêu màu mè và chơi bị giật; muốn lấy điện thoại làm chính.

Đo bằng `tests/race-speed.mjs`: cả đoàn chạy sát nhau, ra chiêu liên tục, 1280×720, Intel UHD 730, chạy xen kẽ bản cũ (mức Nhẹ) và mới. Đây là máy bàn, chưa phải điện thoại thật.

| | Cũ | Mới |
|---|---|---|
| Phố trung tâm, một khung hình | 18,9 đến 20,0 ms | 16,0 |
| Khung chậm nhất | 149 đến 239 ms | 30 |
| Khung quá 33 ms | 3 đến 4 trong 480 | 0 |
| Lệnh vẽ | 544 | 325 |
| Số điểm ảnh | 896×503 | 1006×566, rồi làm nét lên 1280×720 |

- Khựng là do vật cưỡi tải xong sau lúc dựng sẵn, nên card đồ họa biên dịch ngay khi ra chiêu. Nay đợi tải xong rồi vẽ thử lúc đếm ngược.
- Chậm đều là do nhà và bụi cây xa hơn 400 m: chiếm hai phần ba số lệnh vẽ. Nay không vẽ nữa, mặt đất và núi vẫn vẽ.
- Chiêu trong trận đua: bỏ trận pháp, linh tượng, sóng và hạt phủ. Còn dấu đỏ có mép rõ trên mặt đường, vòng dưới chân người sắp dính, vật cưỡi và lồng trói. Xã và màn chọn tướng giữ hình cũ.
- Trận đua dùng chung bộ vẽ nhẹ với PickGunny, một mức cho mọi máy, bỏ nút đồ họa.
- Màn chính (`ui/home`): tướng 3D đứng giữa, thẻ đường có ảnh, nút lớn "Đua với máy" và "Chơi với mọi người". Nút thứ hai mở trang web để vào phòng; cần có mạng.
- Bản web: màn chọn chế độ là các thẻ ảnh, tên đã điền sẵn. Lúc đua: nút to hơn, chạm nửa phải màn hình là nhảy, bấm nhảy sớm vẫn được nhận. Cầm dọc chơi được luôn, chỉ nhắc nhỏ.

## PickGunny và Ném Còn: nhẹ hơn, màn vào chơi mới (01/01/2027)

Người dùng chê hình và hiệu ứng kém, bảng chọn rườm rà; muốn bỏ chọn đồ họa, mặc định mức nhẹ nhất. Máy đo: Intel UHD 730, 1280×720, 10 người cùng đánh, đo xen kẽ bản cũ và mới, lấy số giữa của ba lượt.

| Một khung hình | PickGunny trước | sau | Ném Còn trước | sau |
|---|---|---|---|---|
| Ngã ba | 23,7 ms | 18,2 | 24,0 ms | 15,6 |
| Phố bắc | 22,9 | 16,8 | 22,5 | 15,2 |
| Phố nam | 23,7 | 19,5 | 25,6 | 19,5 |
| Nhà trộm | 25,5 | 18,4 | 25,5 | 18,8 |
| Đi dọc phố | 19,8 | 13,3 | 20,7 | 13,5 |

- Số tam giác giảm hơn nửa (1,2 đến 1,35 triệu xuống 0,5 đến 0,6 triệu). Phần việc của bộ xử lý tăng chừng 1 ms mỗi khung. Cỡ điện thoại chưa có số sạch vì lúc đo máy bận.
- Bỏ nút đồ họa. Màn vào chơi là cảnh phố thật với hai nhân vật; chữ hướng dẫn thay bằng hình và biểu tượng. Sảnh, phòng, cài đặt, tạm dừng, kết quả theo một kiểu.
- Hiệu ứng mới: lửa nòng, tia lửa, vỏ đạn, vụ nổ, số sát thương, dấu hạ địch; ném còn trúng người lóe mạnh hơn.
- `tests/nem-con.mjs` xét ba trận máy đấu máy thay vì một: một trận lẻ có thể chỉ hạ 3 người. 36 trận mỗi bản: số lần hạ 212 (mới) và 214 (cũ).

## Phim giới thiệu bản dọc: vẽ lại 14 địa điểm, thêm ba cảnh văn hóa (01/01/2027)

- Người dùng chê các cảnh ngoài Thác Mây sơ sài. Nay mọi địa điểm đều là tranh vẽ theo đúng khung hình 3D của xã, rồi cho chuyển động; thêm bản nhà sàn, mâm cỗ, sạp chợ. Dài 2 phút 57 giây, nhạc viết dài thêm cho khớp.
- AI hay vẽ sai chữ biển, quốc kỳ, tượng: `compose.py` lấy lại những chỗ đó từ khung 3D và chỉnh theo ánh sáng của tranh (`compose.json`). Tranh có người thì xóa.
- Người dùng báo cảnh Ngã Ba sai: tranh AI bịa nhà cửa, góc máy lệch. Nay quay thẳng trong game đúng chỗ (`nga` trong `shots.js`, nắng `chieuPho` trong `light.mjs`), không dùng tranh.
- Người dùng muốn chốt bản dọc trước, bản ngang làm sau: các cảnh mới chưa có tranh ngang.
- Biển trạm y tế trong game bị dấu thập đè chữ: đã sửa.

## Tên tệp tiếng Anh, tách tệp dài (01/01/2027)

- Đổi tên 136 tệp có tên tiếng Việt: tướng (`wren`, `cliff`, `reef`, `anvil`, `opal`, `ward`, `rory`, `thorn`), biểu tượng 24 chiêu, cảnh (`town.js`, `lane-*.js`, `flower-garden.js`, `bike-shop.js`, `nail-shop.js`, `concrete-bridge.js`), tranh phim, `docs/new-year-songs/`. Bản một tệp dựng ra giống hệt từng byte trước và sau khi đổi. Mã bên trong (`trung-trac`, `hich`...) giữ nguyên vì máy người chơi đang lưu.
- Tách `mesh-packing.js` (thêm `packed-materials.js`, `block-visibility.js`) và `street-fronts.js` (thêm `street-plan.js`, `signboards.js`).
- Chưa đổi: `src/nem-con`, `tools/nem-con-people`, `models/nem-con`, vì đang có phiên khác sửa các tệp đó.
- Sửa lỗi: khi vẽ nóng máy, `post-processing.js` và `village/draw.js` trả lại cờ cũ nên 413 khối xã nằm ngoài tầm nhìn vẫn bị vẽ. Ngã tư từ 1,40 xuống 1,07 triệu tam giác, 895 xuống 682 lệnh vẽ.

## Giảm giật, chịu được đông người (01/01/2027)

Máy đo: Intel UHD 730, không card rời. Chưa đo trên điện thoại thật.

| | Trước | Sau |
|---|---|---|
| Đêm hội, trước sân khấu, mức Đẹp, 1280×720 | 76 ms một hình, 3,29 triệu tam giác | 60 ms, 2,07 triệu |
| Đêm hội, mức Mượt | chưa có | 26 đến 32 ms, 1,6 triệu |
| Ban ngày ở Ngã Ba, mức Mượt | 25 ms, 1,08 triệu | 14 ms, 0,59 triệu |
| Số người vào cùng lúc | 60 | 240 |
| Đứng giữa 200 người, cỡ điện thoại | không vào được | 17 ms một hình |
| 200 người cùng đi lại, máy chủ gửi | ước chừng 6,5 MB/s | 1,27 MB/s, 15% một nhân |
| Bộ nhớ khi tham quan, tính cả card đồ họa, cỡ điện thoại | khoảng 463 MB | khoảng 408 MB |

- Món nhỏ của xã trước gộp thành khối rộng gần 700 mét nên đứng đâu cũng vẽ gần hết. Giờ chia ô 48 đến 320 mét, riêng với món to (`graphics/mesh-packing.js`, `NHO`). Ảnh chụp 12 nơi trước và sau giống hệt nhau.
- Đêm hội có ba mức theo bậc chất lượng (`mucHoi` trong `concert/index.js`): khán giả ở xa dùng lưới thưa, người sau lưng máy quay không vẽ, sàn gương soi cách một hình hoặc tắt, quầng sáng tính ở cỡ nhỏ hơn, pháo hoa bớt nửa ở mức Mượt.
- Sửa lỗi máy rất yếu (trên 250 ms một hình) không bao giờ được giảm mức (`graphics/quality.js`).
- Mạng (`server/world.js`): ai đứng yên không gửi; 24 người gần nhất gửi 10 lần mỗi giây, người gần còn lại 2 lần, người ngoài 90 mét nửa lần; danh sách tên chỉ gửi phần thay đổi. `PHIEN_BAN` lên 8.
- 12 người gần nhất có hình đầy đủ, còn lại dùng hình đơn giản, một lệnh vẽ cho cả nhóm (`village/far-players.js`).
- Nút Đồ họa (Tự động, Mượt, Vừa, Đẹp) ngay trong xã.
- Rút kinh nghiệm: hàm con tạo trong `nap` của `baked/load.js` giữ lại cả tệp thô của ô nhà, tốn thêm 45 MB; để hàm ra ngoài. Trên máy đo, khâu tô điểm ảnh nặng hơn khâu tam giác, nên giảm độ nét mới là thứ bớt được nhiều nhất.
- Bài thử mới: `tools/tests/crowd.mjs` (đông người), `tools/tests/places.mjs` (chụp các địa điểm). `measure.mjs` thêm `xa`, `--muc`, `--net`.

## Phim giới thiệu: bỏ hết người, làm lại nước thác (01/01/2027)

- Người dùng chê người trong phim xấu và nước thác đè hình: bỏ hẳn người ở mọi cảnh, làm lại cách nước chảy; chỉ sửa phim, không sửa game.
- Mười lăm cảnh là tranh vẽ bằng AI ngay trên máy (không gửi gì lên mạng) rồi cho chuyển động (`picture.py`): núi, sông, thác, cầu tre, guồng nước, nhà sàn, cồng chiêng, thổ cẩm, quả còn, Vườn Hoa. Dòng cuối phim ghi rõ. Cổng, trường, bệnh viện, trụ sở giữ hình 3D để không sai công trình.
- Nước: tranh đứng yên, chỉ vệt sáng tối chạy theo đường nước rơi khai trong `pictures.json`, nên không còn hai lớp hình chồng nhau. Chín nàng tiên là chín đốm sáng.
- Rút kinh nghiệm: mặt nước xa phải giới hạn độ dày của gợn, không thì thành vạch ngang; hơi nước ở chân thác không được lấn qua cọc, guồng; đồ có cạnh thẳng (cầu, mái, xà cồng) phải làm mượt độ sâu bằng `mem`, không thì cong khi máy tiến gần; khung 3D có thảm đỏ, tường ô dưới gầm khiến AI vẽ nhà sàn thành nhà tường, nên nhà sàn phải sửa mái và gầm trong khung trước rồi mới vẽ, còn cảnh thổ cẩm vẽ thẳng từ lời tả.

## Tám anh hùng mang tên tiếng Anh ngắn (01/01/2027)

- Người dùng muốn tránh rắc rối pháp lý khi dùng tên nhân vật lịch sử, truyền thuyết; chọn đổi trọn bộ. **Đã đưa lên web** 00:52 ngày 01/01/2027 (bản `0413174`) theo lời người dùng.
- Tên cũ sang mới: Trưng Trắc → Wren, Sơn Tinh → Cliff, Lạc Long Quân → Reef, Thánh Gióng → Anvil, Âu Cơ → Opal, Lê Lợi → Ward, Nguyễn Huệ → Rory, Hưng Đạo → Thorn. Tài liệu cũ hơn vẫn dùng tên cũ.
- Viết lại cả tám danh hiệu và sự tích. Chiêu: Kén Ngọc, Ba Vầng Gươm, Mai Vàng, Lời Vàng, Bãi Cọc, Rồng Lửa; chữ vẽ trên cuộn giấy của Lời Vàng cũng đổi. Bẫy Cọc Bạch Đằng → Cọc Ngầm.
- Giữ nguyên hình, linh sủng, luật chiêu và mã bên trong (`trung-trac`, `hich`...): đổi mã thì người đang chơi mất nhân vật đã chọn.
- Chưa tra nhãn hiệu tám tên mới.

## Đêm hội Tết: phố sáng hơn, pháo hoa lớn hơn, tên địa danh nhỏ lại (31/12/2026)

- **Đã đưa lên web** khoảng 22:37 ngày 31/12/2026 (bản `d4a37ee`) theo lời người dùng, cùng phần đi hội ở mục dưới. Đủ tệp, vào đêm hội được, không lỗi.
- Người dùng chê đèn đường ít (muốn gấp 5), nhà tối, pháo hoa chưa đã mắt; tên địa danh to đè hết nhà khi nhìn từ trên cao. Chưa đưa lên web.
- Cột đèn 27 lên 160. Thêm hơn 1.200 ô cửa sáng trên tường thật. Pháo hoa to hơn, thêm năm kiểu, có vệt bay lên, bắn cả hai bên phố và sau lưng khán giả.
- Tên địa danh khi nhìn từ trên cao: một chấm và chữ 11 px (trước 15 px, có khung), tự né nhau, hết chỗ thì chỉ còn chấm. Tên hiện lúc đi tới nơi cũng nhỏ lại.
- Độ mượt đứng trước sân khấu lúc giao thừa, Intel UHD 730, 1280×720: 107 xuống 78 ms một hình, nhờ sàn gương thôi soi đám đông và hiệu ứng lóa tính ở nửa cỡ. **Vẫn chậm**, ban ngày ở đây chỉ chừng 22 ms.
- `npm run test` kẹt ở cảnh 1 khi mở ba thẻ cùng lúc; bản đã lên web cũng kẹt y vậy. Chạy riêng cảnh 1 thì đường 1 và 2 về đích đúng số nhịp như bản cũ.

## Đêm hội Tết: đi hội ngay trong xã (31/12/2026)

- Người dùng báo bản trước sai ý: phải đi lại, tương tác và xem diễn ngay trên bản đồ thật, không phải một màn xem riêng. Màn xem theo góc máy giữ lại làm phần thêm. Chưa đưa lên web.
- Vào là đứng giữa đám đông trước sân khấu; đi bộ hoặc nhìn từ trên cao; lên được sân khấu; sáu động tác hưởng ứng, lời chúc trên đầu, bà con đi dạo, Ông Địa, đôi lân, trống hội, lì xì. Xem `CONCERT.md`.
- Lỗi đã gặp: `ui/controls.js` chặn mọi phím nên phím của đêm hội không ăn; người vào xã rồi đứng yên thì máy khác không thấy (chỗ đứng gửi trước tên), đã sửa ở `server/world.js`.
- Bộ nhớ khi đi hội 217 MB (đi xã ban ngày 165 MB). Bài thử `concert.mjs` chia hai phần chạy cùng lúc, thêm phần đi hội; `memory.mjs` thêm cảnh đêm hội.

## Đêm hội Tết 2027 ở Ngã Ba, ngày đêm theo giờ Việt Nam (31/12/2026)

- **Đã đưa lên web** 20:23 ngày 31/12/2026 (bản `0578faa`) theo lời người dùng. Đủ 438 tệp, tự lên đêm đúng giờ, vào màn xem và có nhạc, không lỗi.
- Bài thử ném còn báo hỏng ở ngưỡng "hơn 3 lượt hạ" (trận mẫu có đúng 3); bản trước đêm hội cũng ra y hệt, chưa sửa.
- Sân khấu giữa giao lộ với năm tiết mục, khán giả, pháo hoa, đèn đường dọc phố; màn xem có chín góc máy, chữ hát chạy theo nhạc, lời chúc và hưởng ứng chung cho mọi người đang xem. Xem `CONCERT.md`.
- Xã tự tối lúc 18 giờ, tự sáng lúc 6 giờ theo giờ Việt Nam; có nút đổi tay. Các màn thi đấu vẫn ban ngày. Ban ngày giữ đúng từng số ánh sáng như trước.
- Nhạc: ban đầu người dùng muốn nghe duyệt trước, sau đổi ý cho ghép tạm và chỉnh sau, chọn kiểu remix. Đã phối lại năm bài theo nhịp sàn nhảy pha trống hội.
- Khán giả thưa đi và chỉ vẽ đồ cầm tay của người có cầm: cả cảnh sân khấu 2,0 triệu tam giác xuống 1,6 triệu.
- Lỗi đã gặp: biến `game.dem` là đồng hồ đếm ngược của trận đua, nên đêm hội dùng `game.tet`. Cắt dây điện, mái che cần bật `localClippingEnabled`.
- Đã sửa bài thử chung (`browser.mjs`) đặt giờ giả 12 giờ trưa, để chạy ban đêm vẫn ra như nhau.

## Nhẹ hơn khi tải và khi vẽ, cách chơi giữ nguyên (31/12/2026)

- Trước đó, chiều cùng ngày, bản `e884f5c` đã đưa lên web: ném còn, PickGunny qua mạng, nhà thờ, trụ sở xã, Thác Mây, Vườn Hoa Doanh Thu.
- Người dùng muốn nhẹ và nhanh gấp 100 lần mà không đổi logic. Không làm được mức đó nếu giữ nguyên hình; số thật đo được:
  - Khách tham quan tải 16,9 MB xuống **11,8 MB**. Tám anh hùng chỉ tải khi người chơi mở màn tạo nhân vật hoặc vào xã; ai xuất hiện trước đó thì tải riêng người đó.
  - Thư mục bản web 43,8 MB xuống **34,0 MB**: tệp js, json, hero, model nén brotli mức cao nhất ngay lúc dựng, máy chủ khỏi nén lại mỗi lần thức dậy. Đổi lại, lần dựng đầu chừng một phút, các lần sau vài giây.
  - Card vẽ nhanh hơn 4 đến 11% (Intel UHD 730: ngã ba 21,9 xuống 21,1 ms, dốc xa 14,0 xuống 12,9, Thạch Lâm 8,8 xuống 7,8): tấm vẽ trung gian dùng 32 bit mỗi điểm ảnh thay vì 64. Hình lệch nhiều nhất 4 trên 255, mắt không thấy.
- Đã thử mà không lợi nên bỏ: xếp gần trước, vẽ trước độ sâu, bỏ vân nổi, bỏ bóng, bỏ ánh sáng môi trường; lọc hiệu số trước khi nén.
- Đo lại: `node tools/tests/speed.mjs`.

## Bốn nhân vật chibi cho ném còn; Truy Kích đổi tên thành PickGunny (31/12/2026)

- Người dùng duyệt mẫu bé gái rồi yêu cầu làm nhẹ, dựng ba người còn lại, đưa vào game. Cách làm: `NEM-CON.md`.
- Mẫu duyệt nặng 5,8 MB, 68 nghìn tam giác; bản trong game 1,3 đến 1,5 MB, 21 đến 26 nghìn, đứng xa còn 9 nghìn. Bốn người cũ và mã dựng họ đã bỏ.
- Vùng trúng đòn đổi theo dáng mới (đầu to, thân thấp).
- Đo lại thấy Xanh thắng 26 trên 36 trận. Không phải do vùng trúng mới (trả về cách cũ còn lệch hơn: 30 trên 36), cũng không do chỗ xuất phát; khi đo 18 đều thì bản đồ còn khác. Đã tăng sức và tốc độ còn, Pháo Hoa của Đỏ, giảm Khiên Sen, Màn Sương, Còn Gió của Xanh: 72 trận, Đỏ 40, Xanh 32.
- Bài thử ném còn cho thử Mưa Còn tối đa 3 lần: còn rơi ngẫu nhiên, đo 60 lần có 4 lần không trúng ai.
- Tên hiển thị "Truy Kích" thành **PickGunny** ở menu, màn chờ, lời mời vào phòng, chú thích mã và tài liệu. Các mục cũ dưới đây giữ tên cũ. Địa chỉ và mã phòng không đổi.

## Nhà thờ Giáo điểm Thạch Quảng (31/12/2026)

- Người dùng báo thiếu nhà thờ ở ngã ba trường Tiểu học. Dựng mới (`stage-1/church.js`): nhà thờ hình chữ thập dài 32 m, rộng 10 m, cánh ngang 17 m, quay mặt về nam; nhà xứ, nhà sinh hoạt, sân, tường rào, cổng, ngõ vào từ ngã ba, biệt thự, sân thể thao và nhà dân xung quanh.
- Tên theo Google Maps: Nhà thờ Giáo Điểm Thạch Quảng (gp. Thanh Hoá), thôn Quảng Tân. Ghim trên Google đặt lệch ra dãy cửa hàng, vị trí đúng là theo ảnh vệ tinh người dùng gửi: 20,2803 B, 105,5232 Đ. Không tìm được năm xây hay thông tin khác trên mạng nên không ghi.
- Vị trí và mái theo ảnh vệ tinh 25/6/2026, mặt trước theo hai ảnh khách chụp 11/2024. **Phần đoán**: hai bên hông, tường sau, nhà xứ, cổng, mặt trước nhà dân; ngõ vào bị cây che một phần. Tranh trong ba khung tròn chỉ vẽ phỏng.
- Ki-ốt trắng ở đầu ngõ từng đặt lệch khoảng 10 m, chắn đúng lối vào nhà thờ: đã dời về chỗ thật.
- Căn đó là **Tiệm nail Trang Hyn** (người dùng khoanh trên ảnh vệ tinh), dựng lại chi tiết ở `common/trang-hyn-shop.js` và thêm vào bản đồ. Theo ảnh đường phố 7/2024: tường trắng, cửa cuốn kem, mái hiên viền sọc, thềm gạch đỏ, bồn cây, đèn lồng, cổng xanh. Ảnh đó chụp lúc đóng cửa, chưa có biển, nên biển hiệu, tranh dán và đồ trong tiệm là phần đoán.
- Sửa góc ngõ theo góp ý của người dùng (nhà đè vào đường): cửa hàng Dũng Giang ra đúng mép đường, đúng hướng; nhà lớn mái bằng phía sau lùi vào trong khoảng 15 m; thêm kho tôn dọc ngõ, bỏ hai quán mái xanh không có thật; tim ngõ, cây, cột điện đặt lại. Đo bằng vệ tinh và hướng nhìn trong ảnh đường phố 7/2024 chụp từ 20,2792139 B, 105,523046 Đ. Mặt tiền nhà lớn là phần đoán.
- Bản đồ có thêm "Nhà thờ Giáo điểm Thạch Quảng" để tới nhanh. Người chơi đi bộ được từ ngã ba lên tới hiên nhà thờ.

## Trụ sở xã, Thác Mây và phim giới thiệu Thạch Quảng (31/12/2026)

- Dựng mới **UBND xã Thạch Quảng** (`stage-1/commune-hq.js`) theo ảnh vệ tinh 2026 và ảnh khách chụp 4/2026: nhà chính hai tầng, nhà một cửa, nhà văn hóa xã, sân gạch, bồn hoa, cột cờ. Chữ trên băng rôn trong ảnh không đọc được nên viết câu chung.
- UBND Thạch Lâm cũ, trạm y tế, bệnh viện có thêm bồn hoa, cây cảnh, hàng rào. Các điểm này nằm xa đường xe nên từng bị lược chi tiết: nay khai trong `LOI_DIA_DANH` (`real-places.js`).
- Thác Mây: đá vàng nâu có mạch rủ, nước chia dải, hồ xanh ngọc, thêm sương. **Cổng tre, giàn cồng chiêng, cây còn, khung dệt, bè, đèn lồng, luống hoa trong `waterfall-decor.js` là phần game bày thêm**, không chép từ ảnh thật.
- Phim giới thiệu 2 phút 38 giây, 30 cảnh, có bản ngang và bản dọc cho điện thoại, chữ ký Pickgunny, quay từ chính bản đồ này: `tools/film/` (cách làm trong `STRUCTURE.md`), tệp ra `docs/videos/`, chỉ giữ trên máy. Nhạc tự soạn bằng `music.py`. Truyện chín nàng tiên theo Sở Văn hóa, Thể thao và Du lịch Thanh Hóa (svhttdl.thanhhoa.gov.vn, bài 30/10/2020 và 18/04/2025), Cục Du lịch Quốc gia (csdl.vietnamtourism.gov.vn/dest/?item=1016), Báo Thanh Niên 27/01/2020; không nêu chiều cao thác và tỷ lệ người Mường vì các nguồn khác nhau.
- **Vườn Hoa Doanh Thu** (thôn Nội Thành, Thạch Lâm cũ): `stage-1/doanh-thu-garden.js`, số liệu ở `data/doanh-thu-garden.js`. Hàng chòi, đường, suối, đập tràn đặt theo ảnh vệ tinh; cổng tre, đu quấn vải đỏ, cầu đỏ, cây hoa giả, bè tre, bàn đỏ theo ảnh khách chụp 2022 và 2023. Chỗ đứng của các món nhỏ là ước chừng, quầy mái đỏ là phỏng theo mái thấy từ trên cao. Suối đoạn này nới rộng, đổi màu xanh ngọc.
- Phim thêm vùng Thạch Lâm cũ (trụ sở, trường THCS, vườn hoa), bến xe, trường Tiểu học, bệnh viện, phòng khám 115. Trường THPT chưa có hình riêng trong game nên không đưa vào.
- Đền Vực Cả, Giếng Rồng, khu sinh thái Thạch Lâm: không tìm được ảnh nên để nguyên, không bịa.

## Màn mới "Đại Chiến Ném Còn" (31/12/2026)

- Người dùng muốn thay súng để nhẹ rủi ro pháp lý: giữ nguyên luật, bản đồ, cách đi lại của Truy Kích, chỉ đổi nhân vật và đòn đánh, làm thành một màn riêng. Phần súng để nguyên, xóa sau.
- Hai đội, sáu chiêu, tụ lực, bắt còn. Luật và tệp: `NEM-CON.md`. Bốn nhân vật mới, bốn tranh thiết kế trong `docs/nem-con/`.
- Lần đo đầu Đội Xanh thắng 20 trên 30 trận máy đấu máy. Tăng sức ném và Pháo Hoa của Đỏ, giảm Còn Gió và hồi máu trong sương của Xanh: còn 18 đều trên 36 trận.
- Bộ nhớ 129 MB, mức cho phép 130. So tám trận đấu súng cùng hạt ngẫu nhiên khi có và không có màn mới: giống hệt nhau.
- Trong `test:shooter`, trận máy đấu máy thỉnh thoảng chỉ hạ 3 người nên báo hỏng (bài đòi hơn 3); chạy lại thì đạt.

## Dốc phía nam Ngã Ba, chợ, trạm y tế, bệnh viện, phòng khám (31/12/2026)

- "Ngã tư" đổi thành **Ngã Ba** ở mọi chữ người chơi thấy, theo tên dân địa phương gọi. Trong chú thích mã và tài liệu cũ vẫn còn chữ "ngã tư", là cùng một chỗ.
- Nhà trên dốc bị kê trên bệ cao 2 tới 3 m: số đo độ cao từ vệ tinh nhô thành gò hai bên đường, còn ngoài đời nền nhà gần ngang mặt đường. Nay đất đoạn 385 tới 905 m phía nam đi theo mặt đường tới sau lưng nhà mới thoải ra (`datDoc` trong `stage-1/terrain.js`).
- Dựng lại hai bên đường từ nhà hàng Sơn Xinh tới bến xe: 47 mục nhà mặt đường, 13 nhà lùi phía sau, cây, sân, hàng rào, hộ lan. Trong đó có Sơn Xinh, Lý Linh, Phố Đêm, giặt là Năm Hoa. Nguồn để nhìn: ảnh đường phố 8/2025 và 7/2024, ảnh người dùng gửi. Vài biển bị cây che nên chữ là đoán, ghi `doan` trong bảng.
- Dựng tay Chợ Thạch Quảng (cổng và lối vào theo ảnh khách chụp 3 và 4/2025), Trạm y tế xã (cổng sát đường 8/2025, nhà chính 1/2024), Phòng khám 115 Hà Nội (7/2024 và 7/2025). **Bệnh viện Thạch Quảng chưa có ảnh chụp gần nào trên Google**: vị trí, khối nhà, màu mái theo vệ tinh, mặt trước và biển là đoán.
- Bản đồ có thêm chín nơi. Người dùng không muốn tấm biển trắng vì che bản đồ, nên mọi nơi, cả Trịnh Tình, đều là chấm và tên (bản đồ lớn, bản đồ góc, nhìn từ trên cao). Tên vướng nhau thì ghi sang trái hoặc lệch lên xuống, vẫn vướng thì chỉ còn chấm, phóng to mới hiện.
- Đã đo lại chỗ nấp cho máy chủ (bản đồ 1 từ 133 lên 163 chỗ). `export-cover-spots.mjs` nay mở trang qua máy chủ, vì mở thẳng từ tệp thì không tải được cảnh.
- **Đã đưa lên web** 13:54 ngày 31/12/2026 (bản `07e709a`) theo lời người dùng. Đủ 413 tệp, vào xã được, không lỗi.

## Đấu súng qua mạng: bốn phòng, sẵn sàng, ghép nhanh (31/12/2026)

- Người dùng chốt: bốn phòng có sẵn kèm mã, hiện số người, mọi người sẵn sàng thì đội trưởng bắt đầu, đủ 8 người đang tìm thì ghép vào một trận. Luật và cách hoạt động: `SHOOTER.md`.
- Phần đặt vật chắn tách khỏi phần hình để máy chủ dùng được. So với cách cũ: 629/629 vật đứng đúng chỗ.
- Bài thử mới `test:shooter-online` bắt được và đã sửa: đứng lệch khi máy chủ báo lại cùng một nhịp, và nhân vật nhảy 24 m ở khung hình đầu sau khi nối lại.
- Bộ nhớ đấu súng 129 MB, sát mức cho phép 130.

## Đấu súng: nút Bỏ trận bấm không ăn (31/12/2026)

- Nút Bỏ trận và dòng chữ báo vòng bo cùng mang id `bs-bo`, nên lệnh bỏ trận gắn nhầm vào dòng chữ. Hỏng trên mọi máy từ khi có vòng bo. Nút nay là `bs-thoat`.
- Máy tính: chuột bị khóa trong trận nên không bấm được nút Dừng, chữ trên nút nay ghi "Dừng (Esc)".
- `test:shooter` nay bấm thật vào Dừng rồi Bỏ trận, cả máy tính lẫn điện thoại giả lập, và báo hỏng nếu hai phần tử trùng id.

## Lời nhắc cho iPhone, cảnh không phủ hết màn hình, video hướng dẫn (31/12/2026)

- iOS mới giấu nút thêm vào màn hình chính sau "Xem thêm" (View More) trong bảng Chia sẻ, người dùng không tìm ra. Lời nhắc trong game nay ghi đủ bước này.
- Ảnh chụp Safari của người dùng: cảnh 3D chỉ phủ một phần màn hình. Đoán là Safari báo đổi cỡ lúc thanh địa chỉ còn đang trượt. Nay mỗi giây so lại cỡ khung vẽ, lệch thì sửa. Chưa thử được trên iPhone thật.
- Video hướng dẫn ba cách: `docs/videos/fullscreen-guide.mp4`, chỉ nằm trên máy người dùng, không đưa vào git.
- Đưa lên web sáng 31/12/2026 theo lời người dùng.

## Chơi trọn màn hình trên điện thoại (31/12/2026)

- Người dùng báo thanh địa chỉ chiếm chỗ. Trước đây chỉ mở toàn màn hình khi vào phòng đua hoặc bắt đầu chạy; tải lại trang là trình duyệt tự thoát, và chỉ mở lại khi đang trong trận đua.
- Nay chạm vào là mở, ở mọi chế độ, kể cả lúc đang tải. Đua và đấu súng thì xin xoay ngang; đi trong xã thì không ép. Đã bấm "Thu nhỏ lại" thì thôi tới khi đóng thẻ.
- Thêm được vào màn hình chính, mở ra không có thanh địa chỉ. Màn chọn chế độ có lời nhắc, tắt được. iPhone không cho trang tự mở toàn màn hình nên chỉ có cách này.
- Chỉ có ở bản web; `game.html` không đổi. Bài thử: `test:app`. Chưa thử trên điện thoại thật.

## Đấu súng: xe hết mắc, khe hẹp đi và bắn lọt, đánh tới khi một đội chết hết (30/12/2026)

- Người chơi báo xe mắc, không lùi không tiến được. Dựng lại được: chạm vật thì cả bước đi lẫn bước quay bị hủy, nên đâm vào vật rồi vừa tiến vừa bẻ lái là kẹt cả 524/524 lần, 34 lần thử cả năm cách đều kẹt. Hai xe chạm nhau còn bị hãm mỗi khung hình.
- Nay xe chạm vật thì bị đẩy ra rồi trượt tiếp, xoay được tại chỗ, 1,8 giây không nhích thì được nhấc sang chỗ trống. Bài thử: 76 lần đâm, không lần nào kẹt hẳn. Lái dọc 12 con đường: trước 7 đường bị chôn chân.
- Lái dễ hơn: lùi nhanh hơn, quẹo gắt hơn, máy quay về sau xe sớm hơn; trên điện thoại đẩy cần chếch vẫn đủ ga. Vật chắn ở đường nhỏ lùi xa lối xe.
- Khe rộng nửa mét trên bản đồ: đi lọt từ 0/30 lên 26/29. Khe hẹp hơn mức đo của bản đồ nền thì vẫn bít.
- Vòng bo dừng ở 110 m, không thu về 0 nữa. Sửa luôn lỗi bán kính bo thành NaN khi đứng yên.

## Đấu súng làm lại thành "Truy Kích" (30/12/2026; lúc đầu tên là "Vòng bo Ngã Tư")

- Bỏ luật giành năm điểm và súng lục. Nay: vòng bo thu về ngã tư, mỗi người một mạng, thùng tiếp tế, năm mẫu ô tô lái được. Luật và tệp: `SHOOTER.md`.
- Khu chơi từ một dải phố 700 m thành hình tròn bán kính 476 m, đi bộ được mọi chỗ không phải nhà, tường, gốc cây. Thêm bốn đường đất theo nét người dùng vẽ; hai đường có đoạn ngõ hẹp xe không lọt nên thêm hai nhánh cho xe. Đường Đông Ngoài ra Vòng Đông sớm hơn nét vẽ vì phía dưới là tường trường học.
- Máy bắn máy chỉ bằng 0,42 sát thương (`MAY_MAY`): để nguyên thì trận tàn ngay lần chạm mặt đầu.
- Lỗi đã gặp: máy lùi xe mãi khi kẹt hai đầu, sửa bằng mốc 5 giây không nhích thì bỏ xe.
- Kiểm tra: `test:shooter`, `tracks`, `skills` đạt; `test:memory` đạt, đấu súng 130 MB, đúng bằng mức cho phép (mức cũ 94).

## Luật nhắm mới của chiêu đua, bớt giật khi đông người ra chiêu (30/12/2026)

- Trước: không trúng đồng đội; chiêu đuổi chỉ nhắm người phía trước và trúng cả nhóm cách mục tiêu 6 m.
- Nay trúng cả đồng đội, phạm vi rộng gấp rưỡi. Chiêu 2 trói một người gần nhất, trước hay sau. Chiêu 1 chặn cả hai phía, người xa dính trước; không có ai trong phạm vi thì rơi trước mặt người gần nhất. Con số ở `HERO-PLAN.md` mục 3. Khiên, miễn chiêu 3 giây, thời gian hồi giữ nguyên.
- Vòng dưới chân: một vòng là sẽ bị làm chậm, thêm vòng nhỏ là sẽ bị trói. Máy chỉ nhắm đối thủ, và khoan ra Thuận Thiên hay chiêu sóng khi người thật vừa dính chiêu đứng trong tầm.
- **Giật khi đông người ra chiêu**: vẽ hiệu ứng chỉ tốn khoảng 1 ms mỗi khung. Khựng là vì mã tô được chuẩn bị sẵn cho màn hình, trong khi mức Vừa và Đẹp vẽ vào tấm đệm, nên lúc tung chiêu phải làm lại; tranh linh thú cũng lúc đó mới chép lên card. Nay mọi hình chiêu được vẽ thử một khung, thu cực nhỏ, trong lúc đếm ngược. Sáu người cùng ra chiêu lần đầu: khung tệ nhất 80 ms còn 20 ms, bằng lúc không ai ra chiêu (Intel UHD 750).
- Chiêu của người khác: nhiều nhất ba hình đầy đủ, càng đông càng ít hạt, từ ba chiêu một lúc thì bỏ linh tượng của họ; không vẽ hình nằm hẳn sau máy quay. Khung hình quá 25 ms thì bớt thêm một nấc, dưới 19 ms thì trả về. Lệnh vẽ thêm vì chiêu giảm khoảng một phần ba.

## Dọn mã, đổi tên tệp và thư mục sang tiếng Anh (30/12/2026)

- Người dùng duyệt bước 1 đến 4 của `CLEANUP-PLAN.md`. Luật chơi, hình và chữ trong game không đổi.
- Bỏ `game/legacy` và nguồn hình đấu súng khỏi `develop` (nguồn hình sang nhánh `nguon-hinh`, thư mục `fighters/`). Bỏ khai báo thừa; hình dựng ra rồi vứt thay bằng `canh.boQuaSo(n)` để cây cối không đổi chỗ.
- Tên cũ → mới: `thiet-ke/` → `art-source/`; skill `dung-hinh-3d` → `build-3d-models`; đuôi `.linh` → `.model`, `.khu` → `.chunk`; cờ `--mang` → `--online`; biến `CONG` → `PORT`, `TRINH_DUYET` → `BROWSER_PATH`; `/tinh-trang` → `/status` (địa chỉ cũ vẫn chạy). Bảng đủ: `CLEANUP-PLAN.md`.
- Cách chứng minh cảnh không đổi: dựng sẵn lại xã rồi so mã nội dung từng tệp với bản dựng từ mã cũ. Vài tệp ảnh và tệp đầu mục tự đổi mỗi lần dựng dù mã giữ nguyên, phải dựng mã cũ hai lần để biết là tệp nào.

## Ghép mặt mũ mới, quán Trịnh Tình với bản v1.0.0 (30/12/2026)

- `develop` đã có cả hai phía: đấu súng, chơi mượt, ngõ bê tông, dãy phố thật, nhà văn hóa, và mặt mũ mới của tám anh hùng, quán Trịnh Tình. Quán nằm đúng chỗ dãy phố mới chừa ra (mét -7,7 tới -18,7 phía đông). Đã dựng sẵn lại xã.
- **Đã đưa lên web** 21:29 ngày 30/12/2026 (bản `dce7d31`) theo lời người dùng để thử, từ `dev/release/v1.0.0` qua `chuan-bi-render`. Đủ 409 tệp, vào xã được, không lỗi.
- Kiểm tra trên Ubuntu (i7-6700T): `skills`, `online`, `shooter`, `memory` đạt; `tracks` đạt khi chạy cảnh 1 riêng (mở cả ba cảnh cùng lúc thì cảnh 1 quá hạn 2 phút vì máy chậm; mở một mình 35 giây, bằng bản trước khi ghép). `mobile`, `flow` chưa chạy.

## Bản gộp để nghiệm thu (30/12/2026, nhánh `nghiem-thu-tong`, chờ người dùng thử)

- Gộp ba việc bên dưới: ngõ 100 m (`nhanh-thu-4`), chơi mượt trên điện thoại (`nghiem-thu-muot-dien-thoai`), đấu súng (`nghiem-thu-dau-sung`). Hai nhánh sau là bản chụp phần chưa commit ở `nhe-dien-thoai` và `develop`; ai làm tiếp ở hai nơi đó thì phải gộp lại.
- Tiếng nền làng quê chỉ còn một bên phát (`race/core/soundscape.js`); bảng Âm thanh (`village/music`) bật tắt nó qua `game.imNen`. Nhạc đi qua `game.loa`.
- Bỏ xe máy đứng giữa cầu Quảng Công theo lời người dùng.
- Nguồn hình đấu súng ở `fighters/` trên nhánh `nguon-hinh`. **Đang ở bước thử bản v1.0.0** theo `docs/TEST-PLAN.md`; người dùng chốt thử xong mới triển khai chuẩn theo `docs/DEPLOYMENT.md`.
- Mở trên máy: `npm run play-online` trong `game/`. Các nhánh và thư mục tạm lúc nghiệm thu đã dọn, lịch sử nằm trong nhánh phát hành.
- **Đã đưa lên web** 18:02 ngày 30/12/2026 (bản `1bda653`) theo lời người dùng; nhánh phát hành là `dev/release/v1.0.0`, đã ghép vào `chuan-bi-render`. Chưa ghép về `develop`. Các dòng "chưa đưa lên web" ở ba mục dưới ghi trước lần này.

## Nhánh thứ 4 của ngã tư: ngõ bê tông phía tây (30/12/2026, nhánh `nhanh-thu-4`, chờ người dùng xem)

- Lúc đầu người dùng muốn 200 m, sau chốt **chỉ 100 m** tính từ ngã tư. Tách từ `develop` ở `cb809d0`; chưa ghép về, chưa đưa lên web.
- Đã dựng: mặt ngõ bê tông, quán nhỏ mái tôn, nhà hai tầng có cổng mái ngói, tường gạch, trạm và cột phát sóng dây néo, nhà mái xanh có cổng sắt ở mét thứ 100, cột điện, chuối, mía, tre. Sửa hai nhà ở góc ngõ: thêm cửa sổ bên hông, nhà phía bắc xoay theo ngõ.
- Tim ngõ trên bản đồ lệch chỗ thật tới gần 8 m, đã chỉnh theo vị trí ảnh đường phố, khớp vệ tinh.
- Nguồn: đầu ngõ có ảnh 8/2025 và 7/2024; **trong ngõ Google chỉ có ảnh 9/2017**, nên dùng vệ tinh 2026 để biết nhà nào mới.
- Ước đoán: mặt trước nhà mái xanh (màu theo nhà năm 2017), hai bên hông nhà hai tầng, hai nhà ngói phía sau, chiều cao cột phát sóng (chừng 55 m), chữ trên biển quán bị cây che nên để mảng màu.

## Chơi mượt trên điện thoại (30/12/2026, nhánh `nhe-dien-thoai`, chờ người dùng thử)

- Người dùng yêu cầu nhánh riêng cho việc này; tách từ `develop` ở `cb809d0`. Chưa ghép về, chưa đưa lên web.
- Đo trận 14 máy ở Phố trung tâm, giả lập điện thoại trên i3-12100 (card UHD 730), hình mỗi giây, bản cũ → mới: tầm trung (bộ xử lý chậm 3 lần) 16-23 → 44-48; yếu, 4 GB (chậm 6 lần) 8-12 → 18-20. Lần khựng dài nhất ở máy yếu 617 → 167 ms. PC như cũ.
- Lượt vẽ mỗi hình 987 → khoảng 330, tam giác 1,26 → 0,56 triệu.
- Đã làm: vải tính theo khoảng cách, tấm đất thưa ở xa, ẩn nhà quá xa, bảng tên không bắt xếp lại trang, hình chiêu dựng dồn lúc đếm ngược. Cách làm: `STRUCTURE.md`, mục Giữ cho mượt trên điện thoại.
- Sáu bài kiểm tra đều đạt. **Chưa thử trên điện thoại thật.**
- Còn lại: máy yếu chưa tới 30 hình mỗi giây (phần lớn thời gian nằm ở lệnh vẽ); bộ nhớ và thời gian vào xã gần như chưa đổi; tự chỉnh đồ họa vẫn giảm độ nét dù nghẽn ở bộ xử lý; trang xem bản đồ phẳng chưa làm.

## Hiệu ứng gọn, phòng 8 người, âm thanh (30/12/2026, nhánh `nhe-dien-thoai`, chờ người dùng thử)

- **Người dùng chốt:** tối đa 8 người chơi (trước là 14), không trùng nhân vật, ai chọn trước thì được, tướng đã có người chọn thì mờ đi. Hiểu là vẫn hai đội, 4 đấu 4.
- Vào phòng mà tướng của mình đã có người giữ thì máy chủ cho tạm một tướng còn trống và báo. Ngoài phòng (đi trong xã) vẫn được trùng.
- **Hiệu ứng chiêu:** bỏ trời sầm, cột sáng, quầng loé, sét chớp, bớt vòng và hạt. Hình chiêu đơn giản (dùng khi đông) bỏ que màu lớn và đĩa màu đặc, chỉ còn viền mảnh. Vùng trúng và luật không đổi. Lúc đông chiêu máy yếu nhẹ hơn khoảng 6%; được chủ yếu là dễ nhìn.
- **Âm thanh:** iPhone gạt im lặng thì mất tiếng trang web, nay báo cho máy đây là tiếng chính. Thêm 18 tiếng tính bằng công thức: bước chân, đáp đất, trống và chiêng xuất phát, sáu chất chiêu, trúng, trói, ngã, về đích, gió khi bay, tiếng làng quê, nhạc trống hội. **Chưa nghe trên iPhone thật**; bài thử chỉ đo được có sóng âm ra loa.

## Đấu súng, tách chế độ, nhạc tham quan (30/12/2026, chờ người dùng chơi thử)

- Làm ở worktree `.claude/worktrees/ban-sung` (nhánh `develop`), chưa commit, chưa lên web. Chưa ghép với phần đang làm ở nhánh `nhe-dien-thoai`; hai bên cùng sửa `network/client.js`, `network/lobby.js`, `village/baked/load.js`, `tests/flow.mjs`, `tests/mobile.mjs`. Bên đó cũng có tiếng nền riêng cho xã (`race/core/soundscape.js`): khi ghép phải bỏ bớt một bên để không chồng tiếng, và nối nhạc vào `game.loa`.
- Người dùng chốt: một bản đồ duy nhất, ba chế độ tách nhau, mỗi chế độ chỉ tải phần cần; đấu súng góc nhập vai có ống ngắm, dễ chơi trên điện thoại; nhạc tham quan nhẹ hơn, có nhạc Tết đổi bài liên tục, tắt riêng nhạc và tiếng nền.
- Nhạc Tết hiện là bốn bài tự soạn. Người dùng muốn bài đang nổi: cần tệp được phép dùng, bỏ vào `game/src/music`.
- Chưa làm: đấu súng qua mạng; thử trên điện thoại thật; các đường đua ngoài phố trung tâm vẫn tự dựng cảnh riêng.

## Trung tâm Thạch Quảng theo ảnh thật (30/12/2026, chờ người dùng xem)

- Người dùng muốn khu bán kính 1 km quanh ngã tư đúng nhà và đường ngoài đời.
- Đã dựng: nhà văn hóa Thôn Phố; 90 mục nhà mặt đường (biển hiệu, màu, cửa, mái, đồ bày) và 13 nhà lùi phía sau. Phủ từ khoảng 230 m phía nam tới 390 m phía bắc ngã tư. Khối nhà trên bản đồ nằm giữa ruộng, sân trống đã bỏ.
- Nguồn để nhìn và đo: ảnh đường phố 7/2024 (cả tuyến), 8/2025 (vài đoạn sát ngã tư, có WinMart+ mới), vệ tinh 2026. Không đưa ảnh vào game, không chép số điện thoại.
- Đường lấy từ bản đồ, chồng lên ảnh vệ tinh thấy lệch không quá vài mét nên giữ nguyên.
- Chỗ ước đoán: mục có `doan` trong bảng (chữ bị cây che, mặt nhà chỉ thấy từ trên cao). Từ 390 m tới 1 km và các ngõ bên trong: nhà theo khối trên bản đồ, mặt nhà tự sinh.
- Sửa một nhà: sửa dòng của nó trong `data/street-fronts.js`, `npm run build`, chụp bằng `tests/view.mjs` để so, rồi `npm run bake`.

**Làm đẹp tám nhân vật (mặt và mũ đã xong cả tám, chờ duyệt ảnh; còn vết rách Âu Cơ, Lê Lợi):** `HERO-BEAUTY-PLAN.md`.

**Kế hoạch đăng nhập bằng Facebook, chờ người dùng duyệt:** `FACEBOOK-LOGIN-PLAN.md`.

## Linh sủng mới cho chiêu tăng tốc (29/12/2026, xong)

Trưng Trắc: phượng lửa. Sơn Tinh: voi chín ngà (trước là đỉnh núi bay). Lạc Long Quân: rồng nước. Thánh Gióng: ngựa sắt. Âu Cơ: hạc ngọc. Lê Lợi: đứng trên Rùa Vàng, bốn gươm hộ hai bên (trước là đứng trên gươm). Nguyễn Huệ: hổ lửa. Hưng Đạo: rồng lửa có cánh.

- Phượng và hạc: thân và đầu làm riêng rồi ghép (`ghep` trong skill `build-3d-models`). Đầu hạc dựng bằng mã (`dau_hac.py` ở nhánh `nguon-hinh`).
- Rồng (người dùng chọn tranh ngày 29/12/2026, chê bản cũ giống con sâu): rồng có cánh, dựng cả con thành một khối `dragon.model`. Tranh gốc có năm chân, đã bỏ chân trước giơ lên. Hưng Đạo giữ màu tranh, Lạc Long Quân nhuộm xanh bằng `da`, `bom` trong `effects/mounts.js`. Người dùng còn gửi ảnh tượng rồng đồng thời Nguyễn làm mẫu, sau đó chọn con có cánh; ảnh tượng chỉ có trên máy cũ vì không rõ tác giả.
- Hình vẽ bằng máy vẽ AI chạy tại chỗ; mặt khuất trong tranh là đoán.
- Sáu bài kiểm tra đều đạt với cả tám con; chơi chung 178 MB (được phép 220).

## Việc chờ người dùng quyết

- Đưa lên web: ngày 30/12/2026 đã deploy bản `dce7d31` (v1.0.0 thêm mặt mũ mới, quán Trịnh Tình), trước đó cùng ngày bản `1bda653` (v1.0.0); trước đó ngày 29/12/2026 bản `194a769` (giảm lượng tải, siêu nhẹ cho điện thoại 4 GB, sửa nút Rời trận) theo lời người dùng. Lần deploy sau vẫn phải hỏi trước.
- Tên Lạc Hồng: tìm trên mạng hai lượt không thấy game nào trùng tên. Đây không phải tra cứu nhãn hiệu; muốn chắc thì tra ở Cục Sở hữu trí tuệ (ipvietnam.gov.vn).

## Hình nhân vật: cả tám đã vào game bằng cách mới

Bản đầu (TripoSR) bị người dùng loại ngày 28/12/2026 vì khối quá thô. Cách mới dùng TripoSG (giấy phép MIT), rồi nắn khối và mặt theo ảnh mẫu.

- **Trưng Trắc: người dùng đã duyệt.** Bảy người còn lại làm theo cùng cách, duyệt ngày 29/12/2026.
- Ảnh so sánh: `art-source/mau-8/dung-3d/so-sanh/so-<id>.jpg` (đứng, bốn hướng) và `dong-tac-<id>.jpg` (chạy, nhảy, chiêu).
- Nguồn từng người: `art-source/mau-8/dung-3d/<id>/`; công cụ: `.claude/skills/build-3d-models/hero-tools/`. Cách làm: `docs/HEROES-3D.md`.
- **Bản 2 (người dùng duyệt ngày 29/12/2026):** màu đúng như ảnh, đứng đúng dáng ảnh mẫu, vẽ lại hai bên hông, mặt khiên và đầu búa; tóc và váy sau cắt từ tranh lưng thành lớp mềm. Ảnh lưng khi chạy: `so-sanh/lung-<id>.jpg`.
- Bài học: phải soi cỡ lớn đủ bốn hướng cạnh ảnh mẫu trước khi nói là đạt.

## Chiêu: vùng rộng hơn, hình kiểu tu tiên (người dùng duyệt ngày 29/12/2026)

- Chiêu nhắm người phía trước: tầm 20 → 32 m, trúng cả nhóm cách mục tiêu không quá 6 m. Sóng quanh mình: 8 → 15 m. Phủ đường: dài 8 → 15 m, rộng hơn. Thạch Hãm: đặt trước mặt đối thủ thay vì sau lưng mình, chỉ khi không có ai phía trước mới chặn phía sau.
- Số giây chậm, giữ chân, hồi chiêu giữ nguyên.
- **Nhảy không còn né được chiêu**, chỉ để qua bẫy (người dùng chốt ngày 29/12/2026). Chiêu đuổi và sóng chỉ khiên chắn được; mưa và Thạch Hãm thì chạy ra ngoài vùng.
- Người sẽ trúng có vòng ngắm dưới chân, nút chiêu sáng viền khi có mục tiêu.
- Mọi chiêu có thêm lớp hình chung ở `effects/aura.js`. Tranh linh thú vẽ mới bằng máy vẽ tại chỗ, không lấy hình trong phim. Tranh tướng quân bị loại (mũ kiểu Hy Lạp), Hưng Đạo dùng rồng vàng.
- Tăng tốc: ai cũng cưỡi vật bay riêng (`effects/mounts.js`): bản đang làm lại ở mục đầu trang. Chỉ là hình: tốc độ và luật nhảy, dính bẫy không đổi.

## Màn chọn tướng (29/12/2026, chờ người dùng duyệt)

- Màn tạo nhân vật của bản web làm lại thành màn chọn tướng: nhân vật 3D đứng trên bục trống đồng, sau lưng là linh thú và phông tranh riêng từng người. Kéo để xoay. Bấm một chiêu là nhân vật ra thử chiêu đó.
- Tên, danh hiệu, sự tích ngắn, ba chiêu ở bên trái; tám thẻ chân dung, ô tên và nút Vào xã ở bên phải. Điện thoại ngang và dọc có bố cục riêng.
- Thẻ chân dung cắt từ ảnh mẫu `art-source/mau-8`, dùng chung cho menu chơi đơn và phòng chờ.
- Bấm Quay lại thì giữ anh hùng cũ (trước đây đổi luôn dù chưa lưu).
- Tóc rời của Âu Cơ vá lại bằng `tools/hero/smooth-hair.py`; chạy lại `add-extras.py` cho Âu Cơ thì phải chạy tệp này sau.
- Ba phông nền vẽ bằng máy vẽ tại chỗ (`~/video-to-3d/draw.py`), năm phông còn lại ghép từ các tranh đó. 24 biểu tượng chiêu làm lại từ tranh linh thú. Mã ghép và tranh gốc: `art-source/chon-tuong/`.
- Máy vẽ có lúc cần hơn 13 GB bộ nhớ, làm đầy ổ C. Đừng chạy cùng lúc với trình duyệt hay các bài thử.

## Tải trang và vào cảnh nhanh hơn (29/12/2026)

- Bản web chia gói, chỉ tải phần cần. Cách chia và quy ước: `STRUCTURE.md`, mục Tải trang và Vào cảnh nhanh.
- Đo trên máy có card Intel UHD 750, trình duyệt sạch, trang vào xã: dữ liệu tải 8,3 → 2,7 MB; vào được sau 26,6 → 18,9 giây; mạng 10 Mbps 35,0 → 19,7 giây.
- Xem toàn cảnh đã vào hẳn thì bản cũ và mới như nhau, khoảng 60 hình mỗi giây trên máy này.
- Còn lại: trang xã chiếm khoảng 2,5 GB ở card đồ họa. Mở hai trang xã trên máy 16 GB có thể hết bộ nhớ, trình duyệt thu lại bộ vẽ 3D. `flow.mjs` vì vậy cho hai người vào lần lượt và dọn rác giữa hai lần.

## Điện thoại tải mãi không vào, chiêu chói mắt (29/12/2026)

- Nguyên nhân nhiều khả năng nhất: trang xã dùng quá nhiều bộ nhớ nên trình duyệt điện thoại tắt trang rồi mở lại. **Chưa thử trên điện thoại thật.**
- Trước đây trang tự tải lại không giới hạn mỗi khi mất bộ vẽ 3D, thành vòng tải mãi. Nay mỗi lần mất là một lần sập: lần sau vào mức nhẹ, ba lần liền thì dừng và báo (`canhBoVe` trong `graphics/device.js`). Đã thử bằng cách ép mất bộ vẽ ba lần.
- Đo giả lập điện thoại trên máy tính, lúc cao nhất: trang 1,48 → 1,02 GB, card đồ họa 2,27 → 1,56 GB; mức dự phòng 0,94 và 1,32 GB.
- Máy tính: dữ liệu khối 317 → 198 MB nhờ bỏ đỉnh trùng, độ nét giữ nguyên.
- Hình chiêu: chặn độ sáng, bớt lớp chồng, sét chớp 7 lần thay vì 16 lần mỗi giây, bớt sầm trời. Luật và vùng trúng không đổi.

## Siêu nhẹ cho điện thoại 4 GB (29/12/2026)

- Người dùng báo: Android từ 4 GB trở xuống, tải rồi tự mở lại; muốn giảm bộ nhớ 100 lần. Không làm được tới đó: trang 3D trống đã tốn hơn mức ấy.
- Đo giả lập điện thoại 4 GB, bản web `e886003` → bản này: trang vào xã 574 → khoảng 460 MB, đua 14 máy 618 → 476-596 MB tùy lần đo (trên trang thật 596); ảnh và lưới trên card lúc đua 355 → 178 MB; tiến trình đồ họa 1.616 → 1.072 MB; tải về 29,2 → 11,2 MB. Đua 27 → 31 hình mỗi giây.
- Khi đo đừng bật `Network.enable`: công cụ gỡ lỗi giữ bản tải về, cộng khống 100-150 MB.
- Đã thử thêm nấc "cứu nguy" (chỉ dựng nhà trong 350 m): giảm không đáng kể nên bỏ.
- Người dùng xác nhận điện thoại của mình đã vào được game (bản `84f63dd`).
- Nút Rời trận bị lẹm mép phải trên điện thoại: đã sửa và deploy (bản `194a769`).

## Xã dựng sẵn, nạp theo khu (29/12/2026)

- `npm run bake` dựng xã một lần rồi ghi ra tệp; trang web chỉ nạp khu quanh người chơi. Cách làm và khi nào phải chạy lại: `STRUCTURE.md`, mục Tải trang.
- Đo cùng máy, bản cũ → bản mới: vào xã 30,1 → 9,7 giây; giả lập điện thoại 19,7 → 8,3 giây. Bộ nhớ cao nhất: trang 1,29 → 0,67 GB, đồ họa 2,45 → 1,37 GB; giả lập điện thoại 1,05 → 0,63 và 1,43 → 0,98 GB. **Chưa thử trên điện thoại thật và mạng thật.**
- Mười một chỗ chụp cạnh nhau trông như cũ; danh sách nhà, độ cao đất, chỗ nấp, số cây khớp bản cũ.
- **Giảm lượng tải (người dùng chọn, 29/12/2026)**, vì gói miễn phí của Render ghi 5 GB gửi đi mỗi tháng. Vào xã rồi đứng yên: cả trang 29,3 → 16,6 MB, riêng phần xã 22,4 → 9,8 MB. Cả bộ tệp xã 25 → 14,2 MB; mỗi lần dựng sẵn lại, kho git nặng thêm tới chừng đó.
- Bản đầu chờ nhầm khu quanh gốc bản đồ thay vì ngã tư trung tâm nơi người chơi đứng (`village/town-center.js`): vừa tải thừa vừa để nhà quanh người chơi hiện ra sau màn tải. Đã sửa.
- Phần nặng nhất còn lại không thuộc xã: tám anh hùng và linh sủng, 4,9 MB, tải nền sau khi vào.
- Ảnh nền đất phải ghi nguyên (webp không mất chi tiết): đất pha cỏ theo màu ảnh, lệch một chút là đồi đất thành đồi cỏ.
- Người dùng chọn hướng này ("Dựng sẵn và chỉ nạp khu gần người chơi"), chấp nhận tải về nhiều hơn. Đã đưa lên web ngày 29/12/2026.
- Sáu bài kiểm tra đều đạt trong dự án. Thiếu tệp dựng sẵn hoặc bản đã cũ thì trang tự dựng xã như trước (đã thử cả hai).
- Còn việc: thử điện thoại thật và mạng chậm; ghép xong phần khác có sửa `scenes/`, `graphics/`, `data/` thì chạy `npm run bake`.
- Còn làm được tiếp: đất và nhà ngoài dải dọc đường (`village/region`) vẫn dựng lúc vào, mất khoảng 2 giây.

## Đã xong

- Bỏ đặt bẫy bằng E và Q: nhân vật chỉ dùng ba chiêu của mình. Bẫy có sẵn trên đường và quân phục kích giữ nguyên.
- Mã nguồn chia lại theo khu, tên tệp và thư mục bằng tiếng Anh. Tên biến và hàm trong mã vẫn là tiếng Việt.

## Khác ảnh mẫu

- **Mặt lưng là vẽ thêm**, vì ảnh mẫu chỉ có mặt trước.
- Hai bên hông cũng là vẽ thêm.
- Âu Cơ: nách trái và chân tóc nhìn ngang còn vài mảnh nhỏ. Lê Lợi: gấu áo bên phải còn hơi sờn khi nhìn chéo.
- Ngón tay và nét mặt không cử động.

## Còn lại từ trước

- Chưa thử trên điện thoại thật.
- Mức Vừa và Khó vẫn khó hơn mong muốn.

## Cầu Quảng Công (29/12/2026, chờ người dùng duyệt)

- Dựng theo ảnh thật ở Km 513+379, mét 34 tới 68 phía bắc ngã tư: `game/src/scenes/common/quang-cong-bridge.js`. Lòng suối đào trong `scenes/stage-1/terrain.js` và `ground.js`.
- Cảnh 3 (đường vào trường mầm non) chỉ có lan can và biển, không đào suối.
- Bài thử `flow.mjs` đang hỏng ở "vào trận" cả khi bỏ cầu ra; phần chiêu trong xã đang sửa dở lúc đó.

## Quán xe đạp điện Trịnh Tình (29/12/2026, chờ người dùng duyệt)

- Người dùng gửi vị trí trên Google Earth (20,27973° B, 105,52166° Đ). Tên và chữ trên biển đọc ở ảnh tháng 5/2022; ảnh 8/2025 biển đã cũ, bị cây che.
- Hai cây to trước quán dời ra sau để thấy biển. Biển ghi số 0943 019 380 theo yêu cầu của người dùng; số thứ hai trên biển thật không đưa vào.
- Hiện trên bản đồ lớn (tấm biển nhỏ, nút tới nhanh), bản đồ góc và Toàn cảnh. Chưa đưa lên web.
- `npm run export-cover` đang hỏng: nó mở trang bằng `file://`, còn bản web chia gói cần máy chủ. Mở qua máy chủ thì trang vẫn báo `G is not defined`, chưa tìm ra vì sao. Vì vậy chưa đo lại chỗ nấp sau khi thêm quán; bài thử chơi chung vẫn đạt với số đo cũ.
- Sáu bài thử đều đạt, chạy bằng Node 20 với `NODE_OPTIONS=--experimental-websocket` (dự án cần Node 22).
