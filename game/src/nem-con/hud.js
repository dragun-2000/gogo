// Bảng thông tin của ném còn: phần chung với đấu súng ở ../shooter/hud-common.js, ở đây chỉ có túi còn, ba chiêu, bắt còn và vòng tụ lực
import {BAT, CHIEU, CON, DOI} from './rules.js';
import {bangChung} from '../shooter/hud-common.js';
import {hinh, themHinh} from '../shooter/icons.js';

// hình nhỏ của từng chiêu, vẽ bằng nét. Tên có chữ `c-` đằng trước cho khỏi trùng biểu tượng chung
themHinh({
  'c-gio': '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.4 2.4 0 1 1-2.4 2.4"/>',
  'c-sen': '<path d="M12 20c-5 0-8-3-9-8 3 0 5 1 6 3-1-4 0-8 3-11 3 3 4 7 3 11 1-2 3-3 6-3-1 5-4 8-9 8z"/>',
  'c-suong': '<path d="M6 15a4 4 0 0 1 1-7.800a5 5 0 0 1 9.600 1.200A3.500 3.500 0 0 1 17 15zM5 18h9M10 21h9"/>',
  'c-phao': '<path d="M12 12V4M12 12l6-5M12 12l8 2M12 12l4 7M12 12l-4 7M12 12l-8 2M12 12L6 7"/><circle cx="12" cy="12" r="2"/>',
  'c-doi': '<path d="M2 6l6 13 5-10 4 10 4-7"/><circle cx="21" cy="9" r="2"/>',
  'c-mua': '<circle cx="6" cy="8" r="2.200"/><circle cx="13" cy="5" r="2.200"/><circle cx="18" cy="11" r="2.200"/><path d="M6 12v4M13 9v8M18 15v4M4 21h17"/>',
  'c-bat': '<path d="M4 11c0 6 3 9 8 9s8-3 8-9M4 11l3 2M20 11l-3 2"/><circle cx="12" cy="8" r="3.500"/>',
  'c-con': '<circle cx="9" cy="9" r="5.500"/><path d="M5.200 5.200l7.600 7.600M9 3.500c2.500 3 2.500 8 0 11M13 13l3 2.500M15.500 13.500c1 3 3 3 5.500 3M14.500 14.500c2.500 1 2.500 3.500 3 6M14 14c.5 3-.5 4.500-1 7"/>',
  'c-luc': '<circle cx="12" cy="12" r="2.500"/><path d="M12 5a7 7 0 1 1-7 7M12 1.500a10.500 10.500 0 0 1 10.500 10.500M8.500 2.500L12 5 8.800 8"/>'
});
export const hinhChieu = k => hinh('c-' + k);

const BIEU = {...Object.fromEntries(Object.values(CHIEU).flat().map(c => [c.n, 'c-' + c.k])), ...Object.fromEntries(Object.values(CON).map(c => [c.n, 'c-con'])), 'Còn Trả Lễ': 'c-con'};

export function bangTin({$, cam, van}) {
  const B = bangChung({$, cam, van, doi: DOI, bieu: t => BIEU[t], thua: 'Đã bị loại'}), {cu, chu, kieu} = B, tay = $('bs-tay'), ai = $('bs-ai'), con = $('nc-con'), vongLuc = $('nc-luc');
  // ô chiêu: máy tính thì ở dưới màn hình, điện thoại thì là nút bấm
  const O = ['c0', 'c1', 'c2', 'bat'].map(n => cam ? tay.querySelector(`[data-n=${n}]`) : $('nc-chieu').querySelector(`[data-o=${n}]`));
  let loai = '';
  const veO = l => {
    loai = l;
    const L = [...CHIEU[l], {k: 'bat', n: 'Bắt còn'}];
    O.forEach((e, i) => {
      e.innerHTML = `${hinhChieu(L[i].k)}<u></u><b></b>${cam ? '' : `<kbd>${['1', '2', '3', 'E'][i]}</kbd><span>${L[i].n}</span>`}`;
      e.setAttribute('aria-label', L[i].n);
      for (const k of ['h', 'c', 's']) delete cu[k + i];
    });
    $('bs').dataset.doi = l;
  };
  return {
    ...B,
    // tren: địch đang ở đúng tâm; san(i): báo chiêu thứ i vừa hồi xong
    ve(dt, tren, san) {
      const {toi: r} = van, c = r.xe;
      if (loai != r.loai) veO(r.loai);
      B.ve(dt);
      // túi còn: mỗi quả một chấm; đang lấy còn thì chạy vạch vàng
      const s = CON[r.loai], tk = `${r.loai}${r.dan}${r.lua}`;
      if (cu.tui !== tk) {
        cu.tui = tk;
        con.className = r.lua ? 'lua' : '';
        con.setAttribute('aria-label', `Còn ${r.dan} quả` + (r.lua ? ', Còn Trả Lễ sẵn sàng' : ''));
        con.firstElementChild.innerHTML = Array.from({length: s.tui}, (_, i) => `<i${i < r.dan ? '' : ' class="trong"'}></i>`).join('');
      }
      kieu(con.lastElementChild, 'nap', 'transform', `scaleX(${Math.max(0, r.nap).toFixed(2)})`);
      // ba chiêu và bắt còn
      O.forEach((e, i) => {
        const con_ = i < 3 ? r.chieu[i] : r.hoiBat, tong = i < 3 ? CHIEU[r.loai][i].hoi : BAT.hoi, k = Math.min(1, con_ / tong).toFixed(2);
        kieu(e.children[1], 'h' + i, 'transform', `scaleY(${k})`);
        chu(e.children[2], 'c' + i, con_ > .05 ? Math.ceil(con_) + '' : '');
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
    }
  };
}
