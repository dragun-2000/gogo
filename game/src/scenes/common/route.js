// Hình học tuyến đường: điểm giữa đường, hướng, cao độ, tìm điểm gần nhất
import * as T from 'three';


export function tuyenDuong(canh) {
  const {D} = canh;

  const N = D.L.length;
  const Lp = D.L;
  const hr = D.h;
  const W3 = (x, y, z) => new T.Vector3(x, z, -y);

  class Nr {
    constructor(p, c = 20) {
      this.p = p;
      this.c = c;
      this.b = new Map();
      p.forEach((q, i) => {
        const k = Math.floor(q[0] / c) * 8192 + Math.floor(q[1] / c);
        this.b.has(k) || this.b.set(k, []);
        this.b.get(k).push(i);
      });
    }
    q(x, y, r) {
      let b = -1, m = r * r;
      const c = this.c,
        a0 = Math.floor((x - r) / c),
        a1 = Math.floor((x + r) / c),
        k0 = Math.floor((y - r) / c),
        k1 = Math.floor((y + r) / c);
      for (let a = a0; a <= a1; a++)
        for (let k = k0; k <= k1; k++)
          for (const i of this.b.get(a * 8192 + k) || []) {
            const dx = x - this.p[i][0], dy = y - this.p[i][1], d = dx * dx + dy * dy;
            if (d < m) {
              m = d;
              b = i;
            }
          }
      return b < 0 ? null : [b, Math.sqrt(m)];
    }
  }

  const LN = new Nr(Lp, 24);
  const tan = i => {
    const a = Lp[Math.max(0, i - 1)], b = Lp[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const TG = Lp.map((_, i) => tan(i));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const rN = (x, y, r) => {
    const q = LN.q(x, y, r);
    if (!q)
      return null;
    const [i] = q,
      t = TG[i],
      dx = x - Lp[i][0],
      dy = y - Lp[i][1],
      al = dx * t[0] + dy * t[1],
      f = Math.max(0, Math.min(N - 1.001, i + al / 4)),
      k = f | 0;
    return {f, d: Math.abs(dx * t[1] - dy * t[0]), t: dx * t[1] - dy * t[0], h: lerp(hr[k], hr[k + 1], f - k)};
  };
  const Pt = (f, t = 0, z = 0) => {
    f = Math.max(0, Math.min(N - 1.001, f));
    const k = f | 0, u = f - k, g = [lerp(TG[k][0], TG[k + 1][0], u), lerp(TG[k][1], TG[k + 1][1], u)];
    return [lerp(Lp[k][0], Lp[k + 1][0], u) + g[1] * t, lerp(Lp[k][1], Lp[k + 1][1], u) - g[0] * t, lerp(hr[k], hr[k + 1], u) + z];
  };
  const hd = f => {
    const t = TG[Math.max(0, Math.min(N - 1, Math.round(f)))];
    return Math.atan2(t[1], t[0]);
  };
  const bil = (g, k = 1) => (x, y) => {
    const i = Math.max(0, Math.min(g.nx - 1.001, (x - g.x) / g.s)),
      j = Math.max(0, Math.min(g.ny - 1.001, (y - g.y) / g.s)),
      a = i | 0,
      b = j | 0,
      s = i - a,
      t = j - b,
      q = (p, r) => g.h[r * g.nx + p] * k;
    return (q(a, b) * (1 - s) + q(a + 1, b) * s) * (1 - t) + (q(a, b + 1) * (1 - s) + q(a + 1, b + 1) * s) * t;
  };
  const dem = bil(D.g1, .1);
  const dem2 = bil(D.g2);
  const dens = (q, k = 3) => {
    const o = [];
    for (let i = 1; i < q.length; i++) {
      const [a, b] = q[i - 1], [c, d] = q[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / k));
      for (let j = 0; j < n; j++)
        o.push([a + (c - a) * j / n, b + (d - b) * j / n]);
    }
    o.push(q[q.length - 1]);
    return o;
  };
  Object.assign(canh, {N, Lp, hr, W3, Nr, LN, TG, lerp, ss, rN, Pt, hd, bil, dem, dem2, dens});
}
