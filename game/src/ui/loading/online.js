// Màn tải của bản web: ngoài màn tải chung còn bắt đầu tải ngay dữ liệu của bản đồ sắp vào, song song với mã của đúng chế độ đó.
import './index.js';
import './assets.js';
import './app-mode.js';
import {LAN_SAP, batDauNap, baoHet} from '../../graphics/device.js';
import {MAN} from '../../data/tracks.js';
import {MAN_PHONG, MAN_XA} from '../../network/protocol.js';
import {BAN, chon, CON, DA_CHON, DUA, HOC} from './modes.js';

const {TAI, KHO} = window, hoi = +/[#&]m=(\d)/.exec(location.hash)?.[1], man = MAN_PHONG.includes(hoi) ? hoi : MAN_XA;
// Chỉ tham quan mới cần dữ liệu cả xã, gồm đường vào trường mầm non của cảnh 3 và Thác Mây của cảnh 2.
// Đấu súng và đua ở phố trung tâm chỉ cần địa hình của cảnh 1, nhà cửa thì nạp theo khu (village/baked/load.js)
const can = BAN || DUA && man == MAN_XA ? ['stage-1'] : man == MAN_XA ? ['stage-1', 'stage-2', 'stage-3', 'village'] : ['stage-' + MAN[man].c];

// Tải mã ngay, nhưng đợi trang đọc xong mới chạy vì game tìm các khung trong trang
function taiMa(src) {
  document.head.append(Object.assign(document.createElement('link'), {rel: 'preload', as: 'script', href: src}));
  const chay = () => document.body.append(Object.assign(document.createElement('script'), {src, onerror: () => TAI.hong(Error('Không tải được mã game'))}));
  document.readyState == 'loading' ? addEventListener('DOMContentLoaded', chay, {once: true}) : chay();
}

if (!DA_CHON) { // chưa chọn chế độ thì chưa tải gì cả
  TAI.duLieu = new Promise(() => {});
  chon();
} else if (LAN_SAP < 3) {
  batDauNap();
  if (!HOC) // lớp học không cần dữ liệu nào của xã
    TAI.duLieu = KHO.mo(['motions', ...can], TAI.tep);
  taiMa(window.BANG.ma[HOC ? 'hoc' : CON ? 'con' : BAN ? 'ban' : 'xa']);
  // bấm Quay lại của trình duyệt: địa chỉ chỉ đổi phần sau dấu #, phải tải lại trang mới sang đúng chỗ
  addEventListener('popstate', () => { if (!window.ROI) location.reload(); });
} else { // ba lần liền đều bị trình duyệt tắt giữa chừng: dừng lại, đừng để trang tự tải mãi
  TAI.duLieu = new Promise(() => {});
  baoHet();
}
