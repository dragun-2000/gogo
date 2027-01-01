// Phần bảng thông tin chung của đấu súng và ném còn: hàng người còn sống, giờ thu bo, máu, xe, dấu trúng đích, số sát thương, tin hạ địch, bảng kết quả.
import {O_TO} from './rules.js';
import {cachTam} from './zone.js';
import {XE} from './car-size.js';
import {hinh} from './icons.js';

const phut = s => `${Math.max(0, Math.ceil(s)) / 60 | 0}:${String(Math.max(0, Math.ceil(s)) % 60).padStart(2, '0')}`;

// doi: DOI của chế độ. anh(tên món): địa chỉ ảnh vũ khí; bieu(tên món): tên biểu tượng; không có cả hai thì ghi tên. thua: chữ cho người đã bị loại
export function bangChung({$, cam, van, doi, anh = () => null, bieu = () => null, thua = 'Đã chết'}) {
  const cu = {}, chu = (e, k, s) => { if (cu[k] !== s) { cu[k] = s; e.textContent = s; } }, kieu = (e, k, t, s) => { if (cu[k] !== s) { cu[k] = s; e.style[t] = s; } };
  const lop = (k, co) => { if (cu['l' + k] !== co) $('bs').classList.toggle(k, cu['l' + k] = co); };
  const chuyen = (e, t) => { e.classList.remove(t); void e.offsetWidth; e.classList.add(t); }; // chạy lại hoạt cảnh từ đầu
  const [s0, gio, s1] = $('bs-so').children, [, mau, hop] = $('bs-mau').children, [thanh, giap] = hop.children, cho = $('bs-cho'), tay = $('bs-tay'), nutNhay = tay.querySelector('[data-n=nhay]'), nutGhe = tay.querySelector('[data-n=ghe]');
  cho.innerHTML = '<b></b><div><i></i><span><u></u></span></div>';
  let henBao = 0, tTrung = 9, tHuong = 9, goc = 0, tDau = 0;
  const the = r => { const b = document.createElement('span'); b.textContent = r.ten; b.dataset.d = r.doi; return b; };
  const oHinh = k => { const e = document.createElement('template'); e.innerHTML = hinh(k); return e.content; };
  const dan = (e, k, d) => { // mỗi người một hình, ai bị loại thì mờ đi
    const n = van.ds.reduce((s, r) => s + (r.doi == d), 0), c = van.con(d), t = n * 10 + c;
    if (cu[k] === t) return;
    cu[k] = t;
    e.innerHTML = Array.from({length: n}, (_, i) => hinh('nguoi', (d ? i < c : i >= n - c) ? '' : 'mat')).join('');
    e.setAttribute('aria-label', `${doi[d].n} còn ${c} người`);
  };
  return {
    chu, kieu, lop, cu,
    bao(s, giay = 2.4) {
      $('bs-bao').textContent = s;
      $('bs-bao').style.opacity = 1;
      $('bs-dich').style.opacity = 0; // chữ báo và mốc chỉ đường cùng ở phía trên, nhường nhau
      clearTimeout(henBao);
      henBao = setTimeout(() => { $('bs-bao').style.opacity = 0; $('bs-dich').style.opacity = 1; }, giay * 1000);
    },
    // d: trúng đầu, st: máu mất, xong: hạ luôn
    trung(d, st, xong) {
      tTrung = 0;
      $('bs-trung').className = xong ? 'xong' : d ? 'dau' : '';
      if (!st) return;
      const L = $('bs-diem'), e = L.children.length > 7 ? L.firstChild : document.createElement('b');
      e.className = 'bs-diem' + (d ? ' dau' : '');
      e.textContent = Math.round(st);
      e.style.margin = `${-30 - Math.random() * 16 | 0}px 0 0 ${20 + Math.random() * 22 | 0}px`;
      e.remove();
      e.onanimationend = () => e.remove();
      L.append(e);
    },
    biBan(g) { goc = g; tHuong = 0; tDau = .55; },
    haDich(ten) { $('bs-ha').innerHTML = hinh('so'); $('bs-ha').append(ten); chuyen($('bs-ha'), 'hien'); },
    tin(e) {
      const p = document.createElement('p'), a = anh(e.sung), k = bieu(e.sung);
      if (e.ai && e.ai != e.r) p.append(the(e.ai));
      if (a) { const i = new Image(); i.src = a; i.alt = e.sung; p.append(i); } else p.append(k ? oHinh(k) : e.sung);
      if (e.dau) p.append(oHinh('so'));
      p.append(the(e.r));
      if (e.r == van.toi || e.ai == van.toi) p.className = 'toi';
      $('bs-tin').append(p);
      while ($('bs-tin').children.length > 4) $('bs-tin').firstChild.remove();
      setTimeout(() => p.remove(), 5000);
    },
    dem(n) {
      $('bs-dem').textContent = n || '';
      if (n) chuyen($('bs-dem'), 'nhip');
      if (!n) $('bs-phim').hidden = true;
    },
    ve(dt) {
      const {toi: r, bo} = van, c = r.xe;
      dan(s0, 's0', 0);
      dan(s1, 's1', 1);
      chu(gio, 'g', bo.con == Infinity ? '∞' : phut(bo.con));
      // chỉ nói về vòng bo khi cần làm gì đó
      const ngoai = r.chet < 0 && cachTam(r) > bo.r, t = ngoai ? `Vào vòng an toàn: ${Math.ceil(cachTam(r) - bo.r)} m` : bo.thu && bo.con < Infinity ? 'Vòng an toàn đang thu' : '';
      if (t) chu($('bs-bo'), 'bo', t);
      if (cu.anbo !== !t) $('bs-bo').hidden = cu.anbo = !t;
      if (cu.ngoai !== ngoai) $('bs-bo').classList.toggle('ngoai', cu.ngoai = ngoai);
      lop('lai', !!c && !r.ghe);
      lop('ngoi', !!c);
      lop('xem', r.chet >= 1.5);
      // nút lên, xuống xe
      const sung = van.sungGan?.(r), gan = r.chet < 0 && van.pha == 'choi' ? sung || c || van.xeGan(r) : null; // súng dưới chân thì nhặt trước
      if (cu.nx !== !gan) $('bs-xe').hidden = cu.nx = !gan;
      if (gan) {
        const t = sung ? `Nhặt ${van.tenSung(sung.s)}` : c ? 'Xuống xe' : `${gan.ghe[0] ? 'Ngồi cùng' : 'Lái'} ${XE[gan.k].n}`;
        if (cu.xe !== t) { cu.xe = t; $('bs-xe').innerHTML = `${hinh(sung ? 'dan' : 'xe')} ${t}${cam ? '' : ' <kbd>F</kbd>'}`; }
      }
      if (cu.dg !== !c) nutGhe.hidden = cu.dg = !c;
      if (cu.co !== !c) cho.hidden = cu.co = !c;
      if (cam && cu.nhay !== !!c) { cu.nhay = !!c; nutNhay.innerHTML = hinh(c ? 'phanh' : 'nhay'); nutNhay.setAttribute('aria-label', c ? 'Phanh' : 'Nhảy'); }
      if (c) {
        chu(cho.children[0], 'v', Math.round(Math.abs(c.v) * 3.6) + '');
        chu(cho.children[1].children[0], 'vt', `km/h, ${XE[c.k].n}`);
        kieu(cho.children[1].children[1].firstChild, 'vm', 'transform', `scaleX(${(c.mau / O_TO[c.k].mau).toFixed(2)})`);
      }
      chu(mau, 'mau', Math.ceil(r.mau) + '');
      kieu(thanh.firstChild, 'th', 'transform', `scaleX(${Math.min(1, r.mau / (r.mauToi || 100)).toFixed(2)})`);
      kieu(giap.firstChild, 'gi', 'transform', `scaleX(${(r.giap / 100).toFixed(2)})`);
      if (cu.it !== r.mau < 35) $('bs-mau').classList.toggle('it', cu.it = r.mau < 35);
      kieu($('bs-tam'), 'an', 'display', r.chet >= 0 ? 'none' : '');
      tTrung += dt;
      tHuong += dt;
      tDau = Math.max(0, tDau - dt);
      kieu($('bs-trung'), 'tr', 'opacity', Math.max(0, 1 - tTrung / .25).toFixed(2));
      kieu($('bs-trung'), 'trt', 'transform', `scale(${(1.35 - Math.min(1, tTrung / .09) * .35).toFixed(2)})`);
      kieu($('bs-huong'), 'hu', 'opacity', Math.max(0, 1 - tHuong / 1.2).toFixed(2));
      kieu($('bs-huong'), 'hg', 'transform', `rotate(${(r.yaw - goc).toFixed(2)}rad)`);
      kieu($('bs-dau'), 'da', 'opacity', Math.max(tDau, r.mau < 35 && r.chet < 0 ? .5 : 0).toFixed(2));
    },
    het(thang) {
      const {toi: r} = van, m = $('bs-het').querySelector('div'), kq = thang == 2 ? 'hoa' : thang == r.doi ? 'thang' : 'thua';
      $('bs-het').dataset.kq = kq;
      m.children[0].textContent = {hoa: 'Hòa', thang: 'Chiến thắng', thua: 'Thất bại'}[kq];
      m.children[1].innerHTML = `<span><b data-d="0">${van.ha[0]}</b> : <b data-d="1">${van.ha[1]}</b> lượt hạ</span><span>${hinh('gio')} ${phut(van.t)}</span>`;
      const b = m.children[2];
      b.textContent = '';
      const dau = b.insertRow();
      for (const s of ['Người chơi', 'Hạ', 'Sát thương', '']) { const h = document.createElement('th'); h.textContent = s; dau.append(h); }
      for (const q of [...van.ds].sort((a, b) => b.ha - a.ha || b.st - a.st)) {
        const h = b.insertRow();
        h.className = (q == r ? 'toi' : '') + (q.chet < 0 ? '' : ' mat');
        h.insertCell().append(the(q));
        h.insertCell().textContent = q.ha;
        h.insertCell().textContent = Math.round(q.st);
        const o = h.insertCell();
        if (q.chet >= 0) { o.innerHTML = hinh('so'); o.title = thua; }
      }
    }
  };
}

// Màn cài đặt chung, chuyển qua lại giữa bảng mở từ bánh răng và màn dừng
export function moCaiDat($) {
  const cai = $('bs-cai'), chinh = $('bs-chinh').firstElementChild;
  $('bs-mo-cai').onclick = () => { chinh.lastElementChild.before(cai); $('bs-chinh').hidden = false; };
  $('bs-xongcai').onclick = () => { $('bs-chinh').hidden = true; };
  addEventListener('keydown', e => { if (e.code == 'Escape') $('bs-chinh').hidden = true; });
  return man => { if (man == 'nghi') $('bs-nghi-cuoi').before(cai); if (man != 'menu') $('bs-chinh').hidden = true; };
}
