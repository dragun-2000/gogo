// Điểm bắt đầu của bản web nhiều người. Mặc định dựng xã Thạch Quảng để đi lại;
// vào trận ở bản đồ khác thì địa chỉ có #m=<số bản đồ> và trang dựng đúng một cảnh đó.
import {dungChang1} from './scenes/stage-1/index.js';
import {dungChang2} from './scenes/stage-2/index.js';
import {dungChang3} from './scenes/stage-3/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {MAN} from './data/tracks.js';
import {moSan} from './village/baked/load.js';
import {SUC} from './graphics/device.js';
import {duongPho, nenKhuDau} from './shooter/ground.js';
import {NGA_TU} from './shooter/roads.js';
import {choNhe} from './shooter/light-render.js';
import {dungMauThang} from './race/hero/hero-shading.js';
import {khach} from './network/client.js';
import {nhacXa} from './village/music/index.js';
import {BAN, moCua, vaoBanSung} from './shooter/index.js';
import {CON_, vaoNemCon} from './nem-con/index.js';
import {MAN_PHONG, MAN_XA, SO_NGUOI} from './network/protocol.js';

const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};
const hoi = +/[#&]m=(\d)/.exec(location.hash)?.[1], man = MAN_PHONG.includes(hoi) ? hoi : MAN_XA, {c} = MAN[man];

(async () => {
  await window.TAI.duLieu; // ui/loading/online.js đã bắt đầu tải đúng phần của bản đồ này từ lúc trang vừa mở
  const mo = khu => window.XUAT ? null : moSan(khu).catch(e => { console.warn(e); return null; });
  // Chiến trường dùng chung bản đồ với xã, chỉ nạp khu của mình: nhà cửa trong `toi` mét, mặt đất trong `dat` mét
  if (BAN)
    return (CON_ ? vaoNemCon : vaoBanSung)(dungChang1, await mo({nen: 1, toi: [650, 330, 330][SUC], dat: SUC ? 340 : Infinity, ...(SUC && {o: [110, 60], trong: {x: NGA_TU[0], z: -NGA_TU[1], r: 480 + 240}, giu: SUC < 2 && {x: NGA_TU[0], z: -NGA_TU[1], r: 480 + 170}})}));
  // dữ liệu cả xã chỉ có ở bản đồ của xã
  const V = window.VUNG || null, vung = V && {x0: V.x, x1: V.x + V.n * V.o, y0: V.y, y1: V.y + V.n * V.o, G: V};
  delete window.VUNG;
  if (!V && !window.XUAT) { // trận đua: bộ vẽ nhẹ, như bản một tệp (main.js)
    dungMauThang();
    choNhe();
  }
  const san = V ? await mo() : man == MAN_XA ? await mo({toi: [900, 600, 400][SUC]}) : null;
  const canh = await DUNG[c]({chiMan: man, vung, san});
  if (window.XUAT) // đang dựng sẵn xã: đo luôn khu đấu súng
    nenKhuDau(canh, duongPho(canh));
  const game = await vaoTran(canh, c, {vung: V, soNguoi: SO_NGUOI, chiMan: man, khach: true, chen: khach});
  if (V) {
    moCua();
    nhacXa(game);
  }
})().catch(e => { window.TAI.hong(e); throw e; });
