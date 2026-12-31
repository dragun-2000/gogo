// Cảnh quan đêm quanh Ngã Ba: cột đèn lồng dọc các tuyến đường, dây đèn lồng ngang phố, dây bóng nhỏ nối các cột, vệt sáng dưới đất.
import * as T from 'three';
import {denLong} from './decor.js';
import {Gom, Loa} from './kit.js';

const {sin, cos, PI} = Math, TAU = PI * 2, VANG = {loai: 'vang'};

// cot: [{x, z, ax, az}] chỗ đứng và hướng ra lòng đường; cao(x, z): mặt đất; day: các hàng dây ngang phố [z, x trái, x phải]
export function dungPho(cha, cot, cao = () => 0, day = []) {
  const g = new Gom(), L = [], loa = new Loa(cha, cot.length * 3 + day.length * 40 + 1200), V = new T.Vector3();
  const vung = new T.InstancedMesh(new T.CircleGeometry(1, 40).rotateX(-PI / 2), new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'attribute float sg;varying vec2 v;varying float l;void main(){v=position.xz;l=sg;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;varying float l;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(vec3(1.,.55,.20)*d*d*.42*l,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}), cot.length), M = new T.Matrix4(), dau = [];
  vung.frustumCulled = false; vung.renderOrder = 1;
  cot.forEach(({x, z, ax, az}, i) => {
    const y = cao(x, z), P = (u, h) => [x + ax * u, y + h, z + az * u], o = {...VANG, n: 10};
    g.tru(.3, .22, '#2a2228', x, y, z, {n: 8}); g.tru(.2, .42, '#c08a34', x, y + .2, z, {...o, r1: .11}); g.tru(.075, 5.3, '#7a5620', x, y + .5, z, {...o, r1: .055});
    for (const h of [1.1, 3.1, 5.0]) g.them(new T.TorusGeometry(.095, .03, 6, 16).rotateX(PI / 2), '#ffd98a', x, y + h, z, VANG);
    // mặt trống đồng nhỏ trên thân cột
    const quay = Math.atan2(ax, az), tam = P(.09, 4.35);
    g.them(new T.CylinderGeometry(.34, .34, .06, 28).rotateX(PI / 2), '#b67c2c', ...tam, {...VANG, r: [0, quay, 0]}); g.them(new T.TorusGeometry(.34, .035, 8, 28), '#ffdf95', ...tam, {...VANG, r: [0, quay, 0]});
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; V.set(sin(a) * .2, cos(a) * .2, .05).applyAxisAngle(new T.Vector3(0, 1, 0), quay); g.cau(.026, '#ffe2a0', tam[0] + V.x, tam[1] + V.y, tam[2] + V.z, {loai: 'phat', sang: 1.5, n: 6}); }
    // hai cần cong, cần dài vươn ra lòng đường
    for (const [s, l] of [[1, 1.55], [-1, .85]]) {
      const C = Array.from({length: 18}, (_, k) => { const t = k / 17; return new T.Vector3(...P(s * l * t, 5.6 + .55 * sin(t * PI * .72) - .12 * t)); });
      g.them(new T.TubeGeometry(new T.CatmullRomCurve3(C), 20, .035, 7), '#e9b04a', 0, 0, 0, VANG);
      const Q = Array.from({length: 14}, (_, k) => { const a = k / 13 * 4.4, q = .24 * (1 - k / 17); return new T.Vector3(...P(s * (.42 + cos(a) * q), 5.42 + sin(a) * q)); });
      g.them(new T.TubeGeometry(new T.CatmullRomCurve3(Q), 20, .02, 5), '#ffd98a', 0, 0, 0, VANG);
      const e = C[17], k = s > 0 ? 1.45 : 1.05;
      g.que([e.x, e.y, e.z], [e.x, e.y - .28, e.z], .012, '#ffdf95', {...VANG, n: 4});
      L.push([e.x, e.y - .28 - .27 * k, e.z, k, s > 0 ? '#ff3f22' : '#ffb52e']);
      loa.them(e.x, e.y - .28 - .27 * k, e.z, 1.35 * k, s > 0 ? '#ff6a35' : '#ffb347', .5);
    }
    g.cau(.1, '#ffdf95', x, y + 5.95, z, {...VANG, s: [1, 1.5, 1], n: 12});
    vung.setMatrixAt(i, M.makeScale(6.4, 1, 6.4).setPosition(x + ax * 1.5, y + .1, z + az * 1.5));
    dau.push(new T.Vector3(...P(0, 5.5)));
  });
  cha.add(vung);
  const bong = (a, b, vong, n, c1, c2) => { // dây võng giữa hai điểm, có bóng nhỏ
    const q = t => new T.Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - vong * 4 * t * (1 - t), a.z + (b.z - a.z) * t), C = Array.from({length: 13}, (_, i) => q(i / 12));
    g.them(new T.TubeGeometry(new T.CatmullRomCurve3(C), 16, .012, 3), '#201c22', 0, 0, 0);
    for (let i = 0; i < n; i++) { const p = q((i + .5) / n), c = i % 2 ? c1 : c2; g.cau(.05, c, p.x, p.y - .05, p.z, {loai: 'phat', sang: 1.7, n: 6}); if (i % 2 == 0) loa.them(p.x, p.y - .05, p.z, .3, c, .4); }
    return q;
  };
  // dây bóng nối các cột cùng bên cùng đường
  cot.forEach((e, i) => { const j = cot.findIndex((q, k) => k > i && q.k == e.k && q.ben == e.ben); if (j > 0 && dau[i].distanceTo(dau[j]) < 40) bong(dau[i], dau[j], 1.1, 26, '#ffcf6b', '#fff0cf'); });
  // dây đèn lồng ngang phố
  for (const [z, x0, x1, h = 7.6] of day) {
    const q = bong(new T.Vector3(x0, h + cao(x0, z), z), new T.Vector3(x1, h + cao(x1, z), z), 1.15, 18, '#ffcf6b', '#fff0cf'), n = 9;
    for (let i = 0; i < n; i++) { const p = q((i + .5) / n), k = i % 2 ? 1.05 : 1.35, c = i % 2 ? '#ffb52e' : '#ff3a20'; L.push([p.x, p.y - .3 * k - .12, p.z, k, c]); loa.them(p.x, p.y - .3 * k - .12, p.z, 1.0 * k, c, .42); }
  }
  const m = new T.InstancedMesh(denLong(), new T.MeshBasicMaterial({vertexColors: true}), L.length), c = new T.Color();
  L.forEach(([x, y, z, k, mau], i) => { m.setMatrixAt(i, M.makeScale(k, k, k).setPosition(x, y, z)); m.setColorAt(i, c.set(mau).multiplyScalar(1.7)); });
  m.frustumCulled = false; cha.add(m);
  g.xong(cha); loa.bat(); loa.xong();
  // thắp dần từ cuối phố về Ngã Ba. k: 0 tắt hết, 1 sáng hết
  const goc = loa.c.array.slice(0, loa.co * 3), xaNhat = Math.max(...cot.map(e => Math.hypot(e.x, e.z)));
  const sg = new T.InstancedBufferAttribute(new Float32Array(cot.length).fill(1), 1);
  vung.geometry.setAttribute('sg', sg);
  let cu = 1;
  const sang = k => {
    if (k == cu) return;
    cu = k;
    const f = (x, z) => { const u = Math.min(1, Math.max(0, (k * (xaNhat + 14) - (xaNhat - Math.hypot(x, z))) / 14)); return u * u * (3 - 2 * u); };
    for (let i = 0; i < loa.co; i++) { const u = f(loa.p.getX(i), loa.p.getZ(i)); for (let j = 0; j < 3; j++) loa.c.array[i * 3 + j] = goc[i * 3 + j] * u; }
    L.forEach(([x, , z, , mau], i) => m.setColorAt(i, c.set(mau).multiplyScalar(.12 + 1.58 * f(x, z))));
    cot.forEach((e, i) => sg.setX(i, f(e.x, e.z)));
    loa.c.needsUpdate = m.instanceColor.needsUpdate = sg.needsUpdate = true;
  };
  return {loa, sang};
}
