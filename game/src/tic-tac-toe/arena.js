// Sân cờ giữa hồ sen lúc chạng vạng: bàn đá viền trống đồng tự nới ra, thủy đình, núi đá, đèn lồng, hoa đăng. Dựng hết bằng mã, không tải tệp nào.
// Trục z là trục hai người đối mặt: bên 0 đứng phía +z, bên 1 phía -z. Mặt bàn cờ ở y = 0, mặt nước ở NUOC. Ô [x, z] có tâm ở (x, 0, z), rộng một mét.
// Bàn nới tới đâu thì cảnh quanh hồ (đình, tre, đèn, sen) dạt ra tới đó, xem gian() và noi().
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {SUC} from '../graphics/device.js';
import {cau, hop, nhom, them, tien, tru, ve} from '../learn/toy.js';

export const NUOC = -1.55;
const NUA = 4.5, VIEN = .95; // NUA: nửa bề rộng bàn lúc đầu; VIEN: bề rộng viền trống đồng quanh bàn
const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
const TRANG = V(.36, .135, -1).normalize();
// số ngẫu nhiên cố định cho cảnh nào cũng như nhau
const gieo = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// màu trời theo hướng nhìn, dùng chung cho vòm trời và bóng nước
const TROI = `
uniform vec3 uTrang;
vec3 mauTroi(vec3 d) {
  float h = max(d.y, 0.);
  vec3 c = mix(vec3(1., .50, .25), vec3(.66, .33, .42), smoothstep(0., .13, h));
  c = mix(c, vec3(.13, .20, .46), smoothstep(.08, .36, h));
  c = mix(c, vec3(.018, .045, .15), smoothstep(.3, .95, h));
  float t = max(dot(d, uTrang), 0.);
  return c + vec3(1., .72, .42) * (pow(t, 18.) * .22 + pow(t, 220.) * .5);
}`;
const RA = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

function bauTroi() {
  return new T.Mesh(new T.SphereGeometry(300, 48, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: {uTrang: {value: TRANG}, uT: {value: 0}},
    vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD; uniform float uT; ${TROI}
float n2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float nh(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(n2(i), n2(i + vec2(1, 0)), f.x), mix(n2(i + vec2(0, 1)), n2(i + 1.), f.x), f.y); }
void main() {
  vec3 d = normalize(vD), c = mauTroi(d);
  // dải mây mỏng hắt nắng cuối ngày
  vec2 q = d.xz / (d.y + .22) * vec2(1.1, 1.9);
  float m = nh(q * vec2(1.3, 1.) + uT * .01) * .6 + nh(q * vec2(3.1, 2.3) - uT * .013) * .4;
  m = smoothstep(.5, .85, m) * smoothstep(.02, .09, d.y) * smoothstep(.55, .18, d.y);
  c = mix(c, vec3(1., .56, .42) * .9, m * .5);
  // sao
  vec2 g = vec2(atan(d.x, d.z) * 60., d.y * 70.), o = floor(g);
  float s = n2(o), r = length(fract(g) - .5 - (vec2(n2(o + 7.), n2(o + 3.)) - .5) * .6);
  c += step(.93, s) * smoothstep(.09, .0, r) * smoothstep(.2, .6, d.y) * (.6 + .4 * sin(uT * 2. + s * 90.)) * vec3(.9, .95, 1.);
  // trăng
  float t = acos(clamp(dot(d, uTrang), -1., 1.)), v = smoothstep(.0385, .0365, t);
  c = mix(c, vec3(1., .93, .76) * (1.45 - .35 * nh(d.xy * 60.)), v);
  gl_FragColor = vec4(c, 1.);${RA}}`
  }));
}

function matNuoc(den) {
  const m = new T.ShaderMaterial({
    uniforms: {uTrang: {value: TRANG}, uT: {value: 0}, uDen: {value: den}},
    vertexShader: 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 vP; uniform float uT; uniform vec4 uDen[${den.length}]; ${TROI}
void main() {
  vec3 e = vP - cameraPosition; float xa = length(e); e /= xa;
  vec2 p = vP.xz; float k = 1. / (1. + xa * .05);
  vec2 g = vec2(sin(p.x * 1.1 + uT * .9 + sin(p.y * .7)) + .6 * sin(p.x * 2.3 - p.y * 1.7 + uT * 1.5), sin(p.y * 1.3 - uT * .8 + sin(p.x * .6)) + .6 * sin(p.y * 2.9 + p.x * 1.1 - uT * 1.2));
  vec3 n = normalize(vec3(g.x * .035 * k, 1., g.y * .05 * k)), r = reflect(e, n); r.y = abs(r.y);
  float f = .06 + .94 * pow(1. - max(dot(-e, n), 0.), 4.);
  vec3 c = mix(vec3(.006, .052, .075), mauTroi(r), clamp(f * 1.1, 0., 1.));
  c += vec3(1., .78, .5) * pow(max(dot(r, uTrang), 0.), 420.) * 2.2;
  // bóng đèn kéo dài trên mặt nước
  for (int i = 0; i < ${den.length}; i++) {
    vec3 l = uDen[i].xyz - vP; float d = max(dot(l, r), 0.); vec3 h = l - r * d; h.y *= .35;
    c += vec3(1., .5, .18) * exp(-dot(h, h) * 2.6) * uDen[i].w * (.35 + f);
  }
  c = mix(c, vec3(.95, .47, .26), smoothstep(45., 190., xa) * .8);
  gl_FragColor = vec4(c, 1.);${RA}}`
  });
  return new T.Mesh(new T.CircleGeometry(290, 64).rotateX(-PI / 2).translate(0, NUOC, 0), m);
}

