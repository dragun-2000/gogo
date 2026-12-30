// Cổng chiến trường: đi vào là mở sảnh phòng đua
import {TAM} from './town-center.js';
import * as T from 'three';

export function congChienTruong(game, {nen, thoang}) {
  const {P, huong, scene} = game;
  // ---- cổng chiến trường: dựng ở chỗ trống gần nơi vào xã
  const cong = (() => {
    let cho = null;
    // sát mép đường, từ mặt đường nhìn thẳng tới không vướng gì
    const thay = (m, t) => [...Array(12).keys()].every(i => { const p = P(m, t * (.5 + i / 24)); return !nen.khuat(p.x, p.z); });
    for (let d = 0; d < 120 && !cho; d += 1.5)
      for (const m of [TAM - 30 - d, TAM - 30 + d])
        for (const t of [6.2, -6.2, 7.4, -7.4]) {
          const p = P(m, t);
          if (!cho && thoang(p.x, p.z, 2) && thay(m, t))
            cho = {m, t, p};
        }
    cho ??= {m: TAM - 40, t: 5, p: P(TAM - 40, 5)};
    const g = new T.Group(), go = new T.MeshStandardMaterial({color: '#8e2a1c', roughness: .7}), ngoi = new T.MeshStandardMaterial({color: '#5b2c1d', roughness: .85}), vang = new T.MeshStandardMaterial({color: '#e0aa28', roughness: .45, metalness: .4});
    const khoi = (geo, vl, x, y, z, rz = 0) => {
      const e = new T.Mesh(geo, vl);
      e.position.set(x, y, z);
      e.rotation.z = rz;
      e.castShadow = e.receiveShadow = true;
      g.add(e);
      return e;
    };
    for (const s of [-1, 1]) {
      khoi(new T.CylinderGeometry(.16, .19, 3.6, 14), go, s * 1.7, 1.8, 0);
      khoi(new T.CylinderGeometry(.3, .36, .35, 14), new T.MeshStandardMaterial({color: '#8f8b80', roughness: .9}), s * 1.7, .17, 0);
      khoi(new T.SphereGeometry(.13, 12, 10), vang, s * 2.55, 4.33, 0);
      khoi(new T.BoxGeometry(1.45, .13, 1.25), ngoi, s * 1.95, 4.08, 0, s * .24);
    }
    khoi(new T.BoxGeometry(4, .22, .24), go, 0, 3.55, 0);
    khoi(new T.BoxGeometry(2.7, .16, 1.35), ngoi, 0, 3.95, 0);
    const bang = game.cv(768, 160, (c, w, h) => {
      c.fillStyle = '#b3312b';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ffd84a';
      c.lineWidth = 8;
      c.strokeRect(8, 8, w - 16, h - 16);
      c.fillStyle = '#ffe9a8';
      c.font = '700 84px "Segoe UI",Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('CHIẾN TRƯỜNG', w / 2, h / 2 + 4);
    });
    khoi(new T.BoxGeometry(3, .62, .08), [go, go, go, go, 0, 0].map(m => m || new T.MeshStandardMaterial({map: bang, roughness: .8})), 0, 3.05, 0);
    const man = new T.Mesh(new T.PlaneGeometry(3.05, 2.6), new T.MeshBasicMaterial({color: '#ffb52e', transparent: true, opacity: .25, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending}));
    man.position.y = 1.35;
    g.add(man);
    g.position.copy(cho.p);
    g.position.y = nen.cao(cho.p.x, cho.p.z) ?? cho.p.y;
    g.rotation.y = huong(cho.m) + Math.PI; // mặt cổng hướng dọc phố, đi trên đường là thấy
    g.visible = false;
    scene.add(g);
    return {g, man, ...cho, x: cho.p.x, z: cho.p.z, trong: false};
  })();
  return {cong};
}
