// Màn xem đêm hội: cổng vào, màn xem trên máy tính và điện thoại. Kiểu dáng ở style.js.
// Vẽ lại theo từng khung chỉ những chỗ đổi: chữ hát, thanh tiết mục, máy đang phát.
import {TEN_MAY} from './camera.js';
import {BAI} from './songs.js';
import {CUA, KHUNG, MAU_TEN, QUE} from './style.js';
import a1 from './thumbs/1.webp';
import a2 from './thumbs/2.webp';
import a3 from './thumbs/3.webp';
import a4 from './thumbs/4.webp';
import a5 from './thumbs/5.webp';
import a6 from './thumbs/6.webp';
import a7 from './thumbs/7.webp';
import a8 from './thumbs/8.webp';
import a9 from './thumbs/9.webp';
import anhCua from '../ui/maps/tet.webp';

const ANH = [a1, a2, a3, a4, a5, a6, a7, a8, a9];
const LOI_MAU = ['Chúc mừng năm mới!', 'Chúc cả phố mình bình an', 'Năm mới vạn sự như ý', 'Hay quá!'];

export function manXem(game, o, {coMang, nhac, bat}) {
  const {nho} = game;
  let e = null, man = '', yen = 0, cauCu = null, tienCu = -1, mayCu = -2, baiCu = -1, soTim = 0, guiLuc = 0, camLuc = 0, henBao = 0, vay = 0;
  const $ = q => e.querySelector(q), $$ = q => [...e.querySelectorAll(q)];
  const chu = (q, t) => { const n = $(q); if (n.textContent != t) n.textContent = t; };

  const dung = () => {
    if (e) return;
    e = document.createElement('div');
    e.id = 'tet';
    e.hidden = true;
    e.innerHTML = CUA(anhCua, BAI, !!nhac) + KHUNG(ANH, TEN_MAY, BAI, coMang, !!nhac, LOI_MAU);
    document.body.append(e);
    $('.tt-vao').onclick = () => { if (nhac) game.mo?.(); o.vao(); };
    $('.tt-dao').onclick = () => { h.dong(); o.dao(); };
    $('.tt-ra').onclick = () => o.ra();
    $$('[data-may]').forEach(b => b.onclick = () => { chonMay(+b.dataset.may); moTam(false); });
    $$('[data-cam]').forEach(b => b.onclick = () => camXuc(+b.dataset.cam));
    $$('[data-que]').forEach(b => b.onclick = () => { chonQue(+b.dataset.que); vay = 3; });
    $('.tt-vay').onclick = () => { vay = 3; };
    $('.tt-chup').onclick = $('.tt-chup2').onclick = () => { h.chup = true; };
    $('.tt-to').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
    $('.tt-to').hidden = !document.documentElement.requestFullscreen;
    $('.tt-nutmay').onclick = () => moTam(!e.classList.contains('tam'));
    $('.tt-dongtam').onclick = () => moTam(false);
    if (coMang) {
      $('.tt-nutchat').onclick = () => { e.classList.toggle('viet'); if (e.classList.contains('viet')) $('.tt-chuc input').focus(); };
      $('.tt-chuc form').onsubmit = ev => { ev.preventDefault(); guiLoi($('.tt-chuc input').value); };
      $$('[data-loi]').forEach(b => b.onclick = () => guiLoi(b.dataset.loi));
    }
    if (nhac) {
      const v = $('.tt-to-nho input');
      v.value = nhac.to * 100;
      v.oninput = () => { nhac.to = v.value / 100; };
      $('.tt-loa').onclick = () => { $('.tt-to-nho').hidden = !$('.tt-to-nho').hidden; };
    }
    chonQue(+nho.get('tet.que') || 0);
    dieuKhien();
  };

  const moTam = v => e.classList.toggle('tam', v);
  const chonMay = i => { o.may.chon(i); mayCu = -2; };
  const chonQue = i => {
    nho.set('tet.que', i);
    e.style.setProperty('--que', QUE[i][0]);
    $$('[data-que]').forEach(b => b.setAttribute('aria-pressed', b.dataset.que == i));
  };

  // ---- chuột, ngón tay, phím
  const dieuKhien = () => {
    const san = $('.tt-san'), ngon = new Map();
    let cach = 0;
    san.onpointerdown = ev => { san.setPointerCapture(ev.pointerId); ngon.set(ev.pointerId, [ev.clientX, ev.clientY]); cach = 0; moTam(false); if (e.classList.contains('viet')) e.classList.remove('viet'); };
    san.onpointermove = ev => {
      const p = ngon.get(ev.pointerId);
      if (!p) return;
      const dx = ev.clientX - p[0], dy = ev.clientY - p[1];
      p[0] = ev.clientX; p[1] = ev.clientY;
      if (ngon.size == 1) o.may.keo(dx * .0032, dy * .0026);
      else { const [a, b] = [...ngon.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cach) o.may.zoom(cach / d); cach = d; }
    };
    san.onpointerup = san.onpointercancel = ev => { ngon.delete(ev.pointerId); cach = 0; if (!ngon.size) o.may.tha(); };
    san.onwheel = ev => { ev.preventDefault(); o.may.zoom(ev.deltaY > 0 ? 1.08 : .93); };
    e.addEventListener('pointermove', () => { yen = 0; });
    e.addEventListener('pointerdown', () => { yen = 0; });
    e.addEventListener('focusin', () => { yen = 0; });
    // phím bấm ở đây không được lọt xuống nhân vật đứng trong xã
    const phim = ev => {
      if (!man) return;
      yen = 0;
      if (ev.code == 'Escape') return man == 'cua' ? h.dong() : e.classList.contains('tam') ? moTam(false) : o.ra();
      if (man != 'xem' || /^(INPUT|TEXTAREA)$/.test(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (/^Digit\d$/.test(ev.code)) return chonMay(+ev.code[5] - 1);
      if (ev.code == 'Space' && ev.target.tagName != 'BUTTON') { ev.preventDefault(); vay = 3; }
    };
    // trong xã thì village/controls.js đưa phím tới (index.js), bản một tệp thì tự nghe
    h.phim = ev => { phim(ev); return !!man; };
    if (!game.xa) addEventListener('keydown', ev => { if (man) ev.stopPropagation(); phim(ev); }, true);
    addEventListener('keyup', ev => { if (man) ev.stopPropagation(); }, true);
  };

  // ---- hưởng ứng: hình bay lên; giấy màu và đèn trời hiện thật trên sân khấu
  const bay = (i, mau) => {
    if (soTim > 26) return;
    soTim++;
    const n = $(`[data-cam="${i}"] svg`).cloneNode(true), q = document.createElement('i');
    q.append(n);
    q.style.cssText = `--x:${(Math.random() * 80 - 40) | 0}px;--d:${(2.4 + Math.random()).toFixed(1)}s;color:${mau || ['#ffd77a', '#ff6f96', '#ffc53a', '#ff9d4a'][i]}`;
    q.onanimationend = () => { q.remove(); soTim--; };
    $('.tt-bay').append(q);
  };
  const HIEU = i => { if (i == 2) bat('giay'); if (i == 3) bat('troi'); if (i < 1) nhac?.vo(); };
  const camXuc = i => {
    const t = performance.now();
    if (t - camLuc < 180) return;
    camLuc = t;
    bay(i);
    HIEU(i);
    o.gui({k: 'tetcam', i});
  };

  // ---- lời chúc
  const themLoi = (ten, t) => {
    const L = $('.tt-chuc ul'), l = document.createElement('li'), b = document.createElement('b');
    b.textContent = ten;
    b.style.color = MAU_TEN[[...ten].reduce((s, c) => s + c.codePointAt(0), 0) % MAU_TEN.length];
    l.append(b, ' ' + t);
    L.append(l);
    while (L.children.length > 30) L.firstChild.remove();
    L.scrollTop = 1e6;
    e.classList.add('coloi');
  };
  const guiLoi = t => {
    t = t.replace(/\s+/g, ' ').trim();
    if (!t) return;
    if (!game.noi?.dangNoi) return h.bao('Chưa nối được máy chủ nên chưa gửi được lời chúc.');
    const nay = performance.now();
    if (nay - guiLuc < 3000) return h.bao('Bạn chờ vài giây rồi gửi tiếp nhé.');
    guiLuc = nay;
    o.gui({k: 'tetloi', t});
    $('.tt-chuc input').value = '';
    e.classList.remove('viet');
  };

  const gioPhut = s => `${s / 60 | 0}:${String(Math.round(s) % 60).padStart(2, '0')}`;
  const h = {
    chup: false,
    get man() { return man; },
    mo(m) {
      dung();
      man = m;
      e.hidden = false;
      e.dataset.man = m;
      if (m == 'cua') $('.tt-vao').focus({preventScroll: true});
      if (m == 'xem') { yen = 0; cauCu = null; baiCu = tienCu = -1; mayCu = -2; }
    },
    dong() { man = ''; if (e) { e.hidden = true; e.classList.remove('tam', 'viet'); } },
    bao(t) {
      const n = document.getElementById('nhac');
      if (man != 'xem') { if (n) { n.textContent = t; n.hidden = false; setTimeout(() => { n.hidden = true; }, 3500); } return; }
      chu('.tt-bao', t);
      $('.tt-bao').hidden = false;
      clearTimeout(henBao);
      henBao = setTimeout(() => { $('.tt-bao').hidden = true; }, 3200);
    },
    luuAnh(c) {
      c.toBlob(b => {
        const f = new File([b], 'dem-hoi-tet-2027.jpg', {type: 'image/jpeg'});
        if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files: [f]})) return navigator.share({files: [f]}).catch(() => {});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = f.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        h.bao('Đã lưu ảnh kỷ niệm.');
      }, 'image/jpeg', .92);
      e.classList.remove('chop');
      void e.offsetWidth;
      e.classList.add('chop');
    },
    tin(x) {
      if (!e) return;
      if (x.xem != null) { chu('.tt-xem span', `${x.xem} người đang xem`); chu('.tt-xem2', `${x.xem} người đang xem`); $('.tt-xem').hidden = $('.tt-xem2').hidden = !x.xem; }
      if (x.moi) { $('.tt-chuc ul').textContent = ''; x.moi.forEach(q => themLoi(...q)); }
      if (x.loi) themLoi(...x.loi);
      if (x.d && man == 'xem') x.d.slice(0, 4).forEach((n, i) => { for (let k = 0; k < Math.min(n, 5); k++) setTimeout(bay, k * 140, i); if (n) HIEU(i); });
      if (x.cham) h.bao('Bạn gửi hơi nhanh, chờ vài giây nhé.');
    },
    ve(d, dt) {
      yen += dt;
      vay = Math.max(0, vay - dt);
      e.classList.toggle('nghi', yen > 7 && !e.classList.contains('viet') && !e.classList.contains('tam'));
      e.classList.toggle('vay', vay > 0);
      // tiết mục
      if (d.i != baiCu || d.k != h.kCu) {
        baiCu = d.i; h.kCu = d.k;
        const ten = d.k == 'nghi' ? 'Sắp diễn: ' + d.bai.n : 'Đang diễn: ' + d.bai.n;
        chu('.tt-dang', ten);
        chu('.tt-ten2', d.bai.n);
        chu('.tt-sau', 'Tiếp theo: ' + BAI[(d.i + 1) % BAI.length].n);
        $$('.tt-tien>div').forEach((q, i) => { q.classList.toggle('dang', i == d.i); q.style.setProperty('--p', i < d.i ? 1 : 0); });
        e.style.setProperty('--phach', (d.bai.phach * 2).toFixed(3) + 's');
      }
      const tien = Math.floor(Math.max(0, d.t) / d.bai.dai * 200);
      if (tien != tienCu) { tienCu = tien; $('.tt-tien>.dang').style.setProperty('--p', tien / 200); }
      // chữ hát: hiện trước một phách, màu chạy theo từng tiếng
      const L = d.bai.loi, i = d.doan ? L.findIndex(c => d.p < c.p1 && d.p > c.p0 - 1.5) : -1, c = L[i];
      if (c != cauCu) {
        cauCu = c;
        $('.tt-loi').hidden = !c;
        if (c) { chu('.tt-cau', c.chu); const s = L[i + 1]; chu('.tt-cau2', s && s.p0 - c.p1 < 5 ? s.chu : ''); }
      }
      if (c) {
        let n = 0;
        for (const q of c.tieng) { n += (q.t.length + 1) * Math.max(0, Math.min(1, (d.p - q.p) / q.dai)); }
        $('.tt-cau').style.setProperty('--p', (Math.min(1, n / (c.chu.length + 1)) * 100).toFixed(1) + '%');
      }
      // máy đang phát
      const may = o.may.tay < 0 ? o.may.may + 100 : o.may.may;
      if (may != mayCu) {
        mayCu = may;
        $$('[data-may]').forEach(b => { const m = +b.dataset.may; b.setAttribute('aria-pressed', m == o.may.tay); b.classList.toggle('phat', o.may.tay < 0 && m == o.may.may); });
      }
    },
    gioPhut
  };
  return h;
}
