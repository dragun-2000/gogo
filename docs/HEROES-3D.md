# Tám nhân vật 3D: cách dựng và cách làm lại

Dựng từ ảnh mẫu `art-source/mau-8/`. Ảnh mẫu chỉ có mặt trước; mặt lưng, hai bên và phần bị tay che là đoán và vẽ thêm theo trang phục, nên không có gì để so đúng sai ngoài mắt người xem.

## Trong game

| Tệp | Việc |
|---|---|
| `game/src/models/heroes/<tên>.json` | Tên tiếng Anh viết thường: `wren` = `trung-trac`, `cliff` = `son-tinh`, `reef` = `lac-long-quan`, `anvil` = `thanh-giong`, `opal` = `au-co`, `ward` = `le-loi`, `rory` = `nguyen-hue`, `thorn` = `hung-dao` (vế sau là mã trong game, giữ nguyên vì máy người chơi đang lưu). Lưới 16.000 tam giác, xương, ảnh màu 1536 của một anh hùng; kèm `prop` (vũ khí), `cape` (áo choàng), `skirt` (lớp váy hoặc tà áo sau), `hair` (mái tóc) nếu có, và `stand` (dáng đứng đúng ảnh mẫu) |
| `game/src/models/heroes/motions.json` | Chạy, đứng, nhảy: thu từ người thật (mocap.cs.cmu.edu), dùng chung cho cả tám |
| `game/src/race/hero/hero-model.js` | Nạp hình, trộn động tác |
| `game/src/race/hero/hero-extras.js` | Gắn vũ khí vào tay; tính áo choàng, váy sau và tóc bay. Thứ tự từ trong ra: váy, áo choàng, tóc |
| `game/src/race/hero/hero-shading.js` | Tô sáng: giữ đúng màu trong ảnh, chỉ đậm nhạt nhẹ theo cảnh |
| `game/src/race/hero/runner-rig.js` | Dáng riêng của game: dính bẫy, bị giữ, về đích, cưỡi (ngựa, hổ), đứng trên vật bay. Chỉ là khớp, không có hình |

- `id` của tệp phải trùng `id` trong `data/heroes.js`. Lệnh dựng tự nhặt mọi tệp `.json` trong thư mục.
- Mọi người cùng một bộ 18 xương, xương đặt thẳng theo trục thế giới. Động tác lưu dưới dạng góc xoay so với dáng chữ A nên ai cũng dùng được.
- Hai người chọn cùng anh hùng thì dùng chung lưới và ảnh.

## Dựng một người

Cần Blender và Python của skill `video-to-3d-character`, cộng TripoSG (giấy phép MIT, chạy bằng CPU, 15 đến 20 phút một khối). Nguồn từng người ở `art-source/mau-8/dung-3d/<id>/`, công cụ ở `.claude/skills/build-3d-models/hero-tools/` (bản cũ cùng tên tiếng Việt ở `art-source/mau-8/dung-3d/cong-cu/`). Hai thư mục này nằm ở nhánh `nguon-hinh`, lấy về bằng `npm run art-source`.

`T` là tên tắt: tt, st, lq, tg, ac, ll, nh, hd.

1. **Tách người** khỏi ảnh mẫu, bỏ vũ khí và áo choàng: `T-nguoi.png`.
2. **Dựng khối:** `triposg_cpu.py T-nguoi.png T-khoi --steps 25 --cfg 7 --seed 7`.
3. **Nắn khối theo ảnh:** `shape-hero.sh T` khớp góc máy (`fit-camera.py`), kéo viền và nét mặt theo ảnh mẫu (`shape-to-image.py`), rút còn 16.000 mặt (`decimate.py`).
4. **Vẽ lưng:** `back-base.sh T` lật màu mặt trước ra sau và tô vùng theo `vung-T.json`; máy vẽ (`draw.py`) vẽ lại thành tranh lưng.
5. **Đo khớp xương:** `measure.sh T` rồi sửa điểm sai trong `khop-T.json`.
6. **Phủ màu, gắn xương, đóng gói, thêm món rời:** `build-hero.sh`. Bước cuối là `game/tools/hero/add-extras.py`, đọc `mon-T.json`.
7. **Hai bên hông:** `side-hint.py` chụp hình gợi ý, `fix-side-hint.py` tô lại vệt đen, `draw.py` vẽ (`side-prompts.json`), `repaint-sides.sh T ID CAO VIEN` phủ màu. Bước này chỉ thay ảnh, không gắn xương lại.
8. `npm run build`, rồi **chụp trong game đủ bốn hướng và khi chạy, đặt cạnh ảnh mẫu**.

## Bài học

- **Người chơi nhìn lưng suốt trận nên phải soi lưng cỡ lớn khi đang chạy** (`capture-back.sh IDX,IDX`), không chỉ khi đứng.
- Khối dựng từ một ảnh luôn vụn ở sau lưng. Tóc và váy dài thì cắt thẳng từ tranh lưng (`tam_hair`, `tam_skirt` trong `mon-T.json`), treo thành lớp mềm, và bỏ phần khối vụn bên dưới.
- Hình gợi ý có vệt đen thì máy vẽ biến nó thành túi da hay găng tay: phải tô lại trước.
- `build-hero.sh` và `repack-hero.sh` lấy ảnh màu lúc gắn xương. Chạy xong phải `swap-texture.py T ID` để lấy ảnh mới nhất.
- Không tăng độ dày lưới riêng cho đầu: tay áo và váy sẽ vỡ.
- Biến môi trường `VIEN`: 1 cho người để trần (bỏ mạnh viền sáng quanh da), 2 cho người mặc giáp viền vàng (bỏ nhẹ, kẻo mất viền vàng). Trưng Trắc không dùng.
- Váy dài: mục `vay` trong `mon-T.json` treo vải ở hông và trả lại dáng xoè gốc. Không có mục này thì gấu váy cuộn theo bàn chân.
- Tóc dài để xoã: mục `toc_xuong` cho tóc theo đầu và lưng, không theo tay.
- Tay áo phồng chọc qua áo choàng: tăng `tay` trong mục `ao_choang`.
- Lưng áo hay ống tay chọc qua áo choàng: thêm `ep` (mét) trong `ao_choang` để ép phần lưng và chân nằm dưới vải. Nới áo ra xa không ăn thua.
- Tóc rời (`toc`) đè lên áo choàng chỉ dùng khi tóc của khối quá ngắn (Trưng Trắc, Lê Lợi). Ở Nguyễn Huệ và Hưng Đạo nó vênh ra như tấm bìa nên đã bỏ.
- Khiên dính vào thân làm hỏng bước gắn xương. Viết `khien-T.json` (đường viền khiên), `split-shield.py` cắt khiên ra, `loose-parts.py` gắn cứng lại vào cẳng tay. Có tệp `gan2-T` thì `rig.sh` gắn xương bằng khối kín (`align-closed-mesh.py`, `animate-loose-parts.py`).
- Cắt mảng dính tóc với tay chỉ ở sau lưng; cắt cả phía trước thì hở ngực và nách.
- Các tệp `bake-texture.py`, `fix-back.py`, `flatten-hump.py`, `render-back.py` trong `game/tools/hero/` thuộc cách dựng cũ, không còn dùng.
