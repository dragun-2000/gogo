# Kế hoạch: đấu súng lập đội qua mạng

Ghi ngày 31/12/2026. Người dùng đã chọn cách khác, gọn hơn: bốn phòng có mã, sẵn sàng, đội trưởng bắt đầu, ghép nhanh đủ 8 người. **Phần đó đã làm xong**, luật và cách chạy ở `SHOOTER.md`, mục "Chơi với mọi người".

Dưới đây là đề xuất cũ, giữ lại cho những thứ **chưa làm**: đánh nhiều hiệp, đổi bên, bắn nhầm đồng đội, đánh dấu và lời nhắn nhanh, thể thức Thi đấu. Chưa có trong kế hoạch nào tới khi người dùng yêu cầu.

Mục tiêu: rủ bạn lập đội, hai đội người thật đấu với nhau theo thể thức của game bắn súng thi đấu.

## Thiếu gì so với game bắn súng thi đấu

| Phần | Game thi đấu | PickGunny hiện nay |
|---|---|---|
| Người chơi | hai đội người thật | một người với máy |
| Lập đội | mời bạn, đội trưởng, sẵn sàng | không có |
| Thể thức | nhiều hiệp, đổi bên giữa trận, có hiệp phụ | một hiệp là xong |
| Mỗi hiệp một mạng | có | **có rồi** |
| Hiệp phải có hồi kết | giờ hoặc mục tiêu | vòng bo dừng ở 110 m, trốn được mãi |
| Bắn nhầm đồng đội | thường có khi thi đấu | không |
| Rớt mạng, bỏ trận | vào lại được, bỏ thì xử thua | chưa có |
| Phối hợp | ra hiệu, đánh dấu địch | chỉ thấy tên đồng đội |
| Công bằng | máy chủ quyết định trúng hay trượt | máy người chơi tự tính |

## 1. Luật trận đấu đội

**4 đấu 4**, đúng mức tối đa 8 người đã chốt. 5 đấu 5 để sau, khi đo điện thoại chịu được.

Counter-Strike 2 và Valorant đánh chạm 13 hiệp, đổi bên sau 12 hiệp. Hiệp ở đây dài 2 tới 4 phút nên rút số hiệp, giữ nguyên cách tính:

| | Đấu thường | Thi đấu |
|---|---|---|
| Thắng khi | chạm 4 hiệp (nhiều nhất 7) | chạm 7 hiệp (nhiều nhất 12 trước hiệp phụ) |
| Đổi bên cảnh sát, trộm | sau 3 hiệp | sau 6 hiệp |
| Hòa điểm | hiệp thứ 7 quyết định | 6 đều thì đánh hiệp phụ, hơn 2 hiệp mới thắng, đổi bên sau mỗi hiệp |
| Bắn nhầm đồng đội | không | có, sát thương một phần ba |
| Thiếu người | máy thay | không có máy thay |
| Điện thoại tự bắn | có | tắt |
| Xin tạm dừng | không | mỗi đội một lần, 60 giây |
| Trận dài chừng | 10 tới 20 phút | 25 tới 45 phút |

Mỗi hiệp:

1. **Chuẩn bị 10 giây**: đứng ở nhà, chọn chỗ ra, xem bản đồ. Không ra khỏi nhà, không bắn được.
2. **Đánh**: luật PickGunny như cũ. Một mạng, vòng bo, thùng tiếp tế, ô tô, hai loại bom.
3. **Kết hiệp 5 giây**: báo đội thắng, người hạ nhiều nhất. Máu, đạn, bom, xe trở về như đầu.

Đội thắng hiệp là đội còn người. Cùng chết hết một lúc thì đánh lại hiệp đó.

Chết rồi thì chỉ được xem đồng đội còn sống, không xem được địch. Cuối trận có bảng: hạ, chết, hỗ trợ, sát thương, tỉ lệ trúng đầu, người hay nhất.

Không thêm mua súng, tiền, phụ kiện: người dùng đã chốt vũ khí tối giản.

## 2. Lập đội và vào trận

```
Đấu súng ─┬─ Đấu với máy (như hiện nay)
          └─ Đấu đội ─┬─ Tạo đội ──> mã 5 ký tự, nút chép đường dẫn mời
                      ├─ Nhập mã đội
                      └─ Chơi ngay ──> ghép vào đội đang thiếu người
                               │
                    Phòng đội: 4 ghế, đội trưởng, Sẵn sàng
                               │
              ┌────────────────┴──────────────┐
         Tìm đối thủ                     Thách đấu
     (gặp đội khác đang tìm)      (gửi mã phòng cho đội bạn)
                               │
        Hai đội cùng bấm Vào trận trong 20 giây ─> đánh ─> bảng kết quả ─> về phòng đội
```

- **Đội trưởng** chọn thể thức, mời ra, bấm Tìm đối thủ. Đội trưởng rời thì người vào sớm nhất lên thay.
- Đội ở lại với nhau sau trận, đấu tiếp không phải mời lại.
- Tìm quá 45 giây chưa có đối thủ thì hỏi: chờ tiếp hay đấu với đội máy.
- Chưa cần tài khoản: dùng tên và mã đội. Bảng xếp hạng thì cần tài khoản, để sau (`FACEBOOK-LOGIN-PLAN.md`).

## 3. Phối hợp trong trận

