// Mẫu chibi theo tờ mẫu của người dùng (docs/nem-con/mau): tỉ lệ đo từ ảnh, 341 điểm ảnh mỗi mét. Cách khai từng phần giống characters.js.
import * as THREE from 'three';
import {cl, ss, mix, ell, cone, sph, no, su, un, it, sb, off, tube, loft, frame} from './sdf.js';
const ab = Math.abs, V = (...a) => new THREE.Vector3(...a), L3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const lin = h => new THREE.Color(h).toArray(), tron = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const lap = (u, o) => ab((((u / o) % 1) + 1) % 1 - .5) * 2, du = (u, o) => (((u / o) % 1) + 1) % 1 - .5; // lap: 0 giữa ô, 1 mép ô; du: -.5 .. .5 trong ô
const TAY_A = [.60, -.80, 0];
const DA = '#fcd6c2', BAC = '#d3d8e0', CHUNG = {AO: '#2561b6', AO2: '#1b4488', VAY: '#23295a', VAY2: '#38447f', DAI: '#1a7a44', GIAY: '#c02c30', NO: '#dd5f97', TOC: '#54382a', TOC2: '#a97f61'};
const M = Object.fromEntries(Object.entries({vang: '#eab23a', vangT: '#b8924a', vangS: '#e3c37c', cam: '#dc5c22', do: '#c8281f', nau: '#4a2618', nauD: '#5d2115', kem: '#f7efe2', den: '#2a1712', luc: '#2f9a5c', da: '#56423a', daS: '#8d6443', lam: '#2f86e0', hong: '#d8436f'}).map(([k, v]) => [k, lin(v)]));

// ---- hoa văn: trả về [màu, độ nổi (mét)]
// chỉ vàng tết xoắn trên nền vải; u, v tính theo bề cao dải (v: 0..1)
const tet = (u, v) => { const x = u * 5.0, y = v * 5.0, a = no(x + 5, y + 3, 1.5) + .35 * no(x * 1.7, y * 1.7, 7.3), b = no(x + 31, y + 11, 4.2) + .35 * no(x * 1.7 + 9, y * 1.7, 2.1); return Math.min(ab(a - .67), ab(b - .67)); };
const dem = (v, L) => { for (const [d, f] of L) { if (v < d) return f(v); v -= d; } return null; }; // xếp các dải chồng lên nhau
const tron1 = (m, h = .0012) => () => [m, h];
const luoi = (u, nen, cao) => v => { const m = tet(u / cao, v / cao), k = 1 - ss(.060, .105, m); return [tron(nen, m < .035 ? M.vangS : M.vangT, k), .0015 * k]; };
const gamMau = (aGam, u, cao) => v => { const c = aGam(u / (cao * 5.6), 1 - v / cao, true); return [c, .0026 * cl(sang(c) * 1.7)]; };
const xich = (u, nen, cao) => v => { const x = du(u, cao * .9) * .9, y = v / cao - .5, m = Math.min(ab(Math.hypot(x, y) - .24), Math.hypot(ab(x) - .45, y) - .10, Math.hypot(x, y) - .07), k = 1 - ss(.05, .10, m); return [tron(nen, M.vang, k), .0013 * k]; };

// ---- ảnh mặt và vải cắt từ tờ mẫu số 3 (vai.py làm ra), đọc theo điểm ảnh, trả về màu tuyến tính
const anhMau = async ten => {
  const im = await createImageBitmap(await (await fetch('/duyet/vai-' + ten + '.webp')).blob(), {colorSpaceConversion: 'none'}), W = im.width, H = im.height, c = document.createElement('canvas'), g = c.getContext('2d', {willReadFrequently: true});
  c.width = W; c.height = H; g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, W, H).data, B = Float32Array.from({length: 256}, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const f = (X, Y, lapX) => { X = X * W - .5; Y = Y * H - .5; const a = Math.floor(X), e = Math.floor(Y), u = X - a, v = Y - e, q = (i, j, z) => { let k = a + i; k = lapX ? ((k % W) + W) % W : cl(k, 0, W - 1); return B[d[(cl(e + j, 0, H - 1) * W + k) * 4 + z]]; }; return [0, 1, 2].map(z => (q(0, 0, z) * (1 - u) + q(1, 0, z) * u) * (1 - v) + (q(0, 1, z) * (1 - u) + q(1, 1, z) * u) * v); };
  return Object.assign(f, {W, H});
};
const sang = c => c[0] * .3 + c[1] * .59 + c[2] * .11;

