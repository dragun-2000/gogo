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
| `arena.js` | Hồ đêm hội: bàn đá lam ngọc khảm vàng, bệ cánh sen, đình ba mái, cầu cong, cây đào, dây đèn lồng. Cảnh quanh hồ chia theo phía, bàn nới thì dạt ra theo (`gian`, `gianTinh`) |
| `acting.js` | Cử động nhân vật, chồng lên dáng cơ bản của `nem-con/fighter.js`: chân bám đất, lấy đà, bước tới, ném theo bảng mốc `NEM`; nghĩ, tung quân cờ chơi, vẫy chào, nhảy mừng, buồn; đầu dõi theo ô và quân đang bay; tai, đuôi trễ theo quán tính |
| `pieces.js` | Quân X ngọc bích nạm vàng, O hổ phách đai vàng, vân đá tính bằng mã. Quân nằm yên dồn vào lưới nhiều bản nên trăm quân vẫn bốn lệnh vẽ |
| `index.js` | Diễn biến ván, máy quay, chạm và phím |
| `view.js` | Khung chữ |

Nhân vật, linh thú, tiếng dùng lại của `nem-con/`.

## Hình ảnh: người dùng đã chốt (02/01/2027)

- Nâng chất lượng bằng cử động và chi tiết nhân vật, quân cờ; **không dùng hiệu ứng màu mè** (lóa sáng, quầng đèn, hạt sáng, cánh hoa rơi, pháo hoa) vì nặng máy.
- Nhân vật cầm và ném **chính quân X, O**, không ném quả còn.
- Cho nhẹ máy: bóng cảnh dưới hồ chỉ vẽ lại khi máy quay dời hoặc sau 20 khung hình; nhiễu vân đá, sóng nước đọc từ một ảnh nhỏ; vật liệu trơn gộp làm một (`mChung`). Chỉ có hai nhân vật nên mọi máy dùng lưới và ảnh đủ nét.
- Bóng hồ chỉ soi lớp 0 (cảnh quanh hồ). Bàn, quân, người, cá, sen nằm ở lớp 1. Máy quay soi bóng của three.js chép cả lớp của máy quay chính nên `matNuoc` phải đặt lại lớp; quên thì mọi thứ bị vẽ hai lần.

## Thử

- `npm run test:tic-tac-toe` (thêm `-- --shots=THƯ_MỤC` để lưu hình). Đừng chạy cùng lúc với `npm run test`: hai bài tranh máy, `tracks.mjs` báo không khởi động được.
- Ảnh bìa: `node tools/tic-tac-toe-cover.mjs THƯ_MỤC`, đổi sang webp rồi lưu vào `src/ui/maps/`.
- Số đo trên máy làm việc, ngày 02/01/2027: tải 1,6 đến 1,7 MB; bàn rộng nhất trong bài thử tốn dưới 160 lệnh vẽ ở khung nặng nhất, là khung có vẽ lại bóng hồ (khung thường khoảng 100); Khó thắng Vừa 18 trên 20 ván, Vừa thắng Dễ 18 trên 20.
