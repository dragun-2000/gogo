// Cảnh 2: Thạch Lâm tới Thác Mây.
// Thứ tự trong danh sách là thứ tự dựng: phần sau dùng kết quả của phần trước, đừng đảo.
import {dungLanLuot} from '../common/build-steps.js';
import {khoiTao} from '../common/scene-setup.js';
import {giaiMa} from '../common/decode.js';
import {tuyenDuong} from '../common/route.js';
import {luoi} from '../common/mesh-tools.js';
import {vatThe} from '../common/props.js';
import {diaHinh} from './terrain.js';
import {matDat} from './ground.js';
import {venDuong} from './roadside.js';
import {cayCo} from './plants.js';
import {thac} from './waterfall.js';
import {cauGuongNuoc} from './water-wheel-bridge.js';
import {lanQuan} from './huts-shops.js';
import {cayQuanhThac} from './waterfall-plants.js';
import {mocDuong} from './landmarks.js';
import {trangTriThac} from './waterfall-decor.js';

const CAC_PHAN = [
  khoiTao,
  giaiMa,
  tuyenDuong,
  luoi,
  vatThe,
  diaHinh,
  matDat,
  venDuong,
  cayCo,
  thac,
  cauGuongNuoc,
  lanQuan,
  cayQuanhThac,
  trangTriThac,
  mocDuong,
];

const VIEC = new Map([[khoiTao, 'Bật nắng, mở trời'], [diaHinh, 'Đắp đồi núi'], [matDat, 'Trải đất, đổ đường bê tông'], [venDuong, 'Dựng nhà sàn ven đường'], [cayCo, 'Trồng cây'], [thac, 'Thả nước Thác Mây'], [lanQuan, 'Dựng lán quán'], [mocDuong, 'Cắm cột mốc, biển báo']]);

export function dungChang2({chiMan} = {}) {
  const canh = {chg: 2, chiMan, D: window.DATA2};
  return dungLanLuot(CAC_PHAN, canh, VIEC, 'canh');
}
