// Pháo hoa trên trời, phun hoa lửa mép sàn, giấy vàng rơi. Mọi hạt do card đồ họa tự tính từ giờ nổ, bộ xử lý chỉ phát lệnh.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {Loa, SERIF} from './kit.js';

const ROI = {lieu: 1.5, so: .12, co: 1.5, quat: 1.7}, DEP = {lieu: 1.6, so: .04, mai: .2, tim: .2, co: 1.3, quat: 1, sao: .3, no: .45}, TRANG = new T.Color('#ffffff'); // độ rơi, độ dài đuôi của từng kiểu

const {sin, cos, PI, sqrt} = Math, TAU = PI * 2, DUOI = [16, 9, 6][SUC];
let hat = 99;
const rn = (a = 0, b = 1) => a + (hat = hat * 16807 % 2147483647) / 2147483647 * (b - a);

const cauDeu = n => Array.from({length: n}, (_, i) => { const u = 1 - 2 * (i + .5) / n, t = i * 2.39996, w = sqrt(1 - u * u), k = rn(.86, 1); return [w * cos(t) * k, u * k, w * sin(t) * k]; });
const chuHat = (s, buoc = 4) => { // chữ thành các hạt
  const c = document.createElement('canvas'); c.width = 300; c.height = 110; const x = c.getContext('2d'); x.font = SERIF(118); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(s, 150, 60, 290);
  const d = x.getImageData(0, 0, 300, 110).data, L = []; for (let j = 0; j < 110; j += buoc) for (let i = 0; i < 300; i += buoc) if (d[(j * 300 + i) * 4 + 3] > 130) L.push([(i - 150) / 120, (55 - j) / 120, 0]); return L;
};
const KIEU = {
  cuc: () => cauDeu(SUC ? 260 : 420), lieu: () => cauDeu(180), sen: () => { const L = []; for (const [n, r, c] of [[8, 1, .15], [8, .72, .5], [6, .42, .8]]) for (let i = 0; i < n; i++) for (let j = -5; j <= 5; j++) { const a = (i + (r < .9 ? .5 : 0)) / n * TAU + j / 5 * .34, k = r * (1 - .26 * (j / 5) ** 2); L.push([cos(a) * k, c * k * .8 - .1 + .1 * (1 - (j / 5) ** 2), sin(a) * k]); } return L; },
  mai: () => { const L = []; for (const k of [1, .55]) for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, r = k * (.62 + .38 * Math.abs(cos(a * 2.5))); L.push([sin(a) * r, cos(a) * r, 0]); } return L; },
  tim: () => { const L = []; for (const k of [1, .7]) for (let i = 0; i < 70; i++) { const a = i / 70 * TAU; L.push([k * sin(a) ** 3, k * (.81 * cos(a) - .31 * cos(2 * a) - .125 * cos(3 * a) - .06 * cos(4 * a)), 0]); } return L; },
  vong: () => [...Array.from({length: 90}, (_, i) => { const a = i / 90 * TAU; return [cos(a), .28 * sin(a), sin(a) * .9]; }), ...cauDeu(90).map(q => q.map(k => k * .5))],
  so: () => chuHat('2027'),
  // hai lớp hai màu: ruột một màu, vỏ một màu
  doi: () => [...cauDeu(230), ...cauDeu(110).map(q => q.map(k => k * .5))],
  // cọ: chín cành to, đuôi dài
  co: () => { const L = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, u = .25 + .5 * (i % 3) / 2; for (let j = 0; j < 16; j++) { const k = .55 + .45 * j / 15; L.push([cos(a) * k * .9 + rn(-.03, .03), u * k + rn(-.03, .03), sin(a) * k * .9 + rn(-.03, .03)]); } } return L; },
  // nở lần hai: mỗi hạt tách thành năm
  no: () => cauDeu(52).flatMap(q => Array.from({length: 5}, () => [...q])),
  // sao nháy bạc
  sao: () => cauDeu(SUC ? 260 : 420),
  // quạt bắn chéo từ sau sân khấu lên
  quat: () => { const L = []; for (let i = 0; i < 11; i++) { const a = (i - 5) / 5 * .95; for (let j = 0; j < 14; j++) { const k = .5 + .5 * j / 13; L.push([sin(a) * k + rn(-.02, .02), cos(a) * k, rn(-.03, .03)]); } } return L; }
};
const hinh = {};
const luoi = k => hinh[k] ??= (() => {
  const L = KIEU[k](), g = new T.BufferGeometry(), A = [], B = [];
  L.forEach(q => { const h = rn(); for (let j = 0; j < DUOI; j++) { A.push(...q); B.push(j / DUOI, h); } });
  g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); g.setAttribute('duoi', new T.Float32BufferAttribute(B, 2));
  return g;
})();
const VS = `uniform float t,cao,R,roi,dai,dep,gon,doi,tach,nhay;uniform vec3 c1,c2;attribute vec2 duoi;varying vec3 m;
void main(){float a=t-duoi.x*dep*(.25+.5*min(t,1.)),s=max(a,0.);vec3 q=position*R*(1.-exp(-s*2.6))*1.03;q+=tach*R*.42*(1.-exp(-3.2*max(s-.75,0.)))*normalize(vec3(cos(duoi.y*628.),sin(duoi.y*411.),cos(duoi.y*977.)));q.y-=roi*s*s*mix(.6+.4*duoi.y,1.,gon);q+=vec3(sin(duoi.y*50.+s*3.),0.,cos(duoi.y*70.+s*2.))*s*.12*(1.-gon);
float l=min(clamp(1.-t/dai,0.,1.),mix(1.,.16,gon)),lap=mix(1.,.35+.65*step(.45,fract(duoi.y*17.+t*9.)),smoothstep(.45,.8,t/dai));float ru=doi*step(length(position),.62);m=mix(mix(c1,c2,ru),mix(c2,c1,ru),smoothstep(.0,.75,t/dai+duoi.y*.25)*(1.-.85*doi));m=mix(m,vec3(1.,.96,.85),exp(-t*7.)+.55*step(duoi.x,.01));m*=pow(1.-duoi.x,2.)*pow(l,.8)*lap*mix(1.,2.6*step(.62,fract(duoi.y*31.+t*(5.+6.*duoi.y))),nhay*smoothstep(.35,.7,t))*step(0.,a)*2.7*mix(.10,1.,smoothstep(.05,.55,t));m*=m/(m+vec3(.25))*1.15*(1.+1.6*gon);
vec4 e=modelViewMatrix*vec4(q,1.);m*=smoothstep(14.,38.,-e.z);gl_Position=projectionMatrix*e;gl_PointSize=clamp(cao*projectionMatrix[1][1]*(.62-.36*duoi.x)*(.55+R/26.)*1.25*(1.+.7*gon)/-e.z,1.8,${SUC ? '16.' : '26.'});}`;
const FS = 'varying vec3 m;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(m*(pow(1.-d,2.)*.9+smoothstep(.42,.1,d)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
export const caoDich = R => (R.getRenderTarget()?.height ?? R.domElement.height) / 2;

