// Lớp hình kiểu tu tiên phủ lên mọi chiêu: trận pháp xoay, linh tượng, cột sáng, sét, sóng xung kích, tụ linh khí.
// Mỗi anh hùng chỉ khai màu, tranh linh tượng và chất (lửa, nước, đá, sét...) ở bảng KHI; hình thì dùng chung.
import * as T from 'three';
import {SUC} from '../../../graphics/device.js';
import {TAU, V, K, L, S, nay, bat, R, RR, M, hat, dai, it, RA, PHA} from './toolkit.js';
import {VT, cv, chimLac} from './textures.js';
import {nhom} from './shared.js';
import phuong from './spirits/phoenix.webp';
import nui from './spirits/mountain.webp';
import rong from './spirits/dragon.webp';
import ngua from './spirits/horse.webp';
import hac from './spirits/crane.webp';
import kiem from './spirits/sword.webp';
import ho from './spirits/tiger.webp';
import rua from './spirits/turtle.webp';
import no from './spirits/burst.webp';
import chem from './spirits/slash.webp';
import khoi from './spirits/vortex.webp';

const TRANH = {phuong, nui, rong, ngua, hac, kiem, ho, rua, no, chem, khoi};
const daNap = {};
// Tranh trên nền đen, độ sáng chính là độ rõ nên không cần kênh trong suốt
export const tranh = k => daNap[k] ??= (() => {
  const t = new T.Texture(), h = new Image();
  h.onload = () => { t.image = h; t.needsUpdate = true; };
  h.src = TRANH[k];
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
})();

// a: màu chính, b: màu sáng, sam: màu phủ tối, chat: cách hạt bay
export const KHI = {
  'trung-trac': {a: M('#ff1c10', 1.15), b: M('#ff8a35', 1.3), sam: [.16, .01, .01], anh: 'phuong', chat: 'lua'},
  'son-tinh': {a: M('#3fae12', 1.05), b: M('#a8ee4a', 1.2), sam: [.03, .07, .02], anh: 'nui', chat: 'da'},
  'lac-long-quan': {a: M('#0a7cff', 1.15), b: M('#45d2ff', 1.25), sam: [.01, .05, .14], anh: 'rong', chat: 'nuoc', set: 1},
  'thanh-giong': {a: M('#ff7a08', 1.15), b: M('#ffc63a', 1.3), sam: [.12, .05, 0], anh: 'ngua', chat: 'lua'},
  'au-co': {a: M('#12c8a4', 1), b: M('#8ff5dc', 1.15), sam: [.01, .08, .08], anh: 'hac', chat: 'gio'},
  'le-loi': {a: M('#2348ff', 1.25), b: M('#6fa4ff', 1.35), sam: [.01, .02, .15], anh: 'kiem', chat: 'kiem', set: 1, giu: 'rua'},
  'nguyen-hue': {a: M('#ff3a04', 1.2), b: M('#ff9a24', 1.35), sam: [.15, .03, 0], anh: 'ho', chat: 'lua'},
  'hung-dao': {a: M('#ff9c0a', 1.1), b: M('#ffd865', 1.25), sam: [.1, .06, 0], anh: 'rong', chat: 'gio', set: 1}
};

