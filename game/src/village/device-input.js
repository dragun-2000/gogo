// Những việc nhỏ trận đua làm ở ui/hud.js, ui/menu.js, ui/controls.js mà xã cũng cần: bảng tên trên đầu, nút tiếng, nhận ra màn cảm ứng.
export function thietBi(game) {
  const {$, RC, nho, mo} = game;

  const nhan = RC.slice(1).map(r => {
    const e = document.createElement('div');
    e.className = 'ten';
    e.hidden = true;
    $('nhan').append(e);
    return e;
  });

  const am = () => {
    $('am').setAttribute('aria-label', game.cam_ ? 'Bật tiếng' : 'Tắt tiếng');
    $('am').classList.toggle('tat', game.cam_);
  };
  $('am').onclick = () => {
    game.cam_ = !game.cam_;
    nho.set('tat', game.cam_ ? 1 : 0);
    am();
    mo();
  };
  am();

  // iPhone chỉ cho phát tiếng sau khi nhấc tay, và tắt tiếng mỗi lần rời trang
  for (const n of ['touchend', 'click', 'keydown'])
    addEventListener(n, () => { if (game.ac?.state != 'running') mo(); }, true);

  const ta = v => document.body.classList.toggle('ta', !!v);
  ta(matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(any-pointer:fine)').matches);
  addEventListener('pointerdown', e => { if (e.pointerType == 'touch') setTimeout(ta, 450, 1); }, true);
  addEventListener('keydown', e => { if (/^(Key[WASD]|Arrow|Space)/.test(e.code) && !/INPUT|TEXTAREA/.test(e.target.tagName)) ta(0); }, true);
  document.addEventListener('dblclick', e => e.preventDefault());

  Object.assign(game, {nhan});
}
