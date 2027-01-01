// Loạn 12 Linh Thú qua mạng: thứ máy chủ (server/spirit-room.js) và máy người chơi (net.js) phải hiểu giống nhau. Đổi ở đây thì cả hai bên cùng đổi.
import {TAM} from '../shooter/zone.js';
import {DT, NHIP_GUI, goiXe, moXe, tronGoc} from '../shooter/net-protocol.js';
import {DO, KNV, NV} from './rules.js';
export {DT, NHIP_GUI, tronGoc};

export const PB_CON = 2; // tăng khi đổi cách gửi, để trang cũ biết mà tải lại
export const MA_PHONG = ['LT01', 'LT02', 'LT03', 'LT04']; // bốn phòng luôn có sẵn
export const SO_GHE = 12, MOI_DOI = SO_GHE / 2; // ghế 0..5 là Đội Đỏ, 6..11 là Đội Xanh
export const doiGhe = i => i < MOI_DOI ? 0 : 1;
export const KDO = Object.keys(DO), SAP = [null, 'ba', 'to'];

const GOC = 32767 / Math.PI, kep = (x, a, b) => x < a ? a : x > b ? b : x;
// ghi và đọc lần lượt từng số
const ghi = n => {
  const v = new DataView(new ArrayBuffer(n));
  let p = 0;
  return {
    u8(x) { v.setUint8(p++, kep(Math.round(x), 0, 255)); }, i8(x) { v.setInt8(p++, kep(Math.round(x), -127, 127)); },
    u16(x) { v.setUint16(p, kep(Math.round(x), 0, 65535)); p += 2; }, i16(x) { v.setInt16(p, kep(Math.round(x), -32767, 32767)); p += 2; },
    u32(x) { v.setUint32(p, x); p += 4; }, f(x) { v.setFloat32(p, x); p += 4; }, goc(x) { this.i16(Math.atan2(Math.sin(x), Math.cos(x)) * GOC); },
    mang(b) { new Uint8Array(v.buffer).set(b, p); p += b.length; },
    xong: () => new Uint8Array(v.buffer, 0, p)
  };
};
const doc = (v, p = 0) => ({
  u8: () => v.getUint8(p++), i8: () => v.getInt8(p++), u16: () => (p += 2, v.getUint16(p - 2)), i16: () => (p += 2, v.getInt16(p - 2)),
  u32: () => (p += 4, v.getUint32(p - 4)), f: () => (p += 4, v.getFloat32(p - 4)), goc() { return this.i16() / GOC; },
  xe: () => (p += 22, moXe(v, p - 22)), get con() { return v.byteLength - p; }
});