// Nhiễu mịn cho khói, lửa, cột sáng: nướng sẵn ba lớp vào một ảnh 256² rồi tra, thay vì tính lại từng điểm ảnh.
// Ảnh lặp khít sau 16 đơn vị.
const nhieuT = () => VT.nhieu ??= (() => {
  const n = 256, d = new Uint8Array(n * n), o = (x, y, c, k) => {
    const m = 16 * c, X = x / n * m, Y = y / n * m, a = Math.floor(X), b = Math.floor(Y), h = (p, q) => R((p % m) * 7 + (q % m) * 131, k);
    let f = X - a, g = Y - b;
    f *= f * (3 - 2 * f);
    g *= g * (3 - 2 * g);
    return L(L(h(a, b), h(a + 1, b), f), L(h(a, b + 1), h(a + 1, b + 1), f), g);
  };
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      d[y * n + x] = 255 * (o(x, y, 1, 1) * .55 + o(x, y, 2, 2) * .3 + o(x, y, 4, 3) * .15);
  const t = new T.DataTexture(d, n, n, T.RedFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
})();
const NHIEU = 'uniform sampler2D nh;float ff(vec2 p){return texture2D(nh,p/16.).r;}';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const bo = (u, fs, o = {}) => new T.ShaderMaterial({
  ...PHA, side: T.DoubleSide, uniforms: {nh: {value: nhieuT()}, o: {value: 1}, t: {value: 0}, k: {value: 1}, cong: {value: .6}, ...u}, vertexShader: VS,
  fragmentShader: 'varying vec2 u;uniform float o,t,k,cong;uniform vec3 a,b;' + NHIEU + fs, ...o
});
const mau = q => ({a: {value: V(...q.a)}, b: {value: V(...q.b)}});
const dat = (e, o, t, k = 1) => {
  const u = e.material.uniforms;
  e.visible = o > .004;
  u.o.value = K(o);
  u.t.value = t;
  u.k.value = k;
};

// ---- vân trận pháp: vòng ngoài (chim lạc, răng cưa, nét bùa) ở kênh đỏ, vòng trong (sao Đông Sơn, ô xoay) ở kênh lục
const CO_PHAP = SUC ? 512 : 1024;
const vanTran = () => VT.phap ??= cv(CO_PHAP, CO_PHAP, c => {
  c.scale(CO_PHAP / 1024, CO_PHAP / 1024);
  c.fillStyle = '#000';
  c.fillRect(0, 0, 1024, 1024);
  c.globalCompositeOperation = 'lighter';
  c.lineCap = c.lineJoin = 'round';
  c.translate(512, 512);
  const vong = (r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
  const quay = (n, f) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); f(i); c.restore(); } };
  c.strokeStyle = c.fillStyle = '#f00';
  for (const [r, w] of [[500, 9], [482, 3], [398, 3], [386, 6]]) vong(r, w);
  // nét bùa giữa hai vòng, xen với chim lạc
  quay(24, i => {
    c.translate(0, -440);
    if (i % 4 == 0) { c.scale(1, 1); chimLac(c, 0, 0, 30); return; }
    c.lineWidth = 5;
    for (let j = 0; j < 4; j++) {
      c.beginPath();
      c.moveTo(RR(i * 5 + j, 1, -24, 24), RR(i * 5 + j, 2, -28, 28));
      c.lineTo(RR(i * 5 + j, 3, -24, 24), RR(i * 5 + j, 4, -28, 28));
      if (j % 2) c.lineTo(RR(i * 5 + j, 5, -24, 24), RR(i * 5 + j, 6, -28, 28));
      c.stroke();
    }
  });
  quay(72, () => { c.beginPath(); c.moveTo(-9, -386); c.lineTo(0, -366); c.lineTo(9, -386); c.fill(); });
  c.strokeStyle = c.fillStyle = '#0f0';
  for (const [r, w] of [[352, 5], [340, 2], [222, 4], [120, 5]]) vong(r, w);
  for (const g of [0, TAU / 16]) { // hai ô vuông và hai tam giác lồng nhau
    c.lineWidth = 5;
    for (const n of [4, 4]) { c.save(); c.rotate(g * 2 + (n == 4 ? 0 : 1)); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(Math.cos(i / n * TAU) * 345, Math.sin(i / n * TAU) * 345); c.stroke(); c.restore(); }
  }
  quay(8, () => { c.lineWidth = 4; c.beginPath(); c.arc(0, -285, 34, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, -285, 11, 0, TAU); c.fill(); });
  quay(12, () => { c.lineWidth = 3; c.beginPath(); c.moveTo(0, -126); c.lineTo(0, -216); c.stroke(); });
  c.beginPath();
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 36 : 112; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.fill();
});

