// Shoot qua mạng: thứ máy chủ (server/shooter-*.js) và máy người chơi (net.js) phải hiểu giống nhau. Đổi ở đây thì cả hai bên cùng đổi.
import {GUC, KHAU, MAU, O_TO} from './rules.js';

export const PB_BAN = 3; // tăng khi đổi cách gửi, để trang cũ biết mà tải lại
export const MA_PHONG = ['TK01', 'TK02', 'TK03', 'TK04']; // bốn phòng luôn có sẵn
export const SO_GHE = 8, MOI_DOI = SO_GHE / 2; // ghế 0..3 là Đội Hổ, 4..7 là Đội Sấm
export const doiGhe = i => i < MOI_DOI ? 0 : 1;
// gõ "tk1", "1", "TK 01" đều hiểu là TK01; không đúng phòng nào thì null
export const docMa = (s, cacMa = MA_PHONG) => {
  const n = +/^(?:[A-Z]{2})?0*([1-9])$/.exec(String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''))?.[1];
  return cacMa[n - 1] || null;
};
export const DT = .02; // một nhịp: 50 nhịp mỗi giây, cả hai bên
export const NHIP_GUI = 3; // cứ 3 nhịp máy chủ gửi hình trận một lần

const GOC = 32767 / Math.PI, kep = (x, a, b) => x < a ? a : x > b ? b : x;
const gon = a => Math.round(Math.atan2(Math.sin(a), Math.cos(a)) * GOC); // góc bất kỳ → số nguyên 16 bit
export const tronGoc = a => gon(a) / GOC;

// ---- lệnh của người chơi: mỗi nhịp 12 byte, gửi hai nhịp một lần
const DAU_LENH = 10, MOT_LENH = 12;
const CO = ['nhanh', 'ngam', 'bop', 'phanh', 'cui', 'nhay', 'nap', 'bom'], CO2 = ['xe', 'ghe', 'khoi', 'tiem', 'doi'];
const goiCo = (h, L) => L.reduce((n, k, i) => n | (h[k] ? 1 << i : 0), 0);
// so: số thứ tự nhịp đầu; xem: người chơi đang nhìn thấy trận ở giây thứ mấy (hình người khác luôn chậm hơn một chút)
export function goiLenh(so, xem, L) {
  const v = new DataView(new ArrayBuffer(DAU_LENH + MOT_LENH * L.length));
  v.setUint8(0, 5);
  v.setUint8(1, L.length);
  v.setUint32(2, so);
  v.setFloat32(6, xem);
  L.forEach((h, i) => {
    const p = DAU_LENH + i * MOT_LENH;
    v.setUint8(p, goiCo(h, CO));
    v.setUint8(p + 1, goiCo(h, CO2));
    v.setInt8(p + 2, h.a);
    v.setInt8(p + 3, h.b);
    [h.yaw, h.pitch, h.by, h.bp].forEach((x, k) => v.setInt16(p + 4 + k * 2, gon(x)));
  });
  return v.buffer;
}
// d: Buffer hay Uint8Array. Gói sai cỡ thì trả về null
export function moLenh(d) {
  const n = d[1];
  if (!n || d.length != DAU_LENH + MOT_LENH * n)
    return null;
  const v = new DataView(d.buffer, d.byteOffset, d.length), xem = v.getFloat32(6);
  if (!Number.isFinite(xem))
    return null;
  return {so: v.getUint32(2), xem, L: Array.from({length: n}, (_, i) => {
    const p = DAU_LENH + i * MOT_LENH, h = {a: v.getInt8(p + 2), b: v.getInt8(p + 3)};
    CO.forEach((k, j) => { h[k] = !!(v.getUint8(p) >> j & 1); });
    CO2.forEach((k, j) => { h[k] = !!(v.getUint8(p + 1) >> j & 1); });
    ['yaw', 'pitch', 'by', 'bp'].forEach((k, j) => { h[k] = v.getInt16(p + 4 + j * 2) / GOC; });
    return h;
  })};
}
// Ghi lệnh vào người. Hai bên cùng làm y như nhau thì máy người chơi mới đoán đúng bước đi
export function apLenh(r, h) {
  r.di[0] = h.a / 127;
  r.di[1] = h.b / 127;
  r.yaw = tronGoc(h.yaw);
  r.pitch = tronGoc(h.pitch);
  r.nhanh = h.nhanh;
  r.ngam = h.ngam;
  r.bop = h.bop;
  r.phanh = h.phanh;
  r.cuiMuon = h.cui;
  r.huong = [tronGoc(h.by), tronGoc(h.bp)];
}