// dãy núi đá vôi: dải lưới cong quanh hồ, chân núi tan vào sương
function nui(r, cao, mau, chan, hat) {
  const rnd = gieo(hat), N = 420, dinh = Array.from({length: 30}, () => ({a: rnd() * 2 * PI, h: .3 + rnd() * .7, w: .05 + rnd() * .09})), p = [], c = [], ix = [], m = new T.Color(mau), s = new T.Color(chan);
  for (let i = 0; i <= N; i++) {
    const a = i / N * 2 * PI;
    let h = .12;
    for (const q of dinh) { // ngọn tròn đầu, sườn dựng
      const d = Math.abs(Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a))) / q.w;
      if (d < 1) h = Math.max(h, q.h * (1 - d ** 1.7) ** .85);
    }
    h = (h + Math.sin(a * 97 + hat) * .015 + Math.sin(a * 211) * .01) * cao;
    for (const [y, k] of [[NUOC - .5, 0], [NUOC + h * .45, .55], [NUOC + h, 1]]) {
      p.push(Math.sin(a) * r, y, Math.cos(a) * r);
      const e = s.clone().lerp(m, k);
      c.push(e.r, e.g, e.b);
    }
    if (i < N) for (const j of [0, 1]) { const b = i * 3 + j; ix.push(b, b + 3, b + 1, b + 1, b + 3, b + 4); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  return new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, fog: false}));
}

// mái ngói cong bốn góc: W, D nửa bề ngang và sâu ở diềm mái
function mai(cha, m, W, D, h, y, cong = .5) {
  const R = Math.max(.15, W - D * .9), p = [], uv = [], ix = [], N = 14, M = 6;
  const canh = [[[-W, D], [W, D], [-R, .04], [R, .04]], [[W, -D], [-W, -D], [R, -.04], [-R, -.04]], [[W, D], [W, -D], [R, .04], [R, -.04]], [[-W, -D], [-W, D], [-R, -.04], [-R, .04]]];
  for (const [a, b, c, d] of canh) {
    const o = p.length / 3, rong = Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (let j = 0; j <= M; j++)
      for (let i = 0; i <= N; i++) {
        const u = i / N, v = j / M, gx = (a[0] + (b[0] - a[0]) * u) * (1 - v) + (c[0] + (d[0] - c[0]) * u) * v, gz = (a[1] + (b[1] - a[1]) * u) * (1 - v) + (c[1] + (d[1] - c[1]) * u) * v;
        p.push(gx, h * v ** 1.45 + cong * Math.abs(u * 2 - 1) ** 5 * (1 - v) ** 2, gz);
        uv.push(u * rong * 1.1, v * 2);
      }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const q = o + j * (N + 1) + i; ix.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  them(cha, g, m, 0, y, 0);
}

// gộp mọi lưới tĩnh cùng vật liệu thành một
function gop(g) {
  g.updateMatrixWorld(true);
  const L = new Map();
  g.traverse(e => { if (e.isMesh) L.set(e.material, [...L.get(e.material) || [], e]); });
  const ra = new T.Group();
  for (const [m, D] of L) {
    const e = new T.Mesh(mergeGeometries(D.map(q => { const k = q.geometry.index ? q.geometry.toNonIndexed() : q.geometry.clone(); for (const t in k.attributes) if (!/^(position|normal|uv)$/.test(t)) k.deleteAttribute(t); return k.applyMatrix4(q.matrixWorld); })), m);
    e.castShadow = e.receiveShadow = true;
    ra.add(e);
  }
  return ra;
}

// hoa văn mặt trống đồng: mặt trời giữa, các vành răng cưa, vòng tròn có chấm, chim bay
const matTrong = (nen, net) => ve(1024, 1024, (c, w) => {
  const g = c.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w / 2);
  nen.forEach((m, i) => g.addColorStop(i / (nen.length - 1), m));
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
  c.translate(w / 2, w / 2);
  c.strokeStyle = c.fillStyle = net;
  const vong = (r, d = 3) => { c.lineWidth = d; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  const quanh = (n, f) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * 2 * PI); f(i); c.restore(); } };
  const rang = (r, d, n) => quanh(n, () => { c.beginPath(); c.moveTo(-r * PI / n, -r); c.lineTo(0, -r - d); c.lineTo(r * PI / n, -r); c.fill(); });
  {
    quanh(14, () => { c.beginPath(); c.moveTo(-26, -70); c.lineTo(0, -215); c.lineTo(26, -70); c.fill(); });
    c.beginPath(); c.arc(0, 0, 84, 0, 7); c.fill();
    vong(232, 5); vong(246); rang(256, 26, 60); vong(292);
  }
  vong(318, 5); vong(332);
  quanh(58, () => { c.lineWidth = 3; c.beginPath(); c.arc(0, -350, 11, 0, 7); c.stroke(); c.beginPath(); c.arc(0, -350, 3.5, 0, 7); c.fill(); });
  vong(368); vong(376);
  quanh(18, () => { // chim lạc: mỏ dài, cánh xòe, đuôi vểnh
    c.translate(0, -412);
    c.beginPath(); c.moveTo(-60, 2); c.lineTo(-34, -7); c.quadraticCurveTo(-26, -18, -17, -7); c.lineTo(-4, -4); c.lineTo(22, -36); c.lineTo(34, -32); c.lineTo(20, -4); c.lineTo(56, -4); c.lineTo(58, 5); c.lineTo(18, 9); c.lineTo(-10, 12); c.lineTo(-34, 24); c.lineTo(-22, 5); c.fill();
  });
  vong(446); vong(454); rang(462, 24, 110); vong(494, 6); vong(506, 4);
});

