// Ba siêu xe thể thao mui trần của khu đấu súng. Hình tự nghĩ ra, không theo nhãn hiệu nào, biển số để trống.
// Thân xe là một mặt cong liền: mỗi vị trí z (dọc xe) có một mặt cắt ngang đi qua bảy điểm, các điểm đổi êm theo z.
// Khung xe như car-models.js: z tới trước, x sang trái, y lên, gốc ở mặt đất giữa xe.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new T.Vector3(x, y, z), kep = (x, a, b) => x < a ? a : x > b ? b : x, em = x => (x = kep(x, 0, 1), x * x * (3 - 2 * x));
const THAN = '#141517', DEN = '#0c0d0e', THEP = '#aeb3b7', SANG = '#fffdf2', DO = '#ff2a1c';
const DUOI = .355, BK = .352; // bán kính hốc bánh thêm vào, bán kính bánh

// đường cong êm qua các mốc [[z, giá trị]...], không vọt quá mốc
const cong = q => {
  q = [...q].sort((a, b) => a[0] - b[0]);
  const n = q.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((q[i + 1][1] - q[i][1]) / (q[i + 1][0] - q[i][0]));
  for (let i = 0; i < n; i++) m.push(i == 0 ? d[0] : i == n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return z => {
    if (z <= q[0][0]) return q[0][1];
    if (z >= q[n - 1][0]) return q[n - 1][1];
    let i = 0;
    while (z > q[i + 1][0]) i++;
    const h = q[i + 1][0] - q[i][0], t = (z - q[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * q[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * q[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
};

const DOAN = 5; // số ô giữa hai điểm của mặt cắt
export function dungSieuXe(K, q, k) {
  const {mau, phu, banh: [bx, zt, zs, r]} = q, L2 = q.dai / 2, R = r + .055;
  const W = cong(q.W), F = cong(q.F), H = cong(q.H), [k0, k1, kw] = q.khoang, km = (k0 + k1) / 2, kd = (k1 - k0) / 2;
  // mép khoang lái: bo tròn hai đầu, ngoài khoang thì là nếp nổi mờ trên nắp
  const xc = z => {
    const t = Math.abs(z - km) / kd;
    return Math.min(W(z) * .70, t < 1 ? kw * Math.max(.60, (1 - Math.max(0, (t - .72) / .28) ** 2.4 * .40)) : kw * .60 + (t - 1) * .10);
  };
  const hocY = z => { // mép dưới của sườn xe, vòng lên ôm bánh
    let y = q.san + .02 + .10 * em((Math.abs(z) - L2 + .42) / .42);
    for (const c of [zt, zs]) {
      const d = Math.abs(z - c);
      if (d < R) y = Math.max(y, r + Math.sqrt(R * R - d * d));
    }
    return y;
  };
  const catNgang = new Map();
  const cat = z => { // bảy điểm của mặt cắt, từ gầm lên giữa nắp
    const khoa = Math.round(z * 1e4);
    if (catNgang.has(khoa)) return catNgang.get(khoa);
    const w = W(z), f = F(z), h = H(z), b = hocY(z), x = xc(z), day = Math.max(f, h);
    const ym = Math.max(b + .015, Math.min(.50, f - .10)), y2 = Math.max(ym + .015, ym + (f - ym) * .62), e = f + (h - f) * .45;
    const eo = .055 * em(1 - Math.abs(z - (zt + zs) / 2 - .05) / .72); // eo giữa hai bánh
    const c = new T.CatmullRomCurve3([V(w - .05 - eo * .2, b, 0), V(w - eo, ym, 0), V(w - .022 - eo * .4, y2, 0), V(w * .885, f, 0), V(x, Math.min(e, day), 0), V(x * .5, f + (h - f) * .86, 0), V(0, h, 0)], false, 'centripetal');
    catNgang.set(khoa, c);
    return c;
  };
  const D = (u, z) => { const p = cat(z).getPoint(kep(u, 0, 1)); p.z = z; return p; }; // điểm trên mặt xe: u 0 (gầm) .. 1 (giữa nắp)
  const phap = (u, z) => {
    const a = D(Math.min(1, u + .004), z).sub(D(Math.max(0, u - .004), z)), b = D(u, z + .004).sub(D(u, z - .004));
    return a.cross(b).normalize();
  };

  // ---- vỏ xe
  const zz = new Set([k0, k1, -L2, L2]);
  for (let i = 0; i <= 96; i++) zz.add(-L2 + q.dai * i / 96);
  for (const c of [zt, zs]) for (let i = 0; i <= 26; i++) zz.add(c - Math.cos(i / 26 * Math.PI) * R);
  const Z = [...zz].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > .004 || z == k0 || z == k1), M = 6 * DOAN, P = [], I = [];
  for (const z of Z)
    for (let i = -M; i <= M; i++) {
      const p = D(1 - Math.abs(i) / M, z);
      P.push(i < 0 ? -p.x : p.x, p.y, z);
    }
  const c = 2 * M + 1;
  for (let a = 0; a < Z.length - 1; a++)
    for (let i = 0; i < 2 * M; i++) {
      const j = Math.abs(i + .5 - M), trong = Z[a] >= k0 - 1e-6 && Z[a + 1] <= k1 + 1e-6 && j < 2 * DOAN;
      if (trong) continue; // khoang lái để hở
      const o = a * c + i;
      I.push(o, o + c, o + 1, o + 1, o + c, o + c + 1);
    }
  const vo = new T.BufferGeometry();
  vo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  vo.setIndex(I);
  vo.computeVertexNormals();
  K.them('son', vo, mau);
  // bịt mũi và đuôi
  for (const s of [1, -1]) {
    const z = s * L2, A = [], t = V(0, (hocY(z) + H(z)) / 2, z);
    for (let i = -M; i < M; i++) {
      const p = D(1 - Math.abs(i) / M, z), g = D(1 - Math.abs(i + 1) / M, z);
      if (i < 0) p.x *= -1;
      if (i + 1 < 0) g.x *= -1;
      A.push(t, p, g, t, g, p);
    }
    const y0 = hocY(z), a = V(-W(z) + .05, y0, z), b = V(W(z) - .05, y0, z);
    A.push(t, b, a, t, a, b);
    const g = new T.BufferGeometry().setFromPoints(A);
    g.computeVertexNormals();
    K.them('mo', g, THAN);
  }
  // miếng ốp nằm sát mặt xe: u(t), z(t) chạy trên lưới n x m, nổi lên `noi`
  const op = (loai, fu, mauOp, noi = .004, n = 14, m = 6, hai = true) => {
    for (const s of hai ? [1, -1] : [1]) {
      const A = [], B = [];
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= m; j++) {
          const [u, z] = fu(i / n, j / m), p = D(u, z).addScaledVector(phap(u, z), noi);
          A.push(s * p.x, p.y, p.z);
        }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const o = i * (m + 1) + j, x = [o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1];
          B.push(...x, ...x.slice().reverse());
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(A, 3));
      g.setIndex(B.slice());
      // pháp tuyến lấy thẳng từ mặt xe
      const N = [];
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [u, z] = fu(i / n, j / m), e = phap(u, z); N.push(s * e.x, e.y, e.z); }
      g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      K.them(loai, g, mauOp);
    }
  };
  // tứ giác trên mặt xe: bốn góc [u, z]
  const gocOp = (loai, a, b, d, e, mauOp, noi, hai) => op(loai, (s, t) => [0, 1].map(i => (a[i] * (1 - s) + b[i] * s) * (1 - t) + (e[i] * (1 - s) + d[i] * s) * t), mauOp, noi, 12, 6, hai);

  // ---- hốc bánh, sàn, tấm chắn gầm
  K.hop('mo', 1.30, .10, q.dai - .5, DEN, 0, q.san + .06, 0, .02);
  for (const z of [zt, zs]) {
    const g = new T.CylinderGeometry(R + .004, R + .004, .46, 26, 1, true, 0, Math.PI);
    g.rotateZ(Math.PI / 2);
    g.rotateX(Math.PI / 2 * -1);
    K.doi(s => { const e = g.clone(); e.scale(-1, 1, 1); K.them('mo', e, DEN, s * (W(z) - .30), r, z); K.hop('mo', .03, .62, .80, DEN, s * (W(z) - .52), r + .06, z, 0); });
  }
  // cánh lườn và lưỡi gió trước theo hình xe nhìn từ trên
  const vien_ = (z0, z1, ra_, vao, y, day, mauV) => {
    const h = new T.Shape(), n = 16, X = z => W(z) + ra_;
    for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; i ? h.lineTo(X(z), z) : h.moveTo(X(z), z); }
    for (let i = n; i >= 0; i--) { const z = z0 + (z1 - z0) * i / n; h.lineTo(vao == null ? -X(z) : W(z) - vao, z); }
    const g = new T.ExtrudeGeometry(h, {depth: day, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1});
    g.rotateX(Math.PI / 2);
    if (vao != null) { const e = g.clone(); e.scale(-1, 1, 1); const ix = e.attributes.position; for (let i = 0; i < ix.count; i += 3) for (let a = 0; a < 3; a++) { const t = ix.array[i * 3 + a]; ix.array[i * 3 + a] = ix.array[i * 3 + 3 + a]; ix.array[i * 3 + 3 + a] = t; } e.computeVertexNormals(); K.them('mo', e, mauV, 0, y, 0); }
    K.them('mo', g, mauV, 0, y, 0);
  };
  vien_(L2 - .42, L2 + .035, .015, null, q.san + .035, .022, THAN);
  vien_(zs + R + .03, zt - R - .03, .02, .16, q.san + .06, .05, THAN);

  // ---- khoang lái: vách trong, sàn, táp lô, ghế
  {
    const A = [], n = 40, noi = 2 / 3;
    for (const s of [1, -1])
      for (let i = 0; i < n; i++) {
        const z = k0 + (k1 - k0) * i / n, y = k0 + (k1 - k0) * (i + 1) / n, a = D(noi, z), b = D(noi, y), e = V(a.x - .05, .30, z), f = V(b.x - .05, .30, y);
        for (const p of [a, b, e, f]) p.x *= s;
        A.push(a, b, e, b, f, e, e, b, a, e, f, b);
      }
    for (const z of [k0, k1]) for (let i = 0; i < 2 * DOAN; i++) {
      const u = noi + i / M, a = D(u, z), b = D(u + 1 / M, z);
      for (const s of [1, -1]) { const g = [V(s * a.x, a.y, z), V(s * b.x, b.y, z), V(s * a.x, .30, z), V(s * b.x, .30, z)]; A.push(g[0], g[1], g[2], g[1], g[3], g[2], g[2], g[1], g[0], g[2], g[3], g[1]); }
    }
    const g = new T.BufferGeometry().setFromPoints(A);
    g.computeVertexNormals();
    K.them('mo', g, '#1c1d20');
    K.hop('mo', kw * 2, .04, k1 - k0, '#19191b', 0, .28, km, 0);
    // viền da quanh mép khoang
    const vong = [];
    for (let i = 0; i <= n; i++) vong.push(D(noi, k0 + (k1 - k0) * i / n));
    K.doi(s => K.them('mo', new T.TubeGeometry(new T.CatmullRomCurve3(vong.map(p => V(s * p.x, p.y + .004, p.z))), 48, .014, 6), DEN));
    const [gx, gy, gz] = q.ghe[0], hong = gy + .42;
    K.hop('mo', kw * 2 - .16, .20, .30, '#202124', 0, D(1, k1).y - .10, k1 - .15, .08, .12);
    K.hop('mo', .34, .10, .12, DEN, gx, D(1, k1).y + .005, k1 - .26, .04, .2);
    K.hop('mo', .20, .13, .02, '#2f6f86', 0, D(1, k1).y - .06, k1 - .31, .01, -.35); // màn hình
    K.hop('mo', .20, .20, k1 - k0 - .35, '#202124', 0, .42, km + .02, .05); // yên giữa
    K.doi(s => { // ghế ôm lưng
      const mg = k == 'bao' ? '#8a4a26' : k == 'lua' ? '#26272a' : '#1b1c1e';
      K.hop('mo', .46, .12, .50, mg, s * gx, hong - .10, gz + .08, .05, -.12);
      K.hop('mo', .44, .62, .11, mg, s * gx, hong + .22, gz - .24, .05, -.24);
      K.hop('mo', .09, .54, .16, mg, s * (gx + .20), hong + .18, gz - .18, .04, -.24);
      K.hop('mo', .09, .54, .16, mg, s * (gx - .20), hong + .18, gz - .18, .04, -.24);
      K.hop('mo', .26, .17, .09, mg, s * gx, hong + .60, gz - .34, .04, -.2);
      K.hop('mo', .05, .58, .115, phu, s * gx, hong + .22, gz - .236, .02, -.24); // sọc giữa lưng ghế
    });
    K.vanh('mo', .165, .018, DEN, gx, q.lai[0], q.lai[1], -.38);
    K.ong('mo', V(gx, q.lai[0], q.lai[1]), V(gx, q.lai[0] - .10, k1 - .15), .025, DEN);
    K.hop('mo', .30, .035, .025, THAN, gx, q.lai[0], q.lai[1], .01, -.38);
  }
  // ---- kính chắn gió cong, viền đen
  {
    const [z0, y0, z1, y1] = q.kinh, n = 16, A = [], x0 = xc(k1) + .10, x1 = kw * .88, tren = [], duoi = [];
    const diem = (t, h) => { const a = t * 1.0, x = (x0 + (x1 - x0) * h) * a, lui = a * a * (.30 - .06 * h); return V(x, y0 + (y1 - y0) * h - .05 * a * a * h, z0 + (z1 - z0) * h - lui); };
    for (let i = -n; i < n; i++) for (let j = 0; j < 5; j++) {
      const a = diem(i / n, j / 5), b = diem((i + 1) / n, j / 5), d = diem((i + 1) / n, (j + 1) / 5), e = diem(i / n, (j + 1) / 5);
      A.push(a, b, d, a, d, e);
    }
    const g = new T.BufferGeometry().setFromPoints(A);
    g.computeVertexNormals();
    K.them('kinh', g, '#8fb0bd');
    for (let i = -n; i <= n; i++) { tren.push(diem(i / n, 1)); duoi.push(diem(i / n, -.03)); }
    K.them('mo', new T.TubeGeometry(new T.CatmullRomCurve3(tren), 40, .016, 7), DEN);
    K.them('mo', new T.TubeGeometry(new T.CatmullRomCurve3(duoi), 40, .020, 6), DEN);
    for (const s of [1, -1]) K.ong('mo', diem(s, -.03), diem(s, 1), .019, DEN);
    // gương trên chân mảnh
    const g0 = diem(1, .05);
    K.doi(s => {
      K.ong('mo', V(s * g0.x, g0.y, g0.z), V(s * (g0.x + .24), g0.y + .10, g0.z + .02), .012, DEN);
      const e = new T.SphereGeometry(1, 14, 10); e.scale(.115, .062, .075);
      K.them('son', e, mau, s * (g0.x + .30), g0.y + .12, g0.z + .03);
      K.hop('mo', .17, .085, .01, '#93a9b5', s * (g0.x + .30), g0.y + .12, g0.z - .038, .004);
    });
  }
  // hai bướu gió sau tựa đầu, thon dần về đuôi
  const buou = (x, dai_, cao_, rong_, mauB) => K.doi(s => {
    const y = H(k0), g = new T.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i), sau = z < 0;
      p.setXYZ(i, p.getX(i) * rong_ * (sau ? 1 + z * .35 : 1), p.getY(i) * cao_, sau ? z * dai_ : z * .10);
    }
    g.computeVertexNormals();
    K.them('son', g, mauB, s * x, y - .045, k0 - .09, -.055);
  });

  const zM = L2, yM = H(zM), den = (a, b, d, e, noi = .006) => { gocOp('mo', a, b, d, e, DEN, noi); };
  const ledTrai = (Q, day, mauL, noi = .012) => { // dải đèn mảnh chạy trên mặt xe qua các mốc [u, z]
    K.doi(s => K.them('den', new T.TubeGeometry(new T.CatmullRomCurve3(Q.map(([u, z]) => { const p = D(u, z).addScaledVector(phap(u, z), noi); return V(s * p.x, p.y, p.z); })), 24, day, 6), mauL));
  };
  const ongXa = (x, y, r0, vuong) => K.doi(s => { vuong ? K.hop('mo', r0 * 2.4, r0 * 1.3, .12, THEP, s * x, y, -L2 - .01, .02) : K.dia('mo', r0, .14, THEP, s * x, y, -L2 - .02, 'z', 22); vuong ? K.hop('mo', r0 * 2, r0 * .9, .125, DEN, s * x, y, -L2 - .012, .015) : K.dia('mo', r0 * .8, .145, DEN, s * x, y, -L2 - .022, 'z', 22); });
  const khuech = (n, sau) => { // cánh khuếch tán dưới đuôi
    K.hop('mo', W(-L2) * 1.7, .03, .40, THAN, 0, q.san + .12, -L2 + .12, .01, .25);
    for (let i = 0; i < n; i++) K.hop('mo', .018, .15, .42, THAN, (i / (n - 1) - .5) * W(-L2) * 1.5, q.san + .10, -L2 + .10 - sau, .005, .15);
  };
  const canh = (z, y, rong_, sau, mauC, chanX) => { // cánh gió sau
    const h = new T.Shape();
    h.moveTo(-.5 * sau, 0); h.quadraticCurveTo(-.1 * sau, -.045, .5 * sau, -.012); h.quadraticCurveTo(.1 * sau, .018, -.5 * sau, .012);
    const g = new T.ExtrudeGeometry(h, {depth: rong_, bevelEnabled: false, curveSegments: 10});
    g.translate(0, 0, -rong_ / 2);
    g.rotateY(-Math.PI / 2);
    K.them('mo', g, mauC, 0, y, z, .10);
    K.doi(s => {
      K.hop('mo', .018, .17, sau * 1.15, mauC, s * rong_ / 2, y - .015, z, .006);
      const d = H(z) - .02;
      K.hop('mo', .022, y - d, .15, THAN, s * chanX, (y + d) / 2, z + .04, .006, .22);
    });
  };
  const bien = (yt, ys) => { K.hop('mo', .44, .10, .012, '#eceee9', 0, yt, L2 + .012, .004); K.hop('mo', .32, .16, .012, '#eceee9', 0, ys, -L2 - .012, .004); };

  if (k == 'lua') { // xe máy giữa, dáng nêm, hốc gió to trước bánh sau
    buou(.36, .95, .15, .24, mau);
    // hốc gió hông khoét sâu
    den([.12, -.30], [.12, -.86], [.44, -.90], [.38, -.12]);
    gocOp('son', [.24, -.34], [.24, -.84], [.27, -.85], [.27, -.28], mau, .022);
    // đèn trước hình lưỡi kiếm
    den([.50, 1.62], [.42, 2.06], [.60, 2.10], [.60, 1.70]);
    ledTrai([[.53, 1.66], [.50, 1.86], [.46, 2.05]], .010, SANG);
    ledTrai([[.56, 1.98], [.50, 2.05], [.46, 2.05]], .009, SANG);
    // hai khe gió trên nắp
    gocOp('mo', [.72, 1.28], [.70, 1.58], [.86, 1.66], [.88, 1.36], DEN, .005);
    // miệng gió mũi
    K.doi(s => { K.hop('mo', .42, .15, .06, DEN, s * .34, .335, L2 - .02, .03); K.hop('mo', .40, .015, .065, THAN, s * .34, .335, L2 - .012, 0); });
    // nắp máy sau: khe chớp
    for (let i = 0; i < 6; i++) { const z = -1.18 - i * .13; op('mo', (s, t) => [.82 + .18 * s, z - .055 * t], DEN, .006, 8, 2); }
    ledTrai([[.60, -L2 + .05], [.52, -L2 + .035], [.42, -L2 + .03]], .016, DO);
    K.hop('den', 1.16, .020, .02, DO, 0, .74, -L2 - .012, .006);
    ongXa(.17, .50, .062);
    khuech(7, .05);
    // cánh đuôi liền thân
    op('mo', (s, t) => [.52 + .48 * s, -L2 + .16 - .15 * t], THAN, .030, 18, 3);
    bien(.225, .60);
  }
  if (k == 'bao') { // mũi dài, dáng cổ điển, đèn bầu dục
    buou(.36, .80, .13, .22, mau);
    const T_ = new T.SphereGeometry(1, 22, 14);
    K.doi(s => {
      // đèn trước: chóa tối, vành sáng, bóng tròn, nằm nghiêng theo mặt vè
      const p = D(.50, 2.0), h = phap(.50, 2.0), xoay = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), V(s * h.x * .75, h.y * .75, h.z + .45).normalize());
      const gan = (loai, g, mauG, noi) => { g.applyQuaternion(xoay); const d = V(0, 0, noi).applyQuaternion(xoay); K.them(loai, g, mauG, s * p.x + d.x, p.y + d.y - .02, p.z + d.z); };
      gan('mo', new T.SphereGeometry(1, 28, 14).scale(.135, .150, .055), '#1d2024', -.005);
      gan('mo', new T.TorusGeometry(.128, .010, 8, 32).scale(1, 1.11, 1), THEP, .018);
      gan('den', new T.TorusGeometry(.090, .010, 8, 28), SANG, .046);
      gan('den', new T.SphereGeometry(1, 18, 10).scale(.045, .045, .022), SANG, .048);
      // đèn hậu tròn đôi
      for (const [x, y] of [[.50, .60], [.34, .60]]) { K.vanh('den', .055, .013, DO, s * x, y, -L2 - .006); K.dia('den', .022, .02, DO, s * x, y, -L2 - .006, 'z', 14); }
      K.ong('mo', V(s * .30, .30, L2 + .01), V(s * .05, .30, L2 + .03), .010, THEP);
    });
    // lưới tản nhiệt miệng cá
    const g = T_.clone(); g.scale(.44, .115, .07);
    K.them('mo', g, DEN, 0, .37, L2 - .03);
    K.them('mo', new T.TorusGeometry(1, .035, 8, 40).scale(.44, .115, .4), THEP, 0, .37, L2 + .005);
    for (let i = -5; i <= 5; i++) K.hop('mo', .010, .20 * Math.sqrt(1 - (i / 6) ** 2), .02, '#5f6468', i * .072, .37, L2 + .035, 0);
    // hai sọc trắng chạy dọc thân
    for (const [a, b] of [[k1 + .24, L2 - .03], [-L2 + .02, k0 - .12]]) op('mo', (s, t) => [.90 + .055 * t, a + (b - a) * s], phu, .005, 60, 2);
    // mang gió sau bánh trước
    den([.18, .88], [.18, .66], [.42, .56], [.42, .90]);
    for (const z of [.68, .76, .84]) gocOp('mo', [.20, z], [.20, z - .02], [.40, z - .06], [.40, z - .04], THEP, .012);
    op('mo', (s, t) => [.86 + .10 * t, 1.22 + .20 * s], DEN, .005, 6, 3);
    // đuôi vịt
    op('son', (s, t) => [.50 + .50 * s, -L2 + .22 - .20 * t], mau, .034, 18, 3);
    ongXa(.50, .36, .05);
    K.doi(s => K.dia('mo', .05, .14, THEP, s * .38, .36, -L2 - .02, 'z', 20));
    khuech(5, .02);
    bien(.215, .44);
  }
  if (k == 'set') { // xe đường đua: mũi thấp, vè tách khối, cánh to, vây lưng
    buou(.35, 1.15, .13, .20, phu);
    // mảng đen ở eo xe, sọc cam
    den([.06, .72], [.06, -.72], [.42, -.80], [.46, .60]);
    gocOp('son', [.14, .56], [.14, -.62], [.18, -.64], [.18, .52], phu, .020);
    den([.52, -.18], [.52, -.74], [.64, -.80], [.62, -.26]);
    // đèn bốn vạch mảnh
    den([.44, 1.92], [.42, 2.20], [.62, 2.20], [.60, 1.84]);
    for (let i = 0; i < 3; i++) ledTrai([[.46 + i * .05, 2.17], [.48 + i * .045, 1.98 - i * .02]], .009, SANG);
    // lỗ thoát gió trên vè
    for (const z of [1.26, 1.36, 1.46]) op('mo', (s, t) => [.47 + .13 * s, z + .045 * t], DEN, .006, 6, 2);
    // sống giữa nắp màu cam
    op('mo', (s, t) => [.93 + .07 * t, k1 + .22 + (L2 - k1 - .30) * s], phu, .005, 40, 2);
    K.hop('mo', 1.20, .13, .06, DEN, 0, .275, L2 - .02, .03);
    for (const x of [-.40, 0, .40]) K.hop('mo', .016, .13, .07, THAN, x, .275, L2 - .01, 0);
    K.doi(s => { for (const [y, z] of [[.40, 2.12], [.52, 2.02]]) K.hop('mo', .17, .012, .20, THAN, s * (W(z) + .035), y, z, .004, .12, 0, s * .2); }); // vây mũi
    for (let i = 0; i < 5; i++) { const z = -1.30 - i * .15; op('mo', (s, t) => [.80 + .20 * s, z - .07 * t], DEN, .006, 8, 2); }
    // vây lưng
    K.tam('mo', [[-.86, .93], [-1.25, 1.10], [-2.20, 1.14], [-2.26, .76]], .022, THAN, 0, .004);
    canh(-L2 + .08, 1.21, 1.82, .34, THAN, .52);
    K.hop('mo', .36, .015, .30, phu, 0, 1.232, -L2 + .08, .004, .10);
    ledTrai([[.60, -L2 + .03], [.44, -L2 + .03], [.30, -L2 + .03], [.10, -L2 + .03]], .013, DO);
    K.hop('mo', 1.40, .20, .03, DEN, 0, .56, -L2 - .005, .02);
    for (let i = -4; i <= 4; i++) K.hop('mo', .012, .19, .035, '#2c2e31', i * .15, .56, -L2 - .012, 0);
    ongXa(.10, .60, .058, true);
    khuech(9, .10);
    bien(.40, .42);
  }
  void yM;
}

