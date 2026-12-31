// Đặt trục ngã tư → Trường Mầm non (cảnh 3, dựng tay theo ảnh thật) vào đúng chỗ của nó trong xã.
// Chỉ làm khi trang có dữ liệu cả xã (canh.vung). Hai cảnh cùng hướng bắc, chỉ khác gốc toạ độ.
import {khoiTao} from '../common/scene-setup.js';
import {tuyenDuong} from '../common/route.js';
import {luoi} from '../common/mesh-tools.js';
import {vatThe} from '../common/props.js';
import {doiGoc} from '../common/graft.js';
import {giaiMa} from '../common/decode.js';
import {diaHinh} from '../stage-3/terrain.js';
import {matDat} from '../stage-3/ground.js';
import {khuPhanLo} from '../stage-3/housing-plots.js';
import {nhaVenDuong} from '../stage-3/roadside-houses.js';
import {truongTieuHoc} from '../stage-3/primary-school.js';
import {ganNgo, trongKhuTieuHoc} from '../stage-3/primary-school-area.js';
import {truongMamNon} from '../stage-3/kindergarten.js';
import {cayCo} from '../stage-3/plants.js';

const XA_HCM = [34, 60]; // cách tim đường Hồ Chí Minh: gần hơn thì là cảnh 1, xa hơn thì là cảnh 3
const DOC = [58, 88]; // cách tim đường vào trường

