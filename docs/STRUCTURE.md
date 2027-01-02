# Cấu trúc mã nguồn game

## Đường đi của chương trình

```
main.js ─► scenes/stage-N/index.js ─► scenes/enter-race.js ─► race/index.js
            dựng đường và cảnh       nối cảnh với trận    chạy trận đua
```

Mỗi lần mở trang chỉ dựng một cảnh, ghi trong địa chỉ (`#c=1`, `#c=2`, `#c=3`). Đổi sang đường ở cảnh khác thì trang tải lại.

Bản web có gói riêng cho từng chế độ, trang chỉ tải gói của chế độ đang vào (chọn ở `ui/loading/online.js`, bảng `GOI_MA` trong `tools/build.mjs`):

| Gói | Chế độ |
|---|---|
| `main-village.js` | Tham quan |
| `main-village-festival.js` | Tham quan có Đêm hội Tết (đang ẩn) |
| `main-tour.js` | Tham quan một mình, cho bản công khai. Xem `PUBLIC-TOUR.md` |
| `main-race.js` | Chạy đua |
| `main-shooter.js`, `main-nem-con.js`, `main-learn.js` | Shoot, Loạn 12 Linh Thú, Học tập |
| `social/index.js` | Đăng nhập, online, chat; tải sau khi trang đã hiện |
| `main-bake.js` | Chỉ cho lệnh dựng sẵn xã |

## Thư mục `game/src`

| Thư mục | Việc |
|---|---|
| `graphics/` | Ánh sáng, vật liệu, cây, ảnh hậu kỳ, gộp lưới, mức đồ họa. Không biết gì về luật chơi |
| `scenes/common/` | Thứ nhiều cảnh dùng chung: tuyến đường, tạo lưới, đồ vật, hoa tiết, khu phố Thạch Quảng |
| `scenes/stage-1..3/` | Phần riêng từng cảnh |
| `race/core/` | Nền tảng, trạng thái, luật chạy, nhịp trận, máy quay, khởi động, âm thanh |
| `race/hero/` | Nhân vật 3D: khung cử động và hình có xương |
| `race/world/` | Bẫy, hộp quà, quân phục kích, cổng xuất phát và cổng đích |
| `race/skills/` | Luật chiêu, nút chiêu, hình chiêu (`effects/`, mỗi anh hùng một tệp) |
| `ui/` | Khung trang, kiểu dáng, bảng thông tin, nút bấm, menu |
| `ui/home/` | Màn chính của bản một tệp: tướng 3D, chọn đường, nút vào các chế độ, nối sang trang chơi chung |
| `ui/hero-select/` | Màn chọn tướng của bản web: `stage.js` là sân khấu 3D, `index.js` nối với bảng chọn, `backdrops/` là phông nền từng người |
| `village/` | Bản web: đi lại trong xã, bản đồ nhỏ, bản đồ lớn. `village/region/` dựng phần xã nằm ngoài dải dọc đường Hồ Chí Minh. Xem `MAP.md` |
| `village/sound-panel.js` | Bảng âm thanh lúc tham quan |
| `network/` | Đường dây tới máy chủ, dạng dữ liệu, phòng đua |
| `social/` | Tài khoản, danh sách online, chat chung, lời mời. `session.js` nằm trong khung trang nên phải nhỏ |
| `guide/` | Lời chỉ dẫn lần đầu và nút "?". Câu chữ từng màn ở `steps.js`; màn mới chỉ cần thêm một mục vào đó |
| `shooter/` | Chế độ đấu súng. Xem `SHOOTER.md` |
| `concert/` | Đêm hội Tết ở Ngã Ba: ngày đêm, sân khấu, đi hội ngay trong xã, màn xem, nhạc. Xem `CONCERT.md` |
| `learn/` | Phần Học tập: lớp học, nhân vật, luật bài học, sổ học tập; nội dung từng bài ở `learn/lessons/`. Xem `ENGLISH-GAMES.md` mục 11 |
| `nem-con/` | Loạn 12 Linh Thú (ném còn), dùng chung bản đồ với `shooter/`. Xem `NEM-CON.md` |
| `tic-tac-toe/`, `main-tic-tac-toe.js` | Cờ X O trên bàn không giới hạn, mượn nhân vật của `nem-con/`. Xem `TIC-TAC-TOE.md` |
| `network/` | Chơi chung: dữ liệu gửi qua mạng, phòng chờ. Máy chủ nằm ở `game/server/`. Xem `MULTIPLAYER.md` |
| `data/` | Bảy đường chạy, ba mức khó, dữ liệu bản đồ |
| `models/heroes/` | Tám nhân vật 3D và bộ động tác chung, đã đóng gói |
| `models/mounts/` | Vật cưỡi đã đóng gói (`.model`: lưới, xương, ảnh màu), làm ra bằng skill `build-3d-models` |

