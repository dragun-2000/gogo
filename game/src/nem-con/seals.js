// Dấu ấn con giáp trong cảnh: dấu in trên đất và huy hiệu tròn lơ lửng. Tất cả chung một ảnh và hai lệnh vẽ. Mỗi khung hình: xoa(), đặt từng cái, rồi xong().
import * as T from 'three';
import {DOI} from './rules.js';
import {GIAP, KGIAP} from './zodiac.js';

const O = 256, COT = 4, N = 96, DIA = 12, TRON = 6.2832; // ô 12 là đĩa trơn, tô màu đội, lót sau huy hiệu

export function dauAn({scene, cam}) {
  const anh = ve => {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = c.height = O * COT;
    for (let i = 0; i <= DIA; i++) { x.save(); x.translate((i % COT + .5) * O, ((i / COT | 0) + .5) * O); ve(x, i, GIAP[KGIAP[i]]); x.restore(); }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const vongTron = (x, r, day) => { x.lineWidth = day; x.beginPath(); x.arc(0, 0, r, 0, TRON); x.stroke(); };
  const thu = (x, g, co, khoet) => { // vẽ mặt thú ở giữa ô
    x.save();
    x.scale(co / 24, co / 24);
    x.translate(-12, -12);
    x.fill(new Path2D(g.than));
    if (khoet) x.globalCompositeOperation = 'destination-out'; else x.fillStyle = '#15131c';
    x.fill(new Path2D(g.net));
    x.restore();
  };
  // dấu trên đất: mặt thú trong vòng cánh hoa, số cánh mỗi con một khác
  const dat = anh((x, i, g) => {
    x.fillStyle = x.strokeStyle = '#fff';
    if (!g) return;
    vongTron(x, 118, 7);
    const n = 8 + i;
    for (let k = 0; k < n; k++) { x.save(); x.rotate(k / n * TRON); x.beginPath(); x.moveTo(0, -110); x.quadraticCurveTo(13, -98, 0, -87); x.quadraticCurveTo(-13, -98, 0, -110); x.fill(); x.restore(); }
    thu(x, g, 142, true);
  });
  // huy hiệu: đĩa tối, viền sáng, mặt thú sáng
  const huy = anh((x, i, g) => {
    x.fillStyle = g ? '#15131c' : '#fff';
    x.beginPath(); x.arc(0, 0, g ? 104 : 122, 0, TRON); x.fill();
    if (!g) return;
    x.fillStyle = x.strokeStyle = '#fff';
    vongTron(x, 99, 10);
    thu(x, g, 138, false);
  });
  const lop = (map, goc, o) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3), m = new T.MeshBasicMaterial({map, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, ...o});
    a.setUsage(T.DynamicDrawUsage);
    goc.setAttribute('aO', a); // ô trong ảnh và độ đậm
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aO;varying float vO;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv=(uv+aO.xy)/${COT}.;vO=aO.z;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vO;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a*=vO;');
    };
    const e = new T.InstancedMesh(goc, m, N);
    e.instanceMatrix.setUsage(T.DynamicDrawUsage);
    e.setColorAt(0, new T.Color());
    e.frustumCulled = false;
    e.count = 0;
    scene.add(e);
    return e;
  };
  const D = lop(dat, new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), {polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}), H = lop(huy, new T.PlaneGeometry(1, 1), {});
  D.renderOrder = 5;
  H.renderOrder = 9;
  const m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color(), Y = new T.Vector3(0, 1, 0);
  const them = (e, o, mau, mo) => {
    if (e.count >= N) return;
    e.setMatrixAt(e.count, m);
    e.setColorAt(e.count, c.set(mau));
    e.geometry.attributes.aO.setXYZ(e.count++, o % COT, COT - 1 - (o / COT | 0), mo);
  };
  const o = {
    luoi: [D, H],
    xoa() { D.count = H.count = 0; },
    // dấu trên đất, bán kính r; mặt thú luôn đứng thẳng với người đang nhìn
    dat(k, x, y, z, r, mo = 1) { m.compose(v.set(x, y, z), q.setFromAxisAngle(Y, Math.atan2(cam.position.x - x, cam.position.z - z)), s.setScalar(r)); them(D, KGIAP.indexOf(k), GIAP[k].mau, mo); },
    // huy hiệu quay mặt về máy quay, viền ngoài màu đội; đứng xa thì vẽ to lên cho còn đọc được
    huy(k, doi, x, y, z, co, mo = 1) {
      v.set(x, y, z);
      const to = co * Math.max(1, Math.min(2.6, v.distanceTo(cam.position) / 16));
      m.compose(v, cam.quaternion, s.setScalar(to));
      them(H, DIA, DOI[doi].mau, mo);
      them(H, KGIAP.indexOf(k), GIAP[k].mau, mo);
    },
    xong() { for (const e of [D, H]) { e.visible = e.count > 0; if (e.visible) e.instanceMatrix.needsUpdate = e.instanceColor.needsUpdate = e.geometry.attributes.aO.needsUpdate = true; } }
  };
  return o;
}
