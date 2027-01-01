// Hình linh thú: 12 con vật (models/zodiac/pet-*.model), không có xương; chạy, nhảy, cắn bằng cách nhún, chúi, lắc cả con nên rất nhẹ.
// Viền sáng và vòng dưới chân theo màu đội, dấu và huy hiệu con giáp do effects.js đặt.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {napNguoi} from './fighter.js';
import chuot from '../models/zodiac/pet-mouse.model';
import trau from '../models/zodiac/pet-ox.model';
import ho from '../models/zodiac/pet-tiger.model';
import tho from '../models/zodiac/pet-rabbit.model';
import rong from '../models/zodiac/pet-dragon.model';
import ran from '../models/zodiac/pet-snake.model';
import ngua from '../models/zodiac/pet-horse.model';
import de from '../models/zodiac/pet-goat.model';
import khi from '../models/zodiac/pet-monkey.model';
import ga from '../models/zodiac/pet-rooster.model';
import cho from '../models/zodiac/pet-dog.model';
import lon from '../models/zodiac/pet-pig.model';

// cỡ phóng; nhún: cao bao nhiêu mét và mỗi mét đường mấy nhịp
const CON = {chuot: [chuot, 1.7, .16, .7], trau: [trau, 1.75, .22, .32], ho: [ho, 1.85, .25, .35], tho: [tho, 2.5, .3, .4], rong: [rong, 2, 0, 0], ran: [ran, 2.5, .03, .5], ngua: [ngua, 1.45, .3, .3], de: [de, 2.3, .22, .45], khi: [khi, 2.1, .3, .4], ga: [ga, 1.7, .18, .6], cho: [cho, 2.1, .26, .4], lon: [lon, 2.9, .16, .45]};
const DOI_MAU = ['#ff6a26', '#3d9bff'];

// cỡ phóng và hình của riêng một con, cho Cờ X O
export const napMotThu = async k => { const d = await napNguoi(CON[k][0], '#ffd76a', true); return {g: SUC ? d.thua : d.g, m: d.m, to: CON[k][1], nhun: CON[k][2], nhip: CON[k][3]}; };

export async function napLinhThu() {
  const L = await Promise.all(Object.entries(CON).map(async ([k, [url]]) => [k, await napNguoi(url, '#3d9bff', true)]));
  return Object.fromEntries(L.map(([k, d]) => {
    // mỗi đội một vật liệu: cùng ảnh, khác màu viền
    const m = [0, 1].map(i => { if (!i) return d.m; const b = d.dungM(); b.userData.vien.value.set(DOI_MAU[1]); return b; });
    m[0].userData.vien.value.set(DOI_MAU[0]);
    return [k, {g: SUC ? d.thua : d.g, m}];
  }));
}

export function hinhLinhThu({scene, kho, van}) {
  const co = new Map(), ranh = {};
  const lay = o => {
    const k = o.c.thu.con, L = ranh[k] ??= [], e = L.pop() || new T.Mesh(kho[k].g, kho[k].m[0]);
    e.material = kho[k].m[o.doi];
    e.rotation.order = 'YXZ';
    scene.add(e);
    return e;
  };
  const tra = (o, e) => { scene.remove(e); ranh[o.c.thu.con].push(e); co.delete(o); };
  return {
    ve(dt, hien) {
      for (const [o, e] of co) if (!van.thu.includes(o)) tra(o, e);
      for (const o of van.thu) {
        let e = co.get(o);
        if (!e) { e = lay(o); co.set(o, e); e.can = 0; e.da_ = 0; }
        e.visible = hien;
        const [, to, nhun, nhip] = CON[o.c.thu.con], n = [...o.da.values()].reduce((a, b) => a + b, 0);
        if (n != e.da_) { e.da_ = n; e.can = 1; } // vừa cắn: chồm tới
        e.can = Math.max(0, e.can - dt * 4);
        const p = o.di * nhip * 6.283, moc = Math.min(1, o.t * 5), tan = Math.min(1, o.con * 4);
        e.scale.setScalar(to * moc * tan);
        const y = o.y + o.h + Math.abs(Math.sin(p)) * nhun + (o.c.thu.bay ? .5 + Math.sin(o.t * 5) * .25 : 0), c = Math.sin(e.can * Math.PI) * .7;
        e.position.set(o.x + Math.sin(o.yaw) * c, y, o.z + Math.cos(o.yaw) * c);
        if (o.c.thu.con == 'rong') e.rotation.set(0, o.yaw - o.t * 7, 0); // rồng cuộn mình xoáy tới
        else e.rotation.set(o.h > 0 ? .5 - o.hen : Math.sin(p * 2) * nhun * .5 + e.can * .25, o.yaw + (o.c.thu.con == 'ran' ? Math.sin(o.t * 9) * .35 : 0), Math.sin(p) * nhun * .25);
      }
    },
    don() { for (const [o, e] of [...co]) tra(o, e); },
    // cho card đồ họa chuẩn bị sẵn: mỗi con một cái ở chỗ p
    mau(p) { const L = Object.values(kho).map((d, i) => { const e = new T.Mesh(d.g, d.m[i % 2]); e.position.set(p.x + i % 4, p.y, p.z + (i >> 2)); scene.add(e); return e; }); return () => L.forEach(e => scene.remove(e)); }
  };
}
