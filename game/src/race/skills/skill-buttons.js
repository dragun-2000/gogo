// Ba nút chiêu và phần chọn anh hùng trong menu
import {ANH_HUNG, KIEU, LOAI_CHIEU} from '../../data/heroes.js';
import {BIEU_TUONG} from '../../ui/icons/index.js';
import {CHAN_DUNG} from '../../ui/portraits/index.js';


export function nutChieu(game) {
  const {$, me, nho, ganAnhHung} = game;
  const nutC = [...document.querySelectorAll('#chieu button')];

  const veNut = () => {
    if (game.pha == 'menu')
      return;
    nutC.forEach((b, i) => {
      const c = me.anh.chieu[i],
        cd = Math.max(0, me.cd[i] - game.tDua),
        p = Math.min(1, cd / LOAI_CHIEU[c.loai].hoi),
        s = cd > 0 ? Math.ceil(cd) + '' : '',
        muc = game.trongTam(me, i).length > 0,
        k = Math.round(p * 60) + ',' + s + muc;
      if (b._k == k)
        return;
      b._k = k;
      b.style.setProperty('--p', p);
      b.classList.toggle('cho', cd > 0);
      b.classList.toggle('muc', muc);
      b.querySelector('u').textContent = s;
    });
  };

  const hoa = s => s[0].toUpperCase() + s.slice(1);
  const moTa = c => {
    const L = LOAI_CHIEU[c.loai];
    if (c.loai == 'nhanh')
      return `${hoa(c.ta)}. Bạn nhanh thêm ${Math.round((L.he - 1) * 100)}% trong ${L.giay} giây, đang bị chậm thì hết chậm.`;
    const k = KIEU[c.kieu];
    return `${hoa(c.ta)}. ${hoa(c.loai == 'giu' ? `người gần bạn nhất trong ${k.tam} m, trước hay sau,` : k.ai)} ${c.loai == 'giu' ? 'đứng yên' : `chậm ${Math.round((1 - L.he) * 100)}%`} ${String(L.giay).replace('.', ',')} giây. ${k.ne ? `Muốn thoát phải ${k.ne}` : 'Đã nhắm là trúng, chỉ khiên chắn được'}.${c.loai == 'cham' ? ' Không có ai trong phạm vi thì chiêu rơi trước mặt người gần nhất.' : ''}`;
  };

  // màn chính chỉ cần nhìn là hiểu; phòng đua và màn tạo nhân vật của bản web thì nói đủ
  const gonTa = c => {
    const L = LOAI_CHIEU[c.loai], g = String(L.giay).replace('.', ',') + ' giây';
    return c.loai == 'nhanh' ? `Nhanh thêm ${Math.round((L.he - 1) * 100)}%, ${g}` : c.loai == 'giu' ? `Trói người gần nhất ${g}` : `Chậm ${Math.round((1 - L.he) * 100)}%, ${g}`;
  };

  const chonAnhHung = id => {
    const a = ANH_HUNG.find(q => q.id == id) || ANH_HUNG[0];
    ganAnhHung(me, a);
    nho.set('nv', a.id);
    document.body.style.setProperty('--anh', a.mau);
    for (const b of $('anh').querySelectorAll('button'))
      b.setAttribute('aria-pressed', b.dataset.nv == a.id);
    $('mtc').textContent = '';
    a.chieu.forEach((c, i) => {
      nutC[i].querySelector('b').textContent = c.ten;
      nutC[i].querySelector('img').src = BIEU_TUONG[c.id];
      nutC[i].setAttribute('aria-label', `${c.ten}, ${LOAI_CHIEU[c.loai].ten.toLowerCase()}`);
      const e = document.createElement('div'), b = document.createElement('b'), l = document.createElement('small'), h = new Image(), p = document.createElement('p');
      h.src = BIEU_TUONG[c.id];
      h.alt = '';
      b.textContent = c.ten;
      l.textContent = `${LOAI_CHIEU[c.loai].ten}, hồi ${LOAI_CHIEU[c.loai].hoi} giây`;
      p.textContent = game.khach ? moTa(c) : gonTa(c);
      e.title = game.khach ? '' : moTa(c);
      e.className = c.loai;
      e.append(h, b, l, p);
      $('mtc').append(e);
    });
  };

  for (const a of ANH_HUNG) {
    const b = document.createElement('button');
    b.dataset.nv = a.id;
    b.type = 'button';
    const h = new Image(), t = document.createElement('b');
    h.src = CHAN_DUNG[a.id];
    h.alt = '';
    t.textContent = a.ten;
    b.append(h, t);
    b.style.setProperty('--m', a.mau);
    b.style.setProperty('--s', a.sang);
    b.onclick = () => chonAnhHung(a.id);
    $('anh').append(b);
  }
  chonAnhHung(nho.get('nv'));

  Object.assign(game, {nutC, veNut, chonAnhHung});
}
