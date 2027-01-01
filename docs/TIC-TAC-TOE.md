# Cờ X O

Mở ở trang chọn: Giải trí, thẻ Cờ X O; hoặc thẳng bằng `#xo=1`. Mã ở `game/src/tic-tac-toe/`.

## Luật

- Bàn không giới hạn. Lúc đầu hiện 9 × 9 ô; đánh gần mép thì phiến đá mới trồi từ dưới hồ lên, lúc nào cũng còn ít nhất bốn hàng ô trống quanh quân ngoài cùng.
- Năm quân liền nhau theo hàng ngang, dọc hay chéo là thắng ván, không chặn hai đầu. Ai thắng hai ván trước thì thắng trận. Không có hòa.
- Đấu với máy (Dễ, Vừa, Khó) hoặc hai người chung một máy. Chưa chơi qua mạng.
- Người dùng xin bàn mở rộng vô hạn thay cho chín ô (02/01/2027). Người dùng chốt giữ luật năm quân cùng ngày (`DAY` trong `rules.js`).

## Điều khiển

| | Điện thoại | Máy tính |
|---|---|---|
| Đặt quân | Chạm ô. Bàn đang thu nhỏ thì chạm hai lần | Bấm chuột, hoặc mũi tên rồi Enter |
| Dời bàn | Kéo một ngón | Kéo chuột trái |
| Phóng | Chụm hai ngón | Lăn chuột, phím + và - |
| Nhìn quanh | | Kéo chuột phải |
| Đổi góc nhìn | Nút con mắt | Nút con mắt, phím V |

Điện thoại mặc định nhìn từ trên cao cho ô đều nhau, máy tính mặc định nhìn từ sau lưng.

## Mã

| Tệp | Việc |
|---|---|
| `rules.js` | Luật và máy, không đụng hình ảnh. Khó tính trước chuỗi ép thắng nhưng dừng sau 90 mili giây để không đứng hình |
| `arena.js` | Hồ sen, đình, tháp, bàn đá. Cảnh quanh hồ chia theo phía, bàn nới thì dạt ra theo (`gian`, `gianTinh`) |
| `pieces.js` | Quân X ngọc, O chàm viền vàng, hạt sáng, pháo hoa. Quân nằm yên dồn vào lưới nhiều bản nên trăm quân vẫn ba lệnh vẽ |
| `index.js` | Diễn biến ván, máy quay, chạm và phím |
| `view.js` | Khung chữ |

Nhân vật, linh thú, tiếng dùng lại của `nem-con/`.

## Thử

- `npm run test:tic-tac-toe` (thêm `-- --shots=THƯ_MỤC` để lưu hình). Đừng chạy cùng lúc với `npm run test`: hai bài tranh máy, `tracks.mjs` báo không khởi động được.
- Ảnh bìa: `node tools/tic-tac-toe-cover.mjs THƯ_MỤC`, đổi sang webp rồi lưu vào `src/ui/maps/`.
- Số đo trên máy làm việc, ngày 02/01/2027: tải 1,6 MB; bàn rộng nhất trong bài thử 130 đến 148 lệnh vẽ; Khó thắng Vừa 18 trên 20 ván, Vừa thắng Dễ 18 trên 20.
