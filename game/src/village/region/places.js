// Tên các nơi trong xã, đọc trên Google Earth và OpenStreetMap (tháng 12/2026).
// x về đông, y về bắc (mét, gốc như data/stage-1.json). chinh: hiện sẵn trên bản đồ lớn và trong hàng nút tới nhanh.
// dung: [x, y, hướng đông, hướng bắc] chỗ đứng khi tới thẳng từ bản đồ, nhìn vào mặt trước (nhà dựng ở scenes/stage-1/real-places.js).
// gan: đi vào vòng bao nhiêu mét thì hiện tên (mặc định 70).
export const NOI_XA = [
  {n: 'Ngã Ba Thạch Quảng', x: 47, y: -2453, chinh: 1},
  {n: 'Xe đạp điện Trịnh Tình', x: 55, y: -2468, chinh: 1, gan: 16, dung: [39.8, -2464.1, .985, -.175]}, // scenes/common/trinh-tinh-shop.js
  {n: 'Nhà hàng Sơn Xinh', x: -46, y: -3314, chinh: 1, gan: 24, dung: [-27.3, -3306.3, -.922, -.388]}, // bốn quán dọc đường Hồ Chí Minh: data/south-street.js
  {n: 'Nhà hàng Lý Linh', x: -40, y: -3057, chinh: 1, gan: 24, dung: [-59.4, -3054.4, .99, -.138]},
  {n: 'Nhà hàng Phố Đêm', x: -65, y: -3003.4, chinh: 1, gan: 22, dung: [-49.9, -3005.3, -.991, .132]},
  {n: 'Giặt là Năm Hoa', x: -34, y: -2973, chinh: 1, gan: 20, dung: [-47.8, -2970.7, .986, -.165]},
  {n: 'Nhà văn hóa Thôn Phố', x: 27, y: -2478, chinh: 1, gan: 24, dung: [38, -2480.6, -.99, -.12]}, // scenes/common/culture-house.js
  {n: 'Chợ Thạch Quảng', x: 188, y: -2224, chinh: 1, gan: 40, dung: [177.4, -2200.5, .4, -.915]}, // ba nơi này: scenes/stage-1/public-places.js
  {n: 'Tiệm nail Trang Hyn', x: 226.5, y: -2492.7, chinh: 1, gan: 16, dung: [229.2, -2499.6, -.37, .93]}, // đầu ngõ vào nhà thờ: scenes/common/trang-hyn-shop.js
  {n: 'Nhà thờ Giáo điểm Thạch Quảng', x: 208, y: -2422, chinh: 1, gan: 40, dung: [209.4, -2447.4, -.055, .998]}, // giáo phận Thanh Hóa, thôn Quảng Tân: scenes/stage-1/church.js
  {n: 'Bệnh viện Thạch Quảng', x: 232, y: -2050, chinh: 1, gan: 40, dung: [236.4, -2075, -.4, .917]},
  {n: 'Trạm y tế Thạch Quảng', x: 186, y: -1938, chinh: 1, gan: 40, dung: [166, -1938.4, 1, 0]},
  {n: 'Phòng khám 115 Hà Nội', x: 64, y: -1801, chinh: 1, gan: 24, dung: [77.4, -1799.4, -1, .02]},
  {n: 'Trường Mầm non Thạch Quảng', x: 495, y: -2829, chinh: 1}, // theo cảnh 3, dựng từ ảnh thật tháng 7/2024
  {n: 'Bến xe khách Thạch Quảng', x: 62, y: -2822, chinh: 1, dung: [46, -2826, 1, .13]},
  {n: 'UBND xã Thạch Quảng', x: 316, y: -2612, chinh: 1, dung: [300, -2622, .84, .545]},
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
  {n: 'Vườn Hoa Doanh Thu', x: -3150, y: 5170, chinh: 1, gan: 45, dung: [-3154.8, 5178.4, .12, -.99]}, // tắm suối mùa hè, thôn Nội Thành: scenes/stage-1/doanh-thu-garden.js
  {n: 'Thôn Khanh', x: 807, y: 6957},
  {n: 'Thác Mây', x: -7665, y: 6990, chinh: 1}
];