export function dungPhaoHoa(cha, so = [46, 26, 14][SUC]) {
  const kho = Array.from({length: so}, () => {
    const m = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {t: {value: 0}, cao: {value: 500}, R: {value: 12}, roi: {value: 1}, dai: {value: 3}, dep: {value: .5}, gon: {value: 0}, doi: {value: 0}, tach: {value: 0}, nhay: {value: 0}, c1: {value: new T.Color()}, c2: {value: new T.Color()}}, vertexShader: VS, fragmentShader: FS}), e = new T.Points(new T.BufferGeometry(), m);
    e.frustumCulled = false; e.visible = false; e.renderOrder = 4; e.onBeforeRender = R => { m.uniforms.cao.value = caoDich(R); };
    cha.add(e);
    return e;
  });
  // viên pháo đang bay lên (t âm) kéo đuôi lửa, và chớp sáng lúc vừa nổ
  const BAY = 1.15, HAT = SUC ? 10 : 22, len = new Loa(cha, so * (HAT + 2)), mau = new T.Color();
  const dong = L => {
    len.bat();
    for (const q of L) {
      if (q.t < 0 && q.t > -BAY && q.kieu != 'quat' && q.kieu != 'so') {
        for (let j = 0; j < HAT; j++) {
          const u = (q.t + BAY - j * .03) / BAY;
          if (u < 0) break;
          const e = 1 - (1 - u) ** 2, y0 = -2;
          len.cham(q.x + (1 - e) * (q.x > 0 ? -3 : 3) + sin(j * 7 + q.x) * .05 * j * .3, y0 + (q.y - y0) * e, q.z, .85 * (1 - j / HAT) + .16, j ? '#ff9a3a' : '#fff2cf', (1 - j / HAT) ** 1.5 * (j ? .8 : 1.6));
        }
      } else if (q.t >= 0 && q.t < .42 && q.kieu != 'quat') {
        const f = (1 - q.t / .42) ** 2;
        len.cham(q.x, q.y, q.z, q.r * 1.7, mau.set(q.c1).lerp(TRANG, .15), .2 * f);
        len.cham(q.x, q.y, q.z, q.r * .28, '#fff3d8', 1.1 * f);
      }
    }
    len.xong();
  };
  // L: [{kieu, x, y, z, r, c1, c2, t}], t: giây kể từ lúc nổ
  return {ve(L) {
    dong(L);
    L = L.filter(q => q.t > 0);
    kho.forEach((e, i) => {
      const q = L[i], u = e.material.uniforms;
      e.visible = !!q && q.t > 0 && q.t < (q.dai || 3);
      if (!e.visible) return;
      e.geometry = luoi(q.kieu);
      e.position.set(q.x, q.y, q.z); e.rotation.set(0, q.xoay || 0, 0);
      u.t.value = q.t; u.R.value = q.r; u.roi.value = ROI[q.kieu] ?? .55; u.doi.value = q.kieu == 'doi' ? 1 : 0; u.tach.value = q.kieu == 'no' ? 1 : 0; u.nhay.value = q.kieu == 'sao' ? 1 : 0; u.dai.value = q.dai || 3; u.gon.value = q.kieu == 'so' ? 1 : 0; u.dep.value = DEP[q.kieu] ?? .75;
      u.c1.value.set(q.c1); u.c2.value.set(q.c2);
    });
  }};
}

