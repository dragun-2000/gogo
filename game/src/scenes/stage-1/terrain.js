// Cao độ mặt đất
import * as T from 'three';
import {CAU_QC, daoSuoi} from '../common/quang-cong-bridge.js';


export function diaHinh(canh) {
  const {D, dens, dem, Lp, hr, LC, Nr, N, lerp, ss, dL, zl, rN, bil, dem2} = canh;

  const HG = new T.Group();
  HG.position.set(D.PN[0], D.h[D.ih], -D.PN[1]);

  const RV = D.rv.map(r => {
    const p = dens(r.q, 8), w = r.n ? 19 : r.c == 'river' ? 12 : 3.2;
    let z = p.map(q => Math.min(dem(...q), dem(q[0] + 12, q[1]), dem(q[0] - 12, q[1])) - (r.c == 'river' ? 1.5 : 1));
    for (let k = 0; k < 30; k++)
      z = z.map((v, i) => (z[Math.max(0, i - 1)] + v + z[Math.min(z.length - 1, i + 1)]) / 3);
    for (const [a, b] of D.BR) {
      const m = Lp[(a + b) >> 1], lim = hr[(a + b) >> 1] - (b - a > 25 ? 7.5 : 4.6);
      p.forEach((q, i) => {
        const d = Math.hypot(q[0] - m[0], q[1] - m[1]);
        if (d < 220)
          z[i] = Math.min(z[i], lim + Math.max(0, d - 60) * .02);
      });
    }
    return {p, w, v: !r.n && r.c == 'river' && p.some(q => Math.hypot(q[0] - LC[0], q[1] - LC[1]) < 120) ? 7.5 : w, z, n: new Nr(p, 24)};
  });

  const onB = f => D.BR.some(([a, b]) => f > a && f < b);
  const da = D.mark.da;
  const PNx = D.PN[0];
  const PNy = D.PN[1];
  const hz = hr[D.ih];
  const urb = new Float32Array(N);
  for (const b of D.b)
    if (b.fr)
      for (let k = -9; k <= 9; k++)
        if (b.i + k >= 0 && b.i + k < N)
          urb[b.i + k] += .34 * (1 - Math.abs(k) / 10);
  for (let i = 0; i < N; i++)
    urb[i] = Math.min(1, urb[i]);

  // Đoạn dốc từ nhà hàng Sơn Xinh xuống bến xe: ngoài đời nền nhà hai bên san gần ngang mặt đường, còn số đo độ cao từ vệ tinh lại nhô thành gò,
  // làm nhà kê lơ lửng trên bệ cao. Ở đây đất đi theo cao độ mặt đường tới sau lưng dãy nhà rồi mới thoải dần ra đất tự nhiên.
  const datDoc = f => ss(-930, -900, (f - D.ih) * 4) * ss(-365, -395, (f - D.ih) * 4);

  const Hn = (x, y) => {
    let h = dem(x, y);
    for (const r of RV) {
      const q = r.n.q(x, y, r.w + 26);
      if (q)
        h = lerp(r.z[q[0]] - 1.6, Math.max(h, r.z[q[0]] + .8), ss(r.v - 1.5, r.v + 24, q[1]));
    }
    const lX = x - LC[0], lY = y - LC[1];
    let wB = 0;
    if (lX > -230 && lX < 90 && lY > -30 && lY < 230) {
      let dv = 99;
      for (const r of RV) {
        const v = r.n.q(x, y, r.w + 45);
        if (v)
          dv = Math.min(dv, v[1] - r.v);
      }
      const d = dL(lX, lY), so = lY < 65;
      h = lerp(h, zl(lX), (so ? ss(66, 50, d) : ss(52, 32, d)) * ss(4, 20, dv));
      h = lerp(h, 36.1, ss(26, 3, Math.max(0, Math.abs(lX + 100) - 17, Math.abs(lY - 135) - 22)));
      const s = lX * .35 + lY * .937, t = lX * .937 - lY * .35;
      wB = t < 0 ? ss(76, 94, s) * ss(200, 178, s) : 0;
    }
    const q = rN(x, y, 90);
    if (q && !onB(q.f)) {
      const c = Math.exp(-(((q.f - da) / 19) ** 2));
      if (c > .05 && q.d < 46)
        h = Math.max(h, q.h + c * (q.t > 0 ? 13 : 6.5) * ss(8, 15, q.d) * (1 - .35 * ss(24, 46, q.d)) + Math.sin(x * .7 + y * .45) * .7 * c * ss(9, 14, q.d));
      const D0 = h - q.h,
        wD = datDoc(q.f),
        e0 = lerp(9 + 7 * urb[Math.round(q.f)], 44, Math.max(wB, wD)),
        e1 = Math.min(wD > 0 ? 89 : 1e9, e0 + Math.max(6 + 30 * wD, Math.min(62, Math.abs(D0) * (D0 > 0 ? .95 : 1.9))));
      h = lerp(q.h - .12, h, c > .05 && D0 > 3 ? ss(7.5, 12, q.d) : ss(e0, e1, q.d));
    }
    const z = Math.hypot(x - PNx, y - PNy);
    const hc = z < 210 ? lerp(hz - .12, h, ss(105, 205, z)) : h;
    return q && (onB(q.f) ? q.d < 6 : z < 215) ? Math.min(hc, q.h - .12 + Math.max(0, q.d - 9) * .3) : hc;
  };

  // lòng suối dưới cầu Quảng Công
  const H = (x, y) => {
    const h = Hn(x, y);
    if (Math.abs(x - PNx) > 90 || Math.abs(y - PNy) > 90)
      return h;
    const q = rN(x, y, 46);
    return q ? daoSuoi((q.f - D.ih) * 4 + CAU_QC.lech, q.t, h, q.h) : h;
  };
  canh.suoi = true;

  const GS = 10;
  const gx = Math.round((D.nx * D.CS) / GS) + 1;
  const gyn = Math.floor(D.ny * D.CS / GS) + 1;
  const GH = new Float32Array(gx * gyn);
  const GV = new Float32Array(gx * gyn);
  for (let j = 0; j < gyn; j++)
    for (let i = 0; i < gx; i++) {
      const x = D.X0 + i * GS, y = D.Y0 + j * GS, q = rN(x, y, 50), v = H(x, y);
      GH[j * gx + i] = v;
      GV[j * gx + i] = q && !onB(q.f) && !onB(q.f - 3) && !onB(q.f + 3) && q.d < 37 ? v - 4 : v;
    }
  const gb = bil({x: D.X0, y: D.Y0, s: GS, nx: gx, ny: gyn, h: GH});
  const Hp = (x, y) => {
    const X = x - LC[0], Y = y - LC[1];
    return lerp(H(x, y), dem2(x, y) + .4, Math.max(ss(-215, -285, X), ss(195, 240, Y), ss(-55, -105, Y)));
  };
  const gy = (x, y) => {
    if (x < D.X0 + 4 && y > LC[1] - 130 && y < LC[1] + 262)
      return Hp(x, y);
    const q = rN(x, y, 46);
    return q && q.d < 38 ? H(x, y) : Math.max(H(x, y), gb(x, y));
  };
  canh.gy = gy;
  const cl = (x, y) => D.cls[Math.floor((y - D.Y0) / D.CS) * D.nx + Math.floor((x - D.X0) / D.CS)] || 'f';
  Object.assign(canh, {HG, RV, onB, da, PNx, PNy, hz, urb, H, Hn, GS, gx, gyn, GH, GV, gb, Hp, cl});
}
