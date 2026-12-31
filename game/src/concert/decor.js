// Đồ trang trí Tết và những nhân vật không có khung xương: dê Mùi, đôi lân, cây đào cây mai, đèn lồng, bánh chưng, áo dài, nón lá.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {exposure, PARS} from '../race/hero/hero-shading.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Gom, SERIF, tranh} from './kit.js';

const {atan2, sin, cos, PI, abs, max, min} = Math, TAU = PI * 2;
let hat = 77;
export const rn = (a = 0, b = 1) => a + (hat = hat * 16807 % 2147483647) / 2147483647 * (b - a);

// Vật liệu đồ chơi: sáng mềm như chibi, không phụ thuộc đèn của cảnh. `den` là độ sáng và màu đèn sân khấu chiếu vào
export const den = {value: new T.Color(1, 1, 1)};
const doChoi = (o = {}) => new T.ShaderMaterial({
  vertexColors: true, side: T.DoubleSide, uniforms: {den: o.den || den, heroExposure: exposure}, ...(o.trong && {transparent: true}),
  vertexShader: 'varying vec3 n,c,v;void main(){vec4 p=vec4(position,1.),q=vec4(normal,0.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;q=instanceMatrix*q;\n#endif\nn=normalMatrix*q.xyz;c=color;p=modelViewMatrix*p;v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: `uniform vec3 den;varying vec3 n,c,v;${PARS}
void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;vec3 L=normalize(vec3(-.35,.75,.65));float d=clamp((dot(N,L)+.35)/1.35,0.,1.);d=d*d*(3.-2.*d);vec3 k=c*(mix(vec3(.46,.42,.50),vec3(1.06,1.03,1.),d));k+=pow(max(dot(N,normalize(L+V)),0.),26.)*.16+pow(1.-max(dot(N,V),0.),3.)*.16*c;gl_FragColor=vec4(heroUntone(k*den),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`
});
let dc;
const DC = () => dc ??= doChoi();
const mau = new T.Color();
// Gom các khối màu thành một lưới dùng vật liệu đồ chơi
export function nan(f, m = DC()) {
  const g = new Gom();
  f(g);
  const e = new T.Mesh(mergeGeometries(g.L.mo), m);
  return e;
}
const cung = (r, ong, goc, x, y, z, xo, mau_, g) => g.them(new T.TorusGeometry(r, ong, 7, 16, goc), mau_, x, y, z, {r: xo});
// sừng, đuôi: ống thuôn chạy theo các điểm
const ongThuon = (g, L, r0, r1, c, n = 14) => {
  const k = new T.CatmullRomCurve3(L.map(p => new T.Vector3(...p))), geo = new T.TubeGeometry(k, n, 1, 8), p = geo.attributes.position, v = new T.Vector3();
  for (let i = 0; i <= n; i++) { const t = k.getPointAt(i / n), r = r0 + (r1 - r0) * i / n; for (let j = 0; j <= 8; j++) { const a = i * 9 + j; v.fromBufferAttribute(p, a).sub(t).multiplyScalar(r).add(t); p.setXYZ(a, v.x, v.y, v.z); } }
  g.them(geo, typeof c == 'string' ? c : c[0], 0, 0, 0, typeof c == 'string' ? {} : {doi: (x, y) => (abs(y * 40 % 2) < .9 ? c[0] : c[1])});
};

// ---- Dê Mùi: linh vật năm Đinh Mùi 2027. Cao chừng 1,9 m kể cả sừng
export function deMui(m) {
  const g = new T.Group(), than = new T.Group(), dau = new T.Group(), T_ = {g, than, dau, tay: [], chan: []}, LONG = '#fff6e6', LONG2 = '#ffe9cf', DA = '#ffd9b5', SUNG = ['#e8a93a', '#b97a22'];
  g.add(than);
  than.add(nan(k => {
    k.cau(.36, LONG, 0, .62, 0, {s: [1, 1.02, .92]});
    for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.39996; k.cau(.105, i % 3 ? LONG : LONG2, sin(a) * r * .335, .62 + y * .34, cos(a) * r * .3, {n: 9}); }
    // yếm đỏ viền vàng
    k.them(new T.SphereGeometry(.455, 24, 14, PI * .22, PI * .56, PI * .34, PI * .36), '#d3201a', 0, .63, .012, {s: [1, 1, .98]});
    k.them(new T.TorusGeometry(.265, .035, 8, 28).rotateX(PI / 2), '#ffc83d', 0, .90, 0);
    k.cau(.055, '#ffcf45', 0, .845, .29, {n: 12}); k.cau(.014, '#6b3b0a', 0, .82, .34, {n: 6});
    k.cau(.1, LONG, 0, .58, -.38, {n: 10}); k.cau(.07, LONG2, 0, .64, -.45, {n: 10});
  }, m));
  const chu = tranh(256, 256, (x, w) => { x.fillStyle = '#ffd34d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = SERIF(118); x.fillText('2027', w / 2, w / 2, 230); });
  const bang = new T.Mesh(new T.SphereGeometry(.463, 16, 8, PI * .34, PI * .32, PI * .44, PI * .16), new T.MeshBasicMaterial({map: chu, transparent: true}));
  bang.position.set(0, .62, .012);
  than.add(bang);
  dau.position.y = .98;
  than.add(dau);
  dau.add(nan(k => {
    k.cau(.34, DA, 0, .24, .02, {s: [1.02, .95, .92], n: 26});
    k.cau(.17, '#ffe8cf', 0, .13, .27, {s: [1.15, .78, .75], n: 18}); // mõm
    k.cau(.035, '#e58a86', 0, .185, .385, {s: [1.5, .8, .7], n: 10});
    ongThuon(k, [[-.06, .09, .385], [0, .07, .395], [.06, .09, .385]], .009, .009, '#7a3b34', 6);
    for (const s of [-1, 1]) {
      k.cau(.078, '#2b1a18', s * .145, .29, .275, {s: [.86, 1.12, .5], n: 18}); k.cau(.028, '#ffffff', s * .145 + .022, .325, .312, {s: [1, 1, .5], n: 10}); k.cau(.013, '#ffffff', s * .145 - .022, .262, .316, {s: [1, 1, .5], n: 8});
      k.cau(.055, '#ff9f98', s * .235, .185, .235, {s: [1, .7, .5], n: 12});
      ongThuon(k, [[s * .10, .425, .285], [s * .15, .435, .275], [s * .2, .395, .26]], .012, .009, '#6b4a35', 6);
      ongThuon(k, [[s * .13, .50, 0], [s * .22, .66, -.05], [s * .36, .67, -.10], [s * .42, .54, -.05], [s * .37, .46, .03]], .075, .02, SUNG, 18);
      k.them(new T.SphereGeometry(.12, 14, 8), LONG2, s * .4, .27, -.02, {s: [1.25, .5, .38], r: [0, s * .3, s * -.42]}); k.them(new T.SphereGeometry(.08, 12, 7), '#ffb9ae', s * .41, .262, .015, {s: [1.2, .42, .35], r: [0, s * .3, s * -.42]});
    }
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, r = i ? .16 : 0; k.cau(.095, i % 2 ? LONG : LONG2, sin(a) * r, .53 + (i % 2) * .02 - r * .15, cos(a) * r * .9, {n: 9}); }
    for (let i = 0; i < 3; i++) k.cau(.05 - i * .012, LONG, 0, .015 - i * .05, .26 - i * .01, {n: 8}); // chòm râu
  }, m));
  for (const s of [-1, 1]) {
    const t = new T.Group(), c = new T.Group();
    t.position.set(s * .3, .8, .02);
    c.position.set(s * .15, .34, 0);
    t.add(nan(k => { for (let i = 0; i < 4; i++) k.cau(.095 - i * .006, i % 2 ? LONG2 : LONG, s * i * .02, -.06 - i * .085, 0, {n: 10}); k.cau(.075, '#6b4a35', s * .085, -.40, .01, {s: [1, .9, 1], n: 12}); }, m));
    c.add(nan(k => { k.tru(.10, .22, LONG, 0, -.2, 0, {r1: .13}); k.tru(.115, .14, '#6b4a35', 0, -.34, .015, {r1: .10, n: 14}); }, m));
    than.add(t, c);
    T_.tay.push(t);
    T_.chan.push(c);
  }
  // p: phách, luc: độ sung
  T_.mua = (p, luc) => {
    const n = abs(sin(p * PI)), s = sin(p * PI), j = luc > .75 ? .3 * max(0, sin(p * PI)) ** 1.5 * (Math.floor(p) % 2 ? 1 : .55) : 0;
    than.position.y = j;
    than.scale.set(1 + .05 * (1 - n) * luc, 1 - .07 * (1 - n) * luc, 1 + .05 * (1 - n) * luc);
    than.rotation.set(0, .28 * sin(p * PI * .25), .10 * sin(p * PI * .5) * (.4 + luc));
    dau.rotation.set(-.1 + .1 * n, .2 * sin(p * PI * .25 + 1), -.16 * sin(p * PI * .5) * (.5 + luc));
    const cao = luc > .75 ? 2.5 : luc > .5 ? 1.3 : .5;
    T_.tay[0].rotation.set(-.3, 0, -cao - .4 * s * luc); T_.tay[1].rotation.set(-.3, 0, cao - .4 * s * luc);
    T_.chan[0].rotation.x = .4 * s * luc; T_.chan[1].rotation.x = -.4 * s * luc;
  };
  return T_;
}

// ---- Lân: đầu to mắt chớp, thân vải nhiều đốt chạy theo đầu
export function conLan(c1 = '#d9231c', c2 = '#ffc531', c3 = '#fff4df') {
  const g = new T.Group(), dau = new T.Group(), ham = new T.Group(), mi = [], chan = [];
  g.add(dau);
  dau.add(nan(k => {
    k.cau(.52, c1, 0, .12, 0, {s: [1.08, .9, .92], n: 26});
    k.cau(.2, c2, 0, .02, .47, {s: [1.25, .8, .7], n: 16}); // mũi
    for (const s of [-1, 1]) k.cau(.05, '#5a120c', s * .11, .01, .61, {n: 8});
    for (const s of [-1, 1]) {
      k.cau(.175, '#ffffff', s * .235, .29, .36, {n: 20}); k.cau(.1, '#1a1010', s * .235, .30, .47, {n: 16}); k.cau(.035, '#fff', s * .235 + .03, .345, .55, {n: 8});
      cung(.19, .05, PI, s * .235, .30, .40, [.1, 0, 0], c2, k);
      for (let i = 0; i < 6; i++) { const a = PI * (i + .5) / 6; k.cau(.06, c3, s * .235 + cos(a) * .25, .31 + sin(a) * .25, .37, {n: 8}); } // lông mày
      k.them(new T.SphereGeometry(.16, 12, 8), c1, s * .55, .36, -.05, {s: [1, .55, .35], r: [0, 0, s * .5]}); k.them(new T.SphereGeometry(.1, 10, 7), c2, s * .56, .36, .0, {s: [1, .5, .35], r: [0, 0, s * .5]});
    }
    for (let i = 0; i < 26; i++) { const a = PI * (-.12 + 1.24 * i / 25); k.cau(.085, i % 2 ? c3 : c2, cos(a) * .56, .12 + sin(a) * .47, -.18 + (i % 3) * .06, {n: 8}); } // bờm
    ongThuon(k, [[0, .5, .12], [0, .7, .1], [0, .86, .2]], .09, .02, [c2, c1], 8);
    k.cau(.055, c1, 0, .87, .21, {n: 10});
    for (let i = 0; i < 9; i++) k.cau(.055, c3, (i - 4) * .1, -.13 + abs(i - 4) * .03, .5 - abs(i - 4) * .06, {n: 8});
  }));
  for (const s of [-1, 1]) { // mí mắt chớp
    const e = nan(k => k.them(new T.SphereGeometry(.186, 16, 8, 0, TAU, 0, PI * .5), c1));
    e.position.set(s * .235, .29, .36);
    dau.add(e);
    mi.push(e);
  }
  ham.position.set(0, -.14, .08);
  ham.add(nan(k => { k.cau(.36, c1, 0, -.06, .12, {s: [1.05, .42, 1], n: 18}); k.cau(.27, '#7a0f16', 0, -.005, .16, {s: [1, .35, 1], n: 14}); k.cau(.15, '#ff7f8c', 0, .03, .24, {s: [1, .3, 1.2], n: 10}); for (let i = 0; i < 11; i++) { const a = PI * i / 10; k.cau(.065, i % 2 ? c2 : c3, cos(a) * .37, -.12, .12 + sin(a) * .36, {n: 7}); } }));
  dau.add(ham);
  // thân: một tấm vải phủ từ gáy tới đuôi, vẽ lại theo vệt đường đầu đã đi; hai mép và sống lưng viền lông
  const V_ = 26, U_ = 15, vai = new T.BufferGeometry(), P = new Float32Array(V_ * U_ * 3), C = new Float32Array(V_ * U_ * 3), I = [], c = new T.Color(), A = new T.Color(c1), B = new T.Color(c2), G = new T.Color(c3);
  for (let i = 0; i < V_; i++) for (let j = 0; j < U_; j++) {
    const v = j / (U_ - 1) * 2 - 1, vay = (i + (abs(v) * 6 | 0) % 2 * .5) % 2 < 1; // hàng vảy so le
    c.copy(abs(v) > .93 ? B : abs(v) > .78 ? G : i % 6 < 1 || abs(v) < .08 ? B : A).multiplyScalar(abs(v) < .78 && vay ? .82 : 1).toArray(C, (i * U_ + j) * 3);
    if (i && j) { const k = i * U_ + j; I.push(k, k - 1, k - U_, k - 1, k - U_ - 1, k - U_); }
  }
  vai.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage));
  vai.setAttribute('color', new T.BufferAttribute(C, 3));
  vai.setIndex(I);
  const than = new T.Mesh(vai, DC({side: T.DoubleSide}));
  than.frustumCulled = false;
  const long = new T.InstancedMesh(new T.SphereGeometry(.052, 7, 5), DC({vertexColors: false, color: c3}), V_ * 3 + 6), mL = new T.Matrix4();
  long.frustumCulled = false;
  g.add(than, long);
  for (let i = 0; i < 4; i++) { const e = nan(k => { k.tru(.105, .42, c2, 0, -.42, 0, {r1: .13}); for (let j = 0; j < 7; j++) k.cau(.05, c3, cos(j / 7 * TAU) * .11, -.36, sin(j / 7 * TAU) * .11, {n: 6}); k.cau(.12, '#c91f18', 0, -.44, .05, {s: [.85, .55, 1.25], n: 12}); }); g.add(e); chan.push(e); }
  const L = Array.from({length: 90}, () => [0, 0, 0]);
  // x, z, h: chỗ và hướng của đầu; p: phách; luc
  const mua = (x, y, z, h, p, luc, dt) => {
    const nay = abs(sin(p * PI)), len = luc > .7 && p % 16 > 12 ? .75 * sin((p % 16 - 12) / 4 * PI) : 0; // cứ bốn ô thì chồm lên một lần
    dau.position.set(x, y + .92 + .12 * nay + len, z);
    dau.rotation.set(.12 * sin(p * TAU) - len * .5, h + .35 * sin(p * PI * .5), .26 * sin(p * PI));
    ham.rotation.x = .12 + .4 * max(0, sin(p * TAU));
    const nham = p % 6 < .35 ? 1 : 0;
    mi.forEach(e => { e.rotation.x = nham ? 1.2 : -.5; });
    // vệt đường đầu đã đi, các đốt chạy theo sau
    const [a, , c] = L[0], d = Math.hypot(x - a, z - c);
    if (d > 6 || !dt) for (let i = 0; i < L.length; i++) L[i] = [x - sin(h) * i * .06, 0, z - cos(h) * i * .06];
    else for (let n = Math.min(60, Math.floor(d / .06)), i = 1; i <= n; i++) { L.pop(); L.unshift([a + (x - a) * i / n, 0, c + (z - c) * i / n]); }
    // thân
    let n = 0, dem = 0;
    const long_ = (a_, b_, c_, s) => { mL.makeScale(s, s, s).setPosition(a_, b_, c_); long.setMatrixAt(dem++, mL); };
    const giua = i => { const q = L[min(89, 3 + i * 2.35 | 0)], t = L[max(0, (3 + i * 2.35 | 0) - 5)]; return [q[0], q[2], atan2(t[0] - q[0], t[2] - q[2])]; };
    for (let i = 0; i < V_; i++) {
      const [qx, qz, hq] = giua(i), u = i / (V_ - 1), lac = .07 * sin(p * PI - i * .32), cx = cos(hq), sx = -sin(hq);
      const rong = .40 * (1 - .25 * u) * (i ? 1 : .9), lung = y + 1.0 - .16 * u + .07 * abs(sin(p * PI - i * .22)) + len * max(0, 1 - u * 1.9) - (u > .93 ? .1 : 0), mep = y + .40 + .05 * sin(p * TAU + i) + len * .6 * max(0, 1 - u * 1.9);
      for (let j = 0; j < U_; j++) {
        const v = j / (U_ - 1) * 2 - 1, a_ = v * 1.75, ngang = sin(max(-1.57, min(1.57, a_))) * rong * (1 + .12 * max(0, abs(v) - .7)) + lac, cao = abs(v) < .55 ? cos(a_) : cos(.9625) * (1 - (abs(v) - .55) / .45), h_ = mep + (lung - mep) * (.42 * (1 - max(0, (abs(v) - .55) / .45)) + .58 * (abs(v) < .55 ? (cao - cos(.9625)) / (1 - cos(.9625)) : 0));
        P[n++] = qx + cx * ngang; P[n++] = h_; P[n++] = qz + sx * ngang;
        if (j == 0 || j == U_ - 1) long_(P[n - 3], h_, P[n - 1], 1);
        if (j == U_ >> 1) long_(P[n - 3], h_ + .03, P[n - 1], 1.15 + .25 * (i % 2));
      }
    }
    for (let i = 0; i < 6; i++) { const [qx, qz, hq] = giua(V_ - 1), k = i * .075; long_(qx - sin(hq) * k + .1 * sin(p * TAU + i * .5) * i * .2, y + .8 + k * 1.1, qz - cos(hq) * k, 1.9 - i * .18); } // đuôi vểnh
    vai.attributes.position.needsUpdate = true;
    vai.computeVertexNormals();
    long.instanceMatrix.needsUpdate = true;
    chan.forEach((e, i) => { const [qx, qz, hq] = giua(i < 2 ? 3 : 20), s = i % 2 ? 1 : -1, b = max(0, sin(p * TAU + (i % 3 ? PI : 0))); e.position.set(qx + cos(hq) * s * .2, y + .46 + b * .14 + (i < 2 ? len * .9 : 0), qz - sin(hq) * s * .2); e.rotation.set(-b * .5, hq, 0); });
  };
  return {g, mua};
}

// ---- cây đào, cây mai: cành tự chia nhánh, hoa là các tấm nhỏ
export function cayHoa(cha, x, y, z, cao, mauHoa, so) {
  const g = new Gom(), nut = [];
  const canh = (p, h, l, r, bac) => {
    const q = p.clone().addScaledVector(h, l);
    g.que(p.toArray(), q.toArray(), r, '#4a2c22', {r1: r * .68, n: 7});
    if (bac < 4) for (let i = 0; i < 2 + (bac > 1); i++) canh(q, h.clone().add(new T.Vector3(rn(-.75, .75), rn(-.05, .5), rn(-.7, .7))).normalize(), l * rn(.62, .82), r * .62, bac + 1);
    if (bac > 1) for (let i = 0; i < 6; i++) nut.push(p.clone().lerp(q, rn()));
  };
  canh(new T.Vector3(x, y, z), new T.Vector3(rn(-.12, .12), 1, rn(-.1, .1)).normalize(), cao * .3, cao * .028, 0);
  g.tru(.42, .5, '#8c1b17', x, y, z, {r1: .55, n: 28}); // chậu
  g.them(new T.TorusGeometry(.54, .05, 8, 24).rotateX(PI / 2), '#ffcf66', x, y + .5, z, {loai: 'vang'});
  g.xong(cha);
  const hoa = tranh(128, 128, (c, w) => { c.translate(w / 2, w / 2); for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * TAU); const k = c.createRadialGradient(0, -30, 2, 0, -26, 32); k.addColorStop(0, '#fff'); k.addColorStop(1, mauHoa); c.fillStyle = k; c.beginPath(); c.ellipse(0, -31, 22, 27, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = '#e0701c'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); });
  const m = new T.InstancedMesh(new T.PlaneGeometry(.17, .17), new T.MeshBasicMaterial({map: hoa, alphaTest: .4, side: T.DoubleSide}), so), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3();
  for (let i = 0; i < so; i++) { const p = nut[rn(0, nut.length) | 0]; M.compose(p.clone().add(s.set(rn(-.09, .09), rn(-.09, .09), rn(-.09, .09))), q.setFromEuler(e.set(rn(-1, 1), rn(-1, 1), rn(0, 6))), s.setScalar(rn(.7, 1.25))); m.setMatrixAt(i, M); m.setColorAt(i, mau.setScalar(rn(.7, 1.25))); }
  m.frustumCulled = false;
  cha.add(m);
}

// ---- đèn lồng: thân căng tròn, sáng từ trong
export const denLong = () => {
  const L = [[.05, .26], [.10, .25], [.17, .20], [.22, .10], [.235, 0], [.22, -.10], [.17, -.20], [.10, -.25], [.05, -.26]].map(p => new T.Vector2(...p)), a = new T.LatheGeometry(L, 14), g = new Gom();
  g.them(a, 0, 0, 0, 0, {doi: (x, y, z) => mau.setRGB(1, 1, 1).multiplyScalar((1.25 - 2.2 * abs(y)) * (.8 + .2 * cos(Math.atan2(z, x) * 14)))});
  const b = new Gom();
  b.tru(.07, .05, '#ffc94a', 0, .25, 0, {n: 10}); b.tru(.07, .05, '#ffc94a', 0, -.30, 0, {n: 10});
  for (let i = 0; i < 6; i++) b.que([cos(i) * .03, -.3, sin(i) * .03], [cos(i) * .05, -.58, sin(i) * .05], .008, '#ff5a3a', {n: 3});
  return mergeGeometries([g.L.mo[0], ...b.L.mo]);
};
export const denLongM = () => new T.MeshBasicMaterial({vertexColors: true, fog: false});

// bánh chưng xếp chồng, dưa hấu, mâm ngũ quả: bày hai góc sân khấu
export const banhChung = (g, x, y, z, w, h, xo = 0) => {
  const r = [0, xo, 0], c = cos(xo), s = sin(xo), o = (a, b) => [x + a * c + b * s, z - a * s + b * c];
  g.hop(w, h, w, '#3f7d35', x, y, z, {r});
  for (const k of [-.22, .22]) for (const q of [0, 1]) { const [a, b] = o(q ? 0 : k * w, q ? k * w : 0); g.hop(q ? w * 1.012 : w * .045, h * 1.03, q ? w * .045 : w * 1.012, '#f3e3b4', a, y - h * .012, b, {r}); }
};
export function bayTet(cha, y, X, z) {
  const g = new Gom();
  for (const s of [-1, 1]) {
    banhChung(g, s * X, y, z, .95, .42, s * .3); banhChung(g, s * (X - .08), y + .42, z, .8, .38, s * -.2);
    if (s < 0) { banhChung(g, s * X, y + .8, z, .62, .32, .5); g.hop(.34, .02, .34, '#c3211a', s * X, y + 1.13, z, {r: [0, .5, 0]}); }
    else { g.cau(.34, 0, s * X, y + 1.09, z, {n: 24, doi: (a, b, c) => sin(Math.atan2(c, a) * 9 + b * 9) > .2 ? '#2f7a35' : '#0f4a22'}); g.hop(.2, .2, .012, '#c3211a', s * X, y + 1.02, z + .335); }
  }
  // cây nêu cao, ngọn cong, treo khánh và lá phướn
  const n = [10.2, 0, z + 2.4];
  let p = [...n];
  for (let i = 0; i < 12; i++) { const q = [n[0] - max(0, i - 7) ** 1.7 * .16, 1.05 * (i + 1) - max(0, i - 8) ** 1.6 * .12, n[2]]; g.que(p, q, .07 - i * .0045, '#8fae4a', {n: 8}); g.cau(.078 - i * .0045, '#6d8a35', ...q, {n: 8}); p = q; }
  g.hop(.5, 2.6, .02, '#d3201a', p[0], p[1] - 2.75, p[2]);
  for (let i = 0; i < 5; i++) g.them(new T.ConeGeometry(.09, .3, 6), '#ffd34d', p[0] - .2 + i * .1, p[1] - 2.9, p[2], {r: [PI, 0, 0]});
  g.xong(cha);
}

// ---- trang phục. Toạ độ theo người đứng nghỉ, gốc ở mặt đất, đầu tâm chừng y = 1,42
export const DO = {
  nonla: () => nan(k => { k.them(new T.ConeGeometry(.5, .32, 40, 1, true), 0, 0, 1.80, -.02, {doi: (x, y) => abs((y + 1) * 26 % 1) < .22 ? '#d8bd84' : '#f7e8bf'}); k.them(new T.TorusGeometry(.5, .012, 6, 40).rotateX(PI / 2), '#c79b52', 0, 1.64, -.02); for (const s of [-1, 1]) k.que([s * .33, 1.64, .02], [s * .13, 1.12, .17], .012, '#ff6fa5'); }),
  khandong: c => nan(k => { for (let i = 0; i < 3; i++) k.them(new T.TorusGeometry(.325 + i * .022, .035, 8, 40, PI * 1.98).rotateX(PI / 2), i % 2 ? '#ffd257' : c, 0, 1.585 + i * .035, -.03, {r: [-.16, 0, 0], s: [1, 1.2, 1.02]}); }),
  vanh: () => nan(k => { for (let i = 0; i < 4; i++) k.them(new T.TorusGeometry(.34 + i * .04, .03, 8, 44).rotateX(PI / 2), i % 2 ? '#ff5b6e' : '#ffd257', 0, 1.60 + i * .012, -.04, {r: [-.42, 0, 0]}); }), // khăn vành của ca sĩ
  // váy dài xòe: màu loang từ eo xuống gấu
  vay: (c1, c2, c3 = '#ffd257', xoe = .4) => { const g = new T.CylinderGeometry(.155, xoe, .66, 48, 8, true), p = g.attributes.position, A = new T.Color(c1), B = new T.Color(c2), C = new T.Color(c3); for (let i = 0; i < p.count; i++) { const y = .5 - p.getY(i) / .66, a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .075 * y * sin(a * 12); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .94); } g.computeVertexNormals(); return nan(k => k.them(g, 0, 0, .41, 0, {doi: (x, y) => y < -.285 ? C : mau.copy(A).lerp(B, .5 - y / .66)})); },
  taAo: c => nan(k => { for (const s of [-1, 1]) k.them(new T.PlaneGeometry(.27, .52, 4, 6).translate(0, -.26, 0), 0, 0, .70, s * .155, {r: [s * -.13, s < 0 ? PI : 0, 0], doi: (x, y) => y < -.47 || abs(x) > .12 ? '#ffd257' : c}); }), // hai tà áo dài nam
  micro: () => nan(k => { k.tru(.02, .15, '#26262e', 0, -.05, 0, {r1: .024, n: 12}); k.cau(.042, '#ffd257', 0, .125, 0, {n: 14}); }),
  quat: c => nan(k => { k.them(new T.CircleGeometry(.33, 20, PI * .12, PI * .76), 0, 0, 0, 0, {doi: (x, y) => { const r = Math.hypot(x, y); return r > .29 ? '#ffd257' : (Math.atan2(y, x) * 26 | 0) % 2 ? c : '#fff3ea'; }}); }),
  dui: () => nan(k => { k.que([0, -.08, 0], [0, .3, 0], .014, '#e8c88a'); k.cau(.034, '#d3201a', 0, .31, 0, {n: 10}); }),
  ongdia: () => nan(k => { // mặt nạ ông Địa cười
    k.cau(.44, '#ffb9a0', 0, 1.43, .02, {s: [1, .96, .92], n: 26}); k.cau(.05, '#ff9884', 0, 1.40, .43, {s: [1.3, 1, 1], n: 12});
    for (const s of [-1, 1]) { k.cau(.085, '#ff7f78', s * .22, 1.34, .33, {s: [1, .8, .5], n: 12}); cung(.075, .014, PI, s * .16, 1.47, .385, [0, s * .35, 0], '#3a1c16', k); cung(.09, .018, PI * .8, s * .16, 1.57, .355, [-.2, s * .35, .3], '#2a1a16', k); k.cau(.085, '#ffa78e', s * .44, 1.42, 0, {s: [.5, 1, 1], n: 12}); }
    cung(.15, .02, PI, 0, 1.335, .375, [.25, 0, PI], '#8a1a14', k); k.cau(.08, '#2a1a16', 0, 1.86, -.04, {n: 12}); k.cau(.05, '#d3201a', 0, 1.80, -.04, {s: [1.8, .6, 1.8], n: 12});
  }),
  trongcai: () => nan(k => { k.them(new T.LatheGeometry([[.44, -.42], [.52, -.2], [.55, 0], [.52, .2], [.44, .42]].map(q => new T.Vector2(...q)), 28), '#b3201a'); for (const s of [-1, 1]) { k.them(new T.CircleGeometry(.44, 28).rotateX(-PI / 2 * s), 0, 0, s * .421, 0, {doi: (x, y, z) => Math.hypot(x, z) < .15 ? '#d9b27a' : '#f4e3c2'}); for (let i = 0; i < 22; i++) k.cau(.022, '#ffd257', cos(i / 22 * TAU) * .468, s * .36, sin(i / 22 * TAU) * .468, {n: 6}); } k.them(new T.TorusGeometry(.555, .02, 6, 30).rotateX(PI / 2), '#ffd257'); })
};
