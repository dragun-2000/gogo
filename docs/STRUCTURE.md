# Cấu trúc mã nguồn game

## Đường đi của chương trình

```
main.js ─► scenes/stage-N/index.js ─► scenes/enter-race.js ─► race/index.js
            dựng đường và cảnh       nối cảnh với trận    chạy trận đua
```

Mỗi lần mở trang chỉ dựng một cảnh, ghi trong địa chỉ (`#c=1`, `#c=2`, `#c=3`). Đổi sang đường ở cảnh khác thì trang tải lại.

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
| `network/` | Chơi chung: dữ liệu gửi qua mạng, phòng chờ. Máy chủ nằm ở `game/server/`. Xem `MULTIPLAYER.md` |
| `data/` | Bảy đường chạy, ba mức khó, dữ liệu bản đồ |
| `models/heroes/` | Tám nhân vật 3D và bộ động tác chung, đã đóng gói |

## Muốn sửa gì thì mở tệp nào

| Muốn sửa | Tệp |
|---|---|
| Tốc độ, nhảy, máy điều khiển, về đích | `race/core/race-rules.js` |
| Luật bẫy, sự kiện bất ngờ | `race/world/traps.js`; hình bẫy: `race/world/trap-models.js` |
| Quân phục kích | `race/world/ambush.js` |
| Anh hùng, tên chiêu, màu, thời gian hồi, tầm đánh | `data/heroes.js` |
| Luật chiêu, cách máy ra chiêu và né chiêu | `race/skills/skill-rules.js` (người và máy dùng chung) |
| Dấu báo né và hình chiêu đơn giản (khi ở xa) | `race/skills/skill-visuals.js` |
| Hình riêng của từng chiêu | `race/skills/effects/`, mỗi anh hùng một tệp; quy ước ghi ở `index.js` |
| Lớp hình kiểu tu tiên của mọi chiêu (trận pháp, linh thú, cột sáng, sét, sóng), màu từng anh hùng | `race/skills/effects/aura.js`, bảng `KHI`; tranh linh thú: `effects/spirits/` (nền đen, chỗ sáng là chỗ hiện) |
| Vật cưỡi bay khi tăng tốc, độ cao bay | `race/skills/effects/mounts.js` (rồng nước ở `lac-long-quan.js`); khối chim, hổ, ngựa, rồng: `effects/models.js` |
| Vùng trúng của chiêu | `KIEU` trong `data/heroes.js` |
| Trời sầm lại khi ra chiêu | `phuToi` trong `race/skills/effects/pool.js` |
| Số hình chiêu vẽ đầy đủ cùng lúc | `race/skills/effects/pool.js` |
| Biểu tượng chiêu | `ui/icons/` (ảnh gốc ở `thiet-ke/chieu-24/bieu-tuong/`) |
| Nút chiêu, chọn anh hùng | `race/skills/skill-buttons.js` |
| Hình và động tác nhân vật | `race/hero/hero-model.js`; dáng riêng (dính bẫy, cưỡi ngựa, lướt rồng): `race/hero/runner-rig.js`. Cách dựng: `HEROES-3D.md` |
| Mặt đường nhựa, lề đất, tường, mái | `graphics/building-materials.js`; màu tán cây: `graphics/foliage.js` |
| Thác Mây (cảnh 2) | bậc đá: `scenes/stage-2/terrain.js`; nước, đá: `waterfall.js`; cây quanh thác: `waterfall-plants.js`; quán: `huts-shops.js`; sông: `ground.js` |
| Khu ngã tư Thạch Quảng (cảnh 1 và 3) | `scenes/common/thach-quang-town.js`; hai cửa hàng riêng và biển lớn: `scenes/stage-1/roadside.js` |
| Máy quay | `race/core/render-frame.js` |
| Chữ, nút, menu | `ui/page.html`, `style.css`, `menu.js`, `hud.js`, `controls.js` |
| Đường chạy, độ khó | `data/tracks.js` |
| Mức đồ họa Nhẹ, Vừa, Đẹp | `graphics/quality.js` |
| Nhà cửa một cảnh | tệp cùng tên địa danh trong `scenes/stage-N/` |

## Thêm một anh hùng

Thêm một mục vào `ANH_HUNG` trong `data/heroes.js`: tên, `mau` (áo và nút), `sang` (hiệu ứng), ba chiêu theo thứ tự chậm, giữ, nhanh, mỗi chiêu một `id`. `sang` phải khác mọi anh hùng khác. Rồi thêm hình của ba `id` đó vào `race/skills/effects/` và ba biểu tượng vào `ui/icons/`. Menu, nút, máy và bài kiểm tra tự nhận. Chỉ khi cần kiểu ra đòn mới thì mới sửa `KIEU`, `skill-rules.js` và `skill-visuals.js`.

## Thư mục `game/legacy`

Chiêu và mô hình cũ (Nga Mi, tám môn phái). Game không dùng, lệnh dựng không đọc tới; chỉ giữ để tham khảo, xoá cả thư mục cũng không ảnh hưởng.

## Quy ước

1. **Một đối tượng chung cho mỗi khu:** `dh` (đồ họa), `canh` (cảnh), `game` (trận). Mỗi tệp xuất một hàm nhận đối tượng đó: lấy thứ mình cần ở dòng đầu, ghi thêm thứ mình làm ra ở cuối.
2. **Biến đổi theo thời gian luôn viết đầy đủ** `game.tDua`, `game.pha`. Đừng tách ra biến riêng ở đầu hàm, vì sẽ giữ giá trị cũ.
3. **Thứ tự nằm ở `index.js`** của từng khu. Phần sau dùng kết quả phần trước.
4. **Cảnh dùng số ngẫu nhiên cố định** (`rnd`, `rr`) để lần nào cũng ra cùng một cảnh. Thêm lời gọi ở giữa sẽ làm cây cối phía sau đổi chỗ.
5. Giống nhau từ hai cảnh trở lên thì đưa vào `scenes/common/`.
6. Không vá chuỗi trong mã đã dựng. Cần đổi thì sửa thẳng trong `src`.

## Giữ bộ nhớ thấp

- **Lưới gốc là đồ tạm.** `graphics/mesh-packing.js` gộp cảnh rồi thả hết lưới gốc. Đừng để hàm sống suốt trận (vật liệu, vòng lặp, nút bấm) nằm chung hàm với danh sách lưới gốc: nó giữ lại tất cả.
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

- `build.mjs`: dựng game. Thêm `--de-doc` để mã không bị nén khi dò lỗi.
- `tests/memory.mjs`: đo bộ nhớ từng cảnh, báo hỏng nếu phình.
- `tests/tracks.mjs` (cả 7 đường), `skills.mjs` (từng chiêu), `balance.mjs` (độ khó): chạy ẩn Edge hoặc Chrome.
- `hero/`: dựng nhân vật 3D từ ảnh mẫu, xem `HEROES-3D.md`.
