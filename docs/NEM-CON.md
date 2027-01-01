# Màn "Đại Chiến Ném Còn"

Cùng bản đồ, vòng bo, ô tô, thùng tiếp tế, một mạng mỗi người như PickGunny (`SHOOTER.md`); thay súng bằng quả còn và chiêu thức, thay nhân vật bằng Đội Xanh và Đội Đỏ. Hiện chỉ **đấu với máy** (5 đấu 5, điện thoại 4 đấu 4), chưa chơi qua mạng.

Vào từ nút "Ném còn" ở màn chọn chế độ, nút "Đại Chiến Ném Còn" ở menu bản một người, hoặc địa chỉ `#m=1&ban=1&con=1`. `ban=1` để tải đúng phần bản đồ của khu đấu, `con=1` để chọn màn này.

## Đòn đánh

Mọi con số ở `src/nem-con/rules.js`.

| | Đội Xanh | Đội Đỏ |
|---|---|---|
| Ném thường | Còn Chàm: ném dồn hơn, 7 quả một túi | Còn Lửa Hội: đau hơn, 6 quả một túi |
| Chiêu 1 | Còn Gió: bay thẳng, xuyên nhiều người, hất lùi | Pháo Hoa: nổ bột màu, trúng cả vùng 5 m |
| Chiêu 2 | Khiên Sen: đỡ 3 quả và hất trả về người ném | Còn Dội: nảy tường tối đa 4 lần, tự tìm địch, càng nảy càng đau |
| Chiêu 3 | Màn Sương: địch không nhìn xuyên được, đội mình đứng trong thì hồi máu | Mưa Còn: vòng đỏ báo trước 1,1 giây rồi trút còn xuống |

- Quả còn bay mất thời gian và rơi dần, nên phải ném đón đầu và địch có thể né.
- **Tụ lực** 0,8 giây: bay nhanh hơn và đau hơn tám phần mười.
- **Bắt còn**: giơ tay nửa giây. Bắt được thì đầy túi, chiêu hồi nhanh thêm 3 giây, quả kế tiếp là Còn Trả Lễ đau gấp 1,8. Không bắt được Còn Gió và Pháo Hoa.
- Ném trúng thì chiêu hồi nhanh hơn 0,7 giây. Nhặt thùng tiếp tế thì đầy túi và hồi hết chiêu.
- Người lái xe không ném được, khách ngồi cùng thì ném được nhưng không ra chiêu.

Máy tính: chuột trái ném, giữ chuột phải tụ lực, E bắt, 1 2 3 chiêu, R lấy còn; còn lại như PickGunny. Điện thoại: tâm chỉ đúng địch thì tự ném.

## Tệp trong `src/nem-con`

| Tệp | Việc |
|---|---|
| `rules.js` | Số liệu hai đội, chiêu, độ khéo của máy |
| `match.js`, `throws.js` | Trận đấu; ném, bắt, chiêu, quả còn bay. Không đụng tới hình |
| `bots.js` | Máy: ném đón đầu, tụ lực, bắt, ra chiêu |
| `fighter.js`, `ball.js` | Nhân vật và dáng đứng; quả còn |
| `effects.js` | Vệt lụa, cánh hoa, bột màu, khiên, sương, vòng báo, đèn trời |
| `first-person.js`, `controls.js`, `hud.js`, `style.js`, `sound.js` | Tay trước mắt, phím và nút, bảng trên màn hình, tiếng |
| `index.js` | Ghép tất cả, máy quay |

Bản đồ, vật chắn, vòng bo, ô tô, bản đồ nhỏ lấy thẳng từ `src/shooter`. **Khi xóa phần súng phải giữ lại** những tệp `index.js`, `match.js`, `bots.js` và `rules.js` ở đây còn gọi tới: `arena`, `roads`, `ground`, `covers`, `cover-spots`, `road-view`, `zone`, `cars`, `car-size`, `car-view`, `crates`, `minimap`, `bot-driver`, `effects`, `style`, `rules`, `hud-common`, `icons`, `light-render`.

Cách vẽ, màn vào chơi và cài đặt giống PickGunny (`SHOOTER.md`, mục Cách vẽ nhẹ). Màu nhân vật đứng ngoài khâu chỉnh màu của cảnh (`toneMapped: false` trong `toon.js`).

## Nhân vật

Bốn người chibi: `xanh-nam`, `xanh-nu`, `do-nam`, `do-nu`. Người dùng duyệt ngày 31/12/2026. **Một dáng chung**, người khác chỉ đổi màu và quần áo. Ảnh: `docs/nem-con/16-bon-nhan-vat.png`, trong trận `17-trong-tran.png`; so với mẫu của người dùng: `13-so-voi-mau-ban-moi.png`.

- Công cụ ở `tools/nem-con-people/`. `chibi.js`: dáng chung; bảng `CHUNG` là màu gốc, bảng `BO` khai màu của từng người. `nam: 1` đổi sang tóc ngắn, khăn thổ cẩm, áo có tà, quần ống rộng.
- Mẫu là tờ của người dùng: `docs/nem-con/mau/mau-4.webp` (tỉ lệ), `mau-3.webp` (mặt, hoa văn). `vai.py` cắt mặt và vải từ tờ 3 ra `duyet/vai-*.webp`; mặt nam là mặt đó bỏ lông mi dài, lông mày dày hơn.
- Hoa văn thêu khai bằng `theu()`: một hàm trả về cả màu lẫn độ nổi. Chi tiết nhỏ chỉ để trong ảnh hướng, đừng để trong khối.
- Tóc nặn liền một khối, đừng ghép từ nhiều ống. Váy một lớp (`motLop`), có lớp lót thì khi chạy lòi vệt đen.
- `pack.js`: `sai` là mức rút lưới chung (2,6), `tha` trong `chibi.js` chặn lại ở phần phải uốn hay có mép thêu. Mỗi tệp có hai lưới chung đỉnh: đầy đủ (21 đến 26 nghìn tam giác) và thưa (9 nghìn) cho điện thoại và người đứng xa hơn 16 m.
- Dáng dựng cao 1,48 m, vào game phóng 1,17 lần (`CO` trong `fighter.js`); ngồi ô tô thu lại 0,78 (`CO_XE`) cho đầu khỏi chọc nóc. Vùng trúng đòn trong `match.js` theo dáng này: đầu to hơn, thân thấp hơn.
- `first-person.js`: `XA` đẩy tay ra trước cho khỏi choán màn hình. Đẩy quá 0,2 m thì lộ chỗ cắt ở vai.

Trong thư mục `game` (mỗi người chừng một phút, chạy bốn người cùng lúc được):

```
node tools/nem-con-people/capture.mjs pack.js "ai=xanh-nu" src/models/nem-con
node tools/nem-con-people/capture.mjs look.js "nen=dfe6ee&goc=truoc,sau,ngang" <thư mục để ảnh soi>
```

## Kiểm tra

`npm run test:nem-con` (chừng một phút). Đo cân sức hai đội: `node tools/tests/nem-con.mjs --tran=12`. Ngày 31/12/2026, 72 trận ở ba mức: Đỏ thắng 40, Xanh 32, số lần hạ 210 và 217. **Bản đồ khu phố đổi thì đo lại**: cũng bộ số cũ từng hòa 18 đều, sau khi bản đồ đổi thì Xanh thắng 26 trên 36.
