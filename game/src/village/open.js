// Mở xã: nạp bản dựng sẵn quanh chỗ đứng rồi chạy các phần của xã (parts.js).
import './page.js';
import {dungChang1} from '../scenes/stage-1/index.js';
import {vaoTran} from '../scenes/enter-race.js';
import {MAN_XA, SO_NGUOI} from '../network/protocol.js';
import {moSan} from './baked/load.js';
import {SUC} from '../graphics/device.js';
import {canvasGon} from '../graphics/sharpen.js';
import {phanXa, viecXa} from './parts.js';
import {bangAm} from './sound-panel.js';

// dem: phần lo trời đêm; khach: có mạng hay một mình, xem parts.js
export const moCanhXa = (dem, khach) => (async () => {
  await Promise.all([window.TAI.duLieu, window.TK?.san]);
  const V = window.VUNG, vung = {x0: V.x, x1: V.x + V.n * V.o, y0: V.y, y1: V.y + V.n * V.o, G: V};
  delete window.VUNG;
  canvasGon(SUC ? 4 : 16); // vân đường, tường nhìn nghiêng khỏi nhòe
  const san = await moSan().catch(e => { console.warn(e); return null; });
  const game = await vaoTran(await dungChang1({chiMan: MAN_XA, vung, san}), 1, phanXa(dem, khach), viecXa(khach), {vung: V, soNguoi: SO_NGUOI, chiMan: MAN_XA, khach: true});
  bangAm(game);
})().catch(e => { window.TAI.hong(e); throw e; });
