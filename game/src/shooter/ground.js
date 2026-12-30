// Đường đi, vật chắn và bản đồ nền của khu đấu súng. Toạ độ là toạ độ của cả xã: khu đấu chỉ là một đoạn phố trong đó.
// Trang tự dựng cảnh thì đo tại chỗ; bản web lấy số đã đo sẵn trong xã dựng sẵn (tools/bake-village.mjs cũng gọi hàm này).
import * as T from 'three';
import {KHU_DAU} from '../data/tracks.js';
import {banDoNen, tra} from '../village/ground-map.js';
import {vatChan} from './covers.js';

export function duongPho({Pt, D}) {
  const P = (m, t, h = 0) => {
    const p = Pt(D.S + m / 4, t, h + .06);
    return new T.Vector3(p[0], p[2], -p[1]);
  };
  const huong = m => { const a = P(m - 1.5, 0), b = P(m + 1.5, 0); return Math.atan2(b.x - a.x, b.z - a.z); };
  return {P, huong};
}

export function nenKhuDau(canh, {P, huong}) {
  const {scene, gy, san} = canh, chan = vatChan({P, huong});
  scene.add(...chan.luoi);
  const nen = san?.ban ? tra(san.ban)
    : banDoNen({truoc: new Set(scene.children), scene, P, gy, cay: window.DBG.DS.cay}, {a: KHU_DAU[0] + 10, b: KHU_DAU[1] - 10, rong: 30, dinh: true});
  return {chan, nen};
}
