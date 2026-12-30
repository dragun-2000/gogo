// Uỷ ban xã Thạch Lâm cũ và trạm y tế
import * as T from 'three';

export function uyBanThachLam(canh, {datN, nha, san, be, cay, dat, bienDung, G}) {
  const {wall, box, win, hip, M, C, inn, cyl, sign, add, flag, W3, gy, gable, flat, scene} = canh;
  // nhà ngói đỏ nhiều phòng có hành lang trước
  const dayPhong = (k, tang, c, o = {}) => {
    const g = datN(k), [, , , , w, d] = nha[k], z = d / 2, H = 3.6 * tang, vo = wall(c), n = Math.max(2, Math.round(w / 3.8));
    box(g, w, H, d - 1.8, vo, 0, 0, -.9);
    for (let f = 0; f < tang; f++) {
      const y = 3.6 * f;
      box(g, w, .28, d, '#ddd6c4', 0, y + 3.32, 0);
      for (let i = 0; i <= n; i++)
        box(g, .32, 3.35, .32, vo, -w / 2 + .16 + i * (w - .32) / n, y, z - .16);
      if (f) {
        box(g, w, .75, .12, vo, 0, y, z - .08);
        box(g, w, .1, .2, '#ddd6c4', 0, y + .75, z - .08);
      }
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (i + .5) * w / n;
        i % 3 == 1 ? box(g, 1.15, 2.35, .08, o.cua || '#6b4a30', x, y + .08, z - 1.76) : win(g, 1.6, 1.4, x, y + .95, z - 1.78, o.cua || '#6b4a30');
        box(g, 1.4, 1.3, .08, '#5d7f8c', x, y + 1.05, -z - .03);
      }
    }
    hip(g, w, d, H, 2.3, M('#fff', {map: C.red, side: T.DoubleSide}), .7);
    return g;
  };

  { // ===== Uỷ ban xã Thạch Lâm cũ: nhà chữ U, sân bê tông, nhà văn hoá bên phải
    dayPhong('ubT', 2, '#ecdcae');
    dayPhong('ubP', 2, '#ecdcae');
    const g = dayPhong('ubnd', 2, '#ecdcae'), z = nha.ubnd[5] / 2;
    box(g, 7, 8.2, .5, wall('#e8d49a'), 0, 0, z + .1); // sảnh giữa
    box(g, 3, 3, .2, inn, 0, 0, z + .3);
    box(g, 6, .3, 3, '#d9d2c0', 0, 3.4, z + 1.6);
    for (const s of [-1, 1])
      cyl(g, .22, 3.4, '#efe6cc', s * 2.6, 0, z + 2.8, {n: 14});
    sign(g, 6.4, 1.1, '#b8242b', [['UỶ BAN NHÂN DÂN XÃ THẠCH LÂM', .5, .52, .36, '#ffe27a']], 0, 7, z + .45, {px: 512});
    add(g, new T.CylinderGeometry(.75, .75, .1, 24), '#c9252d', 0, 5.8, z + .42, {r: [Math.PI / 2, 0, 0]});
    add(g, new T.CylinderGeometry(.42, .42, .12, 5), '#f4cf3a', 0, 5.8, z + .44, {r: [Math.PI / 2, 0, 0]});
    san([[81, 2510], [118, 2515], [122, 2487.5], [80, 2487.5]], be, .09, 2.5);
    flag(W3(101, 2508, gy(101, 2508) + .1), 8);
    cay('A', 105.4, 2502.6, 8, 4);
    cay('A', 111, 2489.4, 9, 4.6);
    const c = dat(80.6, 2491.5, -1, -.05); // cổng
    for (const s of [-1, 1]) {
      box(c, .9, 3.6, .9, '#e6cf96', s * 3.2, 0, 0);
      box(c, 1.15, .2, 1.15, '#b5443a', s * 3.2, 3.6, 0);
    }
    sign(c, 7.4, 1, '#c0282d', [['UBND XÃ THẠCH LÂM', .5, .52, .5, '#ffe27a']], 0, 3.7, 0, {px: 512});
    const q = datN('nvh'), [, , , , w, d] = nha.nvh;
    box(q, w, 4.6, d, wall('#e6dab6'), 0, 0, 0);
    box(q, w + 1, .4, d + 1, '#cfc9b8', 0, 4.6, 0);
    box(q, w - 7, 2.2, d - 6, wall('#e6dab6'), 0, 5, 0);
    gable(q, w - 7, d - 6, 7.2, 2.4, 'red', 0, 0, .5, '#e0d2ae');
    for (let i = 0; i < 5; i++) {
      const x = -10 + i * 5;
      i == 2 ? box(q, 3, 3, .1, '#6b4a30', x, 0, d / 2 + .04) : win(q, 2, 1.8, x, 1, d / 2 + .02, '#6b4a30');
    }
    sign(q, 11, 1.1, '#b8242b', [['NHÀ VĂN HÓA XÃ THẠCH LÂM', .5, .52, .46, '#ffe27a']], 0, 3.4, d / 2 + .12, {px: 512});
  }

  { // ===== Trạm y tế Thạch Lâm: chỉ thêm biển, nhà mái đỏ hình chữ U đã có trong dữ liệu
    bienDung(66, 2588, -.9, -.4, 3.6, 1.3, 1.9, '#f2f4f2', [['✚ TRẠM Y TẾ', .5, .34, .32, '#d0202a'], ['XÃ THẠCH LÂM', .5, .72, .24, '#1f5fa8']]);
  }

  bienDung(-88, 3290, .2, -1, 3.4, 1.5, 1.6, '#2f6b3f', [['KHU SINH THÁI', .5, .34, .28, '#f4efda'], ['THẠCH LÂM', .5, .7, .28, '#ffe27a']]);

  flat(G, scene);
}
