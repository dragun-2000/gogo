// Bản đồ lớn của cả xã: kéo, phóng to, chạm một nơi rồi bấm "Tới đây".
// tới(x, y) trả về false nếu chỗ đó không có đường; oDau() → {x, y, huong} hoặc null khi đang ngắm từ trên cao
export function banDoLon({$, anh, noi, oDau, toi, khiMo}) {
  const hop = $('bdl'), e = $('bdl-hinh'), c = e.getContext('2d'), nen = anh.banDo;
  const m = {x: 0, y: 0, k: 1}; // giữa màn hình ở điểm nào của tấm nền, mỗi điểm nền thành mấy điểm màn hình
  let chon = null, W = 0, H = 0, tl = 1;
  const kMin = () => Math.max(W, H) / nen.width * .8;
  const kep = () => {
    m.k = Math.max(kMin(), Math.min(6, m.k));
    m.x = Math.max(0, Math.min(nen.width, m.x));
    m.y = Math.max(0, Math.min(nen.height, m.y));
  };
  const S = (x, y) => [(anh.X(x) - m.x) * m.k + W / 2, (anh.Y(y) - m.y) * m.k + H / 2];

  const ve = () => {
    const r = e.getBoundingClientRect();
    if (!r.width)
      return;
    tl = Math.min(2, devicePixelRatio);
    W = r.width;
    H = r.height;
    if (e.width != Math.round(W * tl) || e.height != Math.round(H * tl)) {
      e.width = Math.round(W * tl);
      e.height = Math.round(H * tl);
    }
    kep();
    c.setTransform(tl, 0, 0, tl, 0, 0);
    c.fillStyle = '#dfe0d6';
    c.fillRect(0, 0, W, H);
    c.imageSmoothingQuality = 'high';
    c.drawImage(nen, W / 2 - m.x * m.k, H / 2 - m.y * m.k, nen.width * m.k, nen.height * m.k);
    c.textBaseline = 'middle';
    const o = []; // tên đã ghi, tránh đè nhau
    const ghi = (q, dam) => {
      const [x, y] = S(q.x, q.y);
      if (x < -40 || y < -20 || x > W + 40 || y > H + 20)
        return;
      c.font = `${dam ? 700 : 600} ${dam ? 15 : 14}px "Segoe UI",Arial,sans-serif`;
      const w = c.measureText(q.n).width;
      let a, h, b, vuong = true;
      const ben = x + 9 + w > W - 6 ? [false] : x - 9 - w < 6 ? [true] : [true, false];
      for (const [phai, lech] of [0, 15, -15].flatMap(l => ben.map(p => [p, l]))) { // bên phải chấm vướng tên khác thì thử bên trái, rồi hạ xuống, đẩy lên
        b = y + lech;
        a = phai ? x + 9 : x - 9 - w;
        h = [a - 3, b - 9, a + w + 3, b + 9];
        vuong = o.some(p => p[0] < h[2] && p[2] > h[0] && p[1] < h[3] && p[3] > h[1]);
        if (!vuong)
          break;
      }
      c.beginPath();
      c.arc(x, y, dam ? 6 : 4.5, 0, 7);
      c.fillStyle = dam ? '#b3312b' : '#1f5f43';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = '#fff';
      c.stroke();
      if (vuong && !dam)
        return;
      o.push(h);
      c.lineWidth = 4;
      c.strokeStyle = 'rgba(255,255,255,.92)';
      c.lineJoin = 'round';
      c.strokeText(q.n, a, b);
      c.fillStyle = '#1d2a30';
      c.fillText(q.n, a, b);
    };
    if (chon)
      ghi(chon, true);
    for (const q of noi)
      if (q != chon && (q.chinh || m.k > .55))
        ghi(q);
    const t = oDau();
    if (t) {
      const [x, y] = S(t.x, t.y);
      c.save();
      c.translate(x, y);
      c.rotate(Math.PI - t.huong);
      c.beginPath();
      c.moveTo(0, -12);
      c.lineTo(8, 9);
      c.lineTo(0, 5);
      c.lineTo(-8, 9);
      c.closePath();
      c.fillStyle = '#1f6fd0';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = '#fff';
      c.stroke();
      c.restore();
    }
  };
  let hen = 0;
  const veSau = () => { hen ||= requestAnimationFrame(() => { hen = 0; ve(); }); };

  const datChon = q => {
    chon = q;
    $('bdl-chon').textContent = q ? q.n : 'Chạm vào một nơi trên bản đồ';
    $('bdl-toi').disabled = !q;
    veSau();
  };
  const dong = () => { hop.hidden = true; khiMo(false); };
  const di = () => {
    if (!chon)
      return;
    if (toi(chon.x, chon.y))
      dong();
    else
      $('bdl-chon').textContent = 'Chỗ này không có đường, chọn chỗ khác';
  };
  $('bdl-toi').onclick = di;
  $('bdl-dong').onclick = dong;
  addEventListener('keydown', k => {
    if (k.key == 'Escape' && !hop.hidden)
      dong();
  });
  addEventListener('resize', () => { if (!hop.hidden) veSau(); });

  for (const q of noi.filter(q => q.chinh)) {
    const b = document.createElement('button');
    b.textContent = q.n;
    b.onclick = () => {
      m.x = anh.X(q.x);
      m.y = anh.Y(q.y);
      m.k = Math.max(m.k, 1.2);
      datChon(q);
    };
    $('bdl-noi').append(b);
  }

  // kéo, chụm hai ngón, lăn chuột
  const tay = new Map();
  let xaNhat = 0;
  const phong = (k, x, y) => {
    const cu = m.k;
    m.k *= k;
    m.k = Math.max(kMin(), Math.min(6, m.k));
    m.x += (x - W / 2) * (1 / cu - 1 / m.k);
    m.y += (y - H / 2) * (1 / cu - 1 / m.k);
    veSau();
  };
  $('bdl-to').onclick = () => phong(1.6, W / 2, H / 2);
  $('bdl-nho').onclick = () => phong(1 / 1.6, W / 2, H / 2);
  e.addEventListener('pointerdown', v => {
    try { e.setPointerCapture(v.pointerId); } catch {}
    if (!tay.size)
      xaNhat = 0;
    tay.set(v.pointerId, {x: v.clientX, y: v.clientY});
  });
  e.addEventListener('pointermove', v => {
    const t = tay.get(v.pointerId);
    if (!t)
      return;
    const r = e.getBoundingClientRect(), dx = v.clientX - t.x, dy = v.clientY - t.y, L = [...tay.values()], cu = L.length > 1 && Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y);
    t.x = v.clientX;
    t.y = v.clientY;
    xaNhat += Math.hypot(dx, dy);
    if (cu) {
      phong(Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) / Math.max(20, cu), (L[0].x + L[1].x) / 2 - r.left, (L[0].y + L[1].y) / 2 - r.top);
      return;
    }
    m.x -= dx / m.k;
    m.y -= dy / m.k;
    veSau();
  });
  e.addEventListener('pointerup', v => {
    if (!tay.delete(v.pointerId) || xaNhat > 9 || tay.size)
      return;
    const r = e.getBoundingClientRect(), px = v.clientX - r.left, py = v.clientY - r.top;
    let gan = null, d = 26;
    for (const q of noi) {
      const [x, y] = S(q.x, q.y), l = Math.hypot(x - px, y - py);
      if (l < d && (q.chinh || m.k > .55)) {
        d = l;
        gan = q;
      }
    }
    datChon(gan || {n: 'Chỗ vừa chọn', x: anh.x(m.x + (px - W / 2) / m.k), y: anh.y(m.y + (py - H / 2) / m.k)});
  });
  e.addEventListener('pointercancel', v => tay.delete(v.pointerId));
  e.addEventListener('wheel', v => {
    v.preventDefault();
    const r = e.getBoundingClientRect();
    phong(Math.exp(-Math.max(-120, Math.min(120, v.deltaY)) * .002), v.clientX - r.left, v.clientY - r.top);
  }, {passive: false});

  return {
    dong,
    mo(x, y) {
      hop.hidden = false;
      khiMo(true);
      const r = e.getBoundingClientRect();
      W = r.width;
      H = r.height;
      m.x = anh.X(x);
      m.y = anh.Y(y);
      m.k = Math.max(kMin(), .8);
      datChon(null);
      ve();
      $('bdl-dong').focus({preventScroll: true});
    }
  };
}
