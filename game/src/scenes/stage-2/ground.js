// Mặt đất, mặt đường, sông, núi xa
import {hoaTiet} from '../common/textures.js';
import * as T from 'three';


export function matDat(canh) {
  const {tx, D, rr, gm, gyn, gx, GS, GV, cu, GD, RB, geo, LC, H, sdt, wd, zp, gb, rN, bil, Pt, M, DP, dirt, N, tn, urb, dens, gr, gy, asph, Nr, rnd} = canh;

  const PAL = {
    c: [88, 112, 54], f: [52, 68, 38], g: [110, 126, 66], m: [126, 122, 80], s: [132, 108, 74], p: [158, 140, 106],
    '.': [66, 82, 46]
  };

  const ct = tx(D.nx, D.ny, (c, w, h) => {
    const m = c.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = ((h - 1 - j) * w + i) * 4, p = PAL[D.cls[j * w + i]] || PAL.f, n = rr(.9, 1.1);
        m.data[k] = p[0] * n;
        m.data[k + 1] = p[1] * n;
        m.data[k + 2] = p[2] * n;
        m.data[k + 3] = 255;
      }
    c.putImageData(m, 0, 0);
  });

  const det = hoaTiet.det(canh);
  const rock0 = 0;
  det.colorSpace = T.NoColorSpace;
  const rock = hoaTiet.rock(canh);
  canh.rock = rock;
  const gM = gm(ct, '1.');

  for (let cj = 0; cj < gyn - 1; cj += 24)
    for (let ci = 0; ci < gx - 1; ci += 24) {
      const v = [],
        u = [],
        id = [],
        ma = new Map(),
        P = (i, j) => {
          const k = j * gx + i;
          if (!ma.has(k)) {
            ma.set(k, v.length / 3);
            const x = D.X0 + i * GS, y = D.Y0 + j * GS;
            v.push(x, GV[k], -y);
            u.push(...cu(x, y));
          }
          return ma.get(k);
        };
      for (let j = cj; j < Math.min(gyn - 1, cj + 24); j++)
        for (let i = ci; i < Math.min(gx - 1, ci + 24); i++) {
          if (Math.max(GD[j * gx + i], GD[j * gx + i + 1], GD[j * gx + gx + i], GD[j * gx + gx + i + 1]) > RB)
            continue;
          const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), e = P(i + 1, j + 1);
          id.push(a, b, c, b, e, c);
        }
      if (id.length)
        geo(v, u, id, gM);
    }

  {
    const v = [], u = [], id = [], s = 2, n = 100, m = 125, fh = [];
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const x = LC[0] - 78 + i * s, y = LC[1] - 98 + j * s, e = i == 0 || j == 0 || i == n || j == m;
        fh.push(H(x, y));
        const sq = sdt(x - LC[0], y - LC[1], 30),
          lo = sq && Math.abs(sq[1]) < wd(sq[0]) + 1.7 && sq[0] > -68 ? zp(sq[0]) - 1 : 1e9;
        v.push(x, e ? Math.min(H(x, y), gb(x, y)) - .3 : Math.min(lo, H(x, y)) - (rN(x, y, 40)?.d < 4.6 ? 1 : 0), -y);
        u.push(...cu(x, y));
        if (i < n && j < m) {
          const a = j * (n + 1) + i;
          id.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
        }
      }
    geo(v, u, id, gM);
    canh.FM = bil({x: LC[0] - 78, y: LC[1] - 98, s, nx: n + 1, ny: m + 1, h: fh});
  }

  const OF = [-41, -32, -24, -18, -13.5, -10, -7.5, -5.6, -4, -2.6, 2.6, 4, 5.6, 7.5, 10, 13.5, 18, 24, 32, 41];

  const rib = (i0, i1, of, z, m, uv) => {
    const v = [], u = [], id = [], n = of.length;
    for (let i = i0; i <= i1; i++) {
      of.forEach((o, k) => {
        const O = typeof o == 'function' ? o(i) : o, p = Pt(i, O), h = z(p[0], p[1], p[2], O, i);
        v.push(p[0], h, -p[1]);
        u.push(...(uv ? [O / 5, i * 4 / 5] : cu(p[0], p[1])));
        if (i < i1 && k < n - 1) {
          const a = (i - i0) * n + k;
          id.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
        }
      });
    }
    return geo(v, u, id, m);
  };

  const con = M('#fff', {side: T.DoubleSide, map: DP.btong.map, normalMap: DP.btong.normalMap});
  const grv = hoaTiet.grv(canh);
  const soil = M('#fff', {side: T.DoubleSide, map: DP.datL.map, normalMap: DP.datL.normalMap});
  const dM = M('#fff', {map: dirt, side: T.DoubleSide});

  for (let i = 0; i < N - 1; i += 60) {
    const j = Math.min(N - 1, i + 60);
    rib(
      i, j, OF,
      (x, y, h, O) => {
        const v = H(x, y), q = rN(x, y, 30);
        if (tn(x, y) && Math.abs(O) > 7)
          return v - 2;
        return Math.abs(O) > 8 && q && q.d < Math.abs(O) * .72 ? Math.min(v, q.h) - .8 : v;
      },
      gM
    );
    for (const s of[-1, 1]) {
      const w = k => s * (2.3 + .25 * Math.sin(k * .9 + s) + 1.1 * urb[k]);
      rib(i, j, s < 0 ? [w, -1.8] : [1.8, w], (x, y, h) => h - .05, dM, 1);
    }
    rib(i, j, [-1.95, -.65, .65, 1.95], (x, y, h) => h + .05, con, 1);
  }

  // đường nhánh, sông
  const SR = [];

  for (const r of D.rd) {
    const p = dens(r.q, 5).filter(q => gr(q[0], q[1])[0] < 300);
    if (p.length < 2)
      continue;
    const tk = r.c == 'trunk', w = tk ? 8 : 3, v = [], u = [], id = [];
    let s = 0;
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)],
        b = p[Math.min(p.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l],
        g = i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0;
      s += g;
      for (const k of[-1, 0, 1]) {
        const x = q[0] + n[0] * k * w / 2, y = q[1] + n[1] * k * w / 2, e = rN(x, y, 9);
        v.push(x, gy(x, y) + (e && e.d < 3 ? -.05 : .14), -y);
        u.push(k * w / 12, s / 6);
      }
      if (i && g < 9)
        for (let k = 0; k < 2; k++) {
          const b = i * 3;
          id.push(b - 3 + k, b - 2 + k, b + k, b - 2 + k, b + 1 + k, b + k);
        }
      SR.push(q);
    });
    if (id.length)
      geo(v, u, id, tk ? M('#fff', {map: asph, side: T.DoubleSide}) : M('#cfc6b4', {map: dirt, side: T.DoubleSide}));
  }

  const SN = new Nr(SR.length ? SR : [[1e6, 1e6]]);

  {
    const v = [], u = [], id = [], r = D.rv;
    r.p.forEach((q, i) => {
      const a = r.p[Math.max(0, i - 2)],
        b = r.p[Math.min(r.p.length - 1, i + 2)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      for (const k of[-1, 1]) {
        v.push(q[0] + n[0] * k * (r.w[i] + 4), r.z[i], -(q[1] + n[1] * k * (r.w[i] + 4)));
        u.push(0, 0);
      }
      if (i)
        id.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    });
    geo(v, u, id, M('#3f7466', {roughness: .12, metalness: .25, side: T.DoubleSide}));
  }

  // núi xa
  {
    const g = D.g2, v = [], u = [], id = [];
    const cm = DP.rungX.map,
      cm0 = tx(
        512, 512,
        (c, w, h) => {
          c.fillStyle = '#43583a';
          c.fillRect(0, 0, w, h);
          for (let i = 0; i < 5200; i++) {
            const x = rnd() * w, y = rnd() * h, r = rr(3, 9);
            c.fillStyle = `hsl(${rr(88, 118)},${rr(22, 36)}%,${rr(17, 33)}%)`;
            for (const a of[0, w, -w])
              for (const b of[0, h, -h]) {
                if (x + a < -9 || x + a > w + 9 || y + b < -9 || y + b > h + 9)
                  continue;
                c.beginPath();
                c.arc(x + a, y + b, r, 0, 7);
                c.fill();
              }
          }
        },
        [1, 1]
      );
    for (let j = 0; j < g.ny; j++)
      for (let i = 0; i < g.nx; i++) {
        const x = g.x + i * g.s, y = g.y + j * g.s, [d] = gr(x, y);
        v.push(x, g.h[j * g.nx + i] - (d < RB - 70 ? 34 : d < RB ? 8 : 0), -y);
        u.push(x / 190, y / 190);
        if (j < g.ny - 1 && i < g.nx - 1) {
          const a = j * g.nx + i;
          id.push(a, a + 1, a + g.nx, a + 1, a + g.nx + 1, a + g.nx);
        }
      }
    geo(v, u, id, gm(cm, '0.'), false);
  }

  Object.assign(canh, {con, dM, SR, SN});
}
