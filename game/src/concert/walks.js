// Đường đi quanh Ngã Ba cho đoàn lân và bà con: chia khu phố thành ô 1 m, ô nào đi được thì tìm lối ngắn nhất tới từng nơi.
// Toạ độ là khung sân khấu (place.js): gốc ở tâm giao lộ, z về phía khán giả.
import {SAN} from './stage.js';

const X0 = -52, X1 = 52, Z0 = -34, Z1 = 86, W = X1 - X0 + 1, H = Z1 - Z0 + 1, {hypot, abs, round, floor, max, min} = Math;
const KE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const xaDoan = (x, z, a, b) => { const u = b.x - a.x, v = b.z - a.z, k = max(0, min(1, ((x - a.x) * u + (z - a.z) * v) / (u * u + v * v || 1))); return hypot(x - a.x - u * k, z - a.z - v * k); };

export function loiDi(cho, nen) {
  const di = new Uint8Array(W * H), o = (x, z) => { const i = round(x) - X0, j = round(z) - Z0; return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  const mat = (x, z) => { const w = cho.W(x, 0, z); return nen.cao(w.x, w.z); }, y0 = cho.cha.position.y;
  const vuong = (x, z) => [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]].some(([a, b]) => { const w = cho.W(x + a, 0, z + b); return nen.chan(w.x, w.z); });
  // chỉ đi trên mặt đường: gần tim đường, không lên sàn diễn
  const doan = cho.duong.flatMap((q, k) => q.slice(1).map((b, i) => [q[i], b, k ? 2.6 : 6.6])).filter(([a, b]) => min(hypot(a.x, a.z), hypot(b.x, b.z)) < 100);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = X0 + i, z = Z0 + j;
    if (abs(x) < SAN.x + 2.2 && z < SAN.z1 + .6 || abs(x) < SAN.bang + .7 && z < 0 || hypot(x, z) < SAN.tron + .7) continue;
    if (doan.some(([a, b, r]) => xaDoan(x, z, a, b) < r) && !vuong(x, z) && mat(x, z) != null) di[j * W + i] = 1;
  }
  // chỉ giữ phần thông với lối giữa
  const loang = (x, z) => {
    const F = new Int16Array(W * H).fill(-1), Q = [];
    const s = o(x, z);
    if (s < 0) return F;
    F[s] = 0; Q.push(s);
    for (let h = 0; h < Q.length; h++) {
      const c = Q[h], i = c % W, j = c / W | 0;
      for (const [a, b] of KE) {
        const I = i + a, J = j + b, n = J * W + I;
        if (I < 0 || J < 0 || I >= W || J >= H || F[n] >= 0 || !di[n] || a && b && !(di[j * W + I] && di[J * W + i])) continue;
        F[n] = F[c] + 1; Q.push(n);
      }
    }
    return F;
  };
  const thong = loang(0, 8), noi = [];
  for (let c = 0; c < W * H; c++) if (thong[c] < 0) di[c] = 0; else noi.push([c % W + X0, (c / W | 0) + Z0]);
  const nho = new Map(), truong = (x, z) => { const k = o(x, z); let F = nho.get(k); if (!F) { if (nho.size > 40) nho.delete(nho.keys().next().value); nho.set(k, F = loang(x, z)); } return F; };
  // từ (x, z) đi tới đích: trả về điểm kế tiếp nên nhắm tới, null nếu không có đường
  const toi = (x, z, dx, dz, buoc = 2) => {
    const F = truong(dx, dz);
    let c = o(x, z);
    if (c < 0) return null;
    if (F[c] < 0) { let g = null, m = 9; for (const q of noi) { const d = hypot(q[0] - x, q[1] - z); if (d < m) { m = d; g = q; } } return g; }
    for (let k = 0; k < buoc && F[c] > 0; k++) { const i = c % W, j = c / W | 0; for (const [a, b] of KE) { const I = i + a, J = j + b, n = J * W + I; if (I >= 0 && J >= 0 && I < W && J < H && F[n] == F[c] - 1 && (!a || !b || di[j * W + I] && di[J * W + i])) { c = n; break; } } }
    return F[c] ? [c % W + X0, (c / W | 0) + Z0] : [dx, dz];
  };
  // cả tuyến đi qua các chỗ dừng, đã vuốt cong; mốc: chỗ dừng ở mét thứ mấy
  const tuyen = moc => {
    let P = [], D = [];
    for (let k = 0; k < moc.length; k++) {
      const [a, b] = moc[k], [c, d] = moc[(k + 1) % moc.length];
      D.push(P.length);
      P.push([a, b]);
      for (let q = [a, b], n = 0; n < 400; n++) { q = toi(...q, c, d, 1); if (!q || q[0] == c && q[1] == d) break; P.push(q); }
    }
    const N = P.length;
    for (let l = 0; l < 6; l++) P = P.map((q, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N]; return [(a[0] + q[0] * 2 + b[0]) / 4, (a[1] + q[1] * 2 + b[1]) / 4]; });
    const S = [0];
    for (let i = 1; i <= N; i++) S.push(S[i - 1] + hypot(P[i % N][0] - P[i - 1][0], P[i % N][1] - P[i - 1][1]));
    const dai = S[N];
    return {dai, moc: D.map(i => S[i]), cho(s) {
      s = (s % dai + dai) % dai;
      let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; S[m] <= s ? a = m : b = m; }
      const u = (s - S[a]) / (S[a + 1] - S[a] || 1), p = P[a], q = P[(a + 1) % N];
      return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    }};
  };
  return {noi, toi, tuyen, thong: (x, z) => { const k = o(x, z); return k >= 0 && di[k] > 0; }, gan: (x, z) => noi.reduce((m, q) => { const d = hypot(q[0] - x, q[1] - z); return d < m[0] ? [d, q] : m; }, [1e9, null])[1], cao: (x, z) => (mat(x, z) ?? y0) - y0};
}
