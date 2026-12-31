// Điểm bắt đầu của game: dựng cảnh ghi trong địa chỉ trang rồi vào trận.
import {dungChang1} from './scenes/stage-1/index.js';
import {dungChang2} from './scenes/stage-2/index.js';
import {dungChang3} from './scenes/stage-3/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {CHG} from './ui/scene-switch.js';

import {BAN, moCua, vaoBanSung} from './shooter/index.js';
import {CON_, moCuaCon, vaoNemCon} from './nem-con/index.js';

const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};

(BAN ? (CON_ ? vaoNemCon : vaoBanSung)(dungChang1) : DUNG[CHG]().then(canh => vaoTran(canh, CHG)).then(moCua).then(moCuaCon)).catch(e => { window.TAI.hong(e); throw e; });