// dải hoa văn chim lạc cho viền bàn, lặp lại theo chiều dài
const bangChim = () => {
  const t = ve(768, 256, (c, w, h) => {
    c.fillStyle = '#2f5650';
    c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = '#dcb96a';
    for (const y of [10, 24, 66, h - 66, h - 24, h - 10]) c.fillRect(0, y - 2, w, 4);
    for (let i = 0; i < 32; i++) { const x = i * 24; c.beginPath(); c.moveTo(x, 62); c.lineTo(x + 12, 30); c.lineTo(x + 24, 62); c.fill(); c.lineWidth = 3; c.beginPath(); c.arc(x + 12, h - 45, 8, 0, 7); c.stroke(); }
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(96 + i * 192, h / 2 + 2);
      c.scale(1.4, 1.4);
      c.beginPath(); c.moveTo(-60, 2); c.lineTo(-34, -7); c.quadraticCurveTo(-26, -18, -17, -7); c.lineTo(-4, -4); c.lineTo(22, -36); c.lineTo(34, -32); c.lineTo(20, -4); c.lineTo(56, -4); c.lineTo(58, 5); c.lineTo(18, 9); c.lineTo(-10, 12); c.lineTo(-34, 24); c.lineTo(-22, 5); c.fill();
      c.restore();
    }
  });
  t.wrapS = T.RepeatWrapping;
  return t;
};

