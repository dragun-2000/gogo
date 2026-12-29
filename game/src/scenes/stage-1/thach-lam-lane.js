// Tuyến ngõ Thạch Lâm và vùng dựng tay
export function ngoThachLam(canh) {
  const {D} = canh;

  // ===== địa hình =====
  D.b = D.b.filter(b => {
    const p = D.L[D.S + 4],
      t = [D.L[D.S + 5][0] - D.L[D.S + 3][0], D.L[D.S + 5][1] - D.L[D.S + 3][1]],
      l = Math.hypot(...t);
    return Math.hypot(b.x - p[0] - t[1] / l * 12.5, b.y - p[1] + t[0] / l * 12.5) > 12;
  });
  // ===== trung tâm Thạch Lâm: khung toạ độ, mặt bằng (không dùng số ngẫu nhiên) =====
  const Z0 = D.Z;
  const LC = D.L[D.Z].slice();
  D.Z = Z0 + 18;
  {
    const h = D.h, a = Z0 + 12;
    for (let i = a + 1; i < h.length; i++) {
      const s = (i - a) * 4, g = s < 130 ? .008 : s < 190 ? .008 + .04 * (s - 130) / 60 : .05;
      h[i] = Math.min(h[i], h[i - 1] + g * 4);
    }
  }
  const LAN = [
    [24, 66.5], [4, 66.8], [-19, 66.5], [-55, 65], [-95, 62.5], [-117, 61.5], [-126, 65], [-136, 77],
    [-148, 87], [-160, 92.5], [-176, 97.5], [-205, 106], [-235, 114], [-255, 126], [-271, 140], [-283, 168]
  ];
  const zl = X => {
    const k = [[-400, 28.6], [-150, 28.8], [-115, 29.6], [-60, 31.5], [-20, 32.9], [24, 33.4], [99, 33.4]];
    let i = 1;
    while (i < k.length - 1 && X > k[i][0])
      i++;
    const [a, b] = k[i - 1], [c, d] = k[i], t = Math.max(0, Math.min(1, (X - a) / (c - a)));
    return b + (d - b) * t;
  };
  const dL = (X, Y) => {
    let m = 1e9;
    for (let i = 1; i < LAN.length; i++) {
      const [a, b] = LAN[i - 1],
        [c, d] = LAN[i],
        l = (c - a) ** 2 + (d - b) ** 2,
        t = Math.max(0, Math.min(1, ((X - a) * (c - a) + (Y - b) * (d - b)) / l));
      m = Math.min(m, Math.hypot(X - a - (c - a) * t, Y - b - (d - b) * t));
    }
    return m;
  };

  // vùng đã dựng riêng: bỏ cây/nhà tự động [x0,y0,x1,y1]
  const ZR = [
    [-41, 39, -15, 64], [-57, 43, -43, 65], [-74, 18, -61, 65], [-96, 30, -82, 62], [-86, 64, -52, 92],
    [-55, 69, -28, 86], [-101, 88, -83, 106], [-128, 8, -98, 60], [-160, 14, -118, 58], [-170, 33, -140, 72],
    [-182, 76, -170, 96], [-160, 80, -118, 113], [-180, 104, -158, 132], [-20, 72, 12, 94], [-2, 56, 24, 76],
    [-118, 112, -82, 158]
  ];

  const lamX = (x, y, p = 1) => {
    const X = x - LC[0], Y = y - LC[1];
    if (X < -190 || X > 75 || Y < 0 || Y > 190)
      return false;
    if (ZR.some(r => X > r[0] - p && X < r[2] + p && Y > r[1] - p && Y < r[3] + p))
      return true;
    if (dL(X, Y) < 4.4)
      return true;
    const s = X * .35 + Y * .937, t = X * .937 - Y * .35;
    return s > 86 && s < 178 && t > -46 && t < -4;
  };
  for (const b of D.b) {
    const X = b.x - LC[0], Y = b.y - LC[1];
    b.lam = !b.them && (X > -190 && X < 62 && Y > 0 && Y < 165 && b.sd < 0 || Math.hypot(X - 60, Y - 99) < 3 || Math.hypot(X - 71, Y - 130) < 3);
  }
  Object.assign(canh, {Z0, LC, LAN, zl, dL, lamX});
}
