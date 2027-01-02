# Chơi online

Tệp này nói về **chạy đua**. Đấu súng qua mạng có bốn phòng riêng, xem `SHOOTER.md`; ném còn xem `NEM-CON.md`. Tài khoản và chat: mục cuối.

Sáu phòng, mỗi phòng tối đa 8 người, hai đội mỗi đội tối đa 4, mỗi anh hùng chỉ một người dùng (ai chọn trước thì được, máy cũng không trùng), chạy đường "Phố trung tâm Thạch Quảng" (900 m, rộng 7,4 m). Mặc định không có máy; ai trong phòng cũng thêm, bớt máy cho từng đội được. Chưa có xếp hạng.

## Chạy

Bấm đúp `game/play-online.bat`, hoặc trong thư mục `game` gõ `npm run play-online`. Cửa sổ hiện hai loại địa chỉ:

- `http://localhost:8090`: mở trên chính máy này.
- `http://192.168...:8090`: đưa cho người cùng mạng Wi-Fi. Windows hỏi tường lửa thì phải cho phép mạng riêng.

Đổi cổng: đặt biến `PORT`. Xem tình trạng máy chủ: mở `/status`.

## Luật

- Vào đua mà không chọn phòng thì được xếp vào phòng đang chờ đông nhất. Chủ phòng chọn bản đồ, số máy và bấm Bắt đầu khi những người khác đã sẵn sàng. Quyền trong phòng: xem `FLOW.md`.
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
| `src/network/lobby.*` | Phòng chờ, bảng kết quả của chạy đua |
| `src/village/` | Đi lại trong xã, xem `MAP.md` |
| `server/world.js` | Người đang đi lại trong xã: nhận và gửi vị trí, nhân vật vắng mặt |
| `server/race-lobby.js` | Sáu phòng đua, ai đang nối |
| `server/social.js` | Danh sách online, chat chung, lời mời |
| `server/account/` | Tài khoản, phiên đăng nhập, kho dữ liệu |
| `server/account/admin.mjs`, `admin.html` | Trang quản trị `/quan-tri` |
| `src/social/` | Bảng đăng nhập, danh sách online, chat ở phía người chơi |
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
- Cần https (đặt máy chủ sau Caddy hoặc Nginx), giới hạn số lần nối theo địa chỉ.
- Máy vẫn mạnh đều một mức; chưa cân lại độ khó cho 8 người.

## Tài khoản và kho dữ liệu

- Trình duyệt giữ phiên trong cookie HttpOnly (90 ngày). Mật khẩu chỉ lưu dạng đã băm. Dò sai nhiều lần thì bị chặn một lúc.
- Mỗi người hai đường dây: một cho kênh chung (`{xh: 1}`), một cho nơi đang chơi. Mã đóng: 4001 mở ở thẻ khác, 4002 vừa đăng xuất, 4003 phải đăng nhập. Ba mã này thì không tự nối lại.
- **Kho**: có `DATABASE_URL` thì dùng Postgres (`server/account/postgres.mjs`; bảng nằm trong lược đồ `lac_hong`); không có thì dùng tệp `game/server/data/accounts.json`. Trên Render mà thiếu `DATABASE_URL` thì máy chủ không chạy, vì tệp ở đó mất mỗi lần khởi động lại. Cách đặt: `SETUP.md`.
- Bài thử mở máy chủ bằng `tools/tests/server.mjs` với kho tạm, không bao giờ đụng tài khoản thật. Đừng mở `server/index.mjs` thẳng trong bài thử.
- Đo 100 người máy trong xã (02/01/2027): mỗi người nhận 4,6 KB mỗi giây.

## Tài khoản: những điều cần giữ

- Mã tài khoản là số ngẫu nhiên. Lúc lên bản mới, hai máy chủ chạy chồng nhau vài phút; đếm tăng dần thì hai bên cấp trùng mã và một tài khoản bị mất. Máy mới đọc lại kho sau 1 và 4 phút để nhận người vừa đăng kí ở máy cũ.
- Chỗ đứng và lượt truy cập ghi gộp năm phút một lần để kho đỡ phải ghi nhiều.
- **Cần thử khi lên Render:** máy chủ lấy địa chỉ mạng ở phần tử đầu của `X-Forwarded-For`. Nếu Render không xóa phần người dùng tự gửi lên thì người xấu giả được địa chỉ để tránh giới hạn theo mạng (giới hạn theo tên đăng nhập vẫn còn).

## Trang quản trị

- Địa chỉ `/quan-tri`. Chỉ tên đăng nhập có trong biến `QUAN_TRI` mới vào được; cách đặt ở `SETUP.md`.
- Xem: số tài khoản, ai đang online, số lượt và 30 lượt gần nhất của từng người (lúc vào, ở lại bao lâu, đã tới đâu). Làm: đổi tên nhân vật, đặt mật khẩu mới cho người quên, khóa, xóa.
- **Mở, tắt trò chơi** (`server/switches.mjs`): công tắc riêng cho Loạn 12 Linh Thú, Shoot, Chạy đua, Cờ X O, bài học tiếng Anh, và một công tắc "Chỉ cho tham quan" (`PUBLIC-TOUR.md`). Lưu trong kho tài khoản (bảng `cai_dat`, hoặc mục `cai` của tệp), chưa chỉnh bao giờ thì mọi trò đều mở.
- Tắt một trò: máy chủ không nhận vào phòng, không phát mã của trò đó, không tìm phòng cho lời mời; người đang chơi bị ngắt (mã đóng 4004) hoặc nhận tin `tat` rồi về trang chọn; trang chọn bỏ nút. Trang mở sẵn từ trước khi có chức năng này thì phải tải lại mới theo.
- Mã của năm trò gửi kèm `cache-control: private` để Cloudflare không giữ bản riêng. Thêm trò mới thì khai trong `TRO` và `GOI` của `switches.mjs`, `NOI` của `social.js`, `modes.js`.
- Vắng quá 30 phút rồi quay lại mới tính là một lượt mới. Không ghi địa chỉ mạng hay loại máy. Khách chưa đăng nhập chỉ đếm số đang xem.
