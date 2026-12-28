// Trận đua. Mỗi phần nhận chung một đối tượng `game`: đọc thứ mình cần, ghi thêm thứ mình làm ra.
// Thứ tự trong danh sách là thứ tự khởi tạo, đừng đảo.
import {nen} from './nen.js';
import {nguoiChay} from './nguoi-chay.js';
import {vatPham} from './vat-pham.js';
import {congDich} from './cong-dich.js';
import {amThanh} from './am-thanh.js';
import {trangThai} from './trang-thai.js';
import {bay} from './bay.js';
import {phucKich} from './phuc-kich.js';
import {chieuLuat} from './chieu-luat.js';
import {chieuHinh} from './chieu-hinh.js';
import {nutChieu} from './nut-chieu.js';
import {tranDau} from './tran-dau.js';
import {hud} from '../giao-dien/hud.js';
import {khungHinh} from './khung-hinh.js';
import {nhip} from './nhip.js';
import {dieuKhien} from '../giao-dien/dieu-khien.js';
import {menu} from '../giao-dien/menu.js';
import {khoiDong} from './khoi-dong.js';

const CAC_PHAN = [
  nen,
  nguoiChay,
  vatPham,
  congDich,
  amThanh,
  trangThai,
  bay,
  phucKich,
  chieuLuat,
  chieuHinh,
  nutChieu,
  tranDau,
  hud,
  khungHinh,
  nhip,
  dieuKhien,
  menu,
  khoiDong,
];

// `chen` là phần thêm vào ngay trước phần điều khiển (chơi chung dùng để thay nhịp trận bằng dữ liệu mạng)
export function chayTran(dauVao, chen) {
  const game = {...dauVao};
  for (const phan of CAC_PHAN) {
    if (chen && phan === dieuKhien) chen(game);
    phan(game);
  }
  return game;
}
