# Kế hoạch mở rộng đấu súng v1.0.0: vòng bo ngã tư và ô tô

Ghi ngày 30/12/2026. **Đã làm đủ sáu bước trong ngày**, chờ người dùng chơi thử; cách chạy hiện nay xem `SHOOTER.md`, tệp này chỉ còn để tra vì sao làm vậy. Ý người dùng thêm giữa chừng: mỗi trận một mạng; chỗ trống nào cũng đi bộ qua được; ba siêu xe mui trần (đã duyệt, xe con vàng bỏ); bốn đường mở thêm vẽ tay. Khác kế hoạch: bo thu nhanh hơn (4 phút rưỡi) vì máy đấu máy hay xong trước khi bo về ngã tư.

## Hiện trạng và vì sao chán

| Phần | Hiện tại | Hệ quả |
|---|---|---|
| Bản đồ | một dải phố thẳng 700 m, đi lệch tim đường nhiều nhất 26 m, máy chỉ đi trong 13 m | chỉ có tiến và lùi, không vòng sau lưng địch được |
| Luật | năm điểm xếp thẳng hàng, phải chiếm lần lượt | lúc nào cũng biết địch ở đâu, trận nào cũng giống nhau |
| Vật chắn | rào, xe tải so le ngay giữa đường, cách nhau 11 tới 15 m | không có đường cho ô tô |
| Người | 4 đấu 4 (điện thoại 3 đấu 3), đi bộ | chạy lại sau khi hồi sinh dài và trống |

## 1. Bản đồ: ngã tư trung tâm làm tâm

Dùng đường thật đã có trong dữ liệu xã, nối thành ba vòng kín, không cụt:

| Cung đường | Lối đi | Đường mới | Một vòng | Chất riêng |
|---|---|---|---|---|
| Đường Hồ Chí Minh | bến xe, cây xăng, ngã tư, Điện Máy Xanh, nới thêm về bắc | 100 m | | rộng 9 m, xe chạy nhanh, dễ bị bắn |
| Vòng Đông | ngã tư, đường trường mầm non, về bến xe | 890 m | 1.280 m | thoáng, hợp ô tô, đánh vòng sau lưng |
| Vòng Tây | ngã tư, ngõ bê tông, lên phía bắc | 690 m | 1.080 m | ngõ hẹp 3 tới 4 m, hợp phục kích |
| Vòng Bắc | Điện Máy Xanh, khu nhà đông bắc | 490 m | 650 m | vòng ngắn, đổi hướng nhanh |

Tổng đường chơi từ 0,7 km lên khoảng 2,9 km.

**Không chỉ đi trên đường.** Mọi chỗ trống trong vòng bo đều đi bộ qua được: vườn, bãi cỏ, ruộng, giữa các hàng cây. Chỉ thân cây, tường và nhà mới chặn; tán lá và bụi cỏ thì đi xuyên qua và che tầm nhìn. Nhà cửa giữ nguyên như hiện nay. Ô tô ra khỏi đường thì chạy chậm lại.
 Vật chắn dời ra lề để giữa đường lọt ô tô, thêm chỗ nấp trên ba cung mới.

## 2. Luật mới: "Vòng bo Ngã Tư"

- Hai đội xuất phát ở hai đầu bản đồ, mỗi đội có sẵn hai ô tô. Máy tính 5 đấu 5, điện thoại 4 đấu 4.
- Vòng bo luôn lấy ngã tư làm tâm, thu dần: 480, 300, 170, 80, 30 m. Đứng ngoài thì mất máu, càng về sau càng nhanh. Một trận chừng 6 tới 7 phút.
- Mỗi người một mạng, không hồi sinh. Đội nào chết hết trước thì thua.
- Bo cuối thu tới hết nên trận nào cũng có kết quả, không cần tính giờ.
- Người chơi chết trước thì xem tiếp theo góc nhìn đồng đội.
- Bỏ luật chiếm năm điểm.

## 3. Ô tô

| Mẫu | Chất | Chỗ |
|---|---|---|
| Xe U-oát | cân bằng, leo lề tốt | 4 |
| Bán tải | trâu, chậm hơn | 4 |
| Siêu xe mui trần | nhanh nhất, mỏng nhất, ra khỏi đường thì chậm hẳn; ba mẫu Hỏa Long, Bão Biển, Tia Chớp | 2 |

