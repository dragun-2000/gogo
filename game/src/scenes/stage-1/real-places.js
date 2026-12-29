// Các địa danh trong xã dựng tay theo ảnh đường phố (7/2024, 8/2025) và ảnh vệ tinh (6/2026, 9/2025) của Google.
// Chỉ có trong bản đồ xã (canh.vung). Toạ độ mét như data/stage-1.json; mặt trước mỗi nhà nhìn về hướng (fx, fy).
import * as T from 'three';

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
  [[79, 2534], [120, 2537], [148, 2525], [143, 2487], [79, 2486]] // UBND Thạch Lâm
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
  {k: 'nvh', q: [133.5, 2507.9, -.97, -.2, 26, 20]}
];

export function chonDiaDanh(canh) {
  if (!canh.vung)
    return;
  const {D} = canh, {lamX} = canh, trong = (x, y) => TRONG.some(Q => trongDa(Q, x, y));
  D.b = D.b.filter(b => !trong(b.x, b.y));
  for (const {q: [x, y, fx, fy, w, d]} of NHA)
    D.b.push({x, y, a: huong(fx, fy), w, d, k: 'red', i: 0, r: 99, lam: true});
  canh.lamX = (x, y, p) => lamX(x, y, p) || trong(x, y);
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
  const O = [{Q: TRONG[2], z: (x, y) => zDuong(y), le: 14}, {Q: TRONG[3], z: (x, y) => zDuong(y), le: 26}, {Q: ub, z: () => zU, le: 16}].map(o => {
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
}

export function dungDiaDanh(canh) {
  if (!canh.vung)
    return;
  const {M, DP, tx, W3, gy, grp, box, add, cyl, wall, roofM, gable, hip, win, sign, shM, inn, palm, moto, umb, flag, wheel, geo, rN, rr, TRG, scene, C, flat, bonN, car} = canh;
  const G = new T.Group();
  canh.sc = G;
  const kinh = M('#7fa3b5', {roughness: .08, metalness: .35, envMapIntensity: 1.5}), trangS = '#eceae2', chu = '#fff';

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
  const daDam = M('#c9bfae', {side: T.DoubleSide, map: DP.buiD.map, normalMap: DP.buiD.normalMap, roughness: .95});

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

  { // ===== Điện Máy Xanh
    const g = datN('dmx'), [, , , , w, d] = nha.dmx, z = d / 2, x0 = -w / 2, xg = x0 + 14.9, xm = x0 + 7.45, cam = '#ee9a35', kem = '#efe0ae';
    box(g, w, 7.4, d, wall(kem), 0, 0, 0);
    gable(g, w, d, 7.4, 1.3, 'grey', 0, -.3, .1, kem);
    box(g, w, 1.1, .3, '#f3ead0', 0, 7.4, z);
    box(g, w, .16, .36, '#d9546a', 0, 8.4, z);
    box(g, w, .1, .36, '#d9546a', 0, 7.5, z);
    chuNoi(g, 6.5, .8, 'CỬA HÀNG ĐIỆN MÁY', xm + 2, 8.45, z + .05, '#d0344a');
    // khung cam và hai biển lớn
    box(g, 15.1, 4.6, .7, cam, xm, 4.35, z + .35);
    const nguoiCham = (c, x, y, s, m) => { // hình người ghép từ các chấm
      c.fillStyle = '#f59a2c';
      c.beginPath();
      c.arc(x, y, s, 0, 7);
      c.fill();
      c.fillStyle = m;
      for (const [a, b, r] of [[.05, -.6, .16], [-.32, -.3, .15], [.02, -.24, .17], [.36, -.32, .14], [.6, -.1, .12], [-.55, -.06, .12], [-.05, .1, .16], [.25, .28, .14], [.42, .56, .12], [-.28, .36, .14], [-.5, .58, .12]]) {
        c.beginPath();
        c.arc(x + a * s, y + b * s, r * s, 0, 7);
        c.fill();
      }
    };
    const bien = (W, H, px, ve) => M('#fff', {map: tx(px, Math.round(px * H / W), ve), roughness: .5});
    const tam = (W, H, m, x, y, zz) => add(g, new T.PlaneGeometry(W, H), m, x, y + H / 2, zz);
    tam(8.9, 3.35, bien(8.9, 3.35, 1024, (c, W, H) => {
      const q = c.createLinearGradient(0, 0, W, H);
      q.addColorStop(0, '#1d6fc4');
      q.addColorStop(1, '#2b97e0');
      c.fillStyle = q;
      c.fillRect(0, 0, W, H);
      nguoiCham(c, W * .21, H * .5, H * .36, '#1a1d22');
      c.textBaseline = 'middle';
      c.fillStyle = '#ffd43a';
      c.font = `italic 700 ${H * .25}px "Segoe UI",Arial`;
      c.fillText('Điện máy', W * .41, H * .32);
      c.font = `italic 900 ${H * .4}px "Segoe UI",Arial`;
      c.fillText('XANH', W * .4, H * .64);
    }), x0 + .2 + 4.45, 5.3, z + .72);
    tam(5.5, 3.35, bien(5.5, 3.35, 512, (c, W, H) => {
      c.fillStyle = '#32343a';
      c.fillRect(0, 0, W, H);
      nguoiCham(c, W * .5, H * .36, H * .27, '#1a1d22');
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#f5a43a';
      c.font = `800 ${H * .2}px "Segoe UI",Arial`;
      c.fillText('thegioididong', W * .5, H * .8);
    }), x0 + 12.05, 5.3, z + .72);
    tam(14.8, .72, bien(14.8, .72, 1024, (c, W, H) => {
      c.fillStyle = '#f6ecc9';
      c.fillRect(0, 0, W, H);
      c.textBaseline = 'middle';
      const hang = [['oppo', '#1c7a4b'], ['LG', '#a5195a'], ['SHARP', '#d8202a'], ['Kangaroo', '#2b8a3c'], ['SAMSUNG', '#1c3f94'], ['vivo', '#2f63d8'], ['Midea', '#1b87c9'], ['TCL', '#d8202a']];
      c.font = `800 ${H * .56}px Arial`;
      const thua = (W * .97 - hang.reduce((t, q) => t + c.measureText(q[0]).width, 0)) / hang.length;
      let x = W * .015 + thua / 2;
      for (const [t, m] of hang) {
        c.fillStyle = m;
        c.fillText(t, x, H * .55);
        x += c.measureText(t).width + thua;
      }
    }), xm, 4.45, z + .73);
    tam(14.8, .8, bien(14.8, .8, 1024, (c, W, H) => {
      [['#1f8a4c', 'MÁY LẠNH · TỦ LẠNH'], ['#e9f0e2', 'GIẢM ĐẾN 35%'], ['#d8343a', 'MÁY GIẶT TRẢ GÓP 0%'], ['#f0e9d6', 'GIẢM ĐẾN 20%'], ['#2a9a57', 'CHỈ TỪ 150.000Đ']].forEach(([b, t], i) => {
        c.fillStyle = b;
        c.fillRect(i * W / 5, 0, W / 5, H);
        c.fillStyle = i % 2 ? '#c4202c' : '#fff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = `800 ${H * .4}px "Segoe UI",Arial`;
        c.fillText(t, (i + .5) * W / 5, H * .52, W / 5 * .92);
      });
    }), xm, 3.55, z + .6);
    // mặt kính, trụ cam
    box(g, 14.7, 3.5, .1, '#1c2a3a', xm, 0, z + .03);
    for (const x of [x0 + .3, x0 + 7.6, xg - .3])
      box(g, .6, 4.4, .5, cam, x, 0, z + .3);
    for (const [a, b] of [[x0 + .6, x0 + 7.3], [x0 + 7.9, xg - .6]])
      for (let i = 0; i < 4; i++) {
        const W = (b - a) / 4;
        box(g, W - .08, 3.3, .05, i == 1 || i == 2 ? kinh : '#2476c8', a + (i + .5) * W, .1, z + .12);
        if (i == 0 || i == 3)
          box(g, W * .7, 1.1, .03, '#f4f1e4', a + (i + .5) * W, 1.2, z + .16);
        box(g, .06, 3.4, .1, '#cfd4d6', a + i * W, 0, z + .14);
      }
    box(g, 15, .16, 1.6, '#b9b4a8', xm, -.04, z + .7);
    // phần nhà vàng bên phải
    sign(g, 4.7, 1.9, '#2c8a43', [['BÁN TRẢ GÓP', .5, .52, .42, '#fff']], w / 2 - 2.6, 5.1, z + .1, {px: 512, b: '#1b6a31'});
    sign(g, 5.1, 2.3, '#1f78cc', [['TRẢ GÓP 0%', .5, .34, .36, '#ffe14a'], ['TỦ LẠNH · MÁY GIẶT · MÁY LẠNH', .5, .72, .15, '#fff']], w / 2 - 2.6, 1.55, z + .1, {px: 512});
    for (let i = 0; i < 5; i++) {
      const x = w / 2 - 4.7 + i * 1.02;
      box(g, .8, 1.15, .75, i % 2 ? '#f1f2f0' : '#4a5058', x, .02, z + .75);
      cyl(g, .24, .05, '#23282d', x, .62, z + 1.13, {r: [Math.PI / 2, 0, 0], n: 18});
    }
    for (let i = 0; i < 7; i++) { // đèn cần chiếu biển
      const x = x0 + .7 + i * 2.25;
      add(g, new T.CylinderGeometry(.03, .03, 1.5, 6), '#24272a', x, 9.5, z + 1, {r: [1, 0, 0]});
      box(g, .34, .12, .2, '#24272a', x, 9.75, z + 1.6);
    }
    for (const [x, zz] of [[-3.8, z + 3.6], [3.4, z + 3.8]]) {
      const v = g.localToWorld(new T.Vector3(x, 0, zz));
      umb(v, '#2b7fd0', 1.6, 2.3);
      moto(g.localToWorld(new T.Vector3(x + .9, 0, zz + .3)), g.rotation.y + 1.9, '#3a3f46');
    }
    const S = dat(68, -2235.4, .97, .2);
    sign(S, 1.5, 2.3, '#f1efe9', [['ĐIỂM BÁN', .5, .12, .1, '#c9252d'], ['SIM', .5, .3, .2, '#c9252d'], ['✓ viettel', .5, .52, .11, '#1f7a4c'], ['✓ vinaphone', .5, .69, .1, '#1f5fa8'], ['✓ mobifone', .5, .86, .1, '#2a5fc0']], 0, .15, 0, {px: 256});
    san([[66.6, -2233], [77.4, -2234.5], [78.8, -2211], [66.8, -2211.8]], be);
  }

  { // ===== nhà trắng mái vòm sau cửa hàng vật liệu
    const g = datN('vom'), [, , , , w, d] = nha.vom, vo = wall('#f1eee6'), gio = '#fbfaf5', da = M('#46525f', {roughness: .7});
    box(g, w, 11.2, d, vo, 0, 0, 0);
    for (const h of [3.7, 7.4, 11.1])
      box(g, w + .7, .35, d + .7, gio, 0, h, 0);
    for (const s of [-1, 1]) // khối tròn nhô ở mặt trước
      cyl(g, 2.3, 11.2, vo, s * 4.4, 0, d / 2 - .4, {n: 24}), cyl(g, 2.6, .35, gio, s * 4.4, 11.1, d / 2 - .4, {n: 24});
    for (let f = 0; f < 3; f++) {
      const y = f * 3.7 + .8;
      for (const x of [-4.4, 4.4])
        for (const a of [-.65, 0, .65])
          add(g, new T.BoxGeometry(.85, 2.1, .08), kinh, x + Math.sin(a) * 2.32, y + 1.05, d / 2 - .4 + Math.cos(a) * 2.32, {r: [0, a, 0]});
      box(g, 2.4, 2.6, .1, f ? kinh : '#5a3a22', 0, f * 3.7 + .1, d / 2 + .04);
      for (const s of [-1, 1])
        for (const zz of [-3.4, 0, 3.4]) {
          box(g, .1, 2.2, 1.3, '#6b5a45', s * (w / 2 + .03), y, zz);
          box(g, .14, .2, 1.7, gio, s * (w / 2 + .05), y + 2.25, zz);
        }
      for (const x of [-5.4, -1.8, 1.8, 5.4])
        box(g, 1.2, 2.1, .1, kinh, x, y, -d / 2 - .04);
    }
    for (const s of [-1.6, 1.6])
      cyl(g, .22, 7.3, gio, s, 0, d / 2 + 1.7, {n: 14});
    box(g, 4.4, .35, 2.2, gio, 0, 7.3, d / 2 + .9);
    // lan can con tiện quanh mái
    const lan = (L, x, z, r) => {
      const e = new T.Group();
      e.position.set(x, 11.45, z);
      e.rotation.y = r;
      g.add(e);
      for (let i = 0; i <= L / .45; i++)
        cyl(e, .07, .75, gio, -L / 2 + i * .45, 0, 0, {n: 6});
      box(e, L, .14, .22, gio, 0, .75, 0);
    };
    lan(w, 0, -d / 2, 0);
    lan(4.6, 0, d / 2, 0);
    for (const s of [-1, 1])
      lan(d, s * w / 2, 0, Math.PI / 2);
    // mái dốc xanh đen và vòm
    hip(g, w - 4, d - 3.5, 11.6, 3.2, da, .3);
    const vx = -1.7, vz = -1.2;
    cyl(g, 2.75, 4.2, vo, vx, 12, vz, {n: 28});
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      add(g, new T.BoxGeometry(.8, 1.9, .12), kinh, vx + Math.sin(a) * 2.75, 14.3, vz + Math.cos(a) * 2.75, {r: [0, a, 0]});
      cyl(g, .16, 4.2, gio, vx + Math.sin(a + .39) * 2.85, 12, vz + Math.cos(a + .39) * 2.85, {n: 8});
    }
    cyl(g, 3.2, .4, gio, vx, 16.1, vz, {n: 28});
    add(g, new T.SphereGeometry(2.8, 28, 14, 0, 6.29, 0, 1.571), M('#c7d3dc', {roughness: .45, metalness: .15}), vx, 16.5, vz).scale.y = 1.2;
    for (let i = 0; i < 8; i++) // gân vòm
      add(g, new T.TorusGeometry(2.83, .06, 5, 14, 1.571), gio, vx, 16.5, vz, {r: [0, i * Math.PI / 4, 0]}).scale.y = 1.2;
    cyl(g, .55, 1.1, gio, vx, 19.7, vz, {n: 14});
    cyl(g, .5, 1, '#c7d3dc', vx, 20.8, vz, {n: 14, r1: .05});
    cyl(g, .05, 1.8, '#c9a94a', vx, 21.6, vz, {n: 6});
  }

  { // ===== nhà hai tầng trắng, tầng trên toàn kính
    const g = datN('trang'), [, , , , w, d] = nha.trang, z = d / 2, vo = wall('#ece6d6'), gio = '#f7f4ea';
    box(g, w, 8.3, d, vo, 0, 0, 0);
    for (const [y, h, r] of [[4.1, .4, 1.5], [4.5, .16, 1.7], [7.9, .4, 1.3], [8.3, .3, 1.6], [8.9, .5, .7]])
      box(g, w + .3, h, r, gio, 0, y, z + r / 2 - .3);
    for (const x of [-w / 2 + .35, 0, w / 2 - .35]) {
      box(g, .6, 8.2, .3, gio, x, 0, z + .12);
      for (const k of [-.15, 0, .15])
        box(g, .05, 3, .04, '#d5cfbf', x + k, 4.9, z + .29);
    }
    for (const s of [-1, 1]) {
      const x = s * w / 4;
      box(g, w / 2 - .8, 3.1, .08, kinh, x, 4.75, z + .06);
      for (const k of [-.9, .9])
        box(g, .04, 3.1, .1, '#dfe4e4', x + k, 4.75, z + .08);
      box(g, .05, .8, .1, '#d0a63c', x + .7, 5.8, z + .14);
    }
    box(g, w / 2 - .8, 3.6, .08, inn, -w / 4, 0, z + .04);
    cuaCuon(g, w / 2 - .8, 3.6, w / 4, z + .08);
    box(g, w, .7, .3, gio, 0, 8.6, z - .1);
    for (let i = 0; i < 3; i++) // chồng gạch đỏ
      box(g, 1.1, .75, .9, '#b2492f', w / 2 - 1.2, i * .76, z + 2.6);
    san([[86, -2200.8], [97, -2200.2], [97.5, -2190.6], [87, -2190.8]], be);
  }

  { // ===== cửa hàng vật liệu mái hiên tôn
    const g = datN('vatlieu'), [, , , , w, d] = nha.vatlieu, z = d / 2;
    box(g, w, 3.7, d, wall('#dccba6'), 0, 0, 0);
    gable(g, w, d, 3.7, 1.5, 'grey', 0, 0, .3, '#dccba6');
    add(g, new T.BoxGeometry(w, .08, 3.6), roofM('grey', w, 4), 0, 3.35, z + 1.7, {r: [.1, 0, 0]});
    for (let i = 0; i < 6; i++)
      cyl(g, .05, 3.15, '#8f9598', -w / 2 + .3 + i * (w - .6) / 5, 0, z + 3.3, {n: 8});
    for (const x of [-7, -.6, 6]) {
      box(g, 4.6, 2.8, .08, inn, x, 0, z + .04);
      for (let k = 0; k < 3; k++) // bao xi măng, sơn, ống
        for (let j = 0; j < 4 - k; j++)
          box(g, .85, .34, .6, ['#b08a72', '#a9a39a', '#8f6f63'][(k + j) % 3], x - 1.4 + j * .92 + k * .45, k * .35, z + .9);
    }
    san([[84, -2223.6], [95.6, -2223.4], [96.2, -2200.6], [86, -2201]], be);
  }
  { // cổng vàng vào nhà mái vòm, cây to bên đường
    const g = dat(113.6, -2229.6, -.93, -.36);
    for (const s of [-1, 1]) {
      box(g, .7, 2.9, .7, '#e8e4d8', s * 2.7, 0, 0);
      box(g, .95, .2, .95, '#d9d4c4', s * 2.7, 2.9, 0);
      for (let i = 0; i < 9; i++)
        box(g, .05, 1.9 + .35 * Math.sin((i + .5) / 9 * Math.PI), .05, '#cf9f35', s * (.15 + i * .25), .15, 0);
      for (const y of [.3, 1.1, 1.9])
        box(g, 2.25, .07, .07, '#cf9f35', s * 1.25, y, 0);
    }
    san([[88, -2231.4], [113, -2232.2], [112.2, -2227.2], [88.6, -2225]], be);
    cay('A', 95, -2233.6, 12, 5.4);
    cay('A', 93.4, -2244, 11, 5);
  }

  { // ===== Xăng dầu Dũng Thủy
    const g = datN('xang'), [, , , , w, d] = nha.xang, z = d / 2, xanh = '#2559a8', camDo = '#e2532f';
    // nhà bán hàng phía sau
    box(g, w, 4.3, d, wall('#e9ece8'), 0, 0, 0);
    for (const x of [-5.8, -1.6, 2.6]) {
      box(g, 2.9, 2.8, .08, inn, x, 0, z + .04);
      box(g, 3.1, .14, .16, '#9bb7cf', x, 2.8, z + .06);
    }
    win(g, 1.7, 1.4, 6.6, 1.2, z + .02, '#4d7ba8');
    // mái che
    const mz = z + 7.4, md = 16.5, mw = 18.4, my = 5.2;
    box(g, mw, .95, md, xanh, 0, my + .38, mz - 1);
    box(g, mw + .06, .38, md + .06, camDo, 0, my, mz - 1);
    box(g, mw - .3, .05, md - .3, '#eef0ee', 0, my - .05, mz - 1);
    const mt = mz - 1 + md / 2;
    chuNoi(g, 16.4, 1.75, 'XĂNG DẦU DŨNG THỦY', 0, my + 1.4, mt - .15);
    for (let i = 0; i < 9; i++)
      box(g, .05, 1.5, .05, '#8b9094', -7.6 + i * 1.9, my + 1.3, mt - .3);
    for (const [x, zz, r] of [[mw / 2 - .7, mt + .08, 0], [mw / 2 + .08, mt - .8, Math.PI / 2], [-mw / 2 + .7, mt + .08, 0]]) {
      const e = sign(g, 1.05, 1.1, '#f3f4f2', [['P', .5, .52, .8, '#e2662b']], x, my + .16, zz, {px: 128});
      e.rotation.y = r;
    }
    for (const zz of [z + 1.2, mt - 2.2])
      for (const x of [-7.2, -2.4, 2.4, 7.2]) {
        cyl(g, .27, my, '#c8cfd2', x, 0, zz, {n: 16});
        cyl(g, .29, 2.1, xanh, x, 0, zz, {n: 16});
        cyl(g, .295, .25, camDo, x, 2.1, zz, {n: 16});
      }
    sign(g, 6.6, 1.05, '#f1f0ec', [['CỬA HÀNG XĂNG DẦU DŨNG THỦY', .5, .52, .4, '#c9252d']], 3.7, my - 1.2, mt - 2.3, {px: 512});
    sign(g, 5.4, .95, '#f1f0ec', [['Kính Chào Quý Khách', .5, .52, .5, '#2f8a4c']], -4.4, my - 1.1, mt - 2.3, {px: 512});
    for (const x of [-5, 0, 5]) { // đảo bơm
      box(g, 3.4, .2, 1.1, '#d8d4c8', x, 0, mt - 5.2);
      box(g, 3.5, .1, 1.2, '#e0b83a', x, 0, mt - 5.2);
      for (const e of [-.85, .85]) {
        box(g, .95, 2.05, .6, '#eef0ee', x + e, .2, mt - 5.2);
        for (const s of [-1, 1]) {
          box(g, .72, .42, .04, '#1c2830', x + e, 1.55, mt - 5.2 + s * .31);
          box(g, .72, .2, .04, xanh, x + e, 1.28, mt - 5.2 + s * .31);
          box(g, .5, .5, .04, camDo, x + e, .5, mt - 5.2 + s * .31);
        }
        box(g, .1, .5, .16, '#22272b', x + e + .55, 1, mt - 5.2);
        add(g, new T.TorusGeometry(.32, .028, 6, 14, Math.PI), '#22272b', x + e + .55, .95, mt - 5.2, {r: [0, 0, Math.PI]});
      }
    }
    moto(g.localToWorld(new T.Vector3(-3, 0, mt - 3.4)), g.rotation.y + .3, '#7a2024');
    moto(g.localToWorld(new T.Vector3(8.4, 0, z + 2.8)), g.rotation.y + 1.4, '#2b2f36');
    san([[-47, -2645], [-29, -2690], [.5, -2690], [5.5, -2616]], be, .08, 3);
    san([[-44, -2625], [-47, -2645], [5.5, -2616], [2, -2613]], be, .08, 3);
    for (const [x, y, h, r] of [[7, -2594.9, 11, 5], [8.6, -2604, 11, 5], [7, -2621, 12, 4.6], [4.4, -2647.6, 12.5, 5], [1.5, -2664, 12, 5]])
      cay('A', x, y, h, r);
    xeTai(-20, -2678, .93, -.36, '#3d4238', '#5a5f55', '#6c7168');
    bienDung(5.8, -2628.6, .97, .1, 1.5, 3, .35, '#23252c', [['GARA Ô TÔ', .5, .09, .1, '#e9c9a0'], ['THÀNH THẮNG', .5, .19, .07, '#fff'], ['Chuyên', .5, .42, .09, '#e58a9a'], ['MÁY', .5, .58, .15, '#fff'], ['GẦM', .5, .74, .15, '#fff']]);
    bienDung(5, -2637.4, .97, .3, 1.1, 1.9, .3, '#e4e6e2', [['RỬA XE', .5, .2, .13, '#b33a35'], ['Ô TÔ · XE MÁY', .5, .4, .08, '#33404a'], ['BƠM VÁ', .5, .62, .12, '#1f5fa8'], ['THAY DẦU', .5, .82, .1, '#33404a']]);
  }

  { // ===== Bến xe khách Thạch Quảng
    const g = datN('benxe'), [, , , , w, d] = nha.benxe, z = d / 2, vo = wall('#ead2ae');
    box(g, w, 5.3, d, vo, 0, 0, 0);
    gable(g, w - .5, d - 1.5, 5.3, 2.6, 'red', 0, -.8, .5, '#e0c8a6');
    box(g, w, 2.5, .35, '#c9c6d2', 0, 5.3, z - .1);
    sign(g, w - .2, 2.3, '#c6c4d0', [['BẾN XE KHÁCH THẠCH QUẢNG', .5, .54, .6, '#cf2230', '#efe6ea']], 0, 5.4, z + .12, {mw: .95});
    box(g, w + .3, .16, 1.1, '#d8d2c4', 0, 5.15, z + .4);
    box(g, 2.8, 3.1, .1, inn, 0, 0, z + .04);
    for (const s of [-1, 1]) {
      box(g, .14, 3.1, .16, '#5d6a74', s * 1.4, 0, z + .08);
      for (const x of [4.2, 8.4]) {
        box(g, 3.1, 1.6, .1, '#3f78c0', s * x, 1.3, z + .05);
        for (const k of [-.52, .52])
          box(g, .05, 1.6, .12, '#dfe6ea', s * x + k, 1.3, z + .07);
        box(g, 3.4, .12, .3, '#d8c9a8', s * x, 1.16, z + .1);
      }
    }
    sign(g, .8, 1.2, '#2a63b0', [['GIỜ', .5, .3, .24, '#fff'], ['XE', .5, .65, .24, '#fff']], 2.1, 1.6, z + .1, {px: 128});
    // dãy văn phòng, phòng vé
    for (const [k, h] of [['bxvp', 3.5], ['bxday', 3.1]]) {
      const e = datN(k), [, , , , W, dd] = nha[k];
      box(e, W, h, dd, wall('#e8dcbd'), 0, 0, 0);
      gable(e, W, dd, h, k == 'bxvp' ? 2.1 : 1.4, 'red', 0, 0, .6, '#e0d2ae');
      const n = Math.round(W / 4.4);
      for (let i = 0; i < n; i++)
        for (const s of [1, -1]) {
          const x = (i + .5) * W / n - W / 2;
          if (s > 0 && i % 2)
            box(e, 1.1, 2.3, .08, '#4d6d8f', x, 0, dd / 2 + .03);
          else if (s > 0)
            win(e, 1.6, 1.25, x, 1, dd / 2 + .02, '#3f6ea0');
          else
            box(e, 1.5, 1.2, .08, '#3f6ea0', x, 1.05, -dd / 2 - .03);
        }
    }
    // cầu lên xe
    for (const [x, y] of [[78.6, -2833.6], [80, -2839.2]]) {
      const e = dat(x, y, .95, .31);
      add(e, new T.BoxGeometry(2.6, .16, 6), '#d9d6cc', 0, .42, 0, {r: [.13, 0, 0]});
      box(e, 2.6, .8, .2, '#c2beb2', 0, 0, -2.9);
    }
    san([[-10.5, -2794], [125, -2797], [122, -2845], [-17, -2831]], be, .08, 3.5);
    san([[-17, -2831], [122, -2845], [108, -2856], [38, -2860]], be, .075, 3.5);
    [['#2c69b4', 72.4, -2816], ['#dba02d', 71.4, -2811.6], ['#d9a63c', 70.4, -2807.2], ['#d9dcda', 69.3, -2802.8], ['#dba02d', 68.2, -2798.6]].forEach(([c, x, y]) => xeTai(x, y, -.98, .2, c));
    for (const [y, c, m] of [[-2811, '#e9e6dc', '#c23a34'], [-2824, '#d9b43a', '#2f6b4a']]) { // xe khách đỗ phía sau
      const e = dat(120, y, .1, 1), s = M(c, {roughness: .35, metalness: .1}), den = '#1d2022';
      box(e, 2.45, 2.75, 9.6, s, 0, .55, 0);
      box(e, 2.5, 1, 8.8, M('#141b20', {roughness: .1}), 0, 1.75, .1);
      box(e, 2.2, 1.35, .06, M('#141b20', {roughness: .1}), 0, 1.45, 4.81);
      box(e, 2.5, .3, 9.65, m, 0, 1.2, 0);
      box(e, 2, .25, 6, '#d5d8d6', 0, 3.3, -.4);
      for (const zz of [-3, 3])
        for (const s2 of [-1, 1])
          add(e, new T.CylinderGeometry(.48, .48, .3, 18), den, s2 * 1.12, .48, zz, {r: [0, 0, Math.PI / 2]});
    }
    for (const [x, y, h, r] of [[37.2, -2811.9, 8, 4.4], [66, -2829.9, 9, 4.2], [58.3, -2834.7, 9.5, 5], [69.4, -2790.5, 8.5, 4.4], [77.1, -2791.5, 8.5, 4], [86.5, -2793.4, 8, 3.8], [96, -2794, 8, 3.8], [108, -2794.6, 8, 3.8], [119, -2795.6, 8, 3.8], [128.5, -2797, 9, 4.6], [125.6, -2814, 8, 4.4]])
      cay('A', x, y, h, r);
    bienDung(-13.4, -2839.4, -.95, .3, 2.6, 2.4, 3.6, '#e3b93a', [['BẾN XE KHÁCH', .5, .3, .2, '#b3202a'], ['THẠCH QUẢNG', .5, .56, .2, '#b3202a'], ['ĐÓN TRẢ KHÁCH · GỬI HÀNG', .5, .82, .1, '#1f4f8a']]);
  }
  { // hàng cau vua và bồn hoa dọc đường trước bến
    const xanhLa = '#5f8a3c';
    for (let i = 0; i < 10; i++) {
      const y = -2787 + i * 8.2, q = rN(-2 + i * 1.3, y, 60), x = -13.4 + (y + 2786.9) * .159 + 9.4, z = gy(x, y), h = rr(6.2, 7.8), v = W3(x, y, z), g = grp(v, 0);
      cyl(g, .27, h, '#b7ad9b', 0, -.2, 0, {n: 12, r1: .17});
      cyl(g, .19, 1.3, xanhLa, 0, h - .3, 0, {n: 10, r1: .12});
      palm(W3(x, y, z + .6), h + .3, 13, 3.1);
      for (let k = 0; k < 5; k++)
        cay('S', x + rr(-1, 1), y - 3.6 + k * 1.5, rr(.8, 1.5), rr(.6, .85));
      const b = dat(x - 1.9, y, 1, -.16);
      box(b, 8, .28, .2, '#a49c8c', 0, -.06, 0);
    }
  }
  { // sân bóng cỏ nhân tạo cạnh bến
    const Q = [[108.8, -2785.4], [135.7, -2791.4], [146.8, -2746], [117.4, -2742]];
    san(Q, M('#fff', {side: T.DoubleSide, roughness: 1, map: tx(512, 768, (c, W, H) => {
      for (let i = 0; i < 14; i++) {
        c.fillStyle = i % 2 ? '#3c6d4a' : '#2f5c40';
        c.fillRect(0, i * H / 14, W, H / 14 + 1);
      }
      c.strokeStyle = '#dfe8dc';
      c.lineWidth = 4;
      c.strokeRect(24, 24, W - 48, H - 48);
      c.beginPath();
      c.moveTo(24, H / 2);
      c.lineTo(W - 24, H / 2);
      c.moveTo(W / 2 + 60, H / 2);
      c.arc(W / 2, H / 2, 60, 0, 7);
      c.stroke();
      for (const y of [24, H - 124])
        c.strokeRect(W / 2 - 110, y, 220, 100);
    })}), .12, 2, 0);
    for (let k = 0; k < 4; k++) {
      const a = Q[k], b = Q[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 7);
      for (let i = 0; i < n; i++) {
        const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n, g = dat(x, y, 1, 0);
        cyl(g, .05, 6, '#8fa39a', 0, 0, 0, {n: 6});
      }
      const g = dat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) / L, -(b[0] - a[0]) / L);
      for (const y of [1, 5.9])
        box(g, L, .04, .04, '#8fa39a', 0, y, 0);
    }
    for (const [x, y, s] of [[122.9, -2786.8, 1], [131.4, -2745.6, -1]]) { // khung thành
      const g = dat(x, y, -.2 * s, .98 * s);
      for (const e of [-1.5, 1.5])
        cyl(g, .05, 2, '#f2f2ee', e, 0, 0, {n: 8});
      box(g, 3.1, .1, .1, '#f2f2ee', 0, 2, 0);
    }
  }

  // nhà ngói đỏ nhiều phòng có hành lang trước
  const dayPhong = (k, tang, c, o = {}) => {
    const g = datN(k), [, , , , w, d] = nha[k], z = d / 2, H = 3.6 * tang, vo = wall(c), n = Math.max(2, Math.round(w / 3.8));
    box(g, w, H, d - 1.8, vo, 0, 0, -.9);
    for (let f = 0; f < tang; f++) {
      const y = 3.6 * f;
      box(g, w, .28, d, '#ddd6c4', 0, y + 3.32, 0);
      for (let i = 0; i <= n; i++)
        box(g, .32, 3.35, .32, vo, -w / 2 + .16 + i * (w - .32) / n, y, z - .16);
      if (f) {
        box(g, w, .75, .12, vo, 0, y, z - .08);
        box(g, w, .1, .2, '#ddd6c4', 0, y + .75, z - .08);
      }
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (i + .5) * w / n;
        i % 3 == 1 ? box(g, 1.15, 2.35, .08, o.cua || '#6b4a30', x, y + .08, z - 1.76) : win(g, 1.6, 1.4, x, y + .95, z - 1.78, o.cua || '#6b4a30');
        box(g, 1.4, 1.3, .08, '#5d7f8c', x, y + 1.05, -z - .03);
      }
    }
    hip(g, w, d, H, 2.3, M('#fff', {map: C.red, side: T.DoubleSide}), .7);
    return g;
  };

  { // ===== Uỷ ban xã Thạch Lâm cũ: nhà chữ U, sân bê tông, nhà văn hoá bên phải
    dayPhong('ubT', 2, '#ecdcae');
    dayPhong('ubP', 2, '#ecdcae');
    const g = dayPhong('ubnd', 2, '#ecdcae'), z = nha.ubnd[5] / 2;
    box(g, 7, 8.2, .5, wall('#e8d49a'), 0, 0, z + .1); // sảnh giữa
    box(g, 3, 3, .2, inn, 0, 0, z + .3);
    box(g, 6, .3, 3, '#d9d2c0', 0, 3.4, z + 1.6);
    for (const s of [-1, 1])
      cyl(g, .22, 3.4, '#efe6cc', s * 2.6, 0, z + 2.8, {n: 14});
    sign(g, 6.4, 1.1, '#b8242b', [['UỶ BAN NHÂN DÂN XÃ THẠCH LÂM', .5, .52, .36, '#ffe27a']], 0, 7, z + .45, {px: 512});
    add(g, new T.CylinderGeometry(.75, .75, .1, 24), '#c9252d', 0, 5.8, z + .42, {r: [Math.PI / 2, 0, 0]});
    add(g, new T.CylinderGeometry(.42, .42, .12, 5), '#f4cf3a', 0, 5.8, z + .44, {r: [Math.PI / 2, 0, 0]});
    san([[81, 2510], [118, 2515], [122, 2487.5], [80, 2487.5]], be, .09, 2.5);
    flag(W3(101, 2508, gy(101, 2508) + .1), 8);
    cay('A', 105.4, 2502.6, 8, 4);
    cay('A', 111, 2489.4, 9, 4.6);
    const c = dat(80.6, 2491.5, -1, -.05); // cổng
    for (const s of [-1, 1]) {
      box(c, .9, 3.6, .9, '#e6cf96', s * 3.2, 0, 0);
      box(c, 1.15, .2, 1.15, '#b5443a', s * 3.2, 3.6, 0);
    }
    sign(c, 7.4, 1, '#c0282d', [['UBND XÃ THẠCH LÂM', .5, .52, .5, '#ffe27a']], 0, 3.7, 0, {px: 512});
    const q = datN('nvh'), [, , , , w, d] = nha.nvh;
    box(q, w, 4.6, d, wall('#e6dab6'), 0, 0, 0);
    box(q, w + 1, .4, d + 1, '#cfc9b8', 0, 4.6, 0);
    box(q, w - 7, 2.2, d - 6, wall('#e6dab6'), 0, 5, 0);
    gable(q, w - 7, d - 6, 7.2, 2.4, 'red', 0, 0, .5, '#e0d2ae');
    for (let i = 0; i < 5; i++) {
      const x = -10 + i * 5;
      i == 2 ? box(q, 3, 3, .1, '#6b4a30', x, 0, d / 2 + .04) : win(q, 2, 1.8, x, 1, d / 2 + .02, '#6b4a30');
    }
    sign(q, 11, 1.1, '#b8242b', [['NHÀ VĂN HÓA XÃ THẠCH LÂM', .5, .52, .46, '#ffe27a']], 0, 3.4, d / 2 + .12, {px: 512});
  }

  { // ===== Trạm y tế Thạch Lâm: chỉ thêm biển, nhà mái đỏ hình chữ U đã có trong dữ liệu
    bienDung(66, 2588, -.9, -.4, 3.6, 1.3, 1.9, '#f2f4f2', [['✚ TRẠM Y TẾ', .5, .34, .32, '#d0202a'], ['XÃ THẠCH LÂM', .5, .72, .24, '#1f5fa8']]);
  }

  bienDung(-88, 3290, .2, -1, 3.4, 1.5, 1.6, '#2f6b3f', [['KHU SINH THÁI', .5, .34, .28, '#f4efda'], ['THẠCH LÂM', .5, .7, .28, '#ffe27a']]);

  flat(G, scene);
}