// ---- lệnh của người chơi: mỗi nhịp 15 byte, gửi hai nhịp một lần. giu: đang giữ nút chiêu thứ mấy; lucMuon: dồn tới chừng ấy thì tự thả; nham: chỗ tâm đang chỉ
const MOT_LENH = 15, CO = ['nhanh', 'ngam', 'bop', 'phanh', 'cui', 'cau', 'nhay', 'nap'], CO2 = ['do', 'xe', 'ghe'], LUOI = 50;
const lamTron = (x, goc) => kep(Math.round((x - goc) * LUOI), -32767, 32767) / LUOI + goc;
export function goiLenh(so, L) {
  const g = ghi(6 + MOT_LENH * L.length);
  g.u8(5);
  g.u8(L.length);
  g.u32(so);
  for (const h of L) {
    g.u8(CO.reduce((n, k, i) => n | (h[k] ? 1 << i : 0), 0));
    g.u8(CO2.reduce((n, k, i) => n | (h[k] ? 1 << i : 0), h.giu + 1 << 4));
    g.i8(h.a);
    g.i8(h.b);
    g.goc(h.yaw);
    g.goc(h.pitch);
    g.u8(h.lucMuon == null ? 255 : h.lucMuon * 254);
    g.i16((h.nham.x - TAM.x) * LUOI);
    g.i16(h.nham.y * LUOI);
    g.i16((h.nham.z - TAM.z) * LUOI);
  }
  return g.xong().slice().buffer;
}
// d: Buffer hay Uint8Array. Gói sai cỡ thì trả về null
export function moLenh(d) {
  const n = d[1];
  if (!n || d.length != 6 + MOT_LENH * n)
    return null;
  const g = doc(new DataView(d.buffer, d.byteOffset, d.length), 2);
  return {so: g.u32(), xem: 0, L: Array.from({length: n}, () => {
    const a = g.u8(), b = g.u8(), h = {giu: (b >> 4) - 1, a: g.i8(), b: g.i8(), yaw: g.goc(), pitch: g.goc()}, l = g.u8();
    h.lucMuon = l == 255 ? null : l / 254;
    h.nham = {x: g.i16() / LUOI + TAM.x, y: g.i16() / LUOI, z: g.i16() / LUOI + TAM.z};
    if (h.giu > 2) h.giu = -1;
    CO.forEach((k, i) => { h[k] = !!(a >> i & 1); });
    CO2.forEach((k, i) => { h[k] = !!(b >> i & 1); });
    return h;
  })};
}
// Ghi lệnh vào người. Hai bên cùng làm y như nhau thì máy người chơi mới đoán đúng
export function apLenh(r, h) {
  Object.assign(r, {nhanh: h.nhanh, ngam: h.ngam, bop: h.bop, phanh: h.phanh, cuiMuon: h.cui, cau: h.cau, giu: h.giu, yaw: tronGoc(h.yaw), pitch: tronGoc(h.pitch)});
  r.di[0] = h.a / 127;
  r.di[1] = h.b / 127;
  r.lucMuon = h.lucMuon == null ? null : Math.round(h.lucMuon * 254) / 254;
  r.nham = {x: lamTron(h.nham.x, TAM.x), y: lamTron(h.nham.y, 0), z: lamTron(h.nham.z, TAM.z)};
}

// ---- chuyện riêng của một người, đủ để máy họ tính tiếp y như máy chủ
const RIENG = ['x', 'z', 'y', 'h', 'vx', 'vz', 'vy', 'cui', 'hoi', 'nap', 'luc', 'giuLau', 'hung', 'khien', 'cham', 'choang', 'dup', 'hang', 'batTu'];
const LAI = ['x', 'z', 'y', 'yaw', 'v', 'be', 'vuong', 'ngua', 'nghieng', 'lan', 'va'];
export const tachRieng = r => {
  const o = {};
  for (const k of RIENG) o[k] = r[k];
  return Object.assign(o, {c0: r.chieu[0], c1: r.chieu[1], dan: r.dan, cam: r.cam, boThoi: r.boThoi, khienQua: r.khienQua, do: r.do, sap: r.sap, da: r.da ? {i: r.da.i, t: r.da.t, luc: r.da.luc, da: r.da.da} : null});
};
export const ganRieng = (r, o) => {
  for (const k of RIENG) r[k] = o[k];
  r.chieu[0] = o.c0;
  r.chieu[1] = o.c1;
  for (const k of ['dan', 'cam', 'boThoi', 'khienQua', 'do', 'sap']) r[k] = o[k];
  r.da = o.da && {...o.da, c: NV[r.nv].chieu[o.da.i]};
};
// Chỗ khác nhau giữa hai bản, hoặc null. Đồng hồ đã về không thì âm bao nhiêu cũng như nhau
const DEM = new Set(['hoi', 'khien', 'cham', 'choang', 'dup', 'hang', 'batTu', 'c0', 'c1']);
export const khacRieng = (a, b) => {
  for (const k of [...RIENG, 'c0', 'c1']) {
    const m = DEM.has(k) ? Math.max(0, a[k]) : a[k], n = DEM.has(k) ? Math.max(0, b[k]) : b[k];
    if (Math.abs(m - n) > .03) return k;
  }
  for (const k of ['dan', 'cam', 'boThoi', 'khienQua', 'do', 'sap']) if ((a[k] ?? null) !== (b[k] ?? null)) return k;
  return a.da?.i !== b.da?.i ? 'da' : null;
};

