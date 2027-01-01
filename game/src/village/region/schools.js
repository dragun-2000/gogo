// Bốn trường ở trung tâm xã cho trang Học tập, từ nhỏ tới lớn. Vị trí: Google Maps và Google Earth (tháng 1/2027), toạ độ như places.js.
// ma: tên trong địa chỉ trang, #xa=1&noi=<ma>. dungO: [x, y, hướng đông, hướng bắc] chỗ đứng nhìn vào trường.
// Không đặt tên là `dung` như places.js: `dung` còn báo cho lúc dựng cảnh chừa chỗ trước nhà, đổi là phải dựng lại xã.
// THCS và THPT mới là khối nhà đọc trên ảnh vệ tinh, chưa dựng theo ảnh thật, chưa có cổng và biển tên.
export const TRUONG = [
  {ma: 'mam-non', cap: 'Mầm non', lop: '3 đến 5 tuổi', n: 'Trường Mầm non Thạch Quảng', x: 495, y: -2829, chinh: 1, dungO: [490, -2834, .5, .866]}, // theo cảnh 3, dựng từ ảnh thật tháng 7/2024
  {ma: 'tieu-hoc', cap: 'Tiểu học', lop: 'Lớp 1 đến lớp 5', n: 'Trường Tiểu học Thạch Quảng', x: 189, y: -2539, chinh: 1, gan: 24, dungO: [197, -2527.5, -.547, -.838]}, // scenes/stage-3/primary-school.js
  {ma: 'thcs', cap: 'THCS', lop: 'Lớp 6 đến lớp 9', n: 'Trường THCS Thạch Quảng', x: 290, y: -2553, chinh: 1, gan: 36, dungO: [278, -2539, .64, -.768]},
  {ma: 'thpt', cap: 'THPT', lop: 'Lớp 10 đến lớp 12', n: 'Trường THPT Thạch Thành IV', x: 366, y: -2684, chinh: 1, gan: 36, dungO: [366, -2703, 0, 1]}
];
export const truongTrongDiaChi = () => TRUONG.find(t => t.ma == /[#&]noi=([a-z-]+)/.exec(location.hash)?.[1]);
