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

Trong xã vẫn có nút "Tham gia chiến trường" (hỏi Đấu súng hay Chạy đua) và nút "Đổi chế độ". Đua đi từ trong xã thì xong về lại xã; chơi từ trang chọn thì xong về chỗ chọn trò.

Phần dưới là luồng của Tham quan và phòng đua.

Nguyên tắc: **vào là thấy xã ngay, muốn đua mới phải chọn.** Mỗi màn chỉ hỏi một việc. Người mới không phải đọc luật trước khi được đi lại.

```
Mở web ─► Màn chào (nhìn xã từ trên cao)
            ├─ Khách tham quan ─► Toàn cảnh xã, kéo để ngắm ──┐ tạo nhân vật lúc nào cũng được
            └─ Tạo nhân vật (tên, anh hùng) ◄─────────────────┘
                     │   lần sau mở web thì vào thẳng xã
                     ▼
                Đi lại trong xã, thấy người khác ◄──────────────┐
                     │ nút "Tham gia chiến trường" hoặc đi vào cổng
                     ▼                                          │
                Phòng chung (cả xã chỉ có một phòng)            │ Rời phòng
                       chủ phòng chọn bản đồ, số máy, Bắt đầu   │
                       mọi người chọn anh hùng, đội, Sẵn sàng   │
                     ▼                                          │
                Tải bản đồ, chờ nhau (tối đa 45 giây)           │
                     ▼                                          │
                Đếm ngược ─► Đua ─► Kết quả ─► về phòng ────────┘
```

## Âm thanh khi tham quan

Game không có nhạc nền. Nút loa mở bảng: bật tắt tiếng chim gió, và tắt mọi tiếng. Lựa chọn được nhớ trên máy. Mã: `src/village/sound-panel.js`. Xã tự tối lúc 18 giờ, sáng lúc 6 giờ, không có nút đổi; Đêm hội Tết đang tạm ẩn (`CONCERT.md`).

## Chiêu khi đi lại trong xã

Không hồi chiêu, không trúng ai, không ảnh hưởng trận đua. Mã: `src/village/skills.js` (hình, nút, các con số), phần di chuyển ở `src/village/index.js`.

| Nút | Việc |
|---|---|
| 1, 2 | Hiện hình chiêu trước mặt, bấm liên tục được. Mỗi người tối đa 4 hình cùng lúc |
| 3 | Cưỡi vật bay của anh hùng, bấm lần nữa thì xuống |
| Nhảy (Space) lúc đang cưỡi | Đổi bay thấp (24 m/s) và bay cao 17 m (42 m/s), nhanh hơn 1,6 lần khi giữ Shift. Đi bộ là 6 m/s |

- Bay thấp vẫn vướng nhà, cây. Bay cao thì qua được mọi thứ nhưng không ra khỏi địa giới xã.
- Đang ở trên mái nhà, ngọn cây, mặt sông mà bấm xuống thì tự đáp ở chỗ trống trời gần nhất.
- Người khác thấy chiêu qua một byte `chieu` trong gói vị trí (`goiCho` ở `src/network/protocol.js`).

## Quyền trong phòng

| Việc | Chủ phòng | Người khác |
|---|---|---|
| Chọn bản đồ, thêm bớt máy, mời ra, Bắt đầu | có | không |
| Chọn anh hùng, đổi đội, rời phòng | có | có |
| Sẵn sàng | không cần | có |

- Người vào phòng đầu tiên là chủ. Chủ rời phòng thì người vào sớm nhất lên thay.
- Bắt đầu được khi mọi người khác đã sẵn sàng. Ai để máy đó không bấm thì chủ phòng mời ra.
- Trong lúc chờ có thể thu phòng lại để đi dạo tiếp; trận bắt đầu thì tự được gọi vào.
- Vào phòng đang đua thì chờ trận sau.

## Rớt mạng, tải lại trang

- Mã người chơi giữ theo từng thẻ trình duyệt. Tải lại trang là về đúng phòng, đúng trận.
- Giữ chỗ 60 giây khi đang tải bản đồ hoặc đang đua (máy chạy thay), 12 giây khi đang chờ trong phòng.
- Mất mạng thì vẫn đi lại một mình trong xã, có mạng thì tự nối lại.

## Giới hạn hiện tại

- Chỉ một phòng 8 chỗ, cố ý giữ đơn giản. Mọi trạng thái của phòng nằm trong `server/room.js`, nên sau này thêm nhiều phòng thì chỉ phải sửa `server/world.js` và thêm màn chọn phòng.
- Nhân vật nhớ trên trình duyệt của người chơi, chưa có mật khẩu, đổi máy là tạo lại.
- Đi lại được khắp địa giới xã (123 km²). Nút "Bản đồ" mở bản đồ lớn; chạm một nơi rồi bấm "Tới đây" để tới con đường gần đó nhất. Xem `MAP.md`.
- Mỗi máy vẽ 13 người gần nhất; người ở xa hơn chỉ là chấm trên bản đồ nhỏ.