## Muốn sửa gì thì mở tệp nào

| Muốn sửa | Tệp |
|---|---|
| Tốc độ, nhảy, máy điều khiển, về đích | `race/core/race-rules.js` |
| Luật bẫy, sự kiện bất ngờ | `race/world/traps.js`; hình bẫy: `race/world/trap-models.js` |
| Quân phục kích | luật và đòn: `race/world/ambush.js`; tìm chỗ nấp: `cover-finder.js`; hình: `ambush-models.js`; vẽ mỗi khung: `ambush-draw.js` |
| Đi lại trong xã | trạng thái, đổi cách nhìn, dữ liệu mạng: `village/index.js`; phím và cần điều khiển: `controls.js`; một nhịp đi, nhảy, cưỡi: `walk-step.js`; chỗ đi được: `walkable.js`; vẽ và máy quay: `draw.js`; cưỡi vật bay: `riding.js`; lời nói trên đầu: `speech.js`; tên nơi: `place-names.js`; các màn: `screens.js`; nối máy chủ: `online.js`; khởi động: `start-online.js` |
| Trường mầm non | `scenes/stage-3/kindergarten.js`, chia tiếp: `kindergarten-gate.js`, `-walls.js`, `-classrooms.js`, `-playground.js` |
| Anh hùng, tên chiêu, màu, thời gian hồi, tầm đánh | `data/heroes.js` |
| Luật chiêu, cách máy ra chiêu và tránh vùng chiêu | `race/skills/skill-rules.js` (người và máy dùng chung) |
| Dấu báo chiêu và hình chiêu đơn giản (khi ở xa) | `race/skills/skill-visuals.js` |
| Hình riêng của từng chiêu | `race/skills/effects/`, mỗi anh hùng một tệp; quy ước ghi ở `index.js` |
| Lớp hình kiểu tu tiên của mọi chiêu (trận pháp, linh thú, sóng), màu từng anh hùng | `race/skills/effects/aura.js`, bảng `KHI`; tranh linh thú: `effects/spirits/` (nền đen, chỗ sáng là chỗ hiện) |
| Vật cưỡi bay khi tăng tốc, độ cao bay | `race/skills/effects/mounts.js` (từng con); nạp tệp hình và dáng phi: `effects/mount-models.js` |
| Vùng trúng của chiêu | `KIEU` trong `data/heroes.js` |
| Tiếng của khung cảnh: bước chân, chiêu, trống đếm ngược, tiếng làng quê; to nhỏ, nghe được bao xa | `race/core/soundscape.js` |
| Cách tạo ra từng tiếng (tính bằng công thức, không có tệp âm thanh) | `race/core/sound-bank.js` |
| Tiếng báo hiệu cho riêng mình (bị nhắm, lách, trúng), mở loa trên iPhone | `race/core/audio.js` |
| Số chỗ trong phòng; luật mỗi anh hùng một người | `SO_NGUOI` trong `network/protocol.js`; `aiGiu` trong `server/room.js`, `khoaTuong` trong `network/lobby.js` |
| Số hình chiêu vẽ đầy đủ cùng lúc | `race/skills/effects/pool.js` |
| Biểu tượng chiêu | `ui/icons/` (mã ghép: `art-source/chon-tuong/icon.py`) |
| Nút chiêu, thẻ chọn anh hùng và danh sách chiêu (dùng chung cho menu, màn chọn tướng, phòng chờ) | `race/skills/skill-buttons.js`; kiểu dáng: `#anh`, `#mtc` trong `ui/style.css`; chân dung: `ui/portraits/` |
| Màn chọn tướng: bố cục, chữ, cỡ điện thoại | `ui/hero-select/style.css`; khung chữ: `#nv` trong `village/page.html` |
| Sân khấu chọn tướng: bục trống đồng, ánh sáng, máy quay, xem thử chiêu | `ui/hero-select/stage.js`. Cảnh này vẽ riêng qua `HET.san`, không vẽ xã |
| Danh hiệu, sự tích ngắn của anh hùng | `hieu`, `tich` trong `data/heroes.js` |
| Hình và động tác nhân vật | `race/hero/hero-model.js`; dáng riêng (dính bẫy, cưỡi ngựa, lướt rồng): `race/hero/runner-rig.js`. Cách dựng: `HEROES-3D.md` |
| Mặt đường nhựa, lề đất, tường, mái | `graphics/building-materials.js`; màu tán cây: `graphics/foliage.js` |
| Thác Mây (cảnh 2) | bậc đá: `scenes/stage-2/terrain.js`; nước, đá: `waterfall.js`; cây quanh thác: `waterfall-plants.js`; quán: `huts-shops.js`; sông: `ground.js` |
| Khu ngã tư Thạch Quảng (cảnh 1 và 3) | `scenes/common/town.js`; nhà văn hóa Thôn Phố: `scenes/common/culture-house.js` |
| Quán xe đạp điện Trịnh Tình (góc đông nam ngã tư): biển hiệu, xe bày, đồ nghề | `scenes/common/bike-shop.js`; tên trên bản đồ: `village/region/places.js` |
| Dãy phố thật hai bên đường ở trung tâm (cảnh 1): nhà, biển hiệu, cây, sân | bảng `data/street-fronts.js`, phần dựng `scenes/stage-1/street-fronts.js`, xếp chỗ `street-plan.js`, biển hiệu `signboards.js`; nhà ngoài bảng do `stage-1/roadside.js` tự sinh |
| Dốc phía nam, từ nhà hàng Sơn Xinh tới bến xe: nhà, biển hiệu, cây, sân, hàng rào | bảng `data/south-street.js` (nhà dựng chung bằng `stage-1/street-fronts.js`); hàng rào, cổng, mía, khung mái Lý Linh: `scenes/stage-1/south-street.js`; san nền dốc: `datDoc` trong `stage-1/terrain.js` |
| UBND xã Thạch Quảng (trụ sở mới) | `scenes/stage-1/commune-hq.js`; nơi xa đường xe mà cần giữ chi tiết: `LOI_DIA_DANH` trong `real-places.js` |
| Khóm hoa, luống hoa | `scenes/common/flowers.js` |
| Vườn Hoa Doanh Thu | `scenes/stage-1/flower-garden.js`, số liệu và độ cao cầu, bè ở `data/flower-garden.js`; suối nới rộng trong `village/region/data.js` |
| Đồ trang trí quanh Thác Mây (cổng tre, cồng chiêng, cây còn, khung dệt) | `scenes/stage-2/waterfall-decor.js` |
| Phim giới thiệu | `tools/film/`: `shots.js` góc máy, `stage.js` sương, chim, `light.mjs` ánh sáng, `music.py` nhạc, `edit.py` lời kể và dựng. Chạy `node tools/film/shoot.mjs CẢNH`, `python tools/film/music.py NHẠC.wav`, `python tools/film/edit.py CẢNH NHẠC.wav RA.mp4` (biến `FFMPEG` trỏ tới ffmpeg; thêm `--doc` vào lệnh quay và lệnh dựng để ra bản dọc 1080x1920, `--chu=THƯ_MỤC` để chỉ xem tấm chữ; cảnh nằm ngoài khu dựng tay phải khai `xa: 1`; thêm `--xem` để chỉ chụp ảnh duyệt góc). Cảnh núi, sông, thác, nhà sàn, cồng chiêng, thổ cẩm, quả còn là tranh AI cho chuyển động: `picture.py THƯ_MỤC_CẢNH` đọc `pictures.json` (đường nước rơi, mặt nước, đường máy) và `pictures/` (tranh, độ sâu) rồi ghi đè cảnh cùng tên; `frame.mjs` lấy khung hình kèm độ sâu từ cảnh 3D làm khuôn cho AI vẽ, `compose.py` ghép lại chữ biển, cờ, tượng thật từ khung 3D theo `compose.json`, `depth.py` đổi độ sâu đó cho `picture.py`. Trailer dọc một phút: `python tools/film/trailer.py CẢNH BÀI_HÁT.mp3 RA.mp4` (thêm `--xem=giây,giây` để chỉ xem khung); thứ tự cảnh, chữ, đoạn nhạc khai ở đầu tệp |
| Chợ, trạm y tế, bệnh viện Thạch Quảng | `scenes/stage-1/public-places.js`; Phòng khám 115: cuối bảng `PHO` trong `data/street-fronts.js` |
| Nhà thờ Giáo điểm Thạch Quảng, nhà xứ, ngõ vào và nhà dân quanh đó (phía bắc ngã ba trường Tiểu học) | `scenes/stage-1/church.js`; chỉ có trong bản đồ xã. Thềm bước lên được nhờ `THEM_NT`: `canh.gy` là độ cao chỗ đặt chân, `canh.gyNen` là mặt đất gốc để dựng đồ |
| Tiệm nail Trang Hyn (đầu ngõ vào nhà thờ) | `scenes/common/nail-shop.js`, gọi từ `scenes/stage-3/primary-school.js`; toạ độ trong `TRANG_HYN` là toạ độ cảnh 3 |
| Ngõ bê tông phía tây ngã tư, 100 m đầu (cảnh 1) | `scenes/stage-1/west-lane.js`; tim ngõ: mục có `betong` trong `data/stage-1.json` |
| Ngã ba Trường Tiểu học: cổng, sân, dãy lớp, cửa hàng quanh ngã ba | `scenes/stage-3/primary-school.js`; ranh giới khu, tim ngõ rẽ: `primary-school-area.js` |
| Cầu Quảng Công phía bắc ngã tư | `scenes/common/concrete-bridge.js`; lòng suối: `scenes/stage-1/terrain.js`, `ground.js` |
| Món nhỏ bị bỏ khi ở xa đường | `graphics/distance-culling.js`. Trong xã tính cả đường vào trường mầm non (`themTuyen` trong `race/core/start.js`) |
| Máy quay | `race/core/render-frame.js` |
| Màn tải: hình, mẹo chơi, thanh tiến độ, danh sách chờ người chơi | `ui/loading/index.js`; khung `#tai` trong `ui/page.html`, `style.css`; thời gian mẫu: `default-times.js` |
| Tải dữ liệu bản web: tải gì trước, thử lại khi lỗi, lấy sẵn bản đồ kế | `ui/loading/assets.js`, `online.js`; chia gói: `tools/build.mjs`. Xem mục Tải trang bên dưới |
| Dựng cảnh từng phần để màn tải chạy được | `scenes/common/build-steps.js` |
| Nhà đè lên đường: tự đẩy ra hoặc thu nhỏ | `scenes/common/clear-road.js` |
| Chữ, nút, menu | `ui/page.html`, `style.css`, `menu.js`, `hud.js`, `controls.js` |
| Đường chạy, độ khó | `data/tracks.js` |
| Mức đồ họa Nhẹ, Vừa, Đẹp | `graphics/quality.js` |
| Mức nhẹ bộ nhớ cho điện thoại, máy yếu | `graphics/device.js` |
| Độ chói của hình chiêu | `RA` trong `race/skills/effects/toolkit.js` |
| Xã: đất, đường, nhà, cây, cột điện ngoài trung tâm | `village/region/ground.js`, `houses.js`, `index.js`, `roadside.js` |
| Đất, nhà ngoài hành lang được vẽ tới bao xa; tấm đất thưa ở chân trời | `village/region/far-view.js` |
| Tóc, váy, áo choàng: mấy người được tính đủ, xa bao nhiêu thì dùng bản nhẹ | các số `SO`, `XA`, `BU`, `LAP` đầu `race/hero/hero-extras.js` |
| Màu, chữ, khung chung của giao diện (nền sơn tối, vàng đồng, đỏ son) | các biến `--vang`, `--kem`, `--go`, `--son`, `--tua` ở đầu `ui/style.css`; màn nào cũng lấy từ đây |
| Cưỡi vật bay trong xã, tốc độ bay | `village/riding.js` |
| Tên địa danh, nơi tới nhanh trên bản đồ | `village/region/places.js` |
| Trục ngã tư vào trường mầm non trong xã | `scenes/stage-1/kindergarten-road.js` (ghép cảnh 3 vào cảnh 1) |
| Thác Mây trong xã | `scenes/stage-1/may-waterfall.js` (ghép cảnh 2 vào cảnh 1); đổi gốc toạ độ: `scenes/common/graft.js` |
| Bến xe, cây xăng Dũng Thủy, Điện Máy Xanh, nhà mái vòm, sân bóng, uỷ ban Thạch Lâm trong xã | danh sách, san phẳng đất, đồ dùng chung: `scenes/stage-1/real-places.js`; nhà: `market-shops.js`, `bus-station.js`, `lane-office.js` |
| Sông, suối trong xã: lòng sông, mặt nước, bờ cát, cây ven bờ | `village/region/data.js` (`tamSong`), `ground.js`, `index.js` (`oBo`) |
| Trang chọn: ba thể loại, bốn trường, các trò | `ui/loading/modes.js`; trường và chỗ đứng: `village/region/schools.js` |
| Mã tải riêng từng chế độ | các tệp `main-*.js`, xem bảng ở đầu tệp này |
| Chơi trọn màn hình trên điện thoại (chạm là mở), lời nhắc thêm vào màn hình chính | `ui/loading/app-mode.js`; khai báo app: `khaiBaoApp` trong `tools/build.mjs`; biểu tượng: `ui/app/`, vẽ lại bằng `node tools/make-app-icons.mjs` |
| Bảng âm thanh trong xã | `village/sound-panel.js` |
| Đổi tên, đổi anh hùng trong xã | `village/screens.js`, `page.html` |
| Phòng chờ chạy đua | `network/lobby.*`; luồng: `FLOW.md` |
| Bảng đăng nhập, online, chat, lời mời | `social/login.js`, `social/index.js`, `social/style.css`; máy chủ: `server/social.js`, `server/account/` |
| Lời chỉ dẫn lần đầu | `guide/steps.js` (câu chữ, chỗ chỉ), `guide/index.js` (cách hiện) |
| Kho tài khoản | `server/account/store.mjs` chọn Postgres (`postgres.mjs`) hoặc tệp trên máy, cùng một bộ lệnh; thêm trường mới vào tài khoản thì không phải sửa bảng |
| Trang quản trị `/quan-tri` | `server/account/admin.mjs` (quyền, việc làm được), `server/account/admin.html` (trang); công tắc mở, tắt trò: `server/switches.mjs` |
| Ảnh nền điện ảnh của ba trò | `ui/maps/{shooter,nem-con,race}{,-tall,-small}.webp`; dựng lại bằng `tools/key-art/` |
| Độ nét của hình 3D | `graphics/sharpen.js` (phóng to có làm nét), `graphics/lean-ground.js` (tô đất gọn) |
| Bóng nắng của người, mặt sông | `graphics/sun-shadow.js`, `graphics/water.js`; lề đất có cỏ: `leDat` ở `graphics/building-materials.js` |
| Nhà cửa một cảnh | tệp cùng tên địa danh trong `scenes/stage-N/` |

