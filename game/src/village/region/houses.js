// Nhà của vùng quanh xã. Mọi nhà có khối tường và mái (nhìn được từ xa); nhà ở gần thêm sân, tường rào, hiên, bồn nước.
import * as T from 'three';
import {bam} from './data.js';
import {Mang, chiSo} from './grow-array.js';

const TUONG = ['#e6dcc4', '#d9dfd8', '#e2cc92', '#dcc9a8', '#d5d8d2', '#ece3cf', '#bcd2c4', '#e8d3c0', '#c9d6de'].map(c => new T.Color(c));
const TON = ['#a3463a', '#96402f', '#8d3b38', '#b0584a', '#7f93a3', '#8b979e', '#6f8796', '#4d7a68', '#5b8070'].map(c => new T.Color(c));
const NGOI = new T.Color('#ffffff'), TRANG_XAM = new T.Color('#c3c8c8'); // chuồng trại, nhà máy lớn: mái tôn trắng xám

// Tấm ảnh mặt nhà, 8 hàng × 2: hàng 0-1 mặt trước một tầng, 2 mặt bên, 3 tường trơn, 4-5 mặt trước hai tầng, 6 bên hai tầng, 7 vách tôn
function anhMatNha() {
  const c = document.createElement('canvas'), S = 1024, HG = 128;
  c.width = S; c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, S, S);
  let sd = 11;
  const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const o = (a, b, w, h, m) => { x.fillStyle = m; x.fillRect(a, b, w, h); };
  const cuaSo = (a, b, w, h) => {
    o(a - 3, b - 3, w + 6, h + 6, '#8a7a66'); o(a, b, w, h, '#2a3438');
    o(a + 2, b + 2, w * .3, h - 4, 'rgba(190,180,150,.35)');
    for (let i = 1; i < 4; i++) o(a + w * i / 4 - 1, b, 2, h, '#5d4a35');
    o(a, b + h / 2 - 1, w, 2, '#5d4a35'); o(a - 5, b + h + 3, w + 10, 4, '#b8b2a2');
  };
  const cuaDi = (a, b, w, h, m = '#6f4629') => { o(a - 3, b - 3, w + 6, h + 3, '#4b3826'); o(a, b, w, h, m); for (let i = 0; i < 4; i++) { const u = a + i * w / 4 + 2; o(u, b + 6, w / 4 - 4, h * .42, '#27323a'); o(u, b + h * .56, w / 4 - 4, h * .36, 'rgba(0,0,0,.22)'); } };
  const cuon = (a, b, w, h, m) => { o(a - 3, b - 4, w + 6, h + 4, '#6d6a62'); o(a, b, w, h, m); for (let i = 0; i < h; i += 4) o(a, b + i, w, 1.4, 'rgba(0,0,0,.25)'); };
  for (let k = 0; k < 2; k++) {
    const X = k * 512;
    // một tầng, ba gian
    cuaDi(X + 196, 26, 120, 98, k ? '#7d5230' : '#5f7f86'); cuaSo(X + 56, 40, 76, 48); cuaSo(X + 380, 40, 76, 48);
    if (k) cuon(X + 40, 128 + 22, 270, 102, '#8fa0a6'); else cuaDi(X + 70, 128 + 26, 150, 98);
    if (k) cuaDi(X + 370, 128 + 28, 84, 96, '#58727a'); else { cuaSo(X + 290, 128 + 40, 70, 48); cuaSo(X + 400, 128 + 40, 70, 48); }
    cuaSo(X + 110, 256 + 38, 60, 42); if (k) cuaSo(X + 340, 256 + 38, 60, 42);
    // hai tầng (mỗi hàng cao 128 là cả hai tầng)
    for (const [h, y] of [[4, 512], [5, 640]]) {
      o(X, y + 62, 512, 5, '#a9a496');
      if (h === 4) { k ? cuon(X + 50, y + 74, 412, 54, '#7f97a8') : cuaDi(X + 150, y + 76, 212, 52); cuaDi(X + 200, y + 16, 112, 46, '#4f6e76'); cuaSo(X + 60, y + 18, 80, 28); cuaSo(X + 372, y + 18, 80, 28); for (let i = 0; i < 34; i++) o(X + 8 + i * 15, y + 44, 3, 18, '#d9d4c4'); o(X, y + 42, 512, 3, '#d9d4c4'); }
      else { cuaDi(X + 60, y + 76, 130, 52, '#6f4629'); cuaSo(X + 280, y + 80, 70, 30); cuaSo(X + 400, y + 80, 70, 30); for (const u of [60, 220, 380]) cuaSo(X + u, y + 18, 76, 30); }
    }
    cuaSo(X + 120, 768 + 18, 56, 26); cuaSo(X + 330, 768 + 82, 56, 26);
    for (let i = 0; i < 512; i += 8) o(X + i, 896, 3, HG, 'rgba(0,0,0,.18)');
  }
  // bẩn chân tường, ố mép trên
  for (let h = 0; h < 8; h++) {
    let g = x.createLinearGradient(0, h * HG + 92, 0, h * HG + 128);
    g.addColorStop(0, 'rgba(90,80,60,0)'); g.addColorStop(1, 'rgba(80,70,50,.45)');
    x.fillStyle = g; x.fillRect(0, h * HG + 92, S, 36);
    for (let i = 0; i < 60; i++) o(r() * S, h * HG, 1 + r() * 4, 10 + r() * 34, `rgba(70,66,56,${.05 + .1 * r()})`);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  t.onUpdate = () => { c.width = c.height = 0; }; // đã lên card thì bỏ bản trong máy
  return t;
}

