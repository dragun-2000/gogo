// Quân cờ và hiệu ứng: X bằng ngọc bích, O sơn then xanh đậm khảm vàng; hạt sáng, vòng sóng, vệt sáng nối ba quân thắng.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {ve} from '../learn/toy.js';

export const MAU = ['#1fd6ad', '#ffc24d']; // màu ánh sáng của từng bên
const PI = Math.PI;
const dun = (s, d = .2) => new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: SUC ? 3 : 5, curveSegments: SUC ? 28 : 48}).translate(0, 0, -d / 2);

function hinhX() {
  const s = new T.Shape(), a = .64, b = .135, L = [[b, 0], [a, a - b], [a - b, a], [0, b]]; // một góc phần tư, xoay bốn lần
  for (let i = 0; i < 4; i++)
    L.slice(0, 3).forEach(([x, y], j) => {
      const c = [1, 0, -1, 0][i], t = [0, 1, 0, -1][i], X = x * c - y * t, Y = x * t + y * c;
      i || j ? s.lineTo(X, Y) : s.moveTo(X, Y);
    });
  return dun(s);
}
function hinhO() {
  const s = new T.Shape().absarc(0, 0, .66, 0, 2 * PI), l = new T.Path().absarc(0, 0, .4, 0, 2 * PI);
  s.holes.push(l);
  return dun(s);
}

export function dungQuan() {
  const gX = hinhX(), gO = hinhO(), gV = new T.TorusGeometry(.53, .028, 8, 56);
  const mX = new T.MeshStandardMaterial({color: '#12b58f', roughness: .16, metalness: .12, emissive: '#0c9f7c', emissiveIntensity: .38, envMapIntensity: 1.5});
  const mO = new T.MeshStandardMaterial({color: '#16294a', roughness: .2, metalness: .35, emissive: '#ffb52e', emissiveIntensity: 0, envMapIntensity: 1.5});
  const mV = new T.MeshStandardMaterial({color: '#f3c258', roughness: .25, metalness: .85, emissive: '#c07a12', emissiveIntensity: .35});
  // Quân đã nằm yên dồn vào lưới nhiều bản: đánh cả trăm quân vẫn chỉ tốn ba lệnh vẽ
  const nam = S => {
    const L = [[gX, mX], [gO, mO], [gV, mV]].map(([g, m]) => ({g, m, e: null})), n = [[], []], mt = new T.Matrix4(), lech = new T.Matrix4().makeTranslation(0, 0, .17);
    const dem = (q, so) => { // đủ chỗ cho `so` bản
      if (q.e && q.e.instanceMatrix.count >= so) return;
      if (q.e) { S.remove(q.e); q.e.dispose(); }
      q.e = new T.InstancedMesh(q.g, q.m, Math.max(64, so * 2));
      q.e.castShadow = true;
      q.e.frustumCulled = false;
      S.add(q.e);
    };
    const ve = () => L.forEach((q, j) => {
      const D = n[j ? 1 : 0];
      dem(q, D.length);
      D.forEach((m, i) => q.e.setMatrixAt(i, j == 2 ? mt.multiplyMatrices(m, lech) : m));
      q.e.count = D.length;
      q.e.instanceMatrix.needsUpdate = true;
    });
    ve();
    return {ve, dat(D) { n[0] = D[0]; n[1] = D[1]; ve(); }};
  };
  const moi = ben => { // quân đang động đậy; mờ, sáng riêng từng quân nên chép vật liệu
    const g = new T.Group(), L = ben ? [[gO, mO], [gV, mV, .17], [gV, mV, -.17]] : [[gX, mX]], mat = [];
    for (const [h, m, z = 0] of L) {
      const c = m.clone(), e = new T.Mesh(h, c);
      e.position.z = z;
      e.castShadow = true;
      g.add(e);
      mat.push([c, c.emissiveIntensity]);
    }
    g.userData = {
      sang(k) { mat.forEach(([m, e]) => { m.emissiveIntensity = e + k * (ben ? .5 : .9); }); },
      mo(k) { mat.forEach(([m]) => { m.transparent = k < 1; m.opacity = k; }); },
      bo() { g.removeFromParent(); mat.forEach(([m]) => m.dispose()); }
    };
    return g;
  };
  return {moi, nam};
}

