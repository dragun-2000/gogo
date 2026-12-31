// Các cảnh quay của phim. Mỗi cảnh: dai (giây), sang (light.mjs), quay(k) đặt đạo cụ rồi trả hàm máy quay t → {e, l, f} với e, l = [x, y, z tuyệt đối].
import * as T from 'three';
import {CAU_DO, sanVuon} from '../../src/data/doanh-thu-garden.js';

const {em} = PHIMTRUONG, c = (x, y) => PHIM.dat(x, y), tm = G.tran.thacMay, c2 = tm.c2;
const LC = [c2.LC[0] + tm.dx, c2.LC[1] + tm.dy], z0 = c2.z0; // tâm khu Thác Mây; mặt nước chân cầu
const Q = (X, Y, h = 0) => [LC[0] + X, LC[1] + Y, c(LC[0] + X, LC[1] + Y) + h];
// điểm trên dòng suối: d mét ngược dòng, lệch t mét, cao h trên mặt nước
const S = (d, t = 0, h = 0) => {
  const {p, d: D} = c2.SU;
  let i = D.findIndex(v => v > d);
  i = i < 1 ? (i < 0 ? p.length - 1 : 1) : i;
  const a = p[i - 1], b = p[i], u = (d - D[i - 1]) / (D[i] - D[i - 1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [LC[0] + a[0] + (b[0] - a[0]) * u + (b[1] - a[1]) / l * t, LC[1] + a[1] + (b[1] - a[1]) * u - (b[0] - a[0]) / l * t, c2.zp(d) + h];
};
const D = (x, y, h) => [x, y, c(x, y) + h];
const noi = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// đường cong mềm qua các điểm, u 0..1; em: vào ra êm
const cong = (P, u) => {
  if (P.length == 1) return P[0];
  if (P.length == 2) return noi(P[0], P[1], u);
  return new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p)), false, 'centripetal').getPoint(Math.min(1, Math.max(0, u))).toArray();
};
const nhe = u => u + (em(u) - u) * .45; // gần như đều, chỉ êm ở hai đầu
const may = (dai, E, L, f0, f1 = f0) => t => { const u = nhe(t / dai); return {e: cong(E, u), l: cong(L, u), f: f0 + (f1 - f0) * u}; };
const BUOC = [19, 25, 31, 37, 43, 49, 55, 62, 70]; // chín bậc thác

