// Chơi trọn màn hình trên điện thoại, chỉ cho bản web. Hai đường:
//   mở từ biểu tượng ở màn hình chính: không còn thanh địa chỉ (khai báo app do tools/build.mjs ghi ra)
//   mở trong trình duyệt: chạm vào là mở toàn màn hình. Tải lại trang thì trình duyệt tự thoát, nên trang nào cũng phải nghe từ đầu
// iPhone không cho trang web tự mở toàn màn hình, chỉ có đường thứ nhất.
const doc = (kho, k) => { try { return kho().getItem('chaybay.' + k); } catch { return null; } };
const ghi = (kho, k, v) => { try { kho().setItem('chaybay.' + k, v); } catch {} };
const may = () => localStorage, phien = () => sessionStorage;

const CAM_UNG = matchMedia('(pointer:coarse)').matches;
const LA_APP = navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
const dangMo = () => document.fullscreenElement || document.webkitFullscreenElement;
// đua và đấu súng thì xoay ngang luôn; đi trong xã, chọn chế độ thì cầm sao cũng được
const canNgang = () => /[#&](m=\d|dua=1)/.test(location.hash) || document.body.dataset.p == 'choi';

async function moRong() {
  if (window.ROI || doc(phien, 'thunho')) // trang sắp tải lại, hoặc người chơi đã tự bấm Thu nhỏ lại
    return;
  const d = document.documentElement;
  try {
    if (!LA_APP && !dangMo())
      await (d.requestFullscreen || d.webkitRequestFullscreen)?.call(d, {navigationUI: 'hide'});
    if (canNgang() && !document.body.classList.contains('doc'))
      await screen.orientation?.lock?.('landscape');
  } catch {}
}

if (CAM_UNG) {
  const NUT = 'button,a,input,select,textarea,label';
  // Cần điều khiển và cảnh 3D chặn mất `click`, nên nghe lúc nhấc ngón. Nút thì đợi nút làm xong việc: nó có thể tải lại trang.
  addEventListener('pointerup', e => {
    if (e.pointerType == 'touch' && !e.target.closest?.(NUT))
      moRong();
  }, true);
  addEventListener('click', e => {
    const n = e.target.closest?.(NUT);
    if (n?.classList.contains('tmh'))
      return ghi(phien, 'thunho', dangMo() ? 1 : ''); // nút Toàn màn hình, Thu nhỏ lại (ui/controls.js)
    if (n?.matches('button,a'))
      moRong();
  });
}

// Safari có lúc báo `resize` khi thanh địa chỉ còn đang trượt hoặc máy đang xoay dở, cỡ đọc được lúc đó là cỡ nửa chừng
// và cảnh 3D không phủ hết màn hình. Mỗi giây so lại một lần, lệch thì nhắc game đổi cỡ; mỗi cỡ nhắc nhiều nhất ba lần.
if (CAM_UNG) {
  let co = '', lan = 0;
  setInterval(() => {
    const c = document.querySelector('body>canvas'), nay = innerWidth + 'x' + innerHeight;
    if (nay != co) {
      co = nay;
      lan = 0;
    }
    if (c?.style.width && (parseFloat(c.style.width) != innerWidth || parseFloat(c.style.height) != innerHeight) && lan++ < 3)
      dispatchEvent(new Event('resize'));
  }, 1000);
}

// ---- lời nhắc thêm vào màn hình chính, ở cuối màn chọn chế độ
let loiMoi = null, khiMoi = null; // Chrome trên Android đưa cho hộp cài sẵn; iPhone thì phải tự làm trong nút Chia sẻ
addEventListener('beforeinstallprompt', e => {
  if (!CAM_UNG)
    return;
  e.preventDefault();
  loiMoi = e;
  khiMoi?.();
});

export function nhacCai(cho) {
  if (!CAM_UNG || LA_APP || doc(may, 'khoicai'))
    return;
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1;
  const e = document.createElement('div');
  e.id = 'cd-app';
  e.innerHTML = '<p><b>Chơi trọn màn hình như app</b><span></span></p><button type="button" id="cd-cai" hidden>Thêm game</button><button type="button" id="cd-khoi">Đã hiểu</button>';
  const [chu, cai, khoi] = ['span', '#cd-cai', '#cd-khoi'].map(q => e.querySelector(q));
  chu.textContent = iOS
    ? 'Trong Safari bấm nút Chia sẻ (không thấy thì bấm ⋯ trước), chọn Xem thêm (View More), rồi Thêm vào Màn hình chính (Add to Home Screen). Sau đó mở game từ biểu tượng Lạc Hồng.'
    : 'Mở menu ⋮ của trình duyệt, chọn "Thêm vào màn hình chính", rồi mở game từ biểu tượng Lạc Hồng.';
  khoi.onclick = () => {
    ghi(may, 'khoicai', 1);
    e.remove();
  };
  khiMoi = () => {
    chu.textContent = 'Thêm Lạc Hồng vào màn hình chính, lần sau mở từ biểu tượng là không còn thanh địa chỉ.';
    cai.hidden = false;
    khoi.textContent = 'Để sau';
  };
  cai.onclick = async () => {
    const m = loiMoi;
    loiMoi = null;
    cai.hidden = true; // mỗi lời mời của trình duyệt chỉ dùng được một lần
    m?.prompt();
    if ((await m?.userChoice)?.outcome == 'accepted')
      khoi.onclick();
  };
  if (loiMoi)
    khiMoi();
  cho.append(e);
}
