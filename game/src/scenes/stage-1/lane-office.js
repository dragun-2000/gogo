// Uỷ ban xã Thạch Lâm cũ và trạm y tế
import * as T from 'three';
import {trongHoa} from '../common/flowers.js';

export function uyBanThachLam(canh, {datN, nha, san, be, cay, dat, bienDung, G}) {
  const {wall, box, win, hip, M, C, inn, cyl, sign, add, flag, W3, gy, gable, flat, scene, palm} = canh;
  const {luong, khom} = trongHoa(canh);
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
    box(g, 3, 3, .2, canh.DP.phong.hall, 0, 0, z + .3);
    box(g, 6, .3, 3, '#d9d2c0', 0, 3.4, z + 1.6);
    for (const s of [-1, 1])
      cyl(g, .22, 3.4, '#efe6cc', s * 2.6, 0, z + 2.8, {n: 14});
    sign(g, 6.4, 1.1, '#b8242b', [['UỶ BAN NHÂN DÂN XÃ THẠCH LÂM', .5, .52, .36, '#ffe27a']], 0, 7, z + .45, {px: 512});
    add(g, new T.CylinderGeometry(.75, .75, .1, 24), '#c9252d', 0, 5.8, z + .42, {r: [Math.PI / 2, 0, 0]});
    add(g, new T.CylinderGeometry(.42, .42, .12, 5), '#f4cf3a', 0, 5.8, z + .44, {r: [Math.PI / 2, 0, 0]});
    san([[81, 2510], [118, 2515], [122, 2487.5], [80, 2487.5]], be, .09, 2.5);
    // luống hoa trước nhà, cau cảnh, cột cờ có bệ và vành hoa
    for (const s of [-1, 1]) {
      luong(g, s * 9.4, z + 1.2, 11, 1.1, ['#e2324a', '#f4c430', '#c43a8a'], {bo: '#9c4a3c'});
      for (const x of [5, 9.4, 13.8])
        palm(g.localToWorld(new T.Vector3(s * x, .3, z + 1.2)), 2.4, 9, 1.6);
    }
    for (let i = 0; i < 3; i++) // tam cấp
      box(g, 6.4 + i * .6, .14, .5, '#c9b9a4', 0, .28 - i * .14, z + 3.2 + i * .4);
    {
      const b = dat(101, 2504, .186, -.98);
      for (const [r, h, m] of [[2.5, .75, '#9c4a3c'], [2.2, .8, '#4d5a2c'], [.8, 1.1, '#d8cfbd'], [.55, 1.35, '#e6dfd0']])
        add(b, new T.CylinderGeometry(r, r, h, 32), m, 0, h / 2 - .35, 0);
      for (let i = 0; i < 14; i++)
        khom(b, Math.cos(i / 14 * 6.283) * 1.6, .42, Math.sin(i / 14 * 6.283) * 1.6, .42, ['#e2324a', '#f4c430'][i % 2], 1.3);
      cyl(b, .07, 10, '#e4e6e4', 0, .9, 0, {n: 10, r1: .045});
      add(b, new T.SphereGeometry(.12, 10, 8), '#e8c04a', 0, 11, 0);
      const f = new T.PlaneGeometry(2.4, 1.6, 12, 4), p = f.attributes.position;
      for (let i = 0; i < p.count; i++)
        p.setZ(i, Math.sin(p.getX(i) * 3.4) * .15 * (p.getX(i) + 1.2));
      f.computeVertexNormals();
      add(b, f, M('#fff', {map: canh.flagT, side: T.DoubleSide}), 1.25, 10, 0);
    }
    cay('A', 105.4, 2502.6, 8, 4);
    cay('A', 111, 2489.4, 9, 4.6);
    const c = dat(80.6, 2491.5, -1, -.05); // cổng
    for (const s of [-1, 1]) {
      box(c, .9, 3.6, .9, '#e6cf96', s * 3.2, 0, 0);
      box(c, 1.15, .2, 1.15, '#b5443a', s * 3.2, 3.6, 0);
    }
    sign(c, 7.4, 1, '#c0282d', [['UBND XÃ THẠCH LÂM', .5, .52, .5, '#ffe27a']], 0, 3.7, 0, {px: 512});
    // tường rào thấp chấn song hai bên cổng, luống hoa chân tường
    for (const s of [-1, 1]) {
      luong(c, s * 6.6, 1.1, 5, .9, ['#f08a24', '#e7e2ef', '#c43a8a'], {bo: '#9c4a3c'});
      box(c, 6, 1.2, .24, wall('#ecdcae'), s * 6.8, -.5, 0);
      for (let i = 0; i < 20; i++)
        box(c, .05, .95, .05, '#7d8a8c', s * (3.95 + i * .3), .7, 0, {c: false});
      box(c, 6, .06, .08, '#7d8a8c', s * 6.8, 1.6, 0);
      box(c, .5, 2.3, .5, '#e6cf96', s * 9.9, -.4, 0);
      box(c, .66, .14, .66, '#b5443a', s * 9.9, 1.9, 0);
    }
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
    for (const x of [-7.4, 7.4])
      luong(q, x, d / 2 + 1, 9, 1, ['#e2324a', '#f4c430', '#e7e2ef'], {bo: '#9c4a3c'});
  }

  { // ===== Trạm y tế Thạch Lâm: chỉ thêm biển, nhà mái đỏ hình chữ U đã có trong dữ liệu
    bienDung(66, 2588, -.9, -.4, 3.6, 1.3, 1.9, '#f2f4f2', [['✚ TRẠM Y TẾ', .5, .34, .32, '#d0202a'], ['XÃ THẠCH LÂM', .5, .72, .24, '#1f5fa8']]);
  }

  bienDung(-88, 3290, .2, -1, 3.4, 1.5, 1.6, '#2f6b3f', [['KHU SINH THÁI', .5, .34, .28, '#f4efda'], ['THẠCH LÂM', .5, .7, .28, '#ffe27a']]);

  flat(G, scene);
}