export const CANH = {
  nui: {dai: 10, sang: 'binhminh', tam: 260, quay({PT}) {
    PT.suong([[-7500, 6500, 95, 420, .5], [-7350, 6750, 80, 380, .45], [-7750, 6750, 90, 460, .5], [-7200, 6350, 110, 360, .4], [-7900, 7100, 150, 520, .45], [-7050, 6600, 120, 420, .35], [-8100, 6700, 120, 560, .45], [-7600, 7200, 170, 520, .35], [-7420, 6420, 70, 300, .5]].map(q => [q[0], q[1], c(q[0], q[1]) + q[2] * .85, q[3], q[4] * 1.15]), '#ffd9b8', 5);
    const a = D(-7080, 6240, 210), b = D(-7420, 6620, 190);
    PT.co([a[0] - 60, a[1] + 60, a[2] - 22], [b[0] - 120, b[1] + 330, b[2] - 30], 10, 13, 1.5);
    return may(10, [D(-6960, 6060, 300), D(-7120, 6230, 262)], [D(-7560, 6900, 60), D(-7680, 7000, 60)], 46, 42);
  }},
  song: {dai: 6, sang: 'binhminh', tam: 120, quay({PT}) {
    PT.suong([[1700, -1010, 10, 130, .5], [1560, -1090, 14, 160, .45], [1800, -960, 16, 180, .4], [1620, -900, 22, 220, .35], [1450, -1130, 16, 200, .45], [1850, -1080, 9, 110, .35], [1300, -1150, 26, 300, .4]].map(q => [q[0], q[1], c(q[0], q[1]) + q[2], q[3], q[4]]), '#ffe2c4', 1.6);
    PT.co([1853, -1385, c(1838, -1140) + 8], [1800, -1060, c(1838, -1140) + 24], 6, 11, 1.1);
    return may(6, [D(1862, -1420, 7), D(1858, -1350, 8), D(1850, -1255, 11)], [D(1846, -1180, 6), D(1834, -1110, 5), D(1790, -1045, 4)], 44, 48);
  }},
  nhasan: {dai: 7, sang: 'chieu', quay({PT}) {
    PT.suong([[...Q(-26, -22, 5), 26, .3], [...Q(-4, -30, 3), 18, .25]], '#ffe0bd', .5);
    for (const [x, y, v, h] of [[-9, -46, .9, -.55], [-10.2, -47.2, .9, -.55]])
      PT.nguoi('xanh-nu', t => { const X = x + Math.sin(h) * v * t, Y = y + Math.cos(h) * v * t, q = Q(X, Y, .36); return {x: q[0], y: q[1], z: q[2], huong: h, v}; });
    return may(7, [Q(-6.4, -51, 2.2), Q(-7.2, -51.2, 3.4), Q(-8, -51.4, 5)], [Q(-15, -36, 3.2), Q(-17, -33, 4)], 50);
  }},
  tienxuong: {dai: 9, sang: 'dem', quay({PT}) {
    PT.tien((i, t) => {
      const u = em((t - .3 - i * .22) / 7.4), g = i / 9 * 6.283 + t * .9, r = 26 * (1 - u) + 3.4, dich = S(30 + i * 3, 0, 3.4 + i * .25);
      const xa = S(64, -14, 74);
      return [xa[0] + (dich[0] - xa[0]) * u + Math.cos(g) * r, xa[1] + (dich[1] - xa[1]) * u + Math.sin(g) * r, xa[2] + (dich[2] - xa[2]) * u ** .82 + Math.sin(t * 1.3 + i) * 1.1, em((t - i * .2) / 1.2)];
    });
    PT.suong([[...S(34, 0, 2), 16, .12], [...S(50, 3, 3), 20, .12], [...S(66, 0, 4), 24, .12]], '#9fb9ff', .5);
    return may(9, [S(17, -1.2, 4.6), S(19, -.6, 4.4)], [S(60, -4, 17), S(52, -2, 9), S(42, 0, 3)], 60, 52);
  }},
  dauchan: {dai: 11, sang: 'dem', quay({PT}) {
    const MAU = ['#ffe3a0', '#a9dcff', '#ffc2dc', '#c8ffd4', '#fff0c0', '#c3c9ff', '#ffd2a6', '#b8fff0', '#ffd6ee'], cham = i => .7 + i * .62;
    const cho_ = i => S(BUOC[i] - 1.1, [-1, 1.6, -2, 2, -1.4, 1.8, -1.6, 1.2, 0][i], .3);
    PT.vong(BUOC.map((d, i) => [...cho_(i), cham(i), MAU[i]]));
    PT.tien((i, t) => {
      const b = cho_(i), g = i * .7 + t * 1.2, u = em((t - cham(i) + 1.6) / 1.6), bay = em((t - 8 - i * .1) / 2.9);
      return [b[0] + Math.cos(g) * (5 * (1 - u) + 9 * bay), b[1] + Math.sin(g) * (5 * (1 - u) + 9 * bay), b[2] + .4 + 7 * (1 - u) + 60 * bay * bay, 1 - em((t - 10) / 1)];
    });
    PT.suong([[...S(30, 0, 1.6), 14, .1], [...S(48, 3, 3), 18, .1], [...S(66, 0, 4), 22, .1]], '#9fb9ff', .4);
    return may(11, [S(18, 0, 6), S(21, .2, 8), S(22, .2, 9)], [S(40, 0, 1), S(46, 0, 1.5), S(50, 0, 5)], 50, 50);
  }},
  thac: {dai: 10, sang: 'sang', quay({PT}) {
    PT.suong([[...S(24, 3, 1.4), 9, .22], [...S(36, -4, 1.6), 12, .24], [...S(50, 2, 2), 14, .26], [...S(66, 0, 3), 20, .3]], '#fff6e6', .5);
    PT.co(S(30, -20, 26), S(120, 20, 40), 12, 9, .9);
    return may(10, [S(14.5, -1.6, 2.2), S(23, -.6, 4.2), S(35, 0, 8)], [S(30, 0, 2), S(42, 0, 2.4), S(64, 0, 2)], 54, 48);
  }},
  nuoc: {dai: 5, sang: 'sang', quay({PT}) {
    PT.suong([[...S(24.2, 0, .5), 5, .3]], '#ffffff', .3);
    return may(5, [S(20.8, -1.6, 1), S(20.8, 1, 1.25)], [S(25.6, 0, 1), S(25.6, 1.6, 1.2)], 44);
  }},
  guong: {dai: 5, sang: 'chieu', quay({PT}) {
    PT.suong([[...S(16, 0, 1.4), 8, .2]], '#ffe6c8', .4);
    return may(5, [Q(3.4, 5.2, 1.5), Q(4.6, 6.8, 2)], [Q(9.4, 10.6, 1.2), Q(9.6, 11.4, 1.7)], 52, 48);
  }},
  cau: {dai: 8, sang: 'chieu', quay({PT}) {
    const h = Math.atan2(11.2, -1.4), ta = t => { const u = -.2 + t * .92; return [LC[0] - 1.6 + u * .992, LC[1] + .2 - u * .124, z0 + .66]; };
    PT.nguoi('xanh-nu', t => { const p = ta(t); return {x: p[0], y: p[1], z: p[2], huong: h, v: .92}; });
    PT.canhHoa(LC[0] + 3, LC[1], z0 + .4, 6, 26);
    return t => { const p = ta(t), u = nhe(t / 8); return {e: [LC[0] + 4.4 + u * 2, LC[1] - 6 + u * .6, z0 + 1.5 + u * .7], l: [p[0] + .5, p[1] + .6, p[2] + 1.05], f: 40}; };
  }},
  cong: {dai: 6, sang: 'chieu', quay({PT}) {
    const g = Q(-3.9, -45.4, 0);
    PT.nguoi('xanh-nu', () => ({x: g[0] - 1.5, y: g[1] - 1.2, z: g[2] + .3, huong: 1.35, v: 0}));
    PT.canhHoa(g[0], g[1], g[2], 4, 20, ['#ffd166', '#ff9e6b', '#ffffff']);
    return may(6, [[g[0] - 3.6, g[1] + 3.1, g[2] + 1.3], [g[0] - 3.5, g[1] + 1.2, g[2] + 1.5]], [[g[0], g[1] + 1, g[2] + 1.6], [g[0], g[1] + .1, g[2] + 1.5]], 46, 42);
  }},
  con: {dai: 9, sang: 'chieu', quay({PT}) {
    const n = [.196, -.981], p = Q(-12.6, -41.6, 0), g = p[2], dat = (a, b) => [p[0] + n[0] * a + n[1] * b, p[1] + n[1] * a - n[0] * b];
    const nem = (t0, lech) => t => {
      const u = (t - t0) / 2.5;
      if (u < 0 || u > 1.25) return null;
      const [x, y] = dat(9 - 14 * u, lech * (1 - u / .643));
      return [x, y, Math.max(g + .4, g + 1.95 + 16.4 * u - 12.75 * u * u)];
    };
    const gt = [[1.1, .9, 'xanh-nu', 'xanh'], [4.7, -.9, 'xanh-nu', 'do']];
    for (const [t0, lech, ai, mau] of gt) {
      const [x, y] = dat(9, lech + .35);
      PT.nguoi(ai, t => ({x, y, z: g + .33, huong: Math.atan2(-n[0], -n[1]), v: 0, them: {dan: t < t0 ? 1 : 0, luc: t < t0 ? em((t - t0 + 1.1) / 1) : 0, giat: t < t0 ? 0 : Math.max(0, 1 - (t - t0) / .8), pitch: .3, mung: t > t0 + 1.8 && t < t0 + 3.4}}));
      PT.con(nem(t0, lech), mau);
    }
    PT.canhHoa(p[0], p[1] - 3, g, 8, 60);
    const E = [[...dat(12.6, 3.4), g + 1.3], [...dat(11.4, 1), g + 1.2], [...dat(11.6, -1.6), g + 1.6]];
    return may(9, E, [[...dat(2, 0), g + 3.6], [...dat(1, 0), g + 4.7], [...dat(1, 0), g + 4.4]], 56, 52);
  }},
  det: {dai: 6, sang: 'chieu', quay({PT}) {
    const k = Q(-13.4, -36.6, 0), s = Q(-16.2, -38.6, 0);
    PT.nguoi('xanh-nu', () => ({x: k[0] - .55, y: k[1] + 1.15, z: k[2] + .3, huong: 2.7, v: 0}));
    return may(6, [[k[0] + 2.2, k[1] - 2.6, k[2] + 1.9], [k[0] + .4, k[1] - 3.1, k[2] + 1.7]], [[k[0], k[1] + .2, k[2] + 1.05], [(k[0] + s[0]) / 2, (k[1] + s[1]) / 2 + .4, k[2] + 1.15]], 44);
  }},
  ban: {dai: 6, sang: 'sang', tam: 160, quay({PT}) {
    PT.suong([[-250, 3300, 60, 420, .35], [60, 3700, 90, 520, .35], [-500, 3000, 80, 400, .3]].map(q => [q[0], q[1], c(q[0], q[1]) + q[2], q[3], q[4]]), '#ffffff', 4);
    return may(6, [D(20, 1980, 120), D(-20, 2180, 96)], [D(-60, 2900, 20), D(-90, 3100, 30)], 46);
  }},
  // ---- vùng Thạch Lâm cũ
  thachlam: {dai: 4, xa: 1, sang: 'sang', quay() {
    return may(4, [D(69, 2483, 2.6), D(72, 2486, 3.2)], [D(100, 2514, 3.6), D(101, 2512, 3.6)], 54);
  }},
  thcs: {dai: 4, xa: 1, sang: 'sang', tam: 60, quay() {
    return may(4, [D(-431, 3424, 2.8), D(-436, 3422, 3.6)], [D(-441.5, 3407, 3.2), D(-441.5, 3405, 3.4)], 56);
  }},
  vuon: {dai: 6, xa: 1, sang: 'sang', tam: 70, quay({PT}) { // từ trên suối bay vào vườn
    PT.co([-3230, 5120, c(-3150, 5160) + 20], [-3090, 5190, c(-3150, 5160) + 30], 6, 9, .9);
    return may(6, [D(-3196, 5118, 24), D(-3180, 5122, 15), D(-3166, 5129, 8)], [D(-3150, 5160, 2), D(-3146, 5160, 2), D(-3142, 5158, 2)], 54, 50);
  }},
  vuonhoa: {dai: 6, xa: 1, sang: 'sang', quay({PT}) { // cầu đỏ, cây hoa hồng, bè tre
    const {a, b} = CAU_DO, V = G.tran.xa.vung.V;
    PT.nguoi('xanh-nu', t => { const u = .22 + t * .053, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; return {x, y, z: sanVuon(V, x, y) + .02, huong: Math.atan2(b[0] - a[0], b[1] - a[1]), v: .9}; });
    PT.canhHoa(-3176, 5149, c(-3150, 5156), 8, 40, ['#ff9dc0', '#f0569a', '#ffffff']);
    return may(6, [[-3168, 5138, 38.3], [-3171.5, 5140, 38.7]], [[-3177.5, 5151, 38.7], [-3179, 5152.5, 38.9]], 52, 48);
  }},
  vuoncong: {dai: 4, xa: 1, sang: 'sang', quay() { // đi qua cổng tre vào vườn
    return may(4, [D(-3156.4, 5190.6, 1.7), D(-3155.8, 5185.6, 1.7)], [D(-3155.4, 5176, 2.6), D(-3155.2, 5174, 2.6)], 62, 64);
  }},
  nga: {dai: 5.5, sang: 'chieu', tam: 150, quay() {
    return may(5.5, [D(140, -2640, 46), D(92, -2590, 40), D(40, -2570, 36)], [D(48, -2440, 3), D(46, -2420, 4)], 46);
  }},
  benxe: {dai: 4, sang: 'sang', tam: 50, quay() {
    return may(4, [D(74, -2800, 5.2), D(77, -2806, 4.4)], [D(94, -2820, 4), D(94, -2820, 4.4)], 54);
  }},
  cho: {dai: 4, sang: 'sang', quay() {
    return may(4, [D(192.5, -2196, 2), D(191.6, -2199, 2.3)], [D(184.5, -2214, 3.4), D(184, -2214, 3.6)], 56);
  }},
  nvh: {dai: 4, sang: 'sang', quay() {
    return may(4, [D(45, -2489, 2.2), D(43, -2480, 2.6)], [D(27, -2478, 3.4), D(27, -2478, 3.6)], 50);
  }},
  truong: {dai: 4, sang: 'sang', quay() {
    return may(4, [D(478, -2838, 3), D(488, -2842, 4.6)], [D(497, -2824, 3), D(500, -2822, 3)], 54);
  }},
  nhatho: {dai: 4, sang: 'sang', quay() { // nhà thờ quay mặt về nam, sân trước ở quanh (209, -2447)
    return may(4, [D(205.8, -2450.4, 1.4), D(207.2, -2449.4, 1.9)], [D(208.6, -2437, 5.8), D(208.8, -2437, 5.9)], 64, 61);
  }},
  tieuhoc: {dai: 4, sang: 'sang', quay() { // cổng quay mặt về đông bắc
    return may(4, [D(199, -2530.6, 1.7), D(197.4, -2531.6, 2)], [D(188, -2540, 3), D(188, -2540, 3.2)], 62);
  }},
  benhvien: {dai: 4, sang: 'sang', tam: 50, quay() {
    return may(4, [D(239, -2080.8, 2.4), D(236.6, -2078.4, 3)], [D(230, -2052, 3.8), D(229, -2052, 3.8)], 54);
  }},
  phongkham: {dai: 4, sang: 'sang', quay() {
    return may(4, [D(80, -1806, 2), D(79, -1799, 2.6)], [D(64, -1801, 3.4), D(64, -1801, 3.6)], 52);
  }},
  yte: {dai: 4, sang: 'sang', quay() {
    return may(4, [D(163, -1945, 2), D(165.6, -1938, 3)], [D(192, -1938, 2.4), D(192, -1938, 2.6)], 50);
  }},
  uyban: {dai: 7.1, sang: 'chieu', tam: 60, quay({PT}) {
    PT.co([260, -2660, c(300, -2620) + 24], [380, -2560, c(300, -2620) + 34], 9, 9, .9);
    return may(7.1, [D(301, -2622.4, 1.5), D(294, -2630, 7), D(281, -2645, 22)], [D(325, -2604, 4.4), D(325, -2604, 4), D(328, -2606, 0)], 52, 48);
  }},
  ket: {dai: 14, sang: 'hoanghon', tam: 260, quay({PT}) {
    PT.suong([[-7500, 6500, 95, 420, .5], [-7350, 6750, 80, 380, .45], [-7750, 6750, 90, 460, .5], [-7900, 7100, 150, 520, .45], [-8100, 6700, 120, 560, .45], [-7600, 7200, 170, 520, .35], [-8400, 7000, 120, 700, .5]].map(q => [q[0], q[1], c(q[0], q[1]) + q[2] * .55, q[3], q[4]]), '#ffc59a', 5);
    const a = S(40, 0, 70);
    PT.co([a[0] + 40, a[1] - 60, a[2] - 10], [a[0] - 420, a[1] + 60, a[2] + 90], 14, 15, 1.4);
    return may(14, [S(24, 0, 26), S(8, -10, 70), S(-60, -60, 150)], [S(60, 0, 4), [LC[0] - 160, LC[1] + 60, z0 + 40], [LC[0] - 700, LC[1] + 120, z0 + 90]], 50, 46);
  }}
};

