# Chơi chung: bản thử một phòng

Tệp này nói về **chạy đua**. Đấu súng qua mạng có bốn phòng riêng, xem `SHOOTER.md`.

Một phòng tối đa 8 người, hai đội mỗi đội tối đa 4, mỗi anh hùng chỉ một người dùng (ai chọn trước thì được, máy cũng không trùng), chạy đường "Phố trung tâm Thạch Quảng" (900 m, rộng 7,4 m). Mặc định không có máy; ai trong phòng cũng thêm, bớt máy cho từng đội được. Chưa có tài khoản, xếp hạng, nhiều phòng.

## Chạy

Bấm đúp `game/play-online.bat`, hoặc trong thư mục `game` gõ `npm run play-online`. Cửa sổ hiện hai loại địa chỉ:

- `http://localhost:8090`: mở trên chính máy này.
- `http://192.168...:8090`: đưa cho người cùng mạng Wi-Fi. Windows hỏi tường lửa thì phải cho phép mạng riêng.

Đổi cổng: đặt biến `PORT`. Xem tình trạng máy chủ: mở `/status`.

## Luật

- Cả game chỉ có một phòng. Chủ phòng chọn bản đồ, số máy và bấm Bắt đầu khi những người khác đã sẵn sàng. Quyền trong phòng: xem `FLOW.md`.
- Trận chỉ có người thật và số máy đã chọn (nút − và + ở mỗi đội). Đội đủ 4 mà có người vào thêm thì máy nhường chỗ. Phòng vắng hết người thì số máy về 0.
- Người về bét được 1 điểm, hơn mỗi người thêm 1 điểm. Hai đội lệch số người thì so điểm trung bình. Bằng điểm thì đội có người về nhất thắng. Chỉ có một đội thì không tính điểm đội.
- Chiêu trúng cả đồng đội (người dùng chốt ngày 30/12/2026); chỉ người ra chiêu không dính. Giữ chân chỉ trói một người gần nhất, làm chậm thì chặn cả trước lẫn sau. Máy chỉ nhắm đối thủ, nhưng chiêu làm chậm của máy vẫn trúng đồng đội đứng trong phạm vi. Bẫy của đường và quân phục kích cũng trúng mọi người.
- Có người về đích rồi thì những người còn lại có 45 giây.
- Dính bẫy thì đứng 1 giây (`HOI_SINH` trong `data/tracks.js`).
- Trên điện thoại không hiện chữ thông báo, mỗi loại tin có một tiếng riêng (`HIEU` trong `race/core/audio.js`).
- Rớt mạng: máy chạy thay ngay, giữ ghế 60 giây, vào lại là chạy tiếp. Ẩn trang quá 2 giây thì máy cũng chạy thay.
- Vào lúc trận đang chạy thì chờ trận sau.

## Cách hoạt động

- **Máy chủ quyết mọi thứ** bằng đúng bộ luật trong `src/race` (không có bộ luật thứ hai). Máy người chơi chỉ gửi phím bấm.
- **Máy người chơi đoán trước** chuyển động của mình để bấm là thấy ngay, rồi khớp lại với máy chủ 17 lần mỗi giây.
- **Bẫy, tên, chiêu** chỉ gửi lúc xuất hiện hoặc đổi trạng thái.

| Tệp | Việc |
|---|---|
| `src/network/protocol.js` | Số người, đường chạy, tên đội, cách tính điểm, dạng dữ liệu gửi đi |
| `src/network/client.js` | Đoán trước, khớp với máy chủ, dựng lại bẫy và chiêu |
| `src/network/lobby.*` | Màn chào, tạo nhân vật, phòng chờ, bảng kết quả |
| `src/village/` | Đi lại trong xã, xem `MAP.md` |
| `server/world.js` | Người đang đi lại trong xã: nhận và gửi vị trí |
| `server/room.js` | Ghế, hẹn giờ, trận, gửi thay đổi. Các mốc thời gian nằm ở đầu tệp |
| `server/headless-race.js` | Chạy luật mà không vẽ |
| `server/ws.mjs`, `index.mjs` | Đường truyền, phát trang web. Các gói trong `public/t/` được nén sẵn khi khởi động; dựng lại web thì khởi động lại máy chủ |
| `server/cover-spots.json` | Số đo nhà cửa cho quân phục kích, do lệnh tạo ra |

Khi sửa:

- Sửa cảnh 1 hoặc đổi đường chơi chung: chạy `npm run export-cover`.
- Đổi dạng dữ liệu gửi đi: tăng `PHIEN_BAN` trong `protocol.js`.
- Trong luật, việc chỉ dành cho một người (thông báo, tiếng) phải bọc trong `rieng(r, ...)`; hỏi "có phải đối thủ" thì dùng `doiThu(r, q)`, đừng dùng `q != r`.
- Kiểm tra trên điện thoại giả lập: `npm run test:mobile` (khoảng nửa phút). Trận ít người có máy: `node tools/tests/online.mjs 3 0 0 2 0` (3 người, 2 máy Đội Rồng, 0 máy Đội Tiên).
- Người chạy nhận theo số ghế (`r.ghe`), đừng dùng vị trí trong `RC`: `RC` chỉ có những người có mặt trong trận. Đủ 8 người nằm ở `DU`.
- Kiểm tra: `npm run test:online` (khoảng 2,5 phút). Thử mạng chậm: `node tools/tests/online.mjs 8 80 40`.

## Đo ngày 28/12/2026 (i3-12100, card UHD 730)

| | Không trễ | Trễ khoảng 145 ms đi và về |
|---|---|---|
| Lệch dọc khi đoán trước, 99% số lần | 0 m | dưới 0,03 m |
| Lệch lớn nhất (lúc dính bẫy) | 1,0 m | 3,6 m |

- Máy chủ: khoảng 0,8 ms mỗi nhịp cho một phòng (được phép 20 ms), RAM 85 MB.
- Mỗi người nhận khoảng 7,4 KB mỗi giây.

## Còn thiếu trước khi mở công khai

- Chưa chạy trên điện thoại thật, chưa qua Internet thật.
- Bộ nhớ đã giảm từ 1.040 xuống 120 MB (đỉnh lúc nạp từ 1.100 xuống khoảng 380 MB), chưa kể khoảng 200 MB ảnh và lưới trên card đồ họa. Chưa thử điện thoại yếu thật.
- Cần https (đặt máy chủ sau Caddy hoặc Nginx), nhiều phòng, giới hạn số lần nối theo địa chỉ.
- Máy vẫn mạnh đều một mức; chưa cân lại độ khó cho 8 người.