export function hieuUng(S) {
  const N = SUC ? 420 : 900, p = new Float32Array(N * 3), c = new Float32Array(N * 3), s = new Float32Array(N), L = Array.from({length: N}, () => ({t: 0, d: 0, v: [0, 0, 0], roi: 0, to: 0}));
  const g = new T.BufferGeometry(), at = (k, a, n) => { const b = new T.BufferAttribute(a, n); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); return b; };
  const aP = at('position', p, 3), aC = at('color', c, 3), aS = at('co', s, 1), uCao = {value: 1};
  const hat = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true, uniforms: {uCao},
    vertexShader: 'attribute float co; varying vec3 vC; uniform float uCao; void main() { vC = color; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = co * uCao * projectionMatrix[1][1] / -q.z; }',
    fragmentShader: 'varying vec3 vC; void main() { float r = length(gl_PointCoord - .5) * 2.; float a = exp(-r * r * 5.) + .8 * exp(-r * r * 40.); if (r > 1.) discard; gl_FragColor = vec4(vC * a, 1.);\n#include <colorspace_fragment>\n}'
  }));
  hat.frustumCulled = false;
  S.add(hat);
  let dau = 0;
  const k = new T.Color();
  const ban = (x, y, z, v, mau, {to = .16, d = .8, roi = 3} = {}) => {
    const i = dau++ % N, q = L[i];
    p.set([x, y, z], i * 3);
    k.set(mau).toArray(c, i * 3);
    Object.assign(q, {t: 0, d, v, roi, to});
  };
  const R = (a = 1) => (Math.random() - .5) * 2 * a;

  const vong = Array.from({length: 6}, () => {
    const e = new T.Mesh(new T.RingGeometry(.86, 1, 56).rotateX(-PI / 2), new T.MeshBasicMaterial({transparent: true, blending: T.AdditiveBlending, depthWrite: false}));
    e.visible = false;
    S.add(e);
    return {e, t: 9};
  });
  let iv = 0;
  const vet = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({transparent: true, blending: T.AdditiveBlending, depthWrite: false, map: ve(8, 64, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#000'); q.addColorStop(.42, '#555'); q.addColorStop(.5, '#fff'); q.addColorStop(.58, '#555'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, w, h); })}));
  vet.visible = false;
  S.add(vet);

  // đom đóm lượn quanh sân
  const dd = Array.from({length: SUC ? 22 : 44}, () => ({a: Math.random() * 7, r: 5.5 + Math.random() * 9, y: -1 + Math.random() * 3.5, p: Math.random() * 7}));
  const eD = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(dd.length * 3), 3)), new T.PointsMaterial({color: '#d8ff7a', size: .13, transparent: true, blending: T.AdditiveBlending, depthWrite: false, map: ve(32, 32, (x, w) => { const q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.3, '#888'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, w, w); })}));
  eD.frustumCulled = false;
  S.add(eD);
  let tg = 0;

  return {
    ban,
    co(h) { uCao.value = h; }, // bề cao màn hình tính bằng điểm vẽ
    dap(x, y, z, ben) { // quân vừa đáp xuống ô
      for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI + R(.1), v = 1 + Math.random() * 1.8; ban(x, y, z, [Math.cos(a) * v, 1 + Math.random() * 2.6, Math.sin(a) * v], i % 4 ? MAU[ben] : '#fff4d0', {to: .1 + Math.random() * .16, d: .5 + Math.random() * .5, roi: 6}); }
      const o = vong[iv++ % 6];
      o.t = 0;
      o.e.visible = true;
      o.e.material.color.set(MAU[ben]);
      o.e.position.set(x, y + .02, z);
    },
    vet(x, y, z, ben) { for (let i = 0; i < 3; i++) ban(x + R(.06), y + R(.06), z + R(.06), [R(.3), R(.3), R(.3)], i ? MAU[ben] : '#fff', {to: .3 - i * .07, d: .38, roi: 0}); },
    tam(x, z) { eD.position.set(x, 0, z); }, // đom đóm bay theo chỗ đang nhìn
    nuoc(x, y, z) { for (let i = 0; i < 5; i++) ban(x + R(.5), y, z + R(.5), [R(.5), 1.6 + Math.random() * 1.6, R(.5)], '#bfeaff', {to: .12, d: .6, roi: 7}); },
    bui(x, y, z, mau, n = 24) { for (let i = 0; i < n; i++) ban(x + R(.5), y + R(.2), z + R(.5), [R(.5), .6 + Math.random() * 1.6, R(.5)], mau, {to: .13, d: .9, roi: -.4}); },
    phao(x, y, z, mau) { for (let i = 0; i < 90; i++) { const u = R(), a = Math.random() * 2 * PI, r = Math.sqrt(1 - u * u), v = 4.6 + Math.random() * 1.2; ban(x, y, z, [Math.cos(a) * r * v, u * v, Math.sin(a) * r * v], i % 5 ? mau : '#fff', {to: .34, d: 1.1 + Math.random() * .6, roi: 2.2}); } },
    noi(a, b, k, mau) { // vệt sáng từ ô a tới ô b, k: 0..1 đã kéo tới đâu
      vet.visible = k > 0;
      if (!k) return;
      const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) + 1, t = (k - 1) / 2;
      vet.material.color.set(mau);
      vet.scale.set(d * k, 1, .7);
      vet.rotation.y = -Math.atan2(dz, dx);
      vet.position.set((a[0] + b[0]) / 2 + dx / Math.hypot(dx, dz) * d * t, .14, (a[1] + b[1]) / 2 + dz / Math.hypot(dx, dz) * d * t);
    },
    nhip(dt) {
      tg += dt;
      for (let i = 0; i < N; i++) {
        const q = L[i];
        if (q.t >= q.d) { s[i] = 0; continue; }
        q.t += dt;
        q.v[1] -= q.roi * dt;
        const ham = Math.exp(-dt * 1.4);
        for (let j = 0; j < 3; j++) { q.v[j] *= ham; p[i * 3 + j] += q.v[j] * dt; }
        s[i] = q.to * Math.max(0, 1 - q.t / q.d) ** .7;
      }
      aP.needsUpdate = aC.needsUpdate = aS.needsUpdate = true;
      for (const o of vong) {
        if (!o.e.visible) continue;
        o.t += dt * 1.9;
        o.e.visible = o.t < 1;
        o.e.scale.setScalar(.25 + (1 - (1 - o.t) ** 3) * 1.1);
        o.e.material.opacity = 1 - o.t;
      }
      const a = eD.geometry.attributes.position;
      dd.forEach((q, i) => a.setXYZ(i, Math.sin(q.a + tg * .05) * q.r + Math.sin(tg * .7 + q.p) * .6, q.y + Math.sin(tg * .9 + q.p * 2) * .5, Math.cos(q.a + tg * .05) * q.r + Math.cos(tg * .6 + q.p) * .6));
      a.needsUpdate = true;
      eD.material.opacity = .65 + Math.sin(tg * 2) * .25;
    }
  };
}