- **Đánh dấu**: máy tính bấm chuột giữa, điện thoại nút Đánh dấu. Đồng đội thấy mốc trong 6 giây.
- **Lời nhắn nhanh**: Tiến lên, Lùi lại, Cần giúp, Có địch, Lên xe tôi, Đồng ý.
- Bảng nhỏ bốn đồng đội: máu, còn sống, đang trên xe nào.
- Không làm trò chuyện bằng giọng nói ở bản đầu: tốn băng thông, và cần cách xử lý lời lẽ xấu.

## 4. Rớt mạng, bỏ trận

| Việc | Xử lý |
|---|---|
| Rớt mạng | giữ chỗ 90 giây, vào lại đúng trận. Nhân vật đứng yên, vẫn bị bắn được |
| Bấm Bỏ trận | hỏi lại một lần. Đấu thường: máy thay từ hiệp sau. Thi đấu: đội đánh thiếu người |
| Cả đội bỏ | đội kia thắng ngay |
| Treo máy cả hiệp | nhắc; hai hiệp liền thì mời ra |
| Dừng (Esc) | chỉ mở bảng, **trận vẫn chạy**. Chơi với máy thì vẫn dừng được như cũ |

## 5. Kỹ thuật

Máy chủ quyết mọi thứ bằng đúng bộ luật trong `src/shooter`, giống cách đua đang làm. Máy người chơi chỉ gửi ý muốn.

| Phần | Cách làm |
|---|---|
| Luật | `match.js`, `cars.js`, `bots.js`, `zone.js`, `crates.js` không đụng tới hình nên máy chủ chạy lại được. Phải bỏ chỗ dựa vào `van.toi` (một người chơi duy nhất) |
| Bản đồ | máy chủ đọc tệp nền `khudau` do `npm run bake` ghi. `covers.js` tách phần đặt vật chắn khỏi phần hình để hai bên giống hệt nhau |
| Nhịp | máy chủ 30 nhịp, gửi 20 lần mỗi giây. Người khác hiện chậm khoảng 0,1 giây cho mượt |
| Đi lại, lái xe | máy mình đoán trước rồi khớp lại với máy chủ |
| Bắn trúng | máy chủ lùi lại đúng lúc người bắn nhìn thấy, nhiều nhất 0,2 giây, rồi tính trúng hay trượt |
| Chống gian lận | máy chủ tự kiểm tốc độ chạy, nhịp bắn, số đạn. Không gửi vị trí địch khi địch khuất và ở xa, nên không xem xuyên tường được |
| Nhiều trận | cần nhiều phòng: làm chung với mục "Nhiều phòng" ở `DEPLOYMENT.md` |

Tệp mới: `server/teams.js` (đội, mã, ghép trận), `server/shooter-room.js` (hiệp, tỉ số, đổi bên), `server/headless-shooter.js` (chạy luật không vẽ), `src/shooter/net.js` (đoán trước, khớp lại), `src/shooter/lobby.js` (phòng đội).

## 6. Các bước

| Bước | Việc | Xong khi |
|---|---|---|
| 1 | Luật nhiều hiệp, đổi bên, tỉ số, **vẫn đấu với máy** | chơi trọn trận chạm 4; `test:shooter` có bài cho đổi bên và hiệp phụ |
| 2 | Luật chạy trên máy chủ, đo sức | 8 máy đấu máy trên máy chủ, dưới 5 ms mỗi nhịp |
| 3 | Lập đội: tạo, mã mời, sẵn sàng, thách đấu | 8 trang giả lập vào đúng đội, đúng trận |
| 4 | Đấu qua mạng: đi, bắn, bom | 2 người thật đấu; trễ 150 ms vẫn bắn trúng chỗ mình ngắm |
| 5 | Ô tô, thùng tiếp tế, vòng bo qua mạng | trọn trận 4 đấu 4 không lệch giữa các máy |
| 6 | Rớt mạng, bỏ trận, đánh dấu, lời nhắn, bảng kết quả | tắt mạng 10 giây rồi vào lại chơi tiếp được |
| 7 | Tìm đối thủ, thể thức Thi đấu, chỉnh cân bằng | 8 người thật đấu ba trận liền không lỗi |

Bước 1 chơi thử được ngay, không cần mạng. Bước 4 và 5 khó nhất.

## Rủi ro

- **Ô tô qua mạng** khó khớp nhất. Trễ quá thì bản đầu chỉ để xe chở người, tắt sát thương tông.
- **Máy tính đấu điện thoại không ngang sức.** Tìm đối thủ thì ưu tiên cùng loại máy; thách đấu thì tùy hai đội.
- **Bộ nhớ đấu súng đang ở 130 MB, đúng bằng mức cho phép** của `test:memory`. Mọi thứ thêm vào phải bớt chỗ khác.
- **Render miễn phí** ngủ sau 15 phút và máy yếu, chỉ đủ thử một vài trận. Mở rộng thì cần VPS theo `DEPLOYMENT.md`.

## Cần người dùng chọn

1. **Hiệp phải có hồi kết.** Người dùng đã chốt trận không có giờ. Đấu với người thật thì một người trốn là cả trận chờ. Đề xuất: vẫn không đếm giờ, nhưng **riêng đấu đội** vòng bo cuối thu tới hết, nên hiệp dài nhất chừng 5 phút.
2. **Số hiệp**: chạm 4 và chạm 7 như bảng trên, hay khác.
3. **Bắn nhầm đồng đội** ở thể thức Thi đấu: có hay không.

Để sau: luật có mục tiêu (trộm phá két, cảnh sát gỡ), xếp hạng, xem trực tiếp trận, 5 đấu 5.
