// Thùng tiếp tế: loại nhỏ rải sẵn trong khu, loại to thả dù giữa trận. Ai chạm vào trước thì được.
import {DU, SO_THUNG, THUNG} from './rules.js';
import {TAM} from './zone.js';

export function tiepTe({khu, van, bao}) {
  const L = van.thung = [];
  const cho = (r0, r1) => { // một chỗ trống ngẫu nhiên, cách ngã tư từ r0 tới r1 mét
    const g = Math.random() * 6.283, r = Math.sqrt(r0 * r0 + Math.random() * (r1 * r1 - r0 * r0));
    return khu.cho(TAM.x + Math.sin(g) * r, TAM.z + Math.cos(g) * r);
  };
  return {
    moi() {
      L.length = 0;
      for (let i = 0; i < SO_THUNG; i++) {
        const r = i < 5 ? [15, 80] : i < 10 ? [80, 200] : [200, 330];
        for (let n = 0; n < 12; n++) { // cách nhau ít nhất 35 m
          const p = cho(...r);
          if (n < 11 && L.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 35)) continue;
          L.push({...p, y: khu.nen.cao(p.x, p.z), cao: 0});
          break;
        }
      }
    },
    dot(i) { // đợt bo thứ i vừa bắt đầu
      if (!DU.includes(i))
        return;
      const p = cho(10, van.bo.rSau * .8), q = {...p, y: khu.nen.cao(p.x, p.z), cao: 70, to: true};
      L.push(q);
      bao({k: 'tha', q});
    },
    nhip(dt) {
      for (let i = L.length; i--;) {
        const q = L[i];
        if (q.k == 'tim') continue; // trái tim của ném còn: nem-con/hearts.js
        if (q.cao > 0) {
          q.cao = Math.max(0, q.cao - dt * 5);
          continue;
        }
        const r = van.ds.find(r => r.chet < 0 && Math.hypot(r.x - q.x, r.z - q.z) < (r.xe ? 2.6 : 1.5));
        if (!r)
          continue;
        const g = THUNG[q.to ? 'to' : 'nho'];
        r.giap = Math.max(r.giap, g.giap);
        r.mau = Math.min(r.mauToi, r.mau + g.mau);
        r.bom = Math.max(r.bom, g.bom);
        L.splice(i, 1);
        bao({k: 'nhat', r, q});
      }
    }
  };
}
