// Thứ máy chủ và máy người chơi phải hiểu giống nhau. Đổi ở đây thì cả hai bên cùng đổi.
import {KHO} from '../data/tracks.js';

export const PHIEN_BAN = 9; // tăng khi đổi cách gửi dữ liệu, để trang cũ biết mà tải lại
export const SO_NGUOI = 8; // số ghế của phòng, bằng số anh hùng vì mỗi anh hùng chỉ một người dùng; mỗi trận chỉ có người thật và số máy đã chọn
export const MAN_XA = 1; // xã để đi lại dùng chung cảnh với đường "Phố trung tâm Thạch Quảng"
export const PHONG_DUA = ['CD01', 'CD02', 'CD03', 'CD04', 'CD05', 'CD06']; // các phòng đua luôn có sẵn
export const MAN_PHONG = [1, 2, 0, 3, 4]; // các bản đồ chủ phòng chọn được (số thứ tự trong data/tracks.js); hai đường cả chặng dài quá nên không có
export const manTrongDiaChi = h => { const m = +/[#&]m=(\d)/.exec(h)?.[1]; return MAN_PHONG.includes(m) ? m : MAN_XA; }; // #m=<số>
export const DT = .02; // một nhịp của trận: 50 nhịp mỗi giây
export const NHIP_GUI = 3; // cứ 3 nhịp gửi vị trí một lần

// Bẫy báo trước lâu hơn chơi một mình một chút, bù cho đường truyền
export const LUAT = {...KHO.vua, tell: .56};

export const DOI = [
  {ten: 'Đội Rồng', mau: '#2f9bff'},
  {ten: 'Đội Tiên', mau: '#ff9d2e'}
];
export const doiCua = ghe => ghe < SO_NGUOI / 2 ? 0 : 1;

// ---- vị trí mọi người: gói nhị phân máy chủ gửi 17 lần mỗi giây
const DAU = 20, MOI = 28;
const o = x => Math.max(0, Math.min(255, Math.round(x / DT)));

export function goiViTri(nhip, game, RC) {
  const v = new DataView(new ArrayBuffer(DAU + MOI * RC.length));
  v.setUint8(0, 2);
  v.setUint8(1, game.pha == 'dem' ? 0 : 1);
  // byte 2: máy chủ ghi riêng cho từng người (phím bấm tới sớm mấy nhịp)
  v.setUint32(4, nhip);
  v.setFloat64(8, game.tDua);
  v.setFloat32(16, game.dem);
  RC.forEach((r, i) => {
    const p = DAU + i * MOI;
    [r.m, r.t, r.v, r.vt, r.h, r.vh].forEach((x, k) => v.setFloat32(p + k * 4, x));
    v.setUint8(p + 24, o(r.st));
    v.setUint8(p + 25, o(r.inv));
    v.setUint8(p + 26, o(r.toc));
    v.setUint8(p + 27, r.hg);
  });
  return new Uint8Array(v.buffer);
}

export function moViTri(buf) {
  const v = new DataView(buf);
  return {
    pha: v.getUint8(1) ? 'chay' : 'dem', som: v.getInt8(2), nhip: v.getUint32(4), tDua: v.getFloat64(8), dem: v.getFloat32(16),
    nguoi: Array.from({length: (buf.byteLength - DAU) / MOI | 0}, (_, i) => {
      const p = DAU + i * MOI, f = k => v.getFloat32(p + k * 4);
      return {
        m: f(0), t: f(1), v: f(2), vt: f(3), h: f(4), vh: f(5),
        st: v.getUint8(p + 24) * DT, inv: v.getUint8(p + 25) * DT, toc: v.getUint8(p + 26) * DT, hg: v.getUint8(p + 27)
      };
    })
  };
}

// ---- phím bấm: người chơi gửi, mỗi nhịp một byte
export const TRAI = 1, PHAI = 2, HAM = 4, NHAY = 8;
// Bốn bit cao là độ mạnh khi lách bằng cần điều khiển, 1 tới 15; 0 là hết cỡ (bàn phím)
export const docPhim = p => (p.l ? TRAI : 0) | (p.r ? PHAI : 0) | (p.b ? HAM : 0) | (p.muc > 0 && p.muc < 1 ? Math.max(1, Math.round(p.muc * 15)) << 4 : 0);
export const ganPhim = (p, b) => {
  p.l = b & TRAI;
  p.r = b & PHAI;
  p.b = b & HAM;
  p.muc = (b >> 4 || 15) / 15;
};

export function goiPhim(nhipDau, phim) {
  const v = new DataView(new ArrayBuffer(6 + phim.length));
  v.setUint8(0, 1);
  v.setUint8(1, phim.length);
  v.setUint32(2, nhipDau);
  phim.forEach((x, i) => v.setUint8(6 + i, x));
  return v.buffer;
}

// ---- vật trên đường: chỉ gửi khi có thay đổi. Hình của chúng tính được từ thời điểm bắt đầu.
export const VAT = {
  BAY: ['k', 'm', 't', 'r', 'mo', 's', 'lech', 'w', 'v', 'f', 'lac', 'di', 'm0', 'no', 'x', 'het', 'xa', 't1'],
  GOI: ['k', 'm', 't', 'mat'],
  LINH: ['x', 'r', 'kieu', 'n', 't0', 'gian', 'quat', 'cham'],
  DAN: ['k', 'a', 'b', 'c', 'du', 't0'],
  CB: ['m', 's', 'd', 't0', 'r', 'n'],
  DON_CHIEU: ['r', 'c', 'kieu', 'q', 't0', 'no', 'het', 'a', 'b', 'w', 'm', 't']
};
export const NGUOI = ['nguoi', 'ten', 'anh', 'xong', 'kieu', 'kh', 'cham', 'troi', 'nhanh', 'mien', 'cd', 'ra', 'mauDinh', 'dinh'];

// Điểm đội: về bét 1 điểm, hơn mỗi người thêm 1 điểm. Hai đội lệch số người thì lấy trung bình cho công bằng.
export const tinhDiem = RC => {
  const d = [0, 0], n = [0, 0];
  RC.forEach(r => {
    d[doiCua(r.ghe)] += RC.length + 1 - r.hg;
    n[doiCua(r.ghe)]++;
  });
  return n[0] === n[1] ? d : d.map((x, i) => n[i] ? Math.round(x / n[i] * 10) / 10 : 0);
};

// ---- đi lại trong xã. Máy người chơi gửi chỗ đứng của mình, máy chủ gộp lại gửi cho mọi người.
// Chỉ để nhìn thấy nhau, không ảnh hưởng luật đua, nên máy chủ không kiểm tra đi đúng đường hay không.
// chieu, một byte: bit 7 đang cưỡi vật bay, bit 6 chiêu vừa ra là chiêu thứ hai, 6 bit còn lại đếm số lần ra chiêu
export function goiCho(x, y, z, huong, toc, chieu = 0) {
  const v = new DataView(new ArrayBuffer(16));
  v.setUint8(0, 3);
  v.setUint8(1, Math.round(((huong / (2 * Math.PI)) % 1 + 1) % 1 * 255));
  v.setUint8(2, Math.max(0, Math.min(255, Math.round(toc * 20))));
  v.setUint8(3, chieu);
  [x, y, z].forEach((q, i) => v.setFloat32(4 + i * 4, q));
  return v.buffer;
}
// Gói gửi lại cho mọi người: một byte loại rồi tới từng người, mỗi người 15 byte. Chỗ đứng tính bằng xăng-ti-mét, 3 byte mỗi số (tới 83 km).
const NG = 15, XA_NHAT = 8388607;
export function goiNguoi(id, c) {
  const b = new Uint8Array(NG), ghi = (p, n) => { b[p] = n >> 16; b[p + 1] = n >> 8; b[p + 2] = n; };
  ghi(0, id);
  [c.x, c.y, c.z].forEach((q, k) => ghi(3 + k * 3, Math.max(-XA_NHAT, Math.min(XA_NHAT, Math.round(q * 100)))));
  b.set([c.huong, c.toc, c.chieu], 12);
  return b;
}
export function goiXa(L) { // L: các mảnh của goiNguoi
  const b = new Uint8Array(1 + NG * L.length);
  b[0] = 4;
  L.forEach((q, i) => b.set(q, 1 + i * NG));
  return b;
}
export function moXa(buf) {
  const b = new Uint8Array(buf), so = p => b[p] << 16 | b[p + 1] << 8 | b[p + 2], dau = p => so(p) << 8 >> 8;
  return Array.from({length: (b.length - 1) / NG | 0}, (_, i) => {
    const p = 1 + i * NG;
    return {id: so(p), x: dau(p + 3) / 100, y: dau(p + 6) / 100, z: dau(p + 9) / 100, huong: b[p + 12] / 255 * 2 * Math.PI, toc: b[p + 13] / 20, chieu: b[p + 14]};
  });
}
