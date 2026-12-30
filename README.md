# Lạc Hồng – game chạy né bẫy với anh hùng Việt ở xã Thạch Quảng

Game chạy đua 3D trên trình duyệt: 6 anh hùng Việt chạy đua, có bẫy, quân phục kích và chiêu kìm chân nhau. Đang có 8 anh hùng, 24 chiêu: Trưng Trắc, Sơn Tinh, Lạc Long Quân, Thánh Gióng, Âu Cơ, Lê Lợi, Nguyễn Huệ, Hưng Đạo.

**Tình trạng nhân vật 3D và việc còn lại:** đọc `docs/IN-PROGRESS.md`.

**Mới tải về máy khác:** đọc `docs/CHUYEN-MAY.md`.

**Chỉ muốn chơi:** mở `game.html` bằng Chrome hoặc Edge. Không cần cài gì, không cần mạng.

**Chơi chung tối đa 8 người, hai đội, không trùng tướng, thêm bớt máy tùy ý (bản thử):** bấm đúp `game/play-online.bat`, cần Node.js. Xem `docs/MULTIPLAYER.md`.

| Thư mục | Chứa gì |
|---|---|
| `game.html` | Bản chơi được, do lệnh dựng tạo ra. Đừng sửa trực tiếp |
| `game/` | Toàn bộ mã nguồn game và công cụ |
| `thiet-ke/` | Ảnh mẫu và nguồn hình 3D: nằm ở nhánh `nguon-hinh`, lấy về bằng `npm run nguon-hinh` |
| `.claude/skills/` | Cách dựng hình 3D và công cụ, Claude tự nhận |
| `docs/` | `STRUCTURE.md`: sửa gì ở đâu. `HEROES-3D.md`: cách dựng nhân vật 3D. `HERO-PLAN.md`: kế hoạch 14 anh hùng. `MULTIPLAYER.md`: bản chơi nhiều người. `FLOW.md`: luồng vào xã, vào phòng. `MAP.md`: bản đồ xã |

## Sửa game

Cần Node.js 22 trở lên. Thư viện đã có sẵn trong `game/node_modules` (Windows 64-bit; máy khác thì chạy `npm install`).

Chạy trong thư mục `game`:

| Lệnh | Việc |
|---|---|
| `npm run play-online` | Dựng và mở máy chủ chơi chung |
| `npm run build` | Dựng lại `game.html` và trang chơi chung (chưa tới một giây). Hoặc bấm đúp `build-and-play.bat` |
| `npm run bake` | Dựng sẵn xã cho bản web, chạy sau khi sửa cảnh (khoảng một phút) |
| `npm run watch` | Tự dựng lại mỗi khi lưu tệp |
| `npm run test` | Chạy thử cả 7 đường và từng chiêu, báo lỗi nếu có (khoảng nửa phút) |
| `npm run test:online` | Cho 8 người máy đua một trận qua mạng (khoảng 2,5 phút) |
| `npm run test:mobile` | Thử chơi chung trên điện thoại giả lập: thêm bớt máy, xoay ngang, cần điều khiển (khoảng nửa phút) |
| `npm run test:flow` | Thử luồng vào xã, tạo nhân vật, vào phòng, đua, về xã |
| `npm run test:shooter` | Thử màn chọn chế độ và đấu súng (khoảng nửa phút) |
| `npm run test:memory` | Đo bộ nhớ từng cảnh, báo hỏng nếu phình lại |
| `npm run balance` | Đo độ khó Dễ, Vừa, Khó |

Dữ liệu bản đồ: OpenStreetMap contributors, Overture Maps, ESA WorldCover 2021, Terrain Tiles (AWS).
