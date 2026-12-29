// Cắt những món nhỏ nằm xa đường chạy: người chơi không bao giờ thấy.
// Dùng ngay lúc dựng cảnh (scenes/common/mesh-tools.js) và lúc đóng gói (mesh-packing.js), cùng một cách tính nên hình không đổi.
import * as T from 'three';

const NG = [25, 4, 1.5, .5]; // cỡ món đồ, mét
export const XA = [1e9, 420, 200, 110, 55]; // món cỡ đó còn được giữ tới bao xa

export const hang = co => co >= NG[0] ? 0 : co >= NG[1] ? 1 : co >= NG[2] ? 2 : co >= NG[3] ? 3 : 4;

// khoảng cách tới đoạn đường chạy ms = [đầu, cuối], tính theo ô 16 m. `them`: [x, z, x, z...] các tuyến khác cũng có người đi
export function doXaDuong(P, ms, them = []) {
  const D = [...them], kD = new Map();
  for (let m = ms[0]; m <= ms[1]; m += 8) {
    const p = P(m, 0);
    D.push(p.x, p.z);
  }
  return (x, z) => {
    const a = Math.round(x / 16), b = Math.round(z / 16), k = a * 131072 + b;
    let d = kD.get(k);
    if (d === undefined) {
      d = 1e18;
      const X = a * 16, Z = b * 16;
      for (let i = 0; i < D.length; i += 2) {
        const q = (D[i] - X) ** 2 + (D[i + 1] - Z) ** 2;
        if (q < d)
          d = q;
      }
      d = Math.sqrt(d);
      kD.set(k, d);
    }
    return d;
  };
}

// các thành phần liền nhau của một lưới: tp[tam giác] = số thứ tự, bx = hộp bao từng thành phần
export function thanhPhan(g) {
  const p = g.attributes.position,
    n = p.count,
    ix = g.index?.array,
    nt = (ix ? ix.length : n) / 3 | 0,
    A = p.isInterleavedBufferAttribute ? null : p.array,
    cha = new Int32Array(n),
    H = 1 << Math.ceil(Math.log2(n * 2 + 2)),
    B = new Int32Array(H).fill(-1),
    tim = i => {
      while (cha[i] != i) {
        cha[i] = cha[cha[i]];
        i = cha[i];
      }
      return i;
    };
  const LT = new Int32Array(n * 3); // toạ độ làm tròn 2 mm: hai đỉnh cùng số là một
  const san = A instanceof Float32Array && p.itemSize == 3, X = san ? A : new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    if (!san) {
      X[i * 3] = p.getX(i);
      X[i * 3 + 1] = p.getY(i);
      X[i * 3 + 2] = p.getZ(i);
    }
    const a = LT[i * 3] = Math.round(X[i * 3] * 500), b = LT[i * 3 + 1] = Math.round(X[i * 3 + 1] * 500), c = LT[i * 3 + 2] = Math.round(X[i * 3 + 2] * 500);
    let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & (H - 1);
    cha[i] = i;
    for (; ; ) {
      const j = B[h];
      if (j < 0) {
        B[h] = i;
        break;
      }
      if (LT[j * 3] === a && LT[j * 3 + 1] === b && LT[j * 3 + 2] === c) {
        cha[i] = j;
        break;
      }
      h = h + 1 & (H - 1);
    }
  }
  for (let t = 0; t < nt; t++) {
    const a = tim(ix ? ix[t * 3] : t * 3), b = tim(ix ? ix[t * 3 + 1] : t * 3 + 1), c = tim(ix ? ix[t * 3 + 2] : t * 3 + 2);
    if (a != b)
      cha[b] = a;
    const d = tim(c), e = tim(a);
    if (d != e)
      cha[d] = e;
  }
  const so = new Int32Array(n).fill(-1), tp = new Int32Array(nt), bx = [];
  let k = 0;
  for (let t = 0; t < nt; t++) {
    const q = tim(ix ? ix[t * 3] : t * 3);
    if (so[q] < 0) {
      so[q] = k++;
      bx.push(1e9, 1e9, 1e9, -1e9, -1e9, -1e9);
    }
    const c = so[q], o = c * 6;
    tp[t] = c;
    for (let v = 0; v < 3; v++) {
      const i = (ix ? ix[t * 3 + v] : t * 3 + v) * 3;
      for (let j = 0; j < 3; j++) {
        const x = X[i + j];
        if (x < bx[o + j])
          bx[o + j] = x;
        if (x > bx[o + 3 + j])
          bx[o + 3 + j] = x;
      }
    }
  }
  return {X, ix, nt, tp, bx, k};
}

// Bỏ các thành phần quá nhỏ so với khoảng cách tới đường. Lưới không có index, toạ độ đã là toạ độ cảnh.
export function catXa(g, xaDuong) {
  const q = thanhPhan(g), giu = new Uint8Array(q.k);
  let n = 0;
  for (let c = 0; c < q.k; c++) {
    const b = c * 6,
      t = hang(Math.hypot(q.bx[b + 3] - q.bx[b], q.bx[b + 4] - q.bx[b + 1], q.bx[b + 5] - q.bx[b + 2]));
    giu[c] = !t || xaDuong((q.bx[b] + q.bx[b + 3]) / 2, (q.bx[b + 2] + q.bx[b + 5]) / 2) <= XA[t] ? 1 : 0;
  }
  for (let t = 0; t < q.nt; t++)
    n += giu[q.tp[t]];
  if (n == q.nt)
    return g;
  const o = new T.BufferGeometry();
  for (const k in g.attributes) {
    const a = g.attributes[k], s = a.itemSize * 3, A = new a.array.constructor(n * s);
    for (let t = 0, j = 0; t < q.nt; t++)
      if (giu[q.tp[t]])
        A.set(a.array.subarray(t * s, t * s + s), s * j++);
    o.setAttribute(k, new T.BufferAttribute(A, a.itemSize, a.normalized));
  }
  o.userData.daCat = q.nt - n;
  return o;
}
