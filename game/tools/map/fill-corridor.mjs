// Bổ sung nhà và ngõ còn thiếu dọc đường Hồ Chí Minh vào src/data/stage-1.json, để không còn khoảng đất trống mà ngoài đời có nhà.
//   node tools/map/fill-corridor.mjs        (cần mạng và Edge/Chrome, khoảng một phút; chạy lại bao nhiêu lần cũng được)
// Cách làm: dựng trang khi chưa có phần bổ sung, đo trong từng hình nhà thật chỗ nào còn trống, rồi xếp khối nhà vào đúng chỗ trống đó.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from '../tests/browser.mjs';
import {tileVector} from './sources.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TEP = path.join(GOC, 'src/data/stage-1.json'), D = JSON.parse(fs.readFileSync(TEP)), G = JSON.parse(fs.readFileSync(path.join(GOC, 'src/data/village.json')));
const LON = 105.52122614086257, LAT = 20.302002631314956, KX = 111320 * Math.cos(20.3 * Math.PI / 180), KY = 110650;
const LL = (x, y) => [LON + x / KX, LAT + y / KY], XY = ([a, b]) => [(a - LON) * KX, (b - LAT) * KY], r1 = v => Math.round(v * 10) / 10;
const Y1 = D.Y0 + D.ny * D.CS, X1 = D.X0 + D.nx * D.CS, DONG = 352; // phần đường vào trường nhô ra phía đông hành lang
D.b = D.b.filter(b => !b.them);
D.rd = D.rd.filter(r => !r.them);

// Nhà đọc trên ảnh Google Earth 6/2026 mà nguồn mở không có: điểm ảnh trong khung 867 × 957, nhìn từ 260 m, tâm 20.27955 B 105.52235 Đ
const TAY = [
  [[202, 104], [330, 110], [326, 166], [198, 160]], [[336, 108], [370, 112], [364, 172], [330, 168]], [[166, 166], [250, 172], [246, 204], [162, 196]],
  [[724, 250], [812, 250], [812, 378], [724, 366]], [[505, 540], [580, 560], [540, 655], [495, 625]], [[575, 575], [625, 600], [590, 655], [540, 640]]
];
const [tx, ty] = XY([105.52235, 20.27955]), mm = 2 * 260 * Math.tan(17.5 * Math.PI / 180) / 957;

const LC = D.L[D.Z]; // khu Thạch Lâm dựng tay, không thêm ngõ vào
// ---- ngõ có trong dữ liệu xã mà cảnh 1 chưa có
const cachDoan = (x, y, [a, b]) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y);
};
const doan = L => L.slice(1).map((p, i) => [L[i], p]), cu = [...D.rd.flatMap(r => doan(r.q)), ...doan(D.L)];
const xaCu = (x, y) => cu.reduce((m, d) => Math.min(m, cachDoan(x, y, d)), 1e9);
const nuoc = D.rv.flatMap(r => doan(r.q).map(d => [d, r.n ? 26 : r.c === 'river' ? 18 : 6]));
for (const r of G.song) {
  const p = [];
  for (let i = 1; i < r.length; i += 2) p.push([r[i], r[i + 1]]);
  nuoc.push(...doan(p).map(d => [d, [5, 10, 34][r[0]]]));
}
const duoiNuoc = (x, y) => nuoc.some(([d, m]) => cachDoan(x, y, d) < m);
const LOP = {1: 'tertiary', 2: 'unclassified', 3: 'residential', 4: 'residential'};
for (const r of G.rd) {
  if (!LOP[r[0]]) continue;
  const p = [];
  for (let i = 2; i + 3 < r.length; i += 2) {
    const n = Math.max(1, Math.ceil(Math.hypot(r[i + 2] - r[i], r[i + 3] - r[i + 1]) / 5));
    for (let k = 0; k < n; k++) p.push([r1(r[i] + (r[i + 2] - r[i]) * k / n), r1(r[i + 1] + (r[i + 3] - r[i + 1]) * k / n)]);
  }
  p.push(r.slice(-2));
  const moi = p.map(([x, y]) => x > D.X0 + 6 && x < X1 - 6 && y > D.Y0 + 10 && y < Y1 - 10 && xaCu(x, y) > 20 && !duoiNuoc(x, y) && Math.hypot(x - D.PN[0], y - D.PN[1]) > 100 && !(x - LC[0] > -200 && x - LC[0] < 80 && y - LC[1] > -10 && y - LC[1] < 175));
  for (let i = 0; i < p.length; i++) {
    if (!moi[i]) continue;
    let j = i;
    while (j + 1 < p.length && moi[j + 1]) j++;
    if (j - i >= 4) D.rd.push({c: LOP[r[0]], q: p.slice(Math.max(0, i - 1), j + 2), them: 1});
    i = j + 1;
  }
}

