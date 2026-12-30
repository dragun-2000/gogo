// Tên nơi: chữ hiện khi vừa đi tới, và mốc tên khi nhìn từ trên cao
import * as T from 'three';
import {TAM} from './town-center.js';
import {RONG} from './walkable.js';

// Tên hiện khi tới nơi và khi nhìn từ trên cao: [mét dọc đường, lệch ngang, tên]
const NOI = [
  [520, 0, 'Đầu phố Thạch Quảng'], [800, 0, 'Bến xe khách Thạch Quảng'], [1000, 0, 'Đường Hồ Chí Minh'],
  [TAM, 0, 'Ngã tư trung tâm'], [1259, 0, 'Cầu Quảng Công'], [1330, 0, 'Phố trung tâm'], [1420, 0, 'Phố bắc']
];

export function tenNoi(game, {VV, vt, cong, nen}) {
  const {$, rN, D, P} = game;
  // ---- tên nơi
  let noiCu = null, noiHen = 0;
  const hienNoi = chu => {
    const e = $('xa-noi');
    e.textContent = chu;
    e.classList.add('hien');
    clearTimeout(noiHen);
    noiHen = setTimeout(() => e.classList.remove('hien'), 3200);
  };
  const baoNoi = () => {
    let t = null, gan = 1e9;
    for (const q of VV?.noi || []) {
      const xa_ = Math.hypot(q.x - vt.x, q.y + vt.z), d = q.gan ? xa_ - 100 : xa_; // nơi có vòng riêng được ưu tiên hơn nơi rộng bao quanh nó
      if (xa_ < (q.gan ?? 70) && d < gan) {
        gan = d;
        t = q;
      }
    }
    if (t) {
      if (t != noiCu)
        hienNoi(t.n);
      noiCu = t;
      return;
    }
    const r = rN(vt.x, -vt.z, RONG + 6);
    if (!r)
      return;
    const m = (r.f - D.S) * 4, q = NOI.reduce((p, c) => Math.abs(c[0] - m) < Math.abs(p[0] - m) ? c : p);
    if (Math.abs(q[0] - m) > 45 || q == noiCu)
      return;
    noiCu = q;
    hienNoi(q[2]);
  };
  const quenNoi = () => { noiCu = null; };

  const bienNho = (VV?.noi || []).filter(q => q.bien);
  const moc = [...NOI, [cong.m, cong.t, 'Cổng chiến trường', 1]].map(([m, t, chu, c]) => {
    const e = document.createElement('div');
    e.className = 'moc' + (c ? ' cong' : '');
    e.textContent = chu;
    e.hidden = true;
    $('xa-moc').append(e);
    const p = P(m, t);
    p.y += c ? 5 : 9;
    return {e, p};
  });
  for (const q of VV?.noi || []) {
    if (!q.bien && NOI.some(([m, t]) => { const p = P(m, t); return Math.hypot(p.x - q.x, p.z + q.y) < 90; }))
      continue; // đã có tên ở chỗ đó
    const e = document.createElement('div');
    e.className = q.bien ? 'moc bien' : 'moc';
    if (q.bien)
      e.append(...q.bien.map(t => Object.assign(document.createElement('b'), {textContent: t})));
    else
      e.textContent = q.n;
    e.hidden = true;
    $('xa-moc').append(e);
    moc.push({e, p: new T.Vector3(q.x, (nen.cao(q.x, -q.y) ?? 40) + 9, -q.y)});
  }
  return {hienNoi, baoNoi, moc, bienNho, quenNoi};
}
