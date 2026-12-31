// Chỗ đứng của nhà, cây, sân dọc dãy phố trung tâm, theo mét tính từ ngã tư. Hình nhà: street-fronts.js.
import * as T from 'three';
import * as TT from '../../data/street-fronts.js';
import {CAY_NAM, DOAN_NAM, PHO_NAM, PHO_SAU_NAM, SAN_NAM, TRONG_NAM} from '../../data/south-street.js';

// dãy phố trung tâm nối với đoạn dốc phía nam
export const PHO = [...TT.PHO, ...PHO_NAM];
export const PHO_SAU = [...TT.PHO_SAU, ...PHO_SAU_NAM];
const CAY_PHO = [...TT.CAY_PHO, ...CAY_NAM], DOAN_PHO = [...TT.DOAN_PHO, ...DOAN_NAM], DAT_TRONG = [...TT.DAT_TRONG, ...TRONG_NAM];
let SAN_PHO = TT.SAN_PHO; // xepPho thêm các sân viết theo mét dọc đường

// (x, y) → [mét dọc đường từ ngã tư, mét lệch tim đường (đông là dương), chỉ số điểm đường, hướng đường]
function doDuong(D, x, y) {
  let m = 1e9, r = null;
  for (let i = Math.max(1, D.ih - 235); i < D.ih + 180; i++) {
    const [a, b] = D.L[i], [c, d] = D.L[i + 1], u = c - a, v = d - b, l = Math.hypot(u, v), k = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / l / l));
    const e = Math.hypot(a + u * k - x, b + v * k - y);
    if (e < m) {
      m = e;
      r = [(i + k - D.ih) * 4, ((x - a) * v - (y - b) * u) / l, i, Math.atan2(v, u)];
    }
  }
  return r;
}
export const choPho = (D, s, t) => {
  const f = D.ih + s / 4, i = Math.floor(f), k = f - i, [a, b] = D.L[i], [c, d] = D.L[i + 1], u = c - a, v = d - b, l = Math.hypot(u, v);
  return {x: a + u * k + t * v / l, y: b + v * k - t * u / l, a: Math.atan2(v, u), i: Math.round(f)};
};

export function xepPho(D) {
  const moi = [];
  SAN_PHO = [...TT.SAN_PHO, ...SAN_NAM.flatMap(([a, b, c, d]) => { // chia khúc 6 m cho sân ôm đúng khúc cong
    const n = Math.ceil((b - a) / 6), goc = (s, t) => { const q = choPho(D, s, t); return [q.x, q.y]; };
    return Array.from({length: n}, (_, i) => { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n; return [goc(u, c), goc(v, c), goc(v, d), goc(u, d)]; });
  })];
  for (const e of PHO) {
    const w = e.s[1] - e.s[0], t = e.t + e.d / 2, c = choPho(D, (e.s[0] + e.s[1]) / 2, e.p * t);
    moi.push({...c, w, d: e.d, k: 'grey', r: t, sd: e.p, fr: 1, that: e});
  }
  for (const e of PHO_SAU) {
    const c = e.x === undefined ? choPho(D, e.s, e.p * (e.t + e.d / 2)) : {x: e.x, y: e.y, a: e.a * Math.PI / 180, i: doDuong(D, e.x, e.y)[2]};
    if (e.mat) // quay mặt trước ra đường
      c.a += Math.PI;
    moi.push({...c, w: e.w, d: e.d, k: 'grey', r: Math.abs(doDuong(D, c.x, c.y)[1]), sd: e.p, fr: 0, that: e});
  }
  const trong = (b, n, le) => { // tâm nhà b nằm trong hình nhà n nới thêm le mét
    const u = b.x - n.x, v = b.y - n.y, c = Math.cos(n.a), s = Math.sin(n.a);
    return Math.abs(u * c + v * s) < n.w / 2 + le && Math.abs(v * c - u * s) < n.d / 2 + le;
  };
  D.b = D.b.filter(b => {
    if (b.that)
      return false;
    if (b.lam || b.y - D.PN[1] > 690 || b.y - D.PN[1] < -925 || Math.abs(b.x - D.PN[0]) > 260)
      return true;
    const [s, t] = doDuong(D, b.x, b.y), p = t < 0 ? -1 : 1;
    if (b.fr && DOAN_PHO.some(q => q[0] == p && s > q[1] && s < q[2]) || DAT_TRONG.some(q => q[0] == p && s > q[1] && s < q[2] && Math.abs(t) < q[3]))
      return false;
    return !moi.some(n => trong(b, n, 1.5) || trong(n, b, 0));
  }).concat(moi);
}

// chỉ số điểm đường nằm trong đoạn phố đã có cây và nhà theo ảnh
export const trongPho = (D, i) => i > D.ih - 58 && i < D.ih + 82 || DOAN_NAM.some(q => i > D.ih + q[1] / 4 && i < D.ih + q[2] / 4);

// chỗ là sân bê tông: không cỏ, không cây tự mọc
export const trongSan = (x, y) => SAN_PHO.some(Q => {
  let c = false;
  for (let i = 0, j = 3; i < 4; j = i++) {
    const [a, b] = Q[i], [d, e] = Q[j];
    if (b > y != e > y && x < (d - a) * (y - b) / (e - b) + a)
      c = !c;
  }
  return c;
});

export function cayPho(canh, trong) {
  const {D, gy} = canh;
  for (const [s, t, h, r] of CAY_PHO) {
    const {x, y, i} = choPho(D, s, t);
    trong('A', i, x, y, gy(x, y) - .1, h, r);
  }
}

// Sân bê tông, sân đá của các khu đất lớn
export function sanPho(canh) {
  const {M, DP, geo, gy, rN} = canh, m = M('#d2cbbd', {side: T.DoubleSide, map: DP.btong.map, roughness: .95});
  for (const [a, b, c, d] of SAN_PHO) {
    const dai = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(Math.max(dai(a, b), dai(d, c)) / 3), k = Math.ceil(Math.max(dai(a, d), dai(b, c)) / 3), v = [], u = [], id = [];
    for (let j = 0; j <= k; j++)
      for (let i = 0; i <= n; i++) {
        const p = i / n, q = j / k, f = e => (a[e] * (1 - p) + b[e] * p) * (1 - q) + (d[e] * (1 - p) + c[e] * p) * q, x = f(0), y = f(1), r = rN(x, y, 12);
        v.push(x, r && r.d < 5.4 ? r.h - .1 : gy(x, y) + .19, -y);
        u.push(x / 6, y / 6);
        if (i < n && j < k) {
          const s = j * (n + 1) + i;
          id.push(s, s + n + 1, s + 1, s + 1, s + n + 1, s + n + 2);
        }
      }
    geo(v, u, id, m);
  }
}