// Cột hoa lửa ở mép sàn: hạt vàng phun lên rồi rơi. `k`: 0 tắt, 1 phun hết cỡ
export function dungPhun(cha, cho, moi = SUC ? 90 : 220) {
  const A = [], B = [];
  for (const [x, y, z] of cho) for (let i = 0; i < moi; i++) { A.push(x, y, z); B.push(rn(), rn(), rn(), rn()); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); g.setAttribute('h', new T.Float32BufferAttribute(B, 4));
  const m = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {t: {value: 0}, k: {value: 0}, cao: {value: 500}},
    vertexShader: 'uniform float t,k,cao;attribute vec4 h;varying vec3 m;void main(){float s=fract(t*(.9+.4*h.x)+h.y),v=(5.2+2.2*h.z)*k,a=s*1.1;vec3 q=position;float g=h.w*6.2832;q.xz+=vec2(cos(g),sin(g))*a*(.18+.75*h.x*a);q.y+=v*a-4.9*a*a*.95;m=mix(vec3(1.,.93,.7),vec3(1.,.42,.08),s)*pow(1.-s,1.2)*1.25*step(.02,k)*step(position.y-.05,q.y);vec4 e=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*e;gl_PointSize=clamp(cao*projectionMatrix[1][1]*.05/-e.z,1.2,14.);}', fragmentShader: FS});
  const e = new T.Points(g, m); e.frustumCulled = false; e.renderOrder = 4; e.onBeforeRender = R => { m.uniforms.cao.value = caoDich(R); }; cha.add(e);
  return {ve(t, k) { m.uniforms.t.value = t; m.uniforms.k.value = k; e.visible = k > .02; }};
}

