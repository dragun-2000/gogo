# Luồng tham gia của người chơi (bản web)

Mở web là trang chọn, chưa tải bản đồ hay mã 3D: **Tham quan**, **Học tập** (`#hoc`, chọn một trong bốn trường) hoặc **Giải trí** (`#choi`, chọn trò). Chọn gì thì máy chỉ tải phần đó; tất cả dùng chung một bản đồ xã. Mã: `src/ui/loading/modes.js`.

| Chế độ | Địa chỉ | Tải khoảng (máy tính) |
|---|---|---|
| Tham quan | `#xa=1` | 15 MB, đi tới đâu tải thêm tới đó |
| Học tập, tới một trường | `#xa=1&noi=mam-non`, `tieu-hoc`, `thcs`, `thpt` | như Tham quan, đứng sẵn trước trường |
| Học tập, một bài | `#bai=lop3-do-dung` (chọn ở `#hoc-tieu-hoc`) | một lớp học riêng, không tải xã, không nối máy chủ |
| Loạn 12 Linh Thú | `#m=1&ban=1&con=1` | 20 MB, cùng khu phố đấu. Xem `NEM-CON.md` |
| Đấu súng | `#m=1&ban=1` | 9,5 MB, chỉ khu phố đấu. Xem `SHOOTER.md` |
| Chạy đua | `#dua=1&m=N` | 10 đến 13 MB ở phố trung tâm; vào thẳng phòng, không dựng xã |

Xong một trò thì về chỗ chọn trò; nút "Đổi chế độ" trong xã về trang chọn.

## Tài khoản

- Không bắt buộc. Khách xem và dạo xã một mình, học bài, đấu với máy. Muốn hiện ra trước mọi người, chat, hay vào phòng chơi thì phải đăng nhập.
- Nút "Đăng nhập" ở góc trái. Bấm "Chơi online" khi chưa đăng nhập thì bảng đăng kí hiện ra, xong là đi tiếp đúng chỗ vừa bấm.
- Đăng kí cần tên đăng nhập, mật khẩu, tên nhân vật, anh hùng. Không hỏi email, nên **quên mật khẩu thì không lấy lại được**.
- Một tài khoản mở ở thẻ thứ hai thì thẻ cũ dừng lại.

```
Trang chọn ─► Tham quan ─► khách: xem từ trên cao ─ "Nhập vai" ─► dạo một mình
    │                  └─► có tài khoản: nhập vai, mọi người thấy; rời đi thì đứng yên đúng chỗ
    │
    └─► Giải trí ─► chọn trò ─► Chơi online ─► (đăng nhập) ─► phòng chờ ─► trận ─► về phòng
                                                     ▲
   bấm tên người đang online, chọn trò ─► người kia bấm "Vào chơi" ─► cả hai vào chung phòng
```

## Online và chat

- Góc phải: ai đang online, đang ở đâu. Người đang trong trận hay đang học thì không mời được.
- Chat chung cho cả web. Bình thường chỉ là một nút nhỏ; câu mới hiện thoáng 9 giây; bảng mở ra là kính trong, 15 giây không dùng thì tự thu. Trong xã câu nói còn hiện trên đầu nhân vật.
- Đang trong trận thì ẩn hết. Phòng chờ trên điện thoại chỉ báo số câu mới.

## Âm thanh khi tham quan

Game không có nhạc nền. Nút loa mở bảng: bật tắt tiếng chim gió, và tắt mọi tiếng. Lựa chọn được nhớ trên máy. Mã: `src/village/sound-panel.js`. Xã tự tối lúc 18 giờ, sáng lúc 6 giờ, không có nút đổi; Đêm hội Tết đang tạm ẩn (`CONCERT.md`).

## Bay trong xã

Chiêu 1 và 2 đã bỏ. Nút Bay (phím 3) cưỡi vật bay của anh hùng, bấm lần nữa thì xuống; đang cưỡi mà bấm Nhảy thì đổi bay thấp (24 m/s) và bay cao 17 m (42 m/s), giữ Shift nhanh hơn 1,6 lần. Đi bộ 6 m/s. Mã: `src/village/riding.js`.

- Bay thấp vẫn vướng nhà, cây. Bay cao thì qua được mọi thứ nhưng không ra khỏi địa giới xã.
- Đang ở trên mái nhà, ngọn cây, mặt sông mà bấm xuống thì tự đáp ở chỗ trống gần nhất.

## Quyền trong phòng

| Việc | Chủ phòng | Người khác |
|---|---|---|
| Chọn bản đồ, thêm bớt máy, mời ra, Bắt đầu | có | không |
| Chọn anh hùng, đổi đội, rời phòng | có | có |
| Sẵn sàng | không cần | có |

- Người vào phòng đầu tiên là chủ. Chủ rời phòng thì người vào sớm nhất lên thay.
- Bắt đầu được khi mọi người khác đã sẵn sàng. Ai để máy đó không bấm thì chủ phòng mời ra.
- Vào phòng đang đua thì chờ trận sau.

## Rớt mạng, tải lại trang

- Máy chủ nhận ra người chơi theo tài khoản. Tải lại trang là về đúng phòng, đúng trận.
- Giữ chỗ 60 giây khi đang tải bản đồ hoặc đang đua (máy chạy thay), 12 giây khi đang chờ trong phòng.
- Mất mạng thì vẫn đi lại một mình trong xã, có mạng thì tự nối lại.

## Giới hạn hiện tại

- Sáu phòng đua (CD01 tới CD06), mỗi phòng 8 chỗ.
- Đổi mật khẩu, lấy lại mật khẩu: chưa có.
- Đi lại được khắp địa giới xã (123 km²). Nút "Bản đồ" mở bản đồ lớn; chạm một nơi rồi bấm "Tới đây" để tới con đường gần đó nhất. Xem `MAP.md`.
- Mỗi máy vẽ 13 người gần nhất; người ở xa hơn chỉ là chấm trên bản đồ nhỏ.
