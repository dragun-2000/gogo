// Thứ máy chủ và máy người chơi phải hiểu giống nhau. Đổi ở đây thì cả hai bên cùng đổi.
import {KHO} from '../du-lieu/duong-chay.js';

export const PHIEN_BAN = 1; // tăng khi đổi cách gửi dữ liệu, để trang cũ biết mà tải lại
export const SO_NGUOI = 14;
export const MAN_CHUNG = 1; // đường "Phố trung tâm Thạch Quảng", rộng 7,4 m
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
export const CO_GOI = DAU + MOI * SO_NGUOI;
const o = x => Math.max(0, Math.min(255, Math.round(x / DT)));

export function goiViTri(nhip, game, RC) {
  const v = new DataView(new ArrayBuffer(CO_GOI));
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
    nguoi: Array.from({length: SO_NGUOI}, (_, i) => {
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
  BAY: ['k', 'm', 't', 'r', 'mo', 's', 'lech', 'w', 'v', 'f', 'lac', 'di', 'm0', 'luc', 'no', 'x', 'het', 'xa', 't1', 'bay0', 'ch'],
  GOI: ['k', 'm', 't', 'mat'],
  LINH: ['x', 'r', 'kieu', 'n', 't0', 'gian', 'quat', 'cham'],
  DAN: ['k', 'a', 'b', 'c', 'du', 't0'],
  CB: ['m', 's', 'd', 't0', 'r', 'n'],
  DON_CHIEU: ['r', 'c', 'kieu', 'q', 't0', 'no', 'het', 'a', 'b', 'w', 'm', 't']
};
export const NGUOI = ['nguoi', 'ten', 'anh', 'xong', 'kieu', 'kh', 'bay', 'cham', 'troi', 'nhanh', 'mien', 'cd', 'ra', 'mauDinh', 'dinh', 'bi'];

// Điểm đội: về nhất 14 điểm, về bét 1 điểm. Tổng luôn lẻ nên không bao giờ hoà.
export const tinhDiem = RC => {
  const d = [0, 0];
  RC.forEach(r => d[doiCua(r.ghe)] += SO_NGUOI + 1 - r.hg);
  return d;
};
