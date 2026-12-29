// Cây, cỏ, ruộng, bãi mía
import {hoaTiet} from '../common/textures.js';
import * as T from 'three';
import {trongKhuTieuHoc} from './primary-school-area.js';


export function cayCo(canh) {
  const {ghep, TRG, lm, nfix, crown, card, mat, gy, Nr, D, SN, HN, HV, rN, LE, ZH, uv, PNx, PNy, PQ, rnd, rice, mia, rr, dem2, Pt, big, XY, zs, palm, VG, flat, scene, N, tx} = canh;

  const wt = hoaTiet.wt(canh);
  canh.wt = wt;
  const wm = hoaTiet.wm(canh);
  const gt = hoaTiet.gt(canh);
  canh.gt = gt;
  const gmM = hoaTiet.gmM(canh);
  const tuft = hoaTiet.tuft(canh);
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
  const tr = (ty, x, y, h, r, z = null) => {
    if (h > .01 && (!ghep || ghep.trong(x, y)) && !trongKhuTieuHoc(x, y))
      TRG(ty, x, y, z ?? gy(x, y), h, r);
  };
  // cả nhà bổ sung của xã (data/stage-1.json) đứng quanh đường này
  const nhaB = [...D.b, ...(ghep ? canh.cha.D.b.filter(b => b.ghep).map(b => ({...b, x: b.x - ghep.dx, y: b.y - ghep.dy})) : [])];
  const BN = new Nr(nhaB.map(b => [b.x, b.y]), 20);

  const bad = (x, y, p) => {
    const q = BN.q(x, y, 18);
    if (q) {
      const b = nhaB[q[0]], c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dy = y - b.y;
      if (Math.abs(dx * c + dy * s) < b.w / 2 + p && Math.abs(-dx * s + dy * c) < b.d / 2 + p)
        return true;
    }
    if (SN.q(x, y, p + 2.4))
      return true;
    const c = HN.q(x, y, 8.5 + p);
    if (c)
      return true;
    for (const [X, Y, , w, d, a] of HV) {
      const C0 = Math.cos(a), S = Math.sin(a), dx = x - X, dy = y - Y;
      if (Math.abs(dx * C0 + dy * S) < w / 2 + p && Math.abs(-dx * S + dy * C0) < d / 2 + p)
        return true;
    }
    const r = rN(x, y, 40);
    if (r) {
      if (r.d < LE(r.f) + p + .3)
        return true;
      const e = r.f * 4;
      if (e < 560)
        for (const [d, t, w, de, s] of ZH)
          if (Math.sign(r.t) == s && Math.abs(e - d) < w / 2 + p && Math.abs(r.d - t) < de / 2 + p)
            return true;
      if (r.t < 0 && e > 286 && e < 314 && r.d < 30)
        return true;
    }
    const [u, v] = uv(x, y);
    if (u > -56 && u < 54 && v > 0 && v < 101)
      return true;
    const lx = x - PNx, ly = y - PNy;
    return lx > -32 && lx < 52 && ly > -34 && ly < 34;
  };

  const LO = [[610, 780], [880, 740], [1000, 1000], [1140, 1130], [1210, 1300], [660, 1500], [400, 1500], [600, 1000]].map(p => PQ(...p));
  const trong = (x, y) => {
    let k = false;
    for (let i = 0, j = LO.length - 1; i < LO.length; j = i++) {
      const [a, b] = LO[i], [c, d] = LO[j];
      if ((b > y) != (d > y) && x < (c - a) * (y - b) / (d - b) + a)
        k = !k;
    }
    return k;
  };

  for (let j = 1; j < D.ny - 1; j++)
    for (let i = 1; i < D.nx - 1; i++) {
      const k = D.cls[j * D.nx + i], x = D.X0 + (i + rnd()) * D.CS, y = D.Y0 + (j + rnd()) * D.CS;
      if (rice(x, y) || mia(x, y))
        continue;
      if (trong(x, y)) {
        if (!bad(x, y, 1)) {
          tr('G', x, y, rr(.5, 1.3), rr(1.2, 2));
          if (rnd() < .05)
            tr('S', x, y, rr(1, 2.2), rr(.6, 1.3));
        }
        continue;
      }
      if (k == 'f') {
        if (rnd() > .36 || bad(x, y, 1.3))
          continue;
        const r = rN(x, y, 90), h = rr(5.5, 10);
        tr(r && r.d < 55 ? 'A' : 'B', x, y, h, h * rr(.34, .46));
      } else if ((k == 'g' || k == 'm') && rnd() < .03 && !bad(x, y, 1.6))
        tr('B', x, y, rr(3.5, 6.5), rr(1.4, 2.4));
    }

  for (let i = 0; i < 9000 && !ghep; i++) {
    const x = rr(-1900, 1500), y = rr(-1600, 1800);
    if (x > D.X0 - 6 && x < D.X0 + D.nx * D.CS + 6 && y > D.Y0 - 6 && y < D.Y0 + D.ny * D.CS + 6)
      continue;
    if (dem2(x, y) < 44 && rnd() < .8)
      continue;
    const h = rr(7, 12);
    tr('C', x, y, h, h * rr(.5, .75), dem2(x, y) - 1);
  }
  // cây đọc trên ảnh dọc đường: [d,t,cao,tán]
  const cayD = (L, ty = 'A') => {
    for (const [d, t, h, r] of L) {
      const p = Pt(d / 4, t);
      tr(ty, p[0], p[1], h, r);
    }
  };

  cayD([
    [62, -13, 11, 5.4], [69, -12, 12, 5.6], [80, -10, 9, 4], [88, -10.5, 8, 3.8], [97, -9.5, 7, 3.4], [106, -10, 8, 3.6],
    [82, 8.6, 7, 2.6], [88, 10, 8.5, 3.4], [103, 13, 8, 3.4], [118, 9, 9, 4], [125, 11, 11, 5], [133, 9, 10, 4.4],
    [141, 11.5, 11.5, 5.2], [150, 9.5, 10, 4.4], [158, 11, 10, 4.6], [163, -9.5, 7.5, 3.2], [168, -7.6, 6.5, 2.6],
    [180, 12, 11, 4.6], [206, -9, 11, 5], [215, -8.6, 12.5, 5.4], [226, -9.4, 11.5, 5], [238, -8.8, 12, 5.2],
    [249, -9, 11, 4.6], [258, -7.4, 7, 3], [268, -9, 8, 3.4], [228, 8.6, 9.5, 3.8], [247, 10, 10, 4], [262, 7.4, 6, 2.2],
    [275, 7.6, 7, 2.6], [318, -11, 7, 3], [327, -12, 8, 3.2], [352, -10, 7.5, 3.2], [361, -9.6, 8, 3.4],
    [370, -8.4, 6.6, 3], [336, 14, 7, 3], [352, 13, 6, 2.6], [378, 6.5, 5, 1.6], [411, 6.6, 5, 1.7], [468, 9.4, 6, 2.4],
    [480, -13.5, 10, 4.6], [492, -14, 10.5, 4.6], [505, -14, 10, 4.4], [519, -13.6, 9.6, 4.4], [532, -13, 9, 4],
    [545, -10, 8.6, 3.8], [553, -9.8, 9, 4]
  ]);

  for (const [v, h, r] of big)
    tr('A', PNx + v.x, PNy - v.z, h, r, D.hz);
  for (let d = 402; d < 472; d += 8.5)
    cayD([[d + rr(-1, 1), -4.9, rr(6, 8), rr(2.6, 3.4)], [d + 4, -9.5, rr(7, 9), rr(3, 3.8)]], 'P');
  for (const [d, h] of[[560, 4.6], [568, 5.4], [577, 5], [587, 5.8], [638, 7.2], [650, 6.2], [664, 5.6], [690, 7], [715, 6.4]])
    cayD([[d, -5.9, h, h * .38]]);
  const cayT = (L, ty = 'A') => {
    for (const [u, v, h, r] of L) {
      const [x, y] = XY(u, v);
      tr(ty, x, y, h, r, zs);
    }
  };
  cayT([
    [-26, 12, 6, 2.8], [-20, 11, 6.4, 3], [-13, 12, 6, 2.8], [12, 13.6, 6.6, 3.2], [15.5, 12.6, 6, 2.7],
    [48, 12, 6, 2.8], [-30, 40, 7, 3.2], [-46, 14, 5.5, 2.4], [-40, 34, 6, 2.6], [-28, 52, 7, 3.2], [-20, 64, 7, 3],
    [8, 63, 6, 2.8], [17, 63.5, 6.4, 3], [27, 63.5, 6.6, 3], [36, 63.5, 6, 2.8], [45, 64, 6, 2.6]
  ]);
  cayT([
    [-19, 34, 2.6, 1], [-16, 32, 2.2, .9], [-13, 34, 2.8, 1.1], [-18, 25, 2, .8], [-14, 24, 2.4, 1], [10, 41.5, 1.8, .8],
    [14, 41.5, 2, .9], [18, 41.5, 1.8, .8]
  ], 'S');
  for (let i = 0; i < 26; i++) {
    const [u, v] = [[-16, 33], [-16, 24.5], [14, 41.5]][i % 3];
    cayT([[u + rr(-3.8, 3.8), v + rr(-1.6, 1.6), rr(.7, 1), rr(.35, .55)]], 'S');
  }
  for (let i = 0; i < 12; i++)
    cayT([[-20.5 + (i < 6 ? i * 2.4 : 24.4 + (i - 6) * 2.6), i < 6 ? 18.6 : 12.9, 1.25, .42]], 'S');
  for (const u of[18, 20, 22, 26.5, 28.5, 30])
    cayT([[u, 14.5, 1.05, .6]], 'S');
  for (let i = 0; i < 34; i++) {
    const d = rr(309, 372);
    cayD([[d, -6.9, rr(1.2, 2.2), rr(.6, 1)]], 'S');
  }
  for (let i = 0; i < 9; i++)
    cayD([[232 + i * 1.4, 6.7, rr(.8, 1.4), rr(.45, .7)]], 'S');
  for (let i = 0; i < 30; i++)
    cayD([[rr(400, 556), -5.4, rr(.7, 1.3), rr(.5, .8)]], 'S');
  for (let i = 0; i < 40; i++)
    cayD([[rr(114, 164), rr(7, 9), rr(1, 2.4), rr(.6, 1.2)]], 'S');
  for (let i = 0; i < 5; i++)
    cayD([[33.6 + i * .9, -7.4, rr(3.4, 6.2), rr(1.1, 1.6)]], 'H');
  canh.sc = new T.Group();
  for (const [d, t, h] of[[316, -10, 6], [333, -10.5, 7], [341, -9.6, 6.4], [348, -11, 7]])
    palm(VG(d / 4, t), h, 12, 2.8);
  for (let i = 0; i < 14; i++)
    palm(VG((116 + i * 3.4) / 4, rr(7.2, 8.6)), rr(1, 2), 8, 2);
  flat(canh.sc, scene);

  // cỏ lề, ruộng lúa, bãi mía
  for (let i = 8; i < N - 1; i++)
    for (let k = 0; k < 26; k++) {
      const s = k & 1 ? -1 : 1, d = i * 4;
      if (d < 440 && (s > 0 ? ZH.some(([a, , w, , q]) => q > 0 && Math.abs(d - a) < w / 2 + 2) : d < 300) && rnd() < .93)
        continue;
      const t = s * (LE(i) + rr(.1, 1) ** 1.6 * 3.4 + .15), p = Pt(i + rnd(), t);
      if (d > 588 && d < 628 && s < 0 || d > 286 && d < 314 && s < 0 || SN.q(p[0], p[1], 2.6))
        continue;
      tr('G', p[0], p[1], rr(.25, .75), rr(.6, 1.2), gy(p[0], p[1]) - .05);
    }

  for (let i = 0; i < 30000; i++) {
    const u = rr(-62, 190), v = -6.8 - rnd() ** 1.7 * 85, [x, y] = XY(u, v);
    if (!rice(x, y) || SN.q(x, y, 2.3) || (rN(x, y, 12)?.d ?? 99) < 7.4)
      continue;
    tr('L', x, y, rr(.42, .6), rr(.5, .85), gy(x, y) - .03);
  }
  for (let i = 0; i < 5200; i++) {
    const u = rr(-128, -54), v = -9 - rnd() ** 1.25 * 42, [x, y] = XY(u, v);
    if (!mia(x, y) || SN.q(x, y, 4) || (rN(x, y, 16)?.d ?? 99) < 7.6)
      continue;
    tr('M', x, y, rr(2.5, 3.4), rr(.8, 1.2), gy(x, y) - .05);
  }
  const GS1 = crown(26, 1.05);
  const luaM = gmM.clone();
  luaM.color = new T.Color('#e2ff9a');
  nfix(luaM);
  const hoaM = lm.clone();

  hoaM.map = tx(256, 256, (c, w, h) => {
    c.fillStyle = 'rgba(120,60,90,.01)';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 230; i++) {
      const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 108;
      c.save();
      c.translate(128 + r * Math.cos(a), 128 + r * Math.sin(a));
      c.rotate(rnd() * 6.28);
      c.fillStyle = i % 4 ? `hsl(${rr(322, 336)},${rr(48, 66)}%,${rr(48, 66)}%)` : '#5d7a3c';
      c.beginPath();
      c.ellipse(0, 0, rr(8, 13), rr(5, 8), 0, 0, 6.28);
      c.fill();
      c.restore();
    }
  });

  nfix(hoaM);
  Object.assign(canh, {gmM, tuft, cnt, BN, trong});
}
