# Kế hoạch: tài khoản, chơi online, tham quan gọn, chat chung, ảnh nền ba game

Ghi ngày 02/01/2027 theo lời người dùng; người dùng dặn làm liền một mạch, không hỏi lại. Chưa đưa lên web.

## 1. Yêu cầu và cách hiểu

| # | Người dùng muốn | Làm ra |
|---|---|---|
| 0 | Đăng kí, đăng nhập khi chơi online; không bắt buộc với khách | Tài khoản bằng tên đăng nhập và mật khẩu. Mọi nút "Chơi với mọi người" thành **Chơi online**: đã đăng nhập thì vào phòng chờ như cũ, chưa thì hiện bảng đăng nhập, xong thì đi tiếp đúng chỗ vừa bấm. Nút người ở góc trái trên khi chưa đăng nhập |
| 1 | Tham quan chỉ để nhập vai hoặc xem như bản đồ | Bỏ cổng chiến trường, nút chiến trường, chiêu 1 và 2, mọi mã của trận đua. Người có tài khoản đi lại cho mọi người thấy; rời xã thì nhân vật đứng yên đúng chỗ đó |
| 2 | Góc phải hiện ai đang online, mời chơi cùng | Bảng online ở góc phải, bấm vào tên rồi chọn trò: hai người vào chung một phòng |
| 3 | Bảng thông báo, chat chung | Một bảng chat cho cả web: ở trang chọn, trong xã, ở phòng chờ. Trong xã lời nói còn hiện trên đầu nhân vật |
| 4 | Ảnh nền điện ảnh cho ba game | Mỗi game một ảnh tham chiến dựng từ nhân vật và bản đồ thật của game |
| 5 | Không tải thừa, đông người không sự cố | Xã và đua thành hai gói riêng; nhiều phòng đua thay vì một; máy chủ có giới hạn và bộ nhớ gọn |

## 2. Quyết định đã tự chọn

- **Khách chưa đăng nhập** vẫn xem bản đồ và đi dạo thử một mình; người khác không thấy khách, khách đọc được chat nhưng không gửi được. Lý do: bốn trường học đang dẫn khách vào xã, chặn lại là mất người xem.
- **Chơi với máy không cần tài khoản.**
- **Không hỏi email, số điện thoại.** Ít dữ liệu cá nhân nhất, nhất là khi có trẻ em. Đổi lại quên mật khẩu thì không tự lấy lại được.
- **Nhân vật vắng mặt** chỉ gửi cho người đứng gần (tối đa 40 người trong 260 m), ai quá 30 ngày không vào thì thôi hiện.
- **Bay** (phím 3) giữ lại vì xã rộng 123 km², đó là cách đi xem chứ không phải chiến đấu.
- Lọc lời chat dùng lại bộ lọc đêm hội Tết: chặn chữ tục, đường dẫn, số điện thoại.

## 3. Máy chủ

```
index.mjs ── HTTP: trang, tệp, /status, /tai-khoan/*
   │
   ├─ account/   store.mjs (kho), account.mjs (mật khẩu, phiên), routes.mjs (địa chỉ)
   └─ /noi (WebSocket, biết tài khoản từ cookie)
        ├─ social.js         ai online, chat chung, lời mời
        ├─ world.js          đi lại trong xã, nhân vật vắng mặt
        ├─ race-lobby.js     nhiều phòng đua (room.js giữ nguyên luật)
        └─ shooter-lobby.js  phòng Shoot và Loạn 12 Linh Thú
```

- **Mật khẩu**: băm scrypt, muối riêng từng người. **Phiên**: mã ngẫu nhiên 32 byte trong cookie `HttpOnly`, `SameSite=Lax`, kho chỉ giữ bản băm, 90 ngày.
- **Chống dò**: giới hạn lần thử theo địa chỉ mạng và theo tên đăng nhập; lệnh POST và WebSocket kiểm tra trang gửi.
- **Kho**: có `DATABASE_URL` thì dùng Postgres; không có thì ghi tệp `game/server/data/accounts.json` (không lên git). Máy chủ miễn phí của Render xóa tệp mỗi lần khởi động lại, nên lên đó **phải có** Postgres. (Ban đầu định dùng Firebase, đã bỏ ngày 02/01/2027.)
- Phòng online do **máy chủ** chặn người chưa đăng nhập, không chỉ giấu nút.

## 4. Trang web

| Gói | Ai tải |
|---|---|
| Khung trang, trang chọn | mọi người, tải đầu tiên |
| `social` : đăng nhập, online, chat | mọi người, sau khung trang |
| `village` | chỉ Tham quan |
| `race` | chỉ phòng đua |
| `shooter`, `nem-con`, `learn` | như cũ |

## 5. Các bước

1. Máy chủ: tài khoản, kho, phiên; nhiều phòng đua; online, chat, mời; nhân vật vắng mặt.
2. Trang: bảng đăng nhập, nút góc trái, đổi chữ Chơi online, chặn khi chưa đăng nhập.
3. Tham quan: bỏ trận đánh, tách gói, nhân vật vắng mặt, lời nói trên đầu.
4. Bảng online, lời mời, chat chung.
5. Ảnh nền ba game.
6. Độ nét và tốc độ của xã; dọn cấu trúc.
7. Chạy lại toàn bộ bài thử, thêm bài thử mới, soi lỗi, cập nhật tài liệu.

## 6. Về "nhanh 100 lần, nét 100 lần"

Không làm được theo nghĩa đen: màn hình chỉ có chừng ấy điểm ảnh và chỉ hiện 60 hình mỗi giây. Cách làm: đo trước, sửa, đo lại, ghi con số thật vào `CHANGELOG.md`.
