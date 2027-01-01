// Điểm bắt đầu của game: dựng cảnh ghi trong địa chỉ trang rồi vào trận.
import {dungChang1} from './scenes/stage-1/index.js';
import {dungChang2} from './scenes/stage-2/index.js';
import {dungChang3} from './scenes/stage-3/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {CHG} from './ui/scene-switch.js';
import {chen} from './race/run.js';
import {khoiDong, PHAN_DUA, tiengCanh, VIEC_DUA} from './race/index.js';
import {manChinh} from './ui/home/index.js';
import {demHoi} from './concert/index.js';
import {moHuongDan} from './guide/index.js';

import {BAN, vaoBanSung} from './shooter/index.js';
import {choNhe} from './shooter/light-render.js';
import {dungMauThang} from './race/hero/hero-shading.js';
import {CON_, vaoNemCon} from './nem-con/index.js';
import {vaoCoXO} from './tic-tac-toe/index.js';

// Chạy đua cũng vẽ bằng bộ vẽ nhẹ của đấu súng, không có nút chọn đồ họa. Đêm hội Tết có cách vẽ riêng (concert/bloom.js)
const XO = /[#&]xo=1/.test(location.hash); // Cờ X O có sân riêng, bộ vẽ riêng
if (!BAN && !XO && !/[#&](tet=1|hq)/.test(location.hash)) {
  dungMauThang();
  choNhe();
}

// bản một tệp có thêm màn chính và đêm hội Tết
const PHAN = chen(chen(PHAN_DUA, tiengCanh, manChinh), khoiDong, demHoi);
const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};

(XO ? vaoCoXO() : BAN ? (CON_ ? vaoNemCon : vaoBanSung)(dungChang1) : DUNG[CHG]().then(canh => vaoTran(canh, CHG, PHAN, VIEC_DUA))).catch(e => { window.TAI.hong(e); throw e; });
if (!window.XUAT)
  moHuongDan();
