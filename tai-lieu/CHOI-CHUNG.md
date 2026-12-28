# Chơi chung: bản thử một phòng

Một phòng 14 người, hai đội 7 người, chạy đường "Phố trung tâm Thạch Quảng" (900 m, rộng 7,4 m). Ghế trống do máy chạy thay. Chưa có tài khoản, xếp hạng, nhiều phòng.

## Chạy

Bấm đúp `game/mo-choi-chung.bat`, hoặc trong thư mục `game` gõ `npm run choi-chung`. Cửa sổ hiện hai loại địa chỉ:

- `http://localhost:8090`: mở trên chính máy này.
- `http://192.168...:8090`: đưa cho người cùng mạng Wi-Fi. Windows hỏi tường lửa thì phải cho phép mạng riêng.

Đổi cổng: đặt biến `CONG`. Xem tình trạng máy chủ: mở `/tinh-trang`.

## Luật

- Một người bấm Sẵn sàng thì trận bắt đầu sau 10 giây; mọi người trong phòng đều sẵn sàng thì sau 3 giây. Ai có mặt trong phòng cũng được vào trận.
- Người về nhất được 14 điểm, người về bét được 1 điểm. Đội nhiều điểm hơn thắng, không bao giờ hoà.
- Chiêu và bẫy sen không trúng đồng đội. Bẫy của đường và quân phục kích thì trúng mọi người.
- Có người về đích rồi thì những người còn lại có 45 giây.
- Rớt mạng: máy chạy thay ngay, giữ ghế 60 giây, vào lại là chạy tiếp. Ẩn trang quá 2 giây thì máy cũng chạy thay.
- Vào lúc trận đang chạy thì chờ trận sau.

## Cách hoạt động

- **Máy chủ quyết mọi thứ** bằng đúng bộ luật trong `src/tran` (không có bộ luật thứ hai). Máy người chơi chỉ gửi phím bấm.
- **Máy người chơi đoán trước** chuyển động của mình để bấm là thấy ngay, rồi khớp lại với máy chủ 17 lần mỗi giây.
- **Bẫy, tên, chiêu** chỉ gửi lúc xuất hiện hoặc đổi trạng thái.

| Tệp | Việc |
|---|---|
| `src/mang/giao-thuc.js` | Số người, đường chạy, tên đội, cách tính điểm, dạng dữ liệu gửi đi |
| `src/mang/khach.js` | Đoán trước, khớp với máy chủ, dựng lại bẫy và chiêu |
| `src/mang/phong-cho.*` | Phòng chờ và bảng kết quả |
| `may-chu/phong.js` | Ghế, hẹn giờ, trận, gửi thay đổi. Các mốc thời gian nằm ở đầu tệp |
| `may-chu/tran-khong-hinh.js` | Chạy luật mà không vẽ |
| `may-chu/ws.mjs`, `index.mjs` | Đường truyền, phát trang web |
| `may-chu/cho-nap.json` | Số đo nhà cửa cho quân phục kích, do lệnh tạo ra |

Khi sửa:

- Sửa cảnh 1 hoặc đổi đường chơi chung: chạy `npm run xuat-cho-nap`.
- Đổi dạng dữ liệu gửi đi: tăng `PHIEN_BAN` trong `giao-thuc.js`.
- Trong luật, việc chỉ dành cho một người (thông báo, tiếng) phải bọc trong `rieng(r, ...)`; hỏi "có phải đối thủ" thì dùng `doiThu(r, q)`, đừng dùng `q != r`.
- Kiểm tra: `npm run kiem-tra-chung` (khoảng 2,5 phút). Thử mạng chậm: `node cong-cu/kiem-tra/choi-chung.mjs 14 80 40`.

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
- Vị trí bẫy sen của đối phương có trong dữ liệu gửi về, người rành kỹ thuật có thể xem lén.
- Máy vẫn mạnh đều một mức; chưa cân lại độ khó cho 14 người.
