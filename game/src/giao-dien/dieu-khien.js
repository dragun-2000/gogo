// Bàn phím, nút cảm ứng, tạm dừng, toàn màn hình
export function dieuKhien(game) {
  const {$, phim, nhay, me, tung, dat, nutC} = game;

  // ---- điều khiển
  const mo = () => {
    if (!game.ac)
      try { game.ac = new(window.AudioContext || window.webkitAudioContext)(); } catch {}
    game.ac?.resume?.();
  };
  const tam = v => {
    if (game.khach || game.pha != 'chay' && game.pha != 'dem')
      return; // chơi chung thì không ai dừng được trận
    game.dung = v;
    $('dg').hidden = !v;
    if (v)
      $('chtiep').focus();
  };
  const veMenu = () => {
    game.pha = 'menu';
    game.dung = false;
    game.cy0 = null;
    $('dg').hidden = $('kq').hidden = true;
    document.body.dataset.p = 'menu';
    game.veDs();
    game.BAY = [];
    game.GOI = [];
  };
  const MP = {ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowDown: 'b', KeyS: 'b'};

  addEventListener(
    'keydown',
    e => {
      if (game.pha == 'menu') {
        e.stopImmediatePropagation();
        return;
      }
      e.stopImmediatePropagation();
      if (MP[e.code] || e.code == 'Space')
        ta(0);
      if (MP[e.code]) {
        phim[MP[e.code]] = 1;
        e.preventDefault();
      } else if (e.repeat)
        return;
      else if (e.code == 'Escape' || e.code == 'KeyP')
        tam(!game.dung);
      else if (game.dung || game.pha == 'xong')
        return;
      else if (e.code == 'Space' || e.code == 'ArrowUp' || e.code == 'KeyW') {
        e.preventDefault();
        nhay(me);
      } else if (/^(Digit|Numpad)[123]$/.test(e.code))
        tung(me, +e.code.slice(-1) - 1);
      else if (e.code == 'KeyE') { dat(me, 0); }
      else if (e.code == 'KeyQ') { dat(me, 1); }
    },
    true
  );

  addEventListener(
    'keyup',
    e => {
      if (MP[e.code])
        phim[MP[e.code]] = 0;
      if (e.code == 'Space' && game.pha != 'menu' && game.pha != 'xong' && !game.dung)
        e.preventDefault();
    },
    true
  );
  addEventListener('blur', () => {
    for (const k in phim)
      phim[k] = 0;
    for (const k in nl)
      delete nl[k];
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden)
    tam(true); } );
  const ta = v => document.body.classList.toggle('ta', !!v);
  const nl = {};
  const PH = [...document.querySelectorAll('[data-p2]')];
  const hopN = () => {
    for (const k of['l', 'r', 'b'])
      phim[k] = Object.values(nl).includes(k) ? 1 : 0;
    for (const b of PH)
      if ('lrb'.includes(b.dataset.p2))
        b.classList.toggle('an', !!phim[b.dataset.p2]);
  };
  ta(matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(any-pointer:fine)').matches);
  addEventListener(
    'pointerdown',
    e => {
      if (e.pointerType == 'touch') {
        if (game.pha == 'menu' || game.pha == 'xong' || game.dung)
          setTimeout(() => ta(1), 450);
        else
          ta(1);
      }
    },
    true
  );
  const huongN = e => {
    const a = $('trai').querySelector('[data-p2=l]').getBoundingClientRect(),
      c = $('trai').querySelector('[data-p2=r]').getBoundingClientRect(),
      y0 = a.top - 6;
    return e.clientY < y0 && e.clientX < c.right + 10 ? 'b' : e.clientX < (a.right + c.left) / 2 ? 'l' : 'r';
  };
  $('trai').addEventListener('pointerdown', e => {
    e.preventDefault();
    mo();
    if (game.dung)
      return;
    try { $('trai').setPointerCapture(e.pointerId); } catch {}
    nl[e.pointerId] = huongN(e);
    hopN();
  });
  $('trai').addEventListener('pointermove', e => {
    if (!(e.pointerId in nl))
      return;
    const k = huongN(e);
    if (k != nl[e.pointerId]) {
      nl[e.pointerId] = k;
      hopN();
    }
  });
  for (const n of['pointerup', 'pointercancel', 'lostpointercapture'])
    $('trai').addEventListener(n, e => {
      delete nl[e.pointerId];
      hopN();
    });
  for (const b of PH) {
    const k = b.dataset.p2;
    b.addEventListener('contextmenu', e => e.preventDefault());
    if ('lrb'.includes(k))
      continue;
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      mo();
      if (game.dung)
        return;
      if (k == 'nhay')
        nhay(me);
      else
        dat(me, k == 'nem');
    });
  }
  nutC.forEach((b, i) => b.addEventListener('pointerdown', e => {
    e.preventDefault();
    mo();
    tung(me, i);
  }));
  document.addEventListener(
    'touchmove',
    e => {
      if (game.pha != 'menu' && game.pha != 'xong' && !game.dung && e.cancelable)
        e.preventDefault();
    },
    {passive: false}
  );
  document.addEventListener('dblclick', e => e.preventDefault());

  {
    const d = document.documentElement,
      vao = d.requestFullscreen || d.webkitRequestFullscreen,
      ra2 = document.exitFullscreen || document.webkitExitFullscreen,
      dangF = () => document.fullscreenElement || document.webkitFullscreenElement,
      L = document.querySelectorAll('.tmh');
    if (vao && (document.fullscreenEnabled || document.webkitFullscreenEnabled))
      L.forEach(b => {
        b.hidden = false;
        b.onclick = () => {
          try {
            const q = dangF() ? ra2.call(document) : vao.call(d);
            q?.catch?.(() => {});
          } catch {}
        };
      });
    for (const n of['fullscreenchange', 'webkitfullscreenchange'])
      document.addEventListener(n, () => L.forEach(b => b.textContent = dangF() ? 'Thu nhỏ lại' : 'Toàn màn hình'));
  }

  Object.assign(game, {mo, tam, veMenu});
}
