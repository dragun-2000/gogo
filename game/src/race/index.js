// Trận đua. Thứ tự trong danh sách là thứ tự khởi tạo, đừng đảo (cách chạy: run.js).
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
import {tiengCanh} from './core/soundscape.js';
import {khoiDong} from './core/start.js';

export const PHAN_DUA = [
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
  tiengCanh,
  khoiDong,
];
export const VIEC_DUA = [[nguoiChay, 'Gọi tám anh hùng'], [vatPham, 'Giấu bẫy dưới đường'], [chieuHinh, 'Khắc trận pháp'], [khoiDong, 'Thắp sáng khung cảnh']];
export {dieuKhien, tiengCanh, khoiDong}; // mốc để chen thêm phần
