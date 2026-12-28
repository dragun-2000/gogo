// Cao độ mặt đất, khung toạ độ trường học
import * as T from 'three';


export function diaHinh(canh) {
  const {D, hr, Nr, rN, dem, lerp, ss, bil, dem2} = canh;

  const LC = [0, 0];
  const PNx = D.PN[0];
  const PNy = D.PN[1];
  const HG = new T.Group();
  HG.position.set(PNx, D.hz, -PNy);
  // khung trường: u dọc đường (đông nam), v vuông góc (vào trường)
  const GA0 = -26 * Math.PI / 180;
  const Ux = Math.cos(GA0);
  const Uy = Math.sin(GA0);
  const uv = (x, y) => [x * Ux + y * Uy, -x * Uy + y * Ux];
  const XY = (u, v) => [u * Ux - v * Uy, u * Uy + v * Ux];
  const zs = hr[D.Z] + .05;
  const HN = new Nr(D.HC, 20);
  const hcH = (x, y) => {
    const q = HN.q(x, y, 90);
    return q ? [D.hc[q[0]], q[1]] : null;
  };
  const rice = (x, y) => {
    const [u, v] = uv(x, y), q = rN(x, y, 60);
    if (!q || q.t < 0)
      return x > -95 && x < 330 && v < -7 && y > -330 && (!q || q.t > 7);
    return u > -52 && q.t > 7;
  };
  const mia = (x, y) => {
    const [u, v] = uv(x, y);
    return u < -54 && u > -128 && v < -9 && v > -9 - (u < -100 ? 26 : 38) - (u + 128) * .12;
  };

  // bãi mía tam giác
  const H = (x, y) => {
    let h = dem(x, y);
    const [u, v] = uv(x, y);
    if (u > -140 && u < 330 && v < 30)
      h = lerp(h, Math.min(h, zs - .9), ss(-4, -14, v) * ss(-140, -110, u));
    const c = hcH(x, y);
    if (c)
      h = lerp(c[0] - .12, h, ss(7, 48, c[1]));
    const q = rN(x, y, 80);
    if (q) {
      const lo = q.t > 0 && (rice(x, y)) ? ss(3.6, 7.5, q.d) : ss(6, 46, q.d);
      h = lerp(q.h - .12, h, lo);
    }
    if (u > -75 && u < 72 && v > 1 && v < 125) {
      const e = ss(-72, -56, u) * ss(70, 54, u) * ss(1.5, 4, v) * ss(123, 101, v);
      h = lerp(h, zs - .03, e);
    }
    const z = Math.hypot(x - PNx, y - PNy);
    return z < 120 ? lerp(D.hz - .12, h, ss(62, 118, z)) : h;
  };

  const gx = D.nx + 1;
  const gyn = D.ny + 1;
  const GH = new Float32Array(gx * gyn);
  for (let j = 0; j < gyn; j++)
    for (let i = 0; i < gx; i++)
      GH[j * gx + i] = H(D.X0 + i * D.CS, D.Y0 + j * D.CS);
  for (let j = 0; j < gyn; j++)
    for (let i = 0; i < gx; i++) {
      const q = rN(D.X0 + i * D.CS, D.Y0 + j * D.CS, 16);
      if (q)
        GH[j * gx + i] = Math.min(GH[j * gx + i], q.h - .12 + Math.max(0, q.d - 9) * .3);
    }
  const gb = bil({x: D.X0, y: D.Y0, s: D.CS, nx: gx, ny: gyn, h: GH});
  const inn0 = (x, y) => x > D.X0 + 3 && y > D.Y0 + 3 && x < D.X0 + D.nx * D.CS - 3 && y < D.Y0 + D.ny * D.CS - 3;
  const gy = (x, y) => inn0(x, y) ? gb(x, y) : dem2(x, y);
  canh.gy = gy;
  const cl = (x, y) => D.cls[Math.floor((y - D.Y0) / D.CS) * D.nx + Math.floor((x - D.X0) / D.CS)] || 'g';
  Object.assign(canh, {LC, PNx, PNy, HG, GA0, uv, XY, zs, HN, rice, mia, H, gx, gyn, GH, gb, inn0, cl});
}
