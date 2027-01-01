// Cưỡi vật bay của anh hùng để đi nhanh trong xã: bấm một lần để lên, lần nữa để xuống.
// Đang cưỡi thì nút Nhảy đổi bay thấp hoặc bay cao qua mái nhà. Hình mượn ở race/skills/effects/ (kho hình: pool.js).
import {S} from '../race/skills/effects/toolkit.js';
import {HINH} from '../race/skills/effects/index.js';
import {BIEU_TUONG} from '../ui/icons/index.js';

export const TOC_CUOI = 24; // bay thấp, mét mỗi giây
export const TOC_BAY = 42; // bay cao
export const HE_NHANH = 1.6; // giữ Shift
export const BAY_CAO = 17; // cao hơn nhà ba tầng và ngọn cây
export const QUA_NHA = 13; // từ độ cao này thì không vướng nhà, cây, sông
const RA = 1.35; // trận pháp dưới chân lúc gọi vật cưỡi, giây
const XA = 90; // người ở xa hơn thì không vẽ vật cưỡi
const TAT = .45; // vật cưỡi mờ đi khi xuống

export function vatCuoi(game) {
  const {layHinh, catHinh, $} = game;
  const tt = new Map(); // người → {c, t0, xuong, anh, ra, chay}
  const bo = (w, L = ['ra', 'chay']) => { for (const k of L) if (w[k]) { catHinh(w[k]); w[k] = null; } };
  const quen = q => {
    const w = tt.get(q);
    if (w)
      bo(w);
    tt.delete(q);
  };
  const cuoi = (q, anh, bat) => {
    const w = tt.get(q);
    if (bat && (!w || w.xuong)) {
      quen(q);
      tt.set(q, {c: anh.chieu[2], anh, t0: game.tg, xuong: 0, ra: null, chay: null});
    } else if (!bat && w && !w.xuong)
      w.xuong = game.tg;
  };
  const dat = (h, x, y, z, huong) => {
    h.G.position.set(x, y + .04, z);
    h.G.rotation.set(0, huong - Math.PI / 2, 0);
    h.G.visible = true;
  };

  // Vẽ vật cưỡi của một người; gọi trước khi đặt dáng. r là hình nhân vật, d là khoảng cách tới máy quay
  const veNguoi = (q, r, anh, d) => {
    let w = tt.get(q);
    r.nangY = 0;
    r.dangC = '';
    r.ra = null;
    if (!w)
      return;
    if (w.anh != anh) { // vừa đổi anh hùng: đổi sang con mới
      const dangCuoi = !w.xuong;
      quen(q);
      if (!dangCuoi)
        return;
      cuoi(q, anh, true);
      w = tt.get(q);
    }
    const t = game.tg, gan = d < XA, x = t - w.t0, k = S(x, 0, .3) * (w.xuong ? 1 - S(t - w.xuong, 0, TAT) : 1);
    if (w.xuong && t - w.xuong > TAT)
      return quen(q);
    if (!gan)
      return bo(w);
    const y = q.y + (q.bay || 0), H = HINH[w.c.id];
    if (x < RA) {
      w.ra ??= layHinh(w.c, 'ra');
      dat(w.ra, q.x, y, q.z, r.gH);
      w.ra.ve(x);
    } else
      bo(w, ['ra']);
    w.chay ??= layHinh(w.c, 'chay');
    dat(w.chay, q.x, y, q.z, r.gH);
    w.chay.ve(x, k, r);
    r.nangY = H.nhac?.(x, k) ?? 0;
    r.dangC = k > .5 ? H.dang ?? '' : '';
  };

  // ---- nút Bay
  const nut = $('xa-bay');
  let anhNut = null, bam = null, chuNhay = '';
  nut.addEventListener('pointerdown', e => {
    e.preventDefault();
    bam?.();
  });
  nut.addEventListener('click', e => { if (!e.detail) bam?.(); }); // bàn phím hoặc trình đọc màn hình thì không có pointerdown
  const veNut = (anh, dangCuoi, dangCao) => {
    const chu = !dangCuoi ? 'Nhảy' : dangCao ? 'Bay thấp' : 'Bay cao';
    if (chu != chuNhay)
      $('xa-nhay').textContent = chuNhay = chu;
    if (anh != anhNut) {
      anhNut = anh;
      const c = anh.chieu[2];
      document.body.style.setProperty('--anh', anh.mau);
      nut.querySelector('img').src = BIEU_TUONG[c.id];
      nut.setAttribute('aria-label', `${c.ten}: ${c.ta}, bấm lần nữa để xuống`);
    }
    if (nut.getAttribute('aria-pressed') != String(dangCuoi)) {
      nut.setAttribute('aria-pressed', dangCuoi);
      nut.querySelector('b').textContent = dangCuoi ? 'Xuống' : 'Bay';
    }
  };
  const tieng = (a = game.me.anh) => game.tiengChieu(a, a.chieu[2], .8, 0);

  return {cuoi, veNguoi, quen, veNut, tieng, khiBam: f => { bam = f; }};
}
