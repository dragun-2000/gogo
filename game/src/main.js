// Điểm bắt đầu của game: dựng cảnh ghi trong địa chỉ trang rồi vào trận.
import {dungChang1} from './scenes/stage-1/index.js';
import {dungChang2} from './scenes/stage-2/index.js';
import {dungChang3} from './scenes/stage-3/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {CHG} from './ui/scene-switch.js';

import {BAN, vaoBanSung} from './shooter/index.js';
import {choNhe} from './shooter/light-render.js';
import {dungMauThang} from './race/hero/hero-shading.js';
import {CON_, vaoNemCon} from './nem-con/index.js';

// Chạy đua cũng vẽ bằng bộ vẽ nhẹ của đấu súng, không có nút chọn đồ họa. Đêm hội Tết có cách vẽ riêng (concert/bloom.js)
if (!BAN && !/[#&](tet=1|hq)/.test(location.hash)) {
  dungMauThang();
  choNhe();
}

const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};

(BAN ? (CON_ ? vaoNemCon : vaoBanSung)(dungChang1) : DUNG[CHG]().then(canh => vaoTran(canh, CHG))).catch(e => { window.TAI.hong(e); throw e; });
