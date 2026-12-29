// Chiêu khi đi lại trong xã: không hồi chiêu, không trúng ai, chỉ để ngắm và để đi cho nhanh.
//   chiêu 1, 2   hiện hình chiêu ngay trước mặt
//   chiêu 3      cưỡi vật bay của anh hùng, bấm lần nữa thì xuống. Đang cưỡi: Nhảy để đổi bay thấp hoặc bay cao qua mái nhà
// Dùng lại hình trong race/skills/effects/ (kho hình: pool.js).
import {KIEU} from '../data/heroes.js';
import {S} from '../race/skills/effects/toolkit.js';
import {HINH} from '../race/skills/effects/index.js';
import {BIEU_TUONG} from '../ui/icons/index.js';

export const TOC_CUOI = 24; // bay thấp, mét mỗi giây
export const TOC_BAY = 42; // bay cao
export const HE_NHANH = 1.6; // giữ Shift
export const BAY_CAO = 17; // cao hơn nhà ba tầng và ngọn cây
export const QUA_NHA = 13; // từ độ cao này thì không vướng nhà, cây, sông
const TRUOC_MAT = {duoi: 9, mua: 11, bay: 8, vong: 0}; // chiêu rơi cách người chừng này mét
const TOI_DA = 4; // mỗi người nhiều nhất bấy nhiêu chiêu cùng lúc
const RA = 1.35; // trận pháp dưới chân lúc ra chiêu, giây
const XA = 90; // người ở xa hơn thì không vẽ chiêu
const TAT = .45; // vật cưỡi mờ đi khi xuống