// Giấy màu, bao lì xì, cánh hoa rơi: tấm nhỏ xoay lật, rơi vòng lại từ trên
export function dungGiay(cha, so = SUC ? 400 : 1100) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), H = new Float32Array(so * 4), I = new Float32Array(so * 4);
  g.index = q.index; g.setAttribute('position', q.attributes.position);
  for (let i = 0; i < so; i++) { H.set([rn(-8.5, 8.5), rn(), rn(-17, 22), rn()], i * 4); I.set([rn(), rn(), rn(), rn()], i * 4); }
  g.setAttribute('cho', new T.InstancedBufferAttribute(H, 4)); g.setAttribute('h', new T.InstancedBufferAttribute(I, 4)); g.instanceCount = so;
  const m = new T.ShaderMaterial({side: T.DoubleSide, uniforms: {t: {value: 0}, k: {value: 0}, hoa: {value: 0}, a: {value: new T.Color()}, b: {value: new T.Color()}},
    vertexShader: 'uniform float t,k,hoa;uniform vec3 a,b;attribute vec4 cho,h;varying vec3 c;void main(){float y=fract(cho.y-t*(.055+.05*h.x)),g=t*(1.5+3.*h.y)+h.z*9.;vec2 s=mix(vec2(.10,.15),vec2(.13,.11),hoa)*(.7+.6*h.w);vec3 q=vec3(position.xy*s,0.);float A=g,B=g*.7+h.x*6.;q=vec3(q.x,q.y*cos(A),q.y*sin(A));q=vec3(q.x*cos(B)+q.z*sin(B),q.y,-q.x*sin(B)+q.z*cos(B));float l=.35+.9*abs(cos(A)*cos(B));c=mix(h.z<.45?vec3(1.,.72,.2):h.z<.8?vec3(.95,.1,.1):mix(a,b,h.w),mix(vec3(1.,.5,.68),vec3(1.,.82,.4),step(.7,h.z)),hoa)*l*1.25;vec3 w=vec3(cho.x+sin(t*.7+h.y*30.)*.7,y*13.,cho.z+cos(t*.5+h.x*30.)*.6);if(h.w>k)w.y=-50.;vec4 e=modelViewMatrix*vec4(w+q,1.);if((modelViewMatrix*vec4(w,1.)).z>-6.)e=vec4(0.,-900.,1.,1.);gl_Position=projectionMatrix*e;}',
    fragmentShader: 'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const e = new T.Mesh(g, m); e.frustumCulled = false; cha.add(e);
  return {ve(t, k, hoa, a, b) { const u = m.uniforms; u.t.value = t; u.k.value = k; u.hoa.value = hoa; u.a.value.set(a); u.b.value.set(b); e.visible = k > 0; }};
}

// Đèn trời thả bay lên khắp phố trong bài chậm và lúc giao thừa
export function dungDenTroi(cha, so = SUC ? 60 : 150) {
  const L = [[.30, -.42], [.36, -.1], [.38, .2], [.30, .42], [.0, .5]].map(q => new T.Vector2(...q)), b = new T.LatheGeometry(L, 12), g = new T.InstancedBufferGeometry(), H = new Float32Array(so * 4);
  g.index = b.index; g.setAttribute('position', b.attributes.position);
  for (let i = 0; i < so; i++) { const a = rn(0, TAU), r = 10 + 55 * sqrt(rn()); H.set([cos(a) * r, rn(), -14 + sin(a) * r * .9, rn()], i * 4); }
  g.setAttribute('cho', new T.InstancedBufferAttribute(H, 4)); g.instanceCount = so;
  const m = new T.ShaderMaterial({side: T.DoubleSide, transparent: true, uniforms: {t: {value: 0}, k: {value: 0}},
    vertexShader: 'uniform float t,k;attribute vec4 cho;varying float y,s;void main(){float u=fract(cho.y+t*(.010+.006*cho.w));y=position.y;s=k*smoothstep(0.,.06,u)*(1.-smoothstep(.85,1.,u))*(.8+.2*sin(t*5.+cho.w*40.));vec3 w=vec3(cho.x+sin(t*.2+cho.w*20.)*2.,5.+u*55.,cho.z);float gan=smoothstep(11.,24.,length((modelViewMatrix*vec4(w,1.)).xyz));s*=gan;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.5*step(.02,k)*step(.01,gan)+w,1.);}',
    fragmentShader: 'varying float y,s;void main(){float d=smoothstep(.5,-.45,y);gl_FragColor=vec4(mix(vec3(1.,.30,.06),vec3(1.,.80,.36),d*d)*(.45+1.7*d*d)*s,s);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const e = new T.Mesh(g, m); e.frustumCulled = false; cha.add(e);
  return {ve(t, k) { m.uniforms.t.value = t; m.uniforms.k.value = k; e.visible = k > .02; }};
}
