# Loạn 12 Linh Thú

Tên cũ: Đại Chiến Ném Còn. Người dùng đổi tên ngày 01/01/2027; mã và tệp vẫn gọi là `nem-con`.

Đi lại và sinh tồn như PUBG Mobile, đòn đánh như Gunny. Cùng bản đồ, vòng bo, ô tô, thùng tiếp tế với Shoot (`SHOOTER.md`). 6 đấu 6, 12 con giáp không trùng: **đấu với máy**, hoặc **hai đội người thật qua mạng** (bản web).

Vào từ nút "Loạn 12 Linh Thú" ở màn chọn chế độ, hoặc địa chỉ `#m=1&ban=1&con=1`. `ban=1` để tải đúng phần bản đồ của khu đấu, `con=1` để chọn màn này.

## Chơi đội qua mạng

- Nút "Chơi đội qua mạng" ở màn vào chơi. Bốn phòng có sẵn `LT01` tới `LT04`, mỗi phòng 12 ghế, mỗi đội 6. "Vào phòng nhanh" đưa tới phòng đang chờ đông nhất. Đường dẫn mời: `#m=1&ban=1&con=1&phong=LT01`.
- Cả phòng không ai trùng con giáp: vào phòng thì giữ con hay chơi nếu còn trống, không thì nhận con trống đầu tiên; bấm hàng 12 con để đổi trước khi bấm Sẵn sàng.
- Không có máy lấp chỗ trống. Mỗi đội có ít nhất một người là đánh được.
- Máy chủ là trọng tài: trúng, máu, linh thú, chuộc bạn đều do máy chủ tính. Máy người chơi đoán trước phần đi lại và quả còn mình ném cho khỏi thấy trễ.
- Đường ngắm vẽ trọn cho mọi người, như mức Dễ.
- Mã: `src/nem-con/net-protocol.js` (gói tin), `src/nem-con/net.js` (máy người chơi), `server/spirit-room.js` (phòng). Phòng chờ, ghế, nối lại dùng chung với Shoot. Đổi cách gửi thì tăng `PB_CON`. Thử: `npm run test:nem-con-online`.

## Góc nhìn, ngồi trốn

- Mặc định **nhập vai** (nhìn từ mắt nhân vật). Phím `V` hay nút góc phải trên để đổi sang sau vai; nhớ ở khóa `nc.goc2`.
- Lúc đầu và lúc xuống xe nhìn hơi ngẩng lên (`NHIN`), góc ném cộng thêm `GOC`, nên nhìn thẳng mà dồn đủ lực là ném xa nhất. Trên điện thoại, hết địch trước mặt thì góc nhìn tự ngẩng lại.
- Địch đang nhìn thấy có dấu đỏ trên đầu (9 tới 140 m). Núp sau tường thì không hiện.
- **Ngồi trốn**: phím `C` hay nút Ngồi. Ngồi yên, 2 giây chưa đánh: quá 13 m thì mất dấu đỏ và máy không thấy (giữa đường trống: máy thấy tới 28 m), linh thú quá 10 m không đánh hơi được.

## Vì sao làm lại (01/01/2027)

Người dùng thấy bản đầu giống bắn súng thông thường. Lý do: còn bay gần như thẳng 48 m mỗi giây và chỉ trúng khi chạm người, nên chỉ là khẩu súng bắn chậm; cả đội chung ba chiêu; vật chắn là an toàn tuyệt đối; không có gì trên bản đồ để tranh ngoài mạng người.

**Người dùng đổi lại một phần cùng ngày**: quả thường ném thẳng như đạn cho cận chiến, trúng một người, bớt mất máu; chiêu thì giữ cách dồn lực câu xa; có nút đổi sang câu xa cho quả thường. Vì vậy điều 1 và 2 dưới đây nay chỉ đúng với chiêu và kiểu câu xa.

Bốn điều bản mới phải giữ:

1. **Canh lực, không canh tâm.** Giữ để dồn lực, thả để ném, còn bay cầu vồng theo gió.
2. **Đánh vào chỗ đất, không đánh vào người.** Quả nào cũng nổ cả vùng; đứng chụm là thua, đứng yên là chết.
3. **Mỗi người một việc.** Mười hai con giáp, mỗi con một việc, chiêu nối được với nhau.
4. **Ném còn phải có cây còn.** Ném lọt vòng là chuộc được bạn về.

