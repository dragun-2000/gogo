// Đặt đêm hội vào đúng giữa Ngã Ba của xã: khung toạ độ sân khấu, chỗ cột đèn đường, chỗ không đi được,
// và cắt phần dây điện, dù che, cành cây lọt vào trong khối sân khấu.
// Khung sân khấu: gốc ở tâm giao lộ, z về phía khán giả (đường lên phía bắc), y lên.
import * as T from 'three';
import {CUNG, NGA_TU} from '../shooter/roads.js';
import {TRONG_HOI} from './crowd.js';
import {SAN} from './stage.js';

const {abs, hypot} = Math;
const RONG = [5.6, 4.2, 3], CACH = 8, XA_DEN = 170; // cột đèn cách tim đường, cách nhau dọc mỗi bên đường, xa nhất (mét)
export const DAY = [[16.5, -7.4, 7.2, 10.4], [30, -7.4, 7.2, 9], [40, -7.4, 7.2, 8.4], [52, -7.4, 7.2, 8]]; // dây đèn lồng ngang phố

export function choSanKhau(game) {
  const {D} = game, [X0, Y0] = NGA_TU;
  const gan = (x, y) => { let m = 1e9, k = 0; D.L.forEach((q, i) => { const d = hypot(q[0] - x, q[1] - y); if (d < m) { m = d; k = i; } }); return k; };
  const i0 = gan(X0, Y0), a = D.L[i0 - 6], b = D.L[i0 + 6], s = b[1] < a[1] ? 1 : -1;
  const cha = new T.Group();
  cha.position.set(X0, D.h[i0] + .06, -Y0);
  cha.rotation.y = Math.atan2((b[0] - a[0]) * s, -(b[1] - a[1]) * s);
  cha.updateMatrixWorld(true);
  cha.position.copy(new T.Vector3(4.2, 0, 0).applyMatrix4(cha.matrixWorld)); // giữa lòng đường, không phải giữa hai tim đường
  cha.updateMatrixWorld(true);
  const nghich = cha.matrixWorld.clone().invert();
  const W = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(cha.matrixWorld), L = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(nghich);
  const cao = (x, z) => { const w = W(x, 0, z); return D.h[gan(w.x, -w.z)] - D.h[i0]; };

  // ---- cột đèn: hai bên các tuyến đường quanh Ngã Ba. Cứ bốn cột thì một cột lớn, so le hai bên; còn lại là cột sen thấp (nho)
  const trongNha = (x, z) => { const w = W(x, 0, z); return D.b.some(b => { const u = w.x - b.x, v = -w.z - b.y; if (u * u + v * v > 900) return false; const c = Math.cos(b.a), s = Math.sin(b.a); return abs(u * c + v * s) < b.w / 2 + .3 && abs(v * c - u * s) < b.d / 2 + .3; }); };
  const duong = [D.L.slice(Math.max(0, i0 - 60), i0 + 61).map(q => L(q[0], 0, -q[1])), ...CUNG.filter(c => c.q[0][0] == X0).map(c => c.q.map(q => L(q[0], 0, -q[1])))], den = [];
  duong.forEach((q, k) => {
    let d = 0, moc = k ? 14 : 0, n = 0;
    for (let i = 1; i < q.length; i++) {
      const u = q[i].clone().sub(q[i - 1]).setY(0), l = u.length();
      u.normalize();
      for (; moc <= d + l; moc += CACH) {
        const p = q[i - 1].clone().addScaledVector(u, moc - d);
        for (const ben of [1, -1]) {
          const x = p.x - u.z * ben * RONG[k], z = p.z + u.x * ben * RONG[k];
          if (hypot(p.x, p.z) < XA_DEN && !(abs(x) < 10.5 && z > -22 && z < 4) && !trongNha(x, z))
            den.push({k, ben, x, z, ax: u.z * ben, az: -u.x * ben, nho: n % 4 != ben + 1});
        }
        n++;
      }
      d += l;
    }
  });

  // ---- khối sân khấu, bàn âm thanh: người đi bộ không xuyên qua
  const chan = (X, Z) => {
    const p = L(X, 0, Z), x = abs(p.x), z = p.z;
    return x < 9.3 && z < SAN.z1 && z > -20.6 && !(x < SAN.x - .5 && z > SAN.z0 + 3.9) || x < 2.4 && z > 23.2 && z < 27 || TRONG_HOI.some(q => hypot(p.x - q[0], z - q[1]) < .62);
  };
  // mặt sàn diễn, đường băng, sàn tròn: nhảy lên đứng được. Trả về độ cao, không ở trên sàn thì null
  const san = (X, Z) => {
    const p = L(X, 0, Z), x = abs(p.x), z = p.z;
    return x < SAN.x && z < SAN.z1 && z > SAN.z0 || x < SAN.bang && z >= SAN.z1 && z < -1.5 || hypot(x, z) < SAN.tron ? cha.position.y + SAN.cao - .03 : null;
  };

  // ---- cắt: chỉ những vật liệu có lưới chạm khối sân khấu, để khỏi phải biên dịch lại cả xã
  const HOP = new T.Box3(new T.Vector3(-10.6, .07, -22), new T.Vector3(10.6, 40, 4)), hop = new T.Box3(), cau = new T.Sphere(), tamHop = HOP.getCenter(new T.Vector3()).applyMatrix4(cha.matrixWorld), rHop = HOP.getSize(new T.Vector3()).length() / 2;
  // dây điện thì cắt dài hơn, hết đoạn phố khán giả đứng, để không vắt ngang màn LED
  const HOP_DAY = HOP.clone(), Z_DAY = 40;
  HOP_DAY.max.z = Z_DAY;
  const mp = [[1, 0, 0, 10.6, 0], [-1, 0, 0, -10.6, 0], [0, 0, 1, 0, 4], [0, 0, -1, 0, -22]].map(([x, y, z, px, pz]) => new T.Plane().setFromNormalAndCoplanarPoint(W(x, y, z).sub(W(0, 0, 0)).normalize(), W(px, 0, pz)));
  mp.push(new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(0, -1, 0), W(0, .07, 0)));
  const mpDay = mp.map((q, i) => i == 2 ? q.clone().setFromNormalAndCoplanarPoint(q.normal, W(0, 0, Z_DAY)) : q);
  const daCat = new Map(); // vật liệu → đã cắt lúc nào cũng được, giữ để trả lại
  const M = new T.Matrix4(), M2 = new T.Matrix4();
  const cham = e => {
    const g = e.geometry;
    g.boundingSphere || g.computeBoundingSphere();
    if (e.isInstancedMesh) { // cây trồng theo mẫu: xem có cây nào mọc trong khối không
      e.boundingSphere || e.computeBoundingSphere();
      if (e.boundingSphere.center.distanceTo(tamHop) > e.boundingSphere.radius + rHop) return false;
      for (let i = 0; i < e.count; i++) {
        e.getMatrixAt(i, M);
        cau.copy(g.boundingSphere).applyMatrix4(M2.multiplyMatrices(e.matrixWorld, M));
        if (cau.center.distanceTo(tamHop) < cau.radius + rHop) return true;
      }
      return false;
    }
    cau.copy(g.boundingSphere).applyMatrix4(e.matrixWorld);
    if (!(cau.center.distanceTo(tamHop) < cau.radius + rHop + (e.isLine ? Z_DAY : 0))) return false;
    if (!g.boundingBox && g.attributes.position?.array) g.computeBoundingBox();
    if (!g.boundingBox || !Number.isFinite(g.boundingBox.min.x)) return true; // lưới đã lên card và bỏ bản trong máy: tính theo hình cầu
    return hop.copy(g.boundingBox).applyMatrix4(M2.multiplyMatrices(nghich, e.matrixWorld)).intersectsBox(e.isLine ? HOP_DAY : HOP);
  };
  // trả về số vật liệu vừa cắt thêm
  const cat = scene => {
    let n = 0;
    for (const goc of scene.children)
      if (goc !== cha)
        goc.traverse(e => {
          if (!e.isMesh && !e.isLine || !e.geometry || e.isSkinnedMesh) return;
          const V = [].concat(e.material).filter(m => m && !m.isShaderMaterial && !daCat.has(m));
          if (V.length && cham(e))
            for (const m of V) { daCat.set(m, 1); Object.assign(m, {clippingPlanes: e.isLine ? mpDay : mp, clipIntersection: true, needsUpdate: true}); n++; }
        });
    return n;
  };
  const thoiCat = () => { for (const m of daCat.keys()) Object.assign(m, {clippingPlanes: null, clipIntersection: false, needsUpdate: true}); daCat.clear(); };
  return {cha, W, L, cao, den, duong, chan, san, cat, thoiCat, tam: W(0, 0, 0), get soCat() { return daCat.size; }};
}
