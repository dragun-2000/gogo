// Điểm bắt đầu của Chạy đua ở bản web. Địa chỉ #dua=1&m=<số bản đồ>: chỉ dựng đúng cảnh của đường đua đó.
import './network/page.js';
import {dungChang1} from './scenes/stage-1/index.js';
import {dungChang2} from './scenes/stage-2/index.js';
import {dungChang3} from './scenes/stage-3/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {MAN} from './data/tracks.js';
import {moSan} from './village/baked/load.js';
import {SUC} from './graphics/device.js';
import {choNhe} from './shooter/light-render.js';
import {dungMauThang} from './race/hero/hero-shading.js';
import {dieuKhien, PHAN_DUA, VIEC_DUA} from './race/index.js';
import {chen} from './race/run.js';
import {khach} from './network/client.js';
import {manTrongDiaChi, MAN_XA, SO_NGUOI} from './network/protocol.js';

const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};
const man = manTrongDiaChi(location.hash), {c} = MAN[man];

(async () => {
  await window.TAI.duLieu; // ui/loading/online.js đã bắt đầu tải đúng phần của bản đồ này từ lúc trang vừa mở
  dungMauThang(); // bộ vẽ nhẹ, như bản một tệp (main.js)
  choNhe();
  const san = man == MAN_XA ? await moSan({toi: [900, 600, 400][SUC]}).catch(e => { console.warn(e); return null; }) : null;
  await vaoTran(await DUNG[c]({chiMan: man, san}), c, chen(PHAN_DUA, dieuKhien, khach), [...VIEC_DUA, [khach, 'Nối vào phòng']], {soNguoi: SO_NGUOI, chiMan: man, khach: true});
})().catch(e => { window.TAI.hong(e); throw e; });
