// Cảnh quan đêm quanh Ngã Ba: cột đèn dọc hai bên đường (cột lớn treo đèn lồng, giữa hai cột lớn là cột sen thấp), dây đèn lồng ngang phố,
// dây bóng nhỏ nối các cột, vệt sáng dưới đất. Mỗi kiểu cột chỉ dựng một lần rồi nhân ra, chia theo từng khúc phố để khúc khuất thì khỏi vẽ.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {denLong} from './decor.js';
import {Gom, Loa} from './kit.js';

const {sin, cos, PI, max, min, round} = Math, TAU = PI * 2, VANG = {loai: 'vang'};

// cot: [{x, z, ax, az}] chỗ đứng và hướng ra lòng đường; cao(x, z): mặt đất; day: các hàng dây ngang phố [z, x trái, x phải]
export function dungPho(cha, cot, cao = () => 0, day = []) {
  const g = new Gom(), L = [], bau = [], hat = [], loa = new Loa(cha, cot.length * 9 + day.length * 40 + 200), V = new T.Vector3();
  const vung = new T.InstancedMesh(new T.CircleGeometry(1, 40).rotateX(-PI / 2), new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, vertexShader: 'attribute float sg;varying vec2 v;varying float l;void main(){v=position.xz;l=sg;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;varying float l;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(vec3(1.,.55,.20)*(d*d*.62+pow(d,6.)*.25)*l*' + (SUC ? '.5' : '1.') + ',1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}), cot.length), M = new T.Matrix4(), dau = [];
  vung.frustumCulled = false; vung.renderOrder = 1;
  // ---- hai kiểu cột, dựng ở gốc, hướng +z ra lòng đường
  const lon = () => {
    const g = new Gom(), P = (u, h) => [0, h, u], o = {...VANG, n: 8};
    g.tru(.3, .22, '#2a2228', 0, 0, 0, {n: 8}); g.tru(.2, .42, '#c08a34', 0, .2, 0, {...o, r1: .11}); g.tru(.075, 5.3, '#7a5620', 0, .5, 0, {...o, r1: .055});
    for (const h of [1.1, 3.1, 5.0]) g.them(new T.TorusGeometry(.095, .03, 5, 10).rotateX(PI / 2), '#ffd98a', 0, h, 0, VANG);
    // mặt trống đồng nhỏ trên thân cột
    const tam = P(.09, 4.35);
    g.them(new T.CylinderGeometry(.34, .34, .06, 20).rotateX(PI / 2), '#b67c2c', ...tam, VANG); g.them(new T.TorusGeometry(.34, .035, 6, 20), '#ffdf95', ...tam, VANG);
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.hop(.04, .04, .03, '#ffe2a0', sin(a) * .2, tam[1] + cos(a) * .2 - .02, tam[2] + .04, {loai: 'phat', sang: 1.5}); }
    // hai cần cong, cần dài vươn ra lòng đường
    for (const [s, l] of [[1, 1.55], [-1, .85]]) {
      const C = Array.from({length: 12}, (_, k) => { const t = k / 11; return new T.Vector3(...P(s * l * t, 5.6 + .55 * sin(t * PI * .72) - .12 * t)); });
      g.them(new T.TubeGeometry(new T.CatmullRomCurve3(C), 12, .035, 5), '#e9b04a', 0, 0, 0, VANG);
      const Q = Array.from({length: 12}, (_, k) => { const a = k / 11 * 4.4, q = .24 * (1 - k / 15); return new T.Vector3(...P(s * (.42 + cos(a) * q), 5.42 + sin(a) * q)); });
      g.them(new T.TubeGeometry(new T.CatmullRomCurve3(Q), 12, .02, 4), '#ffd98a', 0, 0, 0, VANG);
      const e = C[11];
      g.que([e.x, e.y, e.z], [e.x, e.y - .28, e.z], .012, '#ffdf95', {...VANG, n: 4});
    }
    return g.cau(.1, '#ffdf95', 0, 5.95, 0, {...VANG, s: [1, 1.5, 1], n: 8});
  };
  const sen = () => {
    const g = new Gom(), o = {...VANG, n: 8};
    g.tru(.17, .3, '#2a2228', 0, 0, 0, {n: 8}); g.tru(.12, .22, '#c08a34', 0, .3, 0, {...o, r1: .06}); g.tru(.045, 2.6, '#7a5620', 0, .5, 0, {...o, r1: .035});
    g.them(new T.TorusGeometry(.07, .025, 5, 10).rotateX(PI / 2), '#ffd98a', 0, 1.7, 0, VANG);
    // đài sen vàng đỡ bầu đèn
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.them(new T.SphereGeometry(.11, 6, 4), k % 2 ? '#ffcf6b' : '#ff9fb8', sin(a) * .17, 3.12, cos(a) * .17, {...VANG, s: [.75, 1.5, .75], r: [cos(a) * .5, 0, -sin(a) * .5]}); }
    return g;
  };
  const LON = [[1.55, 5.6 + .55 * sin(PI * .72) - .12, 1.45, '#ff3f22', '#ff6a35'], [-.85, 5.6 + .55 * sin(PI * .72) - .12, 1.05, '#ffb52e', '#ffb347']];
  const khuc = new Map();
  cot.forEach(({x, z, ax, az, nho}, i) => {
    const y = cao(x, z), P = (u, h) => [x + ax * u, y + h, z + az * u], k = [nho ? 1 : 0, Math.floor(x / 45), Math.floor(z / 45)].join();
    khuc.has(k) || khuc.set(k, []);
    khuc.get(k).push(new T.Matrix4().makeRotationY(Math.atan2(ax, az)).setPosition(x, y, z));
    if (nho) bau.push([x, y + 3.42, z]), loa.them(x, y + 3.42, z, 1.15, '#ffc46a', .62), loa.them(x, y + 3.42, z, 2.6, '#ff9a3c', .13);
    else for (const [u, h, k, c, q] of LON) { const [a, b, d] = P(u, h - .28 - .27 * k); L.push([a, b, d, k, c]); loa.them(a, b, d, 1.35 * k, q, .5); }
    vung.setMatrixAt(i, M.makeScale(nho ? 6.4 : 7.6, 1, nho ? 6.4 : 7.6).setPosition(x + ax * 1.5, y + .1, z + az * 1.5));
    dau.push(new T.Vector3(...P(0, nho ? 3.05 : 5.5)));
  });
  const MAU = [lon(), sen()].map(g => g.xong(new T.Group()).children);
  for (const [k, V] of khuc) for (const q of MAU[+k[0]]) {
    const e = new T.InstancedMesh(q.geometry, q.material, V.length);
    V.forEach((m, i) => e.setMatrixAt(i, m));
    e.computeBoundingSphere();
    cha.add(e);
  }
  cha.add(vung);
  const bong = (a, b, vong, n, c1, c2) => { // dây võng giữa hai điểm, có bóng nhỏ
    const q = t => new T.Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - vong * 4 * t * (1 - t), a.z + (b.z - a.z) * t), C = Array.from({length: 13}, (_, i) => q(i / 12));
    g.them(new T.TubeGeometry(new T.CatmullRomCurve3(C), 16, .012, 3), '#201c22', 0, 0, 0);
    for (let i = 0; i < n; i++) { const p = q((i + .5) / n), c = i % 2 ? c1 : c2; hat.push([p.x, p.y - .05, p.z, c]); if (i % 3 == 0) loa.them(p.x, p.y - .05, p.z, .3, c, .4); }
    return q;
  };
  // dây bóng nối các cột cùng bên cùng đường
  const truoc = new Map();
  cot.forEach((e, i) => { const k = e.k + '|' + e.ben, j = truoc.get(k); truoc.set(k, i); const d = j == null ? 99 : dau[i].distanceTo(dau[j]); if (d < 24) bong(dau[j], dau[i], min(.5, d * .05), round(d * 1.1), '#ffcf6b', '#fff0cf'); });
  // dây đèn lồng ngang phố
  for (const [z, x0, x1, h = 7.6] of day) {
    const q = bong(new T.Vector3(x0, h + cao(x0, z), z), new T.Vector3(x1, h + cao(x1, z), z), 1.15, 18, '#ffcf6b', '#fff0cf'), n = 9;
    for (let i = 0; i < n; i++) { const p = q((i + .5) / n), k = i % 2 ? 1.05 : 1.35, c = i % 2 ? '#ffb52e' : '#ff3a20'; L.push([p.x, p.y - .3 * k - .12, p.z, k, c]); loa.them(p.x, p.y - .3 * k - .12, p.z, 1.0 * k, c, .42); }
  }
  const m = new T.InstancedMesh(denLong(), new T.MeshBasicMaterial({vertexColors: true}), L.length), c = new T.Color();
  L.forEach(([x, y, z, k, mau], i) => { m.setMatrixAt(i, M.makeScale(k, k, k).setPosition(x, y, z)); m.setColorAt(i, c.set(mau).multiplyScalar(1.7)); });
  m.frustumCulled = false; cha.add(m);
  // bầu đèn sen và bóng nhỏ trên dây
  const cham = (g, V, s) => { const e = new T.InstancedMesh(g, new T.MeshBasicMaterial({fog: false}), V.length); V.forEach(([x, y, z, k = '#ffe0a6'], i) => { e.setMatrixAt(i, M.makeScale(1, 1, 1).setPosition(x, y, z)); e.setColorAt(i, c.set(k).multiplyScalar(s)); }); e.frustumCulled = false; cha.add(e); return e; };
  const mBau = cham(new T.SphereGeometry(.24, 12, 9), bau, 1.7), mHat = cham(new T.IcosahedronGeometry(.045, SUC ? 0 : 1), hat, 1.7);
  g.xong(cha); loa.bat(); loa.xong();
  // thắp dần từ cuối phố về Ngã Ba. k: 0 tắt hết, 1 sáng hết
  const goc = loa.c.array.slice(0, loa.co * 3), xaNhat = max(...cot.map(e => Math.hypot(e.x, e.z)));
  const sg = new T.InstancedBufferAttribute(new Float32Array(cot.length).fill(1), 1);
  vung.geometry.setAttribute('sg', sg);
  let cu = 1;
  const sang = k => {
    if (k == cu) return;
    cu = k;
    const f = (x, z) => { const u = Math.min(1, Math.max(0, (k * (xaNhat + 14) - (xaNhat - Math.hypot(x, z))) / 14)); return u * u * (3 - 2 * u); };
    for (let i = 0; i < loa.co; i++) { const u = f(loa.p.getX(i), loa.p.getZ(i)); for (let j = 0; j < 3; j++) loa.c.array[i * 3 + j] = goc[i * 3 + j] * u; }
    L.forEach(([x, , z, , mau], i) => m.setColorAt(i, c.set(mau).multiplyScalar(.12 + 1.58 * f(x, z))));
    for (const [e, V] of [[mBau, bau], [mHat, hat]]) { V.forEach(([x, , z, k = '#ffe0a6'], i) => e.setColorAt(i, c.set(k).multiplyScalar(.1 + 1.6 * f(x, z)))); e.instanceColor.needsUpdate = true; }
    cot.forEach((e, i) => sg.setX(i, f(e.x, e.z)));
    loa.c.needsUpdate = m.instanceColor.needsUpdate = sg.needsUpdate = true;
  };
  return {loa, sang};
}
