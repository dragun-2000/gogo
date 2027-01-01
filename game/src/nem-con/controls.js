// Bàn phím, chuột và cảm ứng của màn ném còn. Ghi thẳng ý muốn vào người chơi `toi()`.
// lenh(k): chơi qua mạng thì việc này đi theo nhịp gửi lên máy chủ, trả về true; phongTo: phóng to bản đồ; doiGoc: đổi nhập vai và sau vai; xemTiep: chết rồi thì chuyển sang xem đồng đội khác
import {chuot} from '../shooter/mouse.js';
import {hinh} from '../shooter/icons.js';

export function dieuKhien({$, canvas, van, cam, nho, choi, dung, mo, phongTo, xemTiep, lenh, doiGoc}) {
  const phim = new Set(), toi = () => van.toi;
  let nhay = +nho.get('bs.nhay') || 10, zoom = false, tiLe = 1, ham = 1, can = null, ngonBan = false, ngonPhanh = false, cau = nho.get('nc.cau') == '1'; // cau: kiểu ném đang chọn là câu xa, không thì ném thẳng
  const song = () => choi() && toi()?.chet < 0;
  const xoay = (dx, dy, k) => {
    const r = toi();
    if (!choi() || !r)
      return;
    r.lucNhin = van.t; // vừa tự xoay nhìn thì máy quay sau xe khoan kéo về
    k *= nhay / 10 * tiLe * ham; // tụ lực thì góc nhìn hẹp lại, tay chậm theo
    r.yaw -= dx * k;
    r.pitch = Math.max(-1.1, Math.min(1.1, r.pitch - dy * k));
  };
  // nút chiêu: giữ để nhắm, thả để ném; chạm nhanh thì tự ném tới chỗ tâm chỉ
  const giu = i => { const r = toi(); if (r) { if (i >= 0) { if (song()) r.giu = i; } else r.giu = -1; } };
  const lam = {
    nhay: r => van.nhay(r), c0: () => giu(0), c1: () => giu(1), c2: () => giu(2), do: r => van.don.dungDo(r), xe: r => van.lenXuong(r), ghe: r => van.doiGhe(r),
    cui: r => { r.cuiMuon = !r.cuiMuon; },
    kieu: () => { cau = !cau; nho.set('nc.cau', cau ? 1 : 0); veKieu(); }
  };
  const nutKieu = cam ? document.querySelector('#bs-tay [data-n=kieu]') : $('nc-kieu');
  const veKieu = () => {
    nutKieu.innerHTML = `${hinh(cau ? 'c-bong' : 'c-thang')}<small>${cau ? 'Câu xa' : 'Ném thẳng'}</small>${cam ? '' : '<kbd>E</kbd>'}`;
    nutKieu.ariaLabel = `Kiểu ném: ${cau ? 'câu xa' : 'ném thẳng'}, bấm để đổi`;
    nutKieu.classList.toggle('bat', cau);
  };
  veKieu();
  const QUA_MANG = {nhay: 1, do: 1, xe: 1, ghe: 1};
  const goi = k => { if (song() && !(k in QUA_MANG && lenh?.(k))) lam[k](toi()); };

  const PHIM = {Space: 'nhay', KeyQ: 'ghe', Digit1: 'c0', Digit2: 'c1', Digit3: 'c2', Numpad1: 'c0', Numpad2: 'c1', Numpad3: 'c2', KeyG: 'do', Digit4: 'do', KeyC: 'cui', KeyE: 'kieu', KeyF: 'xe'};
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
    if (e.code == 'KeyV')
      return doiGoc();
    PHIM[e.code] && goi(PHIM[e.code]);
  });
  addEventListener('keyup', e => { phim.delete(e.code); if (/^c\d/.test(PHIM[e.code])) giu(-1); });
  addEventListener('blur', () => { phim.clear(); const r = toi(); r && Object.assign(r, {bop: false, giu: -1, cam: -1, luc: 0}); });

  // ---- chuột: mouse.js
  const ch = !cam && chuot({canvas, choi, dung, xoay,
    lucBam(e) {
      mo();
      if (e.button == 0)
        song() ? toi().bop = true : xemTiep();
      if (e.button == 2)
        zoom = true;
    },
    lucTha(e) {
      if (e.button == 0 && toi())
        toi().bop = false;
      if (e.button == 2)
        zoom = false;
    }
  });

  $('bs-xe').onclick = () => goi('xe');
  $('bs-map').onclick = phongTo;
  $('nc-mat').onclick = doiGoc;
  if (!cam) nutKieu.onclick = () => goi('kieu');
  const nutCui = document.querySelector('#bs-tay [data-n=cui]');
  // ---- cảm ứng: nửa trái là cần đi lại, chỗ còn lại kéo để nhìn; giữ nút Ném mà kéo thì vẫn xoay được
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
        if (/^c\d/.test(q.nut.dataset.n))
          giu(-1);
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
    khoa() { ch && ch.khoa(); },
    get giuNem() { return ngonBan; },
    get nhay() { return nhay; },
    set nhay(v) { nhay = v; nho.set('bs.nhay', v); },
    get tiLe() { return tiLe; },
    set tiLe(v) { tiLe = v; },
    set ham(v) { ham = v; }, // tay chậm lại khi tâm đang nằm trên địch
    // mỗi khung hình: ghi hướng đi. tuBan: có địch trước mặt và người chơi bật tự ném, máy giữ nút giùm
    nhip(r, tuBan) {
      ch && ch.nhip();
      if (!r)
        return;
      if (cam)
        nutCui.classList.toggle('bat', r.cuiMuon && !r.xe);
      if (r.chet >= 0)
        return;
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
      r.cau = cau;
      if (cam) r.bop = ngonBan || tuBan;
    }
  };
}
