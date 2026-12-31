// Các địa danh trong xã dựng tay theo ảnh đường phố (7/2024, 8/2025) và ảnh vệ tinh (6/2026, 9/2025) của Google.
// Chỉ có trong bản đồ xã (canh.vung). Toạ độ mét như data/stage-1.json; mặt trước mỗi nhà nhìn về hướng (fx, fy).
import * as T from 'three';
import {cuaHang} from './market-shops.js';
import {benXe} from './bus-station.js';
import {KHU, NHA_KHU, coQuan} from './public-places.js';
import {uyBanThachLam} from './thach-lam-committee.js';
import {KHU_UB, NHA_UB, truSoXa} from './commune-hq.js';
import {KHU_NT, XOM_NT, THEM_NT, LOI_NT, NHA_NT, nhaTho} from './church.js';

const huong = (fx, fy) => Math.atan2(fx, -fy);
const trongDa = (Q, x, y) => {
  let c = false;
  for (let i = 0, j = Q.length - 1; i < Q.length; j = i++)
    if (Q[i][1] > y != Q[j][1] > y && x < (Q[j][0] - Q[i][0]) * (y - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0])
      c = !c;
  return c;
};

// chỗ dành cho phần dựng tay: nhà vẽ từ dữ liệu và cây trồng tự động trong này bỏ đi
const TRONG = [
  [[93, -2190], [117, -2190], [135, -2199], [135, -2216], [117, -2217], [116, -2224], [116, -2234], [88, -2234], [88, -2224]], // nhà mái vòm, hai nhà trước nó
  [[52, -2211.5], [78, -2211], [78, -2234], [52, -2234]], // Điện Máy Xanh
  [[-46, -2622], [-28, -2618], [5, -2612], [4, -2690], [-40, -2690], [-46, -2645]], // cây xăng
  [[-12, -2796], [8, -2700], [60, -2744], [152, -2738], [138, -2800], [124, -2850], [60, -2862], [40, -2860], [-15, -2832]], // bến xe, sân bóng
  [[79, 2534], [120, 2537], [148, 2525], [143, 2487], [79, 2486]], // UBND Thạch Lâm
  ...KHU.map(o => o.Q),
  KHU_UB.Q, // trụ sở xã Thạch Quảng
  KHU_NT.Q, XOM_NT // nhà thờ Thạch Quảng và nhà dân quanh đó
];
const NHA = [ // x, y, fx, fy, rộng, sâu: khối chắn người đi và hình trên bản đồ
  {k: 'dmx', q: [59.8, -2222.5, .995, -.07, 20.2, 13.3]},
  {k: 'vom', q: [125.7, -2207, .37, -.93, 16, 11]},
  {k: 'trang', q: [106.8, -2195.5, -.995, .07, 9.4, 19]},
  {k: 'vatlieu', q: [101.5, -2212.5, -.995, .07, 21, 12]},
  {k: 'xang', q: [-39.2, -2632.6, .91, -.42, 17, 7.5]},
  {k: 'benxe', q: [99.4, -2819.1, -.99, .13, 23, 15]},
  {k: 'bxvp', q: [72.3, -2843.6, .95, .31, 27, 8]},
  {k: 'bxday', q: [94.4, -2851.4, -.26, .966, 30, 5.6]},
  {k: 'ubnd', q: [102.4, 2519.6, .186, -.98, 34, 8.6]},
  {k: 'ubT', q: [88.6, 2524.2, .186, -.98, 8.4, 15]},
  {k: 'ubP', q: [116.2, 2527.6, .186, -.98, 8.4, 17]},
  {k: 'nvh', q: [133.5, 2507.9, -.97, -.2, 26, 20]},
  ...NHA_KHU,
  ...NHA_UB,
  ...NHA_NT
];

// chỗ người chơi hay đứng ngắm: cách đường xe quá xa nên phải kể ra đây, không thì cột, cửa, hoa ở đó bị lược bớt cho nhẹ
export const LOI_DIA_DANH = [[300, -2622], [316, -2606], [330, -2612], [345, -2636], [352, -2648], [300, -2602], [80, 2491], [101, 2505], [120, 2508], ...LOI_NT];

export function chonDiaDanh(canh) {
  if (!canh.vung)
    return;
  const {D} = canh, {lamX} = canh, trong = (x, y) => TRONG.some(Q => trongDa(Q, x, y));
  D.b = D.b.filter(b => !trong(b.x, b.y));
  for (const {q: [x, y, fx, fy, w, d]} of NHA)
    D.b.push({x, y, a: huong(fx, fy), w, d, k: 'red', i: 0, r: 99, lam: true});
  canh.lamX = (x, y, p) => lamX(x, y, p) || trong(x, y);
  canh.trongDiaDanh = trong; // cảnh 3 dựng sau cũng tránh những chỗ này
  canh.thacMay?.tuyen.push(...LOI_DIA_DANH.flatMap(([x, y]) => [x, -y]));
  sanPhang(canh);
}