export function ghepDuongMamNon(canh) {
  if (!canh.vung || !window.DATA3)
    return;
  const {D, ss, lerp, GV, gx, gyn, GS} = canh, D3 = window.DATA3;
  const dx = D.PN[0] - D3.PN[0], dy = D.PN[1] - D3.PN[1];
  const c3 = {chg: 3, chiMan: 0, D: D3, cha: canh, them: (ty, x, y, z, ...q) => canh.DP.them(ty, x + dx, y, z - dy, ...q)};
  for (const phan of [khoiTao, giaiMa, tuyenDuong, luoi, vatThe, diaHinh]) phan(c3);

  const gy1 = canh.gy, gy3 = c3.gy, X1 = D.X0 + D.nx * D.CS;
  // phần nhô ra ngoài hành lang, cạnh nằm đúng trên đường kẻ 32 m của village/region/data.js
  const O = 32, HL2 = {x0: X1, x1: X1 + 11 * O, y0: D.Y0 + 26 * O, y1: D.Y0 + 54 * O};
  const trongHL2 = (x, y) => x >= HL2.x0 && x <= HL2.x1 && y >= HL2.y0 && y <= HL2.y1;
  const mepDong = (x, y) => ss(X1 - 90, X1 - 6, x) * ss(HL2.y0, HL2.y0 + 60, y) * ss(HL2.y1, HL2.y1 - 60, y);
  // phần của cảnh 3 tại một điểm, 0 đến 1 (toạ độ cảnh 1)
  const tinhPhan = (x, y) => {
    if (x < X1 - 900 || x > HL2.x1 || y < HL2.y0 - 40 || y > HL2.y1 + 40)
      return 0;
    if (x >= X1)
      return trongHL2(x, y) ? 1 : 0;
    const q = c3.rN(x - dx, y - dy, DOC[1]), h = canh.rN(x, y, XA_HCM[1]);
    let w = q ? ss(DOC[1], DOC[0], q.d) : 0;
    const [u, v] = c3.uv(x - dx, y - dy);
    if (u > -90 && u < 90 && v > -20 && v < 140)
      w = Math.max(w, ss(-90, -70, u) * ss(90, 70, u) * ss(140, 122, v));
    if (h)
      w *= ss(...XA_HCM, h.d);
    return Math.max(w, mepDong(x, y));
  };
  // tính sẵn mỗi 4 m trong hành lang rồi nối lại, vì hàm này bị gọi hàng trăm nghìn lần
  const bx = X1 - 900, by = HL2.y0 - 40, bn = 226, bm = Math.ceil((HL2.y1 - HL2.y0 + 80) / 4) + 2, B = new Float32Array(bn * bm);
  for (let j = 0; j < bm; j++)
    for (let i = 0; i < bn; i++)
      B[j * bn + i] = tinhPhan(Math.min(X1 - .01, bx + i * 4), by + j * 4);
  const phan = (x, y) => {
    if (x >= X1)
      return trongHL2(x, y) ? 1 : 0;
    if (x < bx || y < by || y > HL2.y1 + 40)
      return 0;
    const a = (x - bx) / 4, b = (y - by) / 4, i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * bn + i;
    return (B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + bn] * (1 - u) + B[k + bn + 1] * u) * v;
  };
  canh.gy = (x, y) => {
    const w = phan(x, y);
    return w <= 0 ? gy1(x, y) : w >= 1 ? gy3(x - dx, y - dy) : lerp(gy1(x, y), gy3(x - dx, y - dy), w);
  };
  c3.gy = (x, y) => (canh.gyNen || canh.gy)(x + dx, y + dy); // gyNen: đất chưa kể thềm nhà thờ

  // lưới đất thưa của cảnh 1 lún xuống dưới lưới mịn của cảnh 3
  const W = new Float32Array(gx * gyn);
  for (let j = 0; j < gyn; j++)
    for (let i = 0; i < gx; i++) {
      const w = W[j * gx + i] = phan(D.X0 + i * GS, D.Y0 + j * GS);
      if (w > 0)
        GV[j * gx + i] = canh.gy(D.X0 + i * GS, D.Y0 + j * GS) - (w > .04 ? 2.5 : 0);
    }

  const ghep = {
    HL2, dx, dy, c3, dau: 19,
    trong: (x, y) => phan(x + dx, y + dy) > .5,
    rieng: (x, y) => trongHL2(x + dx, y + dy),
    sat: (x, y) => (c3.rN(x, y, 8)?.d ?? 99) < 3.5,
    caoLuoi: (x, y) => c3.gy(x, y) + (phan(x + dx, y + dy) > 0 ? 0 : .05),
    oDat(x, y, c) { // ô của lưới mịn có cần vẽ không
      const X = x + dx, Y = y + dy;
      if (X + c > X1 && X < HL2.x1)
        return Y + c > HL2.y0 && Y < HL2.y1;
      for (const [i, j] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]])
        if (phan(X + i, Y + j) > 0)
          return true;
      return false;
    },
    duongTrung: (x, y) => phan(x, y) > .4 && (c3.rN(x - dx, y - dy, 12)?.d ?? 99) < 7 || ganNgo(x - dx, y - dy)
  };
  c3.ghep = canh.ghep = ghep;

  // nhà và cây của cảnh 1 trong phần này nhường chỗ
  const thay = (x, y) => {
    if (phan(x, y) > .5 || trongKhuTieuHoc(x - dx, y - dy))
      return true;
    const q = c3.rN(x - dx, y - dy, 17), h = canh.rN(x, y, 30);
    return !!q && q.f > 9 && q.f < 118 && q.d < 17 && !h;
  };
  for (const b of D.b)
    if (!b.them && thay(b.x, b.y))
      b.lam = b.thay = true;
  D.b = D.b.filter(b => !b.them || !trongKhuTieuHoc(b.x - dx, b.y - dy));
  const {lamX} = canh;
  canh.lamX = (x, y, p) => lamX(x, y, p) || thay(x, y);
}

export function dungDuongMamNon(canh) {
  if (!canh.ghep)
    return;
  const {c3, dx, dy} = canh.ghep;
  Object.assign(c3, {big: [], lm: canh.lm, leaf: canh.leaf, flagT: canh.flagT});
  for (const phan of [matDat, khuPhanLo, nhaVenDuong, truongTieuHoc, truongMamNon, cayCo]) phan(c3);
  doiGoc(c3, canh, dx, dy);
}
