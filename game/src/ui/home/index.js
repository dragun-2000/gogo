// Màn chính của bản một tệp: sân khấu 3D của anh hùng ở giữa, chọn tướng bên trái, chọn đường bên phải, hai nút chơi ở dưới.
// Khung nằm trong ui/page.html (#menu); thẻ tướng và chiêu do race/skills/skill-buttons.js làm, thẻ đường do ui/menu.js làm.
// Bản web không dùng màn này (network/lobby.js lấy vài mảnh của nó sang phòng đua).
import {ANH_HUNG} from '../../data/heroes.js';
import {sanKhau} from '../hero-select/stage.js';
import anhBan from '../maps/shooter.webp';
import anhCon from '../maps/nem-con.webp';
import anhXo from '../maps/tic-tac-toe.webp';
import {CO_HOI} from '../../concert/on.js';
import anhTet from '../maps/tet.webp';

// Nơi có phòng chơi chung: máy chủ đang mở trên chính máy này (play-online.bat), không có thì trang web của game
const MAY_NAY = 'http://localhost:8090', TRANG_WEB = 'https://play-fun.onrender.com';
const hoi = (goc, ms) => fetch(goc + '/status', {signal: AbortSignal.timeout(ms), cache: 'no-store'}).then(r => r.json());
// bản máy chủ cũ không cho trang khác đọc số người: chỉ cần biết là có mở
const song = (goc, ms) => fetch(goc + '/status', {mode: 'no-cors', signal: AbortSignal.timeout(ms), cache: 'no-store'}).then(() => ({}));

