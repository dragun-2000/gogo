# Chạy bẫy Thạch Quảng – phiên bản anh hùng Việt

Game chạy đua 3D trên trình duyệt: 6 anh hùng Việt chạy đua, có bẫy, quân phục kích và chiêu kìm chân nhau. Đang có 8 anh hùng, 24 chiêu: Trưng Trắc, Sơn Tinh, Lạc Long Quân, Thánh Gióng, Âu Cơ, Lê Lợi, Nguyễn Huệ, Hưng Đạo.

**Đang làm dở:** dựng 8 nhân vật 3D theo ảnh mẫu, thay người chạy tạm. Đọc `tai-lieu/DANG-LAM-DO.md` trước khi làm tiếp.

**Chỉ muốn chơi:** mở `game.html` bằng Chrome hoặc Edge. Không cần cài gì, không cần mạng.

**Chơi chung 14 người, hai đội (bản thử):** bấm đúp `game/mo-choi-chung.bat`, cần Node.js. Xem `tai-lieu/CHOI-CHUNG.md`.

| Thư mục | Chứa gì |
|---|---|
| `game.html` | Bản chơi được, do lệnh dựng tạo ra. Đừng sửa trực tiếp |
| `game/` | Toàn bộ mã nguồn game và công cụ |
| `nhan-vat-3d/` | Xưởng làm nhân vật 3D: thiết kế 14 anh hùng, ảnh, công cụ Blender. Đọc `nhan-vat-3d/BAN_GIAO.md` |
| `tai-lieu/` | `CAU-TRUC.md`: sửa gì ở đâu. `KE-HOACH-ANH-HUNG.md`: kế hoạch 14 anh hùng. `CHOI-CHUNG.md`: bản chơi nhiều người |
| `luu-tru/` | Bản cũ trước khi sắp lại. Không phần nào ở trên cần tới nó |

## Sửa game

Cần Node.js 22 trở lên. Thư viện đã có sẵn trong `game/node_modules` (Windows 64-bit; máy khác thì chạy `npm install`).

Chạy trong thư mục `game`:

| Lệnh | Việc |
|---|---|
| `npm run choi-chung` | Dựng và mở máy chủ chơi chung |
| `npm run dung` | Dựng lại `game.html` và trang chơi chung (chưa tới một giây). Hoặc bấm đúp `dung-va-choi.bat` |
| `npm run theo-doi` | Tự dựng lại mỗi khi lưu tệp |
| `npm run kiem-tra` | Chạy thử cả 7 đường và từng chiêu, báo lỗi nếu có (khoảng nửa phút) |
| `npm run kiem-tra-chung` | Cho 14 người máy đua một trận qua mạng (khoảng 2,5 phút) |
| `npm run kiem-tra-bo-nho` | Đo bộ nhớ từng cảnh, báo hỏng nếu phình lại |
| `npm run can-bang` | Đo độ khó Dễ, Vừa, Khó |

Dữ liệu bản đồ: OpenStreetMap contributors, Overture Maps, Terrain Tiles (AWS).
