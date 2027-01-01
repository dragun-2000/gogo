// Bảng Âm thanh khi tham quan: bật tắt tiếng chim gió (race/core/soundscape.js phát, ở đây chỉ đặt game.imNen) và tắt mọi tiếng.
// Game không có nhạc nền, người dùng đã cho bỏ ngày 01/01/2027. Nhạc biểu diễn của đêm hội Tết ở concert/music.js.

const KIEU = `
#at{position:fixed;z-index:8;right:calc(12px + var(--ar));top:calc(150px + var(--at));width:min(300px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;padding:12px 14px 14px;border:1px solid var(--vien);border-radius:8px;background:rgba(27,17,12,.96);font-size:15px}
#at[hidden]{display:none}
#at h3{margin:0 0 6px;font-size:15px;color:var(--vang)}
#at div{display:flex;gap:6px;margin-bottom:12px}
#at button{flex:1;min-height:44px;padding:4px 6px;font-size:14px;font-weight:600}
@media(max-height:480px){#at{top:calc(12px + var(--at));right:calc(180px + var(--ar))}}
`;

export function bangAm(game) {
  const {$, nho} = game;
  let coNen = nho.get('nen') != 0;
  game.imNen = !coNen;

  const s = document.createElement('style'), o = document.createElement('div');
  s.textContent = KIEU;
  o.id = 'at';
  o.hidden = true;
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', 'Âm thanh');
  o.innerHTML = `<h3>Tiếng chim, gió</h3><div><button data-nen="1">Bật</button><button data-nen="0">Tắt</button></div>
<div style="margin:0"><button id="at-het"></button><button id="at-dong">Đóng</button></div>`;
  document.head.append(s);
  document.body.append(o);

  const ve = () => {
    o.querySelectorAll('[data-nen]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.nen == 1) == coNen));
    $('at-het').textContent = game.cam_ ? 'Bật mọi tiếng' : 'Tắt mọi tiếng';
  };

  // trình duyệt chỉ cho mở loa lúc người chơi vừa chạm
  const mo = () => { if (game.xa?.dung && !game.cam_) game.mo?.(); };
  addEventListener('pointerup', mo);
  addEventListener('keydown', mo);

  o.querySelectorAll('[data-nen]').forEach(b => b.onclick = () => { coNen = b.dataset.nen == 1; game.imNen = !coNen; nho.set('nen', coNen ? 1 : 0); ve(); });
  $('at-dong').onclick = () => { o.hidden = true; };
  let qua = false;
  $('at-het').onclick = () => { qua = true; $('xa-am').click(); qua = false; ve(); };
  // nút loa trong xã mở bảng này; tắt mọi tiếng vẫn là việc cũ của nút đó
  $('xa-am').addEventListener('click', e => {
    if (qua)
      return;
    e.stopImmediatePropagation();
    $('xa-am').blur();
    o.hidden = !o.hidden;
    ve();
  }, true);
  addEventListener('pointerdown', e => { if (!o.hidden && !o.contains(e.target) && !$('xa-am').contains(e.target)) o.hidden = true; });
  $('xa-am').setAttribute('aria-haspopup', 'dialog');
  const chuAm = $('xa-am').querySelector('span:last-child');
  if (chuAm) chuAm.textContent = 'Âm thanh';
  return window.BANG_AM = {get nen() { return coNen; }, get to() { return window.TIENG?.vong.lang?.g.gain.value ?? 0; }}; // cho công cụ kiểm tra đọc
}
