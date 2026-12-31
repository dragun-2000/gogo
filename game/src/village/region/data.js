// Đọc data/village.json: mặt đất, sông, đường, cầu, nhà và sân trong địa giới xã.
// Toạ độ trong tệp này: x về đông, y về bắc (mét). Cảnh 3D dùng z = -y.
// Hành lang 960 m dọc đường Hồ Chí Minh do scenes/stage-1 dựng; ở đây chỉ lo phần ngoài và khớp mép.
import {tranhDuong} from '../../scenes/common/clear-road.js';
import {DAT_VUON, THEM_RONG, noRong} from '../../data/doanh-thu-garden.js';

export const BUOC_KHOI = 35; // số ô đất mỗi cạnh của một khối lưới
const RONG_SONG = [2.2, 5.5, 25]; // nửa bề rộng: suối, sông nhánh, sông Bưởi (đo trên ảnh vệ tinh)
const RONG_DUONG = [7.6, 6, 4.2, 3.2, 2.6, 1.3];
const TREN_DAT = .13; // mặt đường cao hơn đất chừng này

export const bam = (x, y, k = 0) => { // số "ngẫu nhiên" cố định theo chỗ
  const s = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
};
export const muot = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// thacMay: khu Thác Mây của cảnh 2 (scenes/stage-1/may-waterfall.js), cũng tự dựng lấy đất
// ghep: phần cảnh 3 đặt trong xã (scenes/stage-1/kindergarten-road.js), có ô đất riêng nhô ra ngoài hành lang
export function docDuLieu(G, D, gy, ghep, thacMay) {
  const {x: X0, y: Y0, o: O, n: N} = G, M = N + 1, X1 = X0 + N * O, Y1 = Y0 + N * O;
  const HL = {x0: D.X0, x1: D.X0 + D.nx * D.CS, y0: D.Y0, y1: Y0 + Math.floor((D.Y0 + D.ny * D.CS - 4 - Y0) / O) * O}, HL2 = ghep?.HL2, HL3 = thacMay?.HL3;
  const trongO = (r, x, y, m) => x > r.x0 + m && x < r.x1 - m && y > r.y0 + m && y < r.y1 - m;
  // phần đất do cảnh 1 (và cảnh 3) dựng; m > 0 thu vào, m < 0 nới ra
  const trongHL = (x, y, m = 0) => trongO(HL, x, y, m) || !!HL3 && trongO(HL3, x, y, m) || !!HL2 && (trongO(HL2, x, y, m) || x > HL.x1 - 60 && x < HL.x1 + 60 && y > HL2.y0 + m && y < HL2.y1 - m);
  const H = new Float32Array(M * M);
  for (let k = 0, s = 0; k < H.length; k++) H[k] = (s += G.h[k]) / 10;
  const day = (L, b) => { // chia nhỏ đường gấp khúc
    const ra = [];
    for (let i = 0; i < L.length - 1; i++) {
      const [a, c] = [L[i], L[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / b));
      for (let k = 0; k < n; k++) ra.push([a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n]);
    }
    ra.push(L.at(-1));
    return ra;
  };
  const cap = L => { const ra = []; for (let i = 0; i < L.length; i += 2) ra.push([L[i], L[i + 1]]); return ra; };

  // ô đất nào đã có cảnh 1 lo; đỉnh nằm trên mép thì lấy đúng độ cao của cảnh 1, rồi chuyển dần ra ngoài
  const DAN = 5, kep = (v, a, b) => Math.max(a, Math.min(b, v));
  const KH = [HL, ...HL2 ? [HL2] : [], ...HL3 ? [HL3] : []].map(r => ({r, i0: Math.round((r.x0 - X0) / O), i1: Math.round((r.x1 - X0) / O), j0: Math.round((r.y0 - Y0) / O), j1: Math.round((r.y1 - Y0) / O)}));
  const oHL = (i, j) => KH.some(k => i >= k.i0 && i < k.i1 && j >= k.j0 && j < k.j1);
  const mep = new Map(), hMep = (r, i, j) => {
    const k = j * M + i;
    if (!mep.has(k)) mep.set(k, gy(kep(X0 + i * O, r.x0 + 3, r.x1 - 3), kep(Y0 + j * O, r.y0 + 3, r.y1 - 3)));
    return mep.get(k);
  };
  {
    const goc = H.slice();
    for (const {r, i0, i1, j0, j1} of KH)
      for (let j = Math.max(0, j0 - DAN); j <= Math.min(N, j1 + DAN); j++)
        for (let i = i0 - DAN; i <= i1 + DAN; i++) {
          const a = kep(i, i0, i1), b = kep(j, j0, j1), d = Math.hypot(i - a, j - b);
          if (i > i0 && i < i1 && j > j0 && j < j1 || d >= DAN) continue;
          const k = j * M + i, t = 1 - d / DAN;
          H[k] += (hMep(r, a, b) - goc[b * M + a]) * t;
        }
    // đỉnh trên mép luôn đúng bằng cảnh 1, kể cả ở góc giáp hai khối
    for (const {r, i0, i1, j0, j1} of KH) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (i === i0 || i === i1 || j === j0 || j === j1) H[j * M + i] = hMep(r, i, j) - .02;
  }

  // ---- địa giới xã
  const gioi = [];
  for (let i = 0; i < G.gioi.length; i += 2) gioi.push([G.gioi[i], G.gioi[i + 1]]);
  const oXa = new Uint8Array(N * N); // ô 32 m nằm trong xã
  for (let j = 0; j < N; j++) {
    const y = Y0 + (j + .5) * O, L = [];
    for (let a = 0, b = gioi.length - 1; a < gioi.length; b = a++) { const [p, q] = [gioi[a], gioi[b]]; if (p[1] > y !== q[1] > y) L.push((q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]); }
    L.sort((a, b) => a - b);
    for (let k = 0; k + 1 < L.length; k += 2) for (let i = Math.max(0, Math.round((L[k] - X0) / O)); i < Math.min(N, Math.round((L[k + 1] - X0) / O)); i++) oXa[j * N + i] = 1;
  }
  const trongXa = (x, y) => { const i = Math.floor((x - X0) / O), j = Math.floor((y - Y0) / O); return i >= 0 && j >= 0 && i < N && j < N && oXa[j * N + i] === 1; };

  const tam = (x, y) => { // độ cao trên đúng tam giác được vẽ
    const a = kep((x - X0) / O, 0, N - .0001), b = kep((y - Y0) / O, 0, N - .0001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * M + i;
    return u + v < 1 ? H[k] * (1 - u - v) + H[k + 1] * u + H[k + M] * v : H[k + M + 1] * (u + v - 1) + H[k + M] * (1 - u) + H[k + 1] * (1 - v);
  };

  // ---- sông: vuốt cong đường gấp khúc của bản đồ, mặt nước bằng phẳng theo dòng
  const vuot = L => { for (let k = 0; k < 2; k++) L = [L[0], ...L.slice(1).flatMap((b, i) => [[L[i][0] * .75 + b[0] * .25, L[i][1] * .75 + b[1] * .25], [L[i][0] * .25 + b[0] * .75, L[i][1] * .25 + b[1] * .75]]), L.at(-1)]; return L; };
  const song = G.song.map(r => {
    const p = day(vuot(cap(r.slice(1))), 10), w = RONG_SONG[r[0]];
    const z = p.map(([x, y]) => Math.min(tam(x, y), tam(x + 18, y), tam(x - 18, y), tam(x, y + 18), tam(x, y - 18)) - [.8, 1.4, 2.2][r[0]]);
    for (let k = 0; k < 80; k++) for (let i = 0, truoc = z[0]; i < z.length; i++) { const v = z[i]; z[i] = (truoc + v * 2 + z[Math.min(z.length - 1, i + 1)]) / 4; truoc = v; }
    // xanh: khúc suối trước Vườn Hoa Doanh Thu, rộng và trong xanh hơn; wa: nửa bề rộng từng điểm
    const xanh = p.map(q => r[0] === 1 ? noRong(...q) : 0);
    return {p, w, z, xanh, wa: xanh.map(t => w + THEM_RONG * t)};
  });
  // chỗ hai dòng gặp nhau: mặt nước dòng nhỏ kéo cho bằng dòng lớn
  [...song].sort((a, b) => b.w - a.w).forEach((s, n, L) => {
    for (const dau of [0, s.p.length - 1]) {
      let m = 30, z = null;
      for (const t of L.slice(0, n)) t.p.forEach((q, i) => { const d = Math.hypot(q[0] - s.p[dau][0], q[1] - s.p[dau][1]); if (d < m) { m = d; z = t.z[i]; } });
      if (z === null) continue;
      const lech = z - s.z[dau];
      for (let k = 0; k < 40 && k < s.p.length; k++) s.z[dau ? dau - k : k] += lech * (1 - muot(s.w > 20 ? 2 : 4, 40, k));
    }
  });
  const oS = new Map(), CS = 80; // tra khúc sông gần nhất
  song.forEach((s, a) => s.p.forEach((p, i) => { const k = Math.floor(p[0] / CS) * 4096 + Math.floor(p[1] / CS); oS.has(k) || oS.set(k, []); oS.get(k).push([a, i]); }));
  // ô có sông ở chính nó hoặc 8 ô quanh nó: phần lớn xã không có, khỏi phải tìm
  const coS = new Set(), quanhS = new Map();
  for (const k of oS.keys()) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) coS.add(k + i * 4096 + j);
  const ganSong = (x, y, r) => { // d: cách mép nước, âm là đang ở trong lòng sông
    let m = r, q = null;
    const a = Math.floor(x / CS), b = Math.floor(y / CS), n = Math.ceil((r + 25) / CS);
    if (n === 1) {
      const o = a * 4096 + b;
      if (!coS.has(o)) return null;
      let L = quanhS.get(o);
      if (!L) { // các khúc trong 9 ô quanh đây, đúng thứ tự tìm bên dưới: [ax, ay, dx, dy, dài², nửa rộng, dòng, khúc]
        L = [];
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [s, k] of oS.get((a + i) * 4096 + b + j) || []) {
          const S = song[s], A = S.p[k], B = S.p[k + 1] || A, dx = B[0] - A[0], dy = B[1] - A[1];
          L.push(A[0], A[1], dx, dy, dx * dx + dy * dy || 1, S.wa[k], s, k);
        }
        quanhS.set(o, L = Float64Array.from(L));
      }
      let tot = -1, tt = 0;
      for (let i = 0; i < L.length; i += 8) {
        const ax = L[i], ay = L[i + 1], dx = L[i + 2], dy = L[i + 3], t = kep(((x - ax) * dx + (y - ay) * dy) / L[i + 4], 0, 1), ux = ax + dx * t - x, uy = ay + dy * t - y, gh = m + L[i + 5];
        if (ux * ux + uy * uy > gh * gh + 1e-3 && gh > 0) continue; // chắc chắn xa hơn, khỏi khai căn
        const d = Math.hypot(ux, uy) - L[i + 5];
        if (d < m) { m = d; tot = i; tt = t; }
      }
      if (tot < 0) return null;
      const S = song[L[tot + 6]], k = L[tot + 7];
      return {d: m, z: S.z[k] + ((S.z[k + 1] ?? S.z[k]) - S.z[k]) * tt, w: S.w};
    }
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const [s, k] of oS.get((a + i) * 4096 + b + j) || []) {
      const S = song[s], A = S.p[k], B = S.p[k + 1] || A, dx = B[0] - A[0], dy = B[1] - A[1], t = kep(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(A[0] + dx * t - x, A[1] + dy * t - y) - S.wa[k];
      if (d < m) { m = d; q = {d, z: S.z[k] + ((S.z[k + 1] ?? S.z[k]) - S.z[k]) * t, w: S.w}; }
    }
    return q;
  };
  // ô 32 m quá thô để thấy lòng sông: ô nào có sông thì chia nhỏ (ground.js) và lấy độ cao đã khoét ở `tamSong`
  const BO = w => w > 20 ? 18 : w > 5 ? 11 : 8, oSong = new Uint8Array(N * N);
  for (const s of song) for (const [i, [x, y]] of s.p.entries()) {
    const r = s.wa[i] + BO(s.w) + 5;
    for (let j = Math.max(0, Math.floor((y - r - Y0) / O)); j <= Math.min(N - 1, Math.floor((y + r - Y0) / O)); j++)
      for (let i = Math.max(0, Math.floor((x - r - X0) / O)); i <= Math.min(N - 1, Math.floor((x + r - X0) / O)); i++) if (!oHL(i, j)) oSong[j * N + i] = Math.max(oSong[j * N + i], s.w > 20 ? 1 : 2);
  }
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { // bờ luôn cao hơn mặt nước
    const x = X0 + i * O, y = Y0 + j * O;
    if (trongHL(x, y, -1)) continue;
    const q = ganSong(x, y, 34);
    if (q) { const k = j * M + i; H[k] = Math.max(H[k], q.z + (q.w > 20 ? 1.6 : .7)); }
  }
  const tamSong = (x, y) => {
    const i = Math.floor((x - X0) / O), j = Math.floor((y - Y0) / O), h = tam(x, y);
    if (i < 0 || j < 0 || i >= N || j >= N || !oSong[j * N + i]) return h;
    const q = ganSong(x, y, 18);
    if (!q || q.d >= BO(q.w)) return h;
    const bo = q.z + .35, sau = q.w > 20 ? 2.6 : q.w > 5 ? 1.2 : .7;
    return q.d < 1.5 ? q.z - sau + (bo - q.z + sau) * muot(-q.w * .6 - .8, 1.5, q.d) : bo + (h - bo) * muot(1.5, BO(q.w), q.d);
  };
  const ho = G.ho.map(cap).filter(p => !trongHL(p[0][0], p[0][1])).map(p => ({p, z: Math.min(...p.map(q => tam(...q))) - .3}));
  const trongDa = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  for (const h of ho) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) if (trongDa(X0 + i * O, Y0 + j * O, h.p)) H[j * M + i] = h.z - 1.6;

  // ---- ô 4 m: 1 đường, 2 nhà, 4 sân, 8 nước
  // bảng đánh dấu chia mảnh 128 × 128 ô, mảnh nào có đường, nhà, sông mới tạo: cả bảng thì tốn 17 MB mà phần lớn trống
  const OM = 4, NO = N * O / OM, MANH = Math.ceil(NO / 128), che = new Array(MANH * MANH).fill(null);
  const danh = (x, y, v) => { const i = Math.floor((x - X0) / OM), j = Math.floor((y - Y0) / OM); if (i >= 0 && j >= 0 && i < NO && j < NO) (che[(j >> 7) * MANH + (i >> 7)] ??= new Uint8Array(16384))[(j & 127) * 128 + (i & 127)] |= v; };
  const coGi = (x, y) => { const i = Math.floor((x - X0) / OM), j = Math.floor((y - Y0) / OM); return i >= 0 && j >= 0 && i < NO && j < NO ? che[(j >> 7) * MANH + (i >> 7)]?.[(j & 127) * 128 + (i & 127)] || 0 : 255; };
  for (const s of song) s.p.forEach((p, i) => { const w = s.wa[i]; for (let a = -w - 3; a <= w + 3; a += 3) for (let b = -w - 3; b <= w + 3; b += 3) if (a * a + b * b < (w + 3) ** 2) danh(p[0] + a, p[1] + b, 8); });
  for (let x = -3200; x < -3080; x += 2) for (let y = 5140; y < 5186; y += 2) if (trongDa(x, y, DAT_VUON)) danh(x, y, 6); // Vườn Hoa Doanh Thu trồng cây riêng
  for (const h of ho) { const xs = h.p.map(q => q[0]), ys = h.p.map(q => q[1]); for (let x = Math.min(...xs); x < Math.max(...xs); x += 3) for (let y = Math.min(...ys); y < Math.max(...ys); y += 3) if (trongDa(x, y, h.p)) danh(x, y, 8); }

  // ---- đường: điểm mỗi 8 m, độ cao bám đất; qua sông thì thành cầu
  const duong = [], cau = [];
  for (const r of G.rd) {
    const loai = r[0], w = RONG_DUONG[loai], p = day(cap(r.slice(2)), 8), noi = p.map(() => false);
    // cảnh 1 dừng đường Hồ Chí Minh trước mép hành lang hơn trăm mét: vẽ nốt và kéo cho khớp đầu đường đã có
    if (loai === 0) for (const [E, s] of [[D.L[0], -1], [D.L.at(-1), 1]]) {
      let m = 60, g = -1;
      p.forEach((q, i) => { const l = Math.hypot(q[0] - E[0], q[1] - E[1]); if (l < m) { m = l; g = i; } });
      if (g < 0) continue;
      const dx = E[0] - p[g][0], dy = E[1] - p[g][1];
      p.forEach((q, i) => {
        const xa = (q[1] - p[g][1]) * s;
        if (xa < -9 || Math.abs(i - g) > 60) return;
        noi[i] = true;
        const t = 1 - muot(0, 170, xa);
        p[i] = [q[0] + dx * t, q[1] + dy * t];
      });
    }
    // đường vào Thác Mây: kéo đầu đường ngoài khu cho khớp với đường trong khu
    if (HL3 && loai < 4) for (const E of thacMay.mep) {
      const g = p.findIndex((q, i) => i && (q[0] - E[0]) * (p[i - 1][0] - E[0]) <= 0 && Math.abs(q[1] - E[1]) < 25);
      if (g < 0) continue;
      const s = E[0] === HL3.x1 ? 1 : -1, dy = E[1] - p[g][1];
      p.forEach((q, i) => {
        const xa = (q[0] - E[0]) * s;
        if (xa < -9 || xa > 120 || Math.abs(i - g) > 20) return;
        noi[i] = true;
        p[i] = [q[0], q[1] + dy * (1 - muot(0, 100, xa))];
      });
    }
    const z = p.map(q => (trongHL(...q, 2) ? gy(...q) : tam(...q)) + TREN_DAT), nuoc = p.map(q => trongHL(...q) ? null : ganSong(...q, 9)), la = p.map(() => 0);
    for (let a = 0; a < p.length; a++) {
      if (!nuoc[a]) continue;
      let b = a;
      while (b + 1 < p.length && nuoc[b + 1]) b++;
      const s = nuoc[a].w, qua = a > 0 && b < p.length - 1 && (b - a) * 8 < s * 5 + 40, z0 = Math.max(z[Math.max(0, a - 1)], nuoc[a].z + 1.4), z1 = Math.max(z[Math.min(p.length - 1, b + 1)], nuoc[b].z + 1.4);
      for (let i = a; i <= b; i++) { z[i] = qua ? z0 + (z1 - z0) * (i - a + 1) / (b - a + 2) : Math.max(z[i], nuoc[i].z + 1.2); la[i] = 1; }
      if (qua) cau.push({p: p.slice(a - 1, b + 2), z: z.slice(a - 1, b + 2), w: Math.max(w, 3) + .6});
      a = b;
    }
    duong.push({loai, w, p, z, la, noi});
    for (const [x, y] of day(p, 3)) for (let a = -w / 2 - .5; a <= w / 2 + .5; a += 2) for (let b = -w / 2 - .5; b <= w / 2 + .5; b += 2) danh(x + a, y + b, 1);
  }
  const oD = new Map(), CD = 64;
  duong.forEach((r, a) => { if (r.loai < 5) r.p.forEach((p, i) => { const k = Math.floor(p[0] / CD) * 4096 + Math.floor(p[1] / CD); oD.has(k) || oD.set(k, []); oD.get(k).push([a, i]); }); });
  const ganDuong = (x, y, r) => {
    let m = r, q = null;
    const a = Math.floor(x / CD), b = Math.floor(y / CD), n = Math.ceil(r / CD);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const [s, k] of oD.get((a + i) * 4096 + b + j) || []) {
      const p = duong[s].p[k], d = Math.hypot(p[0] - x, p[1] - y);
      if (d < m) { m = d; q = {d, x: p[0], y: p[1], loai: duong[s].loai, r: duong[s], i: k}; }
    }
    return q;
  };

  // ---- nhà: hướng cửa quay ra đường gần nhất; sân và tường rào phía trước nếu còn chỗ
  let nha = [];
  for (let i = 0; i < G.nha.length; i += 5) {
    if (trongHL(G.nha[i], G.nha[i + 1])) continue;
    let g = G.nha[i + 2] / 100, w = G.nha[i + 3] / 10, d = G.nha[i + 4] / 10;
    const x0 = G.nha[i], y0 = G.nha[i + 1], q = ganDuong(x0, y0, 130), S = w * d;
    // mặt trước là cạnh nào nhìn ra đường; nhà sát đường lớn thì có thể là đầu hồi (nhà ống)
    let tot = -9, gg = g, doi = false;
    const hx = q ? q.x - x0 : Math.sin(1), hy = q ? q.y - y0 : -1, l = Math.hypot(hx, hy) || 1;
    for (let k = 0; k < 4; k++) {
      const a = g + k * Math.PI / 2, v = (Math.sin(a) * hx - Math.cos(a) * hy) / l + (k % 2 ? q && q.loai < 3 && q.d < 22 ? .1 : -.45 : 0);
      if (v > tot) { tot = v; gg = a; doi = k % 2 === 1; }
    }
    if (doi) [w, d] = [d, w];
    let x = x0, y = y0;
    if (q) { // nhà lấn ra mặt đường thì lùi vào: hình nhà và tim đường lấy từ hai nguồn, lệch nhau vài mét
      const thieu = d / 2 * Math.abs(tot) + w / 2 * Math.sqrt(Math.max(0, 1 - tot * tot)) + RONG_DUONG[q.loai] / 2 + 1 - q.d;
      if (thieu > 0) { const k = Math.min(thieu, 6) / l; x -= hx * k; y -= hy * k; }
    }
    nha.push({x, y, g: gg, w, d, S, q: q ? {d: q.d, loai: q.loai} : null, san: null});
  }
  tranhDuong(nha, duong.filter(r => r.loai < 5).map(r => ({p: r.p, r: r.w / 2})), 'g');
  nha = nha.filter(h => !h.boDi);
  for (const {x, y, g, w, d} of nha) {
    const c = Math.cos(g), s = Math.sin(g);
    for (let a = -w / 2; a <= w / 2 + 1; a += 2) for (let b = -d / 2; b <= d / 2 + 1; b += 2) { const A = Math.min(a, w / 2), B = Math.min(b, d / 2); danh(x + A * c - B * s, y + A * s + B * c, 2); }
  }
  // toạ độ của điểm (a ngang, b về phía trước) theo nhà
  const theo = (h, a, b) => [h.x + a * Math.cos(h.g) + b * Math.sin(h.g), h.y + a * Math.sin(h.g) - b * Math.cos(h.g)];
  for (const h of nha) {
    if (h.S < 34 || h.q && h.q.loai < 3 && h.q.d < h.d / 2 + 9) continue;
    const rong = h.w + 2 + 4 * bam(h.x, h.y, 3);
    for (const sau of [10, 7, 4.5]) {
      let duoc = true;
      for (let a = -rong / 2; duoc && a <= rong / 2 + .1; a += rong / 4) for (let b = h.d / 2 + 2.5; b <= h.d / 2 + sau; b += 2) if (coGi(...theo(h, a, b))) { duoc = false; break; }
      if (!duoc) continue;
      h.san = {rong, sau, rao: bam(h.x, h.y, 5) < .62};
      for (let a = -rong / 2; a <= rong / 2; a += 2) for (let b = h.d / 2 + 1; b <= h.d / 2 + sau; b += 2) danh(...theo(h, a, b), 4);
      break;
    }
  }
  const CN = 40, oN = new Map();
  nha.forEach(h => {
    const r = Math.max(h.w, h.d) / 2 + (h.san ? h.san.sau : 0) + 1;
    for (let a = Math.floor((h.x - r) / CN); a <= Math.floor((h.x + r) / CN); a++) for (let b = Math.floor((h.y - r) / CN); b <= Math.floor((h.y + r) / CN); b++) { const k = a * 4096 + b; oN.has(k) || oN.set(k, []); oN.get(k).push(h); }
  });
  const CONG_RONG = 2.8; // khoảng hở giữa hai trụ cổng nhà
  const vuongNha = (x, y, chiNha) => {
    for (const h of oN.get(Math.floor(x / CN) * 4096 + Math.floor(y / CN)) || []) {
      const dx = x - h.x, dy = y - h.y, a = dx * Math.cos(h.g) + dy * Math.sin(h.g), b = dx * Math.sin(h.g) - dy * Math.cos(h.g);
      if (Math.abs(a) < h.w / 2 + .1 && Math.abs(b) < h.d / 2 + .1) return h;
      if (chiNha || !h.san?.rao) continue;
      const {rong, sau} = h.san, t = h.d / 2 + sau;
      if (b > h.d / 2 && b < t + .15 && (Math.abs(Math.abs(a) - rong / 2) < .15 || Math.abs(b - t) < .15 && Math.abs(a) < rong / 2 && Math.abs(a) > CONG_RONG / 2)) return h;
    }
    return null;
  };

  // độ cao để đi: mặt cầu, mặt đường hoặc đất
  const cao = (x, y) => {
    for (const c of cau) {
      const m = c.p[c.p.length >> 1];
      if (Math.abs(m[0] - x) > 200 || Math.abs(m[1] - y) > 200) continue;
      for (let i = 0; i < c.p.length - 1; i++) {
        const [a, b] = [c.p[i], c.p[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, t = ((x - a[0]) * dx + (y - a[1]) * dy) / l2;
        if (t >= -.05 && t <= 1.05 && Math.abs((x - a[0]) * dy - (y - a[1]) * dx) / Math.sqrt(l2) < c.w / 2) return c.z[i] + (c.z[i + 1] - c.z[i]) * t;
      }
    }
    return tamSong(x, y) + (coGi(x, y) & 1 ? TREN_DAT : 0);
  };

  // ---- loại đất và thửa ruộng
  const {dO} = G, ND = N * O / dO, LD = new Uint8Array(ND * ND);
  for (let i = 0, k = 0; i < G.loai.length;) {
    const c = G.loai.charCodeAt(i++);
    let n = 0;
    while (G.loai.charCodeAt(i) < 58) n = n * 10 + G.loai.charCodeAt(i++) - 48;
    LD.fill(c, k, k += n || 1);
  }
  const loaiO = (x, y) => { const i = Math.floor((x - X0) / dO), j = Math.floor((y - Y0) / dO); return i >= 0 && j >= 0 && i < ND && j < ND ? String.fromCharCode(LD[j * ND + i]) : 'f'; };
  // thửa: trong mỗi khoảnh 180 m các thửa cùng hướng; trả về loại cây 0..5 và khoảng cách tới bờ
  const thua = (x, y) => {
    const a = Math.floor(x / 180), b = Math.floor(y / 180), g = bam(a, b) * 1.5, c = Math.cos(g), s = Math.sin(g), u = x * c + y * s, v = y * c - x * s;
    const W = 24 + 16 * bam(a, b, 1), L = 46 + 34 * bam(a, b, 2), i = Math.floor(u / W), j = Math.floor(v / L + bam(i, a, 4)), fu = (u / W - i) * W, fv = (v / L + bam(i, a, 4) - j) * L;
    const r = bam(i, j, 7);
    return {k: r < .36 ? 0 : r < .5 ? 1 : r < .7 ? 2 : r < .82 ? 3 : r < .92 ? 4 : 5, r: bam(i, j, 8), bo: Math.min(fu, W - fu, fv, L - fv)};
  };
  const trongVung = (x, y, m = 0) => x > X0 + m && x < X1 - m && y > Y0 + m && y < Y1 - m;
  return {G, D, X0, Y0, X1, Y1, O, N, M, H, HL, KH, oHL, gioi, trongXa, trongHL, trongVung, tam: tamSong, tamTho: tam, oSong, cao, song, ho, duong, cau, nha, ganDuong, ganSong, vuongNha, coGi, danh, theo, loaiO, thua, noi: G.noi, day: G.day.map(cap), CONG_RONG};
}