## Thêm một anh hùng

Thêm một mục vào `ANH_HUNG` trong `data/heroes.js`: tên, `mau` (áo và nút), `sang` (hiệu ứng), ba chiêu theo thứ tự chậm, giữ, nhanh, mỗi chiêu một `id`. `sang` phải khác mọi anh hùng khác. Thêm `hieu` (danh hiệu), `tich` (sự tích), chân dung vào `ui/portraits/` và phông nền vào `ui/hero-select/backdrops/`. Rồi thêm hình của ba `id` đó vào `race/skills/effects/` và ba biểu tượng vào `ui/icons/`. Menu, nút, máy và bài kiểm tra tự nhận. Chỉ khi cần kiểu ra đòn mới thì mới sửa `KIEU`, `skill-rules.js` và `skill-visuals.js`.

## Quy ước

1. **Một đối tượng chung cho mỗi khu:** `dh` (đồ họa), `canh` (cảnh), `game` (trận). Mỗi tệp xuất một hàm nhận đối tượng đó: lấy thứ mình cần ở dòng đầu, ghi thêm thứ mình làm ra ở cuối.
2. **Biến đổi theo thời gian luôn viết đầy đủ** `game.tDua`, `game.pha`. Đừng tách ra biến riêng ở đầu hàm, vì sẽ giữ giá trị cũ.
3. **Thứ tự nằm ở `index.js`** của từng khu. Phần sau dùng kết quả phần trước.
4. **Cảnh dùng số ngẫu nhiên cố định** (`rnd`, `rr`) để lần nào cũng ra cùng một cảnh. Thêm lời gọi ở giữa sẽ làm cây cối phía sau đổi chỗ. Bỏ một lời gọi cũng vậy: thay bằng `canh.boQuaSo(n)` để nhảy qua đúng số lần nó đã lấy.
5. Tệp dài quá chừng 400 dòng thì tách. Tệp con xuất một hàm, nhận đối tượng chung (`game`, `canh`) và một gói những thứ riêng cần thêm.
6. Giống nhau từ hai cảnh trở lên thì đưa vào `scenes/common/`.
7. Không vá chuỗi trong mã đã dựng. Cần đổi thì sửa thẳng trong `src`.