export function dungSan(S, R) {
  const DEN = [], tinh = [], raiLa = [], lac = [];
  const den = (x, y, z, w, sx = Math.sign(x), sz = Math.sign(z)) => { DEN.push(new T.Vector4(x, y, z, w)); dDen.push([x, z, sx, sz]); };
  const dDen = [], dat_ = []; // dDen: chỗ gốc của từng đèn; dat_: các cụm cảnh dạt ra theo bàn
  // một cụm cảnh nằm về phía nào của bàn (sx, sz: -1, 0, 1): bàn nới thì dạt ra phía đó
  const gian = (sx, sz) => { const g = new T.Group(); dat_.push({g, sx, sz}); return g; };
  // phần đứng yên của mỗi phía dồn chung một nhóm, lát nữa gộp theo vật liệu cho ít lệnh vẽ
  const gianTinh = (sx, sz) => { let q = dat_.find(e => e.tinh && e.sx == sx && e.sz == sz); if (!q) { tinh.push(gian(sx, sz)); q = dat_.at(-1); q.tinh = true; } return q.g; };
  const M = (color, o = {}) => new T.MeshStandardMaterial({color, roughness: .7, ...o});
  const mDong = M('#a8824c', {roughness: .38, metalness: .75}), mDa = M('#8d8b92', {roughness: .9}), mGo = M('#5a2a1c', {roughness: .55}), mVang = M('#e8b84a', {roughness: .3, metalness: .8});
  const mSang = new T.MeshBasicMaterial({color: new T.Color('#ffb55a').multiplyScalar(1.6)});

  const troi = bauTroi();
  S.fog = new T.Fog('#c9785c', 38, 260);
  // ánh phản chiếu trên đồ bóng lấy từ chính bầu trời này
  const pm = new T.PMREMGenerator(R), Sm = new T.Scene();
  Sm.add(troi.clone(), new T.Mesh(new T.CircleGeometry(200, 32).rotateX(-PI / 2).translate(0, -3, 0), new T.MeshBasicMaterial({color: '#0d2a38'})));
  S.environment = pm.fromScene(Sm, .02, .1, 400).texture;
  S.environmentIntensity = .75;
  pm.dispose();

  S.add(new T.HemisphereLight('#b9c4ff', '#6b4a48', 1.15));
  const nang = new T.DirectionalLight('#ffe0b4', 2.5);
  nang.position.set(-7, 11, 6);
  nang.castShadow = true;
  nang.shadow.mapSize.setScalar(SUC ? 1024 : 2048);
  Object.assign(nang.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 50});
  nang.shadow.normalBias = .03;
  nang.shadow.radius = 3;
  S.add(nang, nang.target);

  const nuiXa = new T.Group();
  nuiXa.add(nui(215, 44, '#a8708a', '#ec9a70', 5), nui(165, 27, '#6d5488', '#d98870', 11), nui(118, 13, '#3d3f70', '#b8747a', 23));

  // ---- bàn cờ: đế đồng, viền hoa văn trống đồng, mạch ngọc sáng giữa các phiến đá ngà
  const bo = new T.Group();
  S.add(bo);
  const mMach = new T.MeshBasicMaterial({color: '#8ff5dc'}), mach = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), mMach);
  mach.position.y = .02;
  const de = [[VIEN * 2 - .1, -.32, .5, mDong], [VIEN * 2 - .7, -.85, .7, mDong], [VIEN * 2 - .2, -1.5, .8, mDong]].map(([rong, y, cao, m]) => { const e = new T.Mesh(new T.BoxGeometry(1, cao, 1), m); e.position.y = y; e.castShadow = e.receiveShadow = true; e.userData.them = rong; bo.add(e); return e; });
  bo.add(mach);
  const mVan = M('#fff', {map: bangChim(), roughness: .42, metalness: .55}), BANG = 2.85; // một đoạn hoa văn dài bấy nhiêu mét
  const canh = [0, 1, 2, 3].map(i => { // bốn dải viền, vát góc 45 độ
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(8), 2));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
    g.setIndex([0, 1, 2, 2, 1, 3]);
    const e = new T.Mesh(g, mVan);
    e.receiveShadow = true;
    e.frustumCulled = false;
    bo.add(e);
    return e;
  });
  const nep = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const e = new T.Mesh(new T.BoxGeometry(1, 1, 1), mVang); e.castShadow = true; bo.add(e); return e; }); // nẹp vàng: bốn trong, bốn ngoài
  const k = [-NUA, -NUA, NUA, NUA]; // mép bàn đang vẽ: trái, xa, phải, gần; đuổi dần theo kDich
  let kDich = [...k], oMoi = true;
  const veVien = () => {
    const [x0, z0, x1, z1] = k, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, V_ = VIEN;
    mach.scale.set(w, 1, d);
    mach.position.set(cx, .02, cz);
    for (const e of de) { e.scale.set(w + e.userData.them, 1, d + e.userData.them); e.position.x = cx; e.position.z = cz; }
    const X0 = x0 - V_, Z0 = z0 - V_, X1 = x1 + V_, Z1 = z1 + V_;
    [[[x0, z1], [X0, Z1], [x1, z1], [X1, Z1]], [[x1, z0], [X1, Z0], [x0, z0], [X0, Z0]], [[x1, z1], [X1, Z1], [x1, z0], [X1, Z0]], [[x0, z0], [X0, Z0], [x0, z1], [X0, Z1]]].forEach((L, i) => {
      const {position: p, uv} = canh[i].geometry.attributes, doc = i > 1;
      L.forEach(([x, z], j) => { p.setXYZ(j, x, .005, z); const t = doc ? z : x; uv.setXY(j, (i == 1 || i == 2 ? -t : t) / BANG, j % 2 ? 0 : 1); });
      p.needsUpdate = uv.needsUpdate = true;
    });
    [[w, 0, .05], [w + V_ * 2, V_, 0]].forEach(([dai, r, y], j) => {
      const ng = d + r * 2, t = .09 + j * .05;
      [[cx, z0 - r, dai + t, t], [cx, z1 + r, dai + t, t], [x0 - r, cz, t, ng + t], [x1 + r, cz, t, ng + t]].forEach(([x, z, sx, sz], i) => { const e = nep[j * 4 + i]; e.position.set(x, y, z); e.scale.set(sx, .12, sz); });
    });
  };
  // phiến đá: một lưới nhiều bản, thiếu chỗ thì đúc lưới gấp đôi
  const vanDa = ve(256, 256, (c, w) => {
    const r = gieo(3);
    c.fillStyle = '#f6f1e4';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 16; i++) { // vân đá mờ
      c.strokeStyle = `rgba(${150 + r() * 40 | 0},${140 + r() * 30 | 0},120,${.05 + r() * .1})`;
      c.lineWidth = 1 + r() * 3;
      let x = r() * w, y = r() * w;
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 0; j < 7; j++) c.lineTo(x += (r() - .3) * 60, y += (r() - .4) * 50);
      c.stroke();
    }
  });
  const gO = hop(.94, .2, .94, .035), mO = M(new T.Color('#fff6e2').multiplyScalar(1.25), {map: vanDa, roughness: .34}), da = new Map(), noiLen = [];
  let da_ = null;
  const ducDa = n => {
    const e = new T.InstancedMesh(gO, mO, n);
    e.castShadow = false;
    e.receiveShadow = true;
    e.frustumCulled = false;
    e.count = 0;
    if (da_) { S.remove(da_); da_.dispose(); }
    da_ = e;
    S.add(e);
    const t = new T.Color();
    for (const o of da.values()) { o.i = e.count++; datDa(o); e.setColorAt(o.i, t.set((o.x + o.z) % 2 ? '#ffffff' : '#e9e6da')); }
  };
  const mt = new T.Matrix4();
  const datDa = o => { da_.setMatrixAt(o.i, mt.makeTranslation(o.x, -.0 - o.sau, o.z)); da_.instanceMatrix.needsUpdate = true; };
  // Bàn có tới khung [trái, xa, phải, gần] tính theo ô. Phiến mới trồi lên từ dưới nước, gần chỗ `tu` trước. tu null: có sẵn ngay
  const noi = (khung, tu) => {
    const t = new T.Color();
    for (let x = khung[0]; x <= khung[2]; x++) for (let z = khung[1]; z <= khung[3]; z++) {
      const ma = x + ',' + z;
      if (da.has(ma)) continue;
      const o = {x, z, sau: tu ? 1.5 : 0, cho: tu ? Math.hypot(x - tu[0], z - tu[1]) * .05 : 0, i: 0};
      da.set(ma, o);
      if (da_ && da_.count < da_.instanceMatrix.count) { o.i = da_.count++; datDa(o); da_.setColorAt(o.i, t.set((x + z) % 2 ? '#ffffff' : '#e9e6da')); da_.instanceColor.needsUpdate = true; } else ducDa(Math.max(512, da.size * 2));
      if (tu) noiLen.push(o);
    }
    kDich = [khung[0] - .5, khung[1] - .5, khung[2] + .5, khung[3] + .5];
    if (!tu) k.splice(0, 4, ...kDich);
    oMoi = true;
  };
  const moi = khung => { da.clear(); noiLen.length = 0; da_.count = 0; noi(khung, null); }; // ván mới: thu bàn về như đầu
  ducDa(512);

  // ---- hai bục trống nhỏ cho hai người, nhô lên hụp xuống được
  const mMatNho = M('#fff', {map: matTrong(['#d9a95a', '#8a6a3c', '#5f5a42'], '#2a3a30'), roughness: .4, metalness: .6});
  const buc = [1, -1].map(s => {
    const g = nhom(S);
    them(g, tien([[.8, -4], [.82, -.75], [.7, -.5], [.74, -.25], [.96, -.14], [.98, -.04], [.94, 0]]), mDong);
    them(g, new T.CircleGeometry(.95, 48).rotateX(-PI / 2), mMatNho, 0, .002);
    return g;
  });

  // ---- cột đèn lồng lụa ở bốn góc
  const mLong = ['#ff5a3c', '#ffb02e', '#ff6f91', '#35c9a8'].map(c => M(c, {emissive: c, emissiveIntensity: .85, roughness: .6}));
  const gLong = tien([[.1, -.34], [.3, -.26], [.42, 0], [.3, .26], [.1, .34]]);
  let dem = 0;
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const X = x * 7.6, Z = z * 8.6, tuong = gianTinh(x, z), S = gian(x, z);
    them(tuong, tru(.5, .62, .5, 8), mDa, X, NUOC + .2, Z);
    them(tuong, tru(.07, .1, 4.6, 10), mGo, X, NUOC + 2.6, Z);
    them(tuong, hop(1.9, .1, .1), mGo, X - x * .5, NUOC + 4.7, Z);
    them(tuong, cau(.12), mVang, X, NUOC + 4.95, Z);
    for (const k of [0, 1]) {
      const treo = nhom(S, X - x * (.35 + k * .85), NUOC + 4.66, Z), g = new T.Group(), mau = mLong[dem++ % 4], to = k ? .82 : 1;
      them(g, tru(.012, .012, .5, 5), mVang, 0, -.25, 0);
      them(g, gLong, mau, 0, -.5 - .34 * to, 0, {s: [to, to, to]});
      for (const y of [-.5, -.5 - .68 * to]) them(g, tru(.13, .13, .05, 12), mVang, 0, y, 0);
      them(g, new T.ConeGeometry(.06, .4, 8), mau, 0, -.72 - .68 * to, 0, {r: [PI, 0, 0]});
      treo.add(...gop(g).children);
      lac.push(treo);
    }
    den(X - x * .7, NUOC + 3.9, Z, .9);
  }
  // đèn đá thấp hai bên bàn cờ
  for (const x of [-1, 1]) for (const z of [-2.6, 2.6]) {
    const X = x * 7.2, tuong = gianTinh(x, 0);
    them(tuong, tru(.42, .5, .5, 6), mDa, X, NUOC + .2, z);
    them(tuong, tru(.13, .2, .7, 6), mDa, X, NUOC + .8, z);
    them(tuong, tru(.34, .22, .16, 6), mDa, X, NUOC + 1.2, z);
    them(tuong, tru(.2, .2, .34, 6), mSang, X, NUOC + 1.44, z);
    them(tuong, new T.ConeGeometry(.5, .34, 6), mDa, X, NUOC + 1.78, z);
    den(X, NUOC + 1.45, z, .55, x, 0);
  }

  // ---- thủy đình hai tầng mái phía xa, tháp nhỏ ở hướng ngược lại
  const ngoi = ve(64, 64, (c, w) => { c.fillStyle = '#7d3325'; c.fillRect(0, 0, w, w); c.fillStyle = '#a84d35'; c.fillRect(8, 0, 30, w); c.fillStyle = '#5c2219'; c.fillRect(0, 0, 8, w); c.fillStyle = 'rgba(40,10,8,.45)'; for (let y = 0; y < w; y += 16) c.fillRect(0, y, w, 3); });
  ngoi.wrapS = ngoi.wrapT = T.RepeatWrapping;
  ngoi.repeat.set(2, 2);
  const mNgoi = M('#fff', {map: ngoi, side: T.DoubleSide, roughness: .75}), mTuong = M('#c98d55', {emissive: '#ff8a3a', emissiveIntensity: .35});
  const sauDinh = gianTinh(0, -1), truocDinh = gianTinh(0, 1);
  const dinh = nhom(sauDinh, 0, NUOC, -28);
  them(dinh, hop(12.4, .9, 8.4, .1), mDa, 0, .25, 0);
  them(dinh, hop(11.4, .3, 7.4, .08), mDa, 0, .8, 0);
  for (let i = 0; i < 4; i++) for (const z of [-2.8, 2.8]) them(dinh, tru(.17, .2, 3.3, 10), mGo, -4.5 + i * 3, 2.55, z);
  them(dinh, hop(7.6, 2.7, 3.6, .05), mTuong, 0, 2.3, 0);
  for (let i = -1; i < 2; i++) them(dinh, hop(1.5, 1.9, .1, .03), mSang, i * 2.3, 2.1, 1.82);
  for (let i = -1; i < 2; i++) for (const k of [-.38, 0, .38]) them(dinh, hop(.07, 1.9, .12, .02), mGo, i * 2.3 + k, 2.1, 1.86);
  them(dinh, hop(10.6, .3, 6.6, .05), mGo, 0, 4.1, 0);
  mai(dinh, mNgoi, 7, 5, 1.9, 4.15, 1);
  them(dinh, hop(5, 1.1, 2.6, .05), mTuong, 0, 5.9, 0);
  for (let i = -2; i < 3; i++) them(dinh, hop(.62, .6, .1, .02), mSang, i * .9, 5.95, 1.3);
  mai(dinh, mNgoi, 4.3, 3, 1.9, 6.3, .85);
  them(dinh, hop(3.7, .22, .22, .06), mVang, 0, 8.2, 0);
  them(dinh, cau(.3), mVang, 0, 8.5, 0);
  for (let i = 0; i < 5; i++) them(dinh, hop(3.4, .2, .7, .04), mDa, 0, .6 - i * .2, 4.4 + i * .6);
  den(-2.3, NUOC + 2.2, -24.5, 3.2, 0); den(2.3, NUOC + 2.2, -24.5, 3.2, 0);
  const thap = nhom(truocDinh, 0, NUOC, 30);
  them(thap, tru(4.4, 4.8, .9, 8), mDa, 0, .2, 0);
  for (let t = 0, y = .6, w = 2.1; t < 4; t++, w *= .8) {
    them(thap, hop(w * 1.5, 1.9, w * 1.5, .05), mTuong, 0, y + .95, 0);
    for (const s of [-1, 1]) them(thap, hop(w * .5, 1.1, .1, .03), mSang, 0, y + .9, s * w * .76);
    mai(thap, mNgoi, w * 1.45, w * 1.4, .95, y + 1.85, .55);
    y += 2.5;
  }
  them(thap, new T.ConeGeometry(.18, 1.6, 8), mVang, 0, 11, 0);
  den(0, NUOC + 2, 26, 2.6);

  const rai = (g, m, L, S_ = S) => { const e = new T.InstancedMesh(g, m, L.length); L.forEach((q, i) => e.setMatrixAt(i, q)); e.computeBoundingSphere(); S_.add(e); return e; };
  // ---- bốn cù lao tre
  const mDat = M('#35503a', {roughness: 1}), mTre = M('#5f8a3e', {roughness: .5}), mLa = M('#3f7a45', {side: T.DoubleSide, roughness: .8}), rnd = gieo(77);
  const gLa = new T.PlaneGeometry(.16, 1, 1, 3), pl = gLa.attributes.position;
  for (let i = 0; i < pl.count; i++) { const t = .5 - pl.getY(i); pl.setXYZ(i, pl.getX(i) * Math.sin(Math.min(1, t * 1.1 + .15) * PI), -t, -t * t * .35); }
  gLa.computeVertexNormals();
  const thanL = new T.Object3D();
  for (const [cx, cz, n] of [[-15, -11, 15], [16, -14, 13], [-17, 13, 12], [15, 15, 12]]) {
    const tuong = gianTinh(Math.sign(cx), Math.sign(cz)), soLa = [];
    them(tuong, cau(3.4, 20), mDat, cx, NUOC - .5, cz, {s: [1, .28, .8]});
    for (let i = 0; i < n; i++) {
      const x = cx + (rnd() - .5) * 4, z = cz + (rnd() - .5) * 2.6, h = 6 + rnd() * 4.5, a = rnd() * 7, ng = .04 + rnd() * .1;
      them(tuong, tru(.05, .085, h, 7), mTre, x + Math.sin(a) * ng * h / 2, NUOC + h / 2, z + Math.cos(a) * ng * h / 2, {r: [Math.cos(a) * ng, 0, -Math.sin(a) * ng]});
      for (let j = 0; j < (SUC ? 22 : 34); j++) {
        const t = .35 + rnd() * .68;
        thanL.position.set(x + Math.sin(a) * ng * h * t + (rnd() - .5) * 1.1, NUOC + h * t, z + Math.cos(a) * ng * h * t + (rnd() - .5) * 1.1);
        thanL.rotation.set(-.5 - rnd() * .8, rnd() * 7, 0, 'YXZ');
        thanL.scale.setScalar(.8 + rnd() * .8);
        thanL.updateMatrix();
        soLa.push(thanL.matrix.clone());
      }
    }
    raiLa.push([gLa, mLa, soLa, tuong]);
  }
  // gộp lưới tĩnh của từng cụm, giữ nguyên nhóm để còn dạt ra
  for (const g of tinh) { const q = gop(g); g.clear(); g.add(...q.children); }
  raiLa.forEach(q => rai(...q));
  for (const {g} of dat_) { S.add(g); g.traverse(e => { e.castShadow = false; }); } // cảnh quanh hồ đổ bóng xuống nước thì không ai thấy

  // ---- sen: lá tròn khuyết, hoa hồng cánh đậm đầu
  const dat = (x, y, z, r, s, n = 0) => { thanL.position.set(x, y, z); thanL.rotation.set(n, r, 0, 'YXZ'); thanL.scale.setScalar(s); thanL.updateMatrix(); return thanL.matrix.clone(); };
  const choSen = () => { for (;;) { const a = rnd() * 7, r = 9.5 + rnd() ** 1.6 * 24, x = Math.sin(a) * r, z = Math.cos(a) * r; if ((Math.abs(z) < 21 || Math.abs(x) > 8) && (Math.abs(x) > 4.5 || Math.abs(z) > 13)) return [x, z]; } };
  const GOC4 = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({x, z, la: [], hoa: [], g: gian(x, z)}));
  for (let i = 0; i < 46; i++) {
    const [x, z] = choSen(), G = GOC4.find(q => q.x * x >= 0 && q.z * z >= 0);
    for (let j = 0; j < 4; j++) G.la.push(dat(x + (rnd() - .5) * 2.6, NUOC + .03 + j * .012, z + (rnd() - .5) * 2.6, rnd() * 7, .35 + rnd() * .55));
    if (i % 2) G.hoa.push(dat(x, NUOC + .3, z, rnd() * 7, .7 + rnd() * .5, (rnd() - .5) * .3));
  }
  const gSen = new T.CircleGeometry(1, 26, .16, 2 * PI - .32).rotateX(-PI / 2), ps = gSen.attributes.position;
  for (let i = 0; i < ps.count; i++) ps.setY(i, Math.hypot(ps.getX(i), ps.getZ(i)) ** 3 * .07);
  gSen.computeVertexNormals();
  const mSen = M('#2f7d57', {side: T.DoubleSide, roughness: .6});
  for (const q of GOC4) if (q.la.length) rai(gSen, mSen, q.la, q.g);
  const canhHoa = [];
  for (const [n, ng, to] of [[9, 1.05, .46], [8, .6, .44], [6, .25, .38]])
    for (let i = 0; i < n; i++) {
      const g = new T.SphereGeometry(1, 8, 8).scale(.13, .5 * to / .46, .035).translate(0, .42 * to / .46, 0).rotateX(ng).rotateY(i / n * 2 * PI + ng * 2), q = g.attributes.position, c = new Float32Array(q.count * 3), a = new T.Color('#fff0ee'), b = new T.Color('#ff5f92'), k = new T.Color();
      for (let j = 0; j < q.count; j++) k.lerpColors(a, b, Math.min(1, Math.hypot(q.getX(j), q.getY(j), q.getZ(j)) * 1.3)).toArray(c, j * 3);
      g.setAttribute('color', new T.BufferAttribute(c, 3));
      canhHoa.push(g);
    }
  const gHoa = mergeGeometries(canhHoa), mHoa = M('#fff', {vertexColors: true, roughness: .55, emissive: '#ff6f9a', emissiveIntensity: .12});
  for (const q of GOC4) { if (q.hoa.length) rai(gHoa, mHoa, q.hoa, q.g); S.add(q.g); }

  // ---- hoa đăng trôi trên hồ, đèn trời bay lên, đom đóm
  const dang = Array.from({length: 26}, () => { const [x, z] = choSen(); return {x, z, p: rnd() * 7}; });
  const gDang = mergeGeometries([new T.CylinderGeometry(.2, .15, .3, 6).toNonIndexed(), new T.ConeGeometry(.34, .1, 6).rotateX(PI).translate(0, -.15, 0).toNonIndexed()]);
  const eDang = rai(gDang, new T.MeshBasicMaterial({color: new T.Color('#ff7a2a').multiplyScalar(1.1)}), dang.map(q => dat(q.x, NUOC + .2, q.z, 0, 1)));
  const bay = Array.from({length: 44}, () => { const a = rnd() * 2 * PI, r = 32 + rnd() * 70; return {x: Math.sin(a) * r, z: Math.cos(a) * r, y: rnd() * 46, v: .35 + rnd() * .5, p: rnd() * 7}; });
  const eBay = rai(new T.CylinderGeometry(.5, .36, 1, 8), new T.MeshBasicMaterial({color: new T.Color('#ff8f3c').multiplyScalar(1.3), fog: false}), bay.map(q => dat(q.x, q.y, q.z, 0, 1)));
  eDang.frustumCulled = eBay.frustumCulled = false;
  const nuoc = matNuoc(DEN), xaXa = new T.Group(); // trời, núi, nước luôn nằm quanh giữa bàn
  xaXa.add(troi, nuoc, nuiXa, eBay);
  S.add(xaXa);

  let tg = 0;
  const giua = {x: 0, z: 0, rx: 0, rz: 0}; // tâm bàn và phần bàn đã nới thêm mỗi bên
  const dat2 = () => {
    Object.assign(giua, {x: (k[0] + k[2]) / 2, z: (k[1] + k[3]) / 2, rx: (k[2] - k[0]) / 2 - NUA, rz: (k[3] - k[1]) / 2 - NUA});
    for (const {g, sx, sz} of dat_) g.position.set(giua.x + sx * giua.rx, 0, giua.z + sz * giua.rz);
    dDen.forEach(([x, z, sx, sz], i) => { DEN[i].x = x + giua.x + sx * giua.rx; DEN[i].z = z + giua.z + sz * giua.rz; });
    xaXa.position.set(giua.x, 0, giua.z);
    veVien();
  };
  return {
    buc, noi, moi, giua, k,
    mach: mMach.color,
    // tam: chỗ máy quay đang nhìn, r: nửa bề rộng cần có bóng đổ
    nhip(dt, tam, r) {
      tg += dt;
      if (oMoi) { // mép bàn trượt tới chỗ mới
        let con = 0;
        k.forEach((v, i) => { k[i] += (kDich[i] - v) * (1 - Math.exp(-dt * 5)); con = Math.max(con, Math.abs(kDich[i] - k[i])); });
        if (con < .002) { k.splice(0, 4, ...kDich); oMoi = false; }
        dat2();
      }
      for (let i = noiLen.length; i--;) { // phiến đá trồi lên, nhô quá một chút rồi nằm xuống
        const o = noiLen[i];
        if ((o.cho -= dt) > 0) continue;
        o.t = Math.min(1, (o.t || 0) + dt * 1.7);
        o.sau = 1.5 * (1 - o.t) ** 2 - Math.sin(o.t * PI) * .16;
        if (o.t == 1) { o.sau = 0; noiLen.splice(i, 1); }
        datDa(o);
      }
      r = Math.ceil(r / 3) * 3;
      if (nang.shadow.camera.right != r) { Object.assign(nang.shadow.camera, {left: -r, right: r, top: r, bottom: -r}); nang.shadow.camera.updateProjectionMatrix(); }
      nang.target.position.set(Math.round(tam.x), 0, Math.round(tam.z));
      nang.position.set(-10, 16, 9).add(nang.target.position);
      troi.material.uniforms.uT.value = nuoc.material.uniforms.uT.value = tg;
      lac.forEach((g, i) => { g.rotation.z = Math.sin(tg * 1.1 + i * 1.7) * .07; g.rotation.x = Math.sin(tg * .9 + i) * .05; });
      dang.forEach((q, i) => eDang.setMatrixAt(i, dat(q.x + giua.x + Math.sign(q.x) * giua.rx + Math.sin(tg * .07 + q.p) * 1.6, NUOC + .2 + Math.sin(tg * 1.3 + q.p) * .03, q.z + giua.z + Math.sign(q.z) * giua.rz + Math.cos(tg * .06 + q.p) * 1.6, tg * .1 + q.p, 1)));
      bay.forEach((q, i) => { const y = (q.y + tg * q.v) % 46; eBay.setMatrixAt(i, dat(q.x + Math.sin(tg * .2 + q.p) * 1.5, y, q.z, q.p, Math.min(1, y / 4, (46 - y) / 8))); });
      eDang.instanceMatrix.needsUpdate = eBay.instanceMatrix.needsUpdate = true;
    }
  };
}
