// Mặt đất, mặt đường, núi xa
import {hoaTiet} from '../common/textures.js';
import * as T from 'three';
import {NGO} from './primary-school-area.js';


export function matDat(canh) {
  const {ghep, D, tx, rr, XY, noise, gm, gyn, gx, GH, cu, geo, DP, rnd, inn0, M, asph, dirt, N, Pt, ss, lerp, dens, rN, HN, gy} = canh;

  // lớp phủ: ô 4 m rồi vẽ đè các mảng đã nhận ra trên ảnh
  const PAL = {c: [84, 108, 54], f: [62, 80, 44], g: [100, 122, 62], m: [112, 114, 76], s: [140, 116, 80], p: [170, 154, 124]};
  const K0 = 2;
  const cw = D.nx * D.CS * K0;
  const chh = D.ny * D.CS * K0;

  const ct = tx(cw, chh, (c, w, h) => {
    const t = document.createElement('canvas');
    t.width = D.nx;
    t.height = D.ny;
    const e = t.getContext('2d'), m = e.createImageData(D.nx, D.ny);
    for (let j = 0; j < D.ny; j++)
      for (let i = 0; i < D.nx; i++) {
        const k = ((D.ny - 1 - j) * D.nx + i) * 4, p = PAL[D.cls[j * D.nx + i]], n = rr(.92, 1.08);
        m.data[k] = p[0] * n;
        m.data[k + 1] = p[1] * n;
        m.data[k + 2] = p[2] * n;
        m.data[k + 3] = 255;
      }
    e.putImageData(m, 0, 0);
    c.imageSmoothingEnabled = true;
    c.drawImage(t, 0, 0, w, h);
    const P = (q, col, f = 1) => {
      c.fillStyle = col;
      c.beginPath();
      q.forEach(([a, b]) => {
        const [x, y] = f ? XY(a, b) : [a, b];
        c.lineTo((x - D.X0) * K0, h - (y - D.Y0) * K0);
      });
      c.fill();
    },
      Lh = (q, col, wd) => {
        c.strokeStyle = col;
        c.lineWidth = wd * K0;
        c.beginPath();
        q.forEach(([a, b]) => {
          const [x, y] = XY(a, b);
          c.lineTo((x - D.X0) * K0, h - (y - D.Y0) * K0);
        });
        c.stroke();
      };
    P([[-52, -6], [330, -6], [330, -300], [-40, -300]], '#5f8a35');
    for (let i = 0; i < 9; i++)
      P([[-50 + i * 42, -7], [-10 + i * 42, -7], [-14 + i * 42, -120], [-54 + i * 42, -120]], ['#64933a', '#5b8833', '#6d9a40', '#5f8f36'][i % 4]);
    for (let i = 0; i < 10; i++)
      Lh([[-50 + i * 42, -6], [-58 + i * 42, -260]], '#6b6a3f', .7);
    for (const v of[-34, -62, -95, -130, -175])
      Lh([[-52, v], [330, v - 6]], '#6b6a3f', .7);
    P([[-128, -6], [-54, -6], [-54, -52], [-100, -40], [-128, -34]], '#5c7a38');
    P([[-55, 6], [53, 5], [53, 100], [-11, 99]], '#b9ab8d');
    P([[-54, 10], [-21, 6], [-24, 58], [-14, 97], [-20, 92]], '#7f9052');
    P([[-22, 18], [-10, 18], [-10, 38], [-22, 38]], '#6f8a48');
    P([[-9, 63], [52, 63], [52, 98], [-9, 97]], '#8c7d58');
    for (let i = 0; i < 7; i++)
      P([[6 + i * 6, 66], [10 + i * 6, 66], [10 + i * 6, 95], [6 + i * 6, 95]], ['#5f8a44', '#6d9450', '#7a6a48'][i % 3]);
    noise(c, w, h, 60000, .16, ['#3d4a2a', '#c7b78c', '#2f3a22'], 5);
  });

  const det = hoaTiet.det(canh);
  const rock0 = 0;
  det.colorSpace = T.NoColorSpace;
  const rock = hoaTiet.rock(canh);
  canh.rock = rock;
  const gM = gm(ct, '1.');

  for (let c = 0; c < gyn - 1; c += 46) {
    const v = [], u = [], id = [], e = Math.min(gyn - 1, c + 46);
    for (let j = c; j <= e; j++)
      for (let i = 0; i < gx; i++) {
        const x = D.X0 + i * D.CS, y = D.Y0 + j * D.CS;
        v.push(x, ghep ? ghep.caoLuoi(x, y) : GH[j * gx + i], -y);
        u.push(...cu(x, y));
        if (j < e && i < gx - 1 && (!ghep || ghep.oDat(x, y, D.CS))) {
          const a = (j - c) * gx + i;
          id.push(a, a + 1, a + gx, a + 1, a + gx + 1, a + gx);
        }
      }
    if (id.length)
      geo(v, u, id, gM);
  }

  if (!ghep) {
    const g = D.g2, v = [], u = [], id = [];
    const cm = DP.rungX.map,
      cm0 = tx(
        512, 512,
        (c, w, h) => {
          c.fillStyle = '#4b5f3b';
          c.fillRect(0, 0, w, h);
          for (let i = 0; i < 5200; i++) {
            const x = rnd() * w, y = rnd() * h, r = rr(3, 9);
            c.fillStyle = `hsl(${rr(84, 112)},${rr(22, 36)}%,${rr(19, 36)}%)`;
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
        const x = g.x + i * g.s, y = g.y + j * g.s;
        v.push(x, g.h[j * g.nx + i] - (inn0(x, y) ? 26 : 0), -y);
        u.push(x / 190, y / 190);
        if (j < g.ny - 1 && i < g.nx - 1) {
          const a = j * g.nx + i;
          id.push(a, a + 1, a + g.nx, a + 1, a + g.nx + 1, a + g.nx);
        }
      }
    geo(v, u, id, gm(cm, '0.'), false);
  }

  const con = M('#fff', {side: T.DoubleSide, map: DP.btong.map, normalMap: DP.btong.normalMap});
  const grv = hoaTiet.grv(canh);
  const soil = M('#fff', {side: T.DoubleSide, map: DP.datL.map, normalMap: DP.datL.normalMap});
  // mặt đường: nhựa cũ phủ bụi, lề đất
  const bui = M('#fff', {side: T.DoubleSide, map: DP.buiD.map, normalMap: DP.buiD.normalMap, roughness: .95});
  const aM = DP.duong(M('#fff', {map: asph, side: T.DoubleSide}));
  const dM = M('#fff', {map: dirt, side: T.DoubleSide});

  const rib = (i0, i1, of, z, m, k = 5) => {
    const v = [], u = [], id = [], n = of.length;
    for (let i = i0; i <= i1; i += .5) {
      const q = Math.min(N - 1.01, i);
      of.forEach((o, a) => {
        const O = typeof o == 'function' ? o(q) : o, p = Pt(q, O);
        v.push(p[0], z(p[0], p[1], p[2], O), -p[1]);
        u.push(O / k, q * 4 / k);
        if (i < i1 && a < n - 1) {
          const b = Math.round((i - i0) * 2) * n + a;
          id.push(b, b + 1, b + n, b + 1, b + n + 1, b + n);
        }
      });
    }
    return geo(v, u, id, m);
  };

  const LE = f => {
    const d = f * 4;
    return 2.9 + (d < 330 ? 1.7 * ss(8, 30, d) : 1.7 - 1 * ss(330, 440, d));
  };
  const dau = ghep ? ghep.dau : 0; // đoạn sát ngã tư đã có trong khu phố của cảnh 1
  rib(dau, N - 1, [f => -LE(f) - .25 * Math.sin(f * 1.7), -2.6], (x, y, h) => h - .03, dM);
  rib(dau, N - 1, [2.6, f => LE(f) + .25 * Math.sin(f * 1.3)], (x, y, h) => h - .03, dM);
  rib(dau, N - 1, [f => -2.8 - .16 * Math.sin(f * 2.3), -1, 1, f => 2.8 + .16 * Math.sin(f * 1.9)], (x, y, h) => h + .05, bui, 7);

  // đường Hồ Chí Minh đoạn qua ngã tư
  if (!ghep) {
    const ln = (w0, w1, y, m, a = 0, b = D.HC.length - 1, st = 1) => {
      const v = [], u = [], id = [];
      let n = 0;
      for (let i = a; i <= b; i += st) {
        const i0 = Math.max(0, Math.floor(i) - 1),
          i1 = Math.min(D.HC.length - 1, Math.floor(i) + 1),
          k = Math.min(D.HC.length - 2, i | 0),
          f = i - k,
          q = [lerp(D.HC[k][0], D.HC[k + 1][0], f), lerp(D.HC[k][1], D.HC[k + 1][1], f)],
          l = Math.hypot(D.HC[i1][0] - D.HC[i0][0], D.HC[i1][1] - D.HC[i0][1]),
          nn = [(D.HC[i1][1] - D.HC[i0][1]) / l, -(D.HC[i1][0] - D.HC[i0][0]) / l],
          h = lerp(D.hc[k], D.hc[k + 1], f);
        for (const w of[w0, w1]) {
          v.push(q[0] + nn[0] * w, h + y, -(q[1] + nn[1] * w));
          u.push(w / 6, i * 4 / 6);
        }
        if (n)
          id.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n - 1, 2 * n + 1, 2 * n);
        n++;
      }
      geo(v, u, id, m);
    };
    ln(-7, 7, -.05, dM);
    ln(-4, 4, .03, aM);
    const ym = M('#d9a136', {side: T.DoubleSide}), wm0 = M('#dcdcd6', {side: T.DoubleSide});
    for (let i = 0; i < D.HC.length - 3; i += 1.5)
      ln(-.075, .075, .055, ym, i, i + .6, .6);
    for (const s of[-3.7, 3.7])
      ln(s - .07, s + .07, .055, wm0);
  }

  // đường nhánh khác
  const SR = [];

  const duong = (q, w, m, y = .1) => {
    const p = dens(q, 4), v = [], u = [], id = [];
    let s = 0;
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)],
        b = p[Math.min(p.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      if (i)
        s += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]);
      for (const k of[-1, 0, 1]) {
        const x = q[0] + n[0] * k * w / 2, y0 = q[1] + n[1] * k * w / 2, r = rN(x, y0, 12), c = HN.q(x, y0, 8);
        v.push(x, r && r.d < 4.5 ? r.h + .0 : c && c[1] < 5 ? D.hc[c[0]] - .04 : gy(x, y0) + y, -y0);
        u.push(k * w / 10, s / 5);
      }
      if (i)
        for (let k = 0; k < 2; k++) {
          const b = i * 3;
          id.push(b - 3 + k, b - 2 + k, b + k, b - 2 + k, b + 1 + k, b + k);
        }
      SR.push(q);
    });
    geo(v, u, id, m);
  };

  const dA = M('#cfc6b4', {map: dirt, side: T.DoubleSide});
  for (const r of D.rd) {
    let q = r.q;
    if (r.id == 535652690)
      continue;
    if (r.id == 535652687)
      continue;
    if (r.id == 535652695) {
      duong(NGO, 5.2, bui, .09); // đoạn đầu ngõ, cạnh trường tiểu học
      q = [NGO.at(-1), ...q.filter(p => p[0] > -205)];
    }
    if (r.id == 954814232)
      q = q.slice(1);
    if (ghep) // phần trong hành lang đã có ở cảnh 1
      q = dens(q, 4).filter(p => ghep.rieng(...p) && !ghep.sat(...p));
    if (q.length < 2)
      continue;
    duong(q, r.c == 'tertiary' ? 5.4 : 3.4, dA);
  }
  Object.assign(canh, {con, bui, aM, dM, LE, SR, duong});
}
