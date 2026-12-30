// Bảng thông tin trên màn hình: điểm, giờ, máu, đạn, tâm ngắm, tin hạ địch, bảng kết quả
import {DIEM, BOM, SUNG, dich} from './rules.js';

export function bangTin({$, cam, van}) {
  const cu = {}, chu = (e, k, s) => { if (cu[k] !== s) { cu[k] = s; e.textContent = s; } }, kieu = (e, k, t, s) => { if (cu[k] !== s) { cu[k] = s; e.style[t] = s; } };
  const GON = ['Bến xe', 'Xăng', 'Văn hóa', 'Phố', 'Điện máy'];
  $('bs-diem').innerHTML = DIEM.map((d, i) => `<i><span>${cam ? GON[i] : d.n}</span><u></u></i>`).join('');
  const o = [...$('bs-diem').children], [s0, gio, s1] = $('bs-so').children, tam = [...$('bs-tam').children], [dan, ten, bom] = $('bs-dan').children, nutBom = $('bs-tay').querySelector('[data-n=bom]');
  const [mau, thanh] = $('bs-mau').children;
  let henBao = 0, tTrung = 9, tHuong = 9, goc = 0, tDau = 0;
  const bao = (s, giay = 2.4) => {
    $('bs-bao').textContent = s;
    $('bs-bao').style.opacity = 1;
    $('bs-dich').style.opacity = 0; // chữ báo và mốc điểm cùng ở phía trên, nhường nhau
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
      const {v, toi: r} = van, dang = new Set([dich(v, 0), dich(v, 1)]);
      o.forEach((e, i) => {
        if (cu['c' + i] !== v.chu[i]) e.dataset.c = cu['c' + i] = v.chu[i];
        const k = dang.has(i), t = v.tt?.[i] ?? 0;
        if (cu['d' + i] !== k) e.classList.toggle('dang', cu['d' + i] = k);
        kieu(e.children[1], 't' + i, 'transform', `scaleX(${k ? Math.abs(t).toFixed(2) : 0})`);
        kieu(e.children[1], 'm' + i, 'background', t > 0 ? '#ffb38a' : '#a9ccff');
      });
      chu(s0, 's0', 'Trộm ' + v.ha[0]);
      chu(s1, 's1', v.ha[1] + ' Cảnh sát');
      const c = Math.ceil(v.con);
      chu(gio, 'g', `${c / 60 | 0}:${String(c % 60).padStart(2, '0')}`);
      const s = SUNG[r.loai][r.cam];
      chu(mau, 'mau', Math.ceil(r.mau) + '');
      kieu(thanh.firstChild, 'th', 'transform', `scaleX(${(r.mau / 100).toFixed(2)})`);
      if (cu.it !== r.mau < 35) $('bs-mau').classList.toggle('it', cu.it = r.mau < 35);
      chu(dan, 'dan', r.nap >= 0 ? 'Đang nạp' : `${r.dan[r.cam]} / ${s.bang}`);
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
      const {v, toi: r} = van, m = $('bs-het').querySelector('div');
      m.children[0].textContent = thang == 2 ? 'Hòa' : thang == r.doi ? 'Đội bạn thắng' : 'Đội bạn thua';
      m.children[1].textContent = `Trộm giữ ${v.chu.filter(c => c == 0).length} điểm, hạ ${v.ha[0]}. Cảnh sát giữ ${v.chu.filter(c => c == 1).length} điểm, hạ ${v.ha[1]}.`;
      const b = m.children[2];
      b.textContent = '';
      const dau = b.insertRow();
      for (const s of ['Người chơi', 'Hạ', 'Bị hạ']) { const h = document.createElement('th'); h.textContent = s; dau.append(h); }
      for (const q of [...van.ds].sort((a, b) => b.ha - a.ha || a.mang - b.mang)) {
        const h = b.insertRow();
        h.className = q == r ? 'toi' : '';
        h.insertCell().append(the(q));
        h.insertCell().textContent = q.ha;
        h.insertCell().textContent = q.mang;
      }
    }
  };
}
