// Cây, cỏ, tre ven đường
import {hoaTiet} from '../common/textures.js';
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';


export function cayCo(canh) {
  const {ghep, LC, sdt, wd, RN, D, BN, SN, rnd, gr, RB, rN, tn, urb, rr, gy, N, Lp, dem2, cl, Pt, nfix, crown, card, mat, M, TRG} = canh;

  // ===== cây =====
  const leaf = hoaTiet.leaf(canh);
  canh.leaf = leaf;
  const lm = hoaTiet.lm(canh);
  canh.lm = lm;
  const wt = hoaTiet.wt(canh);
  canh.wt = wt;
  const wm = hoaTiet.wm(canh);
  const gt = hoaTiet.gt(canh);
  canh.gt = gt;
  const gmM = hoaTiet.gmM(canh);
  const tuft = hoaTiet.tuft(canh);
  const TC = new Map();
  const tr = (ty, f, x, y, z, h, r) => {
    const k = ty + Math.floor(f / 50);
    TC.has(k) || TC.set(k, {ty, a: []});
    TC.get(k).a.push([x, y, z, h, r]);
  };
  const fallX = (x, y, p) => {
    const X = x - LC[0], Y = y - LC[1];
    if (X < -80 || X > 125 || Y < -100 || Y > 155)
      return false;
    const q = sdt(X, Y, 26);
    if (q && Math.abs(q[1]) < wd(q[0]) + 1.6 + p)
      return true;
    return X > -32 && X < 4 && Y > -60 && Y < 26 || X > 4 && X < 26 && Y > -22 && Y < 11 || X > -34 && X < -8 && Y > -84 && Y < -50;
  };
  const riv = (x, y, p) => {
    const r = RN.q(x, y, 30);
    return r && r[1] < D.rv.w[r[0]] + p;
  };
  const bad = (x, y, p) => {
    const q = BN.q(x, y, 16);
    if (q) {
      const b = D.b[q[0]];
      if (q[1] < Math.max(b.w, b.d) / 2 + p)
        return true;
    }
    return !!SN.q(x, y, p + 1.8) || riv(x, y, 3) || fallX(x, y, p);
  };

  for (let j = 2; j < D.ny - 2; j++)
    for (let i = 0; i < D.nx; i++) {
      const k = D.cls[j * D.nx + i];
      if (k == '.')
        continue;
      const x = D.X0 + (i + rnd()) * D.CS, y = D.Y0 + (j + rnd()) * D.CS, [d0, f] = gr(x, y);
      if (f < 0 || d0 > RB - 4 || k == 'p' || k == 's' && rnd() < .985)
        continue;
      const d = d0 < 40 ? rN(x, y, 60)?.d ?? d0 : d0, ma = tn(x, y);
      if (k == 'f') {
        if (rnd() > (d < 45 ? .5 : d < 150 ? .42 : .32) * (ma ? 1.5 : 1) || d < (ma ? 4.4 : 5.2) + 2 * urb[f] || bad(x, y, 1.4))
          continue;
        const h = rr(5.5, 11.5) * (d < 12 ? .8 : 1);
        tr(d < 45 || ma ? 'A' : d < 170 ? 'B' : 'C', f, x, y, gy(x, y) - .3, h, h * rr(.32, .44));
      } else if (rnd() < .008 && d > 7 && !bad(x, y, 2))
        tr(d < 60 ? 'A' : 'B', f, x, y, gy(x, y) - .2, rr(4, 8), rr(1.6, 2.8));
    }

  for (let i = 0; i < 15000 && !ghep; i++) {
    const n = rnd() * N | 0,
      a = rnd() * 6.28,
      r = RB + Math.sqrt(rnd()) * 650,
      x = Lp[n][0] + Math.cos(a) * r,
      y = Lp[n][1] + Math.sin(a) * r;
    if (gr(x, y)[0] < RB + 6)
      continue;
    const z = dem2(x, y);
    if (z < 45)
      continue;
    const h = rr(7, 12);
    tr('C', n, x, y, z - 1, h, h * rr(.5, .75));
  }
  // núi quanh Thác Mây: rừng khép tán như ảnh vệ tinh 9/2025
  {
    const b = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    for (let i = 1; i < 7500; i++) {
      const a = b(i) * 6.283, r = 180 + b(i + 9000) ** .8 * 900, x = LC[0] + Math.cos(a) * r, y = LC[1] + Math.sin(a) * r, [d] = gr(x, y);
      if (d < RB - 4 && (d < 120 || cl(x, y) != 'f' || b(i + 5000) < .4))
        continue;
      const z = d < RB + 6 ? gy(x, y) : dem2(x, y);
      if (d > RB + 6 && z < 45)
        continue;
      const h = 8 + b(i + 300) * 6;
      tr('C', D.Z, x, y, z - 1, h, h * (.55 + b(i + 77) * .25));
    }
  }
  // khu ghép vào xã: tán cây phủ kín quanh thác và trên sườn như ảnh vệ tinh 9/2025
  if (ghep)
    for (let y = ghep.r.y0 + 3; y < ghep.r.y1 - 3; y += 6.5)
      for (let x = ghep.r.x0 + 3; x < ghep.r.x1 - 3; x += 6.5) {
        const X = x + rr(-3, 3), Y = y + rr(-3, 3), a = X - LC[0], b = Y - LC[1], k = cl(X, Y);
        // ruộng bậc thang phía đông bắc và phía tây nam để trống
        const ruong = Math.hypot((a - 150) / 70, (b - 150) / 60) < 1 || Math.hypot((a + 130) / 95, (b + 175) / 45) < 1 || Math.hypot((a - 90) / 40, (b + 170) / 60) < 1;
        if (rnd() < (ruong ? .96 : k == 'p' || k == 's' ? .7 : k == 'f' ? .12 : .4) || (rN(X, Y, 30)?.d ?? 99) < 6 || bad(X, Y, 1.6))
          continue;
        const h = rr(6, 11.5);
        tr('A', D.Z, X, Y, gy(X, Y) - .3, h, h * rr(.36, .5));
      }
  for (let i = 6; i < N - 6; i++) {
    const s = rnd() < .5 ? -1 : 1, t = s * rr(4.6 + 2 * urb[i], 7.5 + 3 * urb[i]);
    if (rnd() > ('f' == cl(...Pt(i, t)) ? .16 : .05))
      continue;
    const p = Pt(i, t);
    if (bad(p[0], p[1], 1))
      continue;
    tr('A', i, p[0], p[1], gy(p[0], p[1]), rr(4.5, 8.5), rr(1.6, 2.8));
  }

  for (let i = 3; i < N - 3; i++)
    for (const s of[-1, 1])
      for (let k = 0; k < 3; k++) {
        const t = s * (4.4 + 1.2 * urb[i] + 26 * rnd() ** 1.5), p = Pt(i + rnd(), t), c = cl(p[0], p[1]);
        if (c == 'p' || rnd() < (c == 'g' || c == 'm' ? .45 : .15) + .4 * urb[i] || bad(p[0], p[1], .6) || (rN(p[0], p[1], 20)?.d ?? 99) < 4)
          continue;
        const r = rr(.6, 1.7);
        tr('S', i, p[0], p[1], gy(p[0], p[1]) - .1, r * 1.5, r);
      }

  // tre ven sông
  for (let i = 3; i < D.rv.p.length - 3; i++)
    for (const s of[-1, 1]) {
      const q = D.rv.p[i],
        a = D.rv.p[i - 2],
        b = D.rv.p[i + 2],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        o = s * (D.rv.w[i] + rr(3.5, 8)),
        x = q[0] + (b[1] - a[1]) / l * o,
        y = q[1] - (b[0] - a[0]) / l * o,
        [d, f] = gr(x, y);
      if (f < 0 || d > 150 || rnd() < .35 || (rN(x, y, 20)?.d ?? 99) < 5 || BN.q(x, y, 7) || fallX(x, y, 1))
        continue;
      tr('T', f, x, y, gy(x, y) - .3, rr(6.5, 10.5), rr(2.6, 3.8));
    }

  for (let i = 2; i < N - 2; i++)
    for (let k = 0; k < 15; k++) {
      const s = k & 1 ? -1 : 1, w = 2.5 + 1.4 * urb[i], t = s * (w + rr(.25, 1) ** 2 * (k < 8 ? 3.6 : 18)), p = Pt(i + rnd(), t);
      if (urb[i] > .6 && rnd() < .6 || bad(p[0], p[1], .4))
        continue;
      if (cl(p[0], p[1]) == 'p' && k > 7)
        continue;
      tr('G', i, p[0], p[1], gy(p[0], p[1]) - .05, rr(.3, .95), rr(.6, 1.4));
    }

  for (let j = 2; j < D.ny - 2; j++)
    for (let i = 0; i < D.nx; i++) {
      const k = D.cls[j * D.nx + i];
      if (k != 'c' && k != 'g' && k != 'm')
        continue;
      const x = D.X0 + (i + rnd()) * D.CS, y = D.Y0 + (j + rnd()) * D.CS, [d, f] = gr(x, y);
      if (f < 0 || d > 85 || k == 'm' && rnd() < .5 || (d < 22 ? rN(x, y, 30)?.d ?? d : d) < 6 || bad(x, y, 1))
        continue;
      tr('G', f, x, y, gy(x, y) - .1, k == 'c' ? rr(1.1, 2) : rr(.35, .7), rr(1.3, 2.1));
    }

  [lm, wm, gmM].forEach(nfix);
  const GA = crown(74, .86);
  const GB = crown(15, 1.5);
  const GC = card(2);
  const trk = new T.CylinderGeometry(.6, 1, 1, 6);
  const bk = mat('#6b5a45');
  const o3 = new T.Object3D();
  canh.o3 = o3;
  const kc = new T.Color();
  canh.kc = kc;
  const cnt = {};
  const treG = n => {
    const a = [];
    for (let i = 0; i < n; i++) {
      const g = new T.CylinderGeometry(.006, .013, 1.25, 5);
      g.translate(0, .6, 0);
      g.rotateZ(rr(.02, .34));
      g.rotateY(rnd() * 6.3);
      g.translate(rr(-.09, .09), 0, rr(-.09, .09));
      a.push(g);
    }
    return mergeGeometries(a);
  };
  const GT = treG(16);
  const tmM = M('#7b8350');
  const GS1 = crown(26, 1.05);
  const trC = (() => {
    const g = crown(110, .62);
    g.scale(1, 1.05, 1);
    return g;
  })();
  for (const {ty, a}of TC.values()) {
    cnt[ty] = (cnt[ty] || 0) + a.length;
    for (const [x, y, z, h, r] of a)
      if (h > .01 && (!ghep || ghep.trong(x, y)))
        TRG(ty, x, y, z, h, r);
  }
  Object.assign(canh, {gmM, tuft, TC, cnt});
}
