// Khung của bản công khai an toàn, thay cho ui/loading/online.js: trang đầu chỉ có nút vào tham quan, rồi tải xã.
//   #xa=1          vào thẳng xã; thêm &noi=thcs thì đứng trước nơi đó (village/region/schools.js)
// Địa chỉ của các trò chơi (#ban=1, #dua=1...) không có tác dụng ở đây, đều về trang đầu.
import '../ui/loading/index.js';
import '../ui/loading/assets.js';
import '../ui/loading/app-mode.js';
import {taiMa} from '../ui/loading/load-code.js';
import {LAN_SAP, batDauNap, baoHet} from '../graphics/device.js';
import kieu from './style.css' with {type: 'text'};

const {TAI, KHO} = window;
const di = h => { window.ROI = 1; location.hash = h; location.reload(); };
window.CHE_DO = {ve: () => di('')}; // nút Về trang đầu trong xã

document.head.append(Object.assign(document.createElement('style'), {textContent: kieu}));

const trangDau = () => {
  const e = document.createElement('div');
  e.id = 'tq';
  e.innerHTML = `<div><h1>Xã Thạch Quảng 3D</h1><p>Dạo quanh Ngã Ba, chợ, trường học và Thác Mây trong mô hình 3D.</p>
<button type="button" class="chinh2" id="tq-vao">Bắt đầu tham quan</button>
<p class="nho">Tải khoảng 12 MB, nên dùng Wi-Fi. Không cần đăng kí.</p>
<p class="nho">Mô hình minh họa, không phải trang chính thức của xã hay của nơi nào có trong cảnh. <a href="/thong-tin">Thông tin, quyền riêng tư, liên hệ</a></p></div>`;
  e.style.setProperty('--a', `url("${window.ANH_MAN[1]}")`);
  document.body.append(e);
  document.getElementById('tai-hop').style.visibility = 'hidden'; // chưa tải gì nên chưa có tiến độ để xem
  e.querySelector('button').onclick = () => di('xa=1');
};

addEventListener('popstate', () => { if (!window.ROI) location.reload(); });
if (!/^#xa=1(&noi=[a-z-]+)?$/.test(location.hash)) {
  TAI.duLieu = new Promise(() => {});
  trangDau();
} else if (LAN_SAP < 3) {
  batDauNap();
  TAI.duLieu = KHO.mo(['motions', 'stage-1', 'stage-2', 'stage-3', 'village'], TAI.tep);
  taiMa(window.BANG.ma.xa);
} else { // ba lần liền đều bị trình duyệt tắt giữa chừng: dừng lại, đừng để trang tự tải mãi
  TAI.duLieu = new Promise(() => {});
  baoHet();
}
