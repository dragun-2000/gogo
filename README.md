# Lạc Hồng – game chạy né bẫy ở xã Thạch Quảng

Game chạy đua 3D trên trình duyệt: tám anh hùng tưởng tượng chạy đua, có bẫy, quân phục kích và chiêu kìm chân nhau; thêm đấu súng và tham quan xã. Đang có 8 anh hùng, 24 chiêu: Wren, Cliff, Reef, Anvil, Opal, Ward, Rory, Thorn.

**Việc đang dở:** đọc `docs/IN-PROGRESS.md`. **Đã làm gì, vì sao:** `docs/CHANGELOG.md`.

**Mới tải về máy khác:** đọc `docs/SETUP.md`.

**Chỉ muốn chơi:** mở `game.html` bằng Chrome hoặc Edge. Không cần cài gì, không cần mạng.

**Chơi online (tài khoản, đi lại trong xã, chat chung, mời nhau, ba trò):** bấm đúp `game/play-online.bat`, cần Node.js. Xem `docs/MULTIPLAYER.md`.

| Thư mục | Chứa gì |
|---|---|
| `game.html` | Bản chơi được, do lệnh dựng tạo ra. Đừng sửa trực tiếp |
| `game/` | Toàn bộ mã nguồn game và công cụ |
| `art-source/` | Ảnh mẫu và nguồn hình 3D: nằm ở nhánh `nguon-hinh`, lấy về bằng `npm run art-source` |
| `.claude/skills/` | Cách dựng hình 3D và công cụ, Claude tự nhận |
| `docs/` | `STRUCTURE.md`: sửa gì ở đâu. `HEROES-3D.md`: cách dựng nhân vật 3D. `TRELLIS2.md`: ghi chép về TRELLIS.2, chưa chạy thử. `HERO-PLAN.md`: kế hoạch ban đầu cho 14 anh hùng. `SHOOTER.md`: đấu súng. `NEM-CON.md`: màn ném còn. `MULTIPLAYER.md`: bản chơi nhiều người. `FLOW.md`: luồng vào xã, vào phòng. `MAP.md`: bản đồ xã. `TEST-PLAN.md`, `DEPLOYMENT.md`: thử bản v1.0.0 rồi triển khai |

## Sửa game

Cần Node.js 22 trở lên. Lần đầu chạy `npm ci` trong `game/` để tải thư viện.

Chạy trong thư mục `game`:

| Lệnh | Việc |
|---|---|
| `npm run play-online` | Dựng và mở máy chủ chơi chung |
| `npm run build` | Dựng lại `game.html` và trang chơi chung (chưa tới một giây). Hoặc bấm đúp `build-and-play.bat` |
| `npm run bake` | Dựng sẵn xã cho bản web, chạy sau khi sửa cảnh (khoảng một phút) |
| `npm run watch` | Tự dựng lại mỗi khi lưu tệp |
| `npm run test` | Chạy thử cả 7 đường và từng chiêu, báo lỗi nếu có (khoảng nửa phút) |
| `npm run test:account` | Thử đăng kí, đăng nhập, danh sách online, chat, lời mời, nhân vật vắng mặt (khoảng 20 giây) |
| `npm run test:admin` | Thử trang quản trị và đếm lượt truy cập (khoảng 15 giây) |
| `npm run test:guide` | Thử lời chỉ dẫn lần đầu ở mọi màn, ba cỡ máy (khoảng 5 phút; một cỡ: `--may=doc`) |
| `npm run test:postgres` | Thử kho Postgres trên một Postgres tạm tự mở rồi xóa, máy phải cài sẵn Postgres; thêm `-- --that` để thử kho khai trong `.env` (khoảng 15 giây) |
| `npm run test:crowd` | Cho 100 người máy vào xã cùng lúc (khoảng nửa phút) |
| `npm run test:speed` | Đo lượng tải, thời gian vào, mili giây mỗi khung |
| `npm run test:online` | Cho 8 người máy đua một trận qua mạng (khoảng 2,5 phút) |
| `npm run test:mobile` | Thử chơi chung trên điện thoại giả lập: thêm bớt máy, xoay ngang, cần điều khiển (khoảng nửa phút) |
| `npm run test:app` | Thử chơi trọn màn hình trên điện thoại giả lập và khai báo app (khoảng 10 giây) |
| `npm run test:learn` | Chơi trọn bài học mẫu ở ba cỡ màn hình (khoảng một phút) |
| `npm run test:switches` | Thử công tắc mở, tắt trò chơi ở trang quản trị (khoảng nửa phút) |
| `npm run test:tour` | Thử bản công khai chỉ tham quan, xem `docs/PUBLIC-TOUR.md` (khoảng nửa phút) |
| `npm run test:home` | Thử trang chọn: ba thể loại, bốn trường, chỉ tải phần đã chọn (khoảng một phút) |
| `npm run test:flow` | Thử hai người đăng kí, gặp nhau, chat, mời nhau vào phòng đua rồi đua (khoảng một phút rưỡi) |
| `npm run test:shooter` | Thử màn chọn chế độ và đấu súng (khoảng nửa phút) |
| `npm run test:nem-con` | Thử màn ném còn (khoảng một phút) |
| `npm run test:shooter-rules` | Thử luật Shoot (khoảng mười giây) |
| `npm run test:mouse` | Thử chuột của Shoot trên máy tính (khoảng nửa phút) |
| `npm run test:nem-con-online` | Thử Loạn 12 Linh Thú qua mạng (khoảng một phút) |
| `npm run test:tic-tac-toe` | Thử Cờ X O (khoảng một phút, đừng chạy cùng bài khác) |
| `npm run test:shooter-online` | Thử đấu súng qua mạng (khoảng một phút) |
| `npm run test:memory` | Đo bộ nhớ từng cảnh, báo hỏng nếu phình lại |
| `npm run balance` | Đo độ khó Dễ, Vừa, Khó |

Dữ liệu bản đồ: OpenStreetMap contributors, Overture Maps, ESA WorldCover 2021, Terrain Tiles (AWS).
