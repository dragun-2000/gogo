# Đấu súng "PickGunny"

Cảnh sát đấu trộm quanh ngã tư trung tâm, bán kính gần nửa cây số. Máy tính 5 đấu 5, điện thoại 4 đấu 4. Đấu với máy, hoặc với người khác qua mạng ở bản web. Bản đồ: `shooter-map.png`. Mẫu xe: `shooter-cars.png`.

## Luật

- Hai đội xuất phát ở hai đầu phố. **Mỗi người một mạng**, đội nào chết hết trước thì thua; cùng chết hết một lúc thì hòa. **Trận không có giờ kết thúc** (người dùng chốt 2026-12-30).
- Vòng bo lấy ngã tư làm tâm, thu dần 480, 300, 170 rồi 110 m và đứng yên ở đó. Đứng ngoài thì mất máu, giáp không đỡ được. Bo đứng yên thì máy tự đi lùng địch còn sống. Máy đấu máy thường xong trong 2 tới 4 phút.
- Yên 5 giây thì máu tự hồi. Chết rồi thì xem tiếp theo đồng đội còn sống, bấm để đổi người.
- Mỗi đội một súng trường có ống ngắm và một loại bom. Đồ nhặt chỉ có thùng tiếp tế: đi ngang là nhận giáp, máu, bom. Đầu đợt bo thứ hai và ba thả dù một thùng lớn.
- Mọi con số ở `src/shooter/rules.js`.

## Ô tô

Năm mẫu: U-oát, bán tải (4 chỗ), siêu xe mui trần Hỏa Long, Bão Biển, Tia Chớp (2 chỗ). Tám chiếc: mỗi đầu hai, bốn rải trên các cung đường; xe nổ thì sau 45 giây có chiếc mới ở chỗ cũ nếu chỗ đó còn trong bo.

- Người lái không bắn được, người ngồi cùng thì bắn được. Tông địch gây sát thương theo tốc độ.
- Xe đỡ đạn, còn dưới 35% thì bốc khói, dưới 15% thì cháy rồi nổ. Ra khỏi đường thì chậm lại, siêu xe chậm nhiều nhất.
- Đồng đội máy đứng gần tự lên xe bạn. Máy kẹt xe 5 giây thì bỏ xe đi bộ.
- Va chạm (`cars.js`): xe chạm vật thì bị đẩy ra vừa đủ rồi trượt tiếp; vừa đạp ga vừa bẻ lái thì xoay tại chỗ được. Người lái đạp ga 1,8 giây mà xe không nhích thì xe được nhấc sang chỗ trống kế bên.

## Điều khiển

| | Máy tính | Điện thoại |
|---|---|---|
| Đi, nhìn | WASD, chuột | cần bên trái hiện dưới ngón tay, kéo nửa phải để nhìn |
| Bắn | chuột trái | tự bắn khi tâm chỉ trúng địch, hoặc nút Bắn |
| Ống ngắm | giữ chuột phải | nút Ngắm, bấm bật, bấm tắt |
| Lên, xuống xe | F | nút hiện ra khi lại gần xe |
| Trên xe | WASD lái, Space phanh gấp, Q đổi ghế | cần trái, nút Phanh, nút Đổi ghế |
| Bản đồ | M | chạm bản đồ nhỏ |

Góc nhìn đi bộ mặc định là nhập vai, đổi sang sau vai trong cài đặt (nhớ ở khóa `bs.goc`). Trên xe luôn nhìn từ sau xe; người ngồi khách bấm ngắm thì vào ống ngắm.

## Bản đồ

Không có bản đồ riêng: đứng trên đúng xã. **Chỗ nào không phải nhà, tường, gốc cây thì đi bộ qua được.** Nền đo theo ô nửa mét nên khe trong bản đồ hẹp hơn khe nhìn thấy; `arena.js` gọt bớt mép các khe 0,5 tới 1 m để người và đạn lọt qua, `match.js` tự lách người vào giữa khe.

- `roads.js`: đường Hồ Chí Minh, Vòng Đông, Vòng Tây, Vòng Bắc (đường thật); bốn đường đất người dùng vẽ thêm (Tây Trong, Tây Ngoài, Đông Trong, Đông Ngoài) và hai nhánh Tây Bắc, Đông Nam. Đường `moi: true` không có trong xã thật, `road-view.js` trải mặt đất và chỉ hiện trong đấu súng.
- Đầu Tây Trong ra phố và cuối Đông Trong ra Vòng Đông là ngõ hẹp giữa nhà, **chỉ người đi lọt**; ô tô dùng hai nhánh.
- `ground.js` đo mặt đất và vật chắn cả hình tròn; `npm run bake` ghi sẵn vào tệp `khudau`. Sửa `roads.js`, `ground.js`, `src/village/ground-map.js` hay cảnh trong khu thì phải `npm run bake`. `covers.js` đặt vật chắn lúc vào trận nên không cần.

## Chơi với mọi người (qua mạng)

Chỉ có ở bản web. Mục "Đấu với máy" vẫn như cũ.

