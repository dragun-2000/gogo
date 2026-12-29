// Ba nút chiêu và phần chọn anh hùng trong menu
import {ANH_HUNG, KIEU, LOAI_CHIEU} from '../../data/heroes.js';
import {BIEU_TUONG} from '../../ui/icons/index.js';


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
        muc = !!game.coMuc(me, i),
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

  const moTa = c => {
    const L = LOAI_CHIEU[c.loai];
    if (c.loai == 'nhanh')
      return `${c.ta}. Bạn nhanh thêm ${Math.round((L.he - 1) * 100)}% trong ${L.giay} giây, đang bị chậm thì hết chậm.`;
    const k = KIEU[c.kieu];
    return `${c.ta}. ${k.ai[0].toUpperCase() + k.ai.slice(1)} ${c.loai == 'giu' ? 'đứng yên' : `chậm ${Math.round((1 - L.he) * 100)}%`} ${String(L.giay).replace('.', ',')} giây. Cách né: ${k.ne}.`;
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
      const e = document.createElement('div'), b = document.createElement('b'), h = new Image(), p = document.createElement('p');
      h.src = BIEU_TUONG[c.id];
      h.alt = '';
      b.textContent = `${i + 1} ${c.ten}`;
      p.append(b, `: ${moTa(c)}`);
      e.append(h, p);
      $('mtc').append(e);
    });
  };

  for (const a of ANH_HUNG) {
    const b = document.createElement('button');
    b.dataset.nv = a.id;
    b.textContent = a.ten;
    b.style.setProperty('--m', a.mau);
    b.onclick = () => chonAnhHung(a.id);
    $('anh').append(b);
  }
  chonAnhHung(nho.get('nv'));

  Object.assign(game, {nutC, veNut, chonAnhHung});
}
