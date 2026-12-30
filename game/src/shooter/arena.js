// Khu đấu nhìn bằng số: chỗ nào đứng được, đạn có bay lọt không, chỗ nào là mặt đường,
// và "trường dẫn đường" cho máy: mỗi ô 2 m ghi còn bao xa nữa tới đích, tính một lần rồi dùng lại. Đi bộ và lái xe dùng hai lưới riêng.
import {NGA_TU, R_KHU} from './roads.js';

export const BK = .26; // nửa bề ngang người
const O = 2, N = Math.ceil(R_KHU * 2 / O / 4) * 4, X0 = Math.round(NGA_TU[0] - R_KHU), Z0 = Math.round(-NGA_TU[1] - R_KHU), NH = N * 4; // NH: số ô nửa mét mỗi cạnh
const GOT = .13, CAY = .22;
const BEN = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]; // tám hướng kề, hướng i + 4 là ngược lại
// trong một ô 2 m có 16 ô nửa mét, thử từ giữa ra
const THU = [5, 6, 9, 10, 1, 2, 4, 7, 8, 11, 13, 14, 0, 3, 12, 15];

export function khuDau({nen, duong}) {
  /* Nền đo theo ô nửa mét, vật chỉ chạm một góc cũng tính bít cả ô, nên khe hở trong bản đồ hẹp hơn khe nhìn thấy.
     Bù lại: ô bít nằm sát một khe hẹp (1 hay 2 ô trống) thì gọt bớt GOT mét ở mép quay ra khe; gốc cây chỉ tính một vòng tròn nhỏ giữa ô.
     V: 1 là bít, 2 4 8 16 là gọt mép +x -x +z -z, 32 là gốc cây */
  const MV = NH / 16, so = new Uint16Array(MV * MV); // giữ theo mảnh 16 x 16 ô nối liền trong `mang`, số 0 là mảnh trống, số 1 là mảnh bít hết
  let mang;
  {
    const V = new Uint8Array(NH * NH);
    for (let j = 0; j < NH; j++)
      for (let i = 0; i < NH; i++) {
        const x = X0 + (i + .5) / 2, z = Z0 + (j + .5) / 2;
        V[j * NH + i] = nen.chan(x, z) ? nen.cao(x, z) != null && nen.dinh(x, z) == 0 ? 33 : 1 : 0;
      }
    for (let j = 3; j < NH - 3; j++)
      for (let i = 3; i < NH - 3; i++) {
        const k = j * NH + i;
        if (V[k] & 1)
          [1, -1, NH, -NH].forEach((d, h) => { if (!(V[k + d] & 1) && (V[k + 2 * d] | V[k + 3 * d]) & 1) V[k] |= 2 << h; });
      }
    const tam = new Uint8Array(NH * NH + 512).fill(1, 256, 512), m = new Uint8Array(256);
    let n = 2;
    for (let J = 0; J < MV; J++)
      for (let I = 0; I < MV; I++) {
        for (let j = 0; j < 16; j++) m.set(V.subarray((J * 16 + j) * NH + I * 16, (J * 16 + j) * NH + I * 16 + 16), j * 16);
        if (m.every(v => v == 1)) so[J * MV + I] = 1;
        else if (m.some(v => v)) {
          tam.set(m, n * 256);
          so[J * MV + I] = n++;
        }
      }
    mang = tam.slice(0, n * 256);
  }
  const chan = (x, z) => {
    const a = (x - X0) * 2, b = (z - Z0) * 2, i = Math.floor(a), j = Math.floor(b);
    if (i < 0 || j < 0 || i >= NH || j >= NH)
      return true;
    const v = mang[so[(j >> 4) * MV + (i >> 4)] * 256 + (j & 15) * 16 + (i & 15)];
    if (!v)
      return false;
    const u = (a - i) / 2, w = (b - j) / 2; // vị trí trong ô, mét
    if (v & 32)
      return (u - .25) ** 2 + (w - .25) ** 2 < CAY * CAY;
    return !(v & 2 && u > .5 - GOT || v & 4 && u < GOT || v & 8 && w > .5 - GOT || v & 16 && w < GOT);
  };
  const dung = (x, z) => !chan(x, z) && !chan(x + BK, z) && !chan(x - BK, z) && !chan(x, z + BK) && !chan(x, z - BK);

  /* Tia thẳng từ (x,y,z) theo hướng đơn vị (a,b,c): đi được bao xa thì chạm đất, tường, vật chắn.
     Ô nửa mét nên sai số chừng nửa mét, bù lại mỗi viên đạn chỉ tốn vài trăm phép tra. */
  const lot = (x, y, z) => {
    const g = nen.cao(x, z);
    if (g == null)
      return true;
    const h = y - g;
    if (h < 0)
      return false;
    if (!chan(x, z))
      return true;
    const d = nen.dinh(x, z);
    return d == 0 ? h > 3.2 : d > 2.25 ? h > 5 : h > d; // 0: thân cây; trên 2,25 m: tường nhà
  };
  const tia = (x, y, z, a, b, c, xa, dau = 0) => {
    for (let s = dau; s < xa; s += .23) // ngắn hơn bức tường mỏng nhất sau khi gọt
      if (!lot(x + a * s, y + b * s, z + c * s)) {
        for (let k = 0; k < 3 && s > dau; k++, s -= .08) // lùi lại cho sát mặt
          if (lot(x + a * s, y + b * s, z + c * s))
            break;
        return s;
      }
    return xa;
  };
  const thay = (p, q) => { // p nhìn thấy q không
    const a = q.x - p.x, b = q.y - p.y, c = q.z - p.z, l = Math.hypot(a, b, c);
    return l < .5 || tia(p.x, p.y, p.z, a / l, b / l, c / l, l, .3) >= l - .4;
  };

  // ---- mặt đường: tô theo từng đoạn, mỗi ô 2 m
  const matDuong = new Uint8Array(N * N);
  const oCua = (x, z) => { const i = Math.floor((x - X0) / O), j = Math.floor((z - Z0) / O); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
  const toDuong = d => {
    for (let k = 1; k < d.q.length; k++) {
      const a = d.q[k - 1], b = d.q[k], l = Math.hypot(b.x - a.x, b.z - a.z);
      for (let s = 0; s <= l; s += .8)
        for (let t = -d.rong; t <= d.rong; t += .8) {
          const e = oCua(a.x + (b.x - a.x) * s / l - (b.z - a.z) / l * t, a.z + (b.z - a.z) * s / l + (b.x - a.x) / l * t);
          if (e >= 0) matDuong[e] = 1;
        }
    }
  };
  duong.forEach(toDuong);

  // ---- lưới cho máy tìm đường. D: ô nửa mét mà người đứng giữa ô không vướng gì; X: xe đi qua được
  const lapLuoi = () => {
    const D = new Uint8Array(NH * NH), X = new Uint8Array(NH * NH);
    for (let j = 2; j < NH - 2; j++)
      for (let i = 2; i < NH - 2; i++) {
        D[j * NH + i] = dung(X0 + (i + .5) / 2, Z0 + (j + .5) / 2) ? 1 : 0;
      }
    for (let j = 2; j < NH - 2; j++)
      for (let i = 2; i < NH - 2; i++) {
        const k = j * NH + i;
        X[k] = D[k] & D[k - 1] & D[k + 1] & D[k - NH] & D[k + NH] & D[k - NH - 1] & D[k - NH + 1] & D[k + NH - 1] & D[k + NH + 1];
      }
    return [luoi(D), luoi(X)];
  };
  // Một lưới: chỗ đứng `p` trong từng ô (0..15, 255 là bít), lối thông sang tám ô kề `ke` (mỗi hướng một bit)
  const luoi = A => {
    const p = new Uint8Array(N * N).fill(255), ke = new Uint8Array(N * N);
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++)
        for (const t of THU)
          if (A[(j * 4 + (t >> 2)) * NH + i * 4 + (t & 3)]) {
            p[j * N + i] = t;
            break;
          }
    const hx = k => k % N * 4 + (p[k] & 3), hz = k => (k / N | 0) * 4 + (p[k] >> 2);
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const k = j * N + i;
        if (p[k] == 255)
          continue;
        for (let h = 0; h < 4; h++) {
          const [a, b] = BEN[h], n = k + b * N + a;
          if (i + a < 0 || i + a >= N || j + b >= N || p[n] == 255)
            continue;
          const x = hx(k), z = hz(k), u = hx(n) - x, v = hz(n) - z, l = Math.max(Math.abs(u), Math.abs(v)) * 2;
          let thong = true;
          for (let s = 1; s < l && thong; s++)
            thong = !!A[Math.round(z + v * s / l) * NH + Math.round(x + u * s / l)];
          if (thong) {
            ke[k] |= 1 << h;
            ke[n] |= 1 << h + 4;
          }
        }
      }
    // bỏ những ô bị bít kín, không ra được ngã tư
    const toi = new Uint8Array(N * N), L = [];
    let g = oCua(NGA_TU[0], -NGA_TU[1]);
    for (let r = 0; p[g] == 255 && r < 40; r++) g++;
    L.push(g);
    toi[g] = 1;
    while (L.length) {
      const k = L.pop();
      for (let h = 0; h < 8; h++)
        if (ke[k] >> h & 1) {
          const n = k + BEN[h][1] * N + BEN[h][0];
          if (!toi[n]) { toi[n] = 1; L.push(n); }
        }
    }
    let dem = 0;
    for (let k = 0; k < p.length; k++)
      toi[k] ? dem++ : (p[k] = 255, ke[k] = 0);
    return {p, ke, dem, kho: new Map()};
  };
  const [BO_, XE_] = lapLuoi();
  const px = (l, k) => X0 + (k % N * 4 + (l.p[k] & 3) + .5) / 2, pz = (l, k) => Z0 + ((k / N | 0) * 4 + (l.p[k] >> 2) + .5) / 2;
  const gan = (l, x, z) => { // ô đứng được gần nhất
    const i0 = Math.max(0, Math.min(N - 1, Math.floor((x - X0) / O))), j0 = Math.max(0, Math.min(N - 1, Math.floor((z - Z0) / O)));
    if (l.p[j0 * N + i0] != 255)
      return j0 * N + i0;
    for (let r = 1; r < 60; r++) {
      let tot = -1, d = 1e9;
      const thu = (i, j) => {
        if (i < 0 || j < 0 || i >= N || j >= N || l.p[j * N + i] == 255) return;
        const e = (i - i0) ** 2 + (j - j0) ** 2;
        if (e < d) { d = e; tot = j * N + i; }
      };
      for (let k = -r; k <= r; k++) { thu(i0 + k, j0 - r); thu(i0 + k, j0 + r); thu(i0 - r, j0 + k); thu(i0 + r, j0 + k); }
      if (tot >= 0)
        return tot;
    }
    return oCua(NGA_TU[0], -NGA_TU[1]);
  };

  // Còn bao xa tới ô `k`: loang từ đích ra, giá mỗi bước là 5 (thẳng) hay 7 (chéo); xe ra khỏi đường thì đắt gấp bốn
  const XO = Array.from({length: 64}, () => []);
  let hanMuc = 1;
  const truong = (l, k, ep) => {
    const cu = l.kho.get(k);
    if (cu) {
      l.kho.delete(k); // dùng gần đây thì để cuối, đỡ bị bỏ
      l.kho.set(k, cu);
      return cu;
    }
    if (hanMuc <= 0 && !ep)
      return null;
    hanMuc--;
    let F;
    if (l.kho.size >= 14) { // dùng lại mảng cũ nhất
      const c = l.kho.keys().next().value;
      F = l.kho.get(c);
      l.kho.delete(c);
    } else F = new Uint16Array(N * N);
    F.fill(65535);
    F[k] = 0;
    XO[0].push(k);
    for (let g = 0, con = 1; con; g++) {
      const L = XO[g & 63];
      for (let q = 0; q < L.length; q++) {
        const e = L[q];
        if (F[e] != g)
          continue;
        for (let h = 0, b = l.ke[e]; b; h++, b >>= 1)
          if (b & 1) {
            const n = e + BEN[h][1] * N + BEN[h][0], c = g + (h & 1 ? 7 : 5) * (l == XE_ && !matDuong[n] ? 4 : 1);
            if (c < F[n]) {
              F[n] = c;
              XO[c & 63].push(n);
              con++;
            }
          }
      }
      con -= L.length;
      L.length = 0;
    }
    l.kho.set(k, F);
    return F;
  };

  const khu = {
    dung, chan, tia, thay, nen, duong,
    vuong: null, // cars.js gắn vào: chỗ này có ô tô đậu không
    tren: (x, z) => { const k = oCua(x, z); return k >= 0 && matDuong[k] == 1; },
    nhip() { hanMuc = 1; }, // mỗi khung hình tính nhiều nhất một trường mới
    // đi bộ thẳng tới đó được không
    thang(x, z, u, v) {
      const n = Math.ceil(Math.hypot(u - x, v - z) / .25);
      for (let s = 1; s <= n; s++) {
        const a = x + (u - x) * s / n, b = z + (v - z) * s / n;
        if (!dung(a, b) || khu.vuong?.(a, b))
          return false;
      }
      return true;
    },
    // chỗ trống gần nhất; xe: chỗ xe đậu lọt
    cho(x, z, xe) { const l = xe ? XE_ : BO_, k = gan(l, x, z); return {x: px(l, k), z: pz(l, k)}; },
    // Đứng ở (x,z) muốn đi bộ tới (u,v): nên bước về điểm nào. Trả về [x, z, còn chừng mấy mét]; chưa tính kịp thì null
    dan(x, z, u, v) {
      const l = BO_, F = truong(l, gan(l, u, v)), goc = gan(l, x, z);
      if (!F)
        return null;
      let k = goc, tot = k, dau = true;
      for (let n = 0; n < 10 && F[k]; n++) {
        const q = khu.ke(l, F, k);
        if (q == k)
          break;
        k = q;
        if (dau || khu.thang(x, z, px(l, k), pz(l, k)))
          tot = k;
        dau = false;
      }
      return [px(l, tot), pz(l, tot), F[goc] * O / 5];
    },
    // Lái xe: điểm trên lối đi, cách chừng `xa` mét phía trước
    danXe(x, z, u, v, xa) {
      const l = XE_, F = truong(l, gan(l, u, v)), goc = gan(l, x, z);
      if (!F)
        return null;
      let k = goc;
      for (let d = 0; d < xa && F[k];) {
        const q = khu.ke(l, F, k);
        if (q == k)
          break;
        d += Math.hypot(px(l, q) - px(l, k), pz(l, q) - pz(l, k));
        k = q;
      }
      return [px(l, k), pz(l, k), F[goc] == 65535 ? 1e9 : F[goc] * O / 5];
    },
    ke(l, F, k) { // ô kề gần đích nhất
      let q = k;
      for (let h = 0, b = l.ke[k]; b; h++, b >>= 1)
        if (b & 1) {
          const n = k + BEN[h][1] * N + BEN[h][0];
          if (F[n] < F[q]) q = n;
        }
      return q;
    },
    // cho bản đồ nhỏ và bài kiểm tra
    luoi: {N, O, X0, Z0, bo: BO_, xe: XE_, matDuong}
  };
  return khu;
}