// Trận pháp trên mặt đường. ve(rõ, giây, đã vẽ xong bao nhiêu phần)
export const tran = (q, r, {cong = .55} = {}) => {
  const e = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), bo({m: {value: vanTran()}, ...mau(q), cong: {value: cong}},
    `uniform sampler2D m;const float LO=${SUC ? '2.5' : '3.5'};vec2 q(vec2 p,float g){float c=cos(g),s=sin(g);return mat2(c,-s,s,c)*p+.5;}
void main(){vec2 p=u-.5;float d=length(p)*2.;if(d>1.)discard;float g=atan(p.y,p.x)/6.2832+.5;
float n1=texture2D(m,q(p,t*.55)).r,n2=texture2D(m,q(p,-t*.9)).g;
float ve=smoothstep(0.,.08,k*1.1-fract(g+.25*floor(d*3.)));float net=(n1+n2)*ve;
float mem=(texture2D(m,q(p,t*.55),LO).r+texture2D(m,q(p,-t*.9),LO).g)*ve;
float song=smoothstep(.1,.0,abs(d-fract(t*.9)))*.5;
float nen=(.10+.22*smoothstep(.45,1.,d)*(1.-smoothstep(.95,1.,d))+song*.35)*k;
float A=clamp(net*1.25+mem*.9+nen,0.,1.)*o;vec3 c=mix(a,b*1.2,clamp(net*.85+mem*.15,0.,1.));gl_FragColor=vec4(c,1.);${RA}}`,
    {polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6}));
  e.position.y = .05;
  e.renderOrder = 5;
  e.ve = (o, t, k = 1) => dat(e, o, t, k);
  return e;
};

// Cột sáng bốc lên trời
const ongG = new T.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0);
export const cot = (q, r, cao) => {
  const e = new T.Mesh(ongG, bo({...mau(q), cong: {value: .75}}, `varying float f;void main(){float n=ff(vec2(u.x*14.,u.y*2.6-t*3.2)),s=ff(vec2(u.x*40.,u.y*.8-t*5.));
float A=pow(max(0.,1.-u.y),1.35)*smoothstep(.0,.03,u.y)*(.22+.95*smoothstep(.42,.75,n)+.6*smoothstep(.55,.8,s));A*=mix(.55,1.,pow(max(0.,1.-abs(f)),1.5));A=clamp(A,0.,1.)*o;
gl_FragColor=vec4(mix(a,b*1.3,smoothstep(.45,.8,n)*(1.-u.y)),1.);${RA}}`, {
    vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);f=normalize(normalMatrix*normal).z;gl_Position=projectionMatrix*q;}'
  }));
  e.renderOrder = 8;
  e.ve = (o, t, rong = 1, len = 1) => { e.scale.set(r * rong, cao * Math.max(.001, len), r * rong); dat(e, o, t); };
  return e;
};

// Linh tượng: tranh dựng đứng, luôn quay mặt về máy quay, hiện từ dưới lên như ngưng tụ rồi tan thành khói
export const linh = (ten, co, {cong = .45, q, tron = 0} = {}) => {
  const e = new T.Mesh(new T.PlaneGeometry(co, co), bo({m: {value: tranh(ten)}, cong: {value: cong}, r: {value: 0}, tron: {value: tron}, ...mau(q)}, `uniform sampler2D m;uniform float tron;
void main(){float n=ff(u*5.+vec2(0.,-t*1.3));vec2 p=u+(vec2(n,ff(u*5.+9.-t))-.5)*.035*(1.+3.*(1.-k));vec3 c=texture2D(m,p).rgb;float s=max(c.r,max(c.g,c.b));
float A=smoothstep(.02,tron>.5?.42:.2,s);vec2 h=abs(u-.5);A*=smoothstep(.5,.40,max(h.x,h.y))*smoothstep(.52,.38,length(u-.5));
float g=k*1.35-(u.y*.6+n*.6);float hien=smoothstep(0.,.12,g);float ria=hien*(1.-smoothstep(.05,.3,g));if(tron<.5)A*=hien;
c=tron>.5?mix(a,b,s)*(.4+s)+c*c*.5:mix(a*.45,b,smoothstep(.1,.95,s))*.75+c*.45;c=mix(c,b*1.4,ria*.6*A);A=clamp(A,0.,1.)*o;if(A<.004)discard;gl_FragColor=vec4(c,1.);${RA}}`, {
    vertexShader: 'varying vec2 u;uniform float r;void main(){u=uv;vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.);vec2 p=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));float c=cos(r),s=sin(r);q.xy+=vec2(c*p.x-s*p.y,s*p.x+c*p.y);gl_Position=projectionMatrix*q;}'
  }));
  e.renderOrder = 8;
  e.frustumCulled = false;
  e.ve = (o, t, k = 1, xoay = 0) => { dat(e, o, t, k); e.material.uniforms.r.value = xoay; };
  return e;
};

