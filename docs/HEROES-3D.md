# Tám nhân vật 3D: cách dựng và cách làm lại

Dựng từ ảnh mẫu `thiet-ke/mau-8/`. Ảnh mẫu chỉ có mặt trước; mặt lưng là hình vẽ thêm theo mô tả trang phục, nên không có gì để so đúng sai ngoài mắt người xem.

## Trong game

| Tệp | Việc |
|---|---|
| `game/src/models/heroes/<id>.json` | Lưới 9.000 tam giác, xương, ảnh màu 1024 của một anh hùng |
| `game/src/models/heroes/motions.json` | Chạy, đứng, nhảy: thu từ người thật (mocap.cs.cmu.edu), dùng chung cho cả tám |
| `game/src/race/hero/hero-model.js` | Nạp hình, trộn động tác |
| `game/src/race/hero/runner-rig.js` | Dáng riêng của game: dính bẫy, bị giữ, về đích, cưỡi ngựa, lướt rồng. Chỉ là khớp, không có hình |

- `id` của tệp phải trùng `id` trong `data/heroes.js`. Lệnh dựng tự nhặt mọi tệp trong thư mục.
- Mọi người cùng một bộ 18 xương, xương đặt thẳng theo trục thế giới. Động tác lưu dưới dạng góc xoay so với dáng chữ A nên ai cũng dùng được.
- Hai người chọn cùng anh hùng thì dùng chung lưới và ảnh.

## Dựng một người

Công cụ ngoài game: skill `video-to-3d-character` (Blender, TripoSR, máy vẽ `~/video-to-3d/draw.py`). Nguồn và kết quả từng bước cất ở `thiet-ke/mau-8/dung-3d/`.

1. **Tách nền, bỏ vũ khí và áo choàng rời** khỏi ảnh mẫu: `<id>-truoc.png`.
2. **Dựng khối:** `run.py image <id>-truoc.png m-<id> --keep`.
   Riêng Hưng Đạo: chạy thêm `flatten-hump.py` một lần để ép cục gù do đoán sai.
3. **Chụp lưng thô:** `blender -b -P game/tools/hero/render-back.py -- <id>` rồi cho `draw.py` vẽ lại (độ đổi 0,58, khoảng 4 phút một hình). `fix-back.py` sửa chỗ vẽ sai so với mẫu.
4. **Phủ màu:** `bake-texture.py <id>` chiếu ảnh mẫu lên mặt trước, hình vẽ lên lưng, làm mượt phần lưng.
5. **Gắn xương:** `run.py animate n-<id>/model.glb n-<id>/joints.json c-<id> run=clips/run.json --in-place`.
6. **Đóng gói:** `blender -b -P game/tools/hero/pack-hero.py -- c-<id>/character.blend game/src/models/heroes/<id>.json`, rồi `npm run build`.
