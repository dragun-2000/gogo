# Nguồn hình của Lạc Hồng

Nhánh `nguon-hinh`, tách khỏi mã game vì nặng. Lấy về đúng chỗ bằng lệnh `npm run art-source` trong thư mục `game` của nhánh game; nó nằm ở `art-source/`.

| Thư mục | Chứa gì |
|---|---|
| `linh-sung/` | Vật cưỡi: tranh (`tranh/`), khối gốc (`khoi/TEN.glb`), kết quả tính dở (`khoi/TEN.npy`), cấu hình từng con |
| `mau-8/` | Tám nhân vật: ảnh mẫu, tranh lưng và hông, khối, khung xương Blender (`dung-3d/<id>/`), ảnh so sánh |
| `chon-tuong/` | Phông và biểu tượng của màn chọn tướng |
| `fighters/` | Nhân vật và vũ khí đấu súng: mã dựng hình (`code/`), ảnh (`images/`). Đóng gói lại vào game: đứng trong `fighters/code`, chạy `node capture.mjs "mau=1024&tg=10000" ../../../game/src/models/fighters pack.js` |
| `canh-google-earth/`, `cau-quang-cong/` | Ảnh chụp trong game trước và sau khi sửa cảnh |

Tệp tính lại được không lưu ở đây (xem `.gitignore`). Cách làm: skill `.claude/skills/build-3d-models` và `docs/HEROES-3D.md` ở nhánh game.
Sửa xong thì commit và đẩy ngay trong thư mục này: nó là một cây làm việc riêng của nhánh `nguon-hinh`.