- Tám xe: bốn ở hai điểm xuất phát, bốn rải trên các cung đường. Xe nổ thì sau một lúc có xe mới ở chỗ cũ.
- Lại gần bấm F (điện thoại: nút Lên xe). Lái bằng W A S D hoặc cần trái. Máy quay sau xe.
- Người lái không bắn được, người ngồi cùng thì bắn được. Đồng đội máy đứng gần sẽ tự lên xe bạn; bạn cũng lên ghế trống xe đồng đội lái để bắn.
- Tông địch gây sát thương theo tốc độ. Xe đỡ đạn, hỏng nặng thì bốc khói rồi nổ.
- Máy biết tự lấy xe khi phải đi xa, tới gần địch thì xuống.

## 4. Tối giản vũ khí và đồ

- Mỗi đội một súng trường có ống ngắm và một loại bom. Bỏ súng lục, bỏ nút Đổi súng.
- Chỉ một loại đồ nhặt: thùng tiếp tế, đi ngang là nhận giáp và đầy bom. Giữa trận thả dù một thùng lớn.
- Không có túi đồ, phụ kiện súng, xăng, hay nhặt đạn.

## 5. Màn hình

Bỏ thanh năm điểm. Thay bằng giờ thu bo, số người còn sống, thanh giáp, và bản đồ nhỏ có đường, vòng bo, đồng đội, xe, thùng (phím M phóng to).

## Các bước làm

| Bước | Việc | Tệp chính | Xong khi |
|---|---|---|---|
| 1 | Mạng đường, đo nền toàn bộ khu trong vòng bo, dời vật chắn | `data/tracks.js`, `ground-map.js`, `ground.js`, `covers.js`, `arena.js` | đi bộ trọn ba vòng và băng qua chỗ trống, không kẹt; máy tìm được đường tới mọi nơi |
| 2 | Vòng bo, luật một mạng, thùng tiếp tế, bỏ súng lục | `rules.js`, `match.js`, `bots.js`, tệp mới `zone.js` | máy đấu máy xong trận ở cả ba mức |
| 3 | Các mẫu xe (`car-models.js`, `super-cars.js`), lên xuống, lái, va chạm, nổ, tiếng máy | tệp mới `cars.js`, `car-models.js`; `controls.js`, `sound.js` | ô tô chạy trọn ba vòng |
| 4 | Máy biết lái và đi nhờ xe | `bots.js` | máy tự lái tới bo, không kẹt mãi |
| 5 | Bản đồ nhỏ, bảng thông tin, menu, nút điện thoại | `minimap.js` mới, `hud.js`, `style.js`, `index.js` | nút không đè nhau trên điện thoại |
| 6 | Dựng lại xã, kiểm tra, cập nhật `SHOOTER.md` | `npm run bake`, `build`, `test`, `test:shooter`, `test:memory` | đều đạt, chụp hình cho người dùng xem |

Mỗi bước chạy được riêng, nên có thể dừng lại xem và chỉnh.

## Rủi ro

- **Ngõ Tây hẹp**, có thể vướng tường hoặc cây. Bước 1 đo trước; chỗ nào không lọt xe thì dọn vật chắn, vẫn vướng thì để làm lối đi bộ.
- **Điện thoại nặng hơn**: đo nền cả vòng bo nên vùng nền lớn gấp hơn mười lần (tệp nền hiện 0,12 MB), thêm người và xe. Đo bằng `test:memory`, vượt mức thì giảm người trước.
- **Bản một tệp `game.html`** hiện bỏ cảnh trường mầm non khi đấu súng, cần nạp lại cho Vòng Đông nên mở chậm hơn.
- **Mã đang dọn dở**: `develop` còn nhiều tệp chưa commit. Nên commit phần đó trước để tách với việc này.

## Chưa làm ở v1.0.0

Đấu súng qua mạng, nhiều hơn hai đội, túi đồ, phụ kiện súng, xe máy. Không đưa lên web khi chưa hỏi.