// Gom mặt phẳng vào một lưới
class Khoi {
  constructor() { this.P = new Mang(Float32Array); this.N = new Mang(Int8Array); this.U = new Mang(Float32Array); this.C = new Mang(Uint8Array); this.I = new Mang(Uint32Array); }
  mat(L, n, U, c) {
    const b = this.P.length / 3;
    const n3 = L.length * 3, p = this.P.them(n3), q = this.N.them(n3), u = this.U.them(L.length * 2), m = this.C.them(n3), P = this.P.a, N = this.N.a, V = this.U.a, C = this.C.a;
    for (let i = 0; i < L.length; i++) {
      for (let k = 0; k < 3; k++) { P[p + i * 3 + k] = L[i][k]; N[q + i * 3 + k] = Math.round(n[k] * 127); }
      V[u + i * 2] = U[i][0]; V[u + i * 2 + 1] = U[i][1];
      C[m + i * 3] = Math.round(c.r * 255); C[m + i * 3 + 1] = Math.round(c.g * 255); C[m + i * 3 + 2] = Math.round(c.b * 255);
    }
    for (let i = 2, k = this.I.them((L.length - 2) * 3); i < L.length; i++) { const I = this.I.a; I[k++] = b; I[k++] = b + i - 1; I[k++] = b + i; }
  }
  // hộp đặt theo khung của nhà: f(a ngang, b trước, cao) → toạ độ cảnh
  hop(f, a0, a1, b0, b1, z0, z1, c, duoi) {
    const p = (a, b, z) => f(a, b, z), n = (a, b) => { const o = f(0, 0, 0), q = f(a, b, 0); return [q[0] - o[0], 0, q[2] - o[2]]; }, U = [[0, 0], [1, 0], [1, 1], [0, 1]];
    this.mat([p(a0, b1, z0), p(a1, b1, z0), p(a1, b1, z1), p(a0, b1, z1)], n(0, 1), U, c);
    this.mat([p(a1, b0, z0), p(a0, b0, z0), p(a0, b0, z1), p(a1, b0, z1)], n(0, -1), U, c);
    this.mat([p(a1, b1, z0), p(a1, b0, z0), p(a1, b0, z1), p(a1, b1, z1)], n(1, 0), U, c);
    this.mat([p(a0, b0, z0), p(a0, b1, z0), p(a0, b1, z1), p(a0, b0, z1)], n(-1, 0), U, c);
    this.mat([p(a0, b1, z1), p(a1, b1, z1), p(a1, b0, z1), p(a0, b0, z1)], [0, 1, 0], U, c);
    if (duoi) this.mat([p(a0, b0, z0), p(a1, b0, z0), p(a1, b1, z0), p(a0, b1, z0)], [0, -1, 0], U, c);
  }
  luoi(m, bong = true) {
    if (!this.I.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.P.xong(), 3));
    g.setAttribute('normal', new T.BufferAttribute(this.N.xong(), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(this.U.xong(), 2));
    g.setAttribute('color', new T.BufferAttribute(this.C.xong(), 3, true));
    g.setIndex(new T.BufferAttribute(chiSo(this.I, this.P.length / 3), 1));
    g.computeBoundingSphere();
    const e = new T.Mesh(g, m);
    e.castShadow = bong;
    e.receiveShadow = true;
    e.matrixAutoUpdate = false;
    return e;
  }
}