## Tải trang (bản web)

`game.html` vẫn là một tệp chạy được khi không có mạng. Bản web thì chia gói:

| Gói | Lúc nào tải |
|---|---|
| `index.html`: khung trang, kiểu dáng, màn tải | Trước hết, chỉ vài chục KB nên màn tải hiện ngay |
| Mã game | Ngay sau khung trang |
| Dữ liệu bản đồ | Chỉ của bản đồ đang vào. Trong phòng, chủ phòng chọn đường nào thì lấy sẵn đường đó |
| Anh hùng | Của mình trước. Trong xã: ai xuất hiện thì tải người đó, mở màn đổi nhân vật mới tải đủ tám. Phòng đua: bảy người kia tải nền |
| Tranh, chân dung, phông nền | Khi màn hình cần tới |

- Các gói nằm ở `server/public/t/`, tên có mã theo nội dung. Trình duyệt giữ lại mãi, chỉ tải lại gói nào đổi. Đừng sửa tay thư mục này.
- **Xã dựng sẵn**: tệp `.chunk` trong `t/` là xã Thạch Quảng đã dựng xong, do `npm run bake` ghi ra (chừng một phút rưỡi, cần Edge hoặc Chrome). Trang chỉ dựng địa hình rồi nạp khu quanh người chơi: mặt đất và cây cả xã, nhà to trong vòng 2 km (điện thoại gần hơn, lên cao thì xa hơn), món nhỏ trong vòng 170 m, cỏ và bụi trong tầm thấy. Tệp nằm sẵn dạng brotli, máy chủ gửi nguyên và trình duyệt tự mở; máy không nhận brotli thì máy chủ đổi sang gzip. Sửa gì trong `scenes/`, `graphics/`, `data/` thì chạy lại `npm run bake`; quên thì `npm run build` nhắc và trang tự dựng cả xã như trước: vẫn đúng nhưng chờ lâu gấp ba, tốn gấp đôi bộ nhớ. Mã ở `village/baked/`: `export.js` ghi, `load.js` nạp, `coding.js` cách ghi số.
- Thêm vật liệu có mã riêng (`onBeforeCompile`) vào cảnh 1 thì đặt `customProgramCacheKey` và thêm tên đó vào hàm `ma` trong `village/baked/load.js`.
- Dựng lại bản web xong phải khởi động lại máy chủ, vì nó giữ các gói trong bộ nhớ.
- Tệp `.js .json .hero .model .chunk` trong `t/` đều nằm sẵn dạng brotli (`build.mjs` nén, `server/index.mjs` khai `br`); đọc trực tiếp từ ổ đĩa phải giải nén.
- Hình nào thêm bằng `import` thì `build.mjs` tự tách, không phải khai báo.