// Tranh nằm trên mặt đường (xoáy linh khí, vệt nổ)
export const nam = (ten, co, q) => {
  const e = new T.Mesh(new T.PlaneGeometry(co, co).rotateX(-Math.PI / 2), bo({m: {value: tranh(ten)}, ...mau(q)}, `uniform sampler2D m;void main(){float g=t;vec2 p=u-.5;p=mat2(cos(g),-sin(g),sin(g),cos(g))*p+.5;vec3 c=texture2D(m,p).rgb;float s=max(c.r,max(c.g,c.b));
float A=smoothstep(.06,.5,s)*smoothstep(.5,.36,length(u-.5))*o;if(A<.004)discard;gl_FragColor=vec4(mix(a,b*1.4,s)*(.5+s),1.);${RA}}`,
    {polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5}));
  e.position.y = .06;
  e.renderOrder = 6;
  e.ve = (o, t) => dat(e, o, t);
  return e;
};

// Sóng xung kích: vành sáng rách mép loang ra trên mặt đường
export const song = (q, r) => {
  const e = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), bo({...mau(q), cong: {value: .7}}, `void main(){vec2 p=u*2.-1.;float d=length(p),g=atan(p.y,p.x);float n=ff(vec2(g*5.,d*3.-t*2.));float R=k*(.86+.14*n);
float v=smoothstep(R-.34*(1.1-k),R,d)*(1.-smoothstep(R,R+.025,d));float A=(v*(.35+n*.6)+smoothstep(.03,.0,abs(d-R))*.9)*(1.-k*k)*o;A=clamp(A,0.,1.);if(A<.004)discard;gl_FragColor=vec4(mix(a,b*1.15,v*n),1.);${RA}}`,
    {polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6}));
  e.position.y = .08;
  e.renderOrder = 7;
  e.ve = (x, giay = .55) => { const u = x / giay; dat(e, u > 0 && u < 1 ? 1 : 0, x, 1 - (1 - K(u)) ** 2.2); };
  return e;
};

// Sét: ba tầng gãy khúc chồng nhau và một nhánh rẽ, đổi dáng 7 lần mỗi giây (nhanh hơn thì nhấp nháy nhức mắt). noi(điểm đầu, điểm cuối, rõ, giây)
export const set = (q, w = .05) => {
  const n = 28, loi = dai(n, M('#dfeaff', 1), w, .7), quang = dai(n, q.a, w * 5, .6), nhanh = dai(n, q.b, w * .7, .9), G = nhom(quang, loi, nhanh), so = Math.round(R(w * 100, 3) * 99);
  const gay = (u, nut, k) => { const x = u * nut, i = Math.floor(x), f = x - i; return L(R(i + so, k), R(i + 1 + so, k), f) - .5; };
  G.noi = (A, B, o, x) => {
    const nh = Math.floor(x * 7), d = A.distanceTo(B), lech = (u, k) => (gay(u, 4, k) * .3 + gay(u, 9, k + 1) * .14 + gay(u, 26, k + 2) * .05) * d * Math.sin(Math.PI * Math.min(.94, u * .9 + .06)) ** .6;
    const f = u => [V(L(A.x, B.x, u) + lech(u, nh), L(A.y, B.y, u), L(A.z, B.z, u) + lech(u, nh + 50)), .5 + .5 * (1 - u)];
    const re = u => { const p = f(.35 + u * .3)[0]; p.z += u * u * d * .22 * (nh % 2 ? 1 : -1); p.y -= u * d * .08; return [p, 1 - u * .8]; };
    const a = o * (.75 + .25 * R(nh, 5)), ngang = V(0, 0, 1);
    quang.dat(f, ngang, a * .25, x);
    loi.dat(f, ngang, a, x);
    nhanh.dat(re, ngang, a * .8, x);
  };
  return G;
};