// chỗ khác của khung dọc: k mở rộng góc nhìn, may thay đường máy đi
const cg = Q(-3.9, -45.4, 0), kd = Q(-13.4, -36.6, 0);
const DOC = {
  cong: {may: may(6, [[cg[0] - 4, cg[1] + 3, cg[2] + 1.35], [cg[0] - 3.8, cg[1] + 1.8, cg[2] + 1.5]], [[cg[0] - .8, cg[1] - .5, cg[2] + 1.45], [cg[0] - .7, cg[1] - .7, cg[2] + 1.5]], 46, 44)},
  det: {k: 1.3, may: may(6, [[kd[0] + 1.3, kd[1] - 3.3, kd[2] + 1.9], [kd[0] + .1, kd[1] - 3, kd[2] + 1.75]], [[kd[0] - .1, kd[1] + .5, kd[2] + 1.05], [kd[0] - .45, kd[1] + .6, kd[2] + 1.1]], 44, 42)},
  con: {k: 1.6},
  cho: {may: may(4, [D(192.5, -2196, 2), D(191.6, -2199, 2.3)], [D(182.4, -2214, 4), D(182, -2214, 4.2)], 50)},
  thachlam: {k: 1.6, may: may(4, [D(69, 2483, 2.6), D(71, 2485, 3)], [D(103.5, 2510, 3.6), D(103.5, 2509.5, 3.6)], 54)},
  benxe: {k: 1.6, may: may(4, [D(73, -2799, 5.2), D(75, -2803, 4.6)], [D(95, -2818, 4), D(95, -2818, 4.4)], 54)},
  benhvien: {k: 1.7, may: may(4, [D(238, -2081, 2.4), D(236, -2079, 3)], [D(220.5, -2054, 3.8), D(219, -2054.5, 3.8)], 54)},
  phongkham: {k: 1.9, may: may(4, [D(80, -1806.5, 2), D(79.8, -1804, 2.3)], [D(64, -1801, 3.4), D(64, -1801, 3.6)], 52)},
  vuoncong: {get may() { return may(4, [D(-3156.4, 5191.4, 1.7), D(-3155.6, 5187.6, 1.7)], [D(-3155.4, 5176, 2.6), D(-3155.4, 5176, 2.6)], 62, 62); }}, // tính lúc quay: cần PHIM.xa
  nvh: {may: may(4, [D(46, -2487, 2.2), D(43.5, -2482.5, 2.5)], [D(27, -2483, 3.8), D(27, -2482.4, 3.8)], 50)},
  ket: {may: may(14, [S(24, 0, 26), S(8, -10, 70), S(-60, -60, 150)], [S(60, 0, 4), [LC[0] - 160, LC[1] + 40, z0 + 40], [LC[0] - 700, LC[1] - 10, z0 + 80]], 50, 46)}
};

