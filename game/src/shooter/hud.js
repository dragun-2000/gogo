// Bảng thông tin trên màn hình: số người còn sống, giờ thu bo, máu, giáp, đạn, xe, tâm ngắm, tin hạ địch, bảng kết quả
import {BOM, O_TO, SUNG} from './rules.js';
import {cachTam} from './zone.js';
import {XE} from './car-size.js';

export function bangTin({$, cam, van}) {
  const cu = {}, chu = (e, k, s) => { if (cu[k] !== s) { cu[k] = s; e.textContent = s; } }, kieu = (e, k, t, s) => { if (cu[k] !== s) { cu[k] = s; e.style[t] = s; } };
  const [s0, gio, s1] = $('bs-so').children, tam = [...$('bs-tam').children], [dan, ten, bom] = $('bs-dan').children, nutBom = $('bs-tay').querySelector('[data-n=bom]'), nutNhay = $('bs-tay').querySelector('[data-n=nhay]');
  const [mau, hop] = $('bs-mau').children, [thanh, giap] = hop.children, cho = $('bs-cho');
  cho.innerHTML = '<b></b><div><i></i><span><u></u></span></div>';
  const lop = (k, co) => { if (cu['l' + k] !== co) $('bs').classList.toggle(k, cu['l' + k] = co); };
  let henBao = 0, tTrung = 9, tHuong = 9, goc = 0, tDau = 0;
  const bao = (s, giay = 2.4) => {
    $('bs-bao').textContent = s;
    $('bs-bao').style.opacity = 1;
    $('bs-dich').style.opacity = 0; // chữ báo và mốc chỉ đường cùng ở phía trên, nhường nhau
    clearTimeout(henBao);
    henBao = setTimeout(() => { $('bs-bao').style.opacity = 0; $('bs-dich').style.opacity = 1; }, giay * 1000);
  };
  const the = (r, l) => { const b = document.createElement('span'); b.textContent = r.ten; b.dataset.d = r.doi; if (l) b.className = l; return b; };
  return {
    bao,
    trung(d) { tTrung = 0; $('bs-trung').className = d ? 'dau' : ''; },
    biBan(g) { goc = g; tHuong = 0; tDau = .55; },
    tin(e) {
      const p = document.createElement('p');
      if (e.ai && e.ai != e.r)
        p.append(the(e.ai), ' ');
      p.append(`${e.sung}${e.dau ? ', trúng đầu' : ''} `, the(e.r));
      if (e.r == van.toi || e.ai == van.toi)
        p.className = 'toi';
      $('bs-tin').append(p);
      while ($('bs-tin').children.length > 4)
        $('bs-tin').firstChild.remove();
      setTimeout(() => p.remove(), 5000);
    },
    dem(n) { $('bs-dem').textContent = n || ''; },
    ve(dt, tan, tren) {
      const {toi: r, bo} = van, phut = s => `${Math.max(0, Math.ceil(s)) / 60 | 0}:${String(Math.max(0, Math.ceil(s)) % 60).padStart(2, '0')}`;
      chu(s0, 's0', 'Trộm ' + van.con(0));
      chu(s1, 's1', van.con(1) + ' Cảnh sát');
      chu(gio, 'g', bo.con == Infinity ? '' : phut(bo.con));
      const ngoai = r.chet < 0 && cachTam(r) > bo.r;
      chu($('bs-bo'), 'bo', ngoai ? `Ngoài vòng bo, vào trong ${Math.ceil(cachTam(r) - bo.r)} m` : bo.con == Infinity ? 'Đánh tới khi một đội hết người' : bo.thu ? 'Vòng bo đang thu' : 'Vòng bo sắp thu');
      if (cu.ngoai !== ngoai) $('bs-bo').classList.toggle('ngoai', cu.ngoai = ngoai);
      const c = r.xe;
      lop('lai', !!c && !r.ghe);
      lop('ngoi', !!c);
      lop('xem', r.chet >= 1.5);
      // nút lên, xuống xe
      const gan = r.chet < 0 && van.pha == 'choi' ? c || van.xeGan(r) : null;
      if (cu.nx !== !gan) $('bs-xe').hidden = cu.nx = !gan;
      if (gan) chu($('bs-xe'), 'xe', (c ? 'Xuống xe' : `${gan.ghe[0] ? 'Ngồi cùng' : 'Lái'} ${XE[gan.k].n}`) + (cam ? '' : ' (F)'));
      const doi = $('bs-doi').children[1];
      if (cu.dg !== !c) doi.hidden = cu.dg = !c;
      if (cu.co !== !c) cho.hidden = cu.co = !c;
      if (cam) chu(nutNhay, 'nhay', c ? 'Phanh' : 'Nhảy');
      if (c) {
        chu(cho.children[0], 'v', Math.round(Math.abs(c.v) * 3.6) + '');
        chu(cho.children[1].children[0], 'vt', `km/h, ${XE[c.k].n}`);
        kieu(cho.children[1].children[1].firstChild, 'vm', 'transform', `scaleX(${(c.mau / O_TO[c.k].mau).toFixed(2)})`);
      }
      const s = SUNG[r.loai];
      chu(mau, 'mau', Math.ceil(r.mau) + '');
      kieu(thanh.firstChild, 'th', 'transform', `scaleX(${(r.mau / 100).toFixed(2)})`);
      kieu(giap.firstChild, 'gi', 'transform', `scaleX(${(r.giap / 100).toFixed(2)})`);
      if (cu.it !== r.mau < 35) $('bs-mau').classList.toggle('it', cu.it = r.mau < 35);
      chu(dan, 'dan', r.nap >= 0 ? 'Đang nạp' : `${r.dan} / ${s.bang}`);
      chu(ten, 'ten', s.n);
      chu(bom, 'bom', `${BOM[r.loai].n} × ${r.bom}`);
      chu(nutBom, 'bom2', `Bom ${r.bom}`);
      if (cu.hb !== !r.bom) nutBom.classList.toggle('het', cu.hb = !r.bom);
      const k = Math.round(4 + tan * innerHeight * .62);
      if (cu.k !== k) {
        cu.k = k;
        tam[0].style.left = k + 'px';
        tam[1].style.left = -k - 10 + 'px';
        tam[2].style.top = k + 'px';
        tam[3].style.top = -k - 10 + 'px';
      }
      if (cu.tren !== tren) $('bs-tam').classList.toggle('dich', cu.tren = tren);
      kieu($('bs-tam'), 'an', 'display', r.chet >= 0 ? 'none' : '');
      tTrung += dt;
      tHuong += dt;
      tDau = Math.max(0, tDau - dt);
      kieu($('bs-trung'), 'tr', 'opacity', Math.max(0, 1 - tTrung / .22).toFixed(2));
      kieu($('bs-huong'), 'hu', 'opacity', Math.max(0, 1 - tHuong / 1.2).toFixed(2));
      kieu($('bs-huong'), 'hg', 'transform', `rotate(${(goc - r.yaw).toFixed(2)}rad)`);
      kieu($('bs-dau'), 'da', 'opacity', Math.max(tDau, r.mau < 35 ? .5 : 0).toFixed(2));
      kieu($('bs-loa'), 'lo', 'opacity', Math.min(1, r.mu / 1.3).toFixed(2));
    },
    het(thang) {
      const {toi: r} = van, m = $('bs-het').querySelector('div');
      m.children[0].textContent = thang == 2 ? 'Hòa' : thang == r.doi ? 'Đội bạn thắng' : 'Đội bạn thua';
      m.children[1].textContent = `${thang == 2 ? 'Hai đội cùng hết người' : `${thang ? 'Cảnh sát' : 'Trộm'} còn ${van.con(thang)} người`} sau ${Math.floor(van.t / 60)} phút ${Math.floor(van.t % 60)} giây. Trộm hạ ${van.ha[0]}, cảnh sát hạ ${van.ha[1]}.`;
      const b = m.children[2];
      b.textContent = '';
      const dau = b.insertRow();
      for (const s of ['Người chơi', 'Hạ', 'Sát thương', '']) { const h = document.createElement('th'); h.textContent = s; dau.append(h); }
      for (const q of [...van.ds].sort((a, b) => b.ha - a.ha || b.st - a.st)) {
        const h = b.insertRow();
        h.className = q == r ? 'toi' : '';
        h.insertCell().append(the(q));
        h.insertCell().textContent = q.ha;
        h.insertCell().textContent = Math.round(q.st);
        h.insertCell().textContent = q.chet < 0 ? 'Còn sống' : 'Đã chết';
      }
    }
  };
}
