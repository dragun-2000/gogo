// Trận đua. Mỗi phần nhận chung một đối tượng `game`: đọc thứ mình cần, ghi thêm thứ mình làm ra.
// Thứ tự trong danh sách là thứ tự khởi tạo, đừng đảo.
import {dungLanLuot} from '../scenes/common/build-steps.js';
import {nen} from './core/base.js';
import {nguoiChay} from './hero/runner-rig.js';
import {heroModel} from './hero/hero-model.js';
import {vatPham} from './world/trap-models.js';
import {congDich} from './world/gates.js';
import {amThanh} from './core/audio.js';
import {trangThai} from './core/state.js';
import {bay} from './world/traps.js';
import {phucKich} from './world/ambush.js';
import {chieuLuat} from './skills/skill-rules.js';
import {chieuHinh} from './skills/skill-visuals.js';
import {nutChieu} from './skills/skill-buttons.js';
import {tranDau} from './core/race-rules.js';
import {hud} from '../ui/hud.js';
import {khungHinh} from './core/render-frame.js';
import {nhip} from './core/tick.js';
import {dieuKhien} from '../ui/controls.js';
import {menu} from '../ui/menu.js';
import {manChinh} from '../ui/home/index.js';
import {tiengCanh} from './core/soundscape.js';
import {demHoi} from '../concert/index.js';
import {khoiDong} from './core/start.js';

const CAC_PHAN = [
  nen,
  nguoiChay,
  heroModel,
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
  manChinh,
  tiengCanh,
  demHoi,
  khoiDong,
];

// `chen` là phần thêm vào ngay trước phần điều khiển (chơi chung dùng để thay nhịp trận bằng dữ liệu mạng)
// Các phần không chạy liền một mạch (nhường cho màn tải vẽ), việc nào cần đủ mọi phần thì xếp vào game.khiXong.
export async function chayTran(dauVao, chen) {
  const game = {...dauVao, khiXong: []}, L = [...CAC_PHAN];
  if (chen)
    L.splice(L.indexOf(dieuKhien), 0, chen);
  await dungLanLuot(L, game, new Map([[nguoiChay, 'Gọi tám anh hùng'], [vatPham, 'Giấu bẫy dưới đường'], [chieuHinh, 'Khắc trận pháp'], [chen, game.vung ? 'Dựng làng xóm khắp xã' : 'Nối vào phòng'], [khoiDong, 'Thắp sáng khung cảnh']]), 'tran');
  game.khiXong.forEach(f => f());
  return game;
}
