// Các màn của xã: nhập vai (xa), xem từ trên cao (khach), đổi nhân vật (nv). Lúc nào cũng chỉ một màn, `den(tên)` là chỗ duy nhất đổi màn.
import {ANH_HUNG} from '../data/heroes.js';
import {CHAN_DUNG} from '../ui/portraits/index.js';

const NHIN = {xa: 'di', khach: 'cao', nv: 'soi'}; // màn → cách nhìn xã

// motMinh: bản công khai chỉ tham quan (tour/solo.js), không có máy chủ và tài khoản
export function manXa(game, noi, xa, {motMinh} = {}) {
  const {$, me} = game, {TK} = window;
  let man = '', truocNv = 'xa', henNhac = 0;
  const nhac = t => {
    $('nhac').textContent = t;
    $('nhac').hidden = false;
    clearTimeout(henNhac);
    henNhac = setTimeout(() => { $('nhac').hidden = true; }, 3500);
  };

  const ve = () => {
    const q = TK?.q, di = man == 'xa', ta = document.body.classList.contains('ta'), n = xa.dong;
    document.body.classList.toggle('khach', !q && !motMinh);
    $('xa-ten').hidden = !q;
    if (q) {
      $('xa-ten').querySelector('b').textContent = q.ten;
      $('xa-ten').querySelector('small').textContent = me.anh.ten;
      $('xa-ten').querySelector('img').src = CHAN_DUNG[me.anh.id];
    }
    $('xa-dong').hidden = !!motMinh;
    $('xa-dong').textContent = !noi.dangNoi ? 'Chưa nối được máy chủ' : n ? `${n} người đang dạo trong xã` : 'Chưa có ai dạo trong xã';
    $('xa-nhap').setAttribute('aria-pressed', di);
    $('xa-cao').setAttribute('aria-pressed', !di);
    $('xa-phim').textContent = di ? ta ? '' : 'W A S D đi, Shift chạy nhanh, Space nhảy, 3 để bay'
      : ta ? 'Kéo để di chuyển, hai ngón để phóng to và xoay' : 'Kéo chuột để di chuyển, lăn để phóng to, chuột phải để xoay';
    $('xa-phim').hidden = !$('xa-phim').textContent;
  };
  const den = m => {
    if (man == 'xa' && m == 'khach')
      noi.gui({k: 'dung'}); // nhân vật đứng yên tại chỗ trong lúc mình xem bản đồ
    man = m;
    $('xa').hidden = m == 'nv';
    $('nv').hidden = m != 'nv';
    xa.mo(NHIN[m]);
    xa.khoa = m == 'nv';
    TK?.dang({o: 'xa', an: m == 'nv'});
    if (m == 'nv') {
      game.napTuong(); // tám anh hùng gần 6 MB, chỉ màn chọn mới cần đủ; ai xuất hiện trong xã thì tải riêng người đó
      $('nv-anh').append($('anh'), $('mtc'));
    }
    ve();
  };

  $('xa-nhap').onclick = () => {
    $('xa-nhap').blur();
    den('xa');
    if (!TK?.q && !motMinh)
      nhac('Bạn đang dạo một mình. Đăng nhập để mọi người thấy bạn.');
  };
  $('xa-cao').onclick = () => {
    $('xa-cao').blur();
    den('khach');
  };
  $('xa-doi').onclick = () => window.CHE_DO.ve();

  // ---- đổi tên, đổi anh hùng
  let anhCu = '';
  $('xa-ten').onclick = () => {
    truocNv = man;
    anhCu = me.anh.id;
    $('nv-ten').value = TK.q.ten;
    $('nv-loi').hidden = true;
    den('nv');
  };
  $('nv-thoi').onclick = () => {
    game.chonAnhHung(anhCu); // không lưu thì giữ anh hùng cũ
    den(truocNv);
  };
  $('nv').firstElementChild.onsubmit = e => {
    e.preventDefault();
    const ten = $('nv-ten').value.trim();
    if (!ten) {
      bao('Bạn chưa nhập tên.');
      return $('nv-ten').focus();
    }
    if (!noi.dangNoi)
      return bao('Chưa nối được máy chủ, bạn lưu lại sau ít giây.');
    noi.gui({k: 'nv', ten, anh: me.anh.id});
  };
  const bao = t => {
    $('nv-loi').textContent = t;
    $('nv-loi').hidden = false;
  };

  // ---- tiếng: nút của xã bấm hộ nút chung #am, chỗ giữ trạng thái
  const veAm = () => {
    $('xa-am').setAttribute('aria-label', game.cam_ ? 'Bật tiếng' : 'Tắt tiếng');
    $('xa-am').classList.toggle('tat', !!game.cam_);
  };
  $('xa-am').onclick = () => {
    $('am').click();
    $('xa-am').blur();
    veAm();
  };
  veAm();

  return {
    den, ve, nhac,
    get man() { return man; },
    // có tài khoản hay tới thăm một nơi thì nhập vai luôn; khách ghé qua thì xem từ trên cao trước
    moTrang() { den(TK?.q || /[#&](tet=1|noi=)/.test(location.hash) ? 'xa' : 'khach'); },
    // máy chủ trả lời yêu cầu đổi nhân vật
    doiTen(x) {
      TK.dat({...TK.q, ten: x.ten, anh: x.anh});
      game.chonAnhHung(x.anh);
      if (x.loi) {
        bao(x.loi);
        return ve();
      }
      document.activeElement?.blur?.();
      if (man == 'nv')
        den('xa');
      nhac('Đã lưu nhân vật.');
    }
  };
}
