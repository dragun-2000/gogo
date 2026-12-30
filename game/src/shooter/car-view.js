// Hình ô tô trong trận: đặt xe theo số liệu của cars.js, bánh lăn và bẻ lái, khói khi hỏng nặng, xác xe cháy đen.
import * as T from 'three';
import {dungXe} from './car-models.js';

const DEN = new T.MeshStandardMaterial({color: '#1c1a18', roughness: 1});

export function hinhOTo({scene, cam, van, hieu}) {
  const H = new Map(), v = new T.Vector3();
  let hen = 0;
  const bo = c => { scene.remove(H.get(c).root); H.delete(c); };
  const lay = c => {
    let h = H.get(c);
    if (!h) {
      h = dungXe(c.k);
      h.root.rotation.order = 'YXZ';
      h.root.traverse(o => { o.castShadow = false; }); // bóng đổ của cảnh chỉ vẽ lại khi đi xa, xe chạy thì bóng không theo kịp
      scene.add(h.root);
      H.set(c, h);
    }
    return h;
  };
  return {
    // cho card đồ họa chuẩn bị sẵn
    mau: k => { const h = dungXe(k); scene.add(h.root); return h.root; },
    get: c => H.get(c),
    an() { for (const h of H.values()) h.root.visible = false; },
    ve(dt, xa) {
      for (const c of H.keys()) if (!van.xe.includes(c)) bo(c);
      const khoi = (hen -= dt) < 0;
      if (khoi) hen = .09;
      for (const c of van.xe) {
        const h = lay(c), d = Math.hypot(c.x - cam.position.x, c.z - cam.position.z);
        h.root.visible = d < xa;
        if (!h.root.visible)
          continue;
        h.root.position.set(c.x, c.y, c.z);
        h.root.rotation.set(c.ngua, c.yaw, c.nghieng);
        h.banh.forEach((b, i) => {
          b.children[0].rotation.x = c.lan * (i % 2 ? -1 : 1);
          if (i < 2) b.rotation.y = -(c.goc || 0);
        });
        if (c.chet >= 0 && !h.den) {
          h.den = true;
          h.root.traverse(o => { if (o.isMesh) o.material = DEN; });
        }
        if (khoi && d < 160 && (c.chay || c.chet >= 0 && c.chet < 25))
          hieu.khoi(v.set(c.x + Math.sin(c.yaw) * (c.chet >= 0 ? 0 : 1.3), c.y + .9, c.z + Math.cos(c.yaw) * (c.chet >= 0 ? 0 : 1.3)), c.chay == 2 || c.chet >= 0 && c.chet < 14);
        else if (khoi && d < 60 && Math.abs(c.v) > 7 && !c.duong)
          hieu.bui(v.set(c.x - Math.sin(c.yaw) * 1.8, c.y + .2, c.z - Math.cos(c.yaw) * 1.8));
      }
    }
  };
}
