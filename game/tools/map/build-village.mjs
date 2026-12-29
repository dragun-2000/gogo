// Gom đường, nhà, sông, độ cao, loại đất trong địa giới xã Thạch Quảng thành src/data/village.json.
//   node tools/map/build-village.mjs        (cần mạng, khoảng nửa phút)
// Toạ độ trùng với cảnh 1 (data/stage-1.json): x về đông, y về bắc, mét. Gốc ở 20.3020026 B, 105.5212261 Đ.
// Hành lang 960 m dọc đường Hồ Chí Minh đã được cảnh 1 dựng kỹ nên nhà trong đó không lấy lại.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {diaGioi, doCao, duong, loaiDat, tileVector} from './sources.mjs';

const RA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/data/village.json');
const cu = JSON.parse(fs.readFileSync(path.resolve(path.dirname(RA), 'stage-1.json')));
const LON = 105.52122614086257, LAT = 20.302002631314956, KX = 111320 * Math.cos(20.3 * Math.PI / 180), KY = 110650;
const O = 32, N = 525; // ô đất 32 m, 525 × 525 ô. Ranh hành lang nằm đúng trên đường kẻ ô
const X0 = cu.X0 - 353 * O, Y0 = cu.Y0 - 45 * O, X1 = X0 + N * O, Y1 = Y0 + N * O;
const DO = 16, ND = N * O / DO; // ô loại đất 16 m
const XY = ([lon, lat]) => [(lon - LON) * KX, (lat - LAT) * KY], LL = (x, y) => [LON + x / KX, LAT + y / KY];
const trongHL = (x, y, m = 0) => x > cu.X0 + m && x < cu.X0 + cu.nx * cu.CS - m && y > cu.Y0 + m && y < cu.Y0 + cu.ny * cu.CS - m;
const trong = (x, y, m = 0) => x > X0 + m && x < X1 - m && y > Y0 + m && y < Y1 - m;
const khung = [...LL(X0 - 100, Y0 - 100), ...LL(X1 + 100, Y1 + 100)];
const r1 = v => Math.round(v * 10) / 10;

const phat = '2026-12-16.0';
const XA = 19521090; // xã Thạch Quảng trên OpenStreetMap: ranh sau khi nhập Thạch Lâm, Thạch Tượng (2025)
const [ranh, osm, nhaTho, cao, dat] = await Promise.all([
  diaGioi(XA), duong(...LL(-3570, 2050).reverse(), 11000),
  tileVector(`https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/${phat}/buildings.pmtiles`, khung, 14),
  doCao(khung), loaiDat(khung)
]);

const gioi = ranh.map(XY);
// khoảng cách tới xã: 0 nếu ở trong
const ngoai = (x, y) => {
  let c = false, m = 1e9;
  for (let i = 0, j = gioi.length - 1; i < gioi.length; j = i++) {
    const [a, b] = gioi[i], [u, v] = gioi[j], dx = u - a, dy = v - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
    if (b > y !== v > y && x < dx * (y - b) / dy + a) c = !c;
    m = Math.min(m, Math.hypot(a + dx * t - x, b + dy * t - y));
  }
  return c ? 0 : m;
};

// ---- độ cao: dữ liệu gốc 30 m có nhiễu vài mét; làm mượt mạnh ở chỗ bằng, giữ nguyên sườn núi
let H = Float64Array.from({length: (N + 1) ** 2}, (_, k) => cao(...LL(X0 + k % (N + 1) * O, Y0 + Math.floor(k / (N + 1)) * O)));
const nhoe = (A, lan) => {
  for (; lan--;) {
    const B = new Float64Array(A.length);
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      let s = 0, w = 0;
      for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
        const p = i + a, q = j + b;
        if (p < 0 || q < 0 || p > N || q > N) continue;
        const k = (a ? 1 : 2) * (b ? 1 : 2);
        s += A[q * (N + 1) + p] * k; w += k;
      }
      B[j * (N + 1) + i] = s / w;
    }
    A = B;
  }
  return A;
};
{
  const m = nhoe(H, 6), g = H.map((h, k) => { const i = Math.min(N - 1, Math.max(1, k % (N + 1))), j = Math.min(N - 1, Math.max(1, Math.floor(k / (N + 1)))), t = j * (N + 1) + i; return Math.hypot(m[t + 1] - m[t - 1], m[t + N + 1] - m[t - N - 1]) / (2 * O); });
  const nhe = nhoe(H, 1);
  H = H.map((h, k) => { const t = Math.max(0, Math.min(1, (g[k] - .06) / .14)); return m[k] * (1 - t) + nhe[k] * t; });
}
const hAt = (x, y) => { const a = Math.max(0, Math.min(N - .001, (x - X0) / O)), b = Math.max(0, Math.min(N - .001, (y - Y0) / O)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * (N + 1) + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + N + 1] * (1 - u) + H[k + N + 2] * u) * v; };