## Luật

Mọi con số ở `src/nem-con/rules.js`.

- **Quả thường có hai kiểu**, đổi bằng phím `E` hoặc nút cạnh nút Ném (máy nhớ ở khóa `nc.cau`; trong mã là `r.cau`):
  - **Ném thẳng** (mặc định): giữ nút là ném liên tục tới đúng chỗ tâm chỉ (`THANG`). Chỉ người bị trúng mới mất máu, người đứng cạnh không sao. Gió không đẩy. Tầm 40 tới 60 m tùy người (`xa`); trong 18 m đau trọn, hết tầm còn 55%, quá tầm thì còn đuối và rơi xuống.
  - **Câu xa** (`CAU`): giữ lấy lực, thả thì bay cầu vồng qua vật che, nổ nhỏ 3,4 m, đau gấp 1,4 quả ném thẳng nhưng ném thưa hơn.
- **Chiêu ném và câu xa**: chỗ rơi do góc, lực và gió, không phải do tâm ngắm chỉ vào đâu. 1,25 giây là đầy lực, xa nhất chừng 90 m. Chuột lên một độ thì góc ném lên đúng một độ. Dưới thanh lực ghi số góc và số lực; vạch trắng là lực của lần trước. Máy tính giữ thêm chuột phải để ngắm bổng qua mái nhà.
- **Mất máu ít hơn**: quả ném thẳng 6,5 tới 15,5 máu (quả nổ cũ 24 tới 43, chưa tính trúng giữa người), mọi chiêu nhân `DON_CHIEU` = 0,75.
- **Trái tim hồi máu** (`TIM`, `hearts.js`): 12 trái rải ngẫu nhiên trong vòng bo, hiện dấu cộng xanh trên bản đồ nhỏ. Nhặt được 35 máu, 15 giây sau trái khác mọc chỗ khác. Đầy máu thì không nhặt được. Máy yếu máu cũng tự đi nhặt.
- **Bay lâu đau hơn**, nhiều nhất thêm bốn phần mười. Ném bổng đau hơn nhưng địch có thời gian chạy.
- **Nổ cả vùng** (chiêu và câu xa), chiêu tới 10,7 m. Càng gần tâm càng đau: trong một phần tư bán kính đầu ăn trọn, ra xa giảm dần, tới mép còn 20%. Có vật chắn che giữa thì còn 35%: chỗ nấp vẫn đỡ đòn nhưng không còn an toàn hẳn. Trúng ngay vào người thì thêm một phần tư. Không trúng đồng đội.
- **Gió** đổi mỗi 18 giây, từ lặng tới cấp 5. Cấp 5 đẩy quả ném 25 m lệch chừng 2 m. Đường ngắm: mức Dễ vẽ trọn và đã tính gió; mức Vừa vẽ trọn nhưng không tính gió; mức Khó chỉ vẽ nửa đầu.
- **Vòng đỏ dưới đất** báo chỗ còn của địch sắp rơi, lòng vòng đầy dần tới lúc nổ. Ai cũng né được nếu chịu nhìn.
- **Đòn nối**: địch đang chậm hay choáng thì ăn đau thêm một phần tư (số vàng).
- **Hứng**: tự đầy 2,3 mỗi giây; đánh trúng, chịu đòn, cứu người, ném lọt vòng thì thêm. Linh thú đánh trúng chỉ tính ba phần mười, kẻo chiêu lớn gọi ngay chiêu lớn. Đủ 100 thì ra chiêu lớn. Chiêu lớn không có giờ hồi.
- **Lấy còn**: máy tự làm khi hết còn hoặc rảnh tay 1,2 giây. Bắt còn và nút lấy còn đã bỏ theo lời người dùng (01/01/2027).
- **Máu** chỉ tự hồi tới một nửa. Muốn đầy phải nhặt trái tim, nhờ Mùi, bánh chưng, Hợi, thùng tiếp tế hay cây còn.

### Cây còn

Ba cột tre treo vòng trên phố: một ở Ngã Ba, hai ở hai bên cách chừng 95 m. Mở từ giây 20. Ném lọt vòng (cao 7 m, rộng 2,5 m) thì cả đội hồi 30 máu, người ném thêm 50 hứng, đồng đội thêm 25, và **chuộc một người đã bị loại**, hiện ra dưới gốc cây với sáu phần mười máu. Mỗi người chỉ được chuộc một lần. Cây nghỉ 40 giây, hai đội dùng chung.

