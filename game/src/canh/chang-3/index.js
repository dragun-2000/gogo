// Cảnh 3: ngã tư Thạch Quảng tới Trường Mầm non.
// Thứ tự trong danh sách là thứ tự dựng: phần sau dùng kết quả của phần trước, đừng đảo.
import {khoiTao} from '../chung/khoi-tao.js';
import {giaiMa} from './giai-ma.js';
import {tuyenDuong} from '../chung/tuyen-duong.js';
import {luoi} from '../chung/luoi.js';
import {vatThe} from '../chung/vat-the.js';
import {diaHinh} from './dia-hinh.js';
import {matDat} from './mat-dat.js';
import {khuPhanLo} from './khu-phan-lo.js';
import {phoThachQuang} from '../chung/pho-thach-quang.js';
import {nhaVenDuong} from './nha-ven-duong.js';
import {truongMamNon} from './truong-mam-non.js';
import {cayCo} from './cay-co.js';
import {mocDuong} from './moc-duong.js';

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