export function dungNha(V, {scene, DP}) {
  const anh = anhMatNha(), G = new T.Group();
  scene.add(G);
  const tuongM = DP.bui0(new T.MeshStandardMaterial({map: anh, vertexColors: true, roughness: .92}));
  const lap = (m) => { const t = m.map.clone(), n = m.normalMap.clone(); for (const q of [t, n]) { q.repeat.set(1, 1); q.wrapS = q.wrapT = T.RepeatWrapping; q.needsUpdate = true; } return new T.MeshStandardMaterial({map: t, normalMap: n, vertexColors: true, roughness: m.roughness, metalness: m.metalness, side: T.DoubleSide, envMapIntensity: .9}); };
  const tonM = lap(DP.maiM('white', 4, 4)), ngoiM = lap(DP.maiM('tile', 4, 4));
  const vatM = DP.bui0(new T.MeshStandardMaterial({vertexColors: true, roughness: .85}));
  const sanM = new T.MeshStandardMaterial({map: DP.btong.map, vertexColors: true, roughness: .95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1});

  // dáng nhà suy từ diện tích và chỗ đứng; cùng một nhà lần nào cũng ra như nhau
  const dang = h => {
    const r = k => bam(h.x, h.y, k), nho = h.S < 32, pho = h.q && h.q.loai < 3 && h.q.d < 24, xuong = h.S > 330;
    const tang = !nho && !xuong && r(10) < (pho ? .5 : .16) ? 2 : 1;
    const mai = nho ? 'doc' : tang === 2 && r(11) < .6 ? 'bang' : 'hoi';
    return {nho, xuong, tang, mai, cao: xuong ? 5.2 + r(12) * 1.6 : nho ? 2.3 + r(12) * .5 : tang === 2 ? 6.7 + r(12) * .7 : 3.3 + r(12) * .6, ngoi: mai === 'hoi' && !xuong && r(13) < .27, tuong: h.S > 900 ? TRANG_XAM : TUONG[r(14) * TUONG.length | 0], ton: h.S > 900 ? TRANG_XAM : TON[r(15) * TON.length | 0], bien: r(16) < .5 ? 0 : 1, r};
  };
  const nen = h => { // đặt sàn cao hơn chỗ đất cao nhất dưới nhà một chút, chân tường kéo sâu xuống
    let a = -1e9, b = 1e9;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const z = V.tam(...V.theo(h, i * h.w / 2, j * h.d / 2)); a = Math.max(a, z); b = Math.min(b, z); }
    return {z: Math.min(a, b + 1.6) + .15, day: b - 1};
  };
  const XAM = new T.Color('#9a958a'), TRANG = new T.Color('#e9e6dc'), BT = new T.Color('#b5b0a4'), GACH = new T.Color('#a5674b'), XANH = new T.Color('#4c6d78'), INOX = new T.Color('#c9ced0');

  const khoiNha = (h, W, N, L) => {
    const d = h.kieu ??= dang(h), {z, day} = h.nen ??= nen(h), c = Math.cos(h.g), s = Math.sin(h.g);
    const f = (a, b, u) => [h.x + a * c + b * s, z + u, -(h.y + a * s - b * c)], n = (a, b) => [a * c + b * s, 0, -(a * s - b * c)];
    const w = h.w / 2, e = h.d / 2, H = d.cao, o = (hang, cot) => { const u = cot * .5 + .004, v = 1 - (hang + 1) / 8 + .003; return [[u, v], [u + .492, v], [u + .492, v + .119], [u, v + .119]]; };
    const truoc = d.nho || d.xuong ? 7 : d.tang === 2 ? 4 + d.bien : d.bien, ben = d.nho || d.xuong ? 7 : d.tang === 2 ? 6 : 2, cot = d.r(17) < .5 ? 0 : 1, m = d.nho || d.xuong ? d.r(18) < .5 ? d.ton : d.tuong : d.tuong;
    const T4 = (a, b, x, y, q) => W.mat([f(a[0], a[1], 0), f(b[0], b[1], 0), f(b[0], b[1], H), f(a[0], a[1], H)], n(x, y), q, m);
    T4([-w, e], [w, e], 0, 1, o(d.xuong || d.nho ? 7 : truoc, cot));
    T4([w, -e], [-w, -e], 0, -1, o(d.nho || d.xuong ? 7 : 3, 0));
    T4([w, e], [w, -e], 1, 0, o(ben, cot));
    T4([-w, -e], [-w, e], -1, 0, o(ben, 1 - cot));
    // chân móng
    const tron = o(3, 0), dz = day - z;
    for (const [a, b, x, y] of [[[-w, e], [w, e], 0, 1], [[w, -e], [-w, -e], 0, -1], [[w, e], [w, -e], 1, 0], [[-w, -e], [-w, e], -1, 0]])
      W.mat([f(a[0], a[1], dz), f(b[0], b[1], dz), f(b[0], b[1], 0), f(a[0], a[1], 0)], n(x, y), tron, XAM);
    const X = d.nho ? .25 : .5;
    if (d.mai === 'bang') {
      W.mat([f(-w - .3, e + .5, H), f(w + .3, e + .5, H), f(w + .3, -e - .2, H), f(-w - .3, -e - .2, H)], [0, 1, 0], tron, BT);
      W.hop(f, -w - .3, w + .3, e + .38, e + .5, H - .25, H + .75, m, true);
      for (const t of [-1, 1]) W.hop(f, t * (w + .24) - .06, t * (w + .24) + .06, -e - .2, e + .4, H - .2, H + .55, m, true);
      return;
    }
    const mm = d.ngoi ? ngoiKhoi(N, L).n : L, mau = d.ngoi ? NGOI : d.ton;
    if (d.mai === 'doc') {
      const len = Math.min(.7, h.d * .14), k = Math.hypot(h.d, len), nn = n(0, len / k);
      mm.mat([f(-w - X, e + X, H - .02), f(w + X, e + X, H - .02), f(w + X, -e - X, H + len), f(-w - X, -e - X, H + len)], [nn[0], h.d / k, nn[2]], [[0, 0], [(h.w + 1) / 4, 0], [(h.w + 1) / 4, k / 4], [0, k / 4]], mau);
      return;
    }
    // mái hai dốc, nóc chạy theo cạnh dài
    const doc = h.w >= h.d, r = doc ? e : w, l = doc ? w : e, len = Math.min(d.xuong ? 3 : 2.5, r * (d.ngoi ? .52 : .38)), k = Math.hypot(r, len), F = (u, v, y) => doc ? f(u, v, y) : f(v, u, y), nN = (v) => { const q = doc ? n(0, v * len / k) : n(v * len / k, 0); return [q[0], r / k, q[2]]; };
    const ha = len * X / r;
    for (const t of [-1, 1])
      mm.mat([F(-l - X, t * (r + X), H - ha), F(l + X, t * (r + X), H - ha), F(l + X, 0, H + len), F(-l - X, 0, H + len)], nN(t), [[0, 0], [(l * 2 + 1) / 4, 0], [(l * 2 + 1) / 4, k / 4], [0, k / 4]], mau);
    for (const t of [-1, 1]) {
      const q = doc ? n(t, 0) : n(0, t);
      W.mat([F(t * l, -r, H), F(t * l, r, H), F(t * l, 0, H + len)], q, [[.02, .52], [.3, .52], [.16, .6]], m);
    }
  };
  // mái ngói và mái tôn khác vật liệu nên nằm hai lưới
  const ngoiKhoi = (N) => ({n: N});

  // ---- lớp nhìn xa: mọi nhà, chia ô 560 m
  const KX = 560, kho = new Map();
  for (const h of V.nha) {
    const k = Math.floor(h.x / KX) + ',' + Math.floor(h.y / KX);
    kho.has(k) || kho.set(k, []);
    kho.get(k).push(h);
  }
  // W, N, L: mặt tam giác có thể ngược chiều ở hai mặt đối nhau nên tường vẽ hai mặt
  tuongM.side = vatM.side = sanM.side = T.DoubleSide;
  tuongM.shadowSide = vatM.shadowSide = T.DoubleSide;
  for (const L of kho.values()) { // xong ô nào nhả ô đó
    const K = [new Khoi(), new Khoi(), new Khoi()];
    for (const h of L) khoiNha(h, ...K);
    [tuongM, ngoiM, tonM].forEach((m, i) => { const e = K[i].luoi(m); if (e) G.add(e); });
  }
  kho.clear();

  // ---- chi tiết khi lại gần: trả về các lưới của những nhà trong ô
  const chiTiet = L => {
    const B = new Khoi(), S = new Khoi();
    for (const h of L) {
      const d = h.kieu, z = h.nen.z, c = Math.cos(h.g), s = Math.sin(h.g), w = h.w / 2, e = h.d / 2, r = d.r;
      const f = (a, b, u) => [h.x + a * c + b * s, z + u, -(h.y + a * s - b * c)];
      if (d.nho || d.xuong) continue;
      // bậc thềm, hiên có cột
      const hien = !((V.coGi(...V.theo(h, 0, e + 2)) | V.coGi(...V.theo(h, w, e + 2)) | V.coGi(...V.theo(h, -w, e + 2))) & 1); // sát đường thì không có hiên
      if (hien) B.hop(f, -w, w, e, e + 1.5, h.nen.day - z, .02, BT);
      if (hien && d.tang === 1 && r(20) < .7) {
        const mh = d.ngoi ? GACH : d.ton, sau = 2;
        B.mat([f(-w - .3, e + sau + .2, 2.55), f(w + .3, e + sau + .2, 2.55), f(w + .3, e, 3), f(-w - .3, e, 3)], [0, .97, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], mh);
        const n = Math.max(2, Math.round(h.w / 3.6) + 1);
        for (let i = 0; i < n; i++) { const a = -w + .15 + i * (h.w - .3) / (n - 1); B.hop(f, a - .09, a + .09, e + sau - .15, e + sau + .03, -1, 2.62, TRANG); }
      }
      if (r(21) < (d.tang === 2 ? .8 : .3) && d.mai === 'bang') { // bồn nước trên mái
        const a = w * .4, b = -e * .3, y = d.cao + .5;
        for (const [i, j] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) B.hop(f, a + i - .04, a + i + .04, b + j - .04, b + j + .04, d.cao, y, XANH);
        const K = 12;
        for (let i = 0; i < K; i++) { const g0 = i / K * 6.2832, g1 = (i + 1) / K * 6.2832, p = (g, u) => f(a + u, b + Math.cos(g) * .55, y + .55 + Math.sin(g) * .55), q = [f(0, Math.cos(g0), 0)[0] - f(0, 0, 0)[0], Math.sin(g0), f(0, Math.cos(g0), 0)[2] - f(0, 0, 0)[2]]; B.mat([p(g0, -.9), p(g1, -.9), p(g1, .9), p(g0, .9)], q, [[0, 0], [1, 0], [1, 1], [0, 1]], INOX); }
      }
      if (!h.san) continue;
      // sân bê tông bám theo dốc của đất
      const {rong, sau, rao} = h.san, R2 = rong / 2, dat = (a, b, u = 0) => { const [x, y] = V.theo(h, a, b); return [x, V.tam(x, y) + u, -y]; };
      const nA = Math.ceil(rong / 5), nB = Math.ceil(sau / 4), ms = r(22) < .3 ? GACH : new T.Color('#c9c3b4');
      for (let i = 0; i < nA; i++) for (let j = 0; j < nB; j++) {
        const a0 = -R2 + rong * i / nA, a1 = -R2 + rong * (i + 1) / nA, b0 = e + 1.4 + (sau - 1.4) * j / nB, b1 = e + 1.4 + (sau - 1.4) * (j + 1) / nB;
        S.mat([dat(a0, b1, .07), dat(a1, b1, .07), dat(a1, b0, .07), dat(a0, b0, .07)], [0, 1, 0], [[a0 / 3, b1 / 3], [a1 / 3, b1 / 3], [a1 / 3, b0 / 3], [a0 / 3, b0 / 3]], ms);
      }
      if (!rao) continue;
      const mr = r(23) < .5 ? TRANG : d.tuong, cg = V.CONG_RONG / 2, cao = .9 + r(24) * .7;
      const tuong = (a0, b0, a1, b1) => {
        const l = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.round(l / 3));
        for (let i = 0; i < n; i++) {
          const A0 = a0 + (a1 - a0) * i / n, B0 = b0 + (b1 - b0) * i / n, A1 = a0 + (a1 - a0) * (i + 1) / n, B1 = b0 + (b1 - b0) * (i + 1) / n, g = (A, C) => { const p = dat(A, C); return p[1] - z; }, y0 = Math.min(g(A0, B0), g(A1, B1)), y1 = Math.max(g(A0, B0), g(A1, B1)) + cao;
          B.hop(f, Math.min(A0, A1) - .06, Math.max(A0, A1) + .06, Math.min(B0, B1) - .06, Math.max(B0, B1) + .06, y0 - .5, y1, mr);
          B.hop(f, A0 - .14, A0 + .14, B0 - .14, B0 + .14, y0 - .5, y1 + .18, BT);
        }
      };
      const T_ = e + sau;
      tuong(-R2, e, -R2, T_); tuong(-R2, T_, -cg, T_); tuong(R2, T_, cg, T_); tuong(R2, e, R2, T_);
      for (const t of [-1, 1]) { const y = dat(t * cg, T_)[1] - z; B.hop(f, t * cg - .2, t * cg + .2, T_ - .2, T_ + .2, y - .5, y + 2.2, d.tuong); B.hop(f, t * cg - .28, t * cg + .28, T_ - .28, T_ + .28, y + 2.2, y + 2.32, GACH); }
    }
    return [B.luoi(vatM), S.luoi(sanM, false)].filter(Boolean);
  };
  return {G, chiTiet};
}
