// Xã rộng 17 km mà người chơi đứng dưới đất chỉ nhìn rõ vài trăm mét quanh mình.
// Khối đất ở xa thay bằng một tấm thưa duy nhất (ô 160 m thay vì 32 m), nhà và đường nhỏ ở quá xa thì ẩn.
// Đất dọc hành lang (xã dựng sẵn, village/baked/load.js) cũng vậy: khối ở xa quá `xaDat` thì ẩn, dưới nó đã có tấm thưa đỡ chân trời.
// Nhìn từ trên cao thì tầm giữ chi tiết nới theo độ cao.
import * as T from 'three';
import {SUC} from '../../graphics/device.js';
import {BUOC_KHOI} from './data.js';

const GOP = 5; // gộp 5 x 5 ô đất thành một ô thưa; BUOC_KHOI phải chia hết cho số này
const DAT = [1500, 500, 350][SUC], NHA = [2200, 900, 600][SUC]; // mét: đất mịn, nhà và đường còn được giữ tới đây
const LEN = 14; // máy quay cao thêm một mét thì giữ thêm chừng này mét
const DOI = 120, DU = 200; // dời chừng này mét mới xếp lại tấm thưa của hành lang; khối đất hành lang ẩn trễ thêm DU mét cho hai bên luôn gối nhau
const LUN = 3; // tấm thưa của hành lang nằm thấp hơn đất thật chừng này mét
const REM = 14; // mép tấm thưa thả rèm sâu bấy nhiêu mét, che khe hở với đất mịn

