// Cây, cỏ ven đường
import {hoaTiet} from '../common/textures.js';
import * as T from 'three';
import {cayPho, trongPho} from './street-fronts.js';


export function cayCo(canh) {
  const {lamX, big, D, PNx, PNy, hz, Nr, SN, RV, rnd, rN, LN, urb, da, gy, rr, S0, Pt, N, cl, onB, heroZ, lm, nfix, crown, card, mat, TRG} = canh;

  const wt = hoaTiet.wt(canh);
  canh.wt = wt;
  const wm = hoaTiet.wm(canh);
  const gt = hoaTiet.gt(canh);
  canh.gt = gt;
  const gmM = hoaTiet.gmM(canh);
  const tuft = hoaTiet.tuft(canh);
  const TC = new Map();
  const tr = (ty, f, x, y, z, h, r) => {
    if (lamX(x, y)) {
      h = 1e-4;
      r = 1e-4;
    }
    const k = ty + Math.floor(f / 60);
    TC.has(k) || TC.set(k, {ty, a: []});
    TC.get(k).a.push([x, y, z, h, r]);
  };
  for (const [p, h, r] of big)
    tr('A', D.ih, PNx + p.x, PNy - p.z, hz, h, r);
  cayPho(canh, tr);
  const BN = new Nr(D.b.map(b => [b.x, b.y]), 20);
  const BR = [[-26, -13, -9, 14], [-28, -30, -12, -10], [-27, 12, -5, 46], [4, -32, 32, 1], [4, 1, 56, 32], [-54, -47, -17, -21]];
  const bad = (x, y, p) => {
    const q = BN.q(x, y, 16);
    if (q) {
      const b = D.b[q[0]];
      if (q[1] < Math.max(b.w, b.d) / 2 + p)
        return 1;
    }
    if (SN.q(x, y, p + 2.6))
      return 1;
    for (const r of RV)
      if (r.n.q(x, y, r.w + 3))
        return 1;
    const X = x - PNx, Y = y - PNy;
    return BR.some(r => X > r[0] && X < r[2] && Y > r[1] && Y < r[3]);
  };

  for (let j = 2; j < D.ny - 2; j++)
    for (let i = 0; i < D.nx; i++) {
      const k = D.cls[j * D.nx + i], x = D.X0 + (i + rnd()) * D.CS, y = D.Y0 + (j + rnd()) * D.CS;
      if (k == 'p' || k == 's' && rnd() < .985)
        continue;
      const q = rN(x, y, 300), d = q ? q.d : 400, f = q ? q.f : LN.q(x, y, 900)?.[0] ?? 0;
      if (k == 'f' || k == 'b') {
        const p = d < 45 ? .42 : d < 190 ? .27 : .17;
        if (rnd() > p * (k == 'b' ? .4 : 1) || d < 8.5 + 2 * urb[f | 0] || bad(x, y, 1.6))
          continue;
        if (Math.abs(f - da) < 42 && d < 17)
          continue;
        const z = gy(x, y), h = rr(5.5, 11) * (d < 14 ? .85 : 1);
        tr(d < 45 ? 'A' : d < 190 ? 'B' : 'C', f, x, y, z - .3, h, h * rr(.3, .42));
      } else if (rnd() < .006 && d > 9 && !bad(x, y, 2))
        tr(d < 60 ? 'A' : 'B', f, x, y, gy(x, y) - .2, rr(4, 8), rr(1.6, 2.8));
    }

  // hàng cây lớn sát đường, theo thực tế ở đầu tuyến và các đoạn làng
  for (const [f, t, h] of[[S0 + 3, -12, 10], [S0 + 5.5, -11.5, 11], [S0 + 8, -12.5, 10.5], [S0 + 11, -13, 10], [S0 - 2, 16, 8]])
    tr('A', f, ...(p => [p[0], p[1], gy(p[0], p[1])])(Pt(f, t)), h, h * .42);

  for (let i = 20; i < N - 20; i += 1) {
    const s = rnd() < .5 ? -1 : 1, t = s * rr(6.6 + 3.5 * urb[i], 8.5 + 4 * urb[i]);
    if (rnd() > (urb[i] > .3 || 'fb'.includes(cl(...Pt(i, t))) ? .11 : .018) || Math.abs(i - D.ih) < 26 || trongPho(D, i) || onB(i) || Math.abs(i - da) < 34)
      continue;
    const p = Pt(i, t);
    if (bad(p[0], p[1], 1.2))
      continue;
    tr('A', i, p[0], p[1], gy(p[0], p[1]), rr(5, 9), rr(1.7, 3));
  }

  for (let i = 2; i < N - 2; i++)
    for (let k = 0; k < 16; k++) {
      const s = k & 1 ? -1 : 1, w = 5.2 + 6 * urb[i], t = s * (w + rr(.3, 1) ** 2 * (k < 8 ? 5 : 20)), p = Pt(i + rnd(), t);
      if (onB(i) || heroZ(p[0], p[1]) < 62 || urb[i] > .6 && rnd() < .75)
        continue;
      const c = cl(p[0], p[1]);
      if (c == 'p' && k > 7 || bad(p[0], p[1], .6))
        continue;
      const cane = c == 'c' && Math.abs(t) > w + 4;
      tr('G', i, p[0], p[1], gy(p[0], p[1]) - .05, cane ? rr(1, 2.1) : rr(.35, 1.1), rr(.6, 1.5));
    }

  for (let j = 2; j < D.ny - 2; j++)
    for (let i = 0; i < D.nx; i++) {
      const k = D.cls[j * D.nx + i];
      if (k != 'c' && k != 'g')
        continue;
      for (let n = 0; n < (k == 'c' ? 3 : 1); n++) {
        const x = D.X0 + (i + rnd()) * D.CS, y = D.Y0 + (j + rnd()) * D.CS, q = rN(x, y, 75);
        if (!q || q.d < 8 + 4 * urb[q.f | 0] || heroZ(x, y) < 70 || onB(q.f) || bad(x, y, 1))
          continue;
        tr('G', q.f, x, y, gy(x, y) - .1, k == 'c' ? rr(1.7, 2.5) : rr(.35, .7), rr(1.3, 2.1));
      }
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
  for (const {ty, a}of TC.values()) {
    cnt[ty] = (cnt[ty] || 0) + a.length;
    for (const [x, y, z, h, r] of a)
      if (h > .01)
        TRG(ty, x, y, z, h, r);
  }
  Object.assign(canh, {gmM, tuft, TC, BN, cnt});
}