Đây là chỗ lật kèo và là lý do để rời chỗ nấp: muốn cứu bạn thì phải ra đứng giữa phố mà canh lực.

### Đồ nghề

Nhặt thùng thì được giáp, đầy túi, hồi hai chiêu thường và một món đồ nghề. Mang một món một lúc.

| Món | Việc |
|---|---|
| Ném Ba | Quả kế tiếp thành ba quả |
| Còn To | Quả kế tiếp to và đau gấp rưỡi |
| Bánh Chưng | Hồi 50 máu |
| Cánh Diều | Bay tới chỗ tâm chỉ |
| Lọng Giấy | Vòm chặn còn 4 giây |

## Mười hai con giáp

Một trận đủ 12 con, không trùng. Năm nhóm việc, mỗi nhóm chia đôi cho hai đội (`VIEC` trong `match.js`), nên đội nào cũng có người cứu, đỡ, khống chế, sát thương và cơ động. Chọn con nào thì con cùng việc sang đội kia.

| Con | Vai | Chiêu 1 | Chiêu 2 | Linh thú (chiêu cuối) |
|---|---|---|---|---|
| Dần | Phá đội hình | Pháo Hoa | Thảm Lửa | Hổ Vồ: nhảy vồ hai lần, nổ rộng |
| Thìn | Ném xa | Còn Gió | Sao Băng | Rồng Lướt: bay xuyên mọi thứ |
| Dậu | Ném dồn | Chùm Ba | Còn Dội | Gà Chọi: hai con đuổi mổ |
| Tý | Quấy rối | Thỏi Vàng | Nẫng Chiêu | Đàn Chuột: ba con đuổi cắn, làm chậm |
| Tỵ | Khống chế | Vũng Bùn | Sóng Đẩy | Rắn Quấn: đuổi, choáng từng nhịp |
| Mão | Gài bẫy | Còn Mai Phục | Trống Hội | Thỏ Dậm: nhảy bốn cú, choáng |
| Mùi | Cứu đồng đội | Còn Lá Thuốc | Vườn Hoa | Dê Húc: mỗi cú hồi máu cho bạn yếu nhất |
| Hợi | Nuôi quân | Kẹo Lạc | Mâm Cỗ | Heo Ủn: ủn địch, chạy qua bạn thì hồi máu |
| Sửu | Đỡ đòn | Khiên Sen | Lọng Che | Trâu Húc: phóng thẳng, hất và choáng |
| Tuất | Canh giữ | Gầm Vang | Giữ Nhà | Chó Săn: đuổi nhanh nhất, làm chậm |
| Thân | Cơ động | Cưỡi Còn | Ném Đúp | Khỉ Quậy: chiêu của địch hồi chậm |
| Ngọ | Xung phong | Phi Nước Đại | Vó Ngựa | Ngựa Xông: ba con càn ngang phố |

Tên trong mã: `ot` Dần, `co` Thìn, `ga` Dậu, `rai` Tỵ, `meo` Mão, `nai` Mùi, `trau` Sửu, `soc` Thân, `chuot` Tý, `ngua` Ngọ, `cho` Tuất, `heo` Hợi.

### Linh thú

Luật ở `spirits.js`, hình ở `spirit-view.js`, số ở mục `thu` của chiêu thứ ba trong `rules.js`. Ba kiểu:

- `lao`: phóng thẳng, hơi bẻ lái, húc mỗi người một lần. Né: bước ngang.
- `san`: tự tìm đường đuổi địch gần, yếu hoặc đang chậm; cắn `can` miếng rồi tan. Né: chạy, hoặc ném nổ nó.
- `vo`: nhảy vào chỗ địch, chỗ đáp có vòng đỏ báo trước. Né: ra khỏi vòng.

Linh thú có máu, còn nổ trúng thì tan sớm; gặp Lọng Che của địch cũng tan. Vừa hết choáng thì 1,6 giây sau mới choáng lại được, để không ai bị giữ chân mãi.

Đã bỏ vì thừa hoặc nặng máy: Mưa Còn, Gọi Gió, Pháo Tép, Xoáy Nước, Màn Sương, Hội Xuân, Dậm Đất, Bão Còn.

