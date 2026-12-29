// Cao độ mặt đất, lòng suối, thác
export function diaHinh(canh) {
  const {ghep, D, hr, dens, Nr, ss, lerp, N, dem, rN, Lp, bil, dem2} = canh;

  const LC = D.TH;
  const PNx = 1e6;
  const PNy = 1e6;
  // ---- suối thác: đường tim, bậc đá (cự ly d: 0 ở điểm bạn chọn, dương về thượng nguồn)
  const muot = (p, n = 2) => {
    for (; n--; ) {
      const o = [p[0]];
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i];
        o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]);
      }
      o.push(p[p.length - 1]);
      p = o;
    }
    return p;
  };
  const zR = hr[D.Z];
  const z0 = zR + 6.6;

  const SU = (() => {
    const p = dens(
      muot([
        ...(ghep ? [[-10, -262], [-12, -235], [-18, -205], [-16, -178]] : []), // trong xã suối chảy tiếp ra tới sông
        [-14, -150], [-15, -112], [-10, -80], [-5, -62], [3, -45], [4, -22], [4.6, 0], [7, 14], [11, 30], [30, 48],
        [48, 71], [66, 90], [84, 97], [89, 116], [97, 142]
      ]),
      1
    ),
      d = [0];
    for (let i = 1; i < p.length; i++)
      d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    let k = 0;
    p.forEach((q, i) => { if (Math.hypot(q[0] - 4.6, q[1]) < Math.hypot(p[k][0] - 4.6, p[k][1]))
      k = i; } );
    const o = d[k];
    return {p, d: d.map(v => v - o), n: new Nr(p, 12)};
  })();

  const BAC = [
    [-100, 1.6], [-88, 1.4], [-72, 1], [-63, 1], [-54, 1.1], [-45, 1], [-36, .9], [-27, 1.1], [-17, 1.1],
    [-6.5, 1.2], [8, .35], [19, .9], [25, 1.2], [31, 1.1], [37, 1.2], [43, 1.4], [49, 1.4], [55, 1.5], [62, 1.4],
    [70, 1.5], [78, 1.2], [100, 2.6], [108, 3.2], [116, 3.2], [124, 2.8], [132, 2.2],
    ...(ghep ? [[-116, 1.6], [-130, 1.5], [-148, 1.3], [-166, 1.2], [-184, 1.2], [-203, 1.3], [-222, 1.3], [-241, 1.2]] : [])
  ];
  // Mép bậc lượn theo t. Dựng dòng suối hỏi 15 lần liền với cùng một t, nên nhớ lại cả bộ của t vừa tính.
  const LO = BAC.map(b => b[0] - .42), HI = BAC.map(b => b[0] + .42), LUON = new Float64Array(BAC.length);
  let tCu = NaN;
  const bn = (t, k) => 1.5 * Math.sin(t * .42 + k * 1.7) + .8 * Math.sin(t * 1.13 + k * 2.9) + 1.5 * Math.abs(Math.sin(t * .5 + k * 2.1)) - .9;
  const TG0 = BAC.filter(b => b[0] < 0).reduce((a, b) => a + b[1], 0);
  const zp = (d, t = null) => {
    if (t != null && t !== tCu) {
      tCu = t;
      for (let k = 0; k < BAC.length; k++)
        LUON[k] = bn(t, k) * (BAC[k][0] > 12 ? 1 : .35);
    }
    let z = z0 - .45 - TG0;
    for (let k = 0; k < BAC.length; k++) {
      const x = t == null ? d : d + LUON[k];
      if (x >= HI[k]) // đã qua hẳn bậc này
        z += BAC[k][1];
      else if (x > LO[k])
        z += BAC[k][1] * ss(LO[k], HI[k], x);
    }
    return z;
  };
  const wd = d => {
    const k = [
      [-150, 2.2], [-50, 2.4], [-30, 3.2], [-10, 4.2], [0, 4.6], [10, 7.5], [24, 9.5], [45, 11], [70, 13], [85, 9],
      [105, 5.5], [145, 5]
    ];
    let i = 1;
    while (i < k.length - 1 && d > k[i][0])
      i++;
    const [a, b] = k[i - 1], [c, e] = k[i];
    return b + (e - b) * Math.max(0, Math.min(1, (d - a) / (c - a)));
  };
  const sdt = (X, Y, r = 60) => {
    const q = SU.n.q(X, Y, r);
    if (!q)
      return null;
    const i = q[0],
      a = SU.p[Math.max(0, i - 1)],
      b = SU.p[Math.min(SU.p.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [SU.d[i], ((X - SU.p[i][0]) * (b[1] - a[1]) - (Y - SU.p[i][1]) * (b[0] - a[0])) / l];
  };
  const san = (X, Y, x, y, r, R) => ss(R, r, Math.hypot(X - x, Y - y));

  const thacH = (x, y, h) => {
    const X = x - LC[0], Y = y - LC[1];
    if (X < -110 || X > 160 || Y < (ghep ? -262 : -160) || Y > 175)
      return h;
    const q = sdt(X, Y);
    if (q) {
      const [d, t] = q, a = Math.abs(t), w = wd(d), z = zp(d), e = ss(150, 128, d) * (ghep ? 1 : ss(-84, -76, d));
      h = lerp(h, a < w + 1.6 ? z - 1.1 + ss(w - .6, w + 1.6, a) * 1.75 : z + .65 + (a - w) * .05, e * ss(w + 42, w + 7, a));
    }
    h = lerp(h, z0 + .35, san(X, Y, -11, 1, 9, 20) * ss(4.5, 8.5, Math.hypot(X - 4.6, Y)));
    h = lerp(h, z0 + .5, san(X, Y, 17, -4, 7, 15));
    h = lerp(h, zp(-44) + .75, san(X, Y, -13, -41, 9, 19));
    return lerp(h, z0 + 3.6, san(X, Y, -17, 18, 4, 13));
  };

  const RN = new Nr(D.rv.p, 40);
  const urb = new Float32Array(N);
  for (const b of D.b)
    if (b.r < 26)
      for (let k = -8; k <= 8; k++)
        if (b.i + k >= 0 && b.i + k < N)
          urb[b.i + k] += .34 * (1 - Math.abs(k) / 9);
  for (let i = 0; i < N; i++)
    urb[i] = Math.min(1, urb[i]);

  const H = (x, y) => {
    let h = dem(x, y);
    const r = RN.q(x, y, 42);
    if (r) {
      const w = D.rv.w[r[0]], z = D.rv.z[r[0]];
      h = lerp(z - 1.8, Math.max(h, z + 1.7), ss(w - 1.5, w + 17, r[1]));
    }
    h = thacH(x, y, h);
    const q = rN(x, y, 80);
    if (q) {
      const D0 = h - q.h,
        e0 = 3.7 + 3.4 * urb[Math.round(q.f)],
        e1 = e0 + Math.max(4, Math.min(56, Math.abs(D0) * (D0 > 0 ? .85 : 1.7)));
      h = lerp(q.h - .12, h, ss(e0, e1, q.d));
    }
    return h;
  };

  // trường khoảng cách tới tuyến, lưới 10 m
  const GS = 10;
  const gx = D.nx * D.CS / GS + 1;
  const gyn = D.ny * D.CS / GS + 1;
  const GI = new Int16Array(gx * gyn).fill(-1);
  const GD = new Float32Array(gx * gyn).fill(1e4);
  const RB = ghep ? 700 : 335; // khu ghép vào xã thì dựng kín cả ô vuông

  for (let n = 0; n < N; n++) {
    const a = (Lp[n][0] - D.X0) / GS, b = (Lp[n][1] - D.Y0) / GS, k = n % 6 ? 9 : Math.ceil(RB / GS) + 1;
    for (let j = Math.max(0, Math.ceil(b - k)); j <= Math.min(gyn - 1, b + k); j++)
      for (let i = Math.max(0, Math.ceil(a - k)); i <= Math.min(gx - 1, a + k); i++) {
        const d = Math.hypot(i - a, j - b) * GS;
        if (d < GD[j * gx + i]) {
          GD[j * gx + i] = d;
          GI[j * gx + i] = n;
        }
      }
  }

  const gr = (x, y) => {
    const i = Math.round((x - D.X0) / GS), j = Math.round((y - D.Y0) / GS);
    return i < 0 || j < 0 || i >= gx || j >= gyn ? [1e4, -1] : [GD[j * gx + i], GI[j * gx + i]];
  };
  const GH = new Float32Array(gx * gyn);
  const GV = new Float32Array(gx * gyn);
  const YT = ghep ? -250 : -98; // mép nam của lưới đất mịn quanh suối
  const tn = (x, y) => {
    const X = x - LC[0], Y = y - LC[1];
    return X > -78 && X < 122 && Y > YT && Y < 152;
  };
  for (let k = 0; k < gx * gyn; k++)
    if (GD[k] < RB + 15) {
      const x = D.X0 + (k % gx) * GS, y = D.Y0 + (k / gx | 0) * GS, v = H(x, y), q = GD[k] < 60 ? rN(x, y, 50) : null;
      GH[k] = v;
      GV[k] = (q && q.d < 33 ? v - 4 : v) - (tn(x - 9, y - 9) && tn(x + 9, y + 9) ? 9 : 0);
    }
  canh.FM = null;
  const gb = bil({x: D.X0, y: D.Y0, s: GS, nx: gx, ny: gyn, h: GH});
  const gy = (x, y) => {
    const [d] = gr(x, y);
    if (d > RB + 5)
      return dem2(x, y);
    if (canh.FM && tn(x, y) && !(rN(x, y, 12)?.d < 9))
      return canh.FM(x, y);
    if (d < 50 || tn(x, y))
      return H(x, y);
    return Math.max(H(x, y) - .3, gb(x, y));
  };
  canh.gy = gy;
  const cl = (x, y) => D.cls[Math.floor((y - D.Y0) / D.CS) * D.nx + Math.floor((x - D.X0) / D.CS)] || 'f';
  Object.assign(canh, {LC, PNx, PNy, muot, z0, SU, BAC, zp, wd, sdt, RN, urb, H, GS, gx, gyn, GD, RB, gr, GH, GV, tn, YT, gb, cl});
}
