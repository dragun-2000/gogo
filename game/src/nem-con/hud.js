// Bảng thông tin của ném còn: phần chung với đấu súng ở ../shooter/hud-common.js, ở đây có túi còn, ba chiêu, bắt còn, đồ nghề, gió và thanh dồn lực
import {BAT, DO, DOI, NV, gocNem} from './rules.js';
import {bangChung} from '../shooter/hud-common.js';
import {hinh, themHinh} from '../shooter/icons.js';
import {GIAP, giapCua, matThu} from './zodiac.js';

// hình nhỏ của từng chiêu, vẽ bằng nét. Tên có chữ `c-` đằng trước cho khỏi trùng biểu tượng chung
themHinh({
  'c-gio': '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.4 2.4 0 1 1-2.4 2.4"/>',
  'c-sen': '<path d="M12 20c-5 0-8-3-9-8 3 0 5 1 6 3-1-4 0-8 3-11 3 3 4 7 3 11 1-2 3-3 6-3-1 5-4 8-9 8z"/>',
  'c-phao': '<path d="M12 12V4M12 12l6-5M12 12l8 2M12 12l4 7M12 12l-4 7M12 12l-8 2M12 12L6 7"/><circle cx="12" cy="12" r="2"/>',
  'c-doi': '<path d="M2 6l6 13 5-10 4 10 4-7"/><circle cx="21" cy="9" r="2"/>',
  'c-lua': '<path d="M12 22c-4.500 0-7-2.800-7-6.500C5 11 9 9.500 9 4c3 1.500 4.500 4 4.500 6.500 1-.5 1.500-1.500 1.500-3 2.500 2 4 4.800 4 8 0 3.700-2.500 6.500-7 6.500z"/>',
  'c-sao': '<circle cx="16" cy="16" r="5"/><path d="M12 12L3 3M15 10.500L9 4M10.500 15L4 9"/>',
  'c-chum': '<circle cx="5" cy="14" r="3"/><circle cx="12" cy="8" r="3"/><circle cx="19" cy="14" r="3"/>',
  'c-bun': '<path d="M2 17c3-3 5 1 8 0s4-3 7-1 5 0 5 0M4 21h15M12 3c-2.500 3.500-3.500 5-3.500 7a3.500 3.500 0 0 0 7 0c0-2-1-3.500-3.500-7z"/>',
  'c-song': '<path d="M2 18c4 0 3-11 10-11 4 0 6 3 5 6-1-1.500-3-2-4-.5-1.500 2.500 1 5.500 9 5.500M2 21.500h20"/>',
  'c-min': '<circle cx="12" cy="14" r="6"/><path d="M12 8V4M6 10L3 8M18 10l3-2M3 21h18M10 14h4"/>',
  'c-trong': '<ellipse cx="12" cy="7" rx="8" ry="3.500"/><path d="M4 7v9c0 2 3.600 3.500 8 3.500s8-1.500 8-3.500V7M6 11l6 3 6-3"/>',
  'c-thuoc': '<path d="M4 20C4 9 10 4 20 4c0 10-5 16-16 16zM4 20L14 10M15 14v6M12 17h6"/>',
  'c-hoa': '<circle cx="12" cy="9" r="2.200"/><path d="M12 6.800c-3-5 3-5 0 0zM14 8c5-3 5 3 0 2M10 8c-5-3-5 3 0 2M11 11c-4 4 2 4 1 .2M13 11c4 4-2 4-1 .2M12 14v8"/>',
  'c-long': '<path d="M2 13C3 7 7 4 12 4s9 3 10 9zM12 13v7a2 2 0 0 0 4 0M12 4V2M8 13c0-4 1.500-7 4-9 2.500 2 4 5 4 9"/>',
  'c-cuoi': '<circle cx="17" cy="7" r="3.500"/><path d="M3 20c2-7 5-10 10-11M3 13c1.500-2 3-3.500 5-4.500M9 20c1-3 2-5 4-6.500"/>',
  'c-dup': '<circle cx="8" cy="9" r="4.500"/><circle cx="16" cy="15" r="4.500"/>',
  'c-vang': '<path d="M2 11c2 7 5 9 10 9s8-2 10-9c-3 1-5 1-6.500 0C15 7.500 13.800 6 12 6s-3 1.500-3.500 5C7 12 5 12 2 11zM8.500 11c1 1.500 6 1.500 7 0"/>',
  'c-nang': '<path d="M12 3a9 9 0 1 0 9 9M12 7v5l3.500 2M15 3l6 6M21 3l-6 6"/>',
  'c-phi': '<path d="M5 4l8 8-8 8M12 4l8 8-8 8"/>',
  'c-vo': '<path d="M7 20C3 15 4 4 12 4s9 11 5 16h-3c3-5 3-12-2-12s-5 7-2 12z"/>',
  'c-sua': '<path d="M3 9v6h4l5 4V5L7 9zM15.500 9c1.500 2 1.500 4 0 6M18.500 6c3 4 3 8 0 12"/>',
  'c-giu': '<path d="M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5zM8 13l4-4 4 4M9.500 12v4h5v-4"/>',
  'c-keo': '<circle cx="12" cy="12" r="4.500"/><path d="M8.500 9L3 6v5zM15.500 15l5.500 3v-5zM10 12c1-1.500 3-1.500 4 0"/>',
  'c-mam': '<path d="M2 15h20c-1 3-4 5-10 5S3 18 2 15zM5 15c0-4 3-6 7-6s7 2 7 6M12 9V7M8 5c-1-1 1-2 0-3M16 5c-1-1 1-2 0-3"/>',
  'c-ba': '<circle cx="6" cy="17" r="3"/><circle cx="12" cy="7" r="3"/><circle cx="18" cy="17" r="3"/>',
  'c-to': '<circle cx="12" cy="12" r="5"/><path d="M4 4l3 3M20 4l-3 3M4 20l3-3M20 20l-3-3"/>',
  'c-banh': '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/>',
  'c-dieu': '<path d="M12 2l7 8-7 8-7-8zM12 2v16M5 10h14M12 18c-3 2 2 2-1 4"/>',
  'c-tui': '<path d="M6 9h12l2 12H4zM9 9V6a3 3 0 0 1 6 0v3"/>',
  'c-bong': '<path d="M3 20C6 2 17 2 20 15M16 12l4 4 2.500-5"/>',
  'c-bat': '<path d="M4 11c0 6 3 9 8 9s8-3 8-9M4 11l3 2M20 11l-3 2"/><circle cx="12" cy="8" r="3.500"/>',
  'c-con': '<circle cx="9" cy="9" r="5.500"/><path d="M5.200 5.200l7.600 7.600M9 3.500c2.500 3 2.500 8 0 11M13 13l3 2.500M15.500 13.500c1 3 3 3 5.500 3M14.500 14.500c2.500 1 2.500 3.500 3 6M14 14c.5 3-.5 4.500-1 7"/>',
  'c-luc': '<circle cx="12" cy="12" r="2.500"/><path d="M12 5a7 7 0 1 1-7 7M12 1.500a10.500 10.500 0 0 1 10.500 10.500M8.500 2.500L12 5 8.800 8"/>'
});
// linh thú: dùng luôn mặt con vật của con giáp đó
themHinh(Object.fromEntries(Object.values(NV).map(v => ['c-' + v.chieu[2].k, `<g fill="currentColor" stroke="none" fill-rule="evenodd"><path d="${GIAP[v.giap].than}"/><path d="${GIAP[v.giap].net}" fill="#15131c"/></g>`])));
export const hinhChieu = k => hinh('c-' + k);

