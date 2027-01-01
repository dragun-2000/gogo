// Điểm bắt đầu của bản web nhiều người: đi lại trong xã Thạch Quảng và chạy đua.
// Địa chỉ có #m=<số bản đồ> thì dựng đúng một cảnh của đường đua đó, còn lại là cả xã.
// Shoot và Ném còn có điểm bắt đầu riêng (main-shooter.js, main-nem-con.js) để không ai tải mã của trò mình không chơi.
import {dungChang1} from './scenes/stage-1/index.js';
import {dungChang2} from './scenes/stage-2/index.js';
import {dungChang3} from './scenes/stage-3/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {MAN} from './data/tracks.js';
import {moSan} from './village/baked/load.js';
import {SUC} from './graphics/device.js';
import {duongPho, nenKhuDau} from './shooter/ground.js';
import {choNhe} from './shooter/light-render.js';
import {dungMauThang} from './race/hero/hero-shading.js';
import {khach} from './network/client.js';
import {bangAm} from './village/sound-panel.js';
import {nutCheDo} from './village/mode-buttons.js';
import {truongTrongDiaChi} from './village/region/schools.js';
import {MAN_PHONG, MAN_XA, SO_NGUOI} from './network/protocol.js';

const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};
const hoi = +/[#&]m=(\d)/.exec(location.hash)?.[1], man = MAN_PHONG.includes(hoi) ? hoi : MAN_XA, {c} = MAN[man];

(async () => {
  await window.TAI.duLieu; // ui/loading/online.js đã bắt đầu tải đúng phần của bản đồ này từ lúc trang vừa mở
  const mo = khu => window.XUAT ? null : moSan(khu).catch(e => { console.warn(e); return null; });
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
    nutCheDo();
    bangAm(game);
    const truong = truongTrongDiaChi();
    if (truong)
      game.xa.toi(truong.x, -truong.y);
  }
})().catch(e => { window.TAI.hong(e); throw e; });