// Mọi người dùng chung một dáng; mỗi người chỉ khai màu và kiểu quần áo ở đây
const DO = {AO: '#d12f38', AO2: '#9c1c2c', VAY: '#4a1a2c', VAY2: '#8c3448', DAI: '#b9791c', GIAY: '#2563c4', NO: '#ffb52e', TOC: '#2b1b19', TOC2: '#644440'};
const BO = { // nam: tóc ngắn, khăn thổ cẩm, áo có tà, quần ống rộng
  'xanh-nu': {},
  'do-nu': DO,
  'xanh-nam': {nam: 1, TOC: '#33221b', TOC2: '#74523f', NO: '#e2a02c'},
  'do-nam': {...DO, nam: 1, TOC: '#4a2c1c', TOC2: '#95613d', NO: '#2f86e0'}
};
export const AI = Object.keys(BO);
export async function chibi(loai) {
  const {AO, AO2, VAY, VAY2, DAI, GIAY, NO, TOC, TOC2, nam} = {...CHUNG, ...BO[loai]};
  const [aMat, aVat, aTap, aGam] = await Promise.all([nam ? 'mat-nam' : 'mat', 'vat', 'tapde', 'gam'].map(anhMau));
  const parts = [], add = (ten, w, f, lo, hi, loai, mau, o = {}) => parts.push({ten, w, f, lo, hi, loai, mau, k: .6, h: .006, sai: .0010, ...o});
  // phần có hoa văn thêu: màu và độ nổi cùng lấy từ một hàm
  const theu = (ten, w, f, lo, hi, van, o = {}) => add(ten, w, f, lo, hi, 0, '#fff', {k: 1.7, h: .0042, sai: .0008, son: (x, y, z) => van(x, y, z)[0], g: (x, y, z) => f(x, y, z) - van(x, y, z)[1], ...o});
  const gam = (u, cao) => gamMau(aGam, u, cao);
  const hip = [[-.080, .440, 0], [.080, .440, 0]], ank = [[-.108, .085, -.012], [.108, .085, -.012]], yaw = [-.10, .10], knee = [0, 1].map(i => L3(hip[i], ank[i], .5).map((v, j) => j == 2 ? v + .010 : v));
  const SV = .128, SY = .840, TD = [.150, .292], P = (i, t) => [(i ? 1 : -1) * (SV + t * TAY_A[0]), SY + t * TAY_A[1], -.002];
  const sh = [P(0, 0), P(1, 0)], el = [P(0, TD[0]), P(1, TD[0])], wr = [P(0, TD[1]), P(1, TD[1])];
  const T = (i, x, y) => (ab(x) - SV) * TAY_A[0] + (y - SY) * TAY_A[1], CAO = (x, y) => (ab(x) - SV) * -TAY_A[1] + (y - SY) * TAY_A[0];
  const ngam = nam ? [.95, .88, .82] : [1, 1, 1], ram = c => c.map((v, i) => v * ngam[i]), da = ram(lin(DA)), daToi = ram(lin('#eb9c86')), hong = lin('#f58d80');

  // ---- đầu: sọ tròn, má bầu, cằm ngắn; tai nằm sau bờm
  const CS = [0, 1.195, 0], RS = [.245, .232, .235], so = ell(CS, RS);
  const dau = su(.060, so, ell([0, 1.056, .030], [.148, .091, .166]), ell([-.104, 1.078, .082], [.097, .080, .106]), ell([.104, 1.078, .082], [.097, .080, .106]));
  const tai = un(...[-1, 1].map(s => sb(.014, ell([s * .246, 1.105, -.070], [.036, .058, .036]), ell([s * .262, 1.108, -.046], [.026, .040, .028]))));
  const daiMat = (x, y) => { let z = .32; for (let i = 0; i < 40; i++) z -= dau(x, y, z) * .8; return z; };
  const mui0 = su(.020, dau, ell([0, 1.068, daiMat(0, 1.068) - .001], [.0170, .0120, .0125]));
  add('mat', 'dau', su(.016, mui0, tai), [-.34, .90, -.30], [.34, 1.46, .30], 1, '#' + new THREE.Color(...da).getHexString(), {k: 2.0, h: .0058, sai: .0005, matTruoc: true, son: (x, y, z) => {
    const u = ab(x);
    if (u > .225 && z < .02) return tron(da, hong, .55 * Math.exp(-(((u - .258) / .026) ** 2) - ((y - 1.105) / .040) ** 2) * (z > -.075 ? 1 : 0));
    return z > .02 ? tron(ram(aMat(.5 + x / .56, (1.42 - y) / .56)), da, ss(.205, .235, u)) : da;
  }});
  const cong = (Q, n) => { const c = new THREE.CatmullRomCurve3(Q.map(p => V(...p))); return Array.from({length: n + 1}, (_, i) => c.getPoint(i / n).toArray()); };
  add('co', (x, y) => { const k = ss(.90, .96, y); return {3: k, 1: 1 - k}; }, su(.040, cone([0, .86, -.004], [0, 1.0, 0], .053, .051), ell([0, .880, -.004], [.104, .056, .084])), [-.13, .80, -.12], [.13, 1.02, .12], 1, '#' + new THREE.Color(...da).getHexString(), {son: (x, y) => tron(da, daToi, ss(.90, .965, y) * .55)});

  // ---- tóc
  const h = (az, cao, du = .03) => { const a = az * .017453, e = cao * .017453; return [CS[0] + Math.sin(a) * Math.cos(e) * (RS[0] + du), CS[1] + Math.sin(e) * (RS[1] + du), CS[2] + Math.cos(a) * Math.cos(e) * (RS[2] + du)]; };
  const trongHop = (f, q, r) => { const lo = [0, 1, 2].map(i => Math.min(...q.map(p => p[i])) - r), hi = [0, 1, 2].map(i => Math.max(...q.map(p => p[i])) + r); return (x, y, z) => { const d = Math.hypot(Math.max(lo[0] - x, 0, x - hi[0]), Math.max(lo[1] - y, 0, y - hi[1]), Math.max(lo[2] - z, 0, z - hi[2])); return d > .04 ? d : f(x, y, z); }; };
  // múi tóc: mặt cắt bầu dục bè theo mặt đầu, khung xoay nội suy liền nên không gãy khúc; r nửa bề ngang, d nửa bề dày; ranh: rãnh sợi, chỉ vào ảnh hướng
  const mui = (Q, r, d, {n = 24, r0 = .55, nhon = .55, tam = CS, ranh = 0} = {}) => {
    const q = cong(Q, n), T = [], B = [], G = [];
    for (let i = 0; i <= n; i++) { const t = V(...q[Math.min(n, i + 1)]).sub(V(...q[Math.max(0, i - 1)])).normalize(), e = V(...q[i]).sub(V(...tam)); e.addScaledVector(t, -e.dot(t)).normalize(); T.push(t.toArray()); G.push(e.toArray()); B.push(t.clone().cross(e).toArray()); }
    const be = t => (t < .32 ? mix(r0, 1, ss(0, .32, t)) : Math.pow(Math.max(0, 1 - (t - .32) / .70), nhon));
    return trongHop((x, y, z) => {
      let m = 9, bi = 0, bt = 0; // điểm gần nhất trên sống múi
      for (let i = 0; i < n; i++) { const a = q[i], b = q[i + 1], u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2], t = cl(((x - a[0]) * u + (y - a[1]) * v + (z - a[2]) * w) / (u * u + v * v + w * w)), D = (x - a[0] - u * t) ** 2 + (y - a[1] - v * t) ** 2 + (z - a[2] - w * t) ** 2; if (D < m) { m = D; bi = i; bt = t; } }
      const L = (A, k) => mix(A[bi][k], A[bi + 1][k], bt), X = x - L(q, 0), Y = y - L(q, 1), Z = z - L(q, 2), k = Math.max(.06, be((bi + bt) / n)), R = r * k, H = d * mix(1, k, .7);
      const e = X * L(B, 0) + Y * L(B, 1) + Z * L(B, 2), g = X * L(G, 0) + Y * L(G, 1) + Z * L(G, 2), c = X * L(T, 0) + Y * L(T, 1) + Z * L(T, 2), v = Math.hypot(e / R, g / H, c / H), w = Math.hypot(e / R / R, g / H / H, c / H / H), o = w < 1e-6 ? -H : v * (v - 1) / w;
      return ranh && g > 0 ? o - ranh * (Math.cos(cl(e / R, -1, 1) * 15) + .5 * Math.cos(cl(e / R, -1, 1) * 27 + 1)) * ss(.45, 1, k) : o;
    }, q, Math.max(r, d));
  };
  const huongCau = (az, cao) => [Math.sin(az * .017453) * Math.cos(cao * .017453), Math.sin(cao * .017453), Math.cos(az * .017453) * Math.cos(cao * .017453)];
  const XO = V(...(nam ? huongCau(172, 66) : huongCau(46, 64))) /* xoáy tóc */, XU = V(0, 0, 1).addScaledVector(XO, -XO.z).normalize(), XV = XO.clone().cross(XU);
  const nghi = (y, z) => z + .045 - (y - 1.17) * .107; // mặt phẳng của bờm
  const chanNam = az => { const a = ab(az); return a < 60 ? 1.335 : a < 78 ? mix(1.335, 1.15, ss(60, 78, a)) : a < 86 ? 1.15 : a < 116 ? mix(1.15, 1.185, ss(86, 94, a)) : mix(1.185, 1.065, ss(116, 134, a)); };
  const chan = nam ? chanNam : az => { const a = ab(az); return a < 92 ? mix(az > 0 ? 1.372 : 1.355, 1.115, ss(az > 0 ? 26 : 18, 92, a)) : a < 94 ? 1.115 : a < 122 ? mix(1.115, 1.175, ss(94, 102, a)) : mix(1.175, .98, ss(122, 134, a)); };
  const soi_ = u => Math.cos(u * 31.4) + .4 * Math.cos(u * 50.3 + 1);
  const lonSau = (a, y) => (a + .05 * Math.sin((y - .78) * 14) * ss(1.22, 1.0, y)) / 6.28319 * 21 + 40.5;
  const lonCap = (x, y, z) => { // [độ phồng lọn 0..1, vị trí trong lọn 0..1, góc xa xoáy]
    const p = (x - CS[0]) / RS[0], q = (y - CS[1]) / RS[1], r = (z - CS[2]) / RS[2], l = Math.hypot(p, q, r) || 1, c = (p * XO.x + q * XO.y + r * XO.z) / l, th = Math.acos(cl(c, -1, 1)), ph = Math.atan2(p * XV.x + q * XV.y + r * XV.z, p * XU.x + q * XU.y + r * XU.z) + .22 * th;
    if (!nam && nghi(y, z) < 0) { const v = lonSau(Math.atan2(x / RS[0], (z + .012) / RS[2]), y), u = v - Math.floor(v); return [Math.sqrt(1 - (2 * u - 1) ** 2), u, Math.acos(cl(q / l, -1, 1))]; } // sau bờm: lọn chạy thẳng xuống, liền với tóc dài
    const v = ph / 6.28319 * 17 + 30.3, u = v - Math.floor(v);
    return [1 - (2 * u - 1) ** 2, u, th]; };
  const mu = soi => (x, y, z) => { const d0 = so(x, y, z); if (d0 > .12 || d0 < -.08) return d0 - .04; const [b, u, th] = lonCap(x, y, z), ep = nam ? 1 : 1 - .85 * Math.exp(-((nghi(y, z) / .034) ** 2)), day = mix(.027, .030, ss(0, .7, th)) + (nam ? .010 : nghi(y, z) < 0 ? .020 : .003) * b * ss(.12, .75, th) * ep + (soi ? .0006 * soi_(u) * ss(.3, .9, th) * ep : 0), az = Math.atan2(x, z) * 57.3, e = chan(az) - y, d = d0 - day, a = e * .8, h = Math.max(.026 - ab(d - a), 0) / .026; return (Math.max(d, a) + h * h * .0065) * .85; };
  const MUI = nam ? [ // mái tỉa hất sang một bên, tóc mai trước tai, tóc gáy, một chỏm vểnh trên xoáy
    ...[[-62, 15], [-38, 20], [-13, 15], [12, 21], [36, 16], [60, 18]].map(([a, c], i) => [[h(a * .5, 80, .014), h(a * .75, 62, .038), h(a * .95, 42, .050), h(a + 5, 27, .042), h(a + 13, c, .012)], .060, .030, {nhon: .8}]),
    ...[-1, 1].map(s => [[h(s * 74, 40, .018), h(s * 78, 20, .032), h(s * 80, 2, .026), h(s * 79, -12, .008)], .042, .020, {nhon: .8}]),
    ...[126, 148, 170, 192, 214, 236].map((a, i) => [[h(a, 34, .016), h(a, 10, .036), h(a, -16, .036), h(a + 3, -34 - 6 * (i % 2), .014)], .050, .024, {nhon: .75}]),
    [[h(172, 64, .010), h(150, 72, .045), h(110, 76, .078), h(80, 70, .092)], .022, .015, {nhon: .9, r0: .9}]
  ] : [ // mái hất từ đường ngôi sang phải, rồi các lọn bên trái và hai lọn mai ôm má
    [[h(42, 72, .016), h(-8, 72, .030), h(-48, 55, .036), h(-74, 34, .034), h(-86, 12, .020)], .070, .030, {nhon: .5}],
    [[h(44, 64, .016), h(18, 60, .036), h(-14, 47, .046), h(-40, 31, .040), h(-57, 14, .010)], .062, .032, {nhon: .85}],
    [[h(44, 58, .016), h(26, 52, .034), h(6, 41, .040), h(-12, 28, .032), h(-23, 14, .010)], .052, .027, {nhon: .85}],
    [[h(48, 64, .016), h(62, 52, .032), h(77, 37, .036), h(86, 18, .032), h(89, 2, .018)], .056, .030, {nhon: .5}],
    [[h(46, 58, .018), h(50, 47, .036), h(56, 34, .042), h(63, 20, .032), h(68, 5, .010)], .050, .028, {nhon: .8}],
    ...[-1, 1].map(s => [[h(s * 92, 22, .016), h(s * 90, 4, .020), [s * .254, 1.130, .022], [s * .244, 1.070, .046], [s * .222, 1.015, .074]], .040, .016, {n: 24, r0: 1, nhon: .8, tam: [s * .06, 1.08, 0]}]),
    ...[-1, 1].map(s => [[h(s * 84, 18, .016), h(s * 84, 4, .020), [s * .248, 1.115, .040], [s * .241, 1.055, .050], [s * .226, 1.000, .058], [s * .206, .955, .062]], .034, .017, {n: 28, r0: .9, nhon: .8, tam: [s * .08, 1.08, 0]}])];
  const gop = soi => su(.013, mu(soi), ...MUI.map(([q, r, d, o]) => mui(q, r, d, {...o, n: soi ? 60 : o.n || 24, ranh: soi ? .0010 : 0})));
  // sợi tóc: vệt sáng tối chạy dọc lọn, rãnh giữa hai lọn sẫm lại
  const mauToc = (x, y, z) => {
    let s, t, ranh = 1;
    if (!nam && nghi(y, z) < 0) { const v = lonSau(Math.atan2(x / RS[0], (z + .012) / RS[2]), y), u = v - Math.floor(v); const mt = ss(2.60, 2.30, ab(Math.atan2(x / RS[0], (z + .012) / RS[2]))) * ss(1.10, 1.04, y); s = v * 3.1; t = y * 2.2; ranh = mix(ss(0, .30, Math.sqrt(1 - (2 * u - 1) ** 2)), .85, mt); }
    else { const p = (x - CS[0]) / RS[0], q = (y - CS[1]) / RS[1], r = (z - CS[2]) / RS[2], l = Math.hypot(p, q, r) || 1; t = Math.acos(cl((p * XO.x + q * XO.y + r * XO.z) / l, -1, 1)); s = (Math.atan2(p * XV.x + q * XV.y + r * XV.z, p * XU.x + q * XU.y + r * XU.z) + .22 * t) * 11; t *= 1.1; }
    const n = no(s + 90, t, 2.5) * .5 + no(s * 2.4 + 200, t * 1.5, 5.5) * .32 + no(s * 5 + 400, t * 2, 8.5) * .18, cao = ss(1.02, 1.40, y) * .30 + ss(.92, .82, y) * .22;
    return tron(lin(TOC), lin(TOC2), cl((n - .36) * 1.25 + cao + .30 * Math.exp(-(((y - 1.335) / .040) ** 2)))).map(c => c * (.42 + .58 * ranh)); };
  if (nam) {
    add('toc', 'dau', gop(false), [-.38, .96, -.36], [.38, 1.56, .36], 2, TOC, {g: gop(true), k: 1.0, h: .0056, sai: .0007, son: mauToc});
    // khăn thổ cẩm quấn ngang trán, ôm theo tóc; hai đuôi khăn buộc sau tai trái
    const om = su(.045, mu(false), ...MUI.slice(0, 14).map(([q, r, d, o]) => mui(q, r, d, o))), ngang = (y, z) => y - 1.318 - z * .06, QU = (x, z) => Math.atan2(x, z) * .285;
    theu('khan', 'dau', (x, y, z) => { const v = ab(ngang(y, z)) - .020; return v > .03 ? v : Math.hypot(Math.max(ab(om(x, y, z) - .003) - .004, 0), Math.max(v, 0)) - .004; }, [-.38, 1.20, -.36], [.38, 1.38, .36], (x, y, z) => { const v = ngang(y, z) + .024; return dem(v, [[.007, tron1(lin(AO), .0022)], [.0025, tron1(M.vang, .0012)], [.029, gam(QU(x, z), .029)], [.0025, tron1(M.vang, .0012)], [9, tron1(lin(AO), .0022)]]); }, {k: 1.6, h: .0050, sai: .0009});
    const D = [[[h(118, 24, .046), h(126, 12, .066), h(130, -4, .078), h(131, -20, .074)], .020, .0055], [[h(120, 24, .046), h(138, 14, .064), h(146, 2, .080), h(149, -12, .082)], .019, .0055]].map(([q, r, d]) => mui(q, r, d, {n: 14, r0: .5, nhon: .08}));
    add('duoikhan', 'dau', un(...D, ell(h(118, 25, .046), [.017, .019, .017])), [.05, 1.0, -.38], [.40, 1.38, .02], 0, AO, {k: 1.1, h: .0036, sai: .0006, son: (x, y) => y < 1.135 ? null : tron(lin(AO), lin(AO2), ss(1.24, 1.29, y))});
  } else { // tóc sau: một khối dày, các lọn thẳng lượn nhẹ, đuôi cụp tròn ngang bả vai
    const KX = [[.745, .200], [.78, .252], [.83, .276], [.89, .268], [.96, .246], [1.02, .240], [1.10, .256], [1.20, .272]], KZ = [[.745, .165], [.78, .222], [.83, .246], [.89, .232], [.96, .202], [1.02, .206], [1.10, .232], [1.20, .248]];
    const dg = (K, y) => { let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], p = K[i - 1] || a, q = K[i + 2] || b, w = b[0] - a[0], t = cl((y - a[0]) / w), m0 = i ? (b[1] - p[1]) / (b[0] - p[0]) * w : b[1] - a[1], m1 = K[i + 2] ? (q[1] - a[1]) / (q[0] - a[0]) * w : b[1] - a[1], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * m1; };
    const sau = soi => (x, y, z) => {
      const X = dg(KX, y), Z = dg(KZ, y), zc = -.012, a = Math.atan2(x / X, (z - zc) / Z), k = Math.hypot(x / X, (z - zc) / Z), rho = Math.hypot(x, z - zc), Ro = k > .01 ? rho / k : X;
      const v = lonSau(a, y), u = v - Math.floor(v), w = ss(2.28, 2.60, ab(a)), b = mix(.62, Math.sqrt(1 - (2 * u - 1) ** 2), w);
      const ngoai = rho - Ro - .024 * (b - .62) * w - (soi ? .0006 * soi_(u) * w : 0), trong = Ro - .078 - rho;
      const day = .758 + .022 * (1 - b) + .006 * Math.sin(a * 3 + 1) - y, mep = (2.10 - .14 * ss(1.04, .92, y) - ab(a)) * Ro * .95 - .010 * b, tren = y - 1.20;
      const G = (p, q, r) => { const h = Math.max(r - ab(p - q), 0) / r; return Math.max(p, q) + h * h * r * .25; };
      return G(G(G(ngoai, day, .060), mep, .036), Math.max(trong, tren), .030) * .72; };
    // một khối liền: phần sau dưới gáy đi theo xương mềm
    add('toc', (x, y, z) => { const m = ss(-.035, -.085, z), a = ss(1.08, .99, y) * m, b = ss(.96, .86, y); return {3: 1 - a, 18: a * (1 - b), 19: a * b}; }, su(.030, gop(false), sau(false)), [-.36, .69, -.34], [.36, 1.52, .33], 2, TOC, {g: su(.030, gop(true), sau(true)), k: .85, h: .0056, sai: .0007, son: mauToc});
  }
  // ---- bờm: dải nâu đỏ hạt thoi vàng, hai mép dây vàng
  const vanh = off(so, .040), duoiBom = 1.170;
  const quanh = (x, y) => Math.atan2(x, y - 1.17) * .285;
  const hatBom = ['#d8343c', '#f3ece0', '#d8343c', '#e98a35', '#7a3a22', '#f3ece0', '#eab03a', '#d8343c'].map(lin);
  if (!nam) theu('bom', 'dau', (x, y, z) => Math.hypot(Math.max(ab(vanh(x, y, z)) - .006, 0), Math.max(ab(nghi(y, z)) - .017, 0), Math.max(duoiBom - y, 0)) - .004, [-.34, 1.14, -.14], [.34, 1.52, .08], (x, y, z) => { const u = quanh(x, y), i = Math.floor(u / .0185 + .5), X = u - i * .0185, Y = nghi(y, z), d = Math.hypot(X / .0076, Y / .0088); return d < 1 ? [hatBom[((i % 8) + 8) % 8], .0052 * Math.sqrt(1 - d * d)] : [lin('#4b2316').map(c => c * (.8 + .4 * lap(Y + X, .004))), 0]; }, {k: 1.7, h: .0048});
  if (!nam) { const day = k => un(...[-1, 1].map(s => (x, y, z) => { const c = Math.cos(quanh(x, y) * 6.28319 / .0118 + s); return Math.hypot(vanh(x, y, z) - .003, nghi(y, z) - s * .0235, Math.max(duoiBom - y, 0)) - .0088 - k * c; }));
    add('daybom', 'dau', day(0), [-.34, 1.14, -.14], [.34, 1.52, .08], 0, '#dda62c', {k: 1.4, h: .0044, sai: .0008, g: day(.0012), son: (x, y, z) => tron(lin('#f0bb3a'), lin('#a86f17'), ss(.1, -.9, Math.cos(quanh(x, y) * 6.28319 / .0118 + (nghi(y, z) > 0 ? 1 : -1))))}); }
  // ---- chuỗi tua hai bên: bông đỏ, bông vàng, giọt đỏ, hai hạt bạc
  if (!nam) for (const s of [-1, 1]) {
    const o = [s * .291, 1.165, -.046], bong = (y, r, k = 0) => (x, Y, z) => { const X = x - o[0], y_ = Y - y, Z = z - o[2], d = Math.hypot(X, y_, Z); return d - r - k * Math.sin(X * 520) * Math.sin(y_ * 520) * Math.sin(Z * 520); }, lo = [o[0] - .05, .98, o[2] - .05], hi = [o[0] + .05, 1.22, o[2] + .05];
    const giot = su(.006, ell([o[0], 1.076, o[2]], [.0115, .0130, .0115]), cone([o[0], 1.080, o[2]], [o[0], 1.104, o[2]], .008, .002));
    add('bong' + s, 'dau', un(bong(1.165, .0305), bong(1.119, .0195), giot), lo, hi, 0, '#e02a2e', {g: un(bong(1.165, .0305, .0007), bong(1.119, .0195, .0016), giot), k: 1.0, h: .0038, sai: .0005, son: (x, y) => y > 1.1385 ? lin('#e3262b') : y > 1.099 ? lin('#f2b51f') : lin('#d92a28')});
    add('hat' + s, 'dau', un(sph([o[0], 1.054, o[2]], .0125), ell([o[0], 1.022, o[2]], [.0165, .0205, .0165]), cone([o[0], 1.066, o[2]], [o[0], 1.03, o[2]], .003)), lo, hi, 3, BAC, {k: 1.1, h: .0034, sai: .0004});
  }
  if (!nam) { // hai bông hoa ban trên thái dương trái, lá xanh
    const hoa = (az, cao, du, r, xoay) => { const o = h(az, cao, du), n = V(...h(az, cao, .3)).sub(V(...CS)).normalize(), X = V(0, 1, 0).cross(n).normalize(), F = frame(o, X.toArray(), n.clone().cross(X).toArray()); return {o, r, f: F.f(un(...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i / 7 * 6.2832 + xoay, G = frame([Math.cos(a) * r * .62, Math.sin(a) * r * .62, r * .12], [Math.cos(a), Math.sin(a), .22], [-Math.sin(a), Math.cos(a), 0]); return G.f(ell([0, 0, 0], [r * .39, r * .275, r * .19])); }), ell([0, 0, r * .15], [r * .30, r * .30, r * .21])))}; };
    const H = [hoa(66, 47, .066, .062, .32), hoa(83, 28, .062, .048, .9)], cam = lin('#e07a3c'), tr = lin('#fbf6f4'), hg = lin('#e98fb0');
    add('hoa', 'dau', un(...H.map(q => q.f)), [.06, 1.20, -.06], [.40, 1.54, .22], 0, '#fff', {k: 1.4, h: .0040, sai: .0006, son: (x, y, z) => { let b = 9; for (const q of H) b = Math.min(b, Math.hypot(x - q.o[0], y - q.o[1], z - q.o[2]) / q.r); return b < .20 ? cam : b < .32 ? lin('#d65f96') : tron(hg, tr, ss(.32, .55, b)); }});
    const la = [[60, 41, 50, 27, .0090], [72, 62, 78, 73, .015], [90, 16, 94, 6, .015], [76, 18, 80, 9, .011]].map(([a, e, a2, e2, r]) => { const p = h(a, e, .064), q = h(a2, e2, e2 == 27 ? .072 : .056), F = frame(L3(p, q, .5), q.map((v, i) => v - p[i]), h(a + 90, 0, .1)), l = Math.hypot(...p.map((v, i) => v - q[i])); return F.f((x, y, z) => ell([0, 0, 0], [l * .72, r, .0085])(x, y, z) + .0018 * Math.exp(-((y / .0022) ** 2))); });
    add('la', 'dau', un(...la), [.03, 1.08, -.10], [.38, 1.54, .30], 0, '#2f9a55', {k: 1.2, h: .0034, sai: .0005}); }

  // ---- thân, áo chàm xanh cổ chữ V, tay loe
  const than = loft([[.42, .130, .106, 0], [.50, .142, .114, 0], [.60, .137, .110, 0], [.64, .134, .108, 0], [.72, .132, .108, .004], [.79, .133, .105, .004], [.845, .126, .094, 0], [.885, .108, .082, -.002], [.915, .080, .068, -.004], [.95, .054, .054, -.004]]);
  const CU = .236, tayNgoai = [0, 1].map(i => su(.02, cone(P(i, .0), P(i, .08), .052, .056), cone(P(i, .08), P(i, CU + .05), .056, .083))), tayAo = [0, 1].map(i => sb(.006, tayNgoai[i], cone(P(i, .17), P(i, CU + .07), .050, .078)));
  const AO_ = it(.006, su(.015, off(than, .008), ...tayAo.map((f, i) => (x, y, z) => { const t = T(i, x, y) - CU + .088, d = f(x, y, z), k = Math.max(.008 - ab(d - t), 0) / .008; return Math.max(d, t) + k * k * .002; })), (x, y, z) => Math.max(.620 - y, y - .895));
  const coY = (x, y) => (y - (.786 + ab(x) * 1.0)) * .707; // khoảng cách tới mép cổ chữ V
  const Z2 = (i, x, y, z) => Math.atan2(z + .002, CAO(x, y));
  // nếp vải: gợn nhẹ khắp áo, dồn nhiều ở nách và thắt lưng
  const nhan = (x, y, z) => { const e = ss(.76, .69, y) + .8 * Math.exp(-(((ab(x) - .16) / .035) ** 2)); return .0042 * (.35 + e) * (no(x * 17 + y * 13, y * 15, z * 17) - .5) + .0004 * (no(x * 700, y * 700, z * 700) - .5); };
  const trangHoa = (x, y, z) => { const i = x > 0 ? 1 : 0, t = T(i, x, y); if (ab(x) < SV || CAO(x, y) < .01) return null; const X = z, Y = t - .098, d = Math.hypot(X, Y * .85), a = Math.atan2(X, Y), r = .013 + .007 * ab(Math.cos(a * 2)); return d < r ? [d < .006 ? M.cam : M.vang, .0014] : null; };
  const vaiMay = (x, y) => ab(x) - .127 - 1.1 * (y - .85) ** 2;
  add('ao', 'ao', AO_, [-.40, .58, -.15], [.40, .95, .17], 0, AO, {k: 1.0, h: .0052, sai: .0010, tha: .8, son: (x, y, z) => {
    const h = trangHoa(x, y, z); if (h) return h[0];
    const c = tron(lin(AO), lin(AO2), .35 * ss(.74, .64, y));
    return ab(x) > .10 && y > .775 && ab(vaiMay(x, y)) < .0014 ? c.map(v => v * .5) : c;
  }, g: (x, y, z) => { let d = AO_(x, y, z) - nhan(x, y, z); const h = trangHoa(x, y, z); if (h) d -= h[1]; if (ab(x) > .10 && y > .775) d += .0016 * Math.exp(-((vaiMay(x, y) / .0020) ** 2)); return d; }});
  // viền tay áo thêu: mép cam, chỉ vàng tết trên nâu, dải tím hạt vàng, viền ren
  for (const i of [0, 1]) { const c = P(i, .17), van = (x, y, z) => { const a = Z2(i, x, y, z), u = a * .078, e = CU + .003 - T(i, x, y); return dem(e, [[.006, tron1(lin('#1f77b8'), .0022)], [.004, tron1(M.vang, .0012)], [.009, v => [lin('#a3202c'), .0010 + .0010 * Math.sin(v / .009 * 6.28)]], [.036, gam(u, .036)], [.009, v => [lin('#a8243f'), .0010 + .0010 * Math.sin(v / .009 * 6.28)]], [.0035, tron1(M.vang, .0014)], [.009, tron1(lin('#2a80d2'), 0)], [.0035, tron1(M.vang, .0014)], [9, () => [tron(lin(AO), lin(AO2), .35 * ss(.74, .64, y)), 0]]]); };
    theu('tayt' + i, 'ao', (x, y, z) => { const t = T(i, x, y), d = tayNgoai[i](x, y, z), e = CU + .003 - t; return Math.max(d - mix(.0028, -.0012, ss(.084, .110, e)), -.011 - d, ab(t - (CU + .003 - .064)) - .064) * .9; }, c.map(v => v - .13), c.map(v => v + .13), van, {k: 1.8, h: .0046, sai: .0009, tha: .8}); }
  // vạt áo chéo thêu hoa: hình và màu lấy thẳng từ tờ mẫu, nổi hơn thân áo một chút
  { const PX = x => 990 + x * 660, PY = y => 832 - (y - .668) * 760; // mét -> điểm ảnh trên tờ mẫu
    const doan = (px, py, L) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) { const [a, b] = L[i], [c, e] = L[i + 1], u = c - a, v = e - b, t = cl(((px - a) * u + (py - b) * v) / (u * u + v * v)); d = Math.min(d, Math.hypot(px - a - u * t, py - b - v * t)); } return d; };
    const trai = [[905, 625], [919, 650], [956, 711], [952, 726], [952, 840]], phai = [[1098, 625], [1081, 650], [994, 780], [994, 840]], canh = (L, py) => { for (let i = 0; i < L.length - 1; i++) if (py <= L[i + 1][1]) return mix(L[i][0], L[i + 1][0], cl((py - L[i][1]) / (L[i + 1][1] - L[i][1]))); return L.at(-1)[0]; };
    const vung = (x, y) => { const px = PX(x), py = PY(y), trong = px > canh(trai, py) && px < canh(phai, py), d = Math.min(doan(px, py, trai), doan(px, py, phai)) / 700; return trong ? -d : d; };
    const van = (x, y) => { const py = PY(y), c = aVat((PX(x) - 880) / 230, ((py < 690 && ab(x) < .1 && -vung(x, y) > .018 ? Math.max(py, 1380 - py) : py) - 645) / 190), v = -vung(x, y); return [c, v < .006 ? .0016 : .0022 * cl(sang(c) * 1.6)]; };
    theu('vat', 'than', (x, y, z) => z < 0 || y > .93 ? .05 : Math.hypot(Math.max(ab(AO_(x, y, z) - .0018) - .0028, 0), Math.max(vung(x, y), 0)) - .0018, [-.17, .64, 0], [.17, .93, .16], van, {k: 2.2, h: .0042}); }
  const roi = (f, x, y) => { let z = .2; for (let i = 0; i < 50; i++) z -= f(x, y, z) * .7; return z; };
  { // cổ thổ cẩm nâu và chuỗi hạt trắng rủ quanh cổ
    const ng = (y, z) => y + z * .36, t0 = .902, coA = off(than, .010);
    theu('vong', 'than', (x, y, z) => Math.hypot(Math.max(ab(coA(x, y, z) - .003) - .004, 0), Math.max(ab(ng(y, z) - t0) - .0150, 0)) - .005, [-.16, .83, -.14], [.16, .98, .14], (x, y, z) => { const v = ng(y, z) - t0, a = Math.atan2(x, z) * .10; if (v > .0135) return [lin('#e9dcc2'), .0010]; if (v < -.0125) return [lin('#5f2f1c'), .0010]; const m = Math.min(ab(du(a, .022) * .022 - v * .5), ab(du(a + .011, .022) * .022 + v * .5)); return m < .0014 ? [lin('#e2c9a0'), .0014] : [lin('#9a5a34').map(c => c * (.85 + .3 * lap(a * 1 + v, .0045))), .0004]; }, {k: 1.6, h: .0042, sai: .0008});
    const N = 34, B = Array.from({length: N}, (_, k) => { const g = k / N * 6.28319, X = Math.sin(g), Z = Math.cos(g), lon = .0088 + .0018 * Math.cos(k * 2.4); let ra = .11, y = 0; for (let i = 0; i < 60; i++) { y = t0 - .0185 - ra * Z * .36; ra = Math.max(.03, ra - (than(X * ra, y, Z * ra) - .0165) * .6); } return ell([X * ra, y, Z * ra], [lon, lon * 1.12, lon]); });
    add('hatco', 'than', un(...B), [-.17, .80, -.15], [.17, .97, .17], 0, '#e9edf2', {k: 1.2, h: .0040, sai: .0006}); }

  // ---- đai xanh lá hai mép gờ, hạt vàng; khuy tròn xanh; nơ hồng bên hông trái
  const wHong = (x, y) => { const k = ss(.58, .68, y); return {1: k, 0: 1 - k}; };
  theu('dai', wHong, (x, y, z) => ab(x) > .20 ? .05 : Math.hypot(Math.max(ab(than(x, y, z) - .017) - .005, 0), Math.max(ab(y - .640) - .027, 0)) - .005, [-.18, .58, -.16], [.18, .70, .16], (x, y, z) => { const v = y - .608, u = Math.atan2(x, z) * .135; if (v < .011 || v > .053) return [lin(DAI).map((c, i) => c * 1.25 + [.01, .03, .015][i]), .0045]; const X = du(u, .024) * .024, Y = v - .032, d = ab(X) + ab(Y), g = Math.min(ab(X), ab(Y)); return d < .0098 ? [d < .0035 ? lin('#f2a860') : g < .0008 ? lin('#b5431d') : lin('#e2703a'), .0030 * (1 - d / .0098) + .0010] : [lin(DAI).map(c => c * .42), .0004 * Math.sin(X * 1500) * Math.sin(Y * 1500)]; }, {k: 1.8});
  const yV = .358, vay = (x, y, z) => { const t = cl((.630 - y) / (.630 - yV)), w = mix(.144, .260, t ** .88), d = mix(.120, .226, t ** .88), a = Math.atan2(x, z), l = lap(a, 6.28319 / 26); return (Math.hypot(x / w, z / d) - 1) * Math.min(w, d) + .017 * ss(0, .35, t) * (.45 + .55 * t) * (l * l * (3 - 2 * l) - .4) - .005 * t * Math.sin(a * 7 + .6); };
  const wVay = (x, y) => { const c = ss(.58, .42, y) * .80, k = ss(-.10, .10, x); return {0: 1 - c, 12: c * k, 15: c * (1 - k)}; };
  if (nam) {
    // tà áo ngắn dưới đai, viền gấm
    theu('ta', (x, y) => { const c = ss(.60, .48, y) * .75, k = ss(-.08, .08, x); return {0: 1 - c, 12: c * k, 15: c * (1 - k)}; }, (x, y, z) => Math.max(ab(vay(x, y, z) + .005) - .009, y - .622, .512 - y) * .8, [-.25, .48, -.22], [.25, .65, .22], (x, y, z) => { const a = Math.atan2(x, z), u = a * .19; return dem(y - .512, [[.007, tron1(lin('#a3202c'), .0018)], [.003, tron1(M.vang, .0012)], [.026, gam(u, .026)], [.003, tron1(M.vang, .0012)], [9, () => [tron(lin(AO), lin(AO2), .5 * lap(a, 6.28319 / 26)), 0]]]); }, {k: 1.5, h: .0052, sai: .0010, motLop: true});
    // quần ống rộng, gấu gấm trùm miệng tất
    const ong = [0, 1].map(i => { const g = L3(knee[i], ank[i], .72); return su(.03, cone(hip[i], knee[i], .084, .079), cone(knee[i], g, .079, .086)); }), quan = (x, y, z) => Math.max(su(.055, ...ong, ell([0, .530, 0], [.150, .130, .121]))(x, y, z), .172 - y, y - .630) * .95;
    const nepQ = (x, y, z) => .0065 * (.5 + ss(.30, .20, y) + ss(.09, .02, ab(y - .27))) * (no(x * 13, y * 26, z * 13) - .5);
    const wQ = (x, y) => { const c = ss(.55, .42, y), k = ss(-.02, .02, x), g = ss(.31, .23, y); return {0: 1 - c, 12: c * k * (1 - g), 13: c * k * g, 15: c * (1 - k) * (1 - g), 16: c * (1 - k) * g}; };
    const vanQ = (x, y, z) => { const i = x > 0 ? 1 : 0, u = Math.atan2(x - L3(knee[i], ank[i], .7)[0], z) * .086; return dem(y - .172, [[.007, tron1(M.do, .0018)], [.003, tron1(M.vang, .0012)], [.030, gam(u, .030)], [.003, tron1(M.vang, .0012)], [.006, tron1(lin('#ece7df'), .0010)], [9, () => [tron(lin(VAY), lin(VAY2), .75 * cl(no(x * 9, y * 14, z * 9) * 1.3 - .2)), 0]]]); };
    theu('quan', wQ, quan, [-.23, .14, -.16], [.23, .66, .16], vanQ, {k: .95, h: .0052, sai: .0010, tha: 1, g: (x, y, z) => quan(x, y, z) - vanQ(x, y, z)[1] - nepQ(x, y, z)});
  } else { const f = (x, y, z) => Math.max(ab(vay(x, y, z) + .005) - .010, y - .622, yV - y) * .8, van = (x, y, z) => { const a = Math.atan2(x, z), u = a * .255; return dem(y - yV, [[.010, tron1(lin('#b3261f'), .0022)], [.0045, tron1(lin('#d9cf5a'), .0016)], [.048, gam(u, .048)], [.007, tron1(lin('#c03a22'), .0016)], [.007, tron1(lin('#ece7df'), .0012)], [.013, tron1(lin(VAY), 0)], [.0065, tron1(lin('#2f7fdc'), .0008)], [.009, tron1(lin(VAY), 0)], [.0065, tron1(lin('#2f7fdc'), .0008)], [9, () => [tron(lin(VAY), lin(VAY2), .80 * (1 - lap(a, 6.28319 / 26))), 0]]]); };
    theu('vay', wVay, f, [-.31, .33, -.28], [.31, .65, .28], van, {k: 1.35, h: .0056, sai: .0012, tha: 1.3, motLop: true}); }
  const ngoai = (a, y, du) => { let r = .1; for (let i = 0; i < 40; i++) r += (du - vay(Math.sin(a) * r, y, Math.cos(a) * r)) * .7; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  { const z = ngoai(0, .612, 0)[2] + .014, F = frame([0, .638, z], [1, 0, 0], [0, 1, 0]), f = k => F.f((x, y, w) => { const d = Math.hypot(x, y); const hop = Math.hypot(Math.max(ab(x) - .0235, 0), Math.max(ab(y) - .0235, 0), Math.max(ab(w) - .006, 0)) - .0045; return un(() => hop - k * .0012 * Math.max(Math.exp(-(((Math.max(ab(x), ab(y)) - .0215) / .0014) ** 2)), .7 * Math.sin(Math.atan2(y, x) * 8) * ss(.019, .022, d)), () => Math.hypot(d - .0175, w - .0095) - .0030, () => ell([0, 0, .0085], [.0115, .0115, .0080])(x, y, w))(); });
    add('khoa', wHong, f(0), [-.05, .59, z - .03], [.05, .69, z + .04], 3, '#8b8f96', {k: 1.7, h: .0034, sai: .0005, g: f(1), son: (x, y) => { const d = Math.hypot(x, y - .638); return d > .0215 && d < .0235 || ab(Math.max(ab(x), ab(y - .638)) - .0238) < .001 ? lin('#5d6066') : null; }});
    const zb = ngoai(0, .585, 0)[2] + .026, bong = k => un(...[-1, 1].map(s => (x, y, w) => { const X = x - s * .0185, Y = y - .589, Z = w - zb; return Math.hypot(X, Y, Z) - .0185 - k * (no(X * 420, Y * 420, Z * 420) - .5) * .0030; }));
    add('bongxanh', wHong, bong(0), [-.06, .55, zb - .04], [.06, .63, zb + .04], 0, '#1f8a49', {k: 1.4, h: .0040, sai: .0005, g: bong(1)}); }
  if (!nam) { // tạp dề: hình thang loe, viền vàng đỏ, bốn quả trám ren vàng
    const nua = y => mix(.054, .098, cl((.615 - y) / .185)), y0 = .428, eo = (x, y) => Math.hypot(Math.max(ab(x) - nua(y) + .007, 0), Math.max(y0 + .007 - y - .010 * (1 - (x / .1) ** 2), 0)) - .007;
    const bang = {}, zz = i => bang[i] ??= Math.max(...[0, .10, .20, .30].map(a => { const p = ngoai(a, i / 200, .010); return p[2] + 1.5 * p[0] * p[0]; })), z1 = (x, y) => { const g = y * 200, i = Math.floor(g); return mix(zz(i), zz(i + 1), g - i) - 1.7 * x * x; };
    theu('tapde', wVay, (x, y, z) => z < 0 || y > .65 || y < .38 ? .05 : Math.hypot(Math.max(ab(z - z1(x, y)) * .85 - .003, 0), Math.max(eo(x, y), 0), Math.max(y - .612, 0)) - .004, [-.13, .40, .06], [.13, .64, .29], (x, y) => { const t = (.612 - y) / (.612 - .424), c = aTap(.5 + .5 * x / nua(y), (t - .13) / .87); return [c, .0030 * cl(sang(c) * 1.5)]; }, {k: 2.2});
  }
  { // nơ lụa: hai cánh phồng có nếp, nút giữa, hai đuôi dài
    const go = .74, o = ngoai(go, .636, .046), X = [Math.cos(.42), 0, -Math.sin(.42)], F = frame(o, X, [0, 1, 0]), K = 1.18, mo = f => (x, y, z) => f(x / K, y / K, z / K) * K;
    if (nam) add('no', wHong, F.f(mo(su(.004, ell([0, 0, .008], [.0165, .0215, .0165]), ell([0, .004, -.004], [.028, .017, .010])))), o.map(v => v - .08), o.map(v => v + .08), 0, NO, {k: 1.3, h: .0036, sai: .0005});
    else add('no', wHong, F.f(mo(un(su(.004, ell([0, 0, .008], [.0150, .0190, .0150])), ...[-1, 1].map(s => (x, y, z) => { const u = s * x, t = cl(u / .070), r = .011 + .021 * ss(0, .70, t), Y = y - .006 * t, a = Math.atan2(Y, u + .004), rz = .016 * Math.sin(Math.min(1, .25 + t * .75) * Math.PI) ** .7 + .004; const q = Math.max(Math.hypot(Y / r, z / rz) - 1, Math.hypot(Math.max(u - .052, 0) / .016, Y / (r * 1.15)) - 1, -u / .03) * Math.min(r, rz) * .75; return q + .0016 * Math.cos(a * 8) * ss(.03, .2, t) * ss(.8, .4, t); })))), o.map(v => v - .11), o.map(v => v + .11), 0, NO, {k: 1.3, h: .0034, sai: .0005});
    const duoi = (a0, a1, y1, r) => { const Q = Array.from({length: 7}, (_, i) => { const t = i / 6; return ngoai(mix(a0, a1, t) + .03 * Math.sin(t * 6), mix(.625, y1, t), .026 + .016 * t); }); return mui(Q, r, .0062, {n: 16, r0: .6, nhon: .05, tam: [0, .5, 0], ranh: 0}); };
    add('duoino', (x, y, z) => { const k = ss(.60, .52, y), w = wVay(x, y), q = {}; for (const i in w) q[i] = w[i] * (1 - .5 * k); q[20] = .5 * k; return q; }, nam ? un(duoi(.68, .64, .455, .021), duoi(.84, .92, .478, .020)) : un(duoi(.66, .60, .392, .021), duoi(.86, .97, .425, .020)), [.05, .36, -.02], [.34, .66, .32], 0, NO, {k: 1.2, h: .0030, sai: .0006, son: (x, y) => tron(lin(NO), lin(NO).map(c => c * .75), ss(.60, .63, y))});
  }

  // ---- chân, tất quấn dây đỏ, cổ tất len nâu, giày đỏ mũi tròn đế trắng
  for (const i of [0, 1]) {
    const a = ank[i], lo = [a[0] - .13, -.01, -.13], hi = [a[0] + .13, .46, .22], F = frame([a[0], 0, a[2]], [Math.cos(yaw[i]), 0, -Math.sin(yaw[i])], [0, 1, 0]), wC = (x, y) => { const k = ss(.085, .130, y), g = ss(.30, .235, y), c = i ? 0 : 3; return {[12 + c]: 1 - g, [13 + c]: g * k, [14 + c]: g * (1 - k)}; };
    const chan_ = su(.02, cone(hip[i], knee[i], .072, .063), cone(knee[i], a, .063, .054));
    if (!nam) add('chan' + i, wC, chan_, lo, hi, 1, '#' + new THREE.Color(...da).getHexString(), {k: .4, son: (x, y) => tron(da, daToi, .50 * ss(.31, .38, y))});
    const wO = (x, y) => { const k = ss(.085, .130, y), c = i ? 0 : 3; return {[13 + c]: k, [14 + c]: 1 - k}; };
    const tat = su(.030, (x, y, z) => Math.max(off(chan_, .0075)(x, y, z), y - .244), F.f(ell([0, .070, .046], [.056, .052, .076])));
    const quan = (x, y, z) => { let m = 1; const X = (x - a[0]) * (i ? 1 : -1), Z = z - a[2], yy = y; for (const [c, n, k] of [[.228, .02, .03], [.209, .01, .04], [.190, .03, .03], [.171, .01, .04], [.152, .03, .03], [.133, .01, .04], [.114, .02, .03]]) m = Math.min(m, ab(yy - c - n * X - k * Z)); return m; };
    theu('tat' + i, wO, tat, lo, hi, (x, y, z) => { const m = quan(x, y, z); return m < .0024 ? [lin('#d0512a'), .0010] : [lin('#f1ece4').map(c => c * (.90 + .10 * lap(y, .0042))), .0006 * Math.cos(y * 1496)]; }, {k: 1.4, h: .0046});
    if (!nam) { const f = k => (x, y, z) => { const r = Math.hypot(x - a[0] - (hip[i][0] - a[0]) * .46, z - a[2] - .012), g = Math.atan2(x - a[0], z - a[2]); return Math.hypot(Math.max(ab(r - .0745) - .003, 0), Math.max(ab(y - .249) - .009, 0)) - .0068 + k * Math.max(0, Math.cos(g * 22)) ** 4; }, tron0 = f(.0), gan = f(.0022);
      add('cotat' + i, wO, tron0, lo, hi, 0, '#a5713f', {g: gan, k: 1.3, h: .0040, sai: .0008, son: (x, y, z) => { const g = Math.atan2(x - a[0], z - a[2]); return tron(lin('#b07a45'), lin('#5c371d'), Math.max(0, Math.cos(g * 22)) ** 4 * .9); }}); }
    const g = su(.045, ell([0, .047, .094], [.082, .055, .096]), ell([0, .060, -.014], [.071, .066, .069]), ell([0, .080, .030], [.060, .056, .064])), than_ = sb(.008, g, ell([0, .162, -.012], [.0665, .056, .068])), giay = (x, y, z) => Math.max(than_(x, y, z), .020 - y);
    const tren = (x, z) => { let y = .18; for (let k = 0; k < 60; k++) y -= g(x, y, z) * .7; return y; };
    const may = (x, y, z) => { const mui = Math.exp(-(((z - .128 + x * x * 9) / .0018) ** 2)), luoiGa = Math.exp(-(((ab(x) - .034 - .10 * Math.max(0, .1 - z) * 0) / .0016) ** 2)) * (z > .030 && z < .122 && y > .06 ? 1 : 0), vien = Math.exp(-(((than_(x, y, z) + 0) / .1) ** 2)) * 0; return .0020 * Math.max(mui, luoiGa) + vien; };
    add('giay' + i, 'giay', F.f(giay), lo, hi, 4, GIAY, {k: 1.4, h: .0046, sai: .0007, g: F.f((x, y, z) => giay(x, y, z) + may(x, y, z)), son: (x, y, z) => null});
    { const L = [], Q = (x, z, cao) => [x, tren(x, z) + cao, z]; for (let k = 0; k < 4; k++) { const z0 = .112 - k * .021, z1 = z0 - .017; for (const s of [-1, 1]) L.push([Q(-s * .028, z0, .0015), Q(-s * .012, mix(z0, z1, .3), .0050 + (s > 0 ? .002 : 0)), Q(s * .012, mix(z0, z1, .7), .0050 + (s > 0 ? .002 : 0)), Q(s * .028, z1, .0015)]); }
      for (const s of [-1, 1]) L.push([Q(0, .036, .006), Q(s * .020, .046, .012), Q(s * .042, .052, .006), Q(s * .040, .036, .006), Q(s * .016, .032, .008), Q(0, .036, .006)], [Q(0, .036, .006), Q(s * .018, .052, .007), Q(s * .030, .070, .003)]);
      add('daygiay' + i, 'giay', F.f(un(...L.map(q => { const c = cong(q, 10); return tube(c, .0036, .001); }), ell(Q(0, .037, .007), [.0065, .0055, .006]))), lo, hi, 0, '#f6f3ee', {k: 1.2, h: .0032, sai: .0005}); }
    add('de' + i, 'giay', F.f((x, y, z) => { const d = su(.06, (x, y, z) => Math.hypot(x / .087, (z - .092) / .101) * .09 - .09, (x, y, z) => Math.hypot(x, z + .014) - .072)(x, 0, z); return Math.hypot(Math.max(d + .003, 0), Math.max(ab(y - .015) - .008, 0)) - .007; }), lo, hi, 4, '#efebe5', {k: 1, h: .0042, sai: .0005, son: (x, y) => ab(y - .020) < .0011 ? lin('#c9c3bb') : null});
  }

  // ---- tay: bàn tay bốn ngón, găng da hở ngón, vòng da quấn cổ tay, huy hiệu đồng trên mu bàn tay
  const TO = 1.04, khung = (X, Y, o) => frame([0, 0, 0], X, Y).w(o.map(v => v * TO)), XP = [-TAY_A[0], TAY_A[1], 0], YP = [0, 0, 1], XT = [TAY_A[0], TAY_A[1], 0], YT = [-TAY_A[1], TAY_A[0], 0], oP = khung(XP, YP, [-.062, -.012, .036]), oT = khung(XT, YT, [-.075, .006, 0]);
  const sung = frame(wr[0].map((v, i) => v - oP[i]), XP, YP), tay = frame(wr[1].map((v, i) => v - oT[i]), XT, YT), to = f => (x, y, z) => f(x / TO, y / TO, z / TO) * TO;
  const banP = su(.007, su(.03, ell([-.012, 0, .028], [.042, .045, .028]), cone([-.030, -.002, .030], [-.080, -.012, .036], .032, .033)), ...[0, 1, 2, 3].map(i => { const y = .0345 - i * .023, k = i == 3 ? .88 : 1; return tube(cong([[.012, y * .92, .032], [.040 * k, y, .036], [.064 * k, y * 1.02, .029], [.082 * k, y * 1.02, .014]], 8), .0130, .0015); }), tube(cong([[-.036, .026, .022], [-.014, .046, .008], [.012, .055, -.004]], 6), .0140, .002));
  const banT = su(.008, su(.03, ell([-.006, .002, 0], [.044, .021, .041]), cone([-.030, .004, 0], [-.090, .006, 0], .029, .033)), ...[-1.5, -.5, .5, 1.5].map(k => tube(cong([[.020, .002, k * .0205], [.054, .000, k * .0235], [.084 - k * k * .005, -.009, k * .0250]], 6), [.0132, .0132, .0130, .0128, .0124, .0120, .0112], .0015)), tube(cong([[-.020, -.002, -.030], [.004, -.006, -.052], [.030, -.012, -.062]], 6), .0135, .002));
  const catP = (x, y, z) => Math.max(y > .038 + Math.max(0, x) * .15 && z < .024 ? x + .004 : x - .044, -x - .075), catT = (x, y, z) => Math.max(z < -.040 ? x - .008 : x - .046, -x - .075); // chỗ găng dừng: giữa ngón
  [[sung, banP, catP], [tay, banT, catT]].forEach(([Fr, b, cat], i) => {
    const lo = wr[i].map((v, j) => v - (j == 2 ? .11 : .16)), hi = wr[i].map((v, j) => v + (j == 2 ? .11 : .16)), w = 'ban' + i;
    add('ban' + i, w, Fr.f(to(b)), lo, hi, 1, '#' + new THREE.Color(...da).getHexString(), {k: 1.0, h: .0036, sai: .0005, son: (x, y) => tron(da, hong, .25 * ss(.36, .42, T(i, x, y)))});
    const gang = Fr.f(to((x, y, z) => { const d = b(x, y, z) - .0040, c = cat(x, y, z), k = Math.max(.004 - ab(d - c), 0) / .004; return (Math.max(d, c) + k * k * .001) * .8; })), R = (x, y, z) => { const q = Fr.f((a, b, c) => [a / TO, b / TO, c / TO])(x, y, z); return q; };
    add('gang' + i, w, gang, lo, hi, 0, '#56423a', {k: 1.2, h: .0036, sai: .0006, son: (x, y, z) => { const q = R(x, y, z), c = cat(...q); if (c > -.0055 && q[0] > -.06) return M.daS; const n = no(q[0] * 260, q[1] * 260, q[2] * 260) * .5 + no(q[0] * 60, q[1] * 60, q[2] * 60) * .5; return tron(M.da.map(v => v * .72), M.da.map(v => v * 1.35), n); }});
    const O = i ? [[.004, .0310, 0], [1, 0, 0], [0, 0, 1]] : [[-.012, 0, .0680], [1, 0, 0], [0, 1, 0]], N = i ? [0, 1, 0] : [0, 0, 1]; // tâm mu bàn tay
    const hh = frame(O[0], O[1], O[2]), dia = hh.f((x, y, z) => { const d = Math.hypot(x, y); return un(() => Math.hypot(Math.max(d - .017, 0), Math.max(ab(z) - .0035, 0)) - .002, () => Math.hypot(d - .0175, ab(z) - .0045) - .0024, () => ell([0, 0, 0], [.0095, .0095, .0085])(x, y, z))(); });
    const dinh = un(...(i ? [-1.5, -.5, .5, 1.5].map(k => sph([.022, .0190, k * .0212], .0042)) : [0, 1, 2, 3].map(k => sph([.018, .0345 - k * .023, .0600], .0042))));
    add('huy' + i, w, Fr.f(to(un(dia, dinh))), lo, hi, 3, '#c79a45', {k: 1.2, h: .0030, sai: .0004});
    const vong = [.256, .273, .290].map((c, k) => (x, y, z) => { const t = T(i, x, y) + .06 * (k - 1) * CAO(x, y), r = Math.hypot(CAO(x, y), z + .002); return Math.hypot(Math.max(ab(r - (.0400 - k * .0008)) - .0035, 0), Math.max(ab(t - c) - .0030, 0)) - .0032; });
    add('vongda' + i, w, un(...vong), lo, hi, 0, '#94613a', {k: 1.4, h: .0034, sai: .0006, son: (x, y, z) => { const t = T(i, x, y); return tron(lin('#9a673d'), lin('#5c3921'), .55 * (.5 + .5 * Math.sin(Math.atan2(z, CAO(x, y)) * 5 + t * 300))); }});
    { const lot = cone(P(i, .250), P(i, .296), .0375, .0365); add('lotda' + i, w, (x, y, z) => Math.max(lot(x, y, z), .250 - T(i, x, y), T(i, x, y) - .300) * .9, lo, hi, 0, '#4a2f20', {k: .6, h: .0046}); }
    add('cang' + i, 'tay', cone(P(i, .13), P(i, .275), .038, .034), P(i, .2).map(v => v - .12), P(i, .2).map(v => v + .12), 1, '#' + new THREE.Color(...da).getHexString(), {k: .4, son: (x, y) => tron(da, daToi, .6 * ss(.250, .225, T(i, x, y)))}); });
  return {parts, hip, knee, ank, sh, el, wr, sung, tay, SV, SY, T, TD, cao: CAO, tayK: TD[1] / .553, banTo: TO, quaTo: .86, chibi: 1,
    heads: [[0, .470, 0], [0, .625, 0], [0, .905, -.004], [0, .960, 0]], mem: [[3, [0, 1.060, -.200]], [18, [0, .930, -.225]], [0, ngoai(.80, .615, .02)]]};
}
