// Bảng thông tin của đấu súng: phần chung ở hud-common.js, ở đây chỉ có súng, đạn, bom, tâm ngắm nở theo độ tản và lóa mắt vì bom choáng
import {BOM, DOI, SUNG} from './rules.js';
import {bangChung} from './hud-common.js';
import {hinh} from './icons.js';

export function bangTin({$, cam, van, anh}) {
  const MON = Object.fromEntries(DOI.flatMap(d => [[SUNG[d.k].n, d.k + '-dai'], [BOM[d.k].n, d.k + '-bom']]));
  const B = bangChung({$, cam, van, doi: DOI, anh: t => anh[MON[t]]}), {cu, chu, kieu} = B, tam = [...$('bs-tam').children], [bom, sung, dan, bang, nap] = $('bs-dan').children, nutBom = $('bs-tay').querySelector('[data-n=bom]');
  return {
    ...B,
    ve(dt, tan, tren) {
      const {toi: r} = van, s = SUNG[r.loai];
      B.ve(dt);
      chu(dan, 'dan', r.dan + '');
      chu(bang, 'bang', '/ ' + s.bang);
      if (cu.itdan !== r.dan < s.bang * .25) dan.classList.toggle('it', cu.itdan = r.dan < s.bang * .25);
      if (cu.sung !== r.loai && anh[r.loai + '-dai']) { cu.sung = r.loai; sung.src = anh[r.loai + '-dai']; sung.alt = s.n; }
      kieu(nap, 'nap', 'transform', `scaleX(${Math.max(0, r.nap).toFixed(2)})`);
      if (cu.bom !== r.bom) {
        cu.bom = r.bom;
        bom.innerHTML = Array.from({length: Math.max(2, r.bom)}, (_, i) => hinh('bom', i < r.bom ? '' : 'mat')).join('');
        bom.setAttribute('aria-label', `${r.bom} quả bom`);
        nutBom.lastElementChild.textContent = r.bom;
        nutBom.classList.toggle('het', !r.bom);
      }
      const k = Math.round(4 + tan * innerHeight * .62);
      if (cu.k !== k) {
        cu.k = k;
        tam[0].style.left = k + 'px';
        tam[1].style.left = -k - 9 + 'px';
        tam[2].style.top = k + 'px';
        tam[3].style.top = -k - 9 + 'px';
      }
      if (cu.tren !== tren) $('bs-tam').classList.toggle('dich', cu.tren = tren);
      kieu($('bs-loa'), 'lo', 'opacity', Math.min(1, r.mu / 1.3).toFixed(2));
    }
  };
}
