# Đấu súng "Shoot"

Tên cũ: Truy Kích, rồi PickGunny; người dùng đổi thành Shoot ngày 01/01/2027.

Đội Sấm (xanh) đấu Đội Hổ (cam) quanh ngã tư trung tâm, bán kính gần nửa cây số. Máy tính 5 đấu 5, điện thoại 4 đấu 4. Đấu với máy, hoặc với người khác qua mạng ở bản web. Bản đồ: `shooter-map.png`. Mẫu xe: `shooter-cars.png`.

## Luật

- Hai đội xuất phát ở hai đầu phố. **Mỗi người một mạng**, đội nào không còn ai đứng trước thì thua; cùng lúc thì hòa. **Trận không có giờ kết thúc** (người dùng chốt 2026-12-30).
- Vòng bo lấy ngã tư làm tâm, thu dần 480, 300, 170 rồi 110 m và đứng yên ở đó. Đứng ngoài thì mất máu, giáp không đỡ được. Bo đứng yên thì máy tự đi lùng địch còn sống. Máy đấu máy thường xong trong 2 tới 4 phút.
- **Máu không tự hồi** (người dùng chốt 01/01/2027). Nhặt túi cứu thương được một ống máu, mang nhiều nhất ba ống. Bơm một ống mất 2,2 giây, được 50 máu; lúc bơm đi chậm, không bắn được, bấm lần nữa thì thôi.
- **Hết máu thì gục**, chưa chết: bò được, không bắn được, 20 giây không ai cứu thì chết, địch bắn tiếp cũng chết. Đồng đội đứng yên bên cạnh 3 giây thì dậy với 40 máu. Không còn đồng đội nào đứng, hoặc gục ngoài vòng bo, thì chết luôn.
- Chết rồi thì để lại súng và một túi cứu thương; xem tiếp theo đồng đội còn sống, bấm để đổi người.
- Mang một súng dài và một súng lục, mỗi đội một loại bom, thêm lựu đạn khói. Khói che mắt cả người lẫn máy 13 giây, tự bắn cũng không xuyên qua.
- Đồ nhặt: thùng vàng (giáp, bom, khói), túi cứu thương, súng nằm đất. Trước mặt mỗi đội có sẵn bốn khẩu (Ong Vàng, Hoa Cải, Mắt Ưng, Hỏa Tiễn) và hai túi. Đầu đợt bo thứ hai và ba thả dù thùng lớn kèm Mắt Ưng, Trâu Rừng hoặc Hỏa Tiễn. Mỗi đợt bo thêm bốn túi cứu thương trong vòng; vòng đứng yên thì 25 giây lại thêm một túi, kéo hai đội ra tranh.

| Súng | Hợp với | Hạ người đầy máu, trúng thân hết |
|---|---|---|
| Lôi Phong (Đội Sấm), Hắc Hổ (Đội Hổ) | Mọi tầm, có ống ngắm | 0,9 giây |
| Ong Vàng | Gần, chạy nhanh | 0,8 giây |
| Hoa Cải | Sát mặt, mỗi phát tám viên | 2 phát |
| Mắt Ưng | Rất xa, phải ngắm | 2 phát |
| Trâu Rừng | Băng 80 viên, đi chậm | 0,7 giây |
| Hỏa Tiễn | Bắn cầu xa tới 300 m, cả nhóm đứng gần nhau, ô tô; đi chậm | 2 phát, nạp 3,6 giây mỗi quả |
| Súng lục | Dự phòng khi hết đạn | 1,4 giây |

- **Hỏa Tiễn** (súng rocket, người dùng yêu cầu 01/01/2027): quả đạn **bay cầu vồng**, ra nòng 55 m mỗi giây rồi rơi theo trọng lực, xa nhất chừng 300 m; bắn lên trời thì rơi xuống đất hay mái nhà mới nổ, không biến mất (người dùng chốt 01/01/2027). Nổ trong 8,5 m. Giữ ngắm thì hiện vòng và cột sáng ở chỗ đạn sẽ rơi, kèm số mét; màu xanh là trong vùng nổ có địch (`van.choRoi`). Muốn bắn xa phải chếch nòng lên; `gocCau` tính góc cho máy đấu. Một quả không hạ nổi người đầy máu. Tường che được. Không hại đồng đội, nhưng nổ gần quá thì người bắn dính nửa phần. Điện thoại không tự bắn khi địch gần hơn 10 m. Mỗi đội máy có một người mang; địch tới gần thì máy rút súng lục. Qua mạng, quả đạn đi chung gói với bom (`hoa` trong `net-protocol.js`).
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
| Bơm máu | E | nút ống tiêm |
| Bom, khói | G, T | nút Bom, nút Khói |
| Đổi súng | Q, 1, 2, lăn chuột | nút Đổi súng |
| Nhặt súng | F | nút hiện ra khi đứng cạnh |
| Trên xe | WASD lái, Space phanh gấp, Q đổi ghế | cần trái, nút Phanh, nút Đổi ghế |
| Bản đồ | M | chạm bản đồ nhỏ |