// chuẩn bị một cảnh; trả tâm bóng nắng và chỗ máy đứng lúc đầu, giữa, cuối
window.QUAY = {
  mo(ten, SANG) {
    const k = CANH[ten];
    PHIM.sang(SANG[k.sang]);
    PHIM.xa = k.xa;
    PHIMTRUONG.don();
    this.k = k;
    this.ten = ten;
    this.may = k.quay({PT: PHIMTRUONG});
    return k.dai;
  },
  ve(t) {
    let {e, l, f} = this.may(t);
    const k = this.k, r = k.tam || 34, s = 1 - Math.min(.8, r / 1.4 / Math.hypot(l[0] - e[0], l[1] - e[1], .01));
    if (this.doc) { // khung dọc: mở góc nhìn cho đủ bề ngang, DOC chỉnh riêng từng cảnh
      const d = DOC[this.ten] || {};
      if (d.may) ({e, l, f} = d.may(t));
      f = Math.atan(Math.tan(f * Math.PI / 360) * (d.k || 1.35)) * 360 / Math.PI;
    }
    const sat = c(e[0], e[1]) + .35;
    PHIM.dung([e[0], e[1], Math.max(e[2], sat), 1], [l[0], l[1], l[2], 1], f);
    // vùng có bóng nắng nằm trước mặt máy quay
    return PHIM.ve(t, [l[0] + (e[0] - l[0]) * s, l[1] + (e[1] - l[1]) * s], r);
  }
};
export const TEN = window.QUAY.tenCanh = Object.keys(CANH);
