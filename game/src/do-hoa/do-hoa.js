// Thư viện đồ họa: ánh sáng, vật liệu, cây, ảnh hậu kỳ. Gọi một lần cho mỗi cảnh.
// Các phần dùng chung đối tượng `dh`; phần cuối trả về những gì cảnh và trận được dùng.
import {nhieu} from './nhieu.js';
import {troiNang} from './troi-nang.js';
import {laCay} from './la-cay.js';
import {dungCay} from './dung-cay.js';
import {quanLyCay} from './quan-ly-cay.js';
import {matDat} from './mat-dat.js';
import {hauKy} from './hau-ky.js';
import {cayDacBiet} from './cay-dac-biet.js';

const CAC_PHAN = [nhieu, troiNang, laCay, dungCay, quanLyCay, matDat, hauKy, cayDacBiet];

export function DEP(R, scene, cam) {
  const dh = {R, scene, cam};
  let ketQua;
  for (const phan of CAC_PHAN) ketQua = phan(dh);
  return ketQua;
}