// Sân cây xăng, bến xe, uỷ ban ngoài đời là đất đã san: ngang mặt đường, thoải dần ra đất tự nhiên ở quanh mép
function sanPhang(canh) {
  const {D, Pt, rN, ss, lerp, GV, GH, gx, gyn, GS, H, Hn, Hp, gy} = canh;
  const Y = [], Z = []; // độ cao tim đường Hồ Chí Minh theo y, đoạn từ bến xe tới cây xăng
  D.L.forEach((p, i) => {
    if (p[1] > -2900 && p[1] < -2580 && (!Y.length || p[1] > Y[Y.length - 1])) {
      Y.push(p[1]);
      Z.push(Pt(i, 0)[2]);
    }
  });
  const zDuong = y => {
    const k = Y.findIndex(v => v > y), i = k < 0 ? Y.length - 1 : Math.max(1, k), t = Math.max(0, Math.min(1, (y - Y[i - 1]) / (Y[i] - Y[i - 1])));
    return Z[i - 1] + (Z[i] - Z[i - 1]) * t - .1;
  };
  const ub = TRONG[4], zU = ub.reduce((t, p) => t + gy(...p), 0) / ub.length;
  const O = [{Q: TRONG[2], z: (x, y) => zDuong(y), le: 14}, {Q: TRONG[3], z: (x, y) => zDuong(y), le: 26}, {Q: ub, z: () => zU, le: 16}, ...[...KHU, KHU_UB, KHU_NT].map(({Q, le}) => { const z = Q.reduce((t, p) => t + gy(...p), 0) / Q.length; return {Q, z: () => z, le}; })].map(o => {
    const X = o.Q.map(p => p[0]), V = o.Q.map(p => p[1]);
    return {...o, x0: Math.min(...X) - o.le, x1: Math.max(...X) + o.le, y0: Math.min(...V) - o.le, y1: Math.max(...V) + o.le};
  });
  const xa = (Q, x, y) => {
    if (trongDa(Q, x, y))
      return 0;
    let m = 1e9;
    Q.forEach(([a, b], i) => {
      const [c, d] = Q[(i + 1) % Q.length], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
      m = Math.min(m, Math.hypot(a + t * (c - a) - x, b + t * (d - b) - y));
    });
    return m;
  };
  const phan = (x, y) => {
    for (const o of O)
      if (x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1) {
        const w = ss(o.le, 1, xa(o.Q, x, y));
        if (w > 0) {
          const r = rN(x, y, 12);
          return [w * (r ? ss(4.6, 8, r.d) : 1), o.z(x, y)];
        }
      }
    return null;
  };
  const boc = f => (x, y) => {
    const p = phan(x, y), h = f(x, y);
    return p ? lerp(h, p[1], p[0]) : h;
  };
  for (let j = 0; j < gyn; j++)
    for (let i = 0; i < gx; i++) {
      const p = phan(D.X0 + i * GS, D.Y0 + j * GS), k = j * gx + i;
      if (!p)
        continue;
      const lun = GH[k] - GV[k];
      GH[k] = lerp(GH[k], p[1], p[0]);
      GV[k] = GH[k] - lun;
    }
  Object.assign(canh, {H: boc(H), Hn: boc(Hn), Hp: boc(Hp), gy: boc(gy)});
  // thềm nhà thờ: chỉ nâng chỗ đặt chân, lưới đất và đồ vật vẫn tính theo gyNen
  const nen = canh.gyNen = canh.gy, {Q, le, cao} = THEM_NT, [tx, ty] = [0, 1].map(k => Q.reduce((t, p) => t + p[k], 0) / Q.length);
  canh.gy = (x, y) => nen(x, y) + (Math.abs(x - tx) < 9 && Math.abs(y - ty) < 9 ? cao * ss(le, 0, xa(Q, x, y)) : 0);
}

