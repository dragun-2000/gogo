// Nhà cửa hai bên đường
import * as T from 'three';


export function nhaVenDuong(canh) {
  const {M, Pt, gy, hr, grp, W3, face, box, wall, trang, gable, rnd, inn, shM, goods, add, roofM, cyl, sign, DP, car, hd, moto, win, hip, C, tile, geo, con, V, lerp, flag, scene, rN, PQ, D, uv, N, PNx, PNy, rr} = canh;

  const pmM = M('#5f8443', {side: T.DoubleSide});
  canh.sc = null;
  const CH = new Map();
  const chunk = f => {
    const k = Math.floor(f / 30);
    CH.has(k) || CH.set(k, new T.Group());
    return canh.sc = CH.get(k);
  };
  const wc = ['#d8d0bd', '#c9d2cf', '#dcd6c8', '#cdbf9f', '#c6c9c4', '#d9c48e', '#b9cbbf'];
  const ZH = [];
  const nen = (d, t) => {
    const p = Pt(d / 4, t);
    return Math.max(gy(p[0], p[1]), hr[Math.round(d / 4)] - .1);
  };
  // khối đặt theo cự ly d dọc đường, t mặt trước (âm: bên trái)
  const o = (d, t, w, dep) => {
    chunk(d / 4);
    const p = Pt(d / 4, t), g = grp(W3(p[0], p[1], nen(d, t)), face(d / 4, t));
    if (dep)
      ZH.push([d, Math.abs(t) + dep / 2, w, dep, Math.sign(t)]);
    if (dep)
      box(g, w, 2.5, dep, '#8d877b', 0, -2.5, -dep / 2);
    return g;
  };

  const quan = (d, t, w, dep, q = {}) => {
    if (!q.t)
      q.lo = 1;
    const g = o(d, t, w, dep), h = q.h || 3.5, n = q.n || Math.max(1, Math.round(w / 3.6)), c = q.c || '#cfc8b6';
    box(g, w, h, dep, wall(c), 0, 0, -dep / 2);
    if (q.t) {
      for (let i = 1; i < q.t; i++) {
        box(g, w + .3, .25, dep + .8, '#dedbd2', 0, h + (i - 1) * 3.3, -dep / 2 + .4);
        box(g, w, 3.3, dep - .6, wall(c), 0, h + (i - 1) * 3.3, -dep / 2 - .3);
      }
      {
        const e = new T.Group();
        e.position.z = -dep / 2 - .3;
        g.add(e);
        trang(e, w, h + (q.t - 1) * 3.3, dep - .6, {tall: 1});
      }
      const y = h + (q.t - 1) * 3.3;
      q.m ? gable(g, w, dep, y, 2, q.m, 0, -dep / 2, .5, c) : (box(g, w + .3, .28, dep + .3, '#dcd9d0', 0, y, -dep / 2), box(g, w, .7, .15, wall(c), 0, y + .2, -.1));
    } else
      gable(g, w, dep, h, Math.min(2.2, dep * .2), q.m || 'grey', 0, -dep / 2, .4, c);
    if (q.lo) {
      const e = new T.Group();
      e.position.z = -dep / 2;
      g.add(e);
      trang(e, w, h, dep);
    }
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + .5) * w / n, s = w / n - .45, op = q.op == null ? rnd() < .4 : q.op;
      box(g, s, 2.8, .1, op ? inn : shM, x, 0, .03);
      if (op && rnd() < .8)
        goods(g, s * .7, .8, .5, 24, ['#c84a35', '#d9a13a', '#5b8a3a', '#e0ddd2', '#3b6fa8'], x, .9), box(g, s * .75, .45, .9, '#7d6d58', x, .05, .9);
    }
    for (let i = 0; i <= n; i++)
      box(g, .28, 3, .24, wall(c), -w / 2 + .14 + i * (w - .28) / n, 0, .08);
    if (q.a !== 0)
      add(g, new T.BoxGeometry(w, .08, q.a || 2.2), roofM(q.k || 'grey', w, 3), 0, 2.98, (q.a || 2.2) / 2, {r: [.1, 0, 0]}), [-1, 1].forEach(s => cyl(g, .04, 2.85, '#8a8d8f', s * (w / 2 - .15), 0, (q.a || 2.2) - .12));
    if (q.s)
      sign(g, q.sw || w * .8, q.sh || 1.2, q.sb || '#2a5d94', q.s, q.sx || 0, 3.15, q.sz || (q.t ? 1.3 : .45), q.so || {});
    return g;
  };

  const tuong = (d0, d1, t, h, c, q = {}) => {
    for (let d = d0; d < d1 - .1; d += 4) {
      const e = Math.min(d1, d + 4), a = Pt(d / 4, t), b = Pt(e / 4, t), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      chunk(d / 4);
      const g = grp(W3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nen((d + e) / 2, t)), Math.atan2(b[1] - a[1], b[0] - a[0]));
      box(g, L + .02, h + .6, .18, c, 0, -.6, 0);
      box(g, L + .02, .08, .28, q.n || '#c9c3b5', 0, h, 0);
      if (q.tr)
        box(g, .3, h + .18, .32, q.tr, -L / 2, 0, 0);
    }
  };

  const loang = (a, b) => DP.tuong(a, 1.6);
  const wOc = loang('#c39a4e', ['#8e7038', '#d8b56a', '#6f6242', '#e0c98f']);
  const wTr = loang('#e4e1d8', ['#b9b4a6', '#8a8577', '#f3f1ea']);
  const wCu = loang('#b5ada0', ['#8a5f3e', '#6d675c', '#d9d4c8', '#97764f']);
  const wXa = loang('#a9a99f', ['#7b7a70', '#c6c5bb', '#63625a']);
  const oto = (d, t, c, r = 0) => {
    chunk(d / 4);
    const p = Pt(d / 4, t), g = car(c);
    g.position.copy(W3(p[0], p[1], nen(d, t)));
    g.rotation.y = hd(d / 4) + r;
    canh.sc.add(g);
  };
  const xe = (d, t, r, c) => {
    chunk(d / 4);
    const p = Pt(d / 4, t);
    moto(W3(p[0], p[1], nen(d, t)), hd(d / 4) + r, c);
  };
  const den = (d, t, h = 7) => {
    const g = o(d, t);
    cyl(g, .09, h, '#a9adb0', 0, 0, 0, {r1: .05});
    add(g, new T.CylinderGeometry(.035, .035, 1.7, 6), '#a9adb0', 0, h + .15, .75, {r: [1.35, 0, 0]});
    box(g, .24, .1, .55, '#d6d8d8', 0, h + .28, 1.6);
  };
  const o2 = (d, t, c, r = 1.6, h = 2.4) => {
    const g = o(d, t);
    add(g, new T.ConeGeometry(r, .55, 8, 1, true), M(c, {side: T.DoubleSide}), 0, h, 0);
    cyl(g, .03, h + .25, '#888', 0, 0, 0);
  };
  // bên trái
  quan(46, -9, 9, 8, {c: '#bdb6a4', m: 'green', s: [['', .5, .5, .42, '#fff']], sb: '#7a3f86', op: true});

  {
    const g = o(63, -8.5, 8, 6);
    box(g, 8, 2.4, .18, wCu, 0, 0, -6);
    for (const x of[-4, 4])
      box(g, .25, 2.5, 6, wCu, x, 0, -3);
    add(g, new T.BoxGeometry(9, .08, 7), roofM('red', 9, 7), 0, 2.75, -2.8, {r: [.08, 0, 0]});
    const c = car('#23262b');
    c.position.set(0, .02, -2.4);
    c.rotation.y = -Math.PI / 2;
    g.add(c);
  }

  {
    const g = o(74, -7.2);
    for (const x of[-2.2, 2.2]) {
      box(g, .75, 4.6, .75, wCu, x, 0, 0);
      box(g, 1, .2, 1, '#a39a86', x, 4.6, 0);
    }
    box(g, 6, .55, .7, wCu, 0, 4.05, 0);
    box(g, 6.6, .16, 1.1, '#8e8573', 0, 4.8, 0);
  }
  tuong(68, 71.5, -7.2, 1.2, wCu);
  tuong(77, 112, -7, 1.1, wXa);
  quan(124, -7.4, 11, 9, {c: '#c2b8a0', m: 'grey', s: [['', .5, .5, .3, '#fff']], sb: '#8d1f28', sh: 2.2, a: 3.4, op: true});
  quan(137, -7.6, 10, 8, {c: '#cfc7b4', m: 'red', a: 3, k: 'grey', op: true});
  quan(149, -8, 8, 8, {c: '#b9c3be', m: 'green', a: 2.4});
  {
    const g = o(134, -5);
    box(g, 1.7, .8, .75, '#d7dadb', 0, .35, 0);
    box(g, 1.7, .75, .72, M('#bcd3da', {transparent: true, opacity: .45, roughness: .1}), 0, 1.15, 0);
    box(g, 1.9, .07, .95, '#5c6468', 0, 1.95, 0);
    sign(g, 1.6, .5, '#e9eef2', [['XÔI · BÁNH MÌ', .5, .5, .5, '#1f5fa8']], 0, .5, .36);
  }
  quan(176, -7, 10, 8, {c: '#a9a493', m: 'grey', a: 2.6, k: 'green', op: true});
  quan(187, -7, 11, 8, {c: '#dcdad0', m: 'green', n: 4, op: false, s: [['', .5, .5, .4, '#fff']], sb: '#6f8f3a', sw: 4.5, sx: 2.4, a: 1.2});
  quan(198, -7, 9, 8, {c: '#d6d2c6', m: 'green', op: false, a: 1.6});
  tuong(204, 276, -6.6, 2, wOc, {n: '#a08a58'});

  const caNha = (x, y, a, w, d, fl, q = {}) => {
    const g = grp(W3(x, y, gy(x, y)), a);
    const h = 3.6 * fl;
    box(g, w, 2.5, d, '#8d877b', 0, -2.5, 0);
    box(g, w, h, d - 1.8, wall(q.c || '#e2cf9a'), 0, 0, -.9);
    for (let i = 0; i < fl; i++) {
      box(g, w, .28, d, '#d9d2bf', 0, 3.6 * i + 3.32, 0);
      if (i)
        for (let k = 0; k <= w / 1.1; k++)
          box(g, .12, .9, .1, '#cbb98a', -w / 2 + k * 1.1, 3.6 * i, d / 2 - .1);
      if (i)
        box(g, w, .12, .16, '#cbb98a', 0, 3.6 * i + .9, d / 2 - .1);
      const n = Math.round(w / 3.6);
      for (let k = 0; k <= n; k++)
        box(g, .32, 3.4, .32, wall(q.c || '#e2cf9a'), -w / 2 + .16 + k * (w - .32) / n, 3.6 * i, d / 2 - .16);
      for (let k = 0; k < n; k++) {
        const x = -w / 2 + (k + .5) * w / n;
        k % 3 == 0 ? box(g, 1.1, 2.3, .08, '#5c7a5a', x, 3.6 * i + .1, d / 2 - 1.76) : win(g, 1.7, 1.4, x, 3.6 * i + 1, d / 2 - 1.76, '#7d6a50');
        win(g, 1.4, 1.3, x, 3.6 * i + 1.1, -d / 2 - .0, '#7d6a50');
      }
    }
    hip(g, w, d, h, 2.2, M('#fff', {map: C.red, side: T.DoubleSide}), .7);
    return g;
  };

  {
    const g = o(300, -8);
    // cổng cơ quan xã: trụ đỏ, cánh vàng, băng rôn
    const no = M('#fff', {map: tile, color: '#c98a80'});
    for (const x of[-5.4, 5.4]) {
      box(g, 1.15, 3.1, 1.15, '#8d3a34', x, 0, 0);
      box(g, 1.4, .22, 1.4, '#c9b7a0', x, 3.1, 0);
      box(g, 1.15, .5, 1.15, '#d9d2c0', x, 0, 0);
    }
    for (const x of[-8.3, 8.3]) {
      box(g, .85, 2.6, .85, '#8d3a34', x, 0, 0);
      box(g, 1.05, .18, 1.05, '#c9b7a0', x, 2.6, 0);
    }
    for (const s of[-1, 1]) {
      const e = new T.Group();
      e.position.set(s * 4.8, 0, 0);
      e.rotation.y = s * 1.25;
      g.add(e);
      for (let i = 0; i < 11; i++)
        box(e, .05, 2.1 + .25 * Math.sin(i * .3), .05, '#e0a52e', -s * (.2 + i * .4), .15, 0);
      for (const y of[.25, 1.1, 2])
        box(e, 4.4, .07, .07, '#e0a52e', -s * 2.2, y, 0);
      for (let i = 0; i < 7; i++)
        box(g, .05, 1.8, .05, '#e0a52e', s * (6.2 + i * .27), .2, 0);
    }
    sign(g, 11.6, .95, '#c5221f', [['MỪNG ĐẢNG QUANG VINH · MỪNG ĐẤT NƯỚC ĐỔI MỚI', .5, .52, .5, '#ffe23a']], 0, 3.5, .1, {mw: .95});
  }

  {
    const p = (q, m, y = .07) => {
      const v = [], u = [], id = [];
      for (const [a, b] of q) {
        v.push(a, gy(a, b) + y, -b);
        u.push(a / 6, b / 6);
      }
      for (let i = 1; i < q.length - 1; i++)
        id.push(0, i, i + 1);
      const m2 = m.clone();
      m2.side = T.DoubleSide;
      geo(v, u, id, m2);
    };
    const a = Pt(70, -3), b = Pt(80, -3), c = Pt(78.5, -9), e = Pt(71.5, -9);
    p([a, b, c, e], con, .12);
  }

  for (const [d0, d1] of[[276, 291], [309, 372]])
    for (let d = d0; d < d1; d += 3.2) {
      const g = o(d, -7.6);
      box(g, .5, 1.9, .5, '#e6dcc3', -1.6, 0, 0);
      box(g, .62, .14, .62, '#cdbf9c', -1.6, 1.9, 0);
      box(g, 2.8, .55, .22, '#d8cdb2', 0, 0, 0);
      for (let i = 0; i < 9; i++)
        box(g, .045, 1.05, .045, '#e0a52e', -1.2 + i * .31, .55, 0, {c: false});
      for (const y of[.65, 1.45])
        box(g, 2.7, .05, .05, '#e0a52e', 0, y, 0);
    }

  {
    const g = o(386, -8.5, 7.5, 30), c = '#dcc391';
    box(g, 7.5, 7.2, 30, wall(c), 0, 0, -15);
    box(g, 7.7, .3, 30.2, '#cbb27e', 0, 3.5, -15);
    for (const y of[1.1, 4.6])
      for (const x of[-2, 2])
        win(g, 1.7, 1.5, x, y, .02, '#8c4a38');
    {
      const r = new T.Group();
      r.position.z = -15;
      r.rotation.y = Math.PI / 2;
      g.add(r);
      hip(r, 30, 7.5, 7.2, 2.2, M('#fff', {map: C.red, side: T.DoubleSide}), .8);
    }
  }

  {
    const g = o(379, -6.4);
    for (const x of[0]) { cyl(g, .05, 5.4, '#c9ccce', x, 0, 0); }
    const g2 = o(379, 6);
    cyl(g2, .05, 5.4, '#c9ccce', 0, 0, 0);
    const a = V(379 / 4, -6.4, 5), b = V(379 / 4, 6, 5), v = [], u = [], id = [];
    for (let i = 0; i <= 16; i++) {
      const f = i / 16, s = -.9 * 4 * f * (1 - f);
      v.push(lerp(a.x, b.x, f), a.y + s, lerp(a.z, b.z, f), lerp(a.x, b.x, f), a.y + s - .6, lerp(a.z, b.z, f));
      u.push(f, 1, f, 0);
      if (i)
        id.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    }
    geo(v, u, id, M('#c43a2e', {side: T.DoubleSide}));
  }

  tuong(376, 398, -6.3, 1.7, wTr);
  tuong(398, 474, -6.2, 2.1, wTr, {n: '#ded9cc'});
  tuong(474, 556, -6.4, 1.7, wCu, {n: '#9c9483'});

  for (let d = 478; d < 540; d += 6.2) {
    const g = o(d, -8.3, 6.2, 3);
    add(g, new T.BoxGeometry(6.3, .09, 4), roofM('red', 6, 4), 0, 3.1, -1.2, {r: [.17, 0, 0]});
    for (const x of[-3])
      for (const z of[.4, -2.8])
        box(g, .16, 3, .16, '#8a3f34', x, 0, z);
    for (let i = 0; i < 14; i++)
      box(g, .02, 1.2, .02, '#55565a', -3 + i * .45, 1.6, .35, {c: false});
  }

  // bên phải
  {
    const g = o(27, 6.8, 13, 9);
    box(g, 13, 3.4, 9, wall('#b8b2a2'), 0, 0, -4.5);
    add(g, new T.BoxGeometry(13.4, .1, 11.5), roofM('grey', 12, 8), 0, 3.6, -3.6, {r: [.06, 0, 0]});
    for (let i = 0; i < 3; i++)
      box(g, 3.7, 2.8, .1, i == 1 ? inn : shM, -4.2 + i * 4.2, .25, .04);
    box(g, 13, .25, 1.5, '#9b968a', 0, 0, .75);
    sign(g, 12, 2, '#dcdcd8', [['', .5, .5, .3, '#aaa']], 0, 3.5, 1.6);
    sign(g, 1.5, 1.2, '#1f7fc0', [['vinaphone', .5, .5, .24, '#fff']], -2.1, 2.2, .12);
  }

  {
    const g = o(37, 5.8);
    sign(g, 1.3, 2.6, '#eceee9', [['HẢI SẢN', .5, .3, .12, '#b3372c'], ['GIẶT KHÔ', .5, .6, .11, '#1f5fa8'], ['LÀ HƠI', .5, .78, .11, '#1f5fa8']], 0, .4, 0, {ry: 1.2});
  }
  quan(43, 7.4, 12, 10, {c: '#c9b9a0', m: 'red', op: false});
  quan(56, 7.6, 10, 9, {c: '#c6cbc6', t: 3, op: true, a: 2});
  quan(69, 8, 12, 9, {c: '#8f897b', m: 'red', k: 'red', a: 4.6, op: true});
  o2(74, 5.6, '#ddd7c6', 2);
  {
    const g = o(82, 5.6);
    sign(g, 1.7, 1.9, '#3f6fa6', [['', .5, .6, .1, '#fff']], 0, .9, 0, {ry: .9});
  }
  quan(97, 8.5, 9, 9, {c: '#cbbd9c', m: 'red', op: true});
  quan(108, 8.5, 8, 8, {c: '#b7bfb4', m: 'green'});
  tuong(114, 164, 6.2, 1.15, wXa);
  quan(170, 6.8, 6, 5, {c: '#a48f77', m: 'red', op: false, a: 1});
  tuong(176, 190, 6.2, 1.7, wXa);
  {
    const g = o(184, 8, 13, 7);
    box(g, 13, 4.2, 7, wall('#e0cfa2'), 0, 0, -3.5);
    hip(g, 13, 7, 4.2, 1.8, til2(), .5);
  }
  function til2() {
    return M('#fff', {map: C.red, side: T.DoubleSide});
  }
  quan(199, 8, 8, 9, {c: '#a8a498', m: 'grey', op: true});
  quan(209, 7.8, 10, 10, {c: '#dbdad2', k: 'green', op: false, a: 2.6, m: 'red'});
  quan(220, 8, 9, 11, {c: '#d9dcd9', t: 2, k: 'green', a: 2.6, m: 'grey'});

  {
    const g = o(238, 7.4, 13, 11);
    box(g, 13, 3.6, 8, wall('#6f5b48'), 0, 0, -7);
    box(g, 12.4, 2.9, .1, inn, 0, 0, -2.95);
    for (let i = 0; i < 5; i++) {
      box(g, .16, 3.5, .16, '#3a2c22', -6.2 + i * 3.1, 0, 0);
      for (const x of[-1, 1])
        add(g, new T.SphereGeometry(.2, 10, 8), '#b3261e', -6.2 + i * 3.1 + x, 2.75, -.3);
    }
    for (let i = 0; i < 14; i++)
      box(g, 13.4, .07, .14, '#2e2620', 0, 3.5, -3 + i * .27);
    sign(g, 9, 1.5, '#2c2a28', [['TRINH COOFFEE', .55, .36, .46, '#e9e6dd'], ['Coffee And Te Tea', .55, .78, .24, '#d8b23b']], 0, 3.65, .15);
    for (let i = 0; i < 4; i++) {
      box(g, .9, .06, .9, '#6a4a33', -4.5 + i * 3, .72, -1.3);
      cyl(g, .05, .7, '#333', -4.5 + i * 3, 0, -1.3);
      for (const x of[-.75, .75])
        box(g, .4, .45, .4, '#8a5a3e', -4.5 + i * 3 + x, 0, -1.3);
    }
  }

  quan(255, 8.6, 14, 9, {c: '#c9bfa9', m: 'red', op: false, k: 'red'});
  quan(270, 8.4, 12, 9, {c: '#cfd3cf', m: 'red', k: 'red'});
  quan(282, 8.6, 8, 8, {c: '#d9cfba', m: 'grey', op: true});

  {
    const g = quan(297, 8.6, 8, 17, {
      c: '#e6e5df',
      t: 3,
      op: true,
      n: 2,
      a: 3,
      k: 'grey',
      s: [['TRÀ SỮA · KEM TƯƠI', .5, .35, .34, '#e9e4da'], ['ĐỒ ĂN VẶT', .5, .75, .24, '#e9b92b']],
      sb: '#3c342c',
      sh: 1.5
    });
    for (const y of[3.7, 7])
      box(g, 3.4, .9, .06, M('#7fb0a4', {transparent: true, opacity: .5}), -2, y, 1.2), box(g, 3.6, .2, 1.4, '#e6e5df', -2, y - .2, .6);
  }

  quan(309, 8.6, 11, 10, {c: '#b9ae97', m: 'grey', k: 'grey', a: 4, op: true, s: [['', .5, .5, .4, '#fff']], sb: '#24303a', sw: 5});
  quan(321, 8.6, 9.5, 17, {c: '#dedcd4', t: 2, m: 'red', op: false});
  {
    const g = o(343, 9);
    for (let i = 0; i < 3; i++) {
      box(g, 3, .12, .12, '#7a3f2a', -4 + i * 4, .6, -2);
      for (let k = 0; k < 6; k++)
        add(g, new T.TorusGeometry(.28, .05, 6, 12), '#6a3a28', -5.2 + i * 4 + k * .45, .45, -2, {r: [0, 1.3, 0]});
    }
  }
  quan(366, 8, 8, 17, {c: '#e4e2db', t: 2, m: 'grey', op: false, a: 0});
  quan(376, 8, 8, 16, {c: '#cdbd98', t: 2, op: false, a: 1.6});
  quan(393, 8.4, 7.5, 16, {c: '#dfe0dd', t: 2, op: false});
  quan(402, 8.4, 8, 17, {c: '#e2e0da', t: 3, op: false, a: 0});
  quan(420, 8.4, 7, 15, {c: '#d9d6cc', t: 2});
  quan(429, 8.4, 8, 15, {c: '#e4e4e0', t: 2, op: true, a: 2.4, k: 'red'});
  quan(440, 8.6, 8, 15, {c: '#e6e5e0', t: 2, op: true, s: [['BARBERSHOP', .5, .5, .5, '#d8b23b']], sb: '#1f1d1b'});
  quan(452, 8.6, 10, 15, {c: '#e2e2de', t: 2, op: true, k: 'red', a: 4});
  {
    const g = o(445, 5.4);
    sign(g, 1.5, 1.7, '#23211b', [['BARBERSHOP', .5, .2, .13, '#e6c23a'], ['TÓC NAM', .5, .48, .2, '#e6c23a']], 0, .25, 0, {ry: .8});
    const g2 = o(449, 5.6);
    cyl(g2, .05, 3.6, '#ddd', 0, 0, 0);
    sign(g2, 1.4, .8, '#eef0ee', [['MILK TEA', .5, .4, .3, '#333']], 0, 2.6, .05, {ry: .8});
  }
  oto(248, 5.6, '#1b1d20');
  oto(303, 6.2, '#a19c94', -.12);
  oto(191, -4.6, '#2d3a52');
  for (const [d, t, r] of[
    [52, -5.4, 1.4], [58, 6, 1.7], [101, 6.4, 1.5], [128, -5.2, 1.3], [142, -5.4, 1.7], [242, 5.8, 1.5],
    [244, 5.9, 1.6], [312, 6.3, 1.4], [226, 6, 1.5], [455, 6.2, 1.5]
  ])
    xe(d, t, r, ['#a22d2d', '#2b3f66', '#333a40', '#c9cccf'][d % 4]);
  for (const [d, t] of[[100, -5.2], [172, -4.9], [214, -5], [262, -5.2], [305, 5.6], [345, -5.4], [362, 6.4], [415, 6.2]])
    den(d, t);
  for (const [d, t] of[[82, -5.4], [186, -4.8], [290, -5.4], [334, 6], [425, 6]])
    flag((() => {
      chunk(d / 4);
      const p = Pt(d / 4, t);
      return W3(p[0], p[1], nen(d, t));
    })(), 3.6);
  // cột điện, dây
  const PL = [];

  for (const [d, t] of[
    [90, -5.3], [128, -4.9], [163, 5.1], [205, 5], [248, 5.4], [286, 5.3], [324, 5.4], [366, 5.6], [404, 5.5],
    [446, 5.2], [482, -4.7], [520, -4.8], [556, -5.2], [582, -5.6], [628, -5.8], [668, -5], [708, -5],
    [748, -5], [788, -5], [828, -5]
  ]) {
    const g = o(d, t);
    box(g, .26, 8.3, .2, '#a9a8a0', 0, -.2, 0);
    box(g, 1.5, .08, .08, '#777', 0, 7.5, 0);
    box(g, .45, .6, .25, '#c9ccca', .2, 2.5, .2);
    PL.push(g.position.clone());
  }

  {
    const v = [];
    for (let i = 1; i < PL.length; i++) {
      const a = PL[i - 1], b = PL[i];
      for (const [x, h, s] of[[-.6, 7.6, .7], [.6, 7.6, .75], [0, 7, .95], [.2, 6.7, 1.1], [-.2, 6.4, 1.2]]) {
        let q;
        for (let k = 0; k <= 9; k++) {
          const f = k / 9, p = [lerp(a.x, b.x, f) + x * .6, lerp(a.y, b.y, f) + h - s * 4 * f * (1 - f), lerp(a.z, b.z, f) + x * .6];
          if (q)
            v.push(...q, ...p);
          q = p;
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    scene.add(new T.LineSegments(g, new T.LineBasicMaterial({color: '#2d2f31', transparent: true, opacity: .7})));
  }

  // các nhà trường, cơ quan phía sau tường (vị trí đọc trên ảnh từ trên cao, ô mn/wd: 0,14 m/điểm)
  const QD = (px, py) => [-246.5 + (px - 900) * .14, 229 + (750 - py) * .14];
  const HV = [];

  const nha2 = (x0, y0, x1, y1, d, fl, flip, q) => {
    const a = QD(x0, y0),
      b = QD(x1, y1),
      an = Math.atan2(b[1] - a[1], b[0] - a[0]) + (flip ? Math.PI : 0),
      x = (a[0] + b[0]) / 2,
      y = (a[1] + b[1]) / 2,
      w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    chunk((rN(x, y, 140) || {f: 60}).f);
    HV.push([x, y, Math.max(w, d) / 2, w, d, an]);
    return caNha(x, y, an, w, d, fl, q);
  };

  nha2(860, 340, 1085, 180, 7.5, 1, 0, {c: '#e3d3a6'});
  nha2(1090, 655, 1470, 380, 9, 2, 1, {c: '#e6d595'});
  nha2(1390, 650, 1530, 860, 7, 1, 1, {c: '#e6dcc3'});
  nha2(1620, 1050, 1740, 960, 11, 1, 1, {c: '#e9e4d6'});
  nha2(1240, 170, 1330, 280, 6, 1, 1, {});
  nha2(1120, 790, 1240, 720, 5.5, 1, 0, {c: '#ddd0b0'});
  const nha3 = (x0, y0, x1, y1, d, fl, flip, q) => {
    const f = (a, b) => {
      const p = PQ(a, b);
      return [900 + (p[0] + 246.5) / .14, 750 - (p[1] - 229) / .14];
    };
    return nha2(...f(x0, y0), ...f(x1, y1), d, fl, flip, q);
  };
  nha3(1225, 1045, 1340, 962, 9, 2, 0, {c: '#e6d595'});
  nha3(1285, 1065, 1370, 1003, 9, 2, 0, {c: '#e6d595'});
  nha3(430, 575, 490, 465, 8, 2, 0, {});
  nha3(445, 595, 555, 660, 8, 2, 1, {});
  nha3(590, 470, 635, 505, 5, 1, 1, {});
  nha3(1486, 1068, 1560, 1012, 5, 1, 0, {c: '#ddd'});
  // nhà còn lại theo dữ liệu mặt bằng
  canh.nhaT = 0;

  for (const b of D.b) {
    const p = [b.x, b.y],
      q = rN(b.x, b.y, 60),
      [u, v] = uv(b.x, b.y),
      z0 = gy(b.x, b.y),
      R0 = Math.max(b.w, b.d) / 2;
    if (u > -58 && u < 60 && v > 0 && v < 106)
      continue;
    if (q && q.f < N - 2 && (q.d < 3.4 + Math.min(b.w, b.d) / 2 || ZH.some(([d, t, w, e, s]) => Math.sign(q.t) == s && Math.abs(q.f * 4 - d) < w / 2 + b.w * .42 && Math.abs(q.d - t) < e / 2 + b.d * .42)))
      continue;
    if (HV.some(([x, y, r]) => Math.hypot(b.x - x, b.y - y) < Math.max(7, r * .8)))
      continue;
    const lx = b.x - PNx, ly = b.y - PNy;
    if (!b.hc && lx > -30 && lx < 52 && ly > -34 && ly < 44)
      continue;
    if (q && q.f * 4 < 560 && q.d < 17 && !b.hc)
      continue;
    canh.nhaT++;
    chunk(q ? q.f : Math.min(N - 1, b.i));
    const g = grp(W3(b.x, b.y, z0), b.a),
      {w, d, k} = b,
      c = wc[rnd() * 7 | 0],
      small = w * d < 30,
      tall = k == 'white' && w * d > 45,
      h = tall ? rr(6.4, 7) : small ? 2.6 : rr(3.3, 3.9);
    box(g, w, 3, d, '#8d877b', 0, -3, 0);
    box(g, w, h, d, wall(c), 0, 0, 0);
    tall ? box(g, w + .4, .3, d + .4, '#a8a59c', 0, h, 0)
      : small ? add(g, new T.BoxGeometry(w + .6, .1, d + .6), roofM(k, w, d), 0, h + .2, 0, {r: [.08, 0, 0]}) : gable(g, w, d, h, Math.min(2.6, d * .2), k == 'red' && d < 13 ? 'tile' : k, 0, 0, .5, c);
    if (!small && b.r < 330)
      trang(g, w, h, d, {tall: tall && w < 11, f: b.hc});
    if (small || b.r > 190)
      continue;
    for (const f of b.hc ? [1] : [1, -1]) {
      const e = new T.Group();
      e.rotation.y = f < 0 ? Math.PI : 0;
      g.add(e);
      const n = Math.max(1, Math.round(w / 3.6));
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (i + .5) * w / n;
        if (b.hc)
          box(e, w / n - .5, 2.7, .1, rnd() < .5 ? inn : shM, x, 0, d / 2 + .03);
        else
          i == n >> 1 ? box(e, 1.4, 2.2, .1, '#6a4a33', x, 0, d / 2 + .02) : win(e, 1.1, 1.1, x, 1.1, d / 2 + .02, '#8a8578');
        if (tall && !(f > 0 && w < 11))
          win(e, 1.4, 1.3, x, 4.3, d / 2 + .03, '#8a8578');
      }
    }
  }

  Object.assign(canh, {CH, ZH, til2, PL, HV});
}
