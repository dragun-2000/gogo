// Bàn phím, chuột và cảm ứng của chế độ bắn súng. Ghi thẳng ý muốn vào người chơi `toi()`.
// lenh(k): chơi qua mạng thì việc này đi theo nhịp gửi lên máy chủ, trả về true; phongTo: phóng to bản đồ; xemTiep: chết rồi thì chuyển sang xem đồng đội khác
export function dieuKhien({$, canvas, van, cam, nho, choi, dung, mo, phongTo, xemTiep, lenh}) {
  const phim = new Set(), toi = () => van.toi;
  let nhay = +nho.get('bs.nhay') || 10, zoom = false, tiLe = 1, ham = 1, can = null, ngonBan = false, ngonPhanh = false;
  const song = () => choi() && toi()?.chet < 0;
  const xoay = (dx, dy, k) => {
    const r = toi();
    if (!choi() || !r)
      return;
    r.lucNhin = van.t; // vừa tự xoay nhìn thì máy quay sau xe khoan kéo về
    k *= nhay / 10 * tiLe * ham; // nhìn qua ống ngắm thì tay chậm lại đúng bằng độ phóng
    r.yaw -= dx * k;
    r.pitch = Math.max(-1.1, Math.min(1.1, r.pitch - dy * k));
  };
  const lam = {
    khoi: r => van.nemBom(r, true), tiem: r => van.tiem(r), doi: r => van.doiSung(r),
    nhay: r => van.nhay(r), nap: r => van.napDan(r), bom: r => van.nemBom(r), xe: r => van.lenXuong(r), ghe: r => van.doiGhe(r),
    cui: r => { r.cuiMuon = !r.cuiMuon; },
    ngam: () => { zoom = !zoom; }
  };
  const goi = k => { if (song() && !(k in QUA_MANG && lenh?.(k))) lam[k](toi()); };

  const QUA_MANG = {nhay: 1, nap: 1, bom: 1, xe: 1, ghe: 1, khoi: 1, tiem: 1, doi: 1};
  const PHIM = {Space: 'nhay', KeyR: 'nap', KeyG: 'bom', KeyT: 'khoi', KeyE: 'tiem', KeyC: 'cui', KeyF: 'xe'};
  addEventListener('keydown', e => {
    if (e.code == 'Escape' || e.code == 'KeyP')
      return choi() && dung();
    if (!choi())
      return;
    if (/^(Arrow|Space|Tab)/.test(e.code))
      e.preventDefault();
    if (e.repeat)
      return;
    phim.add(e.code);
    if (e.code == 'KeyM')
      return phongTo();
    if (e.code == 'KeyQ')
      return goi(toi()?.xe ? 'ghe' : 'doi');
    if (/^Digit[12]$/.test(e.code))
      return cam12(e.code == 'Digit1');
    PHIM[e.code] && goi(PHIM[e.code]);
  });
  const cam12 = dai => toi() && (toi().cam == 'dai') != dai && goi('doi');
  addEventListener('keyup', e => phim.delete(e.code));
  addEventListener('blur', () => { phim.clear(); toi() && (toi().bop = false); });

  // ---- chuột: khoá con trỏ; trình duyệt không cho khoá thì vẫn xoay được bằng cách rê chuột
  const khoa = () => { if (!cam) try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {} };
  let coKhoa = false;
  document.addEventListener('pointerlockchange', () => {
    const k = document.pointerLockElement == canvas;
    if (coKhoa && !k && choi())
      dung();
    coKhoa = k;
  });
  if (!cam) {
    addEventListener('mousemove', e => choi() && (document.pointerLockElement ? Math.abs(e.movementX) < 400 : e.buttons) && xoay(e.movementX, e.movementY, .0022));
    canvas.addEventListener('mousedown', e => {
      if (!choi())
        return;
      mo();
      if (!document.pointerLockElement)
        khoa();
      if (e.button == 0)
        song() ? toi().bop = true : xemTiep();
      if (e.button == 2)
        zoom = true;
    });
    let lan = 0; // lăn chuột: đổi súng, mỗi cú lăn chỉ tính một lần
    addEventListener('wheel', e => { if (choi() && e.timeStamp - lan > 250) { lan = e.timeStamp; goi('doi'); } }, {passive: true});
    addEventListener('mouseup', e => {
      if (e.button == 0 && toi())
        toi().bop = false;
      if (e.button == 2)
        zoom = false;
    });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  $('bs-xe').onclick = () => goi('xe');
  $('bs-map').onclick = phongTo;
  const nutNgam = document.querySelector('#bs-tay [data-n=ngam]');
  // ---- cảm ứng: nửa trái là cần đi lại, chỗ còn lại kéo để nhìn; giữ nút Bắn mà kéo thì vẫn xoay được
  if (cam) {
    $('bs-nhin').hidden = $('bs-tay').hidden = false;
    const ngon = new Map(), num = $('bs-can').firstElementChild, R = 56;
    const datCan = (x, y) => {
      let a = x - can.x, b = y - can.y;
      const l = Math.hypot(a, b);
      if (l > R) { a *= R / l; b *= R / l; }
      num.style.transform = `translate(${a}px,${b}px)`;
      can.v = l < 8 ? [0, 0] : [a / R, -b / R];
    };
    const xuong = (e, nut) => {
      mo();
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      if (!nut && e.clientX < innerWidth * .42 && !can) {
        // cần hiện ra ngay dưới ngón tay, khỏi phải tìm
        const o = $('bs-can'), x = Math.max(70, e.clientX), y = Math.max(70, Math.min(innerHeight - 70, e.clientY));
        o.style.cssText = `left:${x - 64}px;top:${y - 64}px;bottom:auto`;
        can = {x, y, id: e.pointerId, v: [0, 0]};
        ngon.set(e.pointerId, 'can');
        return datCan(e.clientX, e.clientY);
      }
      if (!nut && !song())
        return xemTiep();
      ngon.set(e.pointerId, {x: e.clientX, y: e.clientY, nut});
      if (nut) {
        nut.classList.add('an');
        nut.dataset.n == 'ban' ? ngonBan = true : nut.dataset.n == 'nhay' && toi()?.xe ? ngonPhanh = true : goi(nut.dataset.n);
      }
    };
    const di = e => {
      const q = ngon.get(e.pointerId);
      if (q == 'can')
        return datCan(e.clientX, e.clientY);
      if (!q)
        return;
      const a = e.clientX - q.x, b = e.clientY - q.y;
      xoay(a, b, .0042 + Math.min(.0062, Math.hypot(a, b) * .00045)); // nhích chậm thì ngắm chuẩn, vuốt nhanh thì quay hẳn người
      q.x = e.clientX;
      q.y = e.clientY;
    };
    const len = e => {
      const q = ngon.get(e.pointerId);
      ngon.delete(e.pointerId);
      if (q == 'can') {
        can = null;
        num.style.transform = $('bs-can').style.cssText = '';
      } else if (q?.nut) {
        q.nut.classList.remove('an');
        if (q.nut.dataset.n == 'ban')
          ngonBan = false;
        if (q.nut.dataset.n == 'nhay')
          ngonPhanh = false;
      }
    };
    for (const el of [$('bs-nhin'), ...document.querySelectorAll('#bs [data-n]')]) {
      el.addEventListener('pointerdown', e => xuong(e, el.dataset.n && el));
      el.addEventListener('pointermove', di);
      el.addEventListener('pointerup', len);
      el.addEventListener('pointercancel', len);
      el.addEventListener('contextmenu', e => e.preventDefault());
    }
    addEventListener('touchmove', e => choi() && e.cancelable && e.preventDefault(), {passive: false});
  }

  return {
    khoa,
    get nhay() { return nhay; },
    set nhay(v) { nhay = v; nho.set('bs.nhay', v); },
    get tiLe() { return tiLe; },
    set tiLe(v) { tiLe = v; },
    set ham(v) { ham = v; }, // tay chậm lại khi tâm đang nằm trên địch
    // mỗi khung hình: ghi hướng đi. tuBan: tâm ngắm đang chỉ đúng địch và người chơi bật tự bắn
    nhip(r, tuBan) {
      if (!r)
        return;
      if (cam)
        nutNgam.classList.toggle('bat', zoom);
      if (r.chet >= 0) {
        if (cam) zoom = false;
        return;
      }
      const p = (...k) => k.some(c => phim.has(c)) ? 1 : 0;
      r.di[0] = p('KeyD', 'ArrowRight') - p('KeyA', 'ArrowLeft');
      r.di[1] = p('KeyW', 'ArrowUp') - p('KeyS', 'ArrowDown');
      r.nhanh = r.di[1] > 0 && !p('ShiftLeft', 'ShiftRight'); // tiến là chạy luôn, giữ Shift thì đi bộ
      r.phanh = !!r.xe && (!!p('Space') || ngonPhanh);
      if (can) {
        r.di[0] = can.v[0];
        r.di[1] = can.v[1];
        r.nhanh = can.v[1] > .6;
        if (r.xe) { // lái xe: đẩy chếch vẫn đủ ga, gạt ngang vẫn chạy chậm để quẹo, giữa cần êm tay
          const [a, b] = can.v;
          r.di[0] = Math.sign(a) * Math.abs(a) ** 1.4;
          r.di[1] = Math.abs(b) > .2 ? Math.max(-1, Math.min(1, b * 1.7)) : Math.abs(a) > .4 ? .4 : 0;
        }
      }
      r.ngam = zoom;
      if (cam)
        r.bop = ngonBan || tuBan;
      else if (tuBan)
        r.bop = true;
    }
  };
}
