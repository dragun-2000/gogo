// Rút bốn chibi của màn ném còn thành lưới rất nhẹ cho khán giả đêm hội (dùng lại ảnh màu của tệp gốc, chỉ thêm lưới).
//   node tools/concert/make-crowd.mjs      ghi src/models/concert/crowd.model
// Tệp ra: [4 byte: dài phần đầu][JSON][các khối]. Mỗi người có hai lưới chung đỉnh: `i` gần, `i2` xa. Đọc ở src/concert/crowd.js.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {MeshoptSimplifier as MS} from 'three/examples/jsm/libs/meshopt_simplifier.module.js';

const GOC = fileURLToPath(new URL('../../src/models/', import.meta.url)), GAN = 1500, XA = 560;
await MS.ready;
MS.useExperimentalFeatures = true;
const khoi = [], nguoi = {};
let n = 0;
const xep = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), dem = Buffer.concat([b, Buffer.alloc(-b.length & 3)]), r = [n, b.length]; khoi.push(dem); n += dem.length; return r; };
for (const ten of ['xanh-nam', 'xanh-nu', 'do-nam', 'do-nu']) {
  const b = fs.readFileSync(path.join(GOC, 'nem-con', ten + '.model')), dau = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + dau)), goc = 4 + dau;
  const lay = (C, k) => { const [o, l] = h.khoi[k]; return new C(Uint8Array.from(b.subarray(goc + o, goc + o + l)).buffer); };
  const p = lay(Int16Array, 'p'), u = lay(Uint16Array, 'u'), nor = lay(Int8Array, 'n'), j = lay(Uint8Array, 'j'), w = lay(Uint8Array, 'w'), P = Float32Array.from(p, x => x / 16000), A = new Float32Array(h.nv * 5);
  for (let i = 0; i < h.nv; i++) A.set([nor[i * 4] / 127, nor[i * 4 + 1] / 127, nor[i * 4 + 2] / 127, u[i * 2] / 65535, u[i * 2 + 1] / 65535], i * 5);
  const loai = lay(Uint8Array, 'c'); // số thứ tư của hướng bề mặt còn trống: ghi loại chất liệu (vải, da, tóc) để đổi màu áo
  for (let i = 0; i < h.nv; i++) nor[i * 4 + 3] = loai[i * 4] >> 1;
  const rut = (I, so) => MS.simplifyWithAttributes(I, P, 3, A, 5, [.25, .25, .25, .6, .6], null, so * 3, 1, ['Permissive', 'Prune']);
  const [i1, e1] = rut(Uint32Array.from(lay(Uint16Array, 'i2')), GAN), [i2, e2] = rut(i1, XA);
  // chỉ giữ những đỉnh còn dùng
  const moi = new Map(), doi = I => Uint16Array.from(I, v => { if (!moi.has(v)) moi.set(v, moi.size); return moi.get(v); }), I1 = doi(i1), I2 = doi(i2), V = [...moi.keys()];
  const chon = (a, s) => a.constructor.from(V.flatMap(v => [...a.subarray(v * s, v * s + s)]));
  nguoi[ten] = {nv: V.length, p: xep(chon(p, 3)), n: xep(chon(nor, 4)), u: xep(chon(u, 2)), j: xep(chon(j, 4)), w: xep(chon(w, 4)), i: xep(I1), i2: xep(I2)};
  console.log(`${ten}: ${V.length} đỉnh, ${I1.length / 3} và ${I2.length / 3} tam giác, lệch ${(e1 * 100).toFixed(1)}% và ${(e2 * 100).toFixed(1)}%`);
}
const dau = Buffer.from(JSON.stringify({nguoi})), so = Buffer.alloc(4), dem = Buffer.alloc(-dau.length & 3, 32);
so.writeUInt32LE(dau.length + dem.length);
fs.mkdirSync(path.join(GOC, 'concert'), {recursive: true});
fs.writeFileSync(path.join(GOC, 'concert', 'crowd.model'), Buffer.concat([so, dau, dem, ...khoi]));
console.log(`crowd.model ${Math.round((n + dau.length) / 1024)} KB`);