export function manChinh(game) {
  const {$, me, mo} = game, nen = $('menu');
  if (game.khach)
    return;
  const san = sanKhau(game), khung = $('mn-san');
  game.sanMenu = san;

  // ---- các chế độ khác: mỗi chế độ là một lần tải trang
  const di = h => { window.ROI = 1; location.hash = h; location.reload(); };
  for (const [id, anh, h] of [['vao-con', anhCon, 'c=1&ban=1&con=1'], ['vao-ban', anhBan, 'c=1&ban=1'], ['vao-xo', anhXo, 'xo=1'], ['vao-tet', anhTet, 'c=1&tet=1']]) {
    $(id).style.setProperty('--a', `url("${anh}")`);
    $(id).onclick = () => di(h);
  }

  $('vao-tet').hidden = !CO_HOI;

  // ---- tên tướng đang đứng trên sân khấu
  let id = '';
  const veTen = () => {
    const a = me.anh;
    id = a.id;
    nen.style.setProperty('--m', a.mau);
    nen.style.setProperty('--s', a.sang);
    $('mn-hieu').textContent = a.hieu;
    $('mn-ten').textContent = a.ten;
    nen.classList.remove('hien');
    void nen.offsetWidth;
    nen.classList.add('hien');
    [...$('mtc').children].forEach(e => { e.tabIndex = 0; e.setAttribute('role', 'button'); });
  };

  // ---- bấm chiêu thì nhân vật ra thử
  const thu = e => {
    const o = e.target.closest('#mtc>div');
    if (!o || !san.dangMo)
      return;
    const L = [...$('mtc').children];
    L.forEach(x => x.classList.toggle('mo', x == o));
    san.xemChieu(L.indexOf(o));
    return true;
  };
  $('mtc').addEventListener('click', thu);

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
  });
  for (const t of ['pointerup', 'pointercancel'])
    khung.addEventListener(t, e => {
      if (e.pointerId === ngon) {
        ngon = null;
        san.keo(false);
      }
    });

  // ---- bảng cài đặt và bảng chơi chung: một lúc chỉ mở một bảng
  const bang = ['mn-cai', 'mn-chung'];
  const moBang = k => {
    for (const b of bang)
      $(b).hidden = b != k;
    if (k)
      $(k).querySelector('button').focus({preventScroll: true});
  };
  $('mn-banh').onclick = () => moBang('mn-cai');
  nen.querySelectorAll('.mn-dong').forEach(b => b.onclick = () => moBang(''));
  for (const b of bang)
    $(b).addEventListener('pointerdown', e => { if (e.target == $(b)) moBang(''); });

  let goc = TRANG_WEB, lan = 0;
  const tim = async () => {
    const l = ++lan, bao = (t, k) => { if (l == lan) { $('mn-noi').textContent = t; $('mn-noi').className = k; } };
    const nut = nen.querySelectorAll('[data-mang]');
    nut.forEach(b => { b.disabled = true; b.querySelector('em').textContent = ''; });
    bao('Đang tìm phòng chơi chung', 'cho');
    let x = null;
    for (const [g, ms] of [[MAY_NAY, 1500], [TRANG_WEB, 70000]]) { // máy chủ miễn phí ngủ khi vắng, gọi dậy mất tới một phút
      const hen = setTimeout(() => bao('Máy chủ đang thức dậy, chờ chừng một phút', 'cho'), 4000);
      x = await hoi(g, ms).catch(() => song(g, ms)).catch(() => null);
      clearTimeout(hen);
      if (l != lan)
        return;
      if (x) {
        goc = g;
        break;
      }
    }
    if (!x)
      return bao('Chưa nối được. Kiểm tra mạng rồi bấm lại.', 'hong');
    nut.forEach(b => { b.disabled = false; });
    bao(goc == MAY_NAY ? 'Máy chủ trên máy này đang mở' : 'Đã nối với máy chủ', 'ok');
    const so = {dua: x.trongPhong, ban: x.ban?.phong?.reduce((s, p) => s + p.so, 0), xa: x.trongXa};
    nut.forEach(b => { const n = so[b.dataset.loai]; if (n) b.querySelector('em').textContent = n + ' người đang chơi'; });
  };
  $('mn-mang').onclick = () => {
    mo();
    moBang('mn-chung');
    tim();
  };
  $('mn-noi').onclick = () => { if ($('mn-noi').className == 'hong') tim(); };
  nen.querySelectorAll('[data-mang]').forEach(b => {
    const a = {dua: game.ANH_MAN?.[1] || window.ANH_MAN[1], ban: anhBan, xa: window.ANH_MAN[4]}[b.dataset.loai];
    b.style.setProperty('--a', `url("${a}")`);
    b.onclick = () => { window.ROI = 1; location.href = goc + '/#' + b.dataset.mang; };
  });

  // ---- bàn phím: mũi tên đổi tướng, Enter là chạy. Đăng ký ở window trước nên ui/controls.js không chặn mất
  addEventListener('keydown', e => {
    if (!san.dangMo)
      return;
    const mo_ = bang.some(b => !$(b).hidden), nut = e.target.closest?.('button');
    if (e.code == 'Escape')
      moBang('');
    else if (mo_)
      return;
    else if ((e.code == 'Enter' || e.code == 'Space') && thu(e))
      e.preventDefault();
    else if (e.code == 'Enter' && !nut)
      $('bd').click();
    else if (e.code == 'ArrowLeft' || e.code == 'ArrowRight') {
      e.preventDefault();
      const n = ANH_HUNG.length, i = (ANH_HUNG.indexOf(me.anh) + (e.code == 'ArrowLeft' ? n - 1 : 1)) % n;
      game.chonAnhHung(ANH_HUNG[i].id);
      $('anh').querySelector(`[data-nv="${ANH_HUNG[i].id}"]`).focus();
    }
  }, true);

  // ---- mở, đóng theo trận
  const {veMenu, batdau, ve} = game;
  game.veMenu = () => {
    veMenu();
    san.mo();
    id = '';
  };
  game.batdau = i => {
    moBang('');
    san.tat();
    batdau(i);
  };
  game.ve = dt => {
    if (!san.dangMo)
      return ve(dt);
    if (id != me.anh.id)
      veTen();
    san.ve(dt, khung.getBoundingClientRect());
  };
}
