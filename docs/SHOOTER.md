# Đấu súng "Giành Phố"

Cảnh sát và trộm, mỗi đội giành năm điểm dọc đường Hồ Chí Minh: Bến xe, Cây xăng, Nhà văn hóa, Phố trung tâm, Điện Máy Xanh. Hiện là một người chơi với máy, chưa đấu qua mạng.

## Luật

- Mỗi đội chỉ giành được điểm kề phần phố của mình. Đứng trong vòng chừng 8 giây thì chiếm, đông người thì nhanh hơn; hai đội cùng đứng thì tạm ngưng.
- Chiếm đủ năm điểm là thắng; hết 6 phút thì đội giữ nhiều điểm hơn thắng.
- Chết thì hồi sinh sau 4 giây. Yên 5 giây thì máu tự hồi.
- Mọi con số (sát thương, băng đạn, bom, độ khó) ở `src/shooter/rules.js`.

## Điều khiển

| | Máy tính | Điện thoại |
|---|---|---|
| Đi, nhìn | WASD, chuột | cần bên trái hiện dưới ngón tay, kéo nửa phải để nhìn |
| Bắn | chuột trái | tự bắn khi tâm chỉ trúng địch, hoặc nút Bắn |
| Ống ngắm | giữ chuột phải | nút Ngắm, bấm bật, bấm tắt |

Trong ống ngắm: địch lộ thì có khung, tâm chỉ trúng thì hiện tên, khoảng cách và máu. Góc nhìn mặc định là nhập vai, đổi sang sau vai trong menu (nhớ ở khóa `bs.goc`).

## Bản đồ

Không có bản đồ riêng: đứng trên đúng đoạn phố của xã. Vị trí năm điểm là `DIEM_M` trong `src/data/tracks.js`. `src/shooter/ground.js` đo mặt đất và vật chắn; `npm run bake` ghi sẵn vào tệp `khudau`. Thùng gỗ, bao cát ở `covers.js`. Sửa `covers.js`, `ground.js`, `DIEM_M` hay cảnh trong phố thì phải `npm run bake`.

## Tệp trong `src/shooter`

| Tệp | Việc |
|---|---|
| `index.js` | Nối mọi thứ, máy quay, menu |
| `rules.js`, `match.js` | Luật giành điểm; bắn, đạn, bom, hồi sinh |
| `bots.js`, `arena.js` | Máy chơi; đường đi, vật chắn |
| `first-person.js`, `scope.js` | Tay cầm súng; ống ngắm |
| `controls.js`, `hud.js`, `style.js` | Nút bấm, bảng thông tin |
| `fighter-model.js`, `effects.js`, `sound.js` | Hình nhân vật (`src/models/fighters`), khói lửa, tiếng súng |

Kiểm tra: `npm run test:shooter`.
