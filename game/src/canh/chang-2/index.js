// Cảnh 2: Thạch Lâm tới Thác Mây.
// Thứ tự trong danh sách là thứ tự dựng: phần sau dùng kết quả của phần trước, đừng đảo.
import {khoiTao} from '../chung/khoi-tao.js';
import {giaiMa} from './giai-ma.js';
import {tuyenDuong} from '../chung/tuyen-duong.js';
import {luoi} from '../chung/luoi.js';
import {vatThe} from '../chung/vat-the.js';
import {diaHinh} from './dia-hinh.js';
import {matDat} from './mat-dat.js';
import {venDuong} from './ven-duong.js';
import {cayCo} from './cay-co.js';
import {thac} from './thac.js';
import {cauGuongNuoc} from './cau-guong-nuoc.js';
import {lanQuan} from './lan-quan.js';
import {cayQuanhThac} from './cay-quanh-thac.js';
import {mocDuong} from './moc-duong.js';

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
  mocDuong,
];

export function dungChang2({chiMan} = {}) {
  const canh = {chg: 2, chiMan, D: window.DATA2};
  for (const phan of CAC_PHAN) phan(canh);
  return canh;
}
