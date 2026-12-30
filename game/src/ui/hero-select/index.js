// Màn chọn tướng: nối sân khấu 3D (stage.js) với bảng chọn trong #nv (network/lobby.html).
// Thẻ tướng (#anh) và danh sách chiêu (#mtc) là của skill-buttons.js, ở đây chỉ thêm phần riêng của màn này.
import {ANH_HUNG} from '../../data/heroes.js';
import {sanKhau} from './stage.js';
import kieuDang from './style.css' with {type: 'text'};

export function chonTuong(game) {
  const {$, me} = game, san = sanKhau(game), khung = $('nv-san'), nv = $('nv');
  const the = document.createElement('style');
  the.textContent = kieuDang;
  document.head.append(the);
  let id = '';

  const veTen = () => {
    const a = me.anh;
    id = a.id;
    nv.style.setProperty('--m', a.mau);
    nv.style.setProperty('--s', a.sang);
    $('nv-hieu').textContent = a.hieu;
    $('nv-ai').textContent = a.ten;
    $('nv-tich').textContent = a.tich;
    // cho dải tên và danh sách chiêu chạy lại nhịp hiện ra
    nv.classList.remove('hien');
    void nv.offsetWidth;
    nv.classList.add('hien');
    danhDau(0);
  };

  // ---- chiêu: bấm để nhân vật ra thử
  const danhDau = i => [...$('mtc').children].forEach((e, k) => {
    e.classList.toggle('mo', k == i);
    e.tabIndex = 0;
    e.setAttribute('role', 'button');
  });
  const thu = e => {
    const o = san.dangMo && e.target.closest?.('#mtc>div');
    if (!o)
      return;
    const i = [...$('mtc').children].indexOf(o);
    danhDau(i);
    san.xemChieu(i);
    return true;
  };
  $('mtc').addEventListener('click', thu);
  $('mtc').addEventListener('keydown', e => {
    if ((e.code == 'Enter' || e.code == 'Space') && thu(e))
      e.preventDefault();
  });

  // ---- kéo để xoay nhân vật
  let ngon = null, x0 = 0;
  khung.addEventListener('pointerdown', e => {
    ngon = e.pointerId;
    x0 = e.clientX;
    khung.setPointerCapture(ngon);
    san.keo(true);
  });
  khung.addEventListener('pointermove', e => {
    if (e.pointerId !== ngon)
      return;
    san.xoay((e.clientX - x0) * .011);
    x0 = e.clientX;
    khung.classList.add('da');
  });
  for (const t of ['pointerup', 'pointercancel'])
    khung.addEventListener(t, e => {
      if (e.pointerId === ngon) {
        ngon = null;
        san.keo(false);
      }
    });

  // ---- phím mũi tên đổi tướng
  addEventListener('keydown', e => {
    const d = {ArrowLeft: -1, ArrowRight: 1}[e.code];
    if (!d || !san.dangMo || e.target.tagName == 'INPUT')
      return;
    e.preventDefault();
    const n = ANH_HUNG.length, nut = a => $('anh').querySelector(`[data-nv="${a.id}"]`);
    let i = ANH_HUNG.indexOf(me.anh);
    do i = (i + d + n) % n; while (nut(ANH_HUNG[i]).disabled); // bỏ qua tướng người khác đã chọn
    const a = ANH_HUNG[i];
    game.chonAnhHung(a.id);
    nut(a).focus();
  });

  return {
    mo() {
      san.mo();
      veTen();
    },
    tat() {
      san.tat();
      for (const e of $('mtc').children) {
        e.removeAttribute('tabindex');
        e.removeAttribute('role');
      }
    },
    ve(dt) {
      if (id != me.anh.id || !$('mtc').querySelector('.mo')) // danh sách chiêu được viết lại mỗi lần chọn
        veTen();
      san.ve(dt, khung.getBoundingClientRect());
    }
  };
}