// Hạt theo chất của từng anh hùng, bốc quanh một vòng bán kính r
export const linhKhi = (q, n, r, cao) => {
  const lua = q.chat == 'lua', h = hat(it(n), lua ? VT.lua() : q.chat == 'da' ? VT.da() : VT.toa(), {cong: q.chat == 'da' ? .1 : .75});
  h.ve = (t, k) => h.dat((i, o) => {
    const u = (t * RR(i, 1, .7, 1.5) + R(i, 2)) % 1, a = R(i, 3) * TAU + t * (lua ? .4 : 1.8) + u * 2.2, d = r * RR(i, 4, .55, 1.05) * (1 - u * .35);
    o.x = Math.cos(a) * d;
    o.y = u * cao * RR(i, 5, .5, 1);
    o.z = Math.sin(a) * d;
    o.s = (lua ? .5 : q.chat == 'da' ? .16 : .15) * RR(i, 6, .5, 1.3) * (1 - u * .5);
    o.r = i + t * 3;
    o.a = k * Math.sin(u * Math.PI);
    o.c = i % 3 ? q.a : q.b;
  });
  return h;
};

// Quầng loé tâm điểm: vầng mềm lớn và tia ngang như ống kính bắt sáng
const loe = (q, co) => {
  const h = hat(3, VT.toa(), {cong: .85});
  h.ve = (a, y = 1) => h.dat((i, o) => { o.y = y; o.s = co * [1, .42, .12][i]; o.k = [1, 1, 14][i]; o.a = a * [.3, .45, .3][i]; o.c = i ? q.b : q.a; });
  return h;
};

// ==== bốn lúc của một chiêu

// Lúc ra chiêu, quanh người ra chiêu: linh khí hút vào, trận pháp hiện dưới chân, linh tượng dựng lên phía trước trên cao
export const raChieu = (q, loai) => {
  const giu = loai == 'giu', nhanh = loai == 'nhanh', ten = giu && q.giu || q.anh;
  const d = tran(q, nhanh ? 2 : 2.6), l = linh(ten, 6.6, {q, cong: .25}), c = cot(q, 1.15, 5.5), s = song(q, 4.5), f = loe(q, 3.4), h = hat(it(46), VT.toa(), {cong: .6}), G = nhom(d, l, c, s, f, h);
  const HET = 1.35;
  G.userData.ve = x => {
    const tat = 1 - S(x, HET - .4, HET);
    d.ve(S(x, 0, .1) * tat, x * 1.3, K(x / .3));
    // đứng xa phía trước và trên cao để không che đường chạy
    l.position.set(10, 5.1 + .4 * S(x, 0, .5), 0);
    l.scale.setScalar(.8 + .25 * nay(x, .05, .45) + .25 * S(x, HET - .5, HET));
    l.ve((nhanh ? .8 : 1) * (1 - S(x, HET - .45, HET)), x, S(x, .02, .4), 0);
    c.ve(bat(x, .05, .3, .55, 1.05) * .28, x, 1 - .3 * S(x, .5, 1), S(x, .05, .4));
    s.ve(x - (nhanh ? .05 : .42));
    f.ve(bat(x, .3, .48, .52, .8) * (nhanh ? .5 : .75), 1.3);
    h.dat((i, o) => { // hút vào lòng bàn tay
      const u = K(x / .5 * RR(i, 1, .8, 1.4) - R(i, 2) * .35), a = R(i, 3) * TAU + u * 4, r = RR(i, 4, 1.4, 3) * (1 - u) ** 1.3;
      o.x = Math.cos(a) * r;
      o.y = L(RR(i, 5, .1, 3), 1.35, u);
      o.z = Math.sin(a) * r;
      o.s = RR(i, 6, .1, .24);
      o.a = u > 0 && u < 1 ? Math.min(1, u * 5) : 0;
      o.c = i % 2 ? q.a : q.b;
    });
  };
  return G;
};

