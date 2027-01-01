// Bảng thông tin của đấu súng: phần chung ở hud-common.js, ở đây chỉ có súng, đạn, bom, khói, máu bơm, việc đang làm dở (bơm, cứu, gục), tâm ngắm nở theo độ tản và lóa mắt vì bom choáng
import {BOM, BOM_MAU, DOI, GUC, KHAU, KHOI, SUNG, sungCua} from './rules.js';
import {bangChung} from './hud-common.js';
import {hinh} from './icons.js';

export function bangTin({$, cam, van, anh}) {
  const MON = Object.fromEntries([...KHAU.map(k => [SUNG[k].n, k == 'luc' ? 'canh-sat-ngan' : k + '-dai']), ...DOI.map(d => [BOM[d.k].n, d.k + '-bom'])]);
  const B = bangChung({$, cam, van, doi: DOI, anh: t => anh[MON[t]]}), {cu, chu, kieu} = B, tam = [...$('bs-tam').children], [bom, sung, dan, bang, nap] = $('bs-dan').children, [nutBom, nutKhoi, nutTiem] = ['bom', 'khoi', 'tiem'].map(k => $('bs-tay').querySelector(`[data-n=${k}]`)), viec = $('bs-viec'), kim = $('bs-kim');
  return {
    ...B,
    ve(dt, tan, tren) {
      const {toi: r} = van, s = sungCua(r);
      B.ve(dt);
      chu(dan, 'dan', r.dan + '');
      chu(bang, 'bang', '/ ' + s.bang);
      if (cu.itdan !== r.dan < s.bang * .25) dan.classList.toggle('it', cu.itdan = r.dan < s.bang * .25);
      if (cu.sung !== s && anh[MON[s.n]]) {
        cu.sung = s;
        sung.src = anh[s == SUNG.luc ? r.loai + '-ngan' : MON[s.n]];
        sung.alt = s.n;
      }
      kieu(nap, 'nap', 'transform', `scaleX(${Math.max(0, r.nap).toFixed(2)})`);
      const t = r.bom * 10 + r.khoi;
      if (cu.bom !== t) {
        cu.bom = t;
        bom.innerHTML = Array.from({length: Math.max(2, r.bom)}, (_, i) => hinh('bom', i < r.bom ? '' : 'mat')).join('') + Array.from({length: Math.max(KHOI.so, r.khoi)}, (_, i) => hinh('khoi', i < r.khoi ? 'khoi' : 'mat')).join('');
        bom.setAttribute('aria-label', `${r.bom} quả bom, ${r.khoi} quả khói`);
        for (const [e, n] of [[nutBom, r.bom], [nutKhoi, r.khoi]]) {
          e.lastElementChild.textContent = n;
          e.classList.toggle('het', !n);
        }
      }
      if (cu.kim !== r.kim) {
        cu.kim = r.kim;
        kim.innerHTML = Array.from({length: BOM_MAU.toiDa}, (_, i) => hinh('tiem', i < r.kim ? '' : 'mat')).join('') + (cam ? '' : '<kbd>E</kbd>');
        kim.setAttribute('aria-label', `${r.kim} ống máu`);
        nutTiem.lastElementChild.textContent = r.kim;
      }
      // còn ống mà máu thấp thì nhắc bơm
      const nen = r.kim > 0 && r.mau < 60 && r.guc < 0 && r.chet < 0 && r.tiem < 0;
      if (cu.nen !== nen) { kim.classList.toggle('nen', cu.nen = nen); nutTiem.classList.toggle('nen', nen); }
      if (cu.hetKim !== (!r.kim || r.mau >= 100)) nutTiem.classList.toggle('het', cu.hetKim = !r.kim || r.mau >= 100);
      // việc đang làm dở: mình gục, đang bơm, đang cứu ai
      const ban = r.chet >= 0 || van.pha != 'choi' ? null : r.guc >= 0 ? null : van.ds.find(q => q != r && q.doi == r.doi && q.chet < 0 && q.guc >= 0 && Math.hypot(q.x - r.x, q.z - r.z) < GUC.xa);
      const v = r.chet >= 0 ? null : r.guc >= 0 ? r.cuu > 0 ? ['Đồng đội đang cứu bạn', r.cuu, 'cuu'] : [`Bạn đã gục, chờ đồng đội cứu: ${Math.ceil(r.guc)} giây`, r.guc / GUC.giay, 'guc'] : r.tiem >= 0 ? ['Đang bơm máu', r.tiem, 'cuu'] : ban ? [ban.cuu > 0 ? `Đang cứu ${ban.ten}` : `Đứng yên để cứu ${ban.ten}`, ban.cuu, 'cuu'] : null;
      if (cu.viec !== !v) viec.hidden = cu.viec = !v;
      if (v) {
        chu(viec.firstElementChild, 'vc', v[0]);
        kieu(viec.lastElementChild.firstElementChild, 'vt2', 'transform', `scaleX(${Math.max(0, Math.min(1, v[1])).toFixed(2)})`);
        if (cu.vk !== v[2]) viec.className = cu.vk = v[2];
      }
      B.lop('guc', r.guc >= 0);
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
