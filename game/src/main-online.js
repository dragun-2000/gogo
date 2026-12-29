// Điểm bắt đầu của bản web nhiều người. Mặc định dựng xã Thạch Quảng để đi lại;
// vào trận ở bản đồ khác thì địa chỉ có #m=<số bản đồ> và trang dựng đúng một cảnh đó.
import {dungChang1} from './scenes/stage-1/index.js';
import {dungChang2} from './scenes/stage-2/index.js';
import {dungChang3} from './scenes/stage-3/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {MAN} from './data/tracks.js';
import {moSan} from './village/baked/load.js';
import {khach} from './network/client.js';
import {MAN_PHONG, MAN_XA, SO_NGUOI} from './network/protocol.js';

const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};
const hoi = +/[#&]m=(\d)/.exec(location.hash)?.[1], man = MAN_PHONG.includes(hoi) ? hoi : MAN_XA, {c} = MAN[man];

(async () => {
  await window.TAI.duLieu; // ui/loading/online.js đã bắt đầu tải đúng phần của bản đồ này từ lúc trang vừa mở
  // dữ liệu cả xã chỉ có ở bản đồ của xã
  const V = window.VUNG || null, vung = V && {x0: V.x, x1: V.x + V.n * V.o, y0: V.y, y1: V.y + V.n * V.o};
  delete window.VUNG;
  const san = vung && !window.XUAT && await moSan().catch(e => { console.warn(e); return null; });
  const canh = await DUNG[c]({chiMan: man, vung, san});
  await vaoTran(canh, c, {vung: V, soNguoi: SO_NGUOI, chiMan: man, khach: true, chen: khach});
})().catch(e => { window.TAI.hong(e); throw e; });