// Lúc trúng, tại mục tiêu hoặc giữa vùng: trận pháp bằng đúng cỡ vùng trúng, cột sáng, nổ, sét
export const lucTrung = (q, c, k) => {
  const nhe = c.kieu != 'duoi', r = {duoi: k.nhom * .62, vong: k.tam * .5, mua: 3.4, bay: k.dai}[c.kieu];
  const d = tran(q, r), s = song(q, r * 1.5), o1 = cot(q, nhe ? 2.4 : 1.5, 8), n = linh('no', 5, {q, cong: .8, tron: 1}), h = linhKhi(q, 44, r * .8, 3), f = loe(q, 5);
  const phi = c.kieu == 'duoi' ? [dai(22, q.a, .5, .75), dai(22, q.b, .16, .9)] : [], dau = loe(q, 2.4), cat_ = q.chat == 'kiem' && c.loai == 'cham' ? [0, 1, 2].map(() => linh('chem', 3.4, {q, cong: .7, tron: 1})) : [];
  const T0 = q.set ? [0, 1].map(i => set(q, .045 + i * .008)) : [], ch = q.chat == 'kiem' ? muaKiem(q, 10, r * .75) : null, G = nhom(d, s, o1, n, h, f, ...T0, ...(ch ? [ch] : []), ...phi, dau, ...cat_);
  if (c.kieu == 'bay' || c.kieu == 'mua') d.scale.set(c.kieu == 'mua' ? k.dai / 2 / r * 1.02 : 1, 1, c.kieu == 'bay' ? k.bk / r : 1);
  G.userData.ve = (x, e, v) => {
    const no0 = e.no ?? e.k.bao, het = e.het ?? e.no + .35, y = x - no0, tat = 1 - S(x, het - .3, het + .25), song_ = c.kieu == 'vong';
    d.ve(S(x, 0, .12) * tat * (y < 0 ? .8 : 1 - .5 * S(y, .3, .9)), x, K(x / (no0 * .8)));
    if (song_) {
      d.scale.setScalar(L(.35, 2, K(y * e.k.lan / e.k.tam)));
      d.material.uniforms.o.value *= .6;
    }
    s.ve(y);
    // sóng quanh mình thì cột sáng chỉ nhấp lên, không chắn tầm nhìn
    o1.ve((song_ ? .2 : .5) * bat(y, -.05, .12, .3, .8), x, 1 + .5 * S(y, 0, .6), S(y, -.05, .12));
    n.position.y = 1.2;
    n.scale.setScalar(.5 + 1.1 * S(y, -.02, .28));
    n.ve(song_ ? 0 : bat(y, -.03, .08, .14, .45) * .65, x, 1, x * .6);
    f.ve(bat(y, -.05, .02, .06, .35) * (song_ ? .5 : .9));
    h.ve(x, tat * S(y, -.1, .1) * .9);
    T0.forEach((t, i) => {
      const a = i * 2.1 + Math.floor(x * 6) * 1.3, z = song_ ? 0 : 1;
      // sóng quanh mình thì sét đánh ở phía trước, không đánh sát máy quay
      const tx = z ? Math.cos(a) * r * .4 : 5 + i * 3.5, tz = Math.sin(a) * (z ? Math.min(r, 3) * .5 : 2.4);
      t.noi(V(tx + 1, 9, tz * 1.6), V(tx, .1, tz), bat(y, -.06, 0, z ? .25 : .35, z ? .45 : .6), x + i);
    });
    ch?.ve(y + .32, tat);
    if (phi.length) {
      const u = K((x - k.bao * .85) / (no0 - k.bao * .85)), A = v.A, P = w => V(L(A.x, 0, w), L(A.y, 1, w) + .5 * Math.sin(w * Math.PI), L(A.z, 0, w) + .35 * Math.sin(w * 9 + x * 8) * Math.sin(w * Math.PI)), hien = u > 0 ? 1 - S(y, 0, .25) : 0;
      phi.forEach((d, i) => d.dat(w => [P(K(u - (1 - w) * .75)), .15 + .85 * w], i ? undefined : V(0, .7, .7), hien, x));
      dau.position.copy(P(u));
      dau.ve(u > 0 && u < 1 ? .95 : 0, 0);
      cat_.forEach((g, i) => {
        const w = K(u * 1.25 - i * .12);
        g.position.copy(P(w)).setY(1.1 + i * .25);
        g.ve(w > 0 && w < 1 ? .95 : 0, x, 1, [-.5, .5, 1.5][i]);
      });
    } else
      dau.ve(0);
  };
  return G;
};

