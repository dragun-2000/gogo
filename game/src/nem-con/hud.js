// Bảng thông tin của màn ném còn: số người còn chơi, giờ thu bo, máu, giáp, túi còn, ba chiêu, bắt còn, xe, tâm ngắm, tin hạ địch, bảng kết quả
import {BAT, CHIEU, CON, DOI, O_TO} from './rules.js';
import {cachTam} from '../shooter/zone.js';
import {XE} from '../shooter/car-size.js';

// hình nhỏ của từng chiêu, vẽ bằng nét
const NET = {
  gio: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.4 2.4 0 1 1-2.4 2.4"/>',
  sen: '<path d="M12 20c-5 0-8-3-9-8 3 0 5 1 6 3-1-4 0-8 3-11 3 3 4 7 3 11 1-2 3-3 6-3-1 5-4 8-9 8z"/>',
  suong: '<path d="M6 15a4 4 0 0 1 1-7.800a5 5 0 0 1 9.600 1.200A3.500 3.500 0 0 1 17 15zM5 18h9M10 21h9"/>',
  phao: '<path d="M12 12V4M12 12l6-5M12 12l8 2M12 12l4 7M12 12l-4 7M12 12l-8 2M12 12L6 7"/><circle cx="12" cy="12" r="2"/>',
  doi: '<path d="M2 6l6 13 5-10 4 10 4-7"/><circle cx="21" cy="9" r="2"/>',
  mua: '<circle cx="6" cy="8" r="2.200"/><circle cx="13" cy="5" r="2.200"/><circle cx="18" cy="11" r="2.200"/><path d="M6 12v4M13 9v8M18 15v4M4 21h17"/>',
  bat: '<path d="M4 11c0 6 3 9 8 9s8-3 8-9M4 11l3 2M20 11l-3 2"/><circle cx="12" cy="8" r="3.500"/>'
};
export const hinhChieu = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${NET[k]}</svg>`;

export function bangTin({$, cam, van}) {
  const cu = {}, chu = (e, k, s) => { if (cu[k] !== s) { cu[k] = s; e.textContent = s; } }, kieu = (e, k, t, s) => { if (cu[k] !== s) { cu[k] = s; e.style[t] = s; } };
  const [s0, gio, s1] = $('bs-so').children, [mau, hop] = $('bs-mau').children, [thanh, giap] = hop.children, cho = $('bs-cho'), tay = $('bs-tay'), ai = $('bs-ai');
  const nutNhay = tay.querySelector('[data-n=nhay]'), con = $('nc-con'), vongLuc = $('nc-luc');
  cho.innerHTML = '<b></b><div><i></i><span><u></u></span></div>';
  const lop = (k, co) => { if (cu['l' + k] !== co) $('bs').classList.toggle(k, cu['l' + k] = co); };
  // ô chiêu: máy tính thì ở dưới màn hình, điện thoại thì là nút bấm
  const O = ['c0', 'c1', 'c2', 'bat'].map(n => cam ? tay.querySelector(`[data-n=${n}]`) : $('nc-chieu').querySelector(`[data-o=${n}]`));
  let loai = '', henBao = 0, tTrung = 9, tHuong = 9, goc = 0, tDau = 0;
  const veO = l => {
    loai = l;
    const L = [...CHIEU[l], {k: 'bat', n: 'Bắt còn', ta: 'Bấm đúng lúc còn bay tới'}];
    O.forEach((e, i) => {
      e.innerHTML = `${hinhChieu(L[i].k)}<u></u><b></b>${cam ? '' : `<kbd>${['1', '2', '3', 'E'][i]}</kbd><span>${L[i].n}</span>`}`;
      e.setAttribute('aria-label', L[i].n);
      for (const k of ['h', 'c', 's']) delete cu[k + i];
    });
    $('bs').dataset.doi = l;
  };
  const bao = (s, giay = 2.4) => {
    $('bs-bao').textContent = s;
    $('bs-bao').style.opacity = 1;
    $('bs-dich').style.opacity = 0; // chữ báo và mốc chỉ đường cùng ở phía trên, nhường nhau
    clearTimeout(henBao);
    henBao = setTimeout(() => { $('bs-bao').style.opacity = 0; $('bs-dich').style.opacity = 1; }, giay * 1000);
  };
  const the = r => { const b = document.createElement('span'); b.textContent = r.ten; b.dataset.d = r.doi; return b; };
  return {
    bao,
    trung(d) { tTrung = 0; $('bs-trung').className = d ? 'dau' : ''; },
    biBan(g) { goc = g; tHuong = 0; tDau = .5; },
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
    // tren: địch đang ở đúng tâm; san(i): báo chiêu thứ i vừa hồi xong
    ve(dt, tren, san) {
      const {toi: r, bo} = van, phut = s => `${Math.max(0, Math.ceil(s)) / 60 | 0}:${String(Math.max(0, Math.ceil(s)) % 60).padStart(2, '0')}`;
      if (loai != r.loai) veO(r.loai);
      chu(s0, 's0', `${DOI[0].n} ${van.con(0)}`);
      chu(s1, 's1', `${van.con(1)} ${DOI[1].n}`);
      chu(gio, 'g', bo.con == Infinity ? '' : phut(bo.con));
      const ngoai = r.chet < 0 && cachTam(r) > bo.r;
      chu($('bs-bo'), 'bo', ngoai ? `Ngoài vòng bo, vào trong ${Math.ceil(cachTam(r) - bo.r)} m` : bo.con == Infinity ? 'Đấu tới khi một đội hết người' : bo.thu ? 'Vòng bo đang thu' : 'Vòng bo sắp thu');
      if (cu.ngoai !== ngoai) $('bs-bo').classList.toggle('ngoai', cu.ngoai = ngoai);
      const c = r.xe;
      lop('lai', !!c && !r.ghe);
      lop('ngoi', !!c);
      lop('xem', r.chet >= 1.5);
      const gan = r.chet < 0 && van.pha == 'choi' ? c || van.xeGan(r) : null;
      if (cu.nx !== !gan) $('bs-xe').hidden = cu.nx = !gan;
      if (gan) chu($('bs-xe'), 'xe', (c ? 'Xuống xe' : `${gan.ghe[0] ? 'Ngồi cùng' : 'Lái'} ${XE[gan.k].n}`) + (cam ? '' : ' (F)'));
      if (cu.dg !== !c) tay.querySelector('[data-n=ghe]').hidden = cu.dg = !c;
      if (cu.co !== !c) cho.hidden = cu.co = !c;
      if (cam) chu(nutNhay, 'nhay', c ? 'Phanh' : 'Nhảy');
      if (c) {
        chu(cho.children[0], 'v', Math.round(Math.abs(c.v) * 3.6) + '');
        chu(cho.children[1].children[0], 'vt', `km/h, ${XE[c.k].n}`);
        kieu(cho.children[1].children[1].firstChild, 'vm', 'transform', `scaleX(${(c.mau / O_TO[c.k].mau).toFixed(2)})`);
      }
      chu(mau, 'mau', Math.ceil(r.mau) + '');
      kieu(thanh.firstChild, 'th', 'transform', `scaleX(${(r.mau / 100).toFixed(2)})`);
      kieu(giap.firstChild, 'gi', 'transform', `scaleX(${(r.giap / 100).toFixed(2)})`);
      if (cu.it !== r.mau < 35) $('bs-mau').classList.toggle('it', cu.it = r.mau < 35);
      // túi còn: mỗi quả một chấm
      const s = CON[r.loai], tk = `${r.loai}${r.dan}${r.nap >= 0}${r.lua}`;
      if (cu.tui !== tk) {
        cu.tui = tk;
        con.className = r.lua ? 'lua' : '';
        con.firstChild.textContent = r.nap >= 0 ? 'Đang lấy còn' : r.lua ? 'Còn Trả Lễ sẵn sàng' : s.n;
        con.lastChild.innerHTML = Array.from({length: s.tui}, (_, i) => `<i${i < r.dan ? '' : ' class="trong"'}></i>`).join('');
      }
      // ba chiêu và bắt còn
      O.forEach((e, i) => {
        const con_ = i < 3 ? r.chieu[i] : r.hoiBat, tong = i < 3 ? CHIEU[r.loai][i].hoi : BAT.hoi, k = Math.min(1, con_ / tong).toFixed(2);
        kieu(e.children[1], 'h' + i, 'transform', `scaleY(${k})`);
        chu(e.children[2], 'c' + i, con_ > .05 ? Math.ceil(con_) + '' : '');
        const xong = con_ <= 0 && !c;
        if (cu['s' + i] !== xong) {
          if (xong && cu['s' + i] === false && i < 3 && r.chet < 0) san?.(i);
          e.classList.toggle('san', cu['s' + i] = xong);
        }
      });
      // vòng tụ lực quanh tâm ngắm
      kieu(vongLuc, 'luc', 'opacity', r.luc > .02 && r.chet < 0 ? '1' : '0');
      kieu(vongLuc.firstElementChild.lastElementChild, 'luc2', 'strokeDashoffset', (100 - r.luc * 100).toFixed(0));
      if (cu.day !== r.luc >= 1) vongLuc.classList.toggle('day', cu.day = r.luc >= 1);
      const tr = !!tren && r.chet < 0;
      if (cu.tren !== tr) { $('bs-tam').classList.toggle('dich', cu.tren = tr); ai.hidden = !tr; }
      if (tr) {
        chu(ai.firstChild, 'ai', `${tren.ten}, ${Math.round(Math.hypot(tren.x - r.x, tren.z - r.z))} m`);
        kieu(ai.lastChild.firstChild, 'aim', 'transform', `scaleX(${Math.max(0, tren.mau / 100).toFixed(2)})`);
      }
      kieu($('bs-tam'), 'an', 'display', r.chet >= 0 ? 'none' : '');
      tTrung += dt;
      tHuong += dt;
      tDau = Math.max(0, tDau - dt);
      kieu($('bs-trung'), 'tr', 'opacity', Math.max(0, 1 - tTrung / .22).toFixed(2));
      kieu($('bs-huong'), 'hu', 'opacity', Math.max(0, 1 - tHuong / 1.2).toFixed(2));
      kieu($('bs-huong'), 'hg', 'transform', `rotate(${(goc - r.yaw).toFixed(2)}rad)`);
      kieu($('bs-dau'), 'da', 'opacity', Math.max(tDau, r.mau < 35 && r.chet < 0 ? .45 : 0).toFixed(2));
    },
    het(thang) {
      const {toi: r} = van, m = $('bs-het').querySelector('div');
      m.children[0].textContent = thang == 2 ? 'Hòa' : thang == r.doi ? 'Đội bạn thắng' : 'Đội bạn thua';
      m.children[1].textContent = `${thang == 2 ? 'Hai đội cùng hết người' : `${DOI[thang].n} còn ${van.con(thang)} người`} sau ${Math.floor(van.t / 60)} phút ${Math.floor(van.t % 60)} giây. ${DOI[0].n} hạ ${van.ha[0]}, ${DOI[1].n} hạ ${van.ha[1]}.`;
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
        h.insertCell().textContent = q.chet < 0 ? 'Còn trụ' : 'Bị loại';
      }
    }
  };
}
