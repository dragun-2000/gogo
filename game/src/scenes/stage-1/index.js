// Cảnh 1: đường Hồ Chí Minh qua Thạch Quảng tới Thạch Lâm.
// Thứ tự trong danh sách là thứ tự dựng: phần sau dùng kết quả của phần trước, đừng đảo.
import {khoiTao} from '../common/scene-setup.js';
import {ngoThachLam} from './thach-lam-lane.js';
import {tuyenDuong} from '../common/route.js';
import {luoi} from '../common/mesh-tools.js';
import {vatThe} from '../common/props.js';
import {diaHinh} from './terrain.js';
import {matDat} from './ground.js';
import {phoThachQuang} from '../common/thach-quang-town.js';
import {venDuong} from './roadside.js';
import {cayCo} from './plants.js';
import {thachLamNen} from './thach-lam-ground.js';
import {thachLamNha} from './thach-lam-houses.js';
import {thachLamTruongQuan} from './thach-lam-school-shops.js';
import {thachLamCay} from './thach-lam-plants.js';
import {mocDuong} from './landmarks.js';

const CAC_PHAN = [
  khoiTao,
  ngoThachLam,
  tuyenDuong,
  luoi,
  vatThe,
  diaHinh,
  matDat,
  phoThachQuang,
  venDuong,
  cayCo,
  thachLamNen,
  thachLamNha,
  thachLamTruongQuan,
  thachLamCay,
  mocDuong,
];

export function dungChang1({chiMan} = {}) {
  const canh = {chg: 1, chiMan, D: window.DATA};
  for (const phan of CAC_PHAN) phan(canh);
  return canh;
}
