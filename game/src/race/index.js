// Trận đua. Mỗi phần nhận chung một đối tượng `game`: đọc thứ mình cần, ghi thêm thứ mình làm ra.
// Thứ tự trong danh sách là thứ tự khởi tạo, đừng đảo.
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