// mâm siêu xe: chấu mảnh, đĩa phanh, kẹp phanh màu. Trục quay là x, mặt ngoài về +x
export function banhSieuXe(K, q, k) {
  const [, , , r, day] = q.banh, h = day / 2;
  const lop = [[r * .74, -h], [r * .93, -h], [r * .99, -h * .80], [r, -h * .5], [r, h * .5], [r * .99, h * .80], [r * .93, h], [r * .74, h]].map(p => new T.Vector2(...p));
  const g = new T.LatheGeometry(lop, 40);
  g.rotateZ(-Math.PI / 2);
  K.them('mo', g, '#19191b');
  K.dia('mo', r * .76, day * .4, '#1f2022', -.03, 0, 0, 'x', 30);
  K.dia('mo', r * .56, .02, '#8f9497', h * .30, 0, 0, 'x', 30); // đĩa phanh
  K.vanh('mo', r * .745, .014, q.mam, h * .92, 0, 0, 0, Math.PI / 2);
  K.vanh('mo', r * .70, .020, q.mam, h * .70, 0, 0, 0, Math.PI / 2);
  const chau = (n, rong, lech, dau) => {
    for (let i = 0; i < n; i++) {
      const e = new RoundedBoxGeometry(.022, r * .60, rong, 1, .006);
      e.rotateX(lech);
      e.translate(0, r * .41, 0);
      e.rotateZ(-.10);
      e.translate(h * .82, 0, 0);
      e.rotateX(i / n * Math.PI * 2 + dau);
      K.them('mo', e, q.mam);
    }
  };
  if (k == 'lua') { chau(5, .030, .13, .10); chau(5, .030, -.13, -.10); }
  else if (k == 'bao') chau(14, .016, .0, 0);
  else { chau(7, .026, .38, 0); K.vanh('mo', r * .745, .008, q.phu, h * .99, 0, 0, 0, Math.PI / 2); }
  K.dia('mo', r * .17, .05, q.mam, h * .80, 0, 0, 'x', 18);
  K.dia('mo', r * .10, .055, k == 'set' ? q.phu : '#2a2b2d', h * .82, 0, 0, 'x', 6);
}
