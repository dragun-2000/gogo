// Chỉ dành cho tools/bake-village.mjs: dựng trọn cả xã kèm các phần của trận đua (chỗ nấp, gương nước) để ghi ra tệp.
import './village/page.js';
import {dungChang1} from './scenes/stage-1/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {dieuKhien, PHAN_DUA, VIEC_DUA} from './race/index.js';
import {chen} from './race/run.js';
import {duongPho, nenKhuDau} from './shooter/ground.js';
import {khachXa} from './village/online.js';
import {MAN_XA, SO_NGUOI} from './network/protocol.js';

(async () => {
  await window.TAI.duLieu;
  const V = window.VUNG, vung = {x0: V.x, x1: V.x + V.n * V.o, y0: V.y, y1: V.y + V.n * V.o, G: V};
  delete window.VUNG;
  const canh = await dungChang1({chiMan: MAN_XA, vung, san: null});
  nenKhuDau(canh, duongPho(canh)); // đo luôn khu đấu súng
  await vaoTran(canh, 1, chen(PHAN_DUA, dieuKhien, khachXa), VIEC_DUA, {vung: V, soNguoi: SO_NGUOI, chiMan: MAN_XA, khach: true});
})().catch(e => { window.TAI.hong(e); throw e; });
