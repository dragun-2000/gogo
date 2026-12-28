// Cảnh 1: đường Hồ Chí Minh qua Thạch Quảng tới Thạch Lâm.
// Thứ tự trong danh sách là thứ tự dựng: phần sau dùng kết quả của phần trước, đừng đảo.
import {khoiTao} from '../chung/khoi-tao.js';
import {ngoThachLam} from './ngo-thach-lam.js';
import {tuyenDuong} from '../chung/tuyen-duong.js';
import {luoi} from '../chung/luoi.js';
import {vatThe} from '../chung/vat-the.js';
import {diaHinh} from './dia-hinh.js';
import {matDat} from './mat-dat.js';
import {phoThachQuang} from '../chung/pho-thach-quang.js';
import {venDuong} from './ven-duong.js';
import {cayCo} from './cay-co.js';
import {thachLamNen} from './thach-lam-nen.js';
import {thachLamNha} from './thach-lam-nha.js';
import {thachLamTruongQuan} from './thach-lam-truong-quan.js';
import {thachLamCay} from './thach-lam-cay.js';
import {mocDuong} from './moc-duong.js';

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