## Vào cảnh nhanh

- `HET.bienDich()` (`graphics/post-processing.js`) cho card đồ họa chuẩn bị mọi vật liệu cùng lúc khi màn tải còn hiện. Đổi kiểu đổ bóng, thêm đèn, đổi chế độ màu sau bước này sẽ làm khung hình đầu đứng vài giây.
- Hàm được gọi hàng trăm nghìn lần khi dựng cảnh (`Nr` trong `scenes/common/route.js`, `zp` ở Thác Mây, `ganSong` trong `village/region/data.js`, `traiRa` trong `mesh-tools.js`) đã viết lại để tính nhanh, kết quả giống từng số. Sửa chúng thì phải giữ đúng kết quả cũ.

## Giữ cho mượt trên điện thoại

Điện thoại nghẽn ở bộ xử lý chứ không phải ở độ nét, nên bớt việc mỗi khung hình trước rồi mới nghĩ tới giảm hình.

- **Vải** chỉ tính đủ cho vài người gần máy quay nhất (`poseSheet`); người khác uốn theo công thức (`bayNhe`).
- **Đất và nhà ở xa** gộp thành một tấm thưa hoặc ẩn đi. Thêm nhóm lưới mới trải khắp xã thì cho nó qua `far-view.js`, đừng để vẽ cả xã lúc đang đua.
- **Đừng đọc cỡ trang (`innerWidth`, `getBoundingClientRect`) xen giữa các lần đổi kiểu dáng**: mỗi lần đọc là trình duyệt xếp lại cả trang.
- Hình chiêu dựng sẵn dồn vào lúc đếm ngược (`dungMotCai` trong `effects/pool.js`). Vật cưỡi tải xong mới vẽ thử.
- Trận đua, Shoot, ném còn dùng bộ vẽ nhẹ `shooter/light-render.js` (`window.VE_NHE`): một mức, máy đuối thì tự bớt nét, `graphics/sharpen.js` phóng to có làm nét nên đừng bật khử răng cưa của canvas, đường đua không vẽ nhà cây xa hơn 400 m. Khi đó `pool.js` chỉ giữ vật cưỡi và lồng trói (`coHinh`), dấu báo còn lại ở `skill-visuals.js`; màu nhân vật đi thẳng ra màn hình (`mauThang` trong `hero-shading.js`).
- Sửa `graphics/block-visibility.js` hay tệp cảnh thì xã dựng sẵn thành cũ, phải `npm run bake`.

