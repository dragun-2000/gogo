// Thư viện đồ họa: ánh sáng, vật liệu, cây, ảnh hậu kỳ. Gọi một lần cho mỗi cảnh.
// Các phần dùng chung đối tượng `dh`; phần cuối trả về những gì cảnh và trận được dùng.
import {nhieu} from './noise.js';
import {troiNang} from './sky-light.js';
import {laCay} from './foliage.js';
import {dungCay} from './plant-builder.js';
import {quanLyCay} from './plant-lod.js';
import {matDat} from './ground.js';
import {hauKy} from './post-processing.js';
import {cayDacBiet} from './special-plants.js';

const CAC_PHAN = [nhieu, troiNang, laCay, dungCay, quanLyCay, matDat, hauKy, cayDacBiet];

export function DEP(R, scene, cam, luoi) {
  const dh = {R, scene, cam, luoi};
  let ketQua;
  for (const phan of CAC_PHAN) ketQua = phan(dh);
  return ketQua;
}
