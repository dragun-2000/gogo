// Tên các nơi trong xã, đọc trên Google Earth và OpenStreetMap (tháng 12/2026).
// x về đông, y về bắc (mét, gốc như data/stage-1.json). chinh: hiện sẵn trên bản đồ lớn và trong hàng nút tới nhanh.
// dung: [x, y, hướng đông, hướng bắc] chỗ đứng khi tới thẳng từ bản đồ, nhìn vào mặt trước (nhà dựng ở scenes/stage-1/real-places.js).
// bien: [dòng trên, dòng dưới] nơi có biển hiệu riêng, hiện thành tấm biển trên bản đồ; gan: đi vào vòng bao nhiêu mét thì hiện tên (mặc định 70).
export const NOI_XA = [
  {n: 'Ngã tư Thạch Quảng', x: 47, y: -2453, chinh: 1},
  {n: 'Xe đạp điện Trịnh Tình', x: 55, y: -2468, chinh: 1, gan: 16, bien: ['TRỊNH TÌNH', 'XE ĐẠP ĐIỆN'], dung: [39.8, -2464.1, .985, -.175]}, // scenes/common/trinh-tinh-shop.js
  {n: 'Trường Mầm non Thạch Quảng', x: 495, y: -2829, chinh: 1}, // theo cảnh 3, dựng từ ảnh thật tháng 7/2024
  {n: 'Bến xe khách Thạch Quảng', x: 62, y: -2822, chinh: 1, dung: [46, -2826, 1, .13]},
  {n: 'Công an xã Thạch Quảng', x: 330, y: -2584},
  {n: 'Trường THPT Thạch Thành IV', x: 341, y: -2724},
  {n: 'Điện Máy Xanh', x: 62, y: -2224, dung: [79, -2225.5, -1, .02]},
  {n: 'Xăng dầu Dũng Thủy', x: -27, y: -2637, dung: [-3, -2649, -.91, .42]},
  {n: 'Cây xăng phía nam', x: 245, y: -3825},
  {n: 'Cafe Mốc', x: 7, y: -1100},
  {n: 'Quảng Cư', x: 426, y: -169, chinh: 1},
  {n: 'Thôn Tượng Liên 1', x: -5582, y: 973, chinh: 1},
  {n: 'UBND xã Thạch Lâm (cũ)', x: 101, y: 2505, chinh: 1, dung: [73, 2491, .9, .43]},
  {n: 'Trạm y tế Thạch Lâm', x: 90, y: 2607},
  {n: 'Khu sinh thái Thạch Lâm', x: -75, y: 3313, chinh: 1},
  {n: 'Đền Vực Cả, Giếng Rồng', x: 564, y: 3325, chinh: 1},
  {n: 'Trường THCS Thạch Lâm', x: -430, y: 3400},
  {n: 'Thôn Khanh', x: 807, y: 6957},
  {n: 'Thác Mây', x: -7665, y: 6990, chinh: 1}
];
