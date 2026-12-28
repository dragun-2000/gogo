// Cảnh 3: ngã tư Thạch Quảng tới Trường Mầm non.
// Thứ tự trong danh sách là thứ tự dựng: phần sau dùng kết quả của phần trước, đừng đảo.
import {khoiTao} from '../common/scene-setup.js';
import {giaiMa} from './decode.js';
import {tuyenDuong} from '../common/route.js';
import {luoi} from '../common/mesh-tools.js';
import {vatThe} from '../common/props.js';
import {diaHinh} from './terrain.js';
import {matDat} from './ground.js';
import {khuPhanLo} from './housing-plots.js';
import {phoThachQuang} from '../common/thach-quang-town.js';
import {nhaVenDuong} from './roadside-houses.js';
import {truongMamNon} from './kindergarten.js';
import {cayCo} from './plants.js';
import {mocDuong} from './landmarks.js';

const CAC_PHAN = [
  khoiTao,
  giaiMa,
  tuyenDuong,
  luoi,
  vatThe,
  diaHinh,
  matDat,
  khuPhanLo,
  phoThachQuang,
  nhaVenDuong,
  truongMamNon,
  cayCo,
  mocDuong,
];

export function dungChang3({chiMan} = {}) {
  const canh = {chg: 3, chiMan, D: window.DATA3};
  for (const phan of CAC_PHAN) phan(canh);
  return canh;
}
