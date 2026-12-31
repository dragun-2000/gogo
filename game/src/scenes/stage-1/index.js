// Cảnh 1: đường Hồ Chí Minh qua Thạch Quảng tới Thạch Lâm.
// Thứ tự trong danh sách là thứ tự dựng: phần sau dùng kết quả của phần trước, đừng đảo.
import {dungLanLuot} from '../common/build-steps.js';
import {khoiTao} from '../common/scene-setup.js';
import {ngoThachLam} from './thach-lam-lane.js';
import {tuyenDuong} from '../common/route.js';
import {tranhDuong} from '../common/clear-road.js';
import {luoi} from '../common/mesh-tools.js';
import {vatThe} from '../common/props.js';
import {diaHinh} from './terrain.js';
import {ghepDuongMamNon, dungDuongMamNon} from './kindergarten-road.js';
import {ghepThacMay, dungThacMay} from './may-waterfall.js';
import {chonDiaDanh, dungDiaDanh, LOI_DIA_DANH} from './real-places.js';
import {dungVuonHoa} from './doanh-thu-garden.js';
import {LOI_VUON} from '../../data/doanh-thu-garden.js';
import {matDat} from './ground.js';
import {phoThachQuang} from '../common/thach-quang-town.js';
import {venDuong} from './roadside.js';
import {trongSan, xepPho} from './street-fronts.js';
import {chonNgoTay, dungNgoTay} from './west-lane.js';
import {phoNam} from './south-street.js';
import {cayCo} from './plants.js';
import {thachLamNen} from './thach-lam-ground.js';
import {thachLamNha} from './thach-lam-houses.js';
import {thachLamTruongQuan} from './thach-lam-school-shops.js';
import {thachLamCay} from './thach-lam-plants.js';
import {mocDuong} from './landmarks.js';
import {napSan} from '../../village/baked/load.js';

// bề rộng mặt đường nhánh như trong ground.js
const CHINH = ['primary', 'secondary', 'tertiary'];
function nhaTranhDuong(canh) {
  const {D, vung, lamX} = canh;
  canh.lamX = (x, y, p) => lamX(x, y, p) || trongSan(x, y);
  // bản một người: bỏ nhà bổ sung quanh đường vào trường và nhà khuất xa đường chạy cho nhẹ máy
  D.b = D.b.filter(b => vung || !b.ghep && !(b.them && b.r > 300));
  // khối nhà trên bản đồ nhường chỗ cho nhà văn hóa Thôn Phố dựng tay
  D.b = D.b.filter(b => Math.hypot(b.x + .3, b.y + 2476.7) > 1);
  xepPho(D);
  chonNgoTay(canh);
  const duong = D.rd.map(r => ({p: r.q, r: CHINH.includes(r.c) ? 3.2 : r.c == 'unclassified' ? 2.2 : 1.6}));
  duong.push({p: D.L, r: 4.6});
  tranhDuong(D.b.filter(b => !b.lam && !b.them && !b.that), duong);
  D.b = D.b.filter(b => !b.boDi);
}

const CAC_PHAN = [
  khoiTao,
  ngoThachLam,
  tuyenDuong,
  nhaTranhDuong,
  luoi,
  vatThe,
  diaHinh,
  ghepDuongMamNon,
  ghepThacMay,
  chonDiaDanh,
  matDat,
  phoThachQuang,
  venDuong,
  cayCo,
  thachLamNen,
  thachLamNha,
  thachLamTruongQuan,
  thachLamCay,
  dungDuongMamNon,
  dungThacMay,
  dungDiaDanh,
  dungVuonHoa,
  dungNgoTay,
  phoNam,
  mocDuong,
];

const VIEC = new Map([[khoiTao, 'Bật nắng, mở trời'], [diaHinh, 'Đắp đồi núi'], [matDat, 'Trải đất, kẻ vạch đường'], [phoThachQuang, 'Dựng phố Thạch Quảng'], [venDuong, 'Dựng nhà ven đường'], [cayCo, 'Trồng cây'], [thachLamNen, 'Dựng Thạch Lâm'], [dungDuongMamNon, 'Mở đường vào trường mầm non'], [dungThacMay, 'Thả nước Thác Mây'], [dungDiaDanh, 'Dựng bến xe, cây xăng, trụ sở'], [dungNgoTay, 'Dựng ngõ phía tây Ngã Ba'], [phoNam, 'Dựng dãy quán trên dốc'], [napSan, 'Dựng nhà ven đường'], [mocDuong, 'Cắm cột mốc, biển báo']]);

// Xã dựng sẵn (village/baked): chỉ cần địa hình, hàm đo đường và vật liệu; nhà cửa cây cối nạp từ tệp
const DUNG_CANH = new Set([matDat, phoThachQuang, venDuong, cayCo, thachLamNen, thachLamNha, thachLamTruongQuan, thachLamCay, dungDuongMamNon, dungThacMay, dungDiaDanh, dungVuonHoa, dungNgoTay, phoNam]);
const PHAN_SAN = CAC_PHAN.filter(f => !DUNG_CANH.has(f)).flatMap(f => f == mocDuong ? [napSan, f] : [f]);

// san: xã dựng sẵn do moSan trả về, không có thì tự dựng
// loi: [x, y] của các đường khác cũng có người đi, để giữ chi tiết quanh đó
export function dungChang1({chiMan, vung, san, loi} = {}) {
  const canh = {chg: 1, chiMan, vung, san, loi: vung ? [...loi || [], ...LOI_DIA_DANH, ...LOI_VUON] : loi, D: window.DATA};
  return dungLanLuot(san ? PHAN_SAN : CAC_PHAN, canh, VIEC, 'canh');
}