## Giữ bộ nhớ thấp

- **`SUC` trong `graphics/device.js`** là mức cắt giảm: 0 máy tính, 1 điện thoại và máy từ 4 GB bộ nhớ, 2 (siêu nhẹ) cho điện thoại từ 4 GB trở xuống hoặc khi lần tải trước bị trình duyệt tắt giữa chừng. Mức 2 bỏ vân nổi và món nhỏ chỉ thấy trong 85 m (xe máy, bàn ghế, biển nhỏ). Sập ba lần liền thì trang dừng và báo người chơi, không tự tải mãi.
- Ảnh vẽ bằng `tx()` bị thu nhỏ ở mức 1 và 2; bề ngang thật nằm ở `canvas.goc`.

- Dựng lưới nhiều đỉnh thì gom số bằng `Mang` (`village/region/grow-array.js`), đừng `push` vào mảng thường: tốn gấp nhiều lần bộ nhớ.
- **Lưới gốc là đồ tạm.** `graphics/mesh-packing.js` gộp cảnh (vật liệu ở `packed-materials.js`, ẩn hiện khối ở `block-visibility.js`) rồi thả hết lưới gốc. Đừng để hàm sống suốt trận (vật liệu, vòng lặp, nút bấm) nằm chung hàm với danh sách lưới gốc: nó giữ lại tất cả.
- **Dựng nhiều món rời thì gọi `gopDan(các nhóm)` giữa chừng**, xem `stage-1/roadside.js`. Chỉ gọi khi mọi món đã đặt xong vị trí.
- `flat(nhóm, scene)` làm rỗng nhóm sau khi gộp và bỏ món nhỏ ở xa đường (`graphics/distance-culling.js`).
- Khối đã gộp chỉ còn dữ liệu trên card đồ họa: sau khi vào trận, `geometry.attributes.*.array` có thể là `null`. Mất card đồ họa thì trang tự tải lại.
- Sửa cảnh xong chạy `npm run test:memory`.