const BIEU = {...Object.fromEntries(Object.values(NV).flatMap(v => [...v.chieu.map(c => [c.n, 'c-' + c.k]), [v.con.n, 'c-con']])), 'Còn Trả Lễ': 'c-con'};

export function bangTin({$, cam, van}) {
  const B = bangChung({$, cam, van, doi: DOI, bieu: t => BIEU[t], thua: 'Đã bị loại'}), {cu, chu, kieu} = B, tay = $('bs-tay'), ai = $('bs-ai'), con = $('nc-con'), vongLuc = $('nc-luc');
  // ô chiêu: máy tính thì ở dưới màn hình, điện thoại thì là nút bấm
  const O = ['c0', 'c1', 'c2', 'bat', 'do'].map(n => cam ? tay.querySelector(`[data-n=${n}]`) : $('nc-chieu').querySelector(`[data-o=${n}]`));
  const gio = $('nc-gio'), laGio = gio.firstElementChild;
  let loai = '';
  // r: người đang chơi; gọi lại khi đổi nhân vật hay đổi món đồ nghề
  const veO = (r, l) => {
    loai = l;
    const L = [...NV[r.nv].chieu, {k: 'bat', n: 'Bắt còn'}, r.do ? {k: r.do, n: DO[r.do].n} : {k: 'tui', n: 'Đồ nghề'}];
    const g = giapCua(r);
    $('bs').style.setProperty('--cg', g.mau);
    $('bs').style.setProperty('--cg2', g.toi);
    O.forEach((e, i) => {
      e.innerHTML = `${hinhChieu(L[i].k)}<u></u><b></b>${cam ? '' : `<kbd>${['1', '2', '3', 'E', 'G'][i]}</kbd><span>${L[i].n}</span>`}${i < 3 ? matThu(NV[r.nv].giap) : ''}`;
      e.classList.toggle('chieu', i < 3);
      e.setAttribute('aria-label', L[i].n);
      for (const k of ['h', 'c', 's']) delete cu[k + i];
    });
    $('bs').dataset.doi = r.loai;
  };
  // thẻ "ai vừa ra chiêu gì": mặt thú, tên người, tên chiêu, viền màu đội. Cùng một chiêu thì dùng lại thẻ cũ
  const the = [], hopThe = $('nc-ai');
  const baoChieu = (r, ten, trung = false) => {
    let o = the.find(q => q.r == r && q.ten == ten);
    if (!o) {
      if (the.length > 2) the.shift().e.remove();
      const e = document.createElement('p');
      e.innerHTML = `${matThu(NV[r.nv].giap)}<b></b><span></span>`;
      e.children[1].textContent = r.ten;
      e.children[2].textContent = ten;
      e.dataset.d = r.doi;
      e.style.setProperty('--c', giapCua(r).mau);
      hopThe.append(e);
      the.push(o = {r, ten, e, t: 0});
    }
    o.t = trung ? 2.6 : 2.2;
    if (trung && !o.trung) { o.trung = true; o.e.classList.add('trung'); o.e.children[2].textContent = ten + ' trúng bạn'; }
  };
  return {
    ...B,
    baoChieu,
    donThe() { for (const o of the) o.e.remove(); the.length = 0; },
    // tren: địch đang ở đúng tâm; san(i): báo chiêu thứ i vừa hồi xong
    ve(dt, tren, san) {
      const {toi: r} = van, c = r.xe, l = r.loai + r.nv + r.do;
      if (loai != l) veO(r, l);
      B.ve(dt);
      for (let i = the.length; i--;) if ((the[i].t -= dt) <= 0) { the[i].e.remove(); the.splice(i, 1); }
      // túi còn: mỗi quả một chấm; đang lấy còn thì chạy vạch vàng
      const s = NV[r.nv].con, tk = `${r.loai}${r.nv}${r.dan}${r.lua}${r.sap}`;
      if (cu.tui !== tk) {
        cu.tui = tk;
        con.className = r.lua || r.sap ? 'lua' : '';
        con.setAttribute('aria-label', `Còn ${r.dan} quả` + (r.lua ? ', Còn Trả Lễ sẵn sàng' : ''));
        con.firstElementChild.innerHTML = Array.from({length: s.tui}, (_, i) => `<i${i < r.dan ? '' : ' class="trong"'}></i>`).join('');
      }
      kieu(con.lastElementChild, 'nap', 'transform', `scaleX(${Math.max(0, r.nap).toFixed(2)})`);
      // ba chiêu và bắt còn
      O.forEach((e, i) => {
        const con_ = i < 2 ? r.chieu[i] : i == 2 ? 100 - r.hung : i == 3 ? r.hoiBat : r.do ? 0 : 1, tong = i < 2 ? NV[r.nv].chieu[i].hoi : i == 2 ? 100 : i == 3 ? BAT.hoi : 1, k = Math.min(1, con_ / tong).toFixed(2); // chiêu lớn đầy dần theo hứng
        kieu(e.children[1], 'h' + i, 'transform', `scaleY(${k})`);
        chu(e.children[2], 'c' + i, i < 4 && con_ > .05 ? i == 2 ? Math.floor(r.hung) + '%' : Math.ceil(con_) + '' : '');
        const xong = con_ <= 0 && !c;
        if (cu['s' + i] !== xong) {
          if (xong && cu['s' + i] === false && r.chet < 0) {
            if (i < 3) san?.(i);
            e.classList.remove('vua');
            void e.offsetWidth;
            e.classList.add('vua');
          }
          e.classList.toggle('san', cu['s' + i] = xong);
        }
      });
      // gió: mũi tên theo hướng nhìn, màu cho biết do đội nào gọi
      const g = van.gio, kg = `${g.cap}${g.doi}`;
      if (cu.gio !== kg) {
        cu.gio = kg;
        gio.lastElementChild.textContent = g.cap ? `Gió ${g.cap}` : 'Lặng gió';
        gio.className = g.doi == null ? '' : g.doi == r.doi ? 'ta' : 'dich';
      }
      kieu(laGio, 'gh', 'opacity', g.cap ? '1' : '.25');
      if (g.cap) kieu(laGio, 'gx', 'transform', `rotate(${(r.yaw - Math.atan2(g.x, g.z)).toFixed(2)}rad)`);
      // thanh dồn lực
      kieu(vongLuc, 'luc', 'opacity', r.luc > .02 && r.chet < 0 ? '1' : '0');
      kieu(vongLuc.firstElementChild, 'luc2', 'transform', `scaleX(${r.luc.toFixed(3)})`);
      kieu(vongLuc.lastElementChild, 'luc3', 'left', `${((r.lucTruoc ?? -1) * 100).toFixed(1)}%`);
      const dang = r.luc > .02 && r.chet < 0, oGoc = $('nc-goc');
      kieu(oGoc, 'goc', 'opacity', dang ? '1' : '0');
      if (dang) chu(oGoc, 'gocn', `Góc ${Math.round(gocNem(r) * 57.3)}°, lực ${Math.round(r.luc * 100)}`);
      if (cu.day !== r.luc >= 1) vongLuc.classList.toggle('day', cu.day = r.luc >= 1);
      const tr = !!tren && r.chet < 0;
      if (cu.tren !== tr) { $('bs-tam').classList.toggle('dich', cu.tren = tr); ai.hidden = !tr; }
      if (tr) {
        if (cu.aig !== tren.nv) { cu.aig = tren.nv; ai.children[1].innerHTML = matThu(NV[tren.nv].giap); }
        chu(ai.firstChild, 'ai', `${NV[tren.nv].n}, ${Math.round(Math.hypot(tren.x - r.x, tren.z - r.z))} m`);
        kieu(ai.lastChild.firstChild, 'aim', 'transform', `scaleX(${Math.max(0, tren.mau / tren.mauToi).toFixed(2)})`);
      }
    }
  };
}
