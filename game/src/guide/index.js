// Lời chỉ dẫn cho người vào lần đầu: nhận ra đang ở màn nào rồi chỉ từng nút cần bấm. Mỗi màn chỉ hiện một lần, bấm nút "?" để xem lại.
// Không biết gì về từng trò, chỉ nhìn phần tử trên trang: thêm màn mới thì thêm vào steps.js.
import {MAN} from './steps.js';
import kieu from './style.css' with {type: 'text'};

const KHOA = 'chaybay.huongdan', NHIP = 250, TU_SANG = 6500, CACH = 14, LE = 12; // mili giây, điểm ảnh
const tay = matchMedia('(pointer:coarse)');
const doc = () => { try { return localStorage.getItem(KHOA) || ''; } catch { return ''; } };
const tao = (the, chu) => Object.assign(document.createElement(the), chu == null ? {} : {textContent: chu});
const kep = (v, a, b) => Math.max(a, Math.min(b, v));
const thay = s => [...document.querySelectorAll(s)].find(e => e.checkVisibility({opacityProperty: true, visibilityProperty: true}) && e.getBoundingClientRect().width > 0) || null;
// đang tải, đang mở bảng đăng nhập hay bảng tạm dừng, đang nhắc xoay ngang máy thì chờ
const ban = () => document.hidden || thay('#tai') && !thay('#cd') || thay('#bs-doc') && !thay('.bs-mh') || ['#xh-bang', '#xoay', '#bs-nghi', '#bs-chinh', '#mn-cai', '#mn-chung', '#bdl'].some(thay);

export function moHuongDan() {
  document.head.append(Object.assign(tao('style'), {textContent: kieu}));
  const daXem = new Set(doc().split(','));
  let man = null, cho = 0, chay = null; // chay: {m, L, i, hop, vien, hen}

  const nho = ma => { daXem.add(ma); try { localStorage.setItem(KHOA, [...daXem].filter(Boolean).join()); } catch {} };
  const dong = () => {
    if (!chay)
      return;
    clearTimeout(chay.hen);
    chay.hop?.remove();
    chay.vien?.remove();
    chay = null;
  };
  // đặt ô cạnh chỗ cần chỉ, bên nào đủ chỗ thì nằm bên đó
  const dat = () => {
    const {hop, vien} = chay, [s] = chay.L[chay.i], e = s && thay(s), W = innerWidth, H = innerHeight, w = hop.offsetWidth, h = hop.offsetHeight;
    vien.hidden = !e;
    let x = (W - w) / 2, y = chay.m.tran ? H * .16 : (H - h) / 2, p = 'giua', m = 0;
    if (e) {
      const r = e.getBoundingClientRect(), gx = (r.left + r.right) / 2, gy = (r.top + r.bottom) / 2;
      Object.assign(vien.style, {left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 4 + 'px', height: r.height + 4 + 'px'});
      const du = {duoi: H - r.bottom, tren: r.top, phai: W - r.right, trai: r.left}, can = {duoi: h, tren: h, phai: w, trai: w};
      p = Object.keys(du).find(k => du[k] >= can[k] + CACH + LE) || 'giua';
      if (p == 'duoi' || p == 'tren') {
        x = kep(gx - w / 2, LE, W - w - LE);
        y = p == 'duoi' ? r.bottom + CACH : r.top - h - CACH;
        m = kep(gx - x - 7, 12, w - 28);
      } else if (p != 'giua') {
        y = kep(gy - h / 2, LE, H - h - LE);
        x = p == 'phai' ? r.right + CACH : r.left - w - CACH;
        m = kep(gy - y - 7, 12, h - 28);
      } else // chỗ cần chỉ rộng gần kín màn hình: nằm đè lên phía dưới của nó
        y = H - h - LE;
    }
    hop.dataset.p = p;
    Object.assign(hop.style, {left: x + 'px', top: y + 'px'});
    hop.style.setProperty('--m', m + 'px');
  };
  const sang = () => {
    if (++chay.i >= chay.L.length)
      return dong();
    clearTimeout(chay.hen);
    chay.hop?.remove();
    chay.vien?.remove();
    const {m, L, i} = chay, [s, t] = L[i], hop = tao('div'), vien = tao('div'), hang = tao('div'), bo = tao('button', 'Bỏ qua'), tiep = tao('button', i == L.length - 1 ? 'Đã hiểu' : 'Tiếp');
    hop.id = 'hd';
    vien.id = 'hd-vien';
    hop.setAttribute('role', 'status');
    bo.type = tiep.type = 'button';
    bo.onclick = dong;
    tiep.onclick = sang;
    for (const k of ['pointerdown', 'mousedown', 'touchstart']) // bấm vào ô này không được thành bắn súng hay xoay cảnh
      hop.addEventListener(k, e => e.stopPropagation());
    hang.append(tao('small', `${i + 1}/${L.length}`), ...m.tran && !tay.matches ? [] : i < L.length - 1 ? [bo, tiep] : [tiep]); // trong trận game giữ chuột, không bấm được
    hop.append(tao('p', t), hang);
    document.documentElement.append(vien, hop); // ngoài body: vài trò ẩn hết mọi thứ lạ trong body
    Object.assign(chay, {hop, vien});
    // bấm luôn vào nút đang chỉ cũng là đã hiểu
    const e = s && thay(s), c = chay;
    e?.addEventListener('click', () => { if (chay == c && c.i == i) sang(); }, {once: true});
    if (m.tran)
      chay.hen = setTimeout(sang, TU_SANG);
    dat();
  };
  const mo = m => {
    dong();
    const L = m.b.map(([s, may, dt]) => [s, tay.matches ? dt ?? may : may]).filter(([s, t]) => t && (!s || s.endsWith('?') || thay(s))).map(([s, t]) => [s?.replace(/\?$/, ''), t]);
    if (!L.length)
      return;
    nho(m.ma);
    chay = {m, L, i: -1};
    sang();
  };

  // nút "?" của màn đang mở
  const lai = tao('button', '?');
  lai.type = 'button';
  lai.className = 'hd-lai';
  lai.title = 'Xem hướng dẫn';
  lai.setAttribute('aria-label', 'Xem hướng dẫn màn này');
  lai.onclick = e => { e.stopPropagation(); lai.blur(); if (man) mo(man); };

  setInterval(() => {
    if (ban()) {
      if (chay)
        chay.hop.hidden = chay.vien.hidden = true;
      cho = 0;
      return;
    }
    const m = MAN.find(q => thay(q.o)) || null;
    if (m != man) {
      man = m;
      cho = 0;
      dong();
      const c = m?.nut && document.querySelector(m.nut);
      c ? c.append(lai) : lai.remove();
    }
    if (chay) {
      chay.hop.hidden = false;
      dat();
    } else if (m && !daXem.has(m.ma) && !daXem.has('tat') && (!m.doi || thay(m.doi)) && ++cho > 3) // đợi màn đứng yên một lát
      mo(m);
  }, NHIP);
}