// ---- hình trận: phần chung cho cả phòng, rồi tới phần riêng của từng người
const CO_NGUOI = ['chet', 'ngam', 'nhanh', 'rot', 'daChuoc', 'cuoi'], HIEU = ['khien', 'cham', 'choang', 'dup', 'hang', 'batTu'];
// nho: Map giữ hình xe đã gửi lần trước; het: gửi lại tất cả xe
export function goiTran(van, nho, het) {
  const {ds, bo} = van, X = [];
  let con = 0;
  for (const c of van.xe) {
    con |= 1 << c.id;
    const b = goiXe(c), cu = nho.get(c.id);
    if (het || !cu || b.some((x, i) => x !== cu[i])) X.push(b);
    nho.set(c.id, b);
  }
  const g = ghi(64 + 48 * ds.length + 22 * X.length + 14 * van.qua.length + 32 * van.thu.length + 2 * van.vung.length);
  g.u8(6);
  g.u8(van.pha == 'dem' ? 0 : 1);
  g.f(van.t);
  g.u8(bo.i);
  g.u8(bo.thu ? 1 : 0);
  g.f(bo.con);
  g.f(bo.r);
  for (const k of van.cot) g.u8(Math.ceil(k.hoi));
  g.u8(ds.length);
  for (const r of ds) {
    g.u8(CO_NGUOI.reduce((n, k, i) => n | ((k == 'chet' ? r.chet >= 0 : r[k]) ? 1 << i : 0), 0));
    g.u8(HIEU.reduce((n, k, i) => n | (r[k] > 0 ? 1 << i : 0), 0));
    g.u8(r.xe ? r.xe.id : 255);
    g.u8(r.ghe);
    g.f(r.x); g.f(r.y); g.f(r.z);
    g.u16(r.h * 200);
    g.goc(r.yaw); g.goc(r.pitch);
    g.i8(r.vx * 10); g.i8(r.vz * 10);
    g.u8(r.cui * 255);
    g.u8(Math.ceil(r.mau)); g.u8(Math.ceil(r.giap));
    g.u8(r.nap < 0 ? 0 : 1 + r.nap * 254);
    g.u8(r.luc * 255);
    g.u8(r.da ? r.da.i + 1 : 0);
    g.u8(r.cam + 1);
    g.u8(r.dan);
    g.u8(r.hung >= 100 ? 100 : Math.floor(r.hung));
  }
  g.u16(con);
  g.u8(X.length);
  for (const b of X) g.mang(b);
  g.u8(van.qua.length);
  for (const q of van.qua) { g.u16(q.id); g.f(q.x); g.f(q.y); g.f(q.z); }
  g.u8(van.thu.length);
  for (const o of van.thu) {
    let n = 0;
    for (const k of o.da.values()) n += k;
    g.u8(o.id); g.u8(o.r.id);
    g.f(o.x); g.f(o.y); g.f(o.z);
    g.u8(o.h * 50); g.goc(o.yaw);
    g.u8(n);
    g.u8(o.toi ? 1 + o.hen * 254 : 0);
    if (o.toi) { g.f(o.dap.x); g.f(o.dap.z); }
  }
  g.u8(van.vung.length);
  for (const s of van.vung) g.u8(s.id);
  return g.xong();
}
// nhan: lệnh mới nhất của người này mà máy chủ đã làm xong
export function goiRieng(chung, r, nhan) {
  const lai = r.xe && !r.ghe ? r.xe : null, o = tachRieng(r), g = ghi(chung.length + 160);
  g.mang(chung);
  g.u8(lai ? 1 : 0);
  g.u32(nhan);
  for (const k of RIENG) g.f(o[k]);
  g.f(o.c0); g.f(o.c1);
  g.u8(o.dan); g.u8(o.cam + 1); g.u8(o.boThoi ? 1 : 0); g.u8(o.khienQua);
  g.u8(KDO.indexOf(o.do) + 1); g.u8(Math.max(0, SAP.indexOf(o.sap)));
  g.u8(o.da ? o.da.i + 1 : 0);
  g.f(o.da?.t ?? 0); g.f(o.da?.luc ?? -1); g.f(o.da?.da ?? 0);
  if (lai) for (const k of LAI) g.f(lai[k]);
  return g.xong();
}
export function moTran(buf) {
  const d = doc(new DataView(buf), 1), lap = (n, f) => Array.from({length: n}, f);
  const g = {pha: d.u8() ? 'choi' : 'dem', t: d.f(), bo: {i: d.u8(), thu: !!d.u8(), con: d.f(), r: d.f()}, cot: lap(3, () => d.u8()), xe: new Map()};
  g.nguoi = lap(d.u8(), () => {
    const a = d.u8(), b = d.u8(), r = {xe: d.u8(), ghe: d.u8(), x: d.f(), y: d.f(), z: d.f(), h: d.u16() / 200, yaw: d.goc(), pitch: d.goc(), vx: d.i8() / 10, vz: d.i8() / 10, cui: d.u8() / 255, mau: d.u8(), giap: d.u8()}, nap = d.u8();
    Object.assign(r, {nap: nap ? (nap - 1) / 254 : -1, luc: d.u8() / 255, da: d.u8(), cam: d.u8() - 1, dan: d.u8(), hung: d.u8()});
    if (r.xe == 255) r.xe = -1;
    CO_NGUOI.forEach((k, i) => { r[k] = !!(a >> i & 1); });
    HIEU.forEach((k, i) => { r[k] = b >> i & 1; });
    return r;
  });
  g.con = d.u16();
  lap(d.u8(), () => { const c = d.xe(); g.xe.set(c.id, c); });
  g.qua = new Map(lap(d.u8(), () => [d.u16(), {x: d.f(), y: d.f(), z: d.f()}]));
  g.thu = new Map(lap(d.u8(), () => {
    const id = d.u8(), o = {r: d.u8(), x: d.f(), y: d.f(), z: d.f(), h: d.u8() / 50, yaw: d.goc(), can: d.u8()}, hen = d.u8();
    if (hen) { o.hen = (hen - 1) / 254; o.dap = {x: d.f(), z: d.f()}; }
    return [id, o];
  }));
  g.vung = new Set(lap(d.u8(), () => d.u8()));
  if (d.con > 0) {
    const lai = d.u8(), o = g.rieng = {nhan: d.u32()};
    for (const k of RIENG) o[k] = d.f();
    Object.assign(o, {c0: d.f(), c1: d.f(), dan: d.u8(), cam: d.u8() - 1, boThoi: !!d.u8(), khienQua: d.u8(), do: KDO[d.u8() - 1] ?? null, sap: SAP[d.u8()]});
    const i = d.u8() - 1, t = d.f(), luc = d.f(), da = d.f();
    o.da = i < 0 ? null : {i, t, luc: luc < 0 ? null : luc, da};
    if (lai) { o.lai = {}; for (const k of LAI) o.lai[k] = d.f(); }
  }
  return g;
}
export const laNV = k => KNV.includes(k);
// số liệu của một quả còn theo tên: còn thường, chiêu hay cánh diều
export const spCua = (r, loai) => loai == 'thuong' ? NV[r.nv].con : loai == 'cau' ? NV[r.nv].con.cau : loai == 'dieu' ? DO.dieu : NV[r.nv].chieu.find(c => c.k == loai) || NV[r.nv].con;