Chiêu ném: **giữ nút chiêu để nhắm, thả để ném; chạm nhanh thì tự ném tới chỗ tâm chỉ**. Chiêu tại chỗ và linh thú thì bấm là ra.

Thêm chiêu mới thường chỉ cần khai trong `NV` ở `rules.js`. Thêm hình nút `c-<k>` ở `hud.js` (linh thú tự lấy mặt thú). Con vật mới: thêm vào `DO`, `TEP` trong `tools/nem-con-people/zodiac.js`, đóng gói, khai trong `CON` ở `spirit-view.js`.

## Nhận ra chiêu của ai

Mỗi con giáp một màu và một mặt thú (`zodiac.js`, đủ 12 con). Không chỉ dựa vào màu: chỗ nào cũng có mặt thú. Viền ngoài huy hiệu vẫn là màu đội, vòng đỏ báo chỗ rơi của địch giữ nguyên.

| Lúc | Thấy gì |
|---|---|
| Bắt đầu ra chiêu | Huy hiệu bật trên đầu, dấu dưới chân, thẻ trên màn hình ghi tên người và tên chiêu |
| Quả còn đang bay | Huy hiệu bay theo, dải lụa và tia sáng màu con giáp; trong vòng báo có mặt thú |
| Nổ | Bụi một màu con giáp, dấu in trên đất hơn một giây |
| Vùng để lại (lửa, bùn, hoa, lọng) | Dấu trên đất và huy hiệu lơ lửng tới khi hết |
| Đang có Khiên Sen, Ném Đúp | Dấu dưới chân |
| Trúng mình | Thẻ đổi nền đỏ, ghi "trúng bạn" |

Còn thường không mang dấu cho đỡ rối. Bẫy của địch chỉ lộ dấu khi lại gần 7 m, như cũ. Thẻ: chiêu lớn của ai cũng báo, chiêu thường chỉ báo của địch trong 45 m, nhiều nhất hai thẻ. Mọi lời báo (ai hạ ai, ra chiêu, trúng đòn) xếp một cột nhỏ ở góc phải trên (`#nc-tin`) để không che trận đấu. `seals.js` vẽ tất cả dấu bằng hai lệnh vẽ.

Ảnh ở màn chọn cắt từ tờ tranh của người dùng (`docs/con-giap/mau/12-con-giap.webp`) bằng `tools/nem-con-people/crop-portraits.py`, ra `src/ui/zodiac/`: đủ 12 con.

## Chiến thuật

Các bộ nối đáng tập:

| Bộ | Cách đánh | Khắc bởi |
|---|---|---|
| Giữ chân rồi nổ | Rắn Quấn hoặc Chó Săn bám địch, cả đội ném vào đó | Lọng Che, ném nổ linh thú |
| Bùn lửa | Vũng Bùn, rồi Thảm Lửa chồng lên | Phi Nước Đại (gỡ chậm), Sóng Đẩy |
| Đẩy vào bẫy | Gài Còn Mai Phục sau chỗ nấp, rồi Sóng Đẩy | Đứng xa vật chắn |
| Trống mở màn | Trống Hội, cả đội ném bổng cùng lúc | Tản ra trên 10 m |
| Lùa đàn | Ngựa Xông hay Trâu Húc ép địch dạt sang bên, Pháo Hoa chờ sẵn | Tản ra hai bên đường |
| Chuộc bạn | Lọng Che quanh cây còn, một người ném vòng | Pháo Hoa xuống gốc cây |

Nhịp một trận:

1. **0 tới 30 giây**: tản ra lấy thùng, chọn đồ nghề. Chưa ai có chiêu lớn.
2. **Vòng một, hai**: dò nhau bằng ném bổng, tích hứng, giành cây còn gần nhà.
3. **Có người bị loại**: bên đông hơn giữ cây còn, bên thiếu phải dụ địch ra rồi chuộc bạn.
4. **Vòng cuối**: chỗ đứng hẹp nên chiêu vùng mạnh nhất; đội còn giữ hứng cho chiêu lớn thường thắng.

## Phím

Máy tính: giữ chuột trái để ném, `E` đổi ném thẳng và câu xa, giữ chuột phải để ngắm bổng, 1 2 3 chiêu, G đồ nghề; còn lại như Shoot.