// dat: nhóm của dungDat, lưới đất có userData.khoi = [I, J], lưới phải luôn hiện có userData.luon. nha: nhóm của dungNha
export function nhinXa(V, dat, nha, gy) {
  const {X0, Y0, O, N, M, H, oHL} = V, KM = O * BUOC_KHOI, vl = dat.userData.datM;
  const KHOI = [], LE = [];
  for (const e of dat.children) {
    if (e.userData.khoi) KHOI.push(e);
    else if (!e.userData.luon) LE.push(e);
  }
  if (nha) LE.push(...nha.children);
  const cachKhoi = ([I, J], x, y) => Math.hypot(Math.max(X0 + I * O - x, 0, x - X0 - I * O - KM), Math.max(Y0 + J * O - y, 0, y - Y0 - J * O - KM));

  let tam = null, tamHL = null, cu = '', px = 1e9, py = 0, pz = 1e9, hx = 1e9, hz = 1e9, xaDat = DAT;
  const h = (i, j) => H[Math.max(0, Math.min(N, j)) * M + Math.max(0, Math.min(N, i))];
  // tấm thưa phủ mọi khối không nằm trong `min` (tập các khối đang vẽ mịn)
  const dungTam = min => {
    const P = [], U = [], Q = [], K = [], so = new Map(), v = new T.Vector3();
    const dinh = (i, j, sau = 0) => {
      const k = (j * M + i) * 2 + (sau ? 1 : 0);
      let n = so.get(k);
      if (n === undefined) {
        so.set(k, n = P.length / 3);
        P.push(X0 + i * O, h(i, j) - sau, -(Y0 + j * O));
        U.push(i / N, j / N);
        v.set(h(i - 1, j) - h(i + 1, j), 2 * O, h(i, j + 1) - h(i, j - 1)).normalize();
        Q.push(v.x, v.y, v.z);
      }
      return n;
    };
    const vuong = (i, j, s) => {
      const a = dinh(i, j), b = dinh(i + s, j), c = dinh(i, j + s), d = dinh(i + s, j + s);
      K.push(a, b, c, b, d, c);
    };
    // 0: không thuộc tấm thưa, 1: ô thưa, 2: có dính hành lang nên phải chia nhỏ
    const loai = (i, j) => {
      if (i < 0 || j < 0 || i >= N || j >= N || min.has(Math.floor(i / BUOC_KHOI) + ',' + Math.floor(j / BUOC_KHOI))) return 0;
      for (let t = 0; t < GOP; t++) for (let s = 0; s < GOP; s++) if (oHL(i + s, j + t)) return 2;
      return 1;
    };
    for (let j = 0; j < N; j += GOP)
      for (let i = 0; i < N; i += GOP) {
        const l = loai(i, j);
        if (l == 2)
          for (let t = 0; t < GOP; t++) for (let s = 0; s < GOP; s++) oHL(i + s, j + t) || vuong(i + s, j + t, 1);
        if (l != 1) continue;
        vuong(i, j, GOP);
        for (const [di, dj, a, b, c, d] of [[-GOP, 0, 0, 0, 0, GOP], [GOP, 0, GOP, 0, GOP, GOP], [0, -GOP, 0, 0, GOP, 0], [0, GOP, 0, GOP, GOP, GOP]]) {
          if (loai(i + di, j + dj) == 1) continue;
          const p = dinh(i + a, j + b), q = dinh(i + c, j + d), r = dinh(i + a, j + b, REM), s = dinh(i + c, j + d, REM);
          K.push(p, q, r, q, s, r, p, r, q, q, r, s);
        }
      }
    return gan(P, U, Q, K);
  };
  const gan = (P, U, Q, K) => {
    if (!K.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3));
    g.setIndex(K);
    g.computeBoundingSphere();
    const e = new T.Mesh(g, vl);
    e.matrixAutoUpdate = false;
    dat.add(e);
    return e;
  };
  const bo = e => {
    if (e) {
      dat.remove(e);
      e.geometry.dispose();
    }
    return null;
  };

  // Ô 160 m có dính hành lang, và độ cao đất ở đó: đo một lần
  let oHLang = null;
  const doHL = () => {
    oHLang = [];
    for (let j = 0; j < N; j += GOP)
      for (let i = 0; i < N; i += GOP) {
        let n = 0;
        for (let t = 0; t < GOP; t++) for (let s = 0; s < GOP; s++) n += oHL(i + s, j + t);
        const them = (a, b, s) => oHLang.push({i: a, j: b, s, x: X0 + a * O, y: Y0 + b * O, z: [[0, 0], [s, 0], [0, s], [s, s]].map(([u, v]) => gy(X0 + (a + u) * O, Y0 + (b + v) * O) - LUN)});
        if (n == GOP * GOP) them(i, j, GOP);
        else if (n) for (let t = 0; t < GOP; t++) for (let s = 0; s < GOP; s++) oHL(i + s, j + t) && them(i + s, j + t, 1);
      }
  };
  const dungHL = (x, y) => {
    oHLang || doHL();
    const P = [], U = [], Q = [], K = [];
    for (const o of oHLang) {
      const c = o.s * O, k = P.length / 3;
      if (Math.hypot(Math.max(o.x - x, 0, x - o.x - c), Math.max(o.y - y, 0, y - o.y - c)) < xaDat) continue;
      const v = new T.Vector3(o.z[0] - o.z[1] + o.z[2] - o.z[3], 2 * c, o.z[2] - o.z[0] + o.z[3] - o.z[1]).normalize();
      for (const [a, [s, t]] of [[0, 0], [1, 0], [0, 1], [1, 1]].entries()) {
        P.push(o.x + s * c, o.z[a], -(o.y + t * c));
        U.push((o.i + s * o.s) / N, (o.j + t * o.s) / N);
        Q.push(v.x, v.y, v.z);
      }
      K.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    return gan(P, U, Q, K);
  };

  // gọi mỗi khung hình; cao: máy quay đang ở trên cao bao nhiêu mét, đứng dưới đất thì 0. Trả về: khối đất hành lang được giữ tới đâu
  return (x, z, cao = 0) => {
    if (Math.hypot(x - px, z - pz) < 40 && Math.abs(cao - py) < Math.max(5, py * .1)) return xaDat + DU;
    const cuXa = xaDat;
    xaDat = DAT + cao * LEN;
    px = x;
    py = cao;
    pz = z;
    const xaNha = NHA + cao * LEN, min = new Set();
    for (const e of KHOI) {
      const {khoi} = e.userData;
      e.visible = cachKhoi(khoi, x, -z) < xaDat;
      if (e.visible) min.add(khoi[0] / BUOC_KHOI + ',' + khoi[1] / BUOC_KHOI);
    }
    for (const e of LE) {
      const s = e.geometry.boundingSphere;
      e.visible = Math.hypot(s.center.x - x, s.center.z - z) - s.radius < xaNha;
    }
    const k = [...min].join(' ');
    if (k != cu) {
      cu = k;
      bo(tam);
      tam = dungTam(min);
    }
    if (Math.hypot(x - hx, z - hz) > DOI - 40 || cuXa != xaDat) {
      hx = x;
      hz = z;
      bo(tamHL);
      tamHL = dungHL(x, -z);
    }
    return xaDat + DU;
  };
}
