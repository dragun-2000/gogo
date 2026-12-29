// Nhà ven đường, lan can, cột điện, cầu
import * as T from 'three';
import {hoaTiet} from '../common/textures.js';


export function venDuong(canh) {
  const {M, text, mat, add, D, PNx, PNy, gy, hr, grp, W3, rnd, rr, box, wall, roofM, gable, trang, inn, shM, win, cyl, moto, umb, stall, stool, flag, veh, wheel, V, hd, face, palm, VG, Pt, SN, dem, N, onB, urb, da, TG, lerp, scene, sign, Lp, flat, gopDan, HG, car, chau} = canh;

  // ===== ven đường =====
  canh.sc = null;
  const CH = new Map();
  const chunk = f => {
    const k = Math.floor(f / 60);
    CH.has(k) || CH.set(k, new T.Group());
    canh.sc = CH.get(k);
  };
  const wc = ['#e6dcc4', '#bfd2d3', '#dfc983', '#d8c6a4', '#d2d5cf', '#e8dfca', '#aecbb8'];

  const gen = [
    ['TẠP HÓA', '#b23a30', '#fff'], ['CƠM · PHỞ', '#e9edea', '#b3372c'], ['SỬA XE MÁY', '#2a5d94', '#fff'],
    ['CÀ PHÊ', '#33261f', '#e9d9b0'], ['NƯỚC MÍA', '#e8e3c9', '#2f7d57'],
    ['VẬT TƯ NÔNG NGHIỆP', '#2f7d57', '#fff'], ['RỬA XE', '#2f86a8', '#fff'],
    ['HÀNG ĂN', '#d8b23b', '#5a2a1a']
  ];

  // biển lớn suốt mặt tiền: nền đỏ, xanh, vàng; dùng lại ảnh nên không tốn thêm bộ nhớ
  const lon = [
    ['ĐIỆN MÁY · GIA DỤNG', '#c0282d', '#fff'], ['THỜI TRANG', '#8a2a63', '#fff'], ['NỘI THẤT · ĐỒ GỖ', '#c0282d', '#ffe27a'],
    ['ĐIỆN NƯỚC · SƠN', '#1f5fa8', '#fff'], ['THUỐC TÂY', '#1f7a4c', '#fff'], ['BÁNH KẸO · NƯỚC NGỌT', '#d8a92b', '#7a1f16'],
    ['CẮT TÓC · GỘI ĐẦU', '#26323a', '#f0c14b'], ['PHỞ · BÚN · MIẾN', '#e9e4d6', '#b3282b']
  ];
  const bienLon = (p, w, [t, b, c], x, y, z) => {
    const m = sgM[t] ??= M('#fff', {map: text(7, 1.3, b, [[t, .5, .53, .58, c]], {b: c, px: 512}), roughness: .55}), k = mat('#77736a');
    add(p, new T.BoxGeometry(w, w * 1.3 / 7, .14), [k, k, k, k, m, k], x, y + w * .65 / 7, z);
  };
  // hai cửa hàng chép theo ảnh: tiệm xe máy (cách ngã tư 61 m) và tiệm đồ gỗ (91 m), phía tây đường
  const rieng = {360: 'xe', 353: 'go'};
  const matRieng = (q, b, kieu, aw) => {
    const {w, d} = b, z = d / 2;
    if (kieu == 'xe') {
      box(q, w - .3, 3.1, .1, inn, 0, 0, z + .05);
      for (let i = 0; i < 4; i++)
        cyl(q, .08, 3.3, '#8e2a26', -w / 2 + .3 + i * (w - .6) / 3, 0, z + aw - .1);
      box(q, w, .1, aw + .3, roofM('grey', w, 4), 0, 3.3, z + aw / 2);
      const n = [
        ['#c0282d', [['XE MÁY', .5, .34, .28, '#fff'], ['XE ĐIỆN CÁC LOẠI', .5, .72, .17, '#ffe27a']]],
        ['#2a6fc0', [['TRẢ GÓP 0%', .5, .4, .26, '#fff'], ['THỦ TỤC NHANH', .5, .74, .15, '#dbe8f6']]],
        ['#f0ecec', [['BẢO HÀNH', .5, .34, .24, '#b0262b'], ['SỬA CHỮA · THAY DẦU', .5, .72, .15, '#234f8a']]]
      ];
      n.forEach(([bg, r], i) => sign(q, w / 3 - .08, 2.5, bg, r, (i - 1) * w / 3, 3.45, z + aw + .1, {px: 512}));
      for (let i = 0; i < 9; i++)
        moto(q.localToWorld(new T.Vector3(-w / 2 + 1.6 + i * 1.05, .1, z + aw - 1.1)), q.parent.rotation.y + Math.PI / 2 + .25, ['#8f9aa6', '#2b3f66', '#a22d2d', '#33383d', '#6f8f86'][i % 5]);
      sign(q, 1.3, 1.5, '#e9f0ea', [['VÒI', .5, .3, .3, '#c0282d'], ['XE', .5, .7, .3, '#c0282d']], w / 2 - .9, .9, z + aw + .2, {px: 256});
      return;
    }
    const v = '#e3a91f';
    box(q, w, 3.9, .12, v, 0, 0, z + .02);
    box(q, w - 1.2, 3.1, .1, inn, 0, 0, z + .08);
    for (let i = 0; i < 5; i++)
      box(q, .38, 3.6, .38, v, -w / 2 + .2 + i * (w - .4) / 4, 0, z + aw - .2);
    box(q, w + .2, .35, aw + .2, v, 0, 3.6, z + aw / 2);
    sign(q, w, 2.1, '#c0202c', [['ĐỒ GỖ NỘI THẤT', .5, .4, .42, '#fff'], ['GIƯỜNG · TỦ · BÀN GHẾ', .5, .78, .18, '#ffe27a']], 0, 3.95, z + aw, {b: '#e3a91f'});
    for (let i = 0; i < 5; i++) {
      const x = -w / 2 + 2 + i * 2.7;
      box(q, 1.5, .1, .7, '#7a4a2a', x, .45, z + aw - 1.2);
      box(q, 1.5, .75, .09, '#6b3f23', x, .5, z + aw - 1.5);
      for (const k of[-.68, .68])
        box(q, .09, .45, .6, '#6b3f23', x + k, 0, z + aw - 1.2);
    }
  };
  const bam = (b, k) => Math.abs(Math.sin(b.x * 12.9898 + b.y * 78.233 + k * 37.7) * 43758.5453) % 1; // ngẫu nhiên riêng, không làm cây cối đổi chỗ

  const sgM = {};
  const board = (p, w, t, b, c, x, y, z) => {
    const m = sgM[t] ??= M('#fff', {map: text(5, 1, b, [[t, .5, .52, .5, c]], {b: c}), roughness: .6}),
      k = mat('#77736a');
    add(p, new T.BoxGeometry(w, w / 5, .12), [k, k, k, k, m, k], x, y + w / 10, z);
  };
  const fronts = D.b.filter(b => b.fr);

  for (const p of D.pl) {
    if (/Thôn Phố|Lasvegas|Phở huyền|Review/.test(p.n))
      continue;
    let bb, m = 45;
    for (const b of fronts) {
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d < m && !b.n && b.w > 3.5) {
        m = d;
        bb = b;
      }
    }
    if (bb)
      bb.n = p.n.replace(/ Thạch Quảng.*| thạch.*/i, '').replace(/ - .*/, '').toUpperCase();
  }

  const heroZ = (x, y) => Math.hypot(x - PNx, y - PNy);
  const BO = new T.Group();

  let soNha = 0;
  for (const b of D.b) {
    if (++soNha % 40 == 0) {
      gopDan(CH.values());
      BO.clear();
    }
    if (b.lam)
      canh.sc = BO;
    else
      chunk(b.i);
    const z0 = b.fr ? Math.max(gy(b.x, b.y), hr[b.i] - .1) : gy(b.x, b.y),
      g = grp(W3(b.x, b.y, z0), b.fr ? b.a + (b.sd > 0 ? Math.PI : 0) : b.a),
      {w, d, k} = b,
      c = wc[rnd() * 7 | 0],
      small = w * d < 30,
      tall = k == 'white' && w * d > 45,
      h = tall ? (b.fr ? rr(6.6, 10.4) : 6.6) : small ? 2.7 : rr(3.4, 4);
    box(g, w, 3, d, mat('#8d877b'), 0, -3, 0);
    box(g, w, h, d, wall(c), 0, 0, 0);
    if (tall) {
      box(g, w + .5, .3, d + .5, '#a8a59c', 0, h, 0);
      box(g, w + .4, .6, .15, wall(c), 0, h + .3, d / 2 + .1);
    } else if (small)
      add(g, new T.BoxGeometry(w + .6, .1, d + .6), roofM(k, w, d), 0, h + .2, 0, {r: [.08, 0, 0]});
    else
      gable(g, w, d, h, Math.min(2.6, d * .2), k == 'red' && d < 13 ? 'tile' : k, 0, 0, .5, c);
    // bản một người không tới gần được các nhà bổ sung phía sau: bỏ cửa, thềm cho nhẹ máy
    if (b.r > (b.them && !canh.vung ? 120 : 260) || small && !b.fr)
      continue;
    trang(g, w, h, d, {tall: tall && w < 11, f: b.fr});
    if (b.r > 120)
      continue;
    const q = new T.Group();
    g.add(q);
    const n = Math.max(1, Math.round(w / 3.8));
    if (b.fr && heroZ(b.x, b.y) > 58) {
      const op = rnd() < .55, s = w / n;
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (i + .5) * s;
        if (op && (i != n - 1 || n == 1))
          box(q, s - .5, 2.75, .1, inn, x, 0, d / 2 + .03);
        else
          box(q, s - .6, 2.7, .1, shM, x, 0, d / 2 + .03);
        if (h > 6 && !(tall && w < 11))
          for (let y = 3.9; y < h - 1.6; y += 3.2)
            win(q, Math.min(1.7, s - 1), 1.5, x, y, d / 2 + .03, '#8a8578');
      }
      for (let i = 0; i <= n; i++)
        box(q, .3, 3, .2, '#a39a86', -w / 2 + .15 + i * (w - .3) / n, 0, d / 2 + .08);
      const aw = Math.max(1.2, Math.min(3.4, b.r - d / 2 - 6.6));
      const kr = b.sd < 0 && heroZ(b.x, b.y) < 110 && rieng[b.i];
      if (kr) {
        g.updateMatrixWorld(true);
        matRieng(q, b, kr, Math.max(aw, 3));
      }
      if (rnd() < .8 && !kr) {
        add(q, new T.BoxGeometry(w, .09, aw), roofM(['red', 'grey', 'green', 'grey'][rnd() * 4 | 0], w, 4), 0, 3.05, d / 2 + aw / 2, {r: [.09, 0, 0]});
        for (const x of[-w / 2 + .2, w / 2 - .2])
          cyl(q, .045, 2.9, '#8a8d8f', x, 0, d / 2 + aw - .15);
      }
      box(q, w, .14, aw + .5, '#9b9486', 0, -.06, d / 2 + aw / 2);
      // tầng trên hoặc trên mái hiên: biển lớn, máy lạnh, chậu cây trước cửa
      if (!kr && !b.n && w > 4 && bam(b, 1) < .62)
        bienLon(q, Math.min(w * .92, 8.5), lon[bam(b, 2) * lon.length | 0], 0, 3.3, d / 2 + aw * .75);
      if (!kr && bam(b, 3) < .5)
        for (const x of[-w / 2 + .5, w / 2 - .5]) {
          chau(q, x, d / 2 + aw - .2, 1 + bam(b, x) * .4);
        }
      if (kr)
        ;
      else if (b.n)
        board(
          q, Math.min(w, Math.max(4, Math.min(7, b.n.length * .34))), b.n,
          ['#b23a30', '#2a5d94', '#e9edea', '#cdb02c'][b.n.length % 4],
          ['#fff', '#fff', '#235a93', '#4a1f12'][b.n.length % 4], 0, 3.2, d / 2 + aw * .6
        );
      else if (op && rnd() < .4 && bam(b, 1) >= .62) {
        const t = gen[rnd() * gen.length | 0];
        board(q, Math.min(w - .3, 4.2), ...t, 0, 3.2, d / 2 + aw * .6);
      }
      const cx = (o) => q.localToWorld(new T.Vector3(o[0], .09, o[2])), zz = d / 2 + aw + .5;
      g.updateMatrixWorld(true);
      if (op) {
        if (rnd() < .6)
          moto(cx([rr(-w / 3, w / 3), 0, zz - .4]), rnd() * 6, ['#a22d2d', '#2b3f66', '#333a40', '#6c7075'][rnd() * 4 | 0]);
        if (rnd() < .35) {
          umb(cx([rr(-w / 3, w / 3), 0, zz]), ['#e4e0d3', '#4f8fc0', '#c9756f', '#2f3f6a'][rnd() * 4 | 0]);
          if (rnd() < .6)
            stall(cx([rr(-w / 3, w / 3), 0, zz - .3]), g.rotation.y);
        }
        if (rnd() < .4)
          for (let i = 0; i < 3; i++)
            stool(cx([rr(-w / 3, w / 3), 0, zz - 1]), ['#b33644', '#3b6fa8'][i % 2]);
      }
      if (rnd() < .22)
        flag(cx([w / 2 - .2, 0, zz - .6]), 3.4);
    } else
      for (const f of b.fr ? [1] : [1, -1]) {
        const e = new T.Group();
        e.rotation.y = f < 0 ? Math.PI : 0;
        q.add(e);
        for (let i = 0; i < n; i++) {
          const x = -w / 2 + (i + .5) * w / n;
          if (i == (n >> 1))
            box(e, 1.5, 2.3, .1, f > 0 ? shM : '#6a4a33', x, 0, d / 2 + .02);
          else
            win(e, 1.2, 1.2, x, 1.1, d / 2 + .02, '#8a8578');
          if (h > 6 && !(f > 0 && tall && w < 11))
            win(e, 1.3, 1.3, x, 4.2, d / 2 + .02, '#8a8578');
        }
      }
  }

  // ô tô đỗ sát lề ở khu phố
  for (const [s, t, c] of[[-79, -6.9, '#a3161c'], [-44, 6.8, '#23282c'], [-112, 6.9, '#e9ebeb'], [-138, -6.9, '#6f7a80'], [92, -6.9, '#23303a'], [136, 6.9, '#c9ccca'], [172, -6.9, '#8f1d20']]) {
    const f = D.ih + s / 4;
    chunk(f);
    const g = car(c);
    g.position.copy(V(f, t, .0));
    g.rotation.y = hd(f) + (t > 0 ? 0 : Math.PI);
    canh.sc.add(g);
  }

  // đầu tuyến: xe khách, lều quán, cờ, bụi chuối (theo hiện trạng tháng 8/2025)
  const S0 = D.S;
  const bus = () => {
    const g = veh(7, 2.1, 2.7, '#d9cfb4', {
      p: [[-3.5, .45], [3.4, .45], [3.5, 1.3], [3.15, 2.6], [-3.4, 2.7], [-3.5, 2.4]],
      g: [[3, 1.4], [2.75, 2.35], [-3.2, 2.4], [-3.3, 1.4]],
      x: [-2.1, 2.2],
      r: .42
    });
    for (const z of[-1.07, 1.07])
      box(g, 6.9, .42, .03, '#8a6f55', 0, .5, z);
    return g;
  };

  const truck = (log) => {
    const g = new T.Group();
    box(g, 2, 2.1, 2.3, '#3f6f8c', 3.1, .7, 0);
    box(g, .05, .9, 2, '#1c2328', 4.12, 1.7, 0);
    box(g, 6.6, .25, 2.3, '#3c3f42', -1.4, .95, 0);
    if (log) {
      for (let i = 0; i < 70; i++)
        add(g, new T.CylinderGeometry(.13, .13, rr(5.6, 6.3), 6), ['#8b5e3f', '#6f4a33', '#a57a55'][i % 3], -1.4, 1.35 + (i / 9 | 0) * .24, -1 + (i % 9) * .25, {r: [0, 0, Math.PI / 2]});
      for (const x of[-4.2, 1.4])
        for (const z of[-1.15, 1.15])
          box(g, .1, 2.4, .1, '#5a4634', x, 1.1, z);
    } else { box(g, 6.5, 1.7, 2.35, '#2f5e8a', -1.4, 1.2, 0); }
    for (const x of[-3.7, -2.5, 3])
      for (const z of[-1, 1])
        wheel(g, x, z, .48);
    return g;
  };

  const put = (g, f, t, r = 0) => {
    g.position.copy(V(f, t, .05));
    g.rotation.y = hd(f) + r;
    canh.sc.add(g);
  };
  chunk(S0);
  put(bus(), S0 - 1, 9.2);
  flag(V(S0 + 2, 10.5), 3);
  umb(V(S0 + 4.5, 8.6), '#c9c6bf', 1.7);
  umb(V(S0 + 5.4, 8.3), '#bdb7ae', 1.7);
  moto(V(S0 + 3.4, 8.2), hd(S0) + 1, '#8c2a30');
  moto(V(S0 + 7.5, -9.5), hd(S0) + 2, '#333a40');

  {
    const g = grp(V(S0 + 4.2, 12.5), face(S0 + 4, 1));
    add(g, new T.BoxGeometry(17, .1, 6.5), roofM('red', 16, 6), 0, 2.75, 0, {r: [.07, 0, 0]});
    for (const x of[-8, -3, 3, 8])
      for (const z of[-3, 3])
        cyl(g, .07, 2.7, '#5d5348', x, 0, z);
    box(g, 16.5, 2.4, .12, '#6f6456', 0, 0, -3);
    for (let i = 0; i < 4; i++)
      box(g, 1.6, .75, .8, ['#8a7a63', '#b7bcbc', '#6b4a35', '#93897a'][i], -6 + i * 3.6, 0, 1.6);
  }

  const pmM = M('#5f8443', {side: T.DoubleSide});
  for (let i = 0; i < 8; i++)
    palm(VG(S0 + 6 + i * .7, rr(13, 19)), rr(2.2, 4), 9, 2.8);
  // lan can, cọc tiêu, cột điện, biển báo
  const free = (f, t) => {
    const p = Pt(f, t);
    return !fronts.some(b => Math.abs(b.i - f) < 5 && (b.sd > 0) == (t > 0)) && !(SN.q(p[0], p[1], 9));
  };
  const m = D.mark;
  const rng = [
    [m.r1 - 95, m.r1 + 80, -1], [m.r1 - 95, m.r1 + 80, 1], [m.r2 + 3, m.r2 + 130, 1], [m.r2 + 6, m.r2 + 130, -1], [185, 238, 1],
    [D.BR[0][0] - 14, D.BR[0][0], 0], [D.BR[0][1], D.BR[0][1] + 14, 0], [D.BR[1][0] - 16, D.BR[1][0], 0],
    [D.BR[1][1], D.BR[1][1] + 10, 0]
  ];
  const inR = (i, s) => rng.some(r => i >= r[0] && i <= r[1] && (!r[2] || r[2] == s));
  const drop = (i, s) => {
    const p = Pt(i, s * 24);
    return hr[i] - dem(p[0], p[1]) > 2.4;
  };

  for (let i = 4; i < N - 4; i++) {
    if (Math.abs(i - D.ih) < 34 || onB(i))
      continue;
    chunk(i);
    for (const s of[-1, 1])
      if ((inR(i, s) || drop(i, s)) && free(i, s * 5)) {
        const a = V(i, s * 5), r = hd(i);
        const g = grp(a, r);
        for (const x of[-2, 0])
          box(g, .14, .85, .16, '#a59f8e', x, -.1, 0);
        box(g, 4.05, .3, .07, '#c4b487', 0, .45, -s * -.1);
        box(g, 4.05, .05, .1, '#a39468', 0, .58, -s * -.12);
      } else if (i % 6 == 0 && urb[i] < .15 && Math.abs(i - da) > 40 && free(i, s * 5)) {
        const g = grp(V(i, s * 5.2), hd(i));
        box(g, .15, .6, .15, '#e6e2d8', 0, -.1, 0);
        box(g, .16, .16, .16, '#c4312c', 0, .45, 0);
      }
  }

  gopDan(CH.values());
  const PL = [];

  for (let i = 3; i < N - 3; i += 10) {
    if (Math.abs(i - D.ih) < 40 || onB(i) || Math.abs(i - da) < 30) {
      PL.push(null);
      continue;
    }
    chunk(i);
    const v = i == 1923 ? VG(1926.6, -10.6) : VG(i, -(8.4 + 3 * urb[i]));
    const g = grp(v, hd(i) + Math.PI / 2);
    cyl(g, .15, 8.3, '#9b9a94', 0, 0, 0, {r1: .1});
    box(g, 1.7, .1, .1, '#777', 0, 7.6, 0);
    if (urb[i] > .5 && i % 20 == 3) {
      add(g, new T.TorusGeometry(1.1, .04, 6, 10, Math.PI / 2), '#8a8d8f', 0, 6.3, .9, {r: [0, Math.PI / 2, 0]});
      box(g, .22, .09, .55, '#ccc', 0, 7.35, 1.2);
    }
    PL.push(v);
  }

  for (let c = 0; c < PL.length; c += 6) {
    const v = [];
    for (let i = c; i < Math.min(PL.length - 1, c + 6); i++) {
      const a = PL[i], b = PL[i + 1];
      if (!a || !b)
        continue;
      for (const [dx, h, s] of[[-.7, 7.7, .7], [0, 7.7, .8], [.7, 7.7, .75], [0, 6.6, 1]]) {
        let o;
        const n = TG[3 + i * 10];
        for (let k = 0; k <= 8; k++) {
          const f = k / 8,
            p = [lerp(a.x, b.x, f) + n[1] * dx, lerp(a.y, b.y, f) + h - s * 4 * f * (1 - f), lerp(a.z, b.z, f) + n[0] * dx];
          if (o)
            v.push(...o, ...p);
          o = p;
        }
      }
    }
    if (v.length) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      scene.add(new T.LineSegments(g, new T.LineBasicMaterial({color: '#34373a', transparent: true, opacity: .65})));
    }
  }

  const triM = hoaTiet.triM(canh);
  const bend = [];
  {
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    let i = D.S;
    while (i < D.Z - 20) {
      const a = wrap(hd(i + 30) - hd(i));
      if (Math.abs(a) > .2) {
        let j = i + 30;
        while (j < D.Z && Math.abs(wrap(hd(j + 12) - hd(j))) > .05)
          j += 8;
        bend.push([i + 4, wrap(hd(j) - hd(i))]);
        i = j + 6;
      } else
        i += 4;
    }
  }
  for (const [f] of bend) {
    const i = Math.max(4, f - 12);
    if (Math.abs(i - D.ih) < 30 || onB(i))
      continue;
    chunk(i);
    const g = grp(V(i, 6.3, -.1), hd(i) - Math.PI / 2);
    cyl(g, .04, 2.6, '#c9cccd', 0, 0, 0);
    add(g, new T.PlaneGeometry(.95, .95), triM, 0, 2.4, .05);
  }
  {
    chunk(m.r2);
    const g = grp(V(m.r2 + 2, 9, -.1), hd(m.r2) - Math.PI / 2 - .15);
    sign(g, 2, 3.2, '#e9e4e2', [
      ['THU MUA', .5, .2, .13, '#b02c5a'], ['SẮN TƯƠI', .5, .42, .17, '#c0392b'],
      ['CÂN ĐIỆN TỬ', .5, .66, .12, '#234f8a']
    ], 0, 1.4, 0);
    for (const x of[-.9, .9])
      cyl(g, .05, 4.6, '#8a8d8f', x, 0, -.12);
  }
  {
    chunk(m.bx);
    const g = grp(V(m.bx - 8, 5.8), hd(m.bx) - Math.PI / 2);
    cyl(g, .09, 6.2, '#b9bcbd', 0, 0, 0);
    box(g, 5, .12, .12, '#b9bcbd', -2.4, 5.9, 0);
    sign(g, 2.6, 1.2, '#1f5fa8', [['BẾN XE', .5, .36, .32, '#fff'], ['THẠCH QUẢNG', .5, .72, .22, '#fff']], -2.6, 4.9, .1);
  }
  for (let i = m.nsach - 40; i < m.nsach + 40; i += 8) {
    chunk(i);
    if (!SN.q(Lp[i][0], Lp[i][1], 8)) {
      flag(V(i, 6.5), 3.2);
      flag(V(i + 3, -6.8), 3.2);
    }
  }

  // cầu
  for (const [a, b] of D.BR) {
    chunk(a);
    const big = b - a > 25;
    for (let i = a - 1; i < b + 1; i++) {
      const p = V(i + .5, 0), g = grp(p, hd(i + .5));
      g.rotation.order = 'YXZ';
      g.rotation.z = Math.atan2(hr[i + 1] - hr[i], 4);
      box(g, 4.1, .5, 10.2, '#a7a296', 0, -.52, 0);
      box(g, 4.1, 1.2, 6.4, '#8f8b80', 0, -1.7, 0);
      for (const s of[-1, 1]) {
        box(g, 4.1, .62, .32, '#b5ae9d', 0, -.1, s * 4.75);
        box(g, 4.1, .1, .12, '#8a6a4c', 0, .98, s * 4.75);
        box(g, .14, .5, .14, '#8a6a4c', 0, .5, s * 4.75);
        box(g, 4.1, .06, .7, '#a39c8c', 0, -.02, s * 4.3);
      }
    }
    const n = big ? 3 : 1;
    for (let k = 1; k <= n; k++) {
      const f = a + (b - a) * k / (n + 1), g = grp(V(f, 0), hd(f));
      box(g, 1.6, 1, 8, '#99948a', 0, -2.7, 0);
      for (const z of[-2.4, 2.4])
        cyl(g, .7, 13, '#99948a', 0, -15.6, z, {n: 14});
    }
  }

  // ===== gộp từng đoạn =====
  for (const g of CH.values())
    flat(g, scene);
  flat(HG, scene);
  Object.assign(canh, {CH, heroZ, S0, bus, truck, PL});
}
