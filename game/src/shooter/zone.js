// Vòng bo: vòng an toàn quanh ngã tư, đứng yên một lúc rồi thu nhỏ, hết đợt này tới đợt khác (số liệu ở rules.js)
import {NGA_TU} from './roads.js';
import {BO, R_DAU} from './rules.js';

export const TAM = {x: NGA_TU[0], z: -NGA_TU[1]};
export const cachTam = p => Math.hypot(p.x - TAM.x, p.z - TAM.z);

// i: đợt đang chạy; thu: đang thu hay đang chờ; con: giây còn lại của đoạn này; r: bán kính lúc này; rSau: bán kính sẽ thu tới
export const boMoi = () => ({i: 0, thu: false, con: BO[0].cho, r: R_DAU, rCu: R_DAU, rSau: BO[0].r, st: BO[0].st});

// Một nhịp. Trả về 'thu' lúc bắt đầu thu, 'dung' lúc thu xong một đợt
export function nhipBo(b, dt) {
  const q = BO[b.i];
  b.con -= dt;
  if (b.thu)
    b.r = Math.max(b.rSau, b.rSau + (b.rCu - b.rSau) * b.con / q.thu);
  if (b.con > 0)
    return null;
  if (!b.thu) {
    b.thu = true;
    b.con = q.thu;
    return 'thu';
  }
  b.r = b.rCu = b.rSau;
  if (b.i == BO.length - 1) {
    b.con = Infinity; // đứng yên mãi, trận đánh tới khi một đội chết hết
    b.thu = false;
    return null;
  }
  b.i++;
  Object.assign(b, {thu: false, con: BO[b.i].cho, rSau: BO[b.i].r, st: BO[b.i].st});
  return 'dung';
}
