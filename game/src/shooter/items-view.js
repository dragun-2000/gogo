// Vẽ đồ nhặt (túi cứu thương, súng nằm đất) và đám khói. Mỗi loại một lần vẽ. Thùng đạn dược vẽ ở effects.js.
import * as T from 'three';
import {KHAU, KHOI} from './rules.js';

const XA = 95, N_KHOI = 6, HAT = 13;
export function hinhDo({scene, cam, kho, van}) {
  const loai = {}, m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), e = new T.Euler(), c = new T.Color();
  const them = (g, v, n, mau) => {
    const o = new T.InstancedMesh(g, v, n);
    o.frustumCulled = false;
    if (mau) o.setColorAt(0, c);
    o.count = 0;
    scene.add(o);
    return o;
  };
  for (const k of ['kim', ...KHAU.filter(k => k != 'luc')]) loai[k] = them(kho.sung.g[k == 'kim' ? k : k + '-dai'], kho.sung.m, 24);
  // cột sáng thấp dưới mỗi món, thấy từ xa: xanh lá là máu, trắng là súng
  const anh = (w, h, f) => { const o = document.createElement('canvas'); o.width = w; o.height = h; f(o.getContext('2d')); const t = new T.CanvasTexture(o); t.colorSpace = T.SRGBColorSpace; return t; };
  const nhat = anh(4, 64, x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); });
  const cot = them(new T.CylinderGeometry(.26, .34, 1, 12, 1, true).translate(0, .5, 0), new T.MeshBasicMaterial({map: nhat, transparent: true, depthWrite: false, opacity: .5, fog: false, toneMapped: false}), 64, true);
  // khói: mỗi đám mười mấy tấm mềm luôn quay về máy quay
  const may = anh(128, 128, x => {
    let h = 11;
    const r = () => (h = h * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 60; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 38, R = 14 + 16 * r(), X = 64 + Math.cos(a) * d, Y = 64 + Math.sin(a) * d, g = x.createRadialGradient(X, Y, 0, X, Y, R), k = 205 + r() * 50 | 0;
      g.addColorStop(0, `rgba(${k},${k},${k},.55)`);
      g.addColorStop(1, `rgba(${k},${k},${k},0)`);
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
    }
  });
  const khoi = them(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map: may, color: '#d3d8dc', transparent: true, depthWrite: false, fog: true}), N_KHOI * HAT);
  khoi.renderOrder = 8;
  const DAM = Array.from({length: HAT}, (_, i) => { // chỗ đứng của từng tấm trong đám khói
    const g = i * 2.4, r = Math.sqrt((i + .5) / HAT) * .62;
    return [Math.cos(g) * r, .24 + (i * 7 % 5) * .13, Math.sin(g) * r, .78 + (i % 3) * .14, g];
  });
  const het = [...Object.values(loai), cot, khoi];
  return {
    an() { for (const o of het) o.visible = false; },
    ve(tg) {
      for (const o of het) o.count = 0;
      for (const d of van.thung) {
        if (d.k == 'thung' || Math.hypot(d.x - cam.position.x, d.z - cam.position.z) > XA) continue;
        const o = loai[d.k == 'kim' ? 'kim' : d.s], kim = d.k == 'kim', y = d.y + d.cao + (kim ? .28 : .62) + Math.sin(tg * 2 + d.x) * .05;
        if (!o || o.count >= 24 || cot.count >= 64) continue;
        e.set(0, tg * .9 + d.x, kim ? 0 : .22);
        q.setFromEuler(e);
        // xoay quanh giữa thân súng chứ không quanh báng
        p.set(kim ? 0 : -.45, 0, 0).applyQuaternion(q);
        m.compose(p.set(d.x + p.x, y + p.y, d.z + p.z), q, s.setScalar(kim ? 1.25 : 1.1));
        o.setMatrixAt(o.count++, m);
        m.makeScale(1, kim ? 1.9 : 1.5, 1).setPosition(d.x, d.y + d.cao + .03, d.z);
        cot.setMatrixAt(cot.count, m);
        cot.setColorAt(cot.count++, c.set(kim ? '#3dff8f' : '#dfe9ff'));
      }
      for (const d of van.khoi.slice(-N_KHOI)) {
        const t = van.t - d.t, moc = Math.min(1, t / .8), tan = Math.min(1, Math.max(0, KHOI.giay - t) / 2.5);
        if (t < 0 || !tan) continue;
        for (const [x, y, z, co, g] of DAM) {
          const R = KHOI.r * moc;
          p.set(d.x + x * R * 1.25, d.y + y * R * .8, d.z + z * R * 1.25);
          q.setFromAxisAngle(s.set(0, 0, 1), g + tg * .12 * (co > .9 ? 1 : -1)).premultiply(cam.quaternion);
          khoi.setMatrixAt(khoi.count++, m.compose(p, q, s.setScalar(co * R * 1.25 * (.35 + .65 * tan))));
        }
      }
      for (const o of het) {
        o.visible = o.count > 0;
        if (!o.count) continue;
        o.instanceMatrix.needsUpdate = true;
        if (o.instanceColor) o.instanceColor.needsUpdate = true;
      }
    }
  };
}