// ---- hình trận: phần chung cho cả phòng, rồi tới phần riêng của từng người
// r: người; c: ô tô. Xe không đổi gì thì không gửi lại, `con` cho biết xe nào còn trong trận.
const DAU = 16, NGUOI = 35, XE = 22, BOM_ = 14, RIENG = 45, LAI = 44;
const LAI_ = ['x', 'z', 'y', 'yaw', 'v', 'be', 'vuong', 'ngua', 'nghieng', 'lan', 'va'], RIENG_ = ['x', 'z', 'y', 'h', 'vx', 'vz', 'vy', 'cui', 'nap', 'mu'];
const phan = (x, n = 254) => x < 0 ? 0 : 1 + Math.round(kep(x, 0, 1) * n); // 0: không có, 1..255: từ đầu tới cuối

export const goiXe = c => {
  const v = new DataView(new ArrayBuffer(XE));
  v.setUint8(0, c.id);
  v.setUint8(1, Math.ceil(kep(c.mau / O_TO[c.k].mau, 0, 1) * 255));
  v.setUint8(2, c.chet < 0 ? 0 : 1 + Math.min(254, c.chet * 4 | 0));
  v.setInt8(3, Math.round(kep(c.be, -1, 1) * 127));
  [c.x, c.y, c.z].forEach((x, i) => v.setFloat32(4 + i * 4, x));
  v.setInt16(16, gon(c.yaw));
  v.setInt16(18, Math.round(kep(c.v, -60, 60) * 500));
  v.setInt8(20, Math.round(c.ngua * 200));
  v.setInt8(21, Math.round(c.nghieng * 200));
  return new Uint8Array(v.buffer);
};
// nho: Map giữ hình xe đã gửi lần trước; het: gửi lại tất cả
export function goiTran(van, nho, het) {
  const {ds, bo, bom} = van, X = [];
  let con = 0;
  for (const c of van.xe) {
    con |= 1 << c.id;
    const b = goiXe(c), cu = nho.get(c.id);
    if (het || !cu || b.some((x, i) => x !== cu[i])) X.push(b);
    nho.set(c.id, b);
  }
  const v = new DataView(new ArrayBuffer(DAU + 5 + NGUOI * ds.length + XE * X.length + BOM_ * bom.length));
  v.setUint8(0, 6);
  v.setUint8(1, van.pha == 'dem' ? 0 : 1);
  v.setFloat32(2, van.t);
  v.setUint8(6, bo.i);
  v.setUint8(7, bo.thu ? 1 : 0);
  v.setFloat32(8, bo.con);
  v.setFloat32(12, bo.r);
  v.setUint8(DAU, ds.length);
  let p = DAU + 1;
  for (const r of ds) {
    v.setUint8(p, (r.chet >= 0 ? 1 : 0) | (r.ngam ? 2 : 0) | (r.batTu > 0 ? 4 : 0) | (r.nhanh ? 8 : 0) | (r.rot ? 16 : 0) | (r.cam == 'dai' ? 32 : 0) | (r.nemKhoi ? 64 : 0));
    v.setUint8(p + 1, Math.round(kep(r.cui, 0, 1) * 255));
    v.setUint8(p + 2, r.xe ? r.xe.id : 255);
    v.setUint8(p + 3, r.ghe);
    [r.x, r.y, r.z].forEach((x, i) => v.setFloat32(p + 4 + i * 4, x));
    v.setUint8(p + 16, Math.round(kep(r.h * 50, 0, 255)));
    v.setInt16(p + 17, gon(r.yaw));
    v.setInt16(p + 19, gon(r.pitch));
    v.setInt8(p + 21, Math.round(kep(r.vx * 10, -127, 127)));
    v.setInt8(p + 22, Math.round(kep(r.vz * 10, -127, 127)));
    v.setUint8(p + 23, Math.ceil(kep(r.mau, 0, MAU)));
    v.setUint8(p + 24, Math.ceil(r.giap));
    v.setUint8(p + 25, phan(r.nap));
    v.setUint8(p + 26, phan(r.nem));
    v.setUint8(p + 27, r.dan);
    v.setUint8(p + 28, r.bom);
    v.setUint8(p + 29, KHAU.indexOf(r.sung));
    v.setUint8(p + 30, r.danKhac);
    v.setUint8(p + 31, r.khoi | r.kim << 4);
    v.setUint8(p + 32, phan(r.tiem));
    v.setUint8(p + 33, r.guc < 0 ? 0 : phan(r.guc / GUC.giay));
    v.setUint8(p + 34, phan(r.cuu));
    p += NGUOI;
  }
  v.setUint16(p, con);
  v.setUint8(p + 2, X.length);
  p += 3;
  const ra = new Uint8Array(v.buffer);
  for (const b of X) { ra.set(b, p); p += XE; }
  v.setUint8(p++, bom.length);
  for (const q of bom) {
    v.setUint8(p, q.id);
    v.setUint8(p + 1, q.r.id | (q.hoa ? 128 : 0)); // số lớn hơn 127: tên lửa
    [q.x, q.y, q.z].forEach((x, i) => v.setFloat32(p + 2 + i * 4, x));
    p += BOM_;
  }
  return ra;
}
// nhan: lệnh mới nhất của người này mà máy chủ đã làm xong
export function goiRieng(chung, r, nhan) {
  const lai = r.xe && !r.ghe ? r.xe : null, ra = new Uint8Array(chung.length + RIENG + (lai ? LAI : 0)), v = new DataView(ra.buffer);
  ra.set(chung);
  let p = chung.length;
  v.setUint8(p, lai ? 1 : 0);
  v.setUint32(p + 1, nhan);
  RIENG_.forEach((k, i) => v.setFloat32(p + 5 + i * 4, r[k]));
  p += RIENG;
  if (lai) LAI_.forEach((k, i) => v.setFloat32(p + i * 4, lai[k]));
  return ra;
}
export const moXe = (v, p) => {
  const f = q => v.getFloat32(q);
  return {
    id: v.getUint8(p), mau: v.getUint8(p + 1) / 255, chet: v.getUint8(p + 2) ? (v.getUint8(p + 2) - 1) / 4 : -1, be: v.getInt8(p + 3) / 127, x: f(p + 4), y: f(p + 8), z: f(p + 12),
    yaw: v.getInt16(p + 16) / GOC, v: v.getInt16(p + 18) / 500, ngua: v.getInt8(p + 20) / 200, nghieng: v.getInt8(p + 21) / 200
  };
};
export function moTran(buf) {
  const v = new DataView(buf), f = p => v.getFloat32(p), n = v.getUint8(DAU);
  const g = {pha: v.getUint8(1) ? 'choi' : 'dem', t: f(2), bo: {i: v.getUint8(6), thu: !!v.getUint8(7), con: f(8), r: f(12)}, nguoi: [], xe: new Map(), bom: []};
  let p = DAU + 1;
  for (let i = 0; i < n; i++, p += NGUOI) {
    const so = (q, k = 1) => { const x = v.getUint8(p + q); return x ? (x - 1) / 254 * k : -1; }; // ngược của phan()
    const co = v.getUint8(p), xe = v.getUint8(p + 2), nap = v.getUint8(p + 25), nem = v.getUint8(p + 26);
    g.nguoi.push({
      chet: !!(co & 1), ngam: !!(co & 2), batTu: !!(co & 4), nhanh: !!(co & 8), rot: !!(co & 16), cui: v.getUint8(p + 1) / 255, xe: xe == 255 ? -1 : xe, ghe: v.getUint8(p + 3),
      x: f(p + 4), y: f(p + 8), z: f(p + 12), h: v.getUint8(p + 16) / 50, yaw: v.getInt16(p + 17) / GOC, pitch: v.getInt16(p + 19) / GOC, vx: v.getInt8(p + 21) / 10, vz: v.getInt8(p + 22) / 10,
      mau: v.getUint8(p + 23), giap: v.getUint8(p + 24), nap: nap ? (nap - 1) / 254 : -1, nem: nem ? (nem - 1) / 254 : -1, dan: v.getUint8(p + 27), bom: v.getUint8(p + 28),
      cam: co & 32 ? 'dai' : 'ngan', nemKhoi: !!(co & 64), sung: KHAU[v.getUint8(p + 29)], danKhac: v.getUint8(p + 30), khoi: v.getUint8(p + 31) & 15, kim: v.getUint8(p + 31) >> 4,
      tiem: so(32), guc: so(33, GUC.giay), cuu: Math.max(0, so(34))
    });
  }
  g.con = v.getUint16(p);
  const nx = v.getUint8(p + 2);
  p += 3;
  for (let i = 0; i < nx; i++, p += XE)
    g.xe.set(v.getUint8(p), moXe(v, p));
  const nb = v.getUint8(p++);
  for (let i = 0; i < nb; i++, p += BOM_)
    g.bom.push({id: v.getUint8(p), r: v.getUint8(p + 1) & 127, hoa: v.getUint8(p + 1) > 127, x: f(p + 2), y: f(p + 6), z: f(p + 10)});
  if (p < v.byteLength) {
    const o = g.rieng = {lai: null, nhan: v.getUint32(p + 1)}, lai = v.getUint8(p);
    RIENG_.forEach((k, i) => { o[k] = f(p + 5 + i * 4); });
    p += RIENG;
    if (lai) LAI_.forEach((k, i) => { (o.lai ??= {})[k] = f(p + i * 4); });
  }
  return g;
}
