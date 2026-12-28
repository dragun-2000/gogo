// Trung tâm Thạch Lâm: ngõ, sân, ao
import * as T from 'three';
import {hoaTiet} from '../common/textures.js';


export function thachLamNen(canh) {
  const {LC, W3, gy, M, DP, tx, rr, rep, tile, C, add, Pt, Z0, dens, LAN, box, grp} = canh;

  // ===== trung tâm Thạch Lâm: dựng tay theo Street View 5/2022, 8/2025 và ảnh từ trên cao =====
  const LG = new T.Group();
  canh.sc = LG;
  const Q = (X, Y, z = 0) => {
    const x = LC[0] + X, y = LC[1] + Y;
    return W3(x, y, gy(x, y) + z);
  };
  canh.Q = Q;
  const dirY = (dx, dy) => Math.atan2(dx, -dy);
  const BAC = Math.PI;
  const NAM = 0;
  const con = M('#fff', {side: T.DoubleSide, map: DP.btong.map, normalMap: DP.btong.normalMap});
  const grv = hoaTiet.grv(canh);
  const soil = M('#fff', {side: T.DoubleSide, map: DP.datL.map, normalMap: DP.datL.normalMap});

  const brk = tx(
    256, 256,
    (c, w, h) => {
      c.fillStyle = '#8f7a68';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 8; x++) {
          c.fillStyle = `hsl(${rr(12, 20)},${rr(38, 52)}%,${rr(36, 47)}%)`;
          c.fillRect(x * 32 + (y % 2) * 16 - 16, y * 16, 30, 14);
          if (y % 2 && x == 0)
            c.fillRect(w - 16, y * 16, 30, 14);
        }
    },
    [1, 1]
  );

  const blk = tx(
    256, 256,
    (c, w, h) => {
      c.fillStyle = '#8a8880';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 4; x++) {
          const v = rr(112, 142);
          c.fillStyle = `rgb(${v},${v},${v - 6})`;
          c.fillRect(x * 64 + (y % 2) * 32 - 32, y * 32, 61, 29);
          if (y % 2 && x == 0)
            c.fillRect(w - 32, y * 32, 61, 29);
        }
    },
    [1, 1]
  );
  const bM = (w, h, t = brk) => M('#fff', {map: rep(t, Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(h / 1.2)))});
  const til2 = M('#fff', {side: T.DoubleSide, map: rep(tile, 1, 1)});
  const nau = M('#a58a78', {side: T.DoubleSide, map: rep(tile, 1, 1)});
  const sat = M('#fff', {side: T.DoubleSide, map: rep(C.red, 1, 1), roughness: .7});
  const PAD = [];
  const trong = (X, Y, q) => {
    let s = 0;
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length], k = (b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0]);
      if (k * s < 0)
        return false;
      if (k)
        s = k;
    }
    return true;
  };

  const ptc = (poly, m, z = .12, st = 2.5) => {
    PAD.push(poly);
    // tấm phủ theo mặt đất, poly lồi
    const X = poly.map(p => p[0]),
      Y = poly.map(p => p[1]),
      x0 = Math.min(...X),
      y0 = Math.min(...Y),
      nx = Math.ceil((Math.max(...X) - x0) / st),
      ny = Math.ceil((Math.max(...Y) - y0) / st),
      v = [],
      u = [],
      id = [];
    const cl2 = (p, ax, val, sg) => {
      const o = [];
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length], da = sg * (a[ax] - val), db = sg * (b[ax] - val);
        if (da >= 0)
          o.push(a);
        if (da * db < 0) {
          const t = da / (da - db);
          o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      });
      return o;
    };
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        let p = poly;
        for (const [a, b, s] of[[0, x0 + i * st, 1], [0, x0 + (i + 1) * st, -1], [1, y0 + j * st, 1], [1, y0 + (j + 1) * st, -1]])
          p = p.length ? cl2(p, a, b, s) : p;
        if (p.length < 3)
          continue;
        const k = v.length / 3;
        p.forEach(q => {
          const w = Q(q[0], q[1], z);
          v.push(w.x, w.y, w.z);
          u.push(q[0] / 5, q[1] / 5);
        });
        for (let n = 2; n < p.length; n++)
          id.push(k, k + n - 1, k + n);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    g.computeVertexNormals();
    add(LG, g, m, 0, 0, 0, {c: false});
  };

  const re = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const sT = (s, t) => {
    const p = Pt(Z0 + s / 4, t);
    return [p[0] - LC[0], p[1] - LC[1]];
  };

  const lan = (q, w, m, z) => {
    const v = [], u = [], id = [], p = dens(q, 2.5);
    let L = 0;
    p.forEach((a, i) => {
      const b = p[Math.max(0, i - 1)],
        c = p[Math.min(p.length - 1, i + 1)],
        l = Math.hypot(c[0] - b[0], c[1] - b[1]),
        n = [(c[1] - b[1]) / l, -(c[0] - b[0]) / l];
      if (i)
        L += Math.hypot(a[0] - b[0], a[1] - b[1]);
      [-1, 0, 1].forEach(k => {
        const e = Q(a[0] + n[0] * k * w / 2, a[1] + n[1] * k * w / 2, z);
        v.push(e.x, e.y, e.z);
        u.push(k * w / 10, L / 5);
      });
      if (i)
        for (const k of[0, 1]) {
          const o = i * 3 + k;
          id.push(o - 3, o - 2, o, o - 2, o + 1, o);
        }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    g.computeVertexNormals();
    add(LG, g, m, 0, 0, 0, {c: false});
  };

  // mặt sân, ngõ
  lan(LAN, 4, con, .16);
  ptc([[27, 56], [31, 73], [19, 69.5], [12, 64.2], [18, 62]], con, .13);
  ptc([[-2, 56], [20, 56], [22, 63], [10, 64.5], [-2, 64.5]], grv, .12);
  ptc(re(-34, 57, -14, 64.6), con, .13);
  ptc(re(-55, 69.5, -38, 85), con, .13);
  ptc(re(-38, 68, -29, 82), con, .12);
  ptc(re(-66.5, 64.5, -55, 80), con, .14);
  ptc(re(-86, 64.5, -70, 74), con, .13);
  ptc(re(-70, 66, -65, 100), con, .15);
  ptc(re(-46, 43, -41, 64), soil, .12);
  ptc(re(-73, 19, -61, 63), con, .12);
  ptc(re(-10, 68, 4, 84), con, .12);
  ptc([[-160, 48], [-141, 38], [-119, 26], [-104, 46], [-112, 59], [-125, 59], [-134, 64], [-150, 58]], con, .13);
  ptc([[-152, 84], [-142, 76], [-136, 70], [-134, 76], [-146, 87.5]], grv, .12);
  ptc([[-153, 90], [-140, 86], [-136, 81], [-128, 72], [-128, 80], [-146, 99]], soil, .11);
  ptc([sT(98, -4.2), sT(152, -4.2), sT(150, -11.5), sT(142, -19), sT(98, -20)], con, .13);
  ptc([sT(98, -20), sT(144, -20), sT(144, -42), sT(98, -42)], M('#b98d72', {map: brk, side: T.DoubleSide}), .12);
  ptc(re(-88, 18, -76, 58), soil, .1);
  ptc([[-125, 55.5], [-110.5, 55.5], [-110.5, 60.5], [-124, 62.5]], con, .125);

  // ao cá
  {
    const e = add(LG, new T.PlaneGeometry(27, 37), M('#4b5e3a', {roughness: .18, metalness: .2}), 0, 0, 0, {r: [-Math.PI / 2, 0, 0], c: false});
    e.position.copy(W3(LC[0] - 100, LC[1] + 135, 36.25));
    for (const [x, y, w, d] of[[-114, 135, 1, 39], [-86, 135, 1, 39], [-100, 115, 29, 1], [-100, 155, 29, 1]])
      box(grp(W3(LC[0] + x, LC[1] + y, 36), 0), w, .55, d, '#a39c8a', 0, 0, 0);
  }

  Object.assign(canh, {LG, dirY, BAC, NAM, con, blk, bM, til2, nau, sat, PAD, trong, sT});
}