## Vài tên viết tắt hay gặp

| Tên | Nghĩa |
|---|---|
| `me`, `RC` | người chơi ở máy này; danh sách người chạy (6, hoặc 14 khi chơi chung) |
| `r.nguoi`, `r.doi` | người thật cầm lái; đội (chỉ có khi chơi chung) |
| `rieng(r, f)` | làm `f` chỉ cho người `r` thấy, nghe |
| `game.khach` | máy người chơi khi chơi chung: chỉ vẽ, không quyết luật |
| `r.m`, `r.t`, `r.h` | mét dọc đường, lệch ngang, độ cao khi nhảy |
| `r.st`, `r.inv` | giây còn đứng vì dính bẫy; giây còn bất tử sau hồi sinh |
| `r.anh`, `r.ra` | anh hùng của người chạy; chiêu đang ra |
| `game.DON_CHIEU` | các đòn chiêu đang diễn ra |
| `r.cham`, `r.troi`, `r.nhanh`, `r.mien` | thời điểm hết chậm, hết trói, hết tăng tốc, hết miễn chiêu |
| `game.tDua`, `game.pha` | giờ của trận; giai đoạn: menu, dem, chay, xong |
| `D`, `Pt(f,t)`, `P(m,t)` | dữ liệu đường; đổi vị trí trên đường ra toạ độ 3D |
| `DP` | thư viện đồ họa của cảnh |

## Công cụ `game/tools`

