// Nhà sàn, cọc tiêu, cột điện, rào tre
import {hoaTiet} from '../common/textures.js';
import * as T from 'three';


export function venDuong(canh) {
  const {ghep, M, tx, rr, noise, rep, tile, box, cyl, hip, D, gy, hr, grp, W3, rnd, wall, add, roofM, gable, trang, shM, win, moto, flag, V, Pt, SN, Nr, dem, N, urb, hd, VG, TG, lerp, scene, flat} = canh;

  const flagT = hoaTiet.flagT(canh);
  canh.flagT = flagT;
  // ===== ven đường chặng 2 =====
  canh.sc = null;
  const CH = new Map();
  const chunk = f => {
    const k = Math.floor(f / 50);
    CH.has(k) || CH.set(k, new T.Group());
    canh.sc = CH.get(k);
  };
  const pmM = M('#5f8443', {side: T.DoubleSide});
  const go = tx(
    256, 256,
    (c, w, h) => {
      c.fillStyle = '#6b4530';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = `hsl(${rr(16, 24)},${rr(34, 46)}%,${rr(24, 34)}%)`;
        c.fillRect(i * 32, 0, 30, h);
      }
      noise(c, w, h, 2600, .25, ['#2c1a10', '#a27a58'], 3);
    },
    [1, 1]
  );
  const goM = (w, h) => M('#fff', {map: rep(go, Math.max(1, Math.round(w / 2)), 1)});
  const til2 = M('#fff', {side: T.DoubleSide, map: rep(tile, 1, 1)});
  const wc = ['#d8d0bd', '#c9d2cf', '#dcd6c8', '#cdbf9f', '#c6c9c4', '#d9c48e', '#b9cbbf'];

  // nhà sàn gỗ mái ngói (dạng thường gặp dọc đường, theo ảnh 5/2022)
  const nsan = (g, w, d) => {
    const h = 2.2, n = Math.max(2, Math.round(w / 3.2));
    box(g, w + 1, 3, d + 1, '#9a9385', 0, -2.95, 0);
    for (let i = 0; i <= n; i++)
      for (const z of[-d / 2 + .3, 0, d / 2 - .3])
        cyl(g, .15, h, '#6b4a33', -w / 2 + .3 + i * (w - .6) / n, 0, z);
    box(g, w - .6, h - .1, .15, '#b7ab95', 0, 0, -d / 2 + .6);
    box(g, w + .5, .22, d + .5, '#6d4a32', 0, h, 0);
    box(g, w, 2.3, d - 1.6, goM(w, 2.3), 0, h + .2, -.8);
    for (let i = 0; i < n; i++)
      box(g, 1.1, 1.5, .08, i % 2 ? '#3a2417' : '#24303a', -w / 2 + (i + .5) * w / n, h + .75, d / 2 - 1.56);
    for (let i = 0; i <= w / .5; i++)
      box(g, .05, .7, .05, '#7d5538', -w / 2 + i * .5, h + .2, d / 2 + .1);
    box(g, w, .09, .1, '#7d5538', 0, h + .88, d / 2 + .1);
    hip(g, w, d, h + 2.6, Math.min(3.2, d * .34), til2, .9);
    for (let i = 0; i < 7; i++)
      box(g, 1.3, .09, .32, '#7a5238', w / 2 - 1.2, .2 + i * .31, d / 2 + 2.3 - i * .31);
  };

  for (const b of D.b) {
    chunk(b.i);
    const z0 = b.fr ? Math.max(gy(b.x, b.y), hr[b.i] - .15) : gy(b.x, b.y),
      g = grp(W3(b.x, b.y, z0), b.fr ? b.a + (b.sd > 0 ? Math.PI : 0) : b.a),
      {w, d, k} = b,
      c = wc[rnd() * 7 | 0],
      small = w * d < 32;
    if (!small && (k == 'red' ? rnd() < .62 : k == 'grey' && rnd() < .22) && d > 5) {
      nsan(g, w, Math.min(d, 9));
      continue;
    }
    const h = small ? 2.5 : rr(3.1, 3.6);
    box(g, w + .4, 3, d + .4, '#8d877b', 0, -2.95, 0);
    box(g, w, h, d, small && rnd() < .5 ? goM(w, h) : wall(c), 0, 0, 0);
    if (small)
      add(g, new T.BoxGeometry(w + .7, .1, d + .7), roofM(k, w, d), 0, h + .2, 0, {r: [.09, 0, 0]});
    else
      gable(g, w, d, h, Math.min(2.4, d * .2), k == 'red' && d < 13 ? 'tile' : k, 0, 0, .6, c);
    if (b.r < 220 && !small)
      trang(g, w, h, d, {f: b.fr});
    if (b.r > 110)
      continue;
    for (const f of b.fr ? [1] : [1, -1]) {
      const e = new T.Group();
      e.rotation.y = f < 0 ? Math.PI : 0;
      g.add(e);
      const n = Math.max(1, Math.round(w / 3.4));
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (i + .5) * w / n;
        if (i == n >> 1)
          box(e, 1.5, 2.2, .1, f > 0 && rnd() < .4 ? shM : '#6a4a33', x, 0, d / 2 + .02);
        else
          win(e, 1.1, 1.1, x, 1.1, d / 2 + .02, '#8a8578');
      }
      if (b.fr && w > 5) {
        const a = Math.max(.9, Math.min(2.8, b.r - d / 2 - 3.4));
        add(e, new T.BoxGeometry(w, .08, a), roofM(['red', 'grey', 'green'][rnd() * 3 | 0], w, 4), 0, 2.7, d / 2 + a / 2, {r: [.09, 0, 0]});
        for (const x of[-w / 2 + .2, w / 2 - .2])
          cyl(e, .045, 2.6, '#8a8d8f', x, 0, d / 2 + a - .15);
        if (rnd() < .4 && Math.abs(b.r - d / 2 - 4) < 3 && Math.abs(gy(b.x, b.y) - hr[b.i]) < .8) {
          g.updateMatrixWorld(true);
          moto(e.localToWorld(new T.Vector3(rr(-w / 3, w / 3), .05, d / 2 + a * .5)), rnd() * 6, ['#a22d2d', '#2b3f66', '#333a40'][rnd() * 3 | 0]);
        }
      }
    }
    if (b.fr && rnd() < .3)
      flag(V(b.i + rr(-1, 1), b.sd * 3.6), 3.2);
  }

  // cọc tiêu, taluy, cột điện, rào tre
  const free = (f, t, m = 4) => {
    const p = Pt(f, t);
    const q = BN.q(p[0], p[1], 16);
    return !(q && q[1] < Math.max(D.b[q[0]].w, D.b[q[0]].d) / 2 + m) && !SN.q(p[0], p[1], 5);
  };
  const BN = new Nr(D.b.map(b => [b.x, b.y]), 20);
  const nearFall = f => f > D.Z - 24;
  const side = i => {
    const [a, b] = [Pt(i, 14), Pt(i, -14)];
    return dem(a[0], a[1]) < dem(b[0], b[1]) ? 1 : -1;
  };

  // phía thấp hơn
  for (let i = 8; i < N - 4; i += 2.5) {
    const f = Math.round(i), s = side(f), p = Pt(f, s * 20);
    if (urb[f] > .35 || nearFall(f) || hr[f] - gy(p[0], p[1]) < 1.2 || !free(f, s * 2.7, 1))
      continue;
    chunk(f);
    const g = grp(V(i, s * 2.65), hd(f));
    box(g, .16, .78, .16, '#d2cec2', 0, -.1, 0);
    box(g, .17, .13, .17, '#a8483c', 0, .62, 0);
  }

  const PL = [];
  canh.po = 1;

  for (let i = 4; i < N - 4; i += 10) {
    const s = -side(i);
    if (PL.length % 12 == 0)
      canh.po = s;
    let t = canh.po * (4.4 + 1.6 * urb[i]);
    if (!free(i, t, .8))
      t = canh.po * 3.2;
    if (nearFall(i) || !free(i, t, .1)) {
      PL.push(null);
      continue;
    }
    chunk(i);
    const v = VG(i, t), g = grp(v, hd(i) + Math.PI / 2);
    box(g, .24, 8, .2, '#aeaca3', 0, -.3, 0);
    box(g, 1.3, .08, .08, '#777', 0, 7.3, 0);
    PL.push(v);
  }

  for (let c = 0; c < PL.length; c += 6) {
    const v = [];
    for (let i = c; i < Math.min(PL.length - 1, c + 6); i++) {
      const a = PL[i], b = PL[i + 1];
      if (!a || !b)
        continue;
      const n = TG[4 + i * 10];
      for (const [dx, h, s] of[[-.55, 7.45, .8], [.55, 7.45, .85], [0, 6.7, 1.1]]) {
        let o;
        for (let k = 0; k <= 7; k++) {
          const f = k / 7,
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

  const rt = (f0, f1, t) => {
    for (let f = f0; f < f1; f += .6) {
      if (!free(f, t, .5))
        continue;
      chunk(f);
      const a = VG(f, t),
        b = VG(f + .6, t),
        g = grp(a, Math.atan2(-(b.z - a.z), b.x - a.x)),
        L = Math.hypot(b.x - a.x, b.z - a.z),
        s = Math.atan2(b.y - a.y, L);
      cyl(g, .045, 1.25, '#9a8458', 0, -.1, 0);
      for (const y of[.45, .95])
        add(g, new T.CylinderGeometry(.035, .035, L + .3, 6), '#b39a66', L / 2, y + (b.y - a.y) / 2, 0, {r: [0, 0, Math.PI / 2 + s]});
    }
  };

  const kn = (lo) => lo;
  for (const [m, l, t] of[[2820, 60, 3.6], [3900, 46, 3.5], [5320, 40, 3.4], [6700, 50, -3.5], [7700, 44, 3.5], [8500, 40, 3.5]]) {
    const f = D.S + m / 4;
    if (f >= 0)
      rt(f, f + l / 4, t);
  }
  const triM = hoaTiet.triM(canh);
  const bend = [];
  {
    const wr = a => Math.atan2(Math.sin(a), Math.cos(a));
    let i = Math.max(0, D.S);
    while (i < D.Z - 14) {
      const a = wr(hd(i + 14) - hd(i));
      if (Math.abs(a) > .42) {
        let j = i + 14;
        while (j < D.Z && Math.abs(wr(hd(j + 6) - hd(j))) > .1)
          j += 4;
        bend.push([i + 3, wr(hd(j) - hd(i))]);
        i = j + 3;
      } else
        i += 2;
    }
  }
  bend.forEach(([f], k) => {
    if (k % 3)
      return;
    const i = Math.max(4, f - 10);
    if (!free(i, 3.4, 1) || nearFall(i))
      return;
    chunk(i);
    const g = grp(V(i, 3.3, -.1), hd(i) - Math.PI / 2);
    cyl(g, .04, 2.5, '#c9cccd', 0, 0, 0);
    add(g, new T.PlaneGeometry(.85, .85), triM, 0, 2.3, .05);
  });
  for (const g of CH.values())
    flat(g, scene);
  Object.assign(canh, {CH, goM, til2, BN, PL});
}
