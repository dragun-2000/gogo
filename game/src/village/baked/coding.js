// Cách ghi số của xã dựng sẵn, dùng chung cho lúc ghi (export.js) và lúc nạp (load.js).
// Số nguyên được ghi thành hiệu với số đứng trước rồi tách byte thấp, byte cao ra từng dải: phần lớn byte bằng 0 nên nén rất nhỏ.
export const LUOI = 512; // toạ độ làm tròn tới 1/512 mét: hai lưới chạm nhau vẫn khít
export const DAT = 64; // độ cao mặt đất để đi lại
export const CAY = 64; // chỗ trồng và cỡ cây
export const LUOI_ANH = 16384; // toạ độ ảnh

const zz = v => (v << 1) ^ (v >> 31), bo = v => (v >>> 1) ^ -(v & 1);

export class Ghi {
  constructor() { this.L = []; this.n = 0; }
  tho(u8) { this.L.push(u8); this.n += u8.length; }
  // n số, mỗi số so với số đứng trước nó `buoc` chỗ
  so(f, n, buoc = 1) {
    const b = new Uint8Array(n * 4), cu = new Int32Array(buoc);
    for (let i = 0; i < n; i++) {
      const v = f(i), u = zz(v - cu[i % buoc] | 0);
      cu[i % buoc] = v;
      b[i] = u;
      b[n + i] = u >>> 8;
      b[2 * n + i] = u >>> 16;
      b[3 * n + i] = u >>> 24;
    }
    this.tho(b);
  }
  // như `so` nhưng ghi hết cột này mới tới cột kia: hợp với toạ độ, ba trục mỗi trục một kiểu
  cot(f, n, cot) {
    const b = new Uint8Array(n * 4), h = n / cot;
    for (let c = 0; c < cot; c++)
      for (let i = 0, cu = 0, o = c * h * 4; i < h; i++, o++) {
        const v = f(i * cot + c), u = zz(v - cu | 0);
        cu = v;
        b[o] = u;
        b[o + h] = u >>> 8;
        b[o + 2 * h] = u >>> 16;
        b[o + 3 * h] = u >>> 24;
      }
    this.tho(b);
  }
  // byte, tách theo cột, mỗi cột ghi hiệu
  byte(a, cot = 1) {
    const n = a.length / cot, b = new Uint8Array(a.length);
    for (let c = 0; c < cot; c++)
      for (let i = 0, p = 0; i < n; i++) {
        const v = a[i * cot + c];
        b[c * n + i] = v - p;
        p = v;
      }
    this.tho(b);
  }
  xong() {
    const r = new Uint8Array(this.n);
    let k = 0;
    for (const a of this.L) { r.set(a, k); k += a.length; }
    return r;
  }
}

export class Doc {
  constructor(b) { this.b = b; this.i = 0; }
  so(n, buoc, ghi) {
    const {b, i: o} = this, cu = new Int32Array(buoc);
    for (let i = 0, c = 0; i < n; i++) {
      cu[c] += bo(b[o + i] | b[o + n + i] << 8 | b[o + 2 * n + i] << 16 | b[o + 3 * n + i] << 24);
      ghi(i, cu[c]);
      if (++c == buoc)
        c = 0;
    }
    this.i = o + n * 4;
  }
  cot(n, cot, ghi) {
    const {b} = this, h = n / cot;
    for (let c = 0; c < cot; c++)
      for (let i = 0, cu = 0, o = this.i + c * h * 4; i < h; i++, o++)
        ghi(i * cot + c, cu += bo(b[o] | b[o + h] << 8 | b[o + 2 * h] << 16 | b[o + 3 * h] << 24));
    this.i += n * 4;
  }
  byte(ra, cot = 1) {
    const n = ra.length / cot, {b, i: o} = this;
    for (let c = 0; c < cot; c++)
      for (let i = 0, p = 0; i < n; i++)
        ra[i * cot + c] = p = p + b[o + c * n + i];
    this.i = o + ra.length;
    return ra;
  }
}

// ---- một khối lưới. d = {position, normal, uv, color, aL, index}; thứ nào không có thì để trống
export const CO = {normal: 1, uv: 2, color: 4, aL: 8, index: 16};

export function ghiLuoi({position, normal, uv, color, aL, index}, dau = 0) {
  const w = new Ghi();
  w.cot(i => Math.round(position[i] * LUOI), position.length, 3);
  if (normal) w.byte(normal, 4);
  if (uv) w.cot(i => Math.round(uv[i] * LUOI_ANH), uv.length, 2);
  if (color) w.byte(Uint8Array.from(color, v => Math.round(Math.sqrt(v / 65535) * 255)), 4);
  if (aL) w.byte(aL, 4);
  if (index) { // đỉnh được đánh số theo thứ tự gặp lần đầu, nên ghi khoảng cách tới số mới nhất
    const b = new Uint8Array(index.length * 4), n = index.length;
    let moi = 0;
    for (let i = 0; i < n; i++) {
      const u = moi - (index[i] - dau);
      if (u < 0) throw Error('đỉnh không theo thứ tự');
      if (!u) moi++;
      for (let k = 0; k < 4; k++) b[k * n + i] = u >>> k * 8;
    }
    w.tho(b);
  }
  return w.xong();
}

export function docLuoi(b, co, nv, ni) {
  const d = new Doc(b), r = {position: new Float32Array(nv * 3)};
  d.cot(nv * 3, 3, (i, v) => { r.position[i] = v / LUOI; });
  if (co & CO.normal) r.normal = d.byte(new Int8Array(nv * 4), 4);
  if (co & CO.uv) {
    r.uv = new Float32Array(nv * 2);
    d.cot(nv * 2, 2, (i, v) => { r.uv[i] = v / LUOI_ANH; });
  }
  if (co & CO.color) {
    const c = d.byte(new Uint8Array(nv * 4), 4);
    r.color = new Uint16Array(nv * 4);
    for (let i = 0; i < c.length; i++) r.color[i] = c[i] * c[i] * 65535 / 65025;
  }
  if (co & CO.aL) r.aL = d.byte(new Uint8Array(nv * 4), 4);
  if (co & CO.index) {
    const o = d.i, I = r.index = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni);
    let moi = 0;
    for (let i = 0; i < ni; i++) {
      const u = b[o + i] | b[o + ni + i] << 8 | b[o + 2 * ni + i] << 16 | b[o + 3 * ni + i] << 24;
      I[i] = moi - u;
      if (!u) moi++;
    }
  }
  return r;
}

// cây: màu, góc quay, dáng suy từ hai số lộn xộn của chỗ trồng (graphics/plant-lod.js)
export const mauCay = (hs, h2) => [.82 + .3 * h2, .86 + .24 * hs, .72 + .3 * h2];
export const soCay = (x, z) => [Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1, Math.abs(Math.sin(x * 39.3 + z * 11.1) * 24634.63) % 1];
