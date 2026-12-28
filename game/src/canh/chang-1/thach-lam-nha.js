// Trung tâm Thạch Lâm: nhà dân, nhà văn hoá
import * as T from 'three';


export function thachLamNha(canh) {
  const {box, wall, grp, Q, gable, shM, win, BAC, inn, add, cyl, M, stool, moto, roofM, tx, bM, blk, hip, til2, rr, NAM, nau, sign, dirY} = canh;

  const than = (g, w, h, d, c) => {
    box(g, w + .5, 3, d + .5, '#97907f', 0, -2.8, 0);
    box(g, w, h, d, wall(c), 0, .2, 0);
  };

  const hs = (X, Y, w, d, h, ry, k, c, o = {}) => {
    const g = grp(Q(X, Y), ry);
    than(g, w, h, d, c);
    if (k == 'bang') { box(g, w + .5, .3, d + .5, '#a8a59c', 0, h + .2, 0); }
    else
      gable(g, w, d, h + .2, o.rise || Math.min(2.4, d * .17), k, 0, 0, .5, c);
    if (!o.tron)
      for (const f of[1, -1]) {
        const e = new T.Group();
        e.rotation.y = f < 0 ? Math.PI : 0;
        g.add(e);
        const n = Math.max(1, Math.round(w / 3.6));
        for (let i = 0; i < n; i++) {
          const x = -w / 2 + (i + .5) * w / n;
          if (f > 0 && (o.cua ? o.cua.includes(i) : i == (n >> 1)))
            box(e, Math.min(2.8, w / n - .6), 2.5, .1, o.cm || shM, x, .2, d / 2 + .02);
          else
            win(e, 1.1, 1.2, x, 1.15, d / 2 + .02, '#8a8578');
        }
      }
    return g;
  };

  // quán đầu ngõ: mái bạt lưới đen, sân thượng lan can con tiện, mái tôn đỏ
  {
    const g = grp(Q(-24, 51), BAC), w = 13, d = 22;
    than(g, w, 3.5, d, '#b9b5a8');
    box(g, w + .6, .25, d + .6, '#a09b8e', 0, 3.7, 0);
    box(g, 4.4, 2.7, .1, inn, -.4, .2, d / 2 + .03);
    box(g, 2.6, 2.6, .1, '#4d625c', 3.3, .2, d / 2 + .04);
    for (let i = 0; i < 9; i++)
      box(g, .04, 2.6, .05, '#33433f', 2.1 + i * .3, .2, d / 2 + .1);
    box(g, 1.6, 2.4, .1, inn, -4.6, .2, d / 2 + .03);
    for (const z of[d / 2, 2])
      for (let i = 0; i < 24; i++)
        add(g, new T.CylinderGeometry(.06, .1, .6, 6), '#d8c88f', -w / 2 + .4 + i * .53, 4.3, z - .1);
    for (const z of[d / 2 - .1, 1.9])
      box(g, w + .2, .14, .26, '#e0d3a2', 0, 4.6, z);
    for (const s of[-1, 1])
      box(g, .26, .14, 9.2, '#e0d3a2', s * (w / 2 - .1), 4.6, d / 2 - 4.6);
    gable(g, w - .5, 9.5, 6.3, 1.3, 'red', 0, d / 2 - 4.8, .6, '#a34a40');
    for (const x of[-5.6, 0, 5.6])
      for (const z of[d / 2 - .6, 2.4])
        cyl(g, .06, 2.5, '#7c7f80', x, 3.9, z);
    gable(g, w, 11, 3.9, 1.4, 'red', 0, -5.4, .3, '#b9b5a8');
    add(g, new T.BoxGeometry(w + 1, .05, 5), M('#2f3130', {side: T.DoubleSide, roughness: 1}), 0, 3.2, d / 2 + 2.4, {r: [.05, 0, 0]});
    for (let i = 0; i < 8; i++)
      add(g, new T.SphereGeometry(.9, 10, 6), M('#2b2d2c', {side: T.DoubleSide, roughness: 1}), -5.6 + i * 1.6, 3.02, d / 2 + 4.75).scale.set(1, .34, .16);
    for (const x of[-6.4, -2, 2.4, 6.4])
      cyl(g, .05, 3, '#9a9d9e', x, 0, d / 2 + 4.8);
    {
      const n = new T.PlaneGeometry(2.8, .9, 14, 2), p = n.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        p.setZ(i, p.getY(i) * .4);
        p.setY(i, (x * x / 1.96 - 1) * .55 + p.getY(i) * .3);
      }
      add(g, n, M('#4c6a52', {side: T.DoubleSide}), 2.6, 1.35, d / 2 + 3.4);
    }
    box(g, 1.1, .05, .7, '#a9a59a', -2.6, .62, d / 2 + 2.6);
    cyl(g, .05, .62, '#777', -2.6, 0, d / 2 + 2.6);
    g.updateMatrixWorld(true);
    for (const [x, z] of[[-3.6, 2.4], [-3.2, 3.4], [-1.8, 3.2], [-.4, 1.4], [-1.6, 1.9]])
      stool(g.localToWorld(new T.Vector3(x, .05, d / 2 + z)), '#b8242c');
    for (const [x, z, c] of[[-5.4, 2.2, '#a22d2d'], [-6, 3.6, '#2b3f66']])
      moto(g.localToWorld(new T.Vector3(x, .05, d / 2 + z)), .6, c);
    box(g, .9, 1.5, .5, '#c9c5b8', 1.4, .2, d / 2 + .5);
  }

  {
    const g = hs(-36, 50, 8.4, 17, 2.9, BAC, 'grey', '#a7a193', {tron: 1});
    box(g, 2, 2.2, .1, '#6a5a48', 1, .2, 8.55);
  }
  hs(-50, 53, 10, 18, 3.1, BAC, 'green', '#b8b19f');
  {
    const g = grp(Q(-50, 47), BAC);
    box(g, 8.5, 3, 8.5, wall('#b3ab98'), 0, 3.3, 0);
    gable(g, 8.5, 8.5, 6.2, 1.7, 'grey', 0, 0, .7, '#a9a69c');
    win(g, 1.4, 1.3, -2, 4.2, 4.3);
    win(g, 1.4, 1.3, 2, 4.2, 4.3);
  }

  // nhà có cổng lưới B40, mái tôn xanh
  {
    const g = grp(Q(-67.5, 49), BAC);
    than(g, 6.6, 3, 14, '#b7b1a4');
    add(g, new T.BoxGeometry(10, .08, 9), roofM('green', 10, 4), 1.2, 3.35, 3.6, {r: [.03, 0, 0]});
    gable(g, 5.6, 13, 4.2, 1.7, 'grey', .2, -1, .2, '#a9a69c');
    box(g, 5.6, 1.1, 13, wall('#aaa598'), .2, 3.2, -1);
    box(g, 1.7, 2.1, .08, '#8f2f30', -1.2, .5, 7.05);
    box(g, .06, 2.1, .1, '#5f1f20', -1.2, .5, 7.08);
    for (const z of[1, 4, 7.6])
      cyl(g, .05, 3.2, '#7d8486', 5.8, 0, z);
    const r = grp(Q(-68, 29), BAC);
    than(r, 7, 3, 16, '#a9a598');
    gable(r, 7, 16, 3.2, 1.6, 'grey');
  }

  const luoi = M('#aeb3b0', {
    side: T.DoubleSide,
    transparent: true,
    alphaTest: .35,
    map: tx(
      128, 128,
      (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.strokeStyle = '#c8ccc8';
        c.lineWidth = 5;
        for (let i = -1; i < 5; i++)
          for (let j = -1; j < 5; j++) {
            c.beginPath();
            c.moveTo(i * 32, j * 32 + 16);
            c.lineTo(i * 32 + 16, j * 32);
            c.lineTo(i * 32 + 32, j * 32 + 16);
            c.lineTo(i * 32 + 16, j * 32 + 32);
            c.closePath();
            c.stroke();
          }
      },
      [1, 1]
    )
  });

  const rao = (a, b, o) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(L / (o.b || 3))),
      ry = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let i = 0; i < n; i++) {
      const f = (i + .5) / n, g = grp(Q(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), ry), w = L / n;
      o.f(g, w, i);
      if (o.t) {
        const q = grp(Q(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n), ry);
        o.t(q);
      }
    }
    if (o.t)
      o.t(grp(Q(...b), ry));
  };

  const B40 = (g, w) => {
    box(g, w, .7, .18, wall('#a9a496'), 0, -.2, 0);
    const p = new T.PlaneGeometry(w - .1, 1.1);
    const u = p.attributes.uv;
    for (let i = 0; i < 4; i++)
      u.setXY(i, u.getX(i) * w * 1.6, u.getY(i) * 1.8);
    add(g, p, luoi, 0, 1.05, 0);
    for (const y of[.5, 1.58])
      box(g, w, .05, .05, '#8b8f8e', 0, y, 0);
    box(g, .05, 1.1, .05, '#8b8f8e', 0, .5, 0);
  };

  const tru = (c, h = 1.9, s = .4) => g => {
    box(g, s, h + .3, s, wall(c), 0, -.3, 0);
    box(g, s + .14, .12, s + .14, wall(c), 0, h, 0);
  };
  rao([-71.5, 61.2], [-65.6, 61.2], {f: B40, t: tru('#a9a496')});

  {
    const g = grp(Q(-63.6, 61.2), 0);
    for (const x of[-.85, .85]) {
      const p = new T.PlaneGeometry(1.6, 1.7), u = p.attributes.uv;
      for (let i = 0; i < 4; i++)
        u.setXY(i, u.getX(i) * 2.6, u.getY(i) * 2.8);
      add(g, p, luoi, x, 1, 0);
      for (const y of[.15, 1, 1.82])
        box(g, 1.62, .05, .05, '#7f8483', x, y, 0);
      for (const s of[-.8, .8])
        box(g, .05, 1.7, .05, '#7f8483', x + s, .15, 0);
    }
  }

  tru('#a9a496')(grp(Q(-61.6, 61.2), 0));
  rao([-61.2, 60], [-61.2, 20], {b: 5, f: (g, w) => box(g, w, 1.9, .16, bM(w, 1.9, blk), 0, -.2, 0)});
  rao([-60.8, 61.4], [-46, 62.2], {
    b: 2.4,
    f: (g, w) => {
      box(g, w, .8, .16, wall('#aaa595'), 0, -.2, 0);
      for (let i = 0; i < 5; i++)
        box(g, .16, .8, .1, wall('#b5b0a0'), -w / 2 + .3 + i * w / 5, .6, 0);
      box(g, w, .12, .2, wall('#aaa595'), 0, 1.35, 0);
    },
    t: tru('#a9a496', 1.6, .3)
  });

  // nhà mái ngói nâu, cổng trắng
  {
    const g = grp(Q(-89, 43), BAC);
    than(g, 10, 3.4, 14, '#8a5f45');
    const r = new T.Group();
    r.rotation.y = Math.PI / 2;
    g.add(r);
    hip(r, 14, 10, 3.7, 2.5, til2, .9);
    for (const x of[-4.6, -1.6, 1.6, 4.6])
      box(g, .35, 3.4, .35, '#6d4630', x, .1, 8.4);
    box(g, 10.6, .2, 2.4, '#b0a58e', 0, .05, 7.8);
    for (const x of[-3, 0, 3]) {
      box(g, 1.7, 2.5, .1, '#5a3826', x, .2, 7.04);
      box(g, .05, 2.5, .12, '#3b2418', x, .2, 7.07);
    }
    add(g, new T.BoxGeometry(11, .08, 4), roofM('tile', 12, 4), 0, 3.2, 8.4, {r: [.16, 0, 0]});
    for (let i = 0; i < 7; i++) {
      cyl(g, .18, .35, '#9a5a3c', -4.5 + i * 1.5, .2, 9.4, {r1: .24});
      add(g, new T.IcosahedronGeometry(rr(.22, .36), 1), '#4f7a3a', -4.5 + i * 1.5, .8, 9.4);
    }
  }

  rao([-96, 58.6], [-84.6, 59.4], {
    b: 2.2,
    f: (g, w) => {
      box(g, w, .9, .18, bM(w, .9), 0, -.2, 0);
      for (let i = 0; i < 6; i++)
        box(g, .05, .6, .05, '#d9d6cb', -w / 2 + (i + .5) * w / 6, .7, 0);
      box(g, w, .06, .06, '#d9d6cb', 0, 1.3, 0);
    },
    t: tru('#c9c2ae', 1.5, .35)
  });
  {
    const g = grp(Q(-82.6, 59.6), 0);
    for (let i = 0; i < 14; i++)
      box(g, .05, 1.7, .05, '#e6e5df', -1.7 + i * .26, .1, 0);
    for (const y of[.2, 1, 1.7])
      box(g, 3.5, .06, .06, '#e6e5df', 0, y, 0);
  }
  hs(-90, 28, 8, 8, 2.7, BAC, 'red', '#b5ac98');

  // nhà mái tôn xanh bên bắc ngõ + khung giàn
  {
    const g = grp(Q(-78, 80), NAM);
    than(g, 14, 3.5, 12, '#d5dad6');
    gable(g, 14, 12, 3.7, 1.2, 'green', 0, 0, .4, '#cfd5d1');
    for (const x of[-1.4, 4])
      box(g, 3.6, 2.7, .1, '#8d8560', x, .2, 6.03), [...Array(12)].forEach((_, i) => box(g, .04, 2.7, .06, '#5f593f', x - 1.7 + i * .31, .2, 6.08));
    win(g, 1, 1.3, -5.2, 1.2, 6.02, '#6a3b33');
    add(g, new T.BoxGeometry(14, .07, 3), roofM('green', 14, 4), 0, 3.35, 7.3, {r: [.06, 0, 0]});
    for (const x of[-6.8, -2.3, 2.3, 6.8]) {
      cyl(g, .05, 3.2, '#c7cbca', x, 0, 8.7);
      cyl(g, .05, 3.5, '#c7cbca', x, 0, 14);
    }
    for (const x of[-6.8, -2.3, 2.3, 6.8])
      box(g, .06, .06, 5.4, '#c7cbca', x, 3.4, 11.3);
    for (let i = 0; i < 7; i++)
      box(g, 13.7, .05, .05, '#c7cbca', 0, 3.48, 8.8 + i * .87);
    for (let i = 0; i < 20; i++)
      add(g, new T.IcosahedronGeometry(rr(.2, .45), 0), '#5c8145', rr(-6.8, -3.4), rr(3.3, 3.6), rr(9, 14));
    box(g, 4.6, .5, .14, wall('#c4beb0'), -4.6, 0, 14.4);
    for (let i = 0; i < 16; i++)
      box(g, .04, .7, .04, '#e4e4de', -6.8 + i * .29, .5, 14.4);
    box(g, 4.6, .05, .05, '#e4e4de', -4.6, 1.2, 14.4);
  }

  hs(-92, 97, 14, 13, 3.3, NAM, 'green', '#cfd3cc');

  // nhà văn hoá thôn Thống Nhất: nhà sàn cột cam, mái ngói nâu
  {
    const g = grp(Q(-61.5, 86), NAM), cam = '#d98a55';
    box(g, 12, .3, 11, '#b0a896', 0, -.1, 0);
    for (const x of[-4.8, -1.6, 1.6, 4.8])
      for (const z of[-4.4, -1.5, 1.5, 4.4]) {
        cyl(g, .2, 2.5, cam, x, .1, z, {n: 12});
        box(g, .6, .25, .6, '#a8a090', x, .1, z);
      }
    box(g, 10.8, .35, 10.2, '#c67b49', 0, 2.5, 0);
    box(g, 8.8, 2.5, 6.6, wall('#e2cfa4'), 0, 2.85, -1);
    for (const x of[-4.8, -1.6, 1.6, 4.8])
      cyl(g, .15, 2.6, cam, x, 2.8, 4.6);
    for (const x of[-2.9, 0, 2.9]) {
      box(g, 1.3, 1.9, .08, x ? '#7b4a2c' : '#693c22', x, 2.95, 2.34);
      box(g, .05, 1.9, .1, '#4a2a18', x, 2.95, 2.37);
    }
    for (const s of[-1, 1])
      for (const z of[-3, 0])
        box(g, .08, 1.2, 1.3, '#7b4a2c', s * 4.42, 3.5, z);
    for (let i = 0; i < 24; i++)
      if (i < 14 || i > 18)
        box(g, .07, .75, .07, cam, -5.1 + i * .44, 2.85, 4.95);
    box(g, 6.1, .1, .12, cam, -2.2, 3.6, 4.95);
    box(g, 2, .1, .12, cam, 4.3, 3.6, 4.95);
    hip(g, 11.6, 10.6, 5.5, 3.7, nau, 1);
    box(g, 3, .2, .25, '#7a5a49', 0, 9.15, 0);
    for (let i = 0; i < 10; i++)
      box(g, 1.5, .1, .36, cam, 2.1, .25 + i * .26, 8.3 - i * .34);
    for (const x of[1.3, 2.9])
      add(g, new T.BoxGeometry(.12, .12, 4.4), cam, x, 2.35, 6.7, {r: [.65, 0, 0]});
    for (let i = 0; i < 4; i++)
      box(g, 1.5, .06, .5, '#7a5a3e', -3.6 + i * 1.7, .55, -1);
  }

  // cổng nhà văn hoá, tường gạch block, bụi hoa tím
  {
    const g = grp(Q(-33.6, 73.4), .06);
    for (const x of[-4.6, 4.6]) {
      box(g, .75, 3.6, .75, wall('#e3e1da'), x, -.2, 0);
      box(g, .95, .14, .95, wall('#d6d3ca'), x, 2.7, 0);
    }
    sign(g, 10, 1.05, '#e8e6df', [['UBND XÃ THẠCH LÂM', .5, .24, .24, '#a8332b'], ['NHÀ VĂN HÓA THÔN THỐNG NHẤT', .5, .66, .44, '#a8332b']], 0, 3.35, .32);
    box(g, 10, 1.05, .5, wall('#e3e1da'), 0, 3.35, 0);
  }

  rao([-54.5, 69], [-39.2, 69.2], {b: 4, f: (g, w) => box(g, w, 1.1, .2, bM(w, 1.1, blk), 0, -.2, 0)});
  rao([-28, 73], [-20, 72.6], {b: 4, f: (g, w) => box(g, w, 1.3, .2, bM(w, 1.3, blk), 0, -.2, 0)});
  {
    for (const x of[-50, -43])
      cyl(grp(Q(x, 77.5), 0), .05, 2.3, '#9aa', 0, 0, 0);
    box(grp(Q(-46.5, 77.5), 0), 7, .9, .02, luoi, 0, 1.35, 0, {c: false});
  }

  // nhà mái xanh kem + biển xanh ở ngã ba ngõ
  {
    const g = hs(-9, 89, 15, 8, 3.1, dirY(.35, -1), 'green', '#ddd5bd', {cua: [1]});
    const p = grp(Q(7.5, 79.5), dirY(.75, -.6));
    sign(p, 3.4, 2.3, '#2f8a3c', [], 0, 1, 0);
    for (let i = 0; i < 5; i++)
      box(p, i ? 2.6 - i * .3 : 1.6, i ? .09 : .2, .02, i ? '#cfe6b4' : '#e6d84a', 0, 2.85 - i * .37, .08, {c: false});
    for (const x of[-1.4, 1.4])
      cyl(p, .05, 3.2, '#8a8d8f', x, 0, -.1);
  }

  { const g = hs(6, 58, 6, 5, 2.6, dirY(.9, .4), 'red', '#a89c86'); }

  // các nhà phía bắc ngõ, gần trường
  {
    const r = dirY(.86, -.5);
    const g = hs(-137.5, 91, 11, 12, 3.3, dirY(-.8, -.6), 'red', '#a39d90', {tron: 1});
    box(g, 2.6, 2.3, .1, inn, 2.6, .2, 6.04);
    cyl(g, .04, 1.2, '#888', 4, 3.4, 5);
    add(g, new T.SphereGeometry(.6, 12, 6, 0, 6.3, 0, 1.1), M('#cfd1d0', {side: T.DoubleSide}), 4, 4.9, 5, {r: [1.9, 0, 0]});
    hs(-127, 99, 24, 9, 3.4, dirY(.87, -.5), 'grey', '#b7b4a9', {tron: 1});
    hs(-148, 101, 12, 11, 3.2, dirY(-.5, -.87), 'green', '#b9b3a1');
    hs(-172, 117, 20, 10, 3.5, dirY(.95, -.3), 'grey', '#bdb7a8');
    hs(-162, 113, 9, 7, 3, dirY(-.4, -.9), 'red', '#cbbfa0');
    moto(Q(-133.5, 81), 1.2, '#8c2a30');
    moto(Q(-134.6, 82.2), 1, '#333a40');
  }

  Object.assign(canh, {rao});
}