export function dungDiaDanh(canh) {
  if (!canh.vung)
    return;
  const {M, DP, tx, W3, grp, box, add, cyl, sign, shM, geo, rN, TRG} = canh, gy = canh.gyNen;
  const G = new T.Group();
  canh.sc = G;
  const kinh = M('#7fa3b5', {roughness: .08, metalness: .35, envMapIntensity: 1.5});

  const dat = (x, y, fx, fy, w = 0, d = 0) => {
    const a = huong(fx, fy);
    let z = gy(x, y);
    if (w)
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          z = Math.max(z, gy(x + i * w / 2 * Math.cos(a) - j * d / 2 * Math.sin(a), y + i * w / 2 * Math.sin(a) + j * d / 2 * Math.cos(a)));
    const g = grp(W3(x, y, z + .06), a);
    if (w)
      box(g, w, 2.6, d, '#8d877b', 0, -2.6, 0);
    return g;
  };
  const nha = Object.fromEntries(NHA.map(n => [n.k, n.q]));
  const datN = k => dat(...nha[k]);
  const cay = (ty, x, y, h, r) => TRG(ty, x, y, gy(x, y), h, r);

  // tấm sân bốn góc, bám theo mặt đất
  const san = ([a, b, c, d], m, cao = .09, o = 2.5, t = 6) => {
    const n = Math.ceil(Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - d[0], c[1] - d[1])) / o), k = Math.ceil(Math.max(Math.hypot(d[0] - a[0], d[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])) / o);
    const v = [], u = [], id = [];
    for (let j = 0; j <= k; j++)
      for (let i = 0; i <= n; i++) {
        const p = i / n, q = j / k, f = e => (a[e] * (1 - p) + b[e] * p) * (1 - q) + (d[e] * (1 - p) + c[e] * p) * q, x = f(0), y = f(1), r = rN(x, y, 12);
        v.push(x, r && r.d < 5.4 ? r.h + .03 : gy(x, y) + cao, -y);
        t ? u.push(x / t, y / t) : u.push(p, q);
        if (i < n && j < k) {
          const s = j * (n + 1) + i;
          id.push(s, s + n + 1, s + 1, s + 1, s + n + 1, s + n + 2);
        }
      }
    return geo(v, u, id, m);
  };
  const be = M('#e9e5da', {side: T.DoubleSide, map: DP.btong.map, roughness: .95});

  // chữ rời, nền trong suốt
  const chuNoi = (g, w, h, t, x, y, z, c = '#d3202a', vien = '#f3e4e0') => add(g, new T.PlaneGeometry(w, h), M('#fff', {
    alphaTest: .4, side: T.DoubleSide, roughness: .5,
    map: tx(1024, Math.round(1024 * h / w), (k, W, H) => {
      let s = H * .92;
      do
        k.font = `800 ${s *= .97}px "Segoe UI",Arial`;
      while (k.measureText(t).width > W * .97);
      k.textAlign = 'center';
      k.textBaseline = 'middle';
      k.lineJoin = 'round';
      k.lineWidth = s * .09;
      k.strokeStyle = vien;
      k.strokeText(t, W / 2, H * .55);
      k.fillStyle = c;
      k.fillText(t, W / 2, H * .55);
    })
  }), x, y + h / 2, z);
  const cuaCuon = (g, w, h, x, z) => {
    box(g, w, h, .06, shM, x, 0, z);
    box(g, w + .2, .28, .3, '#b9bcbc', x, h, z);
  };
  const bienDung = (x, y, fx, fy, w, h, cao, nen, hang) => {
    const g = dat(x, y, fx, fy);
    sign(g, w, h, nen, hang, 0, cao, 0, {px: 512});
    for (const s of [-1, 1])
      cyl(g, .045, cao + h, '#9ea2a3', s * (w / 2 - .08), 0, -.1, {n: 6});
  };
  // xe tải thùng khung sắt
  const xeTai = (x, y, fx, fy, c, thung = '#7a5a3c', phu) => {
    const g = dat(x, y, fx, fy), s = M(c, {roughness: .35, metalness: .1}), den = '#1d2022';
    box(g, 2.35, 1.9, 1.9, s, 0, .95, 2.9);
    box(g, 2.2, .75, 1.5, s, 0, 2.8, 2.75);
    box(g, 2.05, .95, .06, M('#141b20', {roughness: .1}), 0, 1.85, 3.86);
    box(g, 2.42, .8, .9, M('#141b20', {roughness: .1}), 0, 1.9, 2.9);
    box(g, 1.7, .5, .06, den, 0, 1.15, 3.87);
    box(g, 2.4, .35, .2, '#c9cccd', 0, .6, 3.85);
    for (const e of [-.95, .95])
      box(g, .35, .25, .08, '#f0eee2', e, .95, 3.92);
    box(g, 1.1, .3, 8, den, 0, .75, -.2);
    box(g, 2.4, .2, 5.8, thung, 0, 1.1, -1.3);
    if (phu)
      box(g, 2.4, 1.5, 5.8, phu, 0, 1.3, -1.3);
    else
      for (const e of [-1, 1]) {
        for (let i = 0; i < 6; i++)
          box(g, .06, .07, 5.8, thung, e * 1.17, 1.5 + i * .32, -1.3);
        for (let i = 0; i < 8; i++)
          box(g, .07, 2, .07, '#5d4630', e * 1.17, 1.3, -4.15 + i * .815);
        for (let i = 0; i < 6; i++)
          box(g, 2.35, .06, .07, thung, 0, 1.5 + i * .32, e < 0 ? -4.17 : 1.57);
      }
    for (const z of [2.7, -2.2, -3.4])
      for (const e of [-1, 1])
        add(g, new T.CylinderGeometry(.5, .5, .32, 18), den, e * 1.02, .5, z, {r: [0, 0, Math.PI / 2]}),
        add(g, new T.CylinderGeometry(.24, .24, .34, 12), '#a9adaf', e * 1.02, .5, z, {r: [0, 0, Math.PI / 2]});
    return g;
  };

  cuaHang(canh, {datN, nha, chuNoi, kinh, dat, san, be, cuaCuon, cay});
  benXe(canh, {datN, nha, chuNoi, san, be, cay, xeTai, bienDung, dat});
  coQuan(canh, {datN, nha, chuNoi, san, be, cay, dat, bienDung});
  truSoXa(canh, {datN, nha, san, cay, dat, be});
  nhaTho(canh, {datN, nha, san, be, cay, dat});
  uyBanThachLam(canh, {datN, nha, san, be, cay, dat, bienDung, G});
}
