# Tình trạng: 8 nhân vật 3D theo ảnh mẫu

Ghi ngày 29/12/2026.

## Linh sủng mới cho chiêu tăng tốc (ĐANG DỞ, chưa đưa lên web)

Người dùng yêu cầu ngày 29/12/2026: hình linh sủng đẹp và giống tranh truyền thuyết hơn, xem hình tham khảo trước rồi dựng lại, game không được nặng lên. Đã hứa: cho xem ảnh cũ và mới cạnh nhau, người dùng duyệt rồi mới đưa lên web.

| Anh hùng | Vật cưỡi | Tình trạng |
|---|---|---|
| Thánh Gióng | Ngựa sắt | Xong, đã soi lúc phi |
| Nguyễn Huệ | Hổ lửa | Xong |
| Sơn Tinh | Voi chín ngà (trước là đỉnh núi bay) | Xong |
| Lê Lợi | Đứng trên Rùa Vàng, bốn gươm hộ hai bên (trước là đứng trên gươm) | Xong |
| Trưng Trắc | Chim lạc lửa | Thân xong. Đầu trông nát khi nhìn gần, khối đầu riêng đã dựng (`dau-phuong.glb`), còn phủ màu và gắn vào cổ |
| Âu Cơ | Hạc ngọc | Thân xong. Đầu nát, cần đầu riêng `dau-hac`: tranh vẽ hỏng bốn lần vì máy hết bộ nhớ; không được thì dựng bằng mã (đầu tròn, mỏ dài, chỏm đỏ) |
| Lạc Long Quân, Hưng Đạo | Rồng nước, rồng vàng | Thân xong (`effects/dragon-mount.js`). **Đầu đang là hình ngựa giữ chỗ** (`models/mounts/dau-rong.linh`): tranh `dau-rong_s11.png` đẹp, chưa dựng được khối vì hết bộ nhớ |

Việc còn lại, theo thứ tự:
1. Dựng khối ba cái đầu bằng skill `dung-hinh-3d` (tranh ở nhánh `nguon-hinh`, thư mục `linh-sung/tranh/`). Đầu rồng da xám: nhuộm vàng cho Hưng Đạo, xanh nước cho Lạc Long Quân. Đầu quay về trước (+x).
2. Gắn đầu phượng và hạc vào xương `co`, bỏ đầu cũ của khối.
3. Chỉnh độ cao chỗ ngồi với nhân vật thật (`LUNG` trong `effects/mounts.js`); hổ có thể cần nâng từ 1,02 lên khoảng 1,2.
4. Gắn xong đầu thì chạy lại đủ sáu bài kiểm tra. Lần gần nhất 29/12/2026, linh sủng mới với đầu rồng giữ chỗ, đã ghép xã dựng sẵn: cả sáu đạt; chơi chung 178 MB (được phép 220).
5. Chụp ảnh cũ và mới cạnh nhau (bản cũ: commit `e641218`), gửi người dùng duyệt.

Cần nói với người dùng khi duyệt: hình vẽ bằng máy vẽ AI chạy tại chỗ, mặt khuất là đoán; Sơn Tinh và Lê Lợi đã đổi vật cưỡi.

## Việc chờ người dùng quyết

- Đưa lên web: ngày 29/12/2026 người dùng bảo **chưa**, vì còn sửa tiếp. Bản sửa cho điện thoại (`e641218`) cũng chưa lên web, trang thật đang chạy `c5f138d`.
- Tên Lạc Hồng: tìm trên mạng hai lượt không thấy game nào trùng tên. Đây không phải tra cứu nhãn hiệu; muốn chắc thì tra ở Cục Sở hữu trí tuệ (ipvietnam.gov.vn).

## Hình nhân vật: cả tám đã vào game bằng cách mới

Bản đầu (TripoSR) bị người dùng loại ngày 28/12/2026 vì khối quá thô. Cách mới dùng TripoSG (giấy phép MIT), rồi nắn khối và mặt theo ảnh mẫu.

- **Trưng Trắc: người dùng đã duyệt.** Bảy người còn lại làm theo cùng cách, duyệt ngày 29/12/2026.
- Ảnh so sánh: `thiet-ke/mau-8/dung-3d/so-sanh/so-<id>.jpg` (đứng, bốn hướng) và `dong-tac-<id>.jpg` (chạy, nhảy, chiêu).
- Nguồn từng người: `thiet-ke/mau-8/dung-3d/<id>/`; công cụ: `cong-cu/` cùng chỗ. Cách làm: `docs/HEROES-3D.md`.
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
- Thẻ chân dung cắt từ ảnh mẫu `thiet-ke/mau-8`, dùng chung cho menu chơi đơn và phòng chờ.
- Bấm Quay lại thì giữ anh hùng cũ (trước đây đổi luôn dù chưa lưu).
- Tóc rời của Âu Cơ vá lại bằng `tools/hero/smooth-hair.py`; chạy lại `add-extras.py` cho Âu Cơ thì phải chạy tệp này sau.
- Ba phông nền vẽ bằng máy vẽ tại chỗ (`~/video-to-3d/draw.py`), năm phông còn lại ghép từ các tranh đó. 24 biểu tượng chiêu làm lại từ tranh linh thú. Mã ghép và tranh gốc: `thiet-ke/chon-tuong/`.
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

## Xã dựng sẵn, nạp theo khu (29/12/2026)

- `npm run bake` dựng xã một lần rồi ghi ra tệp; trang web chỉ nạp khu quanh người chơi. Cách làm và khi nào phải chạy lại: `STRUCTURE.md`, mục Tải trang.
- Đo cùng máy, bản cũ → bản mới: vào xã 30,1 → 9,7 giây; giả lập điện thoại 19,7 → 8,3 giây. Bộ nhớ cao nhất: trang 1,29 → 0,67 GB, đồ họa 2,45 → 1,37 GB; giả lập điện thoại 1,05 → 0,63 và 1,43 → 0,98 GB. **Chưa thử trên điện thoại thật và mạng thật.**
- Mười một chỗ chụp cạnh nhau trông như cũ; danh sách nhà, độ cao đất, chỗ nấp, số cây khớp bản cũ.
- Đánh đổi: phải tải nhiều hơn. Tệp của xã nặng 25 MB, phần gần chỗ vào tải trước, phần còn lại tải dần. Mỗi lần dựng sẵn lại thì kho git nặng thêm tới chừng đó.
- Ảnh nền đất phải ghi nguyên (webp không mất chi tiết): đất pha cỏ theo màu ảnh, lệch một chút là đồi đất thành đồi cỏ.
- Người dùng chọn hướng này ("Dựng sẵn và chỉ nạp khu gần người chơi"), chấp nhận tải về nhiều hơn. Chưa duyệt kết quả, chưa đưa lên web.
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