// ---- đường, sông, hồ
const RIA = 350; // lấy dư ngoài ranh chừng này mét để mép xã không cụt
const cat = L => { // cắt đường gấp khúc theo khung, trả về nhiều đoạn
  const ra = [];
  let q = [];
  for (const p of L) if (trong(...p) && ngoai(...p) < RIA) q.push(p); else { if (q.length > 1) ra.push(q); q = []; }
  if (q.length > 1) ra.push(q);
  return ra;
};
const gon = (L, e) => { // bỏ điểm thừa (Douglas-Peucker)
  if (L.length < 3) return L;
  const [a, b] = [L[0], L.at(-1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
  let m = 0, k = 0;
  for (let i = 1; i < L.length - 1; i++) { const d = l < 1e-6 ? Math.hypot(L[i][0] - a[0], L[i][1] - a[1]) : Math.abs((L[i][0] - a[0]) * (b[1] - a[1]) - (L[i][1] - a[1]) * (b[0] - a[0])) / l; if (d > m) { m = d; k = i; } }
  return m < e ? [a, b] : [...gon(L.slice(0, k + 1), e).slice(0, -1), ...gon(L.slice(k), e)];
};
const day = L => L.flatMap(p => p.map(r1));
const LOAI = {trunk: 0, primary: 0, secondary: 1, tertiary: 1, unclassified: 2, residential: 3, service: 3, living_street: 3, track: 4, path: 5, footway: 5};
const rd = [], song = [], ho = [], noi = [], day_ = [];
for (const e of osm) {
  const t = e.tags || {}, g = e.geometry?.map(p => XY([p.lon, p.lat]));
  if (e.type === 'node') {
    const [x, y] = XY([e.lon, e.lat]);
    if (t.name && trong(x, y) && !ngoai(x, y)) noi.push({n: t.name, x: Math.round(x), y: Math.round(y), k: t.place ? 'dat' : t.amenity || t.shop || t.power || 'moc'});
    continue;
  }
  if (e.type === 'way' && t.highway in LOAI) for (const q of cat(g)) rd.push([LOAI[t.highway], ...(t.bridge ? [1] : [0]), ...day(gon(q, .6))]);
  if (e.type === 'way' && /river|stream|canal/.test(t.waterway)) for (const q of cat(g)) song.push([/Bưởi/.test(t.name) ? 2 : t.waterway === 'river' ? 1 : 0, ...day(gon(q, 1.5))]);
  if (e.type === 'way' && t.natural === 'water' && t.water !== 'river' && g.length > 3 && g.every(p => trong(...p))) ho.push(day(gon(g, 1.5)));
  if (e.type === 'way' && t.power === 'line') for (const q of cat(g)) day_.push(day(q));
}

// ---- nhà: ghép mảnh bị cắt ở mép tấm bản đồ, đổi thành hình chữ nhật sát nhất
const dt = V => { let s = 0; V.forEach((p, i) => { const q = V[(i + 1) % V.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };
const M = new Map();
for (const f of nhaTho) {
  const V = f.vong[0]?.map(XY);
  if (!V || V.length < 3) continue;
  const a = dt(V), k = f.tag.id;
  if (!M.has(k) || M.get(k).a < a) M.set(k, {a, V, cao: f.tag.height, tang: f.tag.num_floors});
}
const nha = [];
for (const {a, V} of M.values()) {
  let tot = null;
  for (let i = 0; i < V.length; i++) {
    const p = V[i], q = V[(i + 1) % V.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < .5) continue;
    const c = (q[0] - p[0]) / l, s = (q[1] - p[1]) / l, U = V.map(r => r[0] * c + r[1] * s), W = V.map(r => r[1] * c - r[0] * s);
    const u0 = Math.min(...U), u1 = Math.max(...U), w0 = Math.min(...W), w1 = Math.max(...W), S = (u1 - u0) * (w1 - w0);
    if (!tot || S < tot.S) { const u = (u0 + u1) / 2, w = (w0 + w1) / 2; tot = {S, x: u * c - w * s, y: u * s + w * c, g: Math.atan2(s, c), w: u1 - u0, d: w1 - w0}; }
  }
  if (!tot || a < 12) continue;
  const k = Math.sqrt(a / tot.S); // nhà hình chữ L: thu lại cho đúng diện tích
  tot.w *= k; tot.d *= k;
  if (!trong(tot.x, tot.y, 20) || trongHL(tot.x, tot.y, -Math.max(tot.w, tot.d) / 2) || Math.min(tot.w, tot.d) < 2.2 || ngoai(tot.x, tot.y) > RIA) continue;
  if (tot.w < tot.d) { [tot.w, tot.d] = [tot.d, tot.w]; tot.g += Math.PI / 2; }
  nha.push([r1(tot.x), r1(tot.y), Math.round((tot.g % Math.PI + Math.PI) % Math.PI * 100), Math.round(tot.w * 10), Math.round(tot.d * 10)]);
}
nha.sort((a, b) => Math.floor(a[0] / 320) - Math.floor(b[0] / 320) || a[1] - b[1]);

// ---- loại đất: c ruộng, f rừng, b bụi, g cỏ, s khu nhà, p đất trống, w nước
const CH = {10: 'f', 20: 'b', 30: 'g', 40: 'c', 50: 's', 60: 'p', 80: 'w', 90: 'g'};
let loai = '';
for (let j = 0; j < ND; j++) for (let i = 0; i < ND; i++) loai += CH[dat(...LL(X0 + (i + .5) * DO, Y0 + (j + .5) * DO))] || 'f';

const h = Array.from(H, v => Math.round(v * 10));
for (let k = h.length - 1; k > 0; k--) h[k] -= h[k - 1]; // ghi chênh lệch cho nhỏ
const ra = {x: X0, y: Y0, o: O, n: N, h, dO: DO, loai: loai.replace(/(.)\1{2,}/g, (m, c) => c + m.length), gioi: gon(gioi, 2).flatMap(p => p.map(Math.round)), rd, song, ho, day: day_, noi, nha: nha.flat()};
fs.writeFileSync(RA, JSON.stringify(ra));

const tam = cu.PN, dai = rd.reduce((s, r) => { for (let i = 4; i < r.length; i += 2) s += Math.hypot(r[i] - r[i - 2], r[i + 1] - r[i - 1]); return s; }, 0);
let dtX = 0;
gioi.forEach((p, i) => { const q = gioi[(i + 1) % gioi.length]; dtX += p[0] * q[1] - q[0] * p[1]; });
console.log(`Xã rộng ${Math.abs(dtX / 2e6).toFixed(1)} km²`);
console.log(`${nha.length} nhà ngoài hành lang, ${rd.length} đoạn đường dài ${(dai / 1000).toFixed(0)} km, ${song.length} sông suối, ${ho.length} hồ, ${noi.length} địa danh, ${day_.length} đường dây; ${(fs.statSync(RA).size / 1e6).toFixed(2)} MB`);
console.log(`Độ cao tại ngã tư: mới ${hAt(...tam).toFixed(1)}, cảnh cũ ${cu.h[cu.ih]}`);
const lech = [];
for (let m = 0; m < cu.L.length; m += 60) if (trong(...cu.L[m])) lech.push((hAt(...cu.L[m]) - cu.h[m]).toFixed(1));
console.log('Lệch độ cao dọc đường:', lech.join(' '));
