// Màn tải của bản web: ngoài màn tải chung còn bắt đầu tải ngay dữ liệu của bản đồ sắp vào, song song với mã game.
import './index.js';
import './assets.js';
import './app-mode.js';
import {LAN_SAP, batDauNap, baoHet} from '../../graphics/device.js';
import {MAN} from '../../data/tracks.js';
import {MAN_PHONG, MAN_XA} from '../../network/protocol.js';
import {BAN, chon, DA_CHON, DUA} from './modes.js';

const {TAI, KHO} = window, hoi = +/[#&]m=(\d)/.exec(location.hash)?.[1], man = MAN_PHONG.includes(hoi) ? hoi : MAN_XA;
// Chỉ tham quan mới cần dữ liệu cả xã, gồm đường vào trường mầm non của cảnh 3 và Thác Mây của cảnh 2.
// Đấu súng và đua ở phố trung tâm chỉ cần địa hình của cảnh 1, nhà cửa thì nạp theo khu (village/baked/load.js)
const can = BAN || DUA && man == MAN_XA ? ['stage-1'] : man == MAN_XA ? ['stage-1', 'stage-2', 'stage-3', 'village'] : ['stage-' + MAN[man].c];
if (!DA_CHON) { // chưa chọn chế độ thì chưa tải gì cả
  TAI.duLieu = new Promise(() => {});
  chon();
} else if (LAN_SAP < 3) {
  batDauNap();
  TAI.duLieu = KHO.mo(['motions', ...can], TAI.tep);
} else { // ba lần liền đều bị trình duyệt tắt giữa chừng: dừng lại, đừng để trang tự tải mãi
  TAI.duLieu = new Promise(() => {});
  baoHet();
}
