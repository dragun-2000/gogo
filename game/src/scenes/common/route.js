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
      this.uv = new Map();
      this.X = Float64Array.from(p, q => q[0]);
      this.Y = Float64Array.from(p, q => q[1]);
      const b = new Map();
      p.forEach((q, i) => {
        const k = Math.floor(q[0] / c) * 8192 + Math.floor(q[1] / c);
        b.has(k) || b.set(k, []);
        b.get(k).push(i);
      });
      // các ô có điểm, xếp đúng thứ tự quét
      this.o = [...b].map(([k, L]) => {
        const q = p[L[0]];
        return {a: Math.floor(q[0] / c), k: Math.floor(q[1] / c), L};
      }).sort((u, v) => u.a - v.a || u.k - v.k);
      // bảng tra ô theo hàng, cột: dựng cảnh hỏi hàng triệu lần nên phải nhanh
      this.a0 = this.k0 = 1e9;
      let a1 = -1e9, k1 = -1e9;
      for (const {a, k} of this.o) {
        this.a0 = Math.min(this.a0, a);
        this.k0 = Math.min(this.k0, k);
        a1 = Math.max(a1, a);
        k1 = Math.max(k1, k);
      }
      this.na = a1 - this.a0 + 1;
      this.nk = k1 - this.k0 + 1;
      this.bang = Array(Math.max(0, this.na * this.nk)).fill(null);
      for (const {a, k, L} of this.o)
        this.bang[(a - this.a0) * this.nk + k - this.k0] = L;
    }
    ungVien(a, k) {
      const {X, Y, c, uv} = this, khoa = a * 1048576 + k;
      let L = uv.get(khoa);
      if (L)
        return L;
      // điểm nào mà cả ô đều gần nó hơn chỗ gần nhất của điểm khác thì điểm khác đó khỏi xét
      const x0 = a * c, y0 = k * c, x1 = x0 + c, y1 = y0 + c;
      let xa = Infinity;
      for (let i = 0; i < X.length; i++) {
        const dx = Math.max(X[i] - x0, x1 - X[i]), dy = Math.max(Y[i] - y0, y1 - Y[i]), d = dx * dx + dy * dy;
        if (d < xa)
          xa = d;
      }
      xa += 1e-3;
      L = [];
      for (const o of this.o)
        for (const i of o.L) {
          const dx = Math.max(x0 - X[i], 0, X[i] - x1), dy = Math.max(y0 - Y[i], 0, Y[i] - y1);
          if (dx * dx + dy * dy <= xa)
            L.push(i);
        }
      uv.set(khoa, L);
      return L;
    }
    q(x, y, r) {
      let b = -1, m = r * r;
      const c = this.c, X = this.X, Y = this.Y,
        a0 = Math.floor((x - r) / c),
        a1 = Math.floor((x + r) / c),
        k0 = Math.floor((y - r) / c),
        k1 = Math.floor((y + r) / c);
      // tìm xa: mỗi ô nhớ sẵn vài điểm có thể là gần nhất với chỗ nào đó trong ô
      if ((a1 - a0 + 1) * (k1 - k0 + 1) > 16) {
        const L = this.ungVien(Math.floor(x / c), Math.floor(y / c));
        for (let n = 0; n < L.length; n++) {
          const i = L[n], dx = x - X[i], dy = y - Y[i], d = dx * dx + dy * dy;
          if (d < m) {
            m = d;
            b = i;
          }
        }
        return b < 0 ? null : [b, Math.sqrt(m)];
      }
      const {bang, nk} = this;
      // điểm gần nhất trong ô giữa cho biết ngay ô nào chắc chắn xa hơn để khỏi xét
      let gan = m;
      {
        const a = Math.floor(x / c) - this.a0, k = Math.floor(y / c) - this.k0, L = a >= 0 && k >= 0 && a < this.na && k < nk && bang[a * nk + k];
        for (let n = 0; L && n < L.length; n++) {
          const dx = x - X[L[n]], dy = y - Y[L[n]], d = dx * dx + dy * dy;
          if (d < gan)
            gan = d;
        }
      }
      for (let a = Math.max(0, a0 - this.a0), a2 = Math.min(this.na - 1, a1 - this.a0); a <= a2; a++)
        for (let k = Math.max(0, k0 - this.k0), k2 = Math.min(nk - 1, k1 - this.k0); k <= k2; k++) {
          const L = bang[a * nk + k];
          if (!L)
            continue;
          const ox = (a + this.a0) * c, oy = (k + this.k0) * c, ex = Math.max(ox - x, 0, x - ox - c), ey = Math.max(oy - y, 0, y - oy - c);
          if (ex * ex + ey * ey > Math.min(m, gan) + 1e-6)
            continue;
          for (let n = 0; n < L.length; n++) {
            const i = L[n], dx = x - X[i], dy = y - Y[i], d = dx * dx + dy * dy;
            if (d < m) {
              m = d;
              b = i;
            }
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
