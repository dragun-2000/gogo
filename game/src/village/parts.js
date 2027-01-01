// Các phần của chế độ Tham quan, theo thứ tự khởi tạo. Mượn của trận đua những thứ chung: hình nhân vật, vật cưỡi, tiếng.
// Bẫy, phục kích, luật đua, bảng điểm không có ở đây nên người đi dạo không phải tải.
import {nen} from '../race/core/base.js';
import {nguoiChay} from '../race/hero/runner-rig.js';
import {heroModel} from '../race/hero/hero-model.js';
import {amThanh} from '../race/core/audio.js';
import {trangThai} from '../race/core/state.js';
import {chieuLuat} from '../race/skills/skill-rules.js';
import {khoChieu} from '../race/skills/effects/pool.js';
import {nutChieu} from '../race/skills/skill-buttons.js';
import {tiengCanh} from '../race/core/soundscape.js';
import {thietBi} from './device-input.js';
import {khachXa} from './online.js';
import {khoiDongXa} from './start.js';

// dem: phần lo trời đêm, hoặc cả Đêm hội Tết
export const phanXa = dem => [nen, nguoiChay, heroModel, amThanh, trangThai, thietBi, chieuLuat, khoChieu, nutChieu, tiengCanh, khachXa, dem, khoiDongXa];
export const VIEC_XA = [[nguoiChay, 'Gọi tám anh hùng'], [khoChieu, 'Gọi vật cưỡi'], [khachXa, 'Dựng làng xóm khắp xã'], [khoiDongXa, 'Thắp sáng khung cảnh']];