// Kiếm trận: gươm ánh sáng rơi thẳng xuống, cắm quanh vùng trúng
const muaKiem = (q, n, r) => {
  const G = nhom(...[...Array(n)].map((_, i) => linh('kiem', 1.9, {q, cong: .6, tron: 1})));
  G.ve = (x, k) => G.children.forEach((e, i) => {
    const a = i * 2.4, d = r * Math.sqrt((i + .5) / n), u = K((x - R(i, 1) * .22) / .2);
    e.position.set(Math.cos(a) * d, L(9, .85, u * u), Math.sin(a) * d * .8);
    e.scale.set(.75, 1, 1);
    e.ve(u > 0 ? k * (u < 1 ? .9 : .8) : 0, x + i);
  });
  return G;
};

// Trên người đang dính. Giữ chân: lồng cột sáng và trận pháp khép; làm chậm: xoáy linh khí kéo ghì dưới chân
export const dangDinh = (q, loai) => {
  const giu = loai == 'giu', D = (giu ? [2.1, 1.2] : [1.9]).map(r => tran(q, r)), v = nam('khoi', giu ? 4.6 : 4.2, q), c = cot(q, giu ? 1.3 : 1.15, giu ? 5 : 3), h = linhKhi(q, giu ? 30 : 26, giu ? 1.35 : 1.15, giu ? 2.8 : 2.2), f = loe(q, 3.5), s = song(q, 3.2);
  const T0 = q.set && giu ? [0, 1].map(i => set(q, .035)) : [], G = nhom(...D, v, c, h, f, s, ...T0), Y = [.05, 2.3];
  G.userData.ve = (x, k) => {
    D.forEach((d, i) => {
      // ấn chú rơi từ trên cao xuống rồi giữ nguyên tầng
      d.position.y = i ? L(5, Y[i], S(x, 0, .22)) + .05 * Math.sin(x * 4 + i) : Y[0];
      d.rotation.set(i ? .1 * Math.sin(x * 2 + i) : 0, 0, i ? .1 * Math.cos(x * 2 + i) : 0);
      d.ve(k * (i ? .85 : 1), (i % 2 ? -1.6 : 1) * x, K(x / .2));
    });
    v.ve(k * .6 * S(x, 0, .2), -x * (giu ? 3 : 2));
    c.ve(k * .38 * (.85 + .15 * Math.sin(x * 9)), x, 1, S(x, 0, .18));
    h.ve(x, k);
    f.ve((1 - S(x, 0, .3)) * .7);
    s.ve(x);
    T0.forEach((t, i) => { const a = x * 5 + i * Math.PI; t.noi(V(Math.cos(a) * 1.2, 2.7, Math.sin(a) * 1.2), V(Math.cos(a + 1.6) * 1.2, .1, Math.sin(a + 1.6) * 1.2), k * .8, x + i); });
  };
  return G;
};

// Đang tăng tốc: vệt linh khí dài sau lưng, trận pháp trôi theo chân, vành gió trước mặt
export const dangChay = q => {
  const D = [0, 1, 2, 3].map(i => dai(20, i % 2 ? q.b : q.a, [.2, .1][i % 2], .7)), d = tran(q, 1.25), h = hat(it(44), VT.toa(), {cong: .6}), s = song(q, 3.6), G = nhom(d, ...D, h, s);
  G.userData.ve = (x, k) => {
    d.ve(k * .75, x * 2.2, K(x / .2));
    s.ve(x);
    D.forEach((e, i) => e.dat(u => {
      const w = 1 - u, g = i / 4 * TAU + x * 5 + w * 3, r = .55 + w * .25;
      return [V(.3 - w * 5.2, .95 + Math.sin(g) * r * .85, Math.cos(g) * r), (.3 + .9 * u) * Math.min(1, w * 2.5)]; // đầu dải vuốt nhọn, kẻo thành mảng vuông
    }, undefined, k * .8, x));
    h.dat((i, o) => {
      const u = (x * RR(i, 1, 1.4, 2.6) + R(i, 2)) % 1, a = R(i, 3) * TAU, r = RR(i, 4, .4, 1.15);
      o.x = 1.2 - u * 6;
      o.y = 1 + Math.sin(a) * r * .9;
      o.z = Math.cos(a) * r;
      o.s = RR(i, 5, .05, .15);
      o.a = k * Math.sin(u * Math.PI);
      o.c = i % 2 ? q.a : q.b;
    });
  };
  return G;
};
