// Cảnh 3: ngã tư Thạch Quảng tới Trường Mầm non.
// Thứ tự trong danh sách là thứ tự dựng: phần sau dùng kết quả của phần trước, đừng đảo.
import {dungLanLuot} from '../common/build-steps.js';
import {khoiTao} from '../common/scene-setup.js';
import {giaiMa} from '../common/decode.js';
import {tuyenDuong} from '../common/route.js';
import {luoi} from '../common/mesh-tools.js';
import {vatThe} from '../common/props.js';
import {diaHinh} from './terrain.js';
import {matDat} from './ground.js';
import {khuPhanLo} from './housing-plots.js';
import {phoThachQuang} from '../common/thach-quang-town.js';
import {nhaVenDuong} from './roadside-houses.js';
import {truongMamNon} from './kindergarten.js';
import {truongTieuHoc} from './primary-school.js';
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
  truongTieuHoc,
  truongMamNon,
  cayCo,
  mocDuong,
];

const VIEC = new Map([[khoiTao, 'Bật nắng, mở trời'], [diaHinh, 'Đắp ruộng đồng'], [matDat, 'Trải đất, kẻ vạch đường'], [phoThachQuang, 'Dựng phố Thạch Quảng'], [nhaVenDuong, 'Dựng nhà ven đường'], [truongTieuHoc, 'Xây trường tiểu học'], [truongMamNon, 'Xây trường mầm non'], [cayCo, 'Trồng cây'], [mocDuong, 'Cắm cột mốc, biển báo']]);

export function dungChang3({chiMan} = {}) {
  const canh = {chg: 3, chiMan, D: window.DATA3};
  return dungLanLuot(CAC_PHAN, canh, VIEC, 'canh');
}
