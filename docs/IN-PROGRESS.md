# Tình trạng: 8 nhân vật 3D theo ảnh mẫu

Ghi ngày 29/12/2026.

## Hình nhân vật: cả tám đã vào game bằng cách mới

Bản đầu (TripoSR) bị người dùng loại ngày 28/12/2026 vì khối quá thô. Cách mới dùng TripoSG (giấy phép MIT), rồi nắn khối và mặt theo ảnh mẫu.

- **Trưng Trắc: người dùng đã duyệt.** Bảy người còn lại làm theo cùng cách, duyệt ngày 29/12/2026.
- Ảnh so sánh: `thiet-ke/mau-8/dung-3d/so-sanh/so-<id>.jpg` (đứng, bốn hướng) và `dong-tac-<id>.jpg` (chạy, nhảy, chiêu).
- Nguồn từng người: `thiet-ke/mau-8/dung-3d/<id>/`; công cụ: `cong-cu/` cùng chỗ. Cách làm: `docs/HEROES-3D.md`.
- **Bản 2 (người dùng duyệt ngày 29/12/2026):** màu đúng như ảnh, đứng đúng dáng ảnh mẫu, vẽ lại hai bên hông, mặt khiên và đầu búa; tóc và váy sau cắt từ tranh lưng thành lớp mềm. Ảnh lưng khi chạy: `so-sanh/lung-<id>.jpg`.
- Bài học: phải soi cỡ lớn đủ bốn hướng cạnh ảnh mẫu trước khi nói là đạt.

## Chiêu: vùng rộng hơn, hình kiểu tu tiên (người dùng duyệt ngày 29/12/2026)

- Chiêu nhắm người phía trước: tầm 20 → 32 m, trúng cả nhóm cách mục tiêu không quá 6 m. Sóng quanh mình: 8 → 15 m. Phủ đường: dài 8 → 15 m, rộng hơn. Thạch Hãm: đặt trước mặt đối thủ thay vì sau lưng mình, chỉ khi không có ai phía trước mới chặn phía sau.
- Số giây chậm, giữ chân, hồi chiêu và cách né giữ nguyên. Đo 16 ván mỗi mức: độ khó gần như không đổi.
- Người sẽ trúng có vòng ngắm dưới chân, nút chiêu sáng viền khi có mục tiêu.
- Mọi chiêu có thêm lớp hình chung ở `effects/aura.js`. Tranh linh thú vẽ mới bằng máy vẽ tại chỗ, không lấy hình trong phim. Tranh tướng quân bị loại (mũ kiểu Hy Lạp), Hưng Đạo dùng rồng vàng.
- Tăng tốc: ai cũng cưỡi vật bay riêng (`effects/mounts.js`): chim lạc lửa, đỉnh núi, rồng nước, ngựa sắt, hạc ngọc, gươm thần, hổ lửa, rồng vàng. Chỉ là hình: tốc độ và luật nhảy, dính bẫy không đổi.

## Đã xong

- Bỏ đặt bẫy bằng E và Q: nhân vật chỉ dùng ba chiêu của mình. Bẫy có sẵn trên đường và quân phục kích giữ nguyên.
- Mã nguồn chia lại theo khu, tên tệp và thư mục bằng tiếng Anh. Tên biến và hàm trong mã vẫn là tiếng Việt.

## Khác ảnh mẫu

- **Mặt lưng là vẽ thêm**, vì ảnh mẫu chỉ có mặt trước.
- Hai bên hông cũng là vẽ thêm.
- Âu Cơ: nách trái và chân tóc nhìn ngang còn vài mảnh nhỏ. Lê Lợi: gấu áo bên phải còn hơi sờn khi nhìn chéo.
- Ngón tay và nét mặt không cử động.

## Còn lại từ trước

- Chưa thử trên điện thoại thật.
- Mức Vừa và Khó vẫn khó hơn mong muốn.
