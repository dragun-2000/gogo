// Bàn phím, nút cảm ứng, tạm dừng, toàn màn hình
export function dieuKhien(game) {
  const {$, phim, nhay, me, tung, nutC, mo} = game;

  // ---- điều khiển
  // iPhone chỉ cho phát tiếng sau khi nhấc tay, và tắt tiếng mỗi lần rời trang
  for (const n of ['touchend', 'click', 'keydown'])
    addEventListener(n, () => { if (game.ac?.state != 'running') mo(); }, true);
  const tam = v => {
    if (game.khach || game.pha != 'chay' && game.pha != 'dem')
      return; // chơi chung thì không ai dừng được trận
    game.dung = v;
    $('dg').hidden = !v;
    if (v)
      $('chtiep').focus();
  };
  const veMenu = () => {
    thaCan();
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
        phim.muc = 1;
        e.preventDefault();
      } else if (e.repeat)
        return;
      else if (e.code == 'Escape' || e.code == 'KeyP')
        tam(!game.dung);
      else if (game.dung || game.pha == 'xong')
        return;
      else if (e.code == 'Space' || e.code == 'ArrowUp' || e.code == 'KeyW') {
        e.preventDefault();
        bamNhay();
      } else if (/^(Digit|Numpad)[123]$/.test(e.code))
        tung(me, +e.code.slice(-1) - 1);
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
    thaCan();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden)
    tam(true); } );
  const ta = v => document.body.classList.toggle('ta', !!v);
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

  // ---- cần điều khiển: chạm đâu ở nửa trái thì cần hiện ở đó. Đẩy ngang để lách, càng xa càng nhanh; kéo xuống để chạy chậm.
  const can = $('can'), de = $('cande'), num = $('cannum');
  const CHET = .16, HET_CO = .72; // phần bán kính chưa ăn, và chỗ đã lách hết cỡ
  let ngon = null, gx = 0, gy = 0, x0 = 0, y0 = 0;
  const thaCan = () => {
    if (ngon == null)
      return;
    ngon = null;
    phim.l = phim.r = phim.b = 0;
    phim.muc = 1;
    de.className = de.style.transform = num.style.transform = '';
  };
  const keoCan = e => {
    const r = de.offsetWidth / 2;
    let dx = e.clientX - gx, dy = e.clientY - gy;
    const L = Math.hypot(dx, dy);
    if (L > r) {
      // ngón tay ra ngoài thì đế chạy theo, để đổi hướng là ăn ngay
      gx += dx * (1 - r / L);
      gy += dy * (1 - r / L);
      dx *= r / L;
      dy *= r / L;
    }
    const x = Math.abs(dx) / r, cham = dy > r * .6 && dy > Math.abs(dx);
    phim.l = dx < 0 && x > CHET ? 1 : 0;
    phim.r = dx > 0 && x > CHET ? 1 : 0;
    phim.b = cham ? 1 : 0;
    phim.muc = Math.max(.2, Math.min(1, (x - CHET) / (HET_CO - CHET)));
    de.style.transform = `translate(${gx - x0}px,${gy - y0}px)`;
    num.style.transform = `translate(${dx}px,${dy}px)`;
    de.className = 'giu' + (phim.l ? ' l' : phim.r ? ' r' : '') + (cham ? ' b' : '');
  };
  can.addEventListener('pointerdown', e => {
    e.preventDefault();
    mo();
    if (game.dung || ngon != null)
      return;
    try { can.setPointerCapture(e.pointerId); } catch {}
    const o = de.getBoundingClientRect(), r = o.width / 2;
    x0 = o.left + r;
    y0 = o.top + r;
    ngon = e.pointerId;
    gx = Math.max(r, e.clientX);
    gy = Math.min(innerHeight - r, e.clientY);
    keoCan(e);
  });
  can.addEventListener('pointermove', e => { if (e.pointerId === ngon) keoCan(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
    can.addEventListener(n, e => { if (e.pointerId === ngon) thaCan(); });
  $('cam').addEventListener('contextmenu', e => e.preventDefault());
  // Bấm nhảy sớm một chút, lúc chân chưa chạm đất: nhớ lại và nhảy ngay khi chạm đất, không nuốt mất lần bấm
  let choNhay = 0;
  const bamNhay = () => {
    if (game.dung)
      return;
    nhay(me);
    choNhay = me.h > .01 ? performance.now() + 220 : 0;
  };
  (function xem() {
    if (choNhay && me.h <= 0) {
      if (performance.now() < choNhay && !game.dung)
        nhay(me);
      choNhay = 0;
    }
    requestAnimationFrame(xem);
  })();
  for (const k of ['nhay', 'phai'])
    $(k).addEventListener('pointerdown', e => {
      e.preventDefault();
      mo();
      bamNhay();
    });

  // ---- điện thoại chơi ngang
  const lop = document.body.classList;
  $('xoayb').onclick = () => { lop.add('doc'); game.nho.set('doc', 1); }; // máy không xoay được thì vẫn cho chơi dọc, lần sau khỏi hỏi
  if (game.nho.get('doc') == 1)
    lop.add('doc');
  // Chỉ gọi được ngay lúc người chơi vừa chạm. iPhone không cho trang web tự xoay, khi đó hiện lời nhắc.
  const ngang = async () => {
    if (!lop.contains('ta'))
      return;
    const d = document.documentElement;
    try {
      if (!document.fullscreenElement)
        await d.requestFullscreen?.({navigationUI: 'hide'});
      await screen.orientation?.lock?.('landscape');
    } catch {}
  };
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
      document.addEventListener(n, () => L.forEach(b => { if (!b.firstElementChild) b.textContent = dangF() ? 'Thu nhỏ lại' : 'Toàn màn hình'; }));
  }

  Object.assign(game, {tam, veMenu, ngang});
}
