// Phím, chuột, ngón tay và cần điều khiển khi ở trong xã

const CAO_MIN = 25, CAO_MAX = 240, CAO_XA = 3200; // CAO_XA: khi có cả vùng 5 km

export function dieuKhien(game, {o, raChieu, cao, VV, quay, gocGan, dau, cuoi}) {
  const {$, R, cl, rN, D} = game;
  // ---- điều khiển
  const phim = {}, can = {x: 0, y: 0}, tay = new Map();
  const dk = {nhay: false, keo: -9}; // vừa bấm nhảy; lần gần nhất người chơi tự xoay máy quay
  const batPhim = () => o.dung && !o.khoa && !o.xemBanDo && (o.kieu == 'di' || o.kieu == 'cao') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  const PH = {KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd', ShiftLeft: 'nhanh', ShiftRight: 'nhanh', KeyQ: 'q', KeyE: 'e'};
  addEventListener('keydown', e => {
    if (game.tet?.phim?.(e))
      return; // đêm hội Tết nhận phím này; phải hỏi ở đây vì ui/controls.js chặn mọi phím sau đó
    if (!batPhim() || e.ctrlKey || e.metaKey || e.altKey)
      return;
    if (PH[e.code]) {
      phim[PH[e.code]] = 1;
      e.preventDefault();
    } else if (/^(Digit|Numpad)[123]$/.test(e.code) && o.kieu == 'di') {
      if (!e.repeat)
        raChieu(e.code.at(-1) - 1);
      e.preventDefault();
    } else if (e.code == 'Space') {
      if (!e.repeat)
        dk.nhay = true;
      e.preventDefault();
    }
  }, true);
  addEventListener('keyup', e => {
    if (PH[e.code])
      phim[PH[e.code]] = 0;
    if (e.code == 'Space' && batPhim())
      e.preventDefault(); // nút đang được chọn không bị bấm theo
  }, true);
  const thaHet = () => {
    for (const k in phim)
      phim[k] = 0;
    can.x = can.y = 0;
    tay.clear();
    $('xa-num').style.transform = '';
    ngonCan = null;
  };
  addEventListener('blur', () => thaHet());

  // kéo trên cảnh: xoay máy quay khi đi lại, kéo bản đồ khi nhìn từ trên cao; hai ngón để phóng to
  const C = R.domElement;
  C.addEventListener('pointerdown', e => {
    if (!o.dung || o.khoa || o.kieu != 'di' && o.kieu != 'cao')
      return;
    document.activeElement?.blur?.();
    try { C.setPointerCapture(e.pointerId); } catch {}
    tay.set(e.pointerId, {x: e.clientX, y: e.clientY, nut: e.button});
  });
  const phong = k => {
    if (o.kieu == 'cao')
      cao.cao = cl(cao.cao * k, CAO_MIN, VV ? CAO_XA : CAO_MAX);
    else
      quay.xa = cl(quay.xa * k, 2.4, 9);
    cao.yen = 0;
  };
  C.addEventListener('pointermove', e => {
    const t = tay.get(e.pointerId);
    if (!t || !o.dung)
      return;
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    if (tay.size > 1) {
      const [p, q] = [...tay.values()], cu = Math.hypot(p.x - q.x, p.y - q.y), gocCu = Math.atan2(q.y - p.y, q.x - p.x);
      t.x = e.clientX;
      t.y = e.clientY;
      phong(cu / Math.max(20, Math.hypot(p.x - q.x, p.y - q.y)));
      if (o.kieu == 'cao')
        cao.yaw += gocGan(Math.atan2(q.y - p.y, q.x - p.x) - gocCu);
      return;
    }
    t.x = e.clientX;
    t.y = e.clientY;
    cao.yen = 0;
    if (o.kieu == 'di') {
      quay.yaw -= dx * .0055;
      quay.pitch = cl(quay.pitch + dy * .004, -.12, 1.15);
      dk.keo = game.tg;
    } else if (t.nut == 2 || e.shiftKey) {
      cao.yaw -= dx * .005;
      cao.pitch = cl(cao.pitch + dy * .004, .35, 1.45);
    } else {
      const k = cao.cao * 1.5 / innerHeight, s = Math.sin(cao.yaw), c = Math.cos(cao.yaw), l = dx * k, t2 = dy * k / Math.sin(cao.pitch);
      dichCao(l * c + t2 * s, -l * s + t2 * c);
    }
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
    C.addEventListener(n, e => tay.delete(e.pointerId));
  C.addEventListener('contextmenu', e => e.preventDefault());
  // không thì trình duyệt coi cú kéo là vuốt trang và nuốt mất lần chạm nút ngay sau đó
  C.addEventListener('touchstart', e => { if (o.dung && e.cancelable) e.preventDefault(); }, {passive: false});
  C.addEventListener('wheel', e => {
    if (!o.dung)
      return;
    e.preventDefault();
    phong(Math.exp(cl(e.deltaY, -120, 120) * .0016));
  }, {passive: false});

  // giữ điểm nhìn trong khu vực đã dựng
  const dichCao = (dx, dz) => {
    const x = cao.x + dx, z = cao.z + dz;
    if (VV) {
      cao.x = cl(x, VV.X0 + 250, VV.X1 - 250);
      cao.z = cl(z, -VV.Y1 + 250, -VV.Y0 - 250);
      return;
    }
    const r = rN(x, -z, 260);
    if (!r || r.d > 130)
      return;
    const m = (r.f - D.S) * 4;
    if (m > dau && m < cuoi) {
      cao.x = x;
      cao.z = z;
    }
  };

  // cần điều khiển trên điện thoại
  let ngonCan = null;
  const de = $('xa-can');
  const keo = e => {
    const r = de.getBoundingClientRect(), k = r.width / 2;
    let x = (e.clientX - r.left - k) / k, y = (e.clientY - r.top - k) / k;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    can.x = l > .14 ? x : 0;
    can.y = l > .14 ? y : 0;
    $('xa-num').style.transform = `translate(${x * k * .62}px,${y * k * .62}px)`;
  };
  de.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (ngonCan != null)
      return;
    ngonCan = e.pointerId;
    try { de.setPointerCapture(e.pointerId); } catch {}
    keo(e);
  });
  de.addEventListener('pointermove', e => { if (e.pointerId === ngonCan) keo(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
    de.addEventListener(n, e => {
      if (e.pointerId !== ngonCan)
        return;
      ngonCan = null;
      can.x = can.y = 0;
      $('xa-num').style.transform = '';
    });
  $('xa-nhay').addEventListener('pointerdown', e => {
    e.preventDefault();
    dk.nhay = true;
  });
  return {phim, can, dk, dichCao, thaHet};
}
