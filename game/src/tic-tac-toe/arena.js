// Sân cờ đêm hội hoa đăng: bàn đá lam ngọc khảm vàng trên bệ cánh sen tự nới ra, hồ soi bóng, thủy đình, cầu cong, cây đào, dây đèn lồng, trăng lớn. Dựng hết bằng mã, không tải tệp nào.
// Trục z là trục hai người đối mặt: bên 0 đứng phía +z, bên 1 phía -z. Mặt bàn cờ ở y = .1, mặt nước ở NUOC. Ô [x, z] có tâm ở (x, 0, z), rộng một mét.
// Bàn nới tới đâu thì cảnh quanh hồ (đình, cây, đèn, sen) dạt ra tới đó, xem gian() và noi().
// Lớp 1 (layers): thứ chỉ máy quay chính thấy, không cần soi bóng xuống hồ.
import * as T from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {SUC} from '../graphics/device.js';
import {cau, hop, nhom, them, tien, tru, ve} from '../learn/toy.js';

export const NUOC = -1.55;
const NUA = 4.5, VIEN = .95; // NUA: nửa bề rộng bàn lúc đầu; VIEN: bề rộng viền sơn son quanh bàn
const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
const TRANG = V(.3, .3, -1).normalize();
// số ngẫu nhiên cố định cho cảnh nào cũng như nhau
const gieo = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const RA = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// nhiễu mượt đọc từ một ảnh nhỏ: mỗi lần chỉ một lượt đọc, nhẹ hơn nhiều so với tính bằng công thức
const anhNhieu = (() => { const r = gieo(41), t = new T.DataTexture(Uint8Array.from({length: 65536}, () => r() * 256), 256, 256, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return {value: t}; })();
const NHIEU = `
uniform sampler2D uNh;
float n2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float nh(vec2 p) { vec2 i = floor(p), f = fract(p); return texture2D(uNh, (i + f * f * (3. - 2. * f) + .5) / 256.).r; }
float fbm(vec2 p) { return nh(p) * .55 + nh(p * 2.1 + 7.) * .28 + nh(p * 4.3 + 3.) * .17; }
`;

function bauTroi() {
  return new T.Mesh(new T.SphereGeometry(300, 48, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: {uTrang: {value: TRANG}, uT: {value: 0}, uNh: anhNhieu},
    vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vD; uniform float uT; uniform vec3 uTrang; ${NHIEU}
void main() {
  vec3 d = normalize(vD); float h = max(d.y, 0.), t = acos(clamp(dot(d, uTrang), -1., 1.));
  vec3 c = mix(vec3(.46, .22, .32), vec3(.15, .11, .32), smoothstep(0., .16, h));
  c = mix(c, vec3(.035, .060, .24), smoothstep(.1, .42, h));
  c = mix(c, vec3(.008, .016, .085), smoothstep(.35, .95, h));
  c += vec3(.42, .46, .85) * exp(-t * 3.4) * .5 + vec3(1., .82, .55) * exp(-t * 11.) * .55; // quầng trăng
  // dải ngân hà và sao
  float ng = exp(-pow(dot(d, normalize(vec3(.75, -.45, .5))) * 4.2, 2.)) * smoothstep(.15, .5, h);
  c += ng * fbm(d.xz * 7. + d.y * 3.) * vec3(.16, .17, .40);
  for (int i = 0; i < 2; i++) {
    float k = i == 0 ? 46. : 95.; vec2 g = vec2(atan(d.x, d.z) * k, d.y * k * 1.15), o = floor(g);
    float s = n2(o + .5), r = length(fract(g) - .5 - (vec2(n2(o + 7.3), n2(o + 3.7)) - .5) * .6);
    c += step(.93 - ng * .07, s) * smoothstep(i == 0 ? .1 : .13, 0., r) * smoothstep(.1, .4, d.y) * (.65 + .35 * sin(uT * 2. + s * 900.)) * mix(vec3(.75, .85, 1.), vec3(1., .86, .7), n2(o + 1.1)) * (i == 0 ? 1.7 : .8);
  }
  // trăng có vân, viền mềm
  vec2 m = vec2(dot(d, normalize(cross(uTrang, vec3(0, 1, 0)))), d.y - uTrang.y) * 12.;
  float v = smoothstep(.098, .0945, t), van = fbm(m * 1.7 + 4.);
  c = mix(c, vec3(1.12, .98, .74) * (.55 + .6 * smoothstep(.25, .62, van)), v);
  // mây mỏng viền bạc trôi ngang trăng
  vec2 q = d.xz / (d.y + .2) * vec2(1., 1.9) + uT * .006;
  float a = smoothstep(.5, .86, fbm(q * 1.5)) * smoothstep(.03, .12, d.y) * smoothstep(.75, .25, d.y);
  c = mix(c, mix(vec3(.20, .13, .36), vec3(.95, .78, .80), exp(-t * 3.6)), a * .62);
  gl_FragColor = vec4(c, 1.);${RA}}`
  }));
}

// mặt hồ: bóng cảnh thật qua gương phẳng, sóng làm lay; nước quanh bàn cờ hắt sáng
function matNuoc() {
  const co = [960, 512, 320][SUC];
  const e = new Reflector(new T.CircleGeometry(290, 64), {
    textureWidth: co, textureHeight: co, multisample: 0, clipBias: .01,
    shader: {
      name: 'ho', uniforms: {color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null}, uT: {value: 0}, uBan: {value: new T.Vector4(0, 0, 5, 5)}},
      vertexShader: 'uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vP; void main() { vU = textureMatrix * vec4(position, 1.); vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `varying vec4 vU; varying vec3 vP; uniform sampler2D tDiffuse; uniform float uT; uniform vec4 uBan; ${NHIEU}
float gon(vec2 p) { return nh(p * vec2(1.1, 1.7) + uT * vec2(.22, .3)) + .5 * nh(p * vec2(2.1, 2.7) - uT * vec2(.34, .22)); }
void main() {
  vec3 e = vP - cameraPosition; float xa = length(e); e /= xa;
  vec2 p = vP.xz; float g0 = gon(p), k = 1. / (1. + xa * .035);
  vec2 g = vec2(gon(p + vec2(.12, 0.)) - g0, gon(p + vec2(0., .12)) - g0);
  vec3 n = normalize(vec3(-g.x * k * 1.5, 1., -g.y * k * 1.5));
  vec4 u = vU; u.xy += n.xz * vec2(.07, .22) * u.w;
  vec3 soi = vec3(0.); // lấy bốn điểm cho viền bóng mềm
  for (int i = 0; i < 4; i++) soi += min(texture2DProj(tDiffuse, u + vec4(vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -2.2 : 2.2) * .0016, 0., 0.) * u.w).rgb, vec3(3.)) * .25;
  float f = .13 + .87 * pow(1. - max(dot(-e, n), 0.), 3.);
  float d = length(max(abs(p - uBan.xy) - uBan.zw, 0.)), gan = exp(-d * .2);
  // lưới sáng dưới đáy nước
  vec2 w = p * .9 + vec2(nh(p * .8 + uT * .25), nh(p * .8 + 9. - uT * .2)) * 1.7;
  float l = pow(1. - abs(2. * nh(w) - 1.), 7.) * .7 + pow(1. - abs(2. * nh(w * 1.9 + 4.) - 1.), 7.) * .3;
  vec3 c = mix(vec3(.004, .030, .085), vec3(.006, .105, .160), fbm(p * .13) * .6 + gan * .55);
  c += l * (.05 + gan * .42) * vec3(.05, .62, .66) + exp(-d * 1.1) * vec3(.95, .42, .12) * (.22 + l * .3);
  c = mix(c, soi, f);
  c = mix(c, vec3(.30, .13, .30), smoothstep(60., 230., xa) * .75);
  gl_FragColor = vec4(c, 1.);${RA}}`
    }
  });
  e.material.uniforms.uNh = anhNhieu;
  e.rotation.x = -PI / 2;
  e.position.y = NUOC;
  // cảnh quanh hồ gần như đứng yên: máy quay không dời thì 20 khung hình mới vẽ lại bóng một lần
  const soi = e.onBeforeRender, cu = new T.Matrix4(), moi = new T.Matrix4();
  let dem = 99;
  e.onBeforeRender = (R, S, cam) => {
    moi.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    if (++dem < 20 && moi.elements.every((v, i) => Math.abs(v - cu.elements[i]) < .012)) return;
    dem = 0;
    cu.copy(moi);
    e.getReflectionCamera(cam).layers.set(0); // three.js chép máy quay chính cả lớp 1, để nguyên thì bàn cờ và người cũng bị vẽ lại vào bóng hồ
    soi.call(e, R, S, cam);
  };
  return e;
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

// gộp mọi lưới tĩnh cùng vật liệu thành một. Vật liệu có userData.chung thì gộp luôn vào vật liệu chung đó, màu ghi vào từng đỉnh
function gop(g) {
  g.updateMatrixWorld(true);
  const L = new Map();
  g.traverse(e => { if (e.isMesh) { const m = e.material.userData.chung || e.material; L.set(m, [...L.get(m) || [], e]); } });
  const ra = new T.Group();
  for (const [m, D] of L) {
    const e = new T.Mesh(mergeGeometries(D.map(q => { const k = q.geometry.index ? q.geometry.toNonIndexed() : q.geometry.clone(); for (const t in k.attributes) if (!/^(position|normal|uv)$/.test(t)) k.deleteAttribute(t); if (m.vertexColors) { const c = q.material.color; k.setAttribute('color', new T.Float32BufferAttribute(Array.from({length: k.attributes.position.count}, () => [c.r, c.g, c.b]).flat(), 3)); } return k.applyMatrix4(q.matrixWorld); })), m);
    e.castShadow = e.receiveShadow = true;
    ra.add(e);
  }
  return ra;
}

// ---- hoa văn
const quanh = (c, n, f) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * 2 * PI); f(i); c.restore(); } };
const canhSen = (c, r, w) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w, -r * .35, -w * .8, -r * .8, 0, -r); c.bezierCurveTo(w * .8, -r * .8, w, -r * .35, 0, 0); };
// mặt bục: mặt trời và hoa sen giữa, các vành răng cưa, vòng tròn chấm, như mặt trống đồng
const matTrong = () => ve(1024, 1024, (c, w) => {
  const g = c.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w / 2);
  [['#8a1a22', 0], ['#5c0f1c', .55], ['#3a0a18', 1]].forEach(([m, k]) => g.addColorStop(k, m));
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
  c.translate(w / 2, w / 2);
  c.strokeStyle = c.fillStyle = '#ffcf6e';
  const vong = (r, d = 4) => { c.lineWidth = d; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  const rang = (r, d, n) => quanh(c, n, () => { c.beginPath(); c.moveTo(-r * PI / n, -r); c.lineTo(0, -r - d); c.lineTo(r * PI / n, -r); c.fill(); });
  quanh(c, 12, () => { c.lineWidth = 5; canhSen(c, 205, 62); c.stroke(); canhSen(c, 150, 26); c.fill(); });
  c.beginPath(); c.arc(0, 0, 46, 0, 7); c.fill();
  vong(226, 7); vong(244); rang(254, 30, 48); vong(298, 6);
  quanh(c, 36, () => { c.lineWidth = 4; c.beginPath(); c.arc(0, -330, 17, 0, 7); c.stroke(); c.beginPath(); c.arc(0, -330, 6, 0, 7); c.fill(); });
  vong(362, 6);
  quanh(c, 24, () => { c.translate(0, -374); c.lineWidth = 5; canhSen(c, 78, 46); c.stroke(); canhSen(c, 50, 18); c.fill(); });
  vong(466, 9); vong(494, 14);
});
// dải viền bàn: sen nở xen hồi văn, lặp lại theo chiều dài. kim: bản trắng đen chỉ chỗ nào là vàng
const bangSen = kim => {
  const t = ve(1024, 512, (c, w, h) => {
    c.fillStyle = kim ? '#000' : '#7a1020';
    c.fillRect(0, 0, w, h);
    if (!kim) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(20,0,12,.55)'); g.addColorStop(.5, 'rgba(190,40,40,.25)'); g.addColorStop(1, 'rgba(20,0,12,.55)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    c.fillStyle = c.strokeStyle = kim ? '#fff' : '#ffc863';
    for (const [y, d] of [[22, 8], [106, 6], [h - 106, 6], [h - 22, 8]]) c.fillRect(0, y - d / 2, w, d);
    for (let i = 0; i < 16; i++) for (const s of [0, 1]) { // hồi văn
      c.save(); c.translate(i * 64, s ? h : 0); c.scale(1, s ? -1 : 1);
      c.lineWidth = 7; c.beginPath(); c.moveTo(4, 92); c.lineTo(4, 38); c.lineTo(50, 38); c.lineTo(50, 78); c.lineTo(24, 78); c.lineTo(24, 58); c.stroke(); c.restore();
    }
    for (let i = 0; i < 2; i++) {
      c.save(); c.translate(256 + i * 512, h / 2); c.lineWidth = 6;
      quanh(c, 8, () => { canhSen(c, 116, 40); c.stroke(); canhSen(c, 78, 15); c.fill(); });
      c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill();
      for (const s of [-1, 1]) { // dây lá uốn hai bên
        c.save(); c.scale(s, 1); c.lineWidth = 8;
        c.beginPath(); c.moveTo(128, 0); c.bezierCurveTo(165, -95, 235, -60, 218, -8); c.bezierCurveTo(208, 24, 172, 10, 182, -18); c.stroke();
        c.beginPath(); c.moveTo(128, 6); c.bezierCurveTo(160, 92, 226, 92, 256, 40); c.stroke();
        for (const [x, y, r] of [[176, 66, .5], [226, 62, -.5], [160, -60, 2.2]]) { c.save(); c.translate(x, y); c.rotate(r); canhSen(c, 38, 15); c.fill(); c.restore(); }
        c.restore();
      }
      c.restore();
    }
  });
  t.wrapS = T.RepeatWrapping;
  if (kim) t.colorSpace = T.NoColorSpace;
  return t;
};
// khung vàng khảm trong mỗi ô; góc vát có chấm nhỏ. Trắng: vàng. Không vẽ hình tròn hay chéo lớn kẻo lẫn với quân
const khamO = () => {
  const t = ve(256, 256, (c, w) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, w);
    c.strokeStyle = c.fillStyle = '#fff';
    const khung = (a, b) => { c.beginPath(); for (let i = 0; i < 4; i++) { const q = [[a + b, a], [w - a - b, a], [w - a, a + b], [w - a, w - a - b], [w - a - b, w - a], [a + b, w - a], [a, w - a - b], [a, a + b]]; if (i < 1) q.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); } c.closePath(); };
    c.lineWidth = 3.5; khung(24, 26); c.stroke();
    for (const x of [30, w - 30]) for (const y of [30, w - 30]) { c.save(); c.translate(x, y); c.rotate(PI / 4); c.fillRect(-5, -5, 10, 10); c.restore(); }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.NoColorSpace;
  return t;
};
// cánh sen nổi ốp quanh bệ: đáy ở y = 0, ngọn cao 1 và chúc ra ngoài (+z)
const gCanh = () => {
  const g = new T.PlaneGeometry(1, 1, 8, 8).translate(0, .5, 0), p = g.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getY(i), w = Math.sqrt(Math.max(0, 1 - Math.max(0, v - .35) ** 2 / .4225)) * (.82 + .18 * Math.min(1, v * 3));
    p.setXYZ(i, u * w * .5, v, .30 * (1 - u * u) * Math.sin(Math.min(1, v * 1.25) * PI * .5) + v ** 3 * .22);
    const m = Math.max(Math.abs(u) ** 5, v ** 7), k = new T.Color('#7c1026').lerp(new T.Color('#e0566a'), v * .8).lerp(new T.Color('#ffd27a'), m);
    c.push(k.r, k.g, k.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
};
// đèn lồng lụa: thân nan dọc sáng ở bụng, nắp và tua. Một khối, màu theo từng bản
const gLong = kieu => {
  const than = new T.LatheGeometry(new T.SplineCurve([[[.1, -.34], [.3, -.26], [.42, 0], [.3, .26], [.1, .34]], [[.1, -.48], [.2, -.3], [.36, .12], [.3, .32], [.1, .4]], [[.1, -.26], [.42, -.14], [.5, 0], [.42, .14], [.1, .26]]][kieu].map(p => new T.Vector2(...p))).getPoints(12), 20);
  const L = [[than, 1], [new T.CylinderGeometry(.13, .13, .07, 12).translate(0, .4, 0), .3], [new T.CylinderGeometry(.13, .1, .07, 12).translate(0, -.42, 0), .3], [new T.ConeGeometry(.07, .5, 8).rotateX(PI).translate(0, -.72, 0), .75]];
  return mergeGeometries(L.map(([g, k], j) => {
    g = g.index ? g.toNonIndexed() : g;
    const p = g.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), q = j ? k : (.5 + .75 * Math.exp(-(p.getY(i) ** 2) * 14)) * (Math.abs(Math.sin(a * 8)) < .25 ? .72 : 1); c.push(q, q * (j ? 1 : .9), q * (j ? .8 : .78)); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    return g;
  }));
};
// chùm hoa đào: nhiều bông năm cánh trên một tấm trong suốt
const anhDao = () => ve(256, 256, (c, w) => {
  const r = gieo(12);
  for (let i = 0; i < 46; i++) {
    const a = r() * 7, d = Math.sqrt(r()) * w * .4, s = 13 + r() * 11;
    c.save(); c.translate(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); c.rotate(r() * 7); c.scale(1, .65 + r() * .35);
    c.fillStyle = ['#ff8fb6', '#ffa9c8', '#ffc4d9', '#ffe3ec', '#f9709f'][r() * 5 | 0];
    for (let k = 0; k < 5; k++) { c.rotate(2 * PI / 5); c.beginPath(); c.ellipse(0, -s * .55, s * .42, s * .55, 0, 0, 7); c.fill(); }
    c.fillStyle = '#c9245c'; c.beginPath(); c.arc(0, 0, s * .17, 0, 7); c.fill();
    c.restore();
  }
});

export function dungSan(S, R) {
  const tinh = [], dat_ = []; // dat_: các cụm cảnh dạt ra theo bàn; tinh: cụm đứng yên, lát nữa gộp theo vật liệu cho ít lệnh vẽ
  // một cụm cảnh nằm về phía nào của bàn (sx, sz: -1, 0, 1): bàn nới thì dạt ra phía đó
  const gian = (sx, sz) => { const g = new T.Group(); dat_.push({g, sx, sz}); return g; };
  const gianTinh = (sx, sz) => { let q = dat_.find(e => e.tinh && e.sx == sx && e.sz == sz); if (!q) { tinh.push(gian(sx, sz)); q = dat_.at(-1); q.tinh = true; } return q.g; };
  const M = (color, o = {}) => new T.MeshStandardMaterial({color, roughness: .7, ...o}), sang = (c, k) => new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k)});
  const mVang = M('#f2b840', {roughness: .28, metalness: .85, emissive: '#8a4a08', emissiveIntensity: .45}), mChung = M('#fff', {vertexColors: true, roughness: .9}), tron_ = c => { const m = M(c); m.userData.chung = mChung; return m; }, mDa = tron_('#6f7596'), mSon = M('#a3202a', {roughness: .35, emissive: '#3a0508', emissiveIntensity: .6}), mToi = M('#2a1024', {roughness: .5}), mSang = sang('#ffb04a', 2.1);
  const O3 = new T.Object3D(), rnd = gieo(77);
  const dat = (x, y, z, r, s, n = 0) => { O3.position.set(x, y, z); O3.rotation.set(n, r, 0, 'YXZ'); O3.scale.setScalar(s); O3.updateMatrix(); return O3.matrix.clone(); };
  const rai = (g, m, L, S_ = S) => { const e = new T.InstancedMesh(g, m, L.length); L.forEach((q, i) => e.setMatrixAt(i, q)); e.computeBoundingSphere(); S_.add(e); return e; };
  const lop1 = e => { e.layers.set(1); return e; };

  const troi = bauTroi();
  S.fog = new T.Fog('#3a2358', 40, 230);
  // ánh phản chiếu trên đồ bóng lấy từ bầu trời này, thêm vài ngọn đèn cho quân ngọc và vàng có điểm lóe
  const pm = new T.PMREMGenerator(R), Sm = new T.Scene();
  Sm.add(troi.clone(), new T.Mesh(new T.CircleGeometry(200, 32).rotateX(-PI / 2).translate(0, -3, 0), new T.MeshBasicMaterial({color: '#0a2a48'})));
  for (const [x, y, z, r, m, k] of [[-9, 7, 5, 1.6, '#ffb560', 9], [9, 6, 4, 1.3, '#ff7a5a', 7], [0, 11, 8, 2.4, '#cfe0ff', 5], [-8, 5, -9, 1.3, '#ffcf70', 8], [8, 9, -8, 2, '#9fc4ff', 6]]) Sm.add(new T.Mesh(new T.SphereGeometry(r, 12, 8).translate(x, y, z), sang(m, k)));
  S.environment = pm.fromScene(Sm, .015, .1, 400).texture;
  S.environmentIntensity = .9;
  pm.dispose();

  S.add(new T.HemisphereLight('#a9b6ff', '#7a4a6a', 1.25));
  const nang = new T.DirectionalLight('#ffdcae', 2.6), ven = new T.DirectionalLight('#8fb4ff', 1.5); // ven: trăng hắt viền sau lưng
  ven.position.set(6, 7, -14);
  nang.castShadow = true;
  nang.shadow.mapSize.setScalar(SUC ? 1024 : 2048);
  Object.assign(nang.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 50});
  nang.shadow.normalBias = .03;
  nang.shadow.radius = 3;
  S.add(nang, nang.target, ven);

  const nuiXa = new T.Group();
  const dayNui = [[215, 50, '#3b2f6e', '#a04a78', 5], [165, 31, '#232a62', '#6a3f7c', 11], [118, 15, '#121a44', '#3c3a72', 23]].map(q => nui(...q));
  nuiXa.add(new T.Mesh(mergeGeometries(dayNui.map(e => e.geometry)), dayNui[0].material));

  // ---- bàn cờ: bệ cánh sen, viền sơn son thếp vàng, mạch sáng giữa các phiến đá lam ngọc
  const bo = new T.Group(), khungBan = {value: new T.Vector4()}; // khungBan: mép bàn [trái, xa, phải, gần] cho màu đá ấm dần ra mép
  S.add(bo);
  const mMach = new T.MeshBasicMaterial(), mach = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), mMach);
  const botLoa = (s, tran = '.10') => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(${tran})); reflectedLight.indirectSpecular = min(reflectedLight.indirectSpecular, vec3(.35));`); }; // mặt phẳng rộng soi thẳng trăng, đèn thì trắng xóa
  const mNep = mVang.clone();
  mNep.onBeforeCompile = s => botLoa(s, '.40');
  const de = [[VIEN * 2 - .06, -.14, .2, mSon], [VIEN * 2 - .5, -.55, .8, mToi], [VIEN * 2 + .1, -1.02, .1, mNep], [VIEN * 2 + .3, -1.35, .7, mSon]].map(([rong, y, cao, m]) => { const e = new T.Mesh(new T.BoxGeometry(1, cao, 1), m); e.position.y = y; e.receiveShadow = true; e.userData.them = rong; bo.add(e); return e; });
  bo.add(mach);
  const kim = bangSen(true), mVan = M('#fff', {map: bangSen(), metalnessMap: kim, metalness: .8, roughness: .32, emissive: '#ffb24a', emissiveMap: kim, emissiveIntensity: .32}), BANG = 1.9; mVan.onBeforeCompile = s => botLoa(s); // một đoạn hoa văn dài bấy nhiêu mét
  const canh = [0, 1, 2, 3].map(() => { // bốn dải viền, vát góc 45 độ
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
  const nep = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mNep, 8), MAXC = 480; // nẹp vàng: bốn trong, bốn ngoài
  const gC = gCanh(), mC = M('#fff', {vertexColors: true, side: T.DoubleSide, roughness: .38, metalness: .15, emissive: '#7a1426', emissiveIntensity: .5}), sen = new T.InstancedMesh(gC, mC, MAXC * 2);
  nep.frustumCulled = sen.frustumCulled = false;
  lop1(nep); lop1(sen); lop1(mach); canh.forEach(lop1);
  bo.add(nep, sen);
  const k = [-NUA, -NUA, NUA, NUA]; // mép bàn đang vẽ: trái, xa, phải, gần; đuổi dần theo kDich
  let kDich = [...k], oMoi = true;
  const veVien = () => {
    const [x0, z0, x1, z1] = k, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, V_ = VIEN;
    khungBan.value.set(...k);
    mach.scale.set(w, 1, d);
    mach.position.set(cx, .05, cz);
    for (const e of de) { e.scale.set(w + e.userData.them, 1, d + e.userData.them); e.position.x = cx; e.position.z = cz; }
    const X0 = x0 - V_, Z0 = z0 - V_, X1 = x1 + V_, Z1 = z1 + V_;
    [[[x0, z1], [X0, Z1], [x1, z1], [X1, Z1]], [[x1, z0], [X1, Z0], [x0, z0], [X0, Z0]], [[x1, z1], [X1, Z1], [x1, z0], [X1, Z0]], [[x0, z0], [X0, Z0], [x0, z1], [X0, Z1]]].forEach((L, i) => {
      const {position: p, uv} = canh[i].geometry.attributes, doc = i > 1;
      L.forEach(([x, z], j) => { p.setXYZ(j, x, .005, z); const t = doc ? z : x; uv.setXY(j, (i == 1 || i == 2 ? -t : t) / BANG, j % 2 ? 0 : 1); });
      p.needsUpdate = uv.needsUpdate = true;
    });
    [[w, 0, .05], [w + V_ * 2, V_, 0]].forEach(([dai, r, y], j) => {
      const ng = d + r * 2, t = .07 + j * .05;
      [[cx, z0 - r, dai + t, t], [cx, z1 + r, dai + t, t], [x0 - r, cz, t, ng + t], [x1 + r, cz, t, ng + t]].forEach(([x, z, sx, sz], i) => { O3.position.set(x, y, z); O3.rotation.set(0, 0, 0); O3.scale.set(sx, .14, sz); O3.updateMatrix(); nep.setMatrixAt(j * 4 + i, O3.matrix); });
    });
    nep.instanceMatrix.needsUpdate = true;
    let n = 0; // cánh sen ốp kín bốn mặt bệ
    for (let i = 0; i < 4; i++) {
      const dai = (i % 2 ? d : w) + V_ * 2 - .3, so = Math.min(MAXC / 2, Math.round(dai / .62)), b = dai / so, g = i * PI / 2, ra = (i % 2 ? w : d) / 2 + V_ - .24;
      for (let j = 0; j < so; j++) {
        const l = (j + .5) * b - dai / 2;
        O3.position.set(cx + Math.sin(g) * ra + Math.cos(g) * l, -.98, cz + Math.cos(g) * ra - Math.sin(g) * l);
        O3.rotation.set(0, g, 0);
        O3.scale.set(b * 1.06, .86, .8);
        O3.updateMatrix();
        sen.setMatrixAt(n++, O3.matrix);
      }
    }
    sen.count = n;
    sen.instanceMatrix.needsUpdate = true;
  };
  // phiến đá: một lưới nhiều bản, thiếu chỗ thì đúc lưới gấp đôi. Vân đá tính theo chỗ nằm nên chạy liền qua các phiến
  const gO = hop(.968, .2, .968, .03), mO = M('#fff', {roughness: .3, metalness: 0}), da = new Map(), noiLen = [], kham = {value: khamO()};
  mO.onBeforeCompile = s => {
    botLoa(s);
    Object.assign(s.uniforms, {uKham: kham, uK: khungBan, uNh: anhNhieu});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz; vW.y = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform sampler2D uKham; uniform vec4 uK; float vangO; ${NHIEU}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 p = vW.xz; float n = fbm(p * .55 + fbm(p * 1.3) * 1.6), gan = pow(1. - abs(2. * fbm(p * .8 + n * 1.3) - 1.), 26.);
    vangO = texture2D(uKham, p + .5).r * step(.5, vW.y);
    vec3 m = mix(vec3(.008, .016, .070), vec3(.014, .052, .150), smoothstep(.25, .75, n)) + gan * vec3(.035, .085, .15);
    diffuseColor.rgb = mix(m * vColor.rgb, vec3(1., .62, .20), vangO * .85); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .35, vangO);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vangO * .8;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float e = min(min(vW.x - uK.x, uK.z - vW.x), min(vW.z - uK.y, uK.w - vW.z)); // đèn lồng hắt ấm quanh mép
    totalEmissiveRadiance += vangO * vec3(.50, .26, .06) * .34 + exp(-max(e, 0.) * 1.1) * vec3(.085, .028, .02); }`);
  };
  const MAU_O = ['#ffffff', '#9a8fd8'].map(c => new T.Color(c).multiplyScalar(1.15));
  let da_ = null;
  const ducDa = n => {
    const e = lop1(new T.InstancedMesh(gO, mO, n));
    e.receiveShadow = true;
    e.frustumCulled = false;
    e.count = 0;
    if (da_) { S.remove(da_); da_.dispose(); }
    da_ = e;
    S.add(e);
    for (const o of da.values()) { o.i = e.count++; datDa(o); e.setColorAt(o.i, MAU_O[o.x + o.z & 1]); }
  };
  const mt = new T.Matrix4();
  const datDa = o => { da_.setMatrixAt(o.i, mt.makeTranslation(o.x, -o.sau, o.z)); da_.instanceMatrix.needsUpdate = true; };
  // Bàn có tới khung [trái, xa, phải, gần] tính theo ô. Phiến mới trồi lên từ dưới nước, gần chỗ `tu` trước. tu null: có sẵn ngay
  const noi = (khung, tu) => {
    for (let x = khung[0]; x <= khung[2]; x++) for (let z = khung[1]; z <= khung[3]; z++) {
      const ma = x + ',' + z;
      if (da.has(ma)) continue;
      const o = {x, z, sau: tu ? 1.5 : 0, cho: tu ? Math.hypot(x - tu[0], z - tu[1]) * .05 : 0, i: 0};
      da.set(ma, o);
      if (da_ && da_.count < da_.instanceMatrix.count) { o.i = da_.count++; datDa(o); da_.setColorAt(o.i, MAU_O[x + z & 1]); da_.instanceColor.needsUpdate = true; } else ducDa(Math.max(512, da.size * 2));
      if (tu) noiLen.push(o);
    }
    kDich = [khung[0] - .5, khung[1] - .5, khung[2] + .5, khung[3] + .5];
    if (!tu) k.splice(0, 4, ...kDich);
    oMoi = true;
  };
  const lun = []; // phiến đang lún vì quân vừa rơi xuống
  const nen = (x, z) => { const o = da.get(x + ',' + z); if (o) lun.push({o, t: 0}); };
  const moi = khung => { lun.length = 0; da.clear(); noiLen.length = 0; da_.count = 0; noi(khung, null); }; // ván mới: thu bàn về như đầu
  ducDa(512);

  // ---- hai đài sen cho hai người, nhô lên hụp xuống được
  const mMatNho = M('#fff', {map: matTrong(), roughness: .35, metalness: .35, emissive: '#ffffff', emissiveIntensity: .12}), daiSen = [];
  mMatNho.emissiveMap = mMatNho.map;
  for (const [n, ra, y, cao, ng] of [[14, .74, -.62, .62, .5], [14, .8, -.86, .6, .95]]) for (let i = 0; i < n; i++) daiSen.push(gC.clone().scale(.44, cao, .6).rotateX(ng * .55).translate(0, y, ra).rotateY((i + (ng > .6 ? .5 : 0)) / n * 2 * PI));
  const gDai = mergeGeometries(daiSen);
  const buc = [1, -1].map(() => {
    const g = nhom(S);
    them(g, tien([[.7, -4], [.62, -1], [.6, -.7], [.74, -.3], [.96, -.14], [1, -.05], [.95, 0]]), mVang);
    lop1(them(g, new T.CircleGeometry(.95, 48).rotateX(-PI / 2), mMatNho, 0, .002));
    them(g, gDai, mC);
    g.traverse(e => { e.castShadow = false; }); // bóng bục chỉ rơi xuống nước
    return g;
  });

  // ---- đèn lồng: cột ở bốn góc, dây đèn giăng hai bên và phía xa
  const mLong = new T.MeshBasicMaterial({vertexColors: true}), GL = [0, 1, 2].map(gLong);
  const MAU_L = ['#ff4a2e', '#ffab24', '#ff5a8c', '#2fd0b0', '#b06bff', '#ffd35a'].map(c => new T.Color(c).multiplyScalar(1.75));
  const mCot = tron_('#b0262f'); // cột mảnh: gộp vào vật liệu chung cho bớt lệnh vẽ
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const X = x * 7.4, Z = z * 8.2, g = gianTinh(x, z);
    them(g, tru(.5, .66, .5, 8), mDa, X, NUOC + .2, Z);
    them(g, tien([[.3, 0], [.2, .1], [.13, .3], [.1, .5]]), mVang, X, NUOC + .42, Z);
    them(g, tru(.085, .11, 5.6, 12), mCot, X, NUOC + 3.1, Z);
    for (const y of [1.6, 4.4, 5.6]) them(g, tru(.14, .14, .1, 12), mVang, X, NUOC + y, Z);
    them(g, cau(.17), mVang, X, NUOC + 6, Z);
    them(g, new T.ConeGeometry(.07, .5, 8), mVang, X, NUOC + 6.3, Z);
  }
  // dây võng giữa hai cột: [cột đầu, cột cuối, số đèn]
  const DAY = [[[-1, -1], [1, -1], 11], [[-1, 1], [-1, -1], 10], [[1, -1], [1, 1], 10]], lDay = [[], [], []], dLong = [];
  DAY.forEach(([a, b, n], j) => { for (let i = 0; i < n; i++) { const q = {j, t: (i + .5) / n, kieu: (i + j) % 3, m: MAU_L[(i * 5 + j * 2) % 6], to: .62 + (i % 2) * .16, p: i * 1.7 + j}; q.i = lDay[q.kieu].push(q) - 1; dLong.push(q); } });
  const eDay = lDay.map((L, i) => { const e = new T.InstancedMesh(GL[i], mLong, L.length); L.forEach((q, j) => e.setColorAt(j, q.m)); e.frustumCulled = false; S.add(e); return e; });
  const DOAN = 24, soi = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(DAY.length * DOAN * 6), 3)), new T.LineBasicMaterial({color: '#6a3a3a'}));
  soi.frustumCulled = false;
  S.add(soi);
  const cot = [0, 0, 0, 0]; // mép hàng cột: trái, xa, phải, gần
  const trenDay = (j, t) => { const [a, b] = DAY[j], X = s => cot[s > 0 ? 2 : 0], Z = s => cot[s > 0 ? 3 : 1]; return [X(a[0]) + (X(b[0]) - X(a[0])) * t, NUOC + 5.55 - Math.sin(t * PI) * 1.15, Z(a[1]) + (Z(b[1]) - Z(a[1])) * t]; };
  const veDay = () => { const p = soi.geometry.attributes.position; let n = 0; for (let j = 0; j < DAY.length; j++) for (let i = 0; i < DOAN; i++) { p.setXYZ(n++, ...trenDay(j, i / DOAN)); p.setXYZ(n++, ...trenDay(j, (i + 1) / DOAN)); } p.needsUpdate = true; };
  const treoDen = (L, nhomG, kieu = 0) => { // đèn treo cố định trong một cụm cảnh: [x, y, z, cỡ, màu]
    const e = rai(GL[kieu], mLong, L.map(([x, y, z, s]) => dat(x, y, z, 0, s)), nhomG);
    L.forEach(([x, y, z, s, m], i) => e.setColorAt(i, MAU_L[m]));
  };
  // đèn đá thấp hai bên bàn cờ
  for (const x of [-1, 1]) for (const z of [-2.6, 2.6]) {
    const X = x * 7.1, g = gianTinh(x, 0);
    them(g, tru(.42, .52, .5, 6), mDa, X, NUOC + .2, z);
    them(g, tru(.13, .22, .7, 6), mDa, X, NUOC + .8, z);
    them(g, tru(.36, .22, .16, 6), mVang, X, NUOC + 1.2, z);
    them(g, tru(.22, .22, .36, 6), mSang, X, NUOC + 1.46, z);
    them(g, tien([[.56, 0], [.34, .1], [.14, .26], [.05, .5]]), mSon, X, NUOC + 1.64, z);
  }

  // ---- thủy đình ba tầng mái men xanh phía xa, cầu cong nối ra cù lao; tháp nhỏ ở hướng ngược lại
  const ngoi = ve(64, 64, (c, w) => { c.fillStyle = '#0f5f66'; c.fillRect(0, 0, w, w); c.fillStyle = '#1f9a94'; c.fillRect(10, 0, 28, w); c.fillStyle = '#7fe0cc'; c.fillRect(18, 0, 7, w); c.fillStyle = '#08333f'; c.fillRect(0, 0, 9, w); c.fillStyle = 'rgba(2,24,34,.5)'; for (let y = 0; y < w; y += 16) c.fillRect(0, y, w, 3); });
  ngoi.wrapS = ngoi.wrapT = T.RepeatWrapping;
  ngoi.repeat.set(2, 2);
  const mNgoi = M('#fff', {map: ngoi, side: T.DoubleSide, roughness: .35, emissive: '#0c5a5c', emissiveIntensity: .35}), mTuong = M('#d9793a', {emissive: '#ff7a24', emissiveIntensity: .55});
  const sauDinh = gianTinh(0, -1), truocDinh = gianTinh(0, 1), ZD = -24;
  const dinh = nhom(sauDinh, 0, NUOC, ZD);
  const diem = (W, D, y, cong) => { for (const s of [-1, 1]) { for (let i = 0; i < 14; i++) for (const [dai, x, z, r] of [[W * 2, 0, s * D, 0], [D * 2, s * W, 0, PI / 2]]) { const u = (i + .5) / 7 - 1, l = u * dai / 2; them(dinh, new T.BoxGeometry(dai / 13.4, .13, .13), mVang, r ? x : l, y + cong * Math.abs(u) ** 5, r ? l : z, {r: [0, r, 0]}); } } };
  them(dinh, hop(13.4, .7, 9.4, .1), mDa, 0, .15, 0);
  them(dinh, hop(12.2, .5, 8.2, .08), mSon, 0, .7, 0);
  them(dinh, hop(12.4, .1, 8.4, .04), mVang, 0, .97, 0);
  for (let i = 0; i < 6; i++) for (const z of [-3.2, 3.2]) { const x = -5 + i * 2; them(dinh, tru(.17, .2, 3.4, 12), mSon, x, 2.7, z); for (const y of [1.15, 4.2]) them(dinh, tru(.25, .25, .18, 12), mVang, x, y, z); }
  for (let i = 0; i < 5; i++) if (i != 2) { them(dinh, hop(1.7, .09, .09), mVang, -4 + i * 2, 1.75, 3.2); for (let j = -2; j < 3; j++) them(dinh, hop(.06, .7, .06), mSon, -4 + i * 2 + j * .32, 1.4, 3.2); } // lan can
  them(dinh, hop(8.4, 3, 4, .05), mTuong, 0, 2.5, 0);
  for (let i = -1; i < 2; i++) { // cửa sáng đèn, song con tiện đan ô
    const x = i * 2.6;
    them(dinh, hop(1.9, 2.3, .1, .03), mSang, x, 2.3, 2.02);
    for (const a of [-.95, -.48, 0, .48, .95]) them(dinh, hop(.08, 2.4, .14, .02), mSon, x + a, 2.3, 2.08);
    for (const y of [1.15, 1.9, 2.65, 3.45]) them(dinh, hop(2, .08, .14, .02), mSon, x, y, 2.08);
  }
  them(dinh, hop(11.4, .34, 7.4, .05), mSon, 0, 4.45, 0);
  mai(dinh, mNgoi, 7.6, 5.6, 1.9, 4.5, 1.15); diem(7.6, 5.6, 4.47, 1.1);
  them(dinh, hop(5.8, 1.3, 3, .05), mTuong, 0, 6.5, 0);
  for (let i = -3; i < 4; i++) { them(dinh, hop(.6, .8, .1, .02), mSang, i * .78, 6.55, 1.5); them(dinh, hop(.1, 1.2, .16, .02), mSon, i * .78 + .39, 6.5, 1.52); }
  mai(dinh, mNgoi, 4.9, 3.6, 1.7, 7, 1); diem(4.9, 3.6, 6.97, .95);
  them(dinh, hop(3.2, 1, 1.8, .05), mTuong, 0, 8.8, 0);
  for (let i = -1; i < 2; i++) them(dinh, hop(.7, .55, .1, .02), mSang, i * .95, 8.85, .9);
  mai(dinh, mNgoi, 3.1, 2.3, 1.7, 9.2, .85); diem(3.1, 2.3, 9.17, .8);
  them(dinh, hop(1.9, .2, .22, .06), mVang, 0, 10.9, 0);
  them(dinh, cau(.3), mVang, 0, 11.2, 0);
  them(dinh, new T.ConeGeometry(.12, 1.1, 8), mVang, 0, 11.9, 0);
  for (let i = 0; i < 5; i++) them(dinh, hop(3, .2, .7, .04), mDa, 0, .7 - i * .2, 4.5 + i * .55);
  treoDen([-6, -3.6, -1.2, 1.2, 3.6, 6].map((x, i) => [x, NUOC + 3.75, ZD + 4.9, .95, i % 2 ? 1 : 0]).concat([-3.6, 3.6].map(x => [x, NUOC + 6.4, ZD + 3.3, .8, 5])), sauDinh);
  for (const s of [-1, 1]) { // hai cầu cong sơn son
    const c = nhom(sauDinh, s * 11.4, NUOC, ZD + .6);
    for (let i = 0; i < 18; i++) {
      const u = (i + .5) / 9 - 1, x = u * 5.4, y = .75 + 1.5 * (1 - u * u), r = -2 * u * 1.5 / 5.4;
      them(c, new T.BoxGeometry(.66, .14, 2.2), mSon, x, y, 0, {r: [0, 0, Math.atan(r)]});
      for (const z of [-1, 1]) { them(c, new T.BoxGeometry(.66, .1, .1), mVang, x, y + .78, z * 1.05, {r: [0, 0, Math.atan(r)]}); if (i % 2) them(c, new T.BoxGeometry(.09, .8, .09), mSon, x, y + .4, z * 1.05); }
    }
    for (const x of [-3, 3]) them(c, tru(.16, .2, 2.4, 8), mDa, x, .3, 0);
  }
  const thap = nhom(truocDinh, 0, NUOC, 27);
  them(thap, tru(4.4, 4.8, .9, 8), mDa, 0, .2, 0);
  for (let t = 0, y = .6, w = 2.2; t < 5; t++, w *= .83) {
    them(thap, hop(w * 1.5, 1.9, w * 1.5, .05), mTuong, 0, y + .95, 0);
    for (const s of [-1, 1]) for (const a of [-.45, .45]) { them(thap, hop(w * .5, 1.1, .1, .03), mSang, a * w, y + .9, s * w * .76); them(thap, hop(.12, 1.8, .14, .02), mSon, a * 1.65 * w, y + .95, s * w * .76); }
    mai(thap, mNgoi, w * 1.5, w * 1.45, .95, y + 1.85, .6);
    y += 2.4;
  }
  them(thap, new T.ConeGeometry(.2, 2, 8), mVang, 0, 13.4, 0);
  treoDen([-3.1, 3.1].map(x => [x, NUOC + 1.95, 23.9, .9, 0]), truocDinh);

  // ---- cù lao cây đào nở rộ; xa hơn là tre
  const mDat = tron_('#1f4a3c'), mThan = tron_('#4a2a30'), mDao = new T.MeshStandardMaterial({map: anhDao(), alphaTest: .4, side: T.DoubleSide, roughness: .8, emissive: '#ff5f95', emissiveIntensity: .3}), raiLa = [];
  mDao.emissiveMap = mDao.map;
  const tam1 = new T.PlaneGeometry(1, 1), gChum = mergeGeometries([tam1, tam1.clone().rotateY(PI / 2), tam1.clone().rotateX(PI / 2)]), pn = gChum.attributes.normal;
  for (let i = 0; i < pn.count; i++) pn.setXYZ(i, 0, 1, 0); // pháp tuyến hướng lên cho tán sáng đều
  const TREN = V(0, 1, 0), cayDao = (g, x, z, co, hoa) => {
    const canhCay = (p, h, dai, r, cap) => {
      const q = p.clone().addScaledVector(h, dai), e = them(g, new T.CylinderGeometry(r * .68, r, dai * 1.06, cap > 2 ? 9 : 5), mThan);
      e.position.copy(p).lerp(q, .5);
      e.quaternion.setFromUnitVectors(TREN, h);
      if (cap < 3) for (let i = 0; i < (SUC ? 2 : 3); i++) { O3.position.copy(p).lerp(q, .3 + rnd() * .8).add(V(rnd() - .5, rnd() - .35, rnd() - .5).multiplyScalar(.9 * co)); O3.rotation.set(rnd() * .9, rnd() * 7, rnd() * .9); O3.scale.setScalar((.95 + rnd() * .75) * co); O3.updateMatrix(); hoa.push(O3.matrix.clone()); }
      if (cap) for (let i = 0, n = cap > 3 ? 4 : 3, a0 = rnd() * 7; i < n; i++) { const a = a0 + i / n * 2 * PI + rnd() * .7, t = .5 + rnd() * .5, n_ = V(Math.cos(a) * t, .35 + rnd() * .35, Math.sin(a) * t).add(h.clone().multiplyScalar(.75)).normalize(); canhCay(q, n_, dai * (.68 + rnd() * .16), r * .62, cap - 1); }
    };
    canhCay(V(x, NUOC + .2, z), V(rnd() * .5 - .25, 1, rnd() * .4 - .2).normalize(), 2 * co, .32 * co, 4);
  };
  for (const [x, z, co] of [[-13, -11.5, 1.12], [13.4, -12.5, 1.2], [-13.5, 10.5, 1.05], [13.5, 11.5, 1.1]]) {
    const g = gianTinh(Math.sign(x), Math.sign(z)), hoa = [];
    them(g, cau(3.2, 20), mDat, x, NUOC - .45, z, {s: [1, .3, .8]});
    for (let i = 0; i < 7; i++) { const a = rnd() * 7; them(g, cau(.3 + rnd() * .35, 8), mDa, x + Math.cos(a) * 2.9, NUOC + .05, z + Math.sin(a) * 2.3, {s: [1, .7, 1]}); }
    cayDao(g, x, z, co, hoa);
    raiLa.push([gChum, mDao, hoa, g]);
  }
  const mTre = tron_('#3f7a58'), mLa = M('#2f8a62', {side: T.DoubleSide, roughness: .8, emissive: '#0c3a34', emissiveIntensity: .6});
  const gLa = new T.PlaneGeometry(.16, 1, 1, 3), pl = gLa.attributes.position;
  for (let i = 0; i < pl.count; i++) { const t = .5 - pl.getY(i); pl.setXYZ(i, pl.getX(i) * Math.sin(Math.min(1, t * 1.1 + .15) * PI), -t, -t * t * .35); }
  gLa.computeVertexNormals();
  for (const [cx, cz, n] of [[-20, -21, 15], [20.5, -21, 15], [-21, 17, 10], [21, 18, 10]]) {
    const g = gianTinh(Math.sign(cx), Math.sign(cz)), soLa = [];
    them(g, cau(4, 20), mDat, cx, NUOC - .5, cz, {s: [1, .28, .8]});
    for (let i = 0; i < n; i++) {
      const x = cx + (rnd() - .5) * 4.6, z = cz + (rnd() - .5) * 3, h = 6.5 + rnd() * 5, a = rnd() * 7, ng = .04 + rnd() * .1;
      them(g, tru(.05, .085, h, 6), mTre, x + Math.sin(a) * ng * h / 2, NUOC + h / 2, z + Math.cos(a) * ng * h / 2, {r: [Math.cos(a) * ng, 0, -Math.sin(a) * ng]});
      for (let j = 0; j < (SUC ? 18 : 30); j++) { const t = .35 + rnd() * .68; soLa.push(dat(x + Math.sin(a) * ng * h * t + (rnd() - .5) * 1.1, NUOC + h * t, z + Math.cos(a) * ng * h * t + (rnd() - .5) * 1.1, rnd() * 7, .8 + rnd() * .8, -.5 - rnd() * .8)); }
    }
    raiLa.push([gLa, mLa, soLa, g]);
  }
  // gộp lưới tĩnh của từng cụm, giữ nguyên nhóm để còn dạt ra
  for (const g of tinh) { const giu = g.children.filter(e => e.isInstancedMesh); g.remove(...giu); const q = gop(g); g.clear(); g.add(...q.children, ...giu); }
  raiLa.forEach(q => rai(...q));
  for (const {g} of dat_) { S.add(g); g.traverse(e => { e.castShadow = false; }); } // cảnh quanh hồ đổ bóng xuống nước thì không ai thấy

  // ---- sen: lá tròn khuyết, hoa hồng cánh đậm đầu; dày ở gần bàn để nhìn từ trên cao hồ không trống
  const choSen = xa => { for (;;) { const a = rnd() * 7, r = 7.6 + rnd() ** 1.5 * (xa || 22), x = Math.sin(a) * r, z = Math.cos(a) * r; if ((Math.abs(x) > 6.7 || Math.abs(z) > 8.6) && (Math.abs(z) < 18 || Math.abs(x) > 8)) return [x, z]; } };
  const GOC4 = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({x, z, la: [], hoa: [], g: gian(x, z)}));
  for (let i = 0; i < 74; i++) {
    const [x, z] = choSen(i % 2 && 8), G = GOC4.find(q => q.x * x >= 0 && q.z * z >= 0);
    for (let j = 0; j < 5; j++) G.la.push(dat(x + (rnd() - .5) * 2.6, NUOC + .03 + j * .012, z + (rnd() - .5) * 2.6, rnd() * 7, .3 + rnd() * .5));
    if (i % 3) G.hoa.push(dat(x, NUOC + .3, z, rnd() * 7, .6 + rnd() * .5, (rnd() - .5) * .3));
  }
  const gSen = new T.CircleGeometry(1, 26, .16, 2 * PI - .32).rotateX(-PI / 2), ps = gSen.attributes.position, cs = [];
  for (let i = 0; i < ps.count; i++) { const r = Math.hypot(ps.getX(i), ps.getZ(i)); ps.setY(i, r ** 3 * .07); cs.push(...new T.Color('#9fe08a').lerp(new T.Color(i % 2 ? '#1f8a62' : '#2fa574'), Math.min(1, r * 1.3)).toArray()); }
  gSen.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
  gSen.computeVertexNormals();
  const mSen = M('#fff', {vertexColors: true, side: T.DoubleSide, roughness: .45, emissive: '#0c4a3c', emissiveIntensity: .5});
  const canhHoa = [];
  for (const [n, ng, to] of [[9, 1.05, .46], [8, .6, .44], [6, .25, .38]])
    for (let i = 0; i < n; i++) {
      const g = new T.SphereGeometry(1, 6, 6).scale(.13, .5 * to / .46, .035).translate(0, .42 * to / .46, 0).rotateX(ng).rotateY(i / n * 2 * PI + ng * 2), q = g.attributes.position, c = new Float32Array(q.count * 3), a = new T.Color('#fff0ee'), b = new T.Color('#ff4f8a'), m = new T.Color();
      for (let j = 0; j < q.count; j++) m.lerpColors(a, b, Math.min(1, Math.hypot(q.getX(j), q.getY(j), q.getZ(j)) * 1.3)).toArray(c, j * 3);
      g.setAttribute('color', new T.BufferAttribute(c, 3));
      canhHoa.push(g);
    }
  const gHoa = mergeGeometries(canhHoa), mHoa = M('#fff', {vertexColors: true, roughness: .5, emissive: '#ff4f8a', emissiveIntensity: .3});
  for (const q of GOC4) { lop1(rai(gSen, mSen, q.la, q.g)); lop1(rai(gHoa, mHoa, q.hoa, q.g)); S.add(q.g); }

  // ---- hoa đăng trôi trên hồ, đèn trời bay lên
  const tron = a => Math.sign(a) || 1, dang = Array.from({length: 24}, (_, i) => { const [x, z] = choSen(i % 2 && 7); return {x, z, p: rnd() * 7}; });
  const canhDang = [new T.CylinderGeometry(.13, .15, .3, 8).translate(0, .1, 0)];
  for (let i = 0; i < 8; i++) canhDang.push(new T.ConeGeometry(.13, .36, 4).scale(1, 1, .35).translate(0, .16, 0).rotateX(.75).translate(0, -.1, .14).rotateY(i * PI / 4));
  canhDang.forEach((g, i) => { const c = new T.Color(i ? '#ff5a86' : '#ffc060').multiplyScalar(i ? .95 : 2.4); g.setAttribute('color', new T.Float32BufferAttribute(Array.from({length: g.attributes.position.count}, () => c.toArray()).flat(), 3)); });
  const eDang = rai(mergeGeometries(canhDang), new T.MeshBasicMaterial({vertexColors: true}), dang.map(q => dat(q.x, NUOC + .1, q.z, 0, 1)));
  const bay = Array.from({length: 30}, () => { const a = rnd() * 2 * PI, r = 34 + rnd() * 76; return {x: Math.sin(a) * r, z: Math.cos(a) * r, y: rnd() * 46, v: .35 + rnd() * .5, p: rnd() * 7}; });
  const gBay = new T.CylinderGeometry(.62, .42, 1.2, 10, 3), pb = gBay.attributes.position, cb = [];
  for (let i = 0; i < pb.count; i++) { const q = .55 + .75 * (.6 - pb.getY(i)); cb.push(q, q * .8, q * .6); }
  gBay.setAttribute('color', new T.Float32BufferAttribute(cb, 3));
  const eBay = rai(gBay, new T.MeshBasicMaterial({vertexColors: true, color: new T.Color('#ff8a30').multiplyScalar(1.7), fog: false}), bay.map(q => dat(q.x, q.y, q.z, 0, 1)));
  eDang.frustumCulled = eBay.frustumCulled = false;

  // ---- cá chép lượn sát mặt nước: thân uốn tính trong card đồ họa
  const uT = {value: 0};
  const than = [[0, -.5], [.1, -.42], [.15, -.2], [.13, .05], [.05, .28], [.02, .36], [.16, .58], [0, .5]], sh = new T.Shape(than.map(p => new T.Vector2(...p)).concat(than.slice(1, -1).reverse().map(([x, y]) => new T.Vector2(-x, y)))), gCa = new T.ShapeGeometry(sh).rotateX(PI / 2);
  const ca = Array.from({length: 22}, () => ({a: rnd() * 7, r: 1.6 + rnd() * 5, v: (.05 + rnd() * .07) * (rnd() < .5 ? -1 : 1), to: .9 + rnd() * .7, p: rnd() * 7}));
  const mCa = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: {uT, uNh: anhNhieu},
    vertexShader: 'varying vec3 vC; varying vec2 vP; uniform float uT; void main() { vec3 p = position; float i = float(gl_InstanceID); p.x += sin(p.z * 6. - uT * 7. + i) * .07 * (p.z + .5); vP = position.xz + i * 3.1; vC = instanceColor; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec3 vC; varying vec2 vP; ${NHIEU} void main() { vec3 c = mix(vec3(1., .92, .84), vC, smoothstep(.42, .52, nh(vP * 5.))); gl_FragColor = vec4(c * 1.05, .88);${RA}}`
  });
  const eCa = lop1(rai(gCa, mCa, ca.map(() => dat(0, 0, 0, 0, 1))));
  ca.forEach((_, i) => eCa.setColorAt(i, new T.Color(['#ff4a1c', '#ff8a1c', '#ff3a2a'][i % 3])));
  eCa.frustumCulled = false;

  const nuoc = matNuoc(), xaXa = new T.Group(); // trời, núi, nước luôn nằm quanh giữa bàn
  xaXa.add(troi, nuoc, nuiXa, eBay);
  S.add(xaXa);

  let tg = 0;
  const giua = {x: 0, z: 0, rx: 0, rz: 0}; // tâm bàn và phần bàn đã nới thêm mỗi bên
  const dat2 = () => {
    Object.assign(giua, {x: (k[0] + k[2]) / 2, z: (k[1] + k[3]) / 2, rx: (k[2] - k[0]) / 2 - NUA, rz: (k[3] - k[1]) / 2 - NUA});
    for (const {g, sx, sz} of dat_) g.position.set(giua.x + sx * giua.rx, 0, giua.z + sz * giua.rz);
    cot.splice(0, 4, k[0] - 2.9, k[1] - 3.7, k[2] + 2.9, k[3] + 3.7);
    nuoc.material.uniforms.uBan.value.set(giua.x, giua.z, giua.rx + NUA + 1.1, giua.rz + NUA + 1.1);
    xaXa.position.set(giua.x, 0, giua.z);
    veDay();
    veVien();
  };
  return {
    buc, noi, moi, nen, giua, k,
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
      for (let i = lun.length; i--;) { // lún xuống rồi nảy tắt dần
        const q = lun[i];
        q.t += dt;
        if (noiLen.includes(q.o)) { lun.splice(i, 1); continue; }
        q.o.sau = q.t > .6 ? 0 : Math.exp(-q.t * 8) * Math.cos(q.t * 22) * .07 * Math.min(1, q.t * 30);
        datDa(q.o);
        if (q.t > .6) lun.splice(i, 1);
      }
      r = Math.ceil(r / 3) * 3;
      if (nang.shadow.camera.right != r) { Object.assign(nang.shadow.camera, {left: -r, right: r, top: r, bottom: -r}); nang.shadow.camera.updateProjectionMatrix(); }
      nang.target.position.set(Math.round(tam.x), 0, Math.round(tam.z));
      nang.position.set(-10, 16, 9).add(nang.target.position);
      uT.value = troi.material.uniforms.uT.value = nuoc.material.uniforms.uT.value = tg;
      for (const q of dLong) { // đèn trên dây đung đưa
        const [x, y, z] = trenDay(q.j, q.t), l = Math.sin(tg * 1.1 + q.p) * .09;
        O3.position.set(x + l * .5, y - .42 * q.to, z + l * .3);
        O3.rotation.set(l * .6, 0, l);
        O3.scale.setScalar(q.to);
        O3.updateMatrix();
        eDay[q.kieu].setMatrixAt(q.i, O3.matrix);
      }
      eDay.forEach(e => { e.instanceMatrix.needsUpdate = true; });
      dang.forEach((q, i) => { const x = q.x + giua.x + tron(q.x) * giua.rx + Math.sin(tg * .07 + q.p) * .9, z = q.z + giua.z + tron(q.z) * giua.rz + Math.cos(tg * .06 + q.p) * .9, y = NUOC + .1 + Math.sin(tg * 1.3 + q.p) * .03; eDang.setMatrixAt(i, dat(x, y, z, tg * .1 + q.p, 1.15)); });
      bay.forEach((q, i) => { const y = (q.y + tg * q.v) % 46; eBay.setMatrixAt(i, dat(q.x + Math.sin(tg * .2 + q.p) * 1.5, y, q.z, q.p, Math.min(1, y / 4, (46 - y) / 8))); });
      ca.forEach((q, i) => { // bơi vòng quanh bệ, lúc gần lúc xa
        const cho = t => { const a = q.a + t * q.v, c = Math.cos(a), s = Math.sin(a), n = Math.max(Math.abs(c), Math.abs(s)) ** .7, r = q.r + Math.sin(t * .3 + q.p) * .8; return [giua.x + c / n * (giua.rx + NUA + 1 + r), giua.z + s / n * (giua.rz + NUA + 1 + r)]; }, [x, z] = cho(tg), [x1, z1] = cho(tg + .2);
        eCa.setMatrixAt(i, dat(x, NUOC + .015, z, Math.atan2(x - x1, z - z1), q.to));
      });
      eDang.instanceMatrix.needsUpdate = eBay.instanceMatrix.needsUpdate = eCa.instanceMatrix.needsUpdate = true;
    }
  };
}