Điện thoại: giữ nút Ném; nút cạnh đó đổi ném thẳng và câu xa. Bật **Tự ném** (mặc định) thì ở kiểu ném thẳng chỉ cần đưa tâm vào địch trong tầm là tự ném; kiểu câu xa phải tự giữ lấy lực.

## Tệp trong `src/nem-con`

| Tệp | Việc |
|---|---|
| `rules.js` | Số liệu nhân vật, chiêu, gió, hứng, cây còn, đồ nghề, độ khéo của máy; công thức tính lực |
| `match.js`, `throws.js` | Trận đấu, đội hình, chuộc người; dồn lực, đường bay, nổ, chiêu, vùng, cây còn. Không đụng tới hình |
| `spirits.js`, `spirit-view.js` | Linh thú: luật đuổi, húc, vồ; hình |
| `hearts.js` | Trái tim hồi máu |
| `bots.js` | Máy: ngắm thẳng khi trong tầm, câu xa khi địch ngoài tầm hoặc vừa nấp; tính lực, bù gió, né chỗ sắp rơi, ra chiêu theo vai, ném vòng chuộc bạn |
| `effects.js` | Đường ngắm, vòng báo, vùng, cây còn, nổ |
| `zodiac.js`, `seals.js` | Màu và mặt thú 12 con giáp; dấu trên đất và huy hiệu trong cảnh |
| `fighter.js`, `ball.js` | Nhân vật và dáng đứng; quả còn |
| `first-person.js`, `controls.js`, `hud.js`, `style.js`, `sound.js` | Tay trước mắt, phím và nút, bảng trên màn hình, tiếng |
| `index.js` | Ghép tất cả, máy quay |

Bản đồ, vật chắn, vòng bo, ô tô, bản đồ nhỏ lấy thẳng từ `src/shooter`. **Khi xóa phần súng phải giữ lại** những tệp `index.js`, `match.js`, `bots.js` và `rules.js` ở đây còn gọi tới: `arena`, `roads`, `ground`, `covers`, `cover-spots`, `road-view`, `zone`, `cars`, `car-size`, `car-view`, `crates`, `minimap`, `bot-driver`, `effects`, `style`, `rules`, `hud-common`, `icons`, `light-render`.

Cách vẽ, màn vào chơi và cài đặt giống Shoot (`SHOOTER.md`, mục Cách vẽ nhẹ). Màu nhân vật đứng ngoài khâu chỉnh màu của cảnh (`toneMapped: false` trong `toon.js`).

## Nhân vật

**Trong trận dùng 12 mô hình con giáp** ở `src/models/zodiac/`, dựng từ bộ ảnh của người dùng bằng `tools/nem-con-people/zodiac*.js`; mặt lưng là phần đoán. Áo theo con giáp nên màu đội nằm ở viền người, vòng dưới chân và quả còn trên tay. Điện thoại dùng lưới thưa, ảnh nhỏ hơn.

Bốn người cũ dưới đây chỉ còn dùng ở đêm hội Tết.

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

`npm run test:nem-con` (dưới một phút). Đo cân sức: `node tools/tests/nem-con.mjs --tran=32` (chừng ba phút); mỗi trận đổi đội và đổi nhân vật của người chơi, vì để cố định thì số bị lệch.

Ngày 01/01/2027, bản ném thẳng, 36 trận máy đấu máy ở ba mức: Đỏ 18, Xanh 18, mỗi trận chừng 3 phút; từng con thắng 39 tới 61% (36 lượt mỗi con nên sai số chừng 8%). Hai đội phải xuất phát cách Ngã Ba như nhau (`LUI` trong `match.js`): lệch 62 m là một bên thắng 7 trên 10. Đây là số của máy chơi, người thật có thể khác. **Bản đồ khu phố đổi thì đo lại.**

Ảnh: `docs/nem-con/18-luat-moi-ngam.png`, `19-chon-nhan-vat.png` (bản trước con giáp), `20-chon-con-giap.png`, `21-chieu-con-giap.png` (bản trước linh thú), `22-linh-thu.png`, `23-linh-thu-dien-thoai.png`. Chụp lại: `node tools/nem-con-shots.mjs <thư mục> chon,ot:2,rai:2 [--dt]`.