- `build.mjs`: dựng game. Thêm `--readable` để mã không bị nén khi dò lỗi.
- `bake-village.mjs`: dựng sẵn xã cho bản web, bảng kê ở `map/village-baked.json`.
- `tests/view.mjs`: chụp trong game từ đúng chỗ đứng của một ảnh đường phố để so với ảnh thật (`--rong=` bề ngang ảnh).
- `map-covers.mjs`, `map-covers.py`: chụp ảnh nền màn tải và thẻ chọn chế độ ở Ngã Ba và các đường đua, rồi đổi ra `src/ui/maps/*.webp`. Ảnh nào ra đen thì chụp lại riêng ảnh đó.
- `tests/memory.mjs`: đo bộ nhớ từng cảnh, báo hỏng nếu phình.
- `tests/tracks.mjs` (cả 7 đường), `skills.mjs` (từng chiêu), `balance.mjs` (độ khó): chạy ẩn Edge hoặc Chrome.
- `tests/shooter.mjs`: màn chọn chế độ, đấu súng, ống ngắm, lái xe, vòng bo, đường thông, nút điện thoại, trọn một trận máy đấu máy.
- `tests/nem-con.mjs`: màn ném còn: từng đòn, 24 chiêu và 12 linh thú, cây còn, nút máy tính và điện thoại, bản web, trọn trận máy đấu máy; `--tran=12` để đo cân sức hai đội và 12 con giáp.
- `nem-con-people/`: dựng và soi bốn nhân vật ném còn và 12 con giáp (`zodiac*.js`); `crop-portraits.py` cắt ảnh chọn nhân vật ra `src/ui/zodiac/`; `shrink-images.py` nén ảnh trong mô hình, chạy sau khi đóng gói lại.
- `nem-con-shots.mjs`: chụp màn chọn và từng chiêu ném còn để duyệt hình.
- `tests/race-speed.mjs`: đo tốc độ vẽ của đường đua lúc cả đoàn cùng ra chiêu (`--man`, `--dt`, `--file` để so với bản khác), chỉ đo, không chấm.
- `tests/shooter-rules.mjs`: luật Shoot bằng mã, không cần trình duyệt: bơm máu, gục và cứu, đổi súng, khói, máy đấu máy.
- `tests/mouse.mjs`: chuột của đấu súng và ném còn (`--con`) trên máy tính.
- `tests/shooter-speed.mjs`: đo tốc độ vẽ của đấu súng và ném còn (`--con`, `--dt`, `--cham=4` ép máy chậm, `--soi` tìm hàm nặng), chỉ đo, không chấm.
- `tests/nem-con-online.mjs`: Loạn 12 Linh Thú qua mạng: phòng, con giáp không trùng, trận 12 người có độ trễ, trang thật. `tests/slow-net.mjs`: đường truyền chậm giả, dùng chung.
- `tests/tic-tac-toe.mjs`: Cờ X O: luật, sức ba mức máy, chơi thật ở ba cỡ màn hình. `tic-tac-toe-cover.mjs`: chụp ảnh bìa.
- `tests/shooter-online.mjs`: đấu súng qua mạng: phòng, sẵn sàng, ghép nhanh, trận 8 người có độ trễ, nối lại, bấm thử trên trang thật.
- `tests/speed.mjs`: đo lượng tải, thời gian vào và mili giây mỗi khung của bốn chế độ; `--ho-so` in hàm tốn thời gian.
- `tests/server.mjs`: mở máy chủ thử với kho tạm, tạo tài khoản thử. Bài nào cần máy chủ đều dùng tệp này.
- `tests/account.mjs`, `tests/postgres.mjs`, `tests/crowd.mjs`: tài khoản và chat; kho Postgres (`--dong` để đo 50.000 tài khoản); 100 người trong xã.
- `tests/flow.mjs`: hai người đăng kí, gặp nhau, chat, mời nhau vào phòng đua, đua, rời trận.
- `key-art/`: ảnh nền điện ảnh: `shoot.mjs` chụp từng lớp trong game, `compose.py` ghép ánh sáng, khói, tàn lửa.
- `map/`: tải và đóng gói dữ liệu bản đồ của xã, xem `MAP.md`.
- `map/fill-corridor.mjs`: thêm khối nhà và ngõ còn thiếu dọc đường Hồ Chí Minh vào `data/stage-1.json`, theo hình nhà thật. Chạy lại được nhiều lần: phần thêm lần trước (`them: 1`) được thay mới. Xong thì chạy `npm run export-cover`.
- `hero/`: dựng nhân vật 3D từ ảnh mẫu, xem `HEROES-3D.md`.