Ngồi trốn: phím `C` hay nút Ngồi; ngồi yên 2 giây chưa bắn thì máy ở quá 13 m không thấy (giữa đường trống: 28 m).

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

- `light-render.js`: `choNhe()` gọi trước khi dựng cảnh, thay phần tính ánh sáng của three.js bằng công thức gọn và chỉnh màu ngay lúc tô; `veNhe()` gọi sau khi dựng, đặt trời, sương, bóng đổ. Độ nét tự co giãn theo sức máy.
- Độ nét: điện thoại 7 bậc, khử răng cưa 4 mẫu. Máy tính 8 bậc từ 1006 × 566 tới hơn đủ điểm ảnh màn hình, 2 mẫu, bắt đầu ở 1764 × 992. Máy tính đo thẳng thời gian card vẽ (`doCard`); trình duyệt không cho đo thì nhìn nhịp khung hình, bớt nét mà không nhanh hơn thì trả lại độ nét. Dưới bậc `MO` là bắt đầu mờ, chỉ xuống khi máy thật sự đuối.
- Card còn dư sức thì vẽ dày tới 1,4 lần màn hình mỗi chiều (`DAY`) rồi thu lại, mép vật hết răng cưa; chỉ máy tính, tự lên bậc khi card rảnh.
- Thứ tự vẽ ở khu đấu: nhà và người từ gần ra xa, rồi mặt đất, cỏ lá, trời sau cùng. Đo xen kẽ hai cách trong cùng một trang ở ba chỗ: nhanh hơn 5 tới 16%. So hai lần chạy riêng thì không tin được, vì card lúc nhanh lúc chậm tới gấp rưỡi.
- Ảnh vân nhìn nghiêng lọc 16 mẫu (điện thoại 4), đặt ở `canvasGon` trong `sharpen.js`; tốn thêm chưa tới 1 ms.
- Khu đấu nạp trọn lúc còn màn tải (`giu` trong `shooter/start-online.js`, `lenCard` trong `village/baked/load.js`), vào trận không nạp gì thêm nên không khựng. Máy rất yếu (`SUC` = 2) vẫn nạp dần để đỡ tốn bộ nhớ.
- Khối lớn của xã chẻ thành ô 110 m (xa) và 60 m (gần). Ô nhỏ hơn thì tăng lệnh vẽ và chậm đi.
- Lưới va chạm theo ô nửa mét nên lỗ đạn chỉ dán trên mặt đất; dán lên tường thì lơ lửng.
- Đo: `node tools/tests/shooter-speed.mjs` (`--con` cho ném còn, `--dt` giả điện thoại). Phải để máy rảnh, việc khác chiếm card thì số tăng gấp mấy lần.

## Màn vào chơi

Cảnh phố thật làm nền, hai nhân vật đứng đó, bấm vào bên nào là vào đội ấy. Thông tin chỉ còn hình vũ khí và vạch chỉ số. Góc nhìn, độ nhạy, tiếng, bảng phím nằm sau nút bánh răng. Ba trận đầu hiện mấy phím chính lúc đếm ngược (khóa `bs.lan`).

## Tệp trong `src/shooter`

| Tệp | Việc |
|---|---|
| `index.js` | Nối mọi thứ, máy quay, menu |
| `rules.js`, `match.js`, `zone.js`, `supplies.js` | Con số; bắn, đạn, bom, khói, bơm máu, gục và cứu, thắng thua; vòng bo; đồ nhặt |
| `gun-models.js`, `items-view.js` | Hình súng nhặt được và túi cứu thương, dựng bằng mã; đặt đồ nhặt và đám khói vào cảnh |
| `crates.js` | Thùng tiếp tế, chỉ ném còn dùng |
| `cars.js`, `car-size.js` | Lái, va chạm, ghế, nổ; kích thước và chỗ ngồi từng xe |
| `car-models.js`, `super-cars.js`, `car-view.js` | Hình xe; đặt hình theo trận, khói, xác xe |
| `bots.js`, `bot-driver.js` | Máy đi bộ và bắn; máy lái xe |
| `arena.js`, `roads.js`, `ground.js`, `covers.js` | Tìm đường (lưới 2 m, riêng cho người và xe), mạng đường, nền, vật chắn |
| `first-person.js`, `scope.js` | Tay cầm súng; ống ngắm |
| `controls.js`, `hud.js`, `minimap.js`, `style.js` | Nút bấm, bảng thông tin, bản đồ nhỏ |
| `hud-common.js`, `icons.js`, `weapon-pictures.js` | Bảng thông tin và cài đặt chung với ném còn; biểu tượng; ảnh vũ khí chụp từ hình 3D |
| `light-render.js` | Cách vẽ nhẹ (xem trên) |
| `fighter-model.js`, `effects.js`, `road-view.js`, `sound.js` | Hình nhân vật (`src/models/fighters`), khói lửa và tường bo, đường đất, tiếng |

Kiểm tra: `npm run test:shooter-rules` (luật, mười giây), `npm run test:shooter`, qua mạng thì `npm run test:shooter-online`.
