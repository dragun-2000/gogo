// Màn tải của bản web: ngoài màn tải chung còn bắt đầu tải ngay dữ liệu của bản đồ sắp vào, song song với mã game.
import './index.js';
import './assets.js';
import {LAN_SAP, batDauNap, baoHet} from '../../graphics/device.js';
import {MAN} from '../../data/tracks.js';
import {MAN_PHONG, MAN_XA} from '../../network/protocol.js';

const {TAI, KHO} = window, hoi = +/[#&]m=(\d)/.exec(location.hash)?.[1], man = MAN_PHONG.includes(hoi) ? hoi : MAN_XA;
// xã có cả đường vào trường mầm non của cảnh 3 và Thác Mây của cảnh 2
const can = man == MAN_XA ? ['stage-1', 'stage-2', 'stage-3', 'village'] : ['stage-' + MAN[man].c];
if (LAN_SAP < 3) {
  batDauNap();
  TAI.duLieu = KHO.mo(['motions', ...can], TAI.tep);
} else { // ba lần liền đều bị trình duyệt tắt giữa chừng: dừng lại, đừng để trang tự tải mãi
  TAI.duLieu = new Promise(() => {});
  baoHet();
}
