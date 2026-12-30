# Thử bản v1.0.0 trước khi triển khai chuẩn

Ghi ngày 30/12/2026. Người dùng chốt: **thử xong bản này rồi mới làm triển khai chuẩn** (`TRIEN-KHAI.md`). Trong lúc thử chưa mua VPS, tên miền, chưa làm nhiều phòng.

## Thử ở đâu

| Chỗ | Địa chỉ | Dùng để |
|---|---|---|
| Trên web | https://play-fun.onrender.com | Thử điện thoại thật, 4G, nhiều người |
| Trên máy | bấm đúp `game/play-online.bat`, mở `http://localhost:8090` | Thử thoải mái, không tốn lượt tải. Điện thoại cùng Wi-Fi mở địa chỉ `http://192.168...` mà cửa sổ in ra |

Nhánh: `dev/release/v1.0.0`. Bản trên web là `dce7d31` (21:29 ngày 30/12/2026): v1.0.0 thêm mặt mũ mới của tám anh hùng và quán Trịnh Tình.

## Giới hạn khi thử trên web

- Cả game chỉ có **một phòng đua, 8 người**. Đấu súng chơi với máy, chưa qua mạng.
- Tối đa 60 kết nối, tính cả người đang xem.
- Gói Render miễn phí gửi đi 5 GB mỗi tháng: khoảng 300 tới 500 lượt vào lần đầu, vì mỗi lượt tải 10 tới 15 MB. **Chỉ gửi địa chỉ cho nhóm thử, đừng đăng rộng rãi.**
- 15 phút không ai vào thì máy chủ ngủ, người vào kế tiếp chờ chừng một phút.

## Kiểm tra tự động

Chạy ngày 30/12/2026 trên commit `6ad4924`, máy Windows: **bảy bài đều đạt**.

| Bài | Kết quả |
|---|---|
| `tracks`, `skills` | Đạt cả 7 đường, 24 chiêu |
| `online` | 8 người giả về đích đủ; máy chủ 0,54 ms mỗi nhịp, trễ nhất 15 ms, RAM 131 MB |
| `shooter` | Đấu súng tải 9,5 MB, chạy đua tải 11,7 MB |
| `mobile`, `flow` | Đạt (điện thoại giả lập) |
| `memory` | Tham quan 161 MB, đấu súng 94 MB, đều dưới mức cho phép |

Các bài này chạy trên máy tính, không thay được việc thử trên điện thoại thật và 4G.

Bản `dce7d31` chạy lại trên Ubuntu: `skills`, `online`, `shooter`, `memory`, `tracks` đạt; `mobile`, `flow` **chưa chạy lại**.

## Cần người thật thử

Máy nên có: một iPhone, một Android tầm trung, một Android 4 GB, một máy tính. Đánh dấu Đạt hoặc ghi lỗi.

| # | Việc thử | Thế nào là đạt | iPhone | Android | Android 4 GB | Máy tính |
|---|---|---|---|---|---|---|
| 1 | Mở trang bằng 4G | Hiện màn chọn chế độ, không tự tải lại | | | | |
| 2 | Vào Tham quan, đi 5 phút | Nhà hiện kịp, không văng trang, máy không quá nóng | | | | |
| 3 | Cưỡi vật bay, bay cao | Không giật mạnh, đáp xuống được | | | | |
| 4 | Vào Đấu súng, chơi hết trận | Đi, nhìn, bắn, ngắm đều dễ bấm | | | | |
| 5 | Chạy đua một mình với máy | Bấm là nhân vật đổi hướng ngay | | | | |
| 6 | Phòng đua 4 tới 8 người thật | Vào đủ, không ai bị rớt, kết quả các máy giống nhau | | | | |
| 7 | Đang đua thì tắt mạng 10 giây rồi bật | Vào lại chạy tiếp được | | | | |
| 8 | Đang đua thì chuyển ứng dụng rồi quay lại | Như trên | | | | |
| 9 | Tiếng: nhạc, chiêu, gạt im lặng trên iPhone | Nghe rõ, không rè, tắt được | | | | |
| 10 | Xoay ngang, xoay dọc | Không nút nào bị che hay lẹm mép | | | | |

## Báo lỗi

Ghi đủ: tên máy, trình duyệt, Wi-Fi hay 4G, đang làm gì, chụp hoặc quay màn hình. Vào `/tinh-trang` xem `treNhatMs` (nhịp trễ nhất): trên 40 là máy chủ bị khựng.

## Xong khi nào

- Cả mười việc đạt trên iPhone, Android tầm trung và máy tính.
- Android 4 GB: vào được và chơi hết một trận không văng trang.
- Có ít nhất một buổi 8 người thật đua ba trận liền không lỗi.

Sau đó mới làm `TRIEN-KHAI.md` từ bước 1.
