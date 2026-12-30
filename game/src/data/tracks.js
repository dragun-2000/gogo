// Bảy đường chạy và ba mức khó
export const MAN = [
  {c: 3, a: 10, b: 594, n: 'Ngã tư → Trường Mầm non', d: 'Phố nhỏ, tường vàng, bãi mía'},
  {c: 1, a: 500, b: 1400, n: 'Phố trung tâm Thạch Quảng', d: 'Đường Hồ Chí Minh, qua ngã tư'},
  {c: 1, a: 6350, b: 7236, n: 'Vào Thạch Lâm', d: 'Trạm y tế, cầu Sông Ngang'},
  {c: 2, a: 1050, b: 1950, n: 'Đường ven sông', d: 'Đường bê tông sát sông'},
  {c: 2, a: 8350, b: 9205, n: 'Về đích Thác Mây', d: 'Xóm nhà sàn đến chân thác'},
  {c: 1, a: 20, b: 7236, n: 'Cả chặng Thạch Quảng → Thạch Lâm', d: 'Đường dài', dai: 1},
  {c: 2, a: 20, b: 9205, n: 'Cả chặng Thạch Lâm → Thác Mây', d: 'Đường dài', dai: 1}
];

// Khu đấu bắn súng (shooter/): từ bến xe khách tới Điện Máy Xanh, cảnh 1
export const KHU_DAU = [800, 1500];
export const DIEM_M = [872, 1016, 1180, 1312, 1436]; // năm điểm phải giành: bến xe, cây xăng, nhà văn hóa, phố trung tâm, điện máy

// Đoạn đường cần dựng kỹ ở cảnh `chg`: phủ mọi đường chạy của cảnh, hoặc chỉ một đường `chiMan` (chơi chung)
export const doanDung = (chg, chiMan) => {
  if (Array.isArray(chiMan)) // khu đấu bắn súng: đưa thẳng [đầu, cuối]
    return chiMan;
  const q = MAN.filter((q, i) => q.c == chg && (chiMan == null || i == chiMan));
  return [Math.min(...q.map(x => x.a)) - 40, Math.max(...q.map(x => x.b)) + 80];
};

export const HOI_SINH = 1; // dính bẫy thì đứng bấy nhiêu giây rồi chạy tiếp

export const KHO = {
  de: {n: 'Dễ', v: .895, k: .7, g: 52, tell: .62, nh: 1.7}, vua: {n: 'Vừa', v: .968, k: .82, g: 40, tell: .48, nh: 1.15},
  kho: {n: 'Khó', v: 1.004, k: .92, g: 29, tell: .4, nh: .8}
};
