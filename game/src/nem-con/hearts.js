// Trái tim hồi máu rải ngẫu nhiên trên bản đồ. Nằm chung danh sách van.thung (k: 'tim') nên bản đồ nhỏ và phần mạng dùng lại được.
import {TIM} from './rules.js';
import {TAM} from '../shooter/zone.js';

export function traiTim({khu, van, bao}) {
  let hen = [];
  const moc = () => { // một chỗ trống trong vòng bo, cách trái khác ít nhất 18 m
    const L = van.thung.filter(q => q.k == 'tim'), R = Math.max(8, Math.min(TIM.xa, van.bo.rSau * .9));
    for (let n = 0; n < 12; n++) {
      const g = Math.random() * 6.283, d = Math.sqrt(Math.random()) * R, p = khu.cho(TAM.x + Math.sin(g) * d, TAM.z + Math.cos(g) * d), y = khu.nen.cao(p.x, p.z);
      if (y == null || n < 11 && L.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 18)) continue;
      van.thung.push({k: 'tim', x: p.x, z: p.z, y, cao: 0});
      return;
    }
  };
  return {
    moi() { hen = []; for (let i = 0; i < TIM.so; i++) moc(); },
    nhip(dt) {
      for (let i = hen.length; i--;) if ((hen[i] -= dt) <= 0) { hen.splice(i, 1); moc(); }
      for (let i = van.thung.length; i--;) {
        const q = van.thung[i];
        if (q.k != 'tim') continue;
        const r = van.ds.find(r => r.chet < 0 && !r.xe && r.mau < r.mauToi - 1 && Math.hypot(r.x - q.x, r.z - q.z) < 1.5);
        if (!r) continue;
        r.mau = Math.min(r.mauToi, r.mau + TIM.mau);
        van.thung.splice(i, 1);
        hen.push(TIM.hoi);
        bao({k: 'nhat', r, q, tim: true});
      }
    }
  };
}