- Có sẵn bốn phòng **TK01 tới TK04**, sảnh hiện số người mỗi phòng. Mỗi phòng 8 chỗ, mỗi đội 4.
- Vào phòng: bấm vào ô phòng, nhập mã, hoặc mở đường dẫn mời. "Tạo phòng" là lấy một phòng đang trống.
- Người vào trước là đội trưởng; đội trưởng rời thì người vào sớm kế tiếp thay. Đội trưởng mời được người chưa sẵn sàng ra ngoài.
- Bắt đầu được khi **mọi người, kể cả đội trưởng, đã sẵn sàng** và mỗi đội có ít nhất một người. Không có máy chơi thay.
- **Ghép trận nhanh**: đủ 8 người đang tìm thì vào chung một phòng trống và đánh luôn. Cả bốn phòng đều có người thì chờ tới khi có phòng trống.
- Bấm Dừng thì trận vẫn chạy. Bỏ trận là thua. Rớt mạng thì nhân vật đứng yên, 45 giây không vào lại thì coi như bỏ.
- Xong trận thì về lại phòng, bấm Sẵn sàng để đánh tiếp.

Cách hoạt động: máy chủ chạy đúng bộ luật `match.js` và quyết mọi việc. Máy mình gửi nút bấm, đi trước rồi khớp lại với máy chủ. Khi bắn, máy chủ lùi lại nhiều nhất 0,4 giây về lúc người bắn nhìn thấy. Máy chủ lấy nền đất và nhà từ tệp dựng sẵn, nên **đổi cảnh mà chưa `npm run bake` thì không chơi mạng được**.

| Tệp | Việc |
|---|---|
| `server/shooter-lobby.js`, `server/shooter-room.js` | Sảnh, bốn phòng, ghép nhanh; một phòng và trận của nó |
| `server/shooter-map.js` | Bản đồ cho máy chủ |
| `net.js`, `net-protocol.js`, `lobby.js` | Đoán trước và khớp lại; gói tin; màn sảnh và phòng |
| `cover-spots.js`, `road-point.js` | Chỗ đặt vật chắn, điểm trên đường: hai bên dùng chung |

Đo ngày 31/12/2026, tám người máy, trễ 60 tới 90 ms một chiều: máy chủ 0,5 ms mỗi nhịp (được phép 20), mỗi người tải khoảng 6 KB/giây.

## Cách vẽ nhẹ

Người dùng chốt ngày 01/01/2027: **không có nút chọn đồ họa**, máy nào cũng dùng một mức nhẹ nhất. Ném còn dùng chung cách này.

- `light-render.js`: `choNhe()` gọi trước khi dựng cảnh, thay phần tính ánh sáng của three.js bằng công thức gọn và chỉnh màu ngay lúc tô; `veNhe()` gọi sau khi dựng, đặt trời, sương, bóng đổ. Độ nét tự co giãn 5 bậc theo sức máy.
- Khu đấu nạp trọn lúc còn màn tải (`giu` trong `main-online.js`, `lenCard` trong `village/baked/load.js`), vào trận không nạp gì thêm nên không khựng. Máy rất yếu (`SUC` = 2) vẫn nạp dần để đỡ tốn bộ nhớ.
- Khối lớn của xã chẻ thành ô 110 m (xa) và 60 m (gần). Ô nhỏ hơn thì tăng lệnh vẽ và chậm đi.
- Lưới va chạm theo ô nửa mét nên lỗ đạn chỉ dán trên mặt đất; dán lên tường thì lơ lửng.
- Đo: `node tools/tests/shooter-speed.mjs` (`--con` cho ném còn, `--dt` giả điện thoại). Phải để máy rảnh, việc khác chiếm card thì số tăng gấp mấy lần.

## Màn vào chơi

Cảnh phố thật làm nền, hai nhân vật đứng đó, bấm vào bên nào là vào đội ấy. Thông tin chỉ còn hình vũ khí và vạch chỉ số. Góc nhìn, độ nhạy, tiếng, bảng phím nằm sau nút bánh răng. Ba trận đầu hiện mấy phím chính lúc đếm ngược (khóa `bs.lan`).

## Tệp trong `src/shooter`

| Tệp | Việc |
|---|---|
| `index.js` | Nối mọi thứ, máy quay, menu |
| `rules.js`, `match.js`, `zone.js`, `crates.js` | Con số; bắn, đạn, bom, thắng thua; vòng bo; thùng tiếp tế |
| `cars.js`, `car-size.js` | Lái, va chạm, ghế, nổ; kích thước và chỗ ngồi từng xe |
| `car-models.js`, `super-cars.js`, `car-view.js` | Hình xe; đặt hình theo trận, khói, xác xe |
| `bots.js`, `bot-driver.js` | Máy đi bộ và bắn; máy lái xe |
| `arena.js`, `roads.js`, `ground.js`, `covers.js` | Tìm đường (lưới 2 m, riêng cho người và xe), mạng đường, nền, vật chắn |
| `first-person.js`, `scope.js` | Tay cầm súng; ống ngắm |
| `controls.js`, `hud.js`, `minimap.js`, `style.js` | Nút bấm, bảng thông tin, bản đồ nhỏ |
| `hud-common.js`, `icons.js`, `weapon-pictures.js` | Bảng thông tin và cài đặt chung với ném còn; biểu tượng; ảnh vũ khí chụp từ hình 3D |
| `light-render.js` | Cách vẽ nhẹ (xem trên) |
| `fighter-model.js`, `effects.js`, `road-view.js`, `sound.js` | Hình nhân vật (`src/models/fighters`), khói lửa và tường bo, đường đất, tiếng |

Kiểm tra: `npm run test:shooter`, qua mạng thì `npm run test:shooter-online`.