// ---- hình nhà thật
const dt = V => Math.abs(V.reduce((s, p, i) => { const q = V[(i + 1) % V.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const F = await tileVector('https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/2026-12-16.0/buildings.pmtiles', [...LL(D.X0 - 30, D.Y0 - 30), ...LL(X1 + DONG, Y1 + 30)], 14), M = new Map();
for (const f of F) {
  const V = f.vong[0]?.map(XY);
  if (V?.length > 2 && (!M.has(f.tag.id) || dt(M.get(f.tag.id)) < dt(V))) M.set(f.tag.id, V);
}
const hinh = [...M.values(), ...TAY.map(q => q.map(([a, b]) => [tx + (a - 433.5) * mm, ty - (b - 478.5) * mm]))]
  .filter(V => dt(V) > 14 && V.every(([x, y]) => x > D.X0 + 8 && x < X1 + DONG && y > D.Y0 + 8 && y < Y1 - 8));

// ---- đo chỗ trống trên trang đã dựng
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lap-nha-')), trang = path.join(tam, 'index.html'), goc = fs.readFileSync(TEP);
fs.writeFileSync(TEP, JSON.stringify(D));
try {
  execFileSync(process.execPath, [path.join(GOC, 'tools/build.mjs'), '--online', '--out=' + trang]);
} catch (e) { fs.writeFileSync(TEP, goc); throw e; }
const b = await mo(320, 180);
let nha;
try {
  const p = await b.tab();
  await p.vao(pathToFileURL(trang).href);
  nha = JSON.parse(await p.chay(`(() => {
    const H = ${JSON.stringify(hinh.map(V => V.map(p => p.map(r1))))}, t = G.tran, {nen, vung} = MANG.xa, {D, ghep: g, rN} = t, ra = [];
    const cach = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * k - x, a[1] + dy * k - y); };
    const RD = D.rd.map(r => ({q: r.q, r: ['primary', 'secondary', 'tertiary'].includes(r.c) ? 3.9 : r.c == 'unclassified' ? 2.9 : 2.2}));
    const trongDa = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
    const da = [];
    const ban = (x, y, doanGan) => {
      const h = rN(x, y, 12), c = g && g.c3.rN(x - g.dx, y - g.dy, 9);
      if (h && h.d < 8 || c && c.d < 5.2 || doanGan.some(([a, b, r]) => cach(x, y, a, b) < r)) return true;
      const X = x - D.PN[0], Y = y - D.PN[1];
      if (X > 0 && X < 38 && Y < 30 && Y > 3.5 - X * .4 && (X < 15.5 && Y > 8 || Y < 12.2 - X * .47)) return true; // chợ ô và phễu ngã tư
      if (nen.che(x, -y) || nen.chan(x, -y)) return true;
      return da.some(q => { const dx = x - q.x, dy = y - q.y; return Math.abs(dx * q.c + dy * q.s) < q.w / 2 + .3 && Math.abs(dy * q.c - dx * q.s) < q.d / 2 + .3; });
    };
    for (const V of H) {
      // hướng của cạnh dài nhất
      let l = 0, c = 1, s = 0;
      V.forEach((p, i) => { const q = V[(i + 1) % V.length], m = Math.hypot(q[0] - p[0], q[1] - p[1]); if (m > l) { l = m; c = (q[0] - p[0]) / m; s = (q[1] - p[1]) / m; } });
      const U = V.map(p => p[0] * c + p[1] * s), W = V.map(p => p[1] * c - p[0] * s), u0 = Math.min(...U), w0 = Math.min(...W), n = Math.floor(Math.max(...U) - u0), m = Math.floor(Math.max(...W) - w0);
      if (n < 3 || m < 3) continue;
      const mx = V[0][0], my = V[0][1], gan = [];
      for (const r of RD) for (let i = 1; i < r.q.length; i++) if (cach(mx, my, r.q[i - 1], r.q[i]) < n + m + 6) gan.push([r.q[i - 1], r.q[i], r.r]);
      const O = Array.from({length: m}, (_, j) => Array.from({length: n}, (_, i) => { const u = u0 + i + .5, w = w0 + j + .5, x = u * c - w * s, y = u * s + w * c; return trongDa(x, y, V) && !ban(x, y, gan); }));
      // rút dần hình chữ nhật trống lớn nhất, cạnh nào cũng từ 3,5 m
      for (let lan = 0; lan < 6; lan++) {
        let tot = null;
        const cao = Array(n).fill(0);
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
          cao[i] = O[j][i] ? cao[i] + 1 : 0;
          let h = 99;
          for (let k = i; k >= 0 && cao[k]; k--) { h = Math.min(h, cao[k]); const a = i - k + 1; if (a > 3 && h > 3 && (!tot || a * h > tot.S)) tot = {S: a * h, i0: k, a, j0: j - h + 1, h}; }
        }
        if (!tot) break;
        for (let j = tot.j0; j < tot.j0 + tot.h; j++) for (let i = tot.i0; i < tot.i0 + tot.a; i++) O[j][i] = false;
        // khối quá dài thì chia thành từng nhà như dãy phố thật
        const doc = tot.a >= tot.h, dai = Math.max(tot.a, tot.h), so = Math.min(tot.a, tot.h) < 24 ? Math.max(1, Math.round(dai / 15)) : 1;
        for (let k = 0; k < so; k++) {
          const uu = doc ? tot.a / so : tot.a, ww = doc ? tot.h : tot.h / so, u = u0 + tot.i0 + uu * (doc ? k + .5 : .5), w = w0 + tot.j0 + ww * (doc ? .5 : k + .5);
          const q = {x: u * c - w * s, y: u * s + w * c, c, s, w: uu, d: ww, a: Math.atan2(s, c)};
          da.push(q); ra.push(q);
        }
      }
    }
    // Mặt phố quanh ngã tư là dãy nhà liền nhau: khe 5 đến 16 m còn sót giữa hai nhà thì dựng thêm nhà ống vào.
    const V_ = vung.V, RDG = RD.flatMap(r => r.q.slice(1).map((p, i) => [r.q[i], p, r.r])).filter(([a]) => Math.hypot(a[0] - D.PN[0], a[1] - D.PN[1]) < 620);
    for (const s of [-1, 1]) {
      let dau = null;
      for (let m = -450; m <= 450; m++) {
        const f = D.ih + m / 4, cot = [];
        for (let k = 9.5; k <= 20; k += 1.5) cot.push(t.Pt(f, s * k));
        const trong = !(m > -10 && m < 34) && !(m > 38 && m < 66) && cot.every(p => !ban(p[0], p[1], RDG) && !(V_.coGi(p[0], p[1]) & 8));
        if (trong) { dau ??= m; continue; }
        if (dau != null && m - dau >= 5 && m - dau <= 16 && !cot.some(p => RDG.some(([a, b, r]) => cach(p[0], p[1], a, b) < r))) {
          const so = Math.max(1, Math.round((m - dau) / 7)), w = (m - dau) / so;
          for (let i = 0; i < so; i++) {
            const g = D.ih + (dau + w * (i + .5)) / 4, p = t.Pt(g, s * 14.8), a = t.Pt(g - .5, 0), b = t.Pt(g + .5, 0), e = Math.atan2(b[1] - a[1], b[0] - a[0]);
            ra.push({x: p[0], y: p[1], a: e, c: Math.cos(e), s: Math.sin(e), w: w - .5, d: 10.5});
          }
        }
        dau = null;
      }
    }
    return JSON.stringify(ra.map(({x, y, a, w, d}) => {
      const c = g && g.c3.rN(x - g.dx, y - g.dy, 70);
      return {x, y, a, w, d, g: x > D.X0 + D.nx * D.CS - 4 || g && (g.trong(x - g.dx, y - g.dy) || c && c.f > 5) ? 1 : 0};
    }));
  })()`));
} finally {
  await b.dong();
  fs.writeFileSync(TEP, goc);
  fs.rmSync(tam, {recursive: true, force: true});
}
const bam = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
for (const h of nha) {
  let i = 0, m = 1e9;
  D.L.forEach((p, k) => { const l = Math.hypot(p[0] - h.x, p[1] - h.y); if (l < m) { m = l; i = k; } });
  const a = D.L[Math.max(0, i - 1)], e = D.L[Math.min(D.L.length - 1, i + 1)], u = bam(h.x, h.y);
  const [w, d, g] = h.w >= h.d ? [h.w, h.d, h.a] : [h.d, h.w, h.a + Math.PI / 2];
  D.b.push({x: r1(h.x), y: r1(h.y), a: Math.round(g * 1000) / 1000, w: r1(w), d: r1(d), k: u < .6 ? 'red' : u < .78 ? 'grey' : u < .92 ? 'green' : 'white', i, r: Math.round(m),
    sd: (h.x - a[0]) * (e[1] - a[1]) - (h.y - a[1]) * (e[0] - a[0]) > 0 ? 1 : -1, fr: 0, them: 1, ...h.g && {ghep: 1}});
}
fs.writeFileSync(TEP, JSON.stringify(D));
const dai = D.rd.filter(r => r.them).reduce((s, r) => s + doan(r.q).reduce((t, [a, c]) => t + Math.hypot(c[0] - a[0], c[1] - a[1]), 0), 0);
console.log(`${hinh.length} hình nhà thật. Thêm ${nha.length} khối nhà (${nha.filter(h => h.g).length} quanh đường vào trường), ${(dai / 1000).toFixed(1)} km ngõ`);
