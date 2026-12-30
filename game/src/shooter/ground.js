// Mạng đường và bản đồ nền của khu đấu súng. Toạ độ là toạ độ của cả xã: khu đấu chỉ là các đoạn đường quanh ngã tư.
// Trang tự dựng cảnh thì đo tại chỗ; bản web lấy số đã đo sẵn trong xã dựng sẵn (tools/bake-village.mjs cũng gọi hàm này).
import * as T from 'three';
import {KHU_DAU} from '../data/tracks.js';
import {banDoNen, tra} from '../village/ground-map.js';
import {mangDuong, NGA_TU, R_KHU, X_KHU} from './roads.js';

export function duongPho({Pt, D}) {
  const P = (m, t, h = 0) => {
    const p = Pt(D.S + m / 4, t, h + .06);
    return new T.Vector3(p[0], p[2], -p[1]);
  };
  return {P, duong: mangDuong(P)};
}

export function nenKhuDau(canh, {P}) {
  const {scene, gy, san} = canh, them = [], b = 16; // cả vùng quanh ngã tư, mỗi mảnh 16 m một điểm
  for (let x = -R_KHU; x <= R_KHU && !san?.ban; x += b)
    for (let z = -R_KHU; z <= R_KHU; z += b)
      if (x * x + z * z <= R_KHU * R_KHU && Math.abs(NGA_TU[0] + x) < X_KHU)
        them.push({x: NGA_TU[0] + x, z: -NGA_TU[1] + z});
  return san?.ban ? tra(san.ban)
    : banDoNen({truoc: new Set(scene.children), scene, P, gy, cay: window.DBG.DS.cay},
      {a: KHU_DAU[0] + 10, b: KHU_DAU[1] - 10, rong: 20, dinh: true, them});
}