export function chieuXa(game, {nen}) {
  const {layHinh, catHinh, tayChieu, keu, $} = game;
  const tt = new Map(); // người → {don: [], cuoi, het, anh}
  const cua = q => tt.get(q) || tt.set(q, {don: [], cuoi: null, anh: null}).get(q);
  const cao = (x, z, y) => nen.cao(x, z) ?? y;

  const bo = (q, L = ['ra', 'don']) => { for (const k of L) if (q[k]) { catHinh(q[k]); q[k] = null; } };
  const boCuoi = s => { if (s.cuoi) bo(s.cuoi, ['ra', 'chay']); s.cuoi = null; };
  const quen = q => {
    const s = tt.get(q);
    if (!s)
      return;
    s.don.forEach(d => bo(d));
    boCuoi(s);
    tt.delete(q);
  };

  // q: {x, y, z, huong}; i: 0 hoặc 1
  const tung = (q, anh, i) => {
    const s = cua(q), c = anh.chieu[i], k = KIEU[c.kieu], xa = TRUOC_MAT[c.kieu];
    if (s.don.length >= TOI_DA)
      bo(s.don.shift());
    const x = q.x + Math.sin(q.huong) * xa, z = q.z + Math.cos(q.huong) * xa;
    const e = {kieu: c.kieu, k};
    if (c.kieu == 'duoi')
      e.no = k.bao + k.bay;
    else
      e.het = k.bao + (c.kieu == 'vong' ? k.tam / k.lan : Math.min(k.giay, 4));
    s.don.push({c, e, t0: game.tg, huong: q.huong, x, y: cao(x, z, q.y), z, x0: q.x, y0: q.y + (q.bay || 0), z0: q.z, ra: null, don: null});
  };
  const cuoi = (q, anh, bat) => {
    const s = cua(q);
    if (bat && (!s.cuoi || s.cuoi.xuong)) {
      boCuoi(s);
      s.cuoi = {c: anh.chieu[2], t0: game.tg, xuong: 0, ra: null, chay: null};
    } else if (!bat && s.cuoi && !s.cuoi.xuong)
      s.cuoi.xuong = game.tg;
  };

  const dat = (h, x, y, z, huong) => {
    h.G.position.set(x, y + .04, z);
    h.G.rotation.set(0, huong - Math.PI / 2, 0);
    h.G.visible = true;
  };

  // Vẽ chiêu của một người; gọi trước khi đặt dáng. r là hình nhân vật
  const veNguoi = (q, r, anh, d) => {
    const s = tt.get(q), t = game.tg;
    r.nangY = 0;
    r.dangC = '';
    r.ra = null;
    if (!s)
      return;
    if (s.anh != anh) { // vừa đổi anh hùng: bỏ hình cũ, vật cưỡi thì đổi sang con mới
      const dangCuoi = s.cuoi && !s.cuoi.xuong;
      s.don.forEach(x => bo(x));
      s.don = s.anh ? [] : s.don;
      if (s.anh && dangCuoi) {
        boCuoi(s);
        cuoi(q, anh, true);
      }
      s.anh = anh;
    }
    const gan = d < XA;
    s.don = s.don.filter(o => {
      const x = t - o.t0, het = Math.max(RA, (o.e.no ?? o.e.het) + .5);
      if (x > het) {
        bo(o);
        return false;
      }
      if (!gan) {
        bo(o);
        return true;
      }
      if (x < RA) {
        o.ra ??= layHinh(o.c, 'ra');
        dat(o.ra, o.x0, o.y0, o.z0, o.huong);
        o.ra.ve(x);
      } else
        bo(o, ['ra']);
      o.don ??= layHinh(o.c, 'don');
      dat(o.don, o.x, o.y, o.z, o.huong);
      let v;
      if (o.e.kieu == 'duoi') { // phóng từ tay người ra chiêu
        o.don.G.updateMatrixWorld(true);
        const A = o.don.G.worldToLocal(r.o.g.position.clone().set(o.x0, o.y0 + 1.1, o.z0));
        v = {A, D: A.length()};
      }
      o.don.ve(x, o.e, v);
      if (x < .75)
        r.ra = {t0: game.tDua - x, c: o.c};
      return true;
    });
    const w = s.cuoi;
    if (!w)
      return;
    const x = t - w.t0, k = S(x, 0, .3) * (w.xuong ? 1 - S(t - w.xuong, 0, TAT) : 1);
    if (w.xuong && t - w.xuong > TAT || !gan) {
      if (gan)
        s.cuoi = null;
      bo(w, ['ra', 'chay']);
      return;
    }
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

  // ---- ba nút
  const nut = [...document.querySelectorAll('#xa-chieu button')];
  let anhNut = null, bamNut = null, chuNhay = '';
  nut.forEach((b, i) => b.addEventListener('pointerdown', e => {
    e.preventDefault();
    bamNut?.(i);
  }));
  // bàn phím hoặc trình đọc màn hình bấm nút thì không có pointerdown
  nut.forEach((b, i) => b.addEventListener('click', e => { if (!e.detail) bamNut?.(i); }));
  const veNut = (anh, dangCuoi, dangCao) => {
    const chu = !dangCuoi ? 'Nhảy' : dangCao ? 'Bay thấp' : 'Bay cao';
    if (chu != chuNhay)
      $('xa-nhay').textContent = chuNhay = chu;
    if (anh != anhNut) {
      anhNut = anh;
      document.body.style.setProperty('--anh', anh.mau);
      nut.forEach((b, i) => {
        const c = anh.chieu[i];
        b.querySelector('img').src = BIEU_TUONG[c.id];
        b.querySelector('b').textContent = i == 2 ? 'Bay' : c.ten;
        b.setAttribute('aria-label', i == 2 ? `${c.ten}: ${c.ta}, bấm lần nữa để xuống` : `${c.ten}: ${c.ta}`);
      });
    }
    if (nut[2].getAttribute('aria-pressed') != String(dangCuoi)) {
      nut[2].setAttribute('aria-pressed', dangCuoi);
      nut[2].querySelector('b').textContent = dangCuoi ? 'Xuống' : 'Bay';
    }
  };
  const tieng = i => i == 2 ? keu(420, .35, 'triangle', .08, 1100) : keu(760, .25, 'triangle', .07, 1100);

  return {tung, cuoi, veNguoi, quen, veNut, tieng, tayChieu, khiBam: f => { bamNut = f; }, boHet: () => { for (const q of [...tt.keys()]) quen(q); }};
}
