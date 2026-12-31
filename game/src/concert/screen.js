// Màn LED của đêm hội: mặt trống đồng tròn ở giữa, hai lớp cánh sen quanh nó, hai cuốn thư hai bên, màn sao phía sau, dải hoa văn ở mép sàn.
// Mọi mảnh cùng đọc một hình theo toạ độ sân khấu nên hình chạy liền từ mặt trống ra tận đầu cánh sen.
import * as T from 'three';
import {CHU, Gom, SERIF, tranh} from './kit.js';

export const SEN = {x: 0, y: 6.1, z: -18.2, r: 3.3}; // tâm và bán kính mặt trống LED

// Mặt trống đồng: ngôi sao mười bốn cánh, vòng răng cưa, chim Lạc
export const veTrong = (x, w) => {
  const c = w / 2, R = w / 2;
  x.translate(c, c);
  x.strokeStyle = x.fillStyle = '#fff';
  x.beginPath();
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = R * (i % 2 ? .085 : .25); x.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
  x.fill();
  x.lineWidth = R * .008;
  for (const r of [.28, .30, .40, .42, .62, .64, .74, .76, .88, .985]) { x.beginPath(); x.arc(0, 0, R * r, 0, 7); x.stroke(); }
  for (let i = 0; i < 44; i++) { x.save(); x.rotate(i / 44 * Math.PI * 2); x.beginPath(); x.moveTo(-R * .022, -R * .31); x.lineTo(R * .022, -R * .31); x.lineTo(0, -R * .39); x.fill(); x.restore(); }
  for (let i = 0; i < 48; i++) { x.save(); x.rotate(i / 48 * Math.PI * 2); x.beginPath(); x.arc(0, -R * .69, R * .024, 0, 7); x.stroke(); x.beginPath(); x.arc(0, -R * .69, R * .007, 0, 7); x.fill(); x.restore(); }
  for (let i = 0; i < 12; i++) { // chim Lạc bay ngược chiều kim đồng hồ
    x.save();
    x.rotate(i / 12 * Math.PI * 2);
    x.translate(0, -R * .52);
    x.scale(R / 100, R / 100);
    x.beginPath();
    x.moveTo(-13, 0); x.quadraticCurveTo(-6, -2.4, -2, -1.4); x.lineTo(3, -8); x.quadraticCurveTo(4, -3, 5, -1); x.lineTo(12, -4); x.lineTo(10.5, 0); x.lineTo(12.5, 3); x.lineTo(4, 2); x.quadraticCurveTo(0, 6, -1, 8); x.quadraticCurveTo(-3, 4, -4, 1.4); x.fill();
    x.restore();
  }
  for (let i = 0; i < 80; i++) { x.save(); x.rotate(i / 80 * Math.PI * 2); x.beginPath(); x.moveTo(-R * .025, -R * .78); x.lineTo(R * .025, -R * .78); x.lineTo(0, -R * .86); x.fill(); x.restore(); }
};

const NHIEU = 'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}';

const VS = 'varying vec2 v;varying vec3 w;void main(){v=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const NEN_LED = `uniform float p,t,k,k2,tr,sang,so,moChu,coLive;uniform vec3 a,b,c;uniform vec2 nen;uniform sampler2D D,C,live;varying vec2 v;varying vec3 w;${NHIEU}
vec3 canh(float k,vec2 u){ // u: tâm giữa, cao ±1
float r=length(u),g=atan(u.y,u.x);vec3 m=vec3(0.);
if(k<.5){m=mix(a*.35,b*.5,.5+.5*u.y)*.6;float s=t*.1;mat2 R=mat2(cos(s),-sin(s),sin(s),cos(s));vec2 q=R*u*.52+.5;m+=b*texture2D(D,q).a*step(r,.96)*.5;}
else if(k<1.5){float s=t*.25;mat2 R=mat2(cos(s),-sin(s),sin(s),cos(s));float z=1.+.10*nen.x;vec2 q=R*u/z*.5+.5;float d=texture2D(D,q).a*step(r,z*.98);m=a*.12+mix(b,a,r)*d*(.8+1.6*nen.x);m+=a*pow(.5+.5*cos(r*9.-p*6.2832),10.)*.5;m+=b*pow(max(0.,sin(g*12.+t)),14.)*smoothstep(.9,1.6,r)*.8;}
else if(k<2.5){m=mix(a*.55,mix(a,c,.6)*.32,.5+.5*u.y);for(int i=0;i<3;i++){float f=float(i),s=2.6+f*1.7;vec2 q=u*s+vec2(t*(.18+.1*f),t*(.5+.2*f));vec2 id=floor(q),l=fract(q)-.5;float h=hs(id+f*9.);l+=vec2(sin(t+h*20.)*.2,h*.3-.15);float an=h*6.+t*(1.+h);l=mat2(cos(an),-sin(an),sin(an),cos(an))*l;float cu=atan(l.y,l.x),n=.16+.09*abs(cos(cu*2.5));m=mix(m,mix(vec3(1.,.72,.82),vec3(1.,.86,.35),step(.6,h))*(.9+.4*nen.y),smoothstep(n,n-.04,length(l))*step(.35,h)*(.9-.22*f));}}
else if(k<3.5){m=mix(vec3(.10,.09,.28),vec3(.015,.025,.10),clamp(.5+.5*u.y,0.,1.));m+=vec3(1.,.55,.35)*.25*exp(-3.*(u.y+1.));vec2 q=u*22.;float h=hs(floor(q));m+=vec3(.9,.95,1.)*step(.965,h)*smoothstep(.35,.0,length(fract(q)-.5))*(.5+.5*sin(t*2.+h*90.));vec2 mo=u-vec2(1.05,.42);m+=vec3(1.,.93,.75)*(smoothstep(.27,.25,length(mo))+.25*exp(-4.*length(mo)));for(int i=0;i<9;i++){float f=float(i),y=mod(f*.37+t*(.05+.02*hs(vec2(f,1.))),2.6)-1.3,x=(hs(vec2(f,3.))-.5)*3.8+.08*sin(t*.6+f);vec2 l=(u-vec2(x,y))/(.07+.05*hs(vec2(f,7.)));float n=smoothstep(1.,.8,max(abs(l.x)*(1.15-.2*l.y),abs(l.y)*.8));m=mix(m,vec3(1.,.62,.22)*(1.1-.4*l.y),n);m+=vec3(1.,.45,.15)*.18*exp(-1.1*length(l));}}
else if(k<4.5){vec2 q=u*vec2(8.,1.);float cot=floor(q.x*1.6),h=hs(vec2(cot,floor(p*2.)))*(.35+nen.x*1.1)+.12;float d=step(abs(u.y),h)*step(.18,fract(q.x*1.6));m=mix(a,b,abs(u.y)*1.4)*d*1.2;float o=step(.5,fract((u.x+u.y)*2.-p*.5));m+=c*o*.10;m+=mix(b,a,.5+.5*sin(p*1.57))*pow(.5+.5*cos(r*7.-p*6.2832),16.)*.9;}
else{float s=pow(.5+.5*sin(g*16.+t*.7),3.)*smoothstep(.1,1.2,r);m=mix(b*vec3(.42,.12,.16),a*vec3(1.1,.72,.4),s*(.35+.65*smoothstep(1.3,.1,r)));m+=vec3(1.,.72,.35)*pow(max(0.,1.-r*.9),4.)*.9;for(int i=0;i<5;i++){float f=float(i),q=fract(p*.25+f*.2),h=floor(p*.25+f*.2);vec2 o=vec2(hs(vec2(f,h))-.5,hs(vec2(h,f))*.7-.2)*vec2(3.4,1.4);vec2 l=u-o;float d=length(l),an=atan(l.y,l.x),R=.7*pow(q,.5);float n=pow(.5+.5*cos(an*18.),6.)*smoothstep(.12,.0,abs(d-R*.85))*(1.-q);m+=mix(c,vec3(1.,.9,.6),hs(vec2(f,9.)))*n*2.4;}}
return m;}`;
// bóng LED: nhìn gần thấy từng hạt, nhìn xa thành mặt phẳng
const HAT = 'vec2 h=fract(w.xy*22.)-.5;float ro=1./max(fwidth(w.x)*22.,.001);m*=mix(1.,1.3-1.6*dot(h,h),clamp(ro*.12-.1,0.,1.));';

// một cánh sen: gốc ở (0, r0), ngọn ở (0, r1), chỗ rộng nhất bằng w
const canhSen = (r0, r1, w) => {
  const s = new T.Shape(), l = r1 - r0;
  s.moveTo(-w * .34, r0);
  s.bezierCurveTo(-w * .62, r0 + l * .35, -w * .52, r0 + l * .68, 0, r1);
  s.bezierCurveTo(w * .52, r0 + l * .68, w * .62, r0 + l * .35, w * .34, r0);
  s.closePath();
  return s;
};

export function dungMan(cha, g) {
  const trong = tranh(1024, 1024, veTrong), chu = tranh(1024, 512, () => {});
  const U = { // dùng chung cho màn LED và mặt sàn
    p: {value: 0}, t: {value: 0}, k: {value: 0}, k2: {value: 0}, tr: {value: 1}, a: {value: new T.Color()}, b: {value: new T.Color()}, c: {value: new T.Color()},
    nen: {value: new T.Vector2()}, sang: {value: 1}, D: {value: trong}, so: {value: 0}, C: {value: chu}, live: {value: chu}, coLive: {value: 0}, moChu: {value: 1}
  };
  const {y: Y, z: Z, r: R} = SEN, khung = new Gom();
  // ---- mặt trống
  const dia = new T.CircleGeometry(R, 96).translate(0, Y, Z);
  cha.add(new T.Mesh(dia, new T.ShaderMaterial({uniforms: U, vertexShader: VS, fragmentShader: `${NEN_LED}
void main(){vec2 u=(w.xy-vec2(0.,${Y.toFixed(2)}))/${R.toFixed(2)};vec3 m=tr<.999?mix(canh(k2,u),canh(k,u),tr):canh(k,u);vec2 q=vec2(u.x*.5+.5,u.y+.5);vec4 ch=q.y>0.&&q.y<1.?texture2D(C,q):vec4(0.);m=mix(m,ch.rgb*1.7,ch.a*moChu);float r=length(u);m*=smoothstep(1.,.97,r);${HAT}gl_FragColor=vec4(m*sang*1.15,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})));
  // ---- hai lớp cánh sen
  const canh = [], DAY = 8;
  for (const [n, r0, r1, w, lech, dz] of [[20, R + .28, R + 1.55, 1.16, 0, -.12], [20, R + .75, R + 2.75, 1.42, .5, -.34], [20, R + 1.7, R + 3.75, 1.5, 0, -.56]]) for (let i = 0; i < n; i++) {
    const a = (i + lech) / n * Math.PI * 2;
    if (Math.cos(a) < (r1 > R + 3 ? -.12 : -.62)) continue; // cánh chúc xuống khuất sau bục trống
    const s = canhSen(r0, r1, w), e = new T.ShapeGeometry(s, DAY), ra = new Float32Array(e.attributes.position.count * 2);
    for (let j = 0; j < ra.length / 2; j++) { ra[j * 2] = e.attributes.position.getX(j) / w; ra[j * 2 + 1] = (e.attributes.position.getY(j) - r0) / (r1 - r0); }
    e.setAttribute('uv', new T.BufferAttribute(ra, 2));
    e.setAttribute('lop', new T.BufferAttribute(new Float32Array(ra.length / 2).fill(-dz + i * .013), 1));
    const M = new T.Matrix4().makeRotationZ(-a).setPosition(0, Y, Z + dz);
    canh.push(e.applyMatrix4(M).toNonIndexed());
    const P = s.getPoints(DAY).map(q => new T.Vector3(q.x, q.y, .03).applyMatrix4(M));
    khung.them(new T.TubeGeometry(new T.CatmullRomCurve3(P.slice(0, DAY + 1)), 14, .04, 5), '#ffcf66', 0, 0, 0, {loai: 'vang'});
    khung.them(new T.TubeGeometry(new T.CatmullRomCurve3(P.slice(DAY)), 14, .04, 5), '#ffcf66', 0, 0, 0, {loai: 'vang'});
  }
  const cg = gop(canh);
  cha.add(new T.Mesh(cg, new T.ShaderMaterial({uniforms: U, side: T.DoubleSide, vertexShader: 'attribute float lop;varying float vl;' + VS.replace('w=position;', 'w=position;vl=lop;'), fragmentShader: `varying float vl;${NEN_LED}
void main(){vec2 u=(w.xy-vec2(0.,${Y.toFixed(2)}))/${R.toFixed(2)};float r=length(u);vec3 m=canh(k,u*.62)*.55;
float x=abs(v.x)*2.,y=v.y;vec3 sen=mix(a,mix(b,vec3(1.,.8,.85),.35),smoothstep(.0,1.,y));float gan=.5+.5*cos(v.x*34.)*(1.-y);float song=pow(.5+.5*cos((r*1.6-p*.5+vl*.4)*6.2832),6.);
m=m*.7+sen*(.10+.42*pow(y,1.8)+.10*gan+.85*song*(.4+.6*y)+nen.x*.35)*(1.-.35*vl*.9);m+=mix(b,vec3(1.,.9,.6),.5)*smoothstep(.80,1.,x/(1.1-.7*y*y+.1))*.35;${HAT}gl_FragColor=vec4(m*sang,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})));
  // vành đồng quanh mặt trống: hoa văn nổi, bóng đèn chạy vòng
  khung.them(new T.TorusGeometry(R + .16, .17, 14, 120), '#e9b04a', 0, Y, Z + .06, {loai: 'vang'});
  khung.them(new T.TorusGeometry(R + .36, .06, 8, 120), '#ffdf95', 0, Y, Z + .06, {loai: 'vang'});
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; khung.cau(.055, i % 2 ? '#fff1c4' : '#ffb347', Math.sin(a) * (R + .16), Y + Math.cos(a) * (R + .16), Z + .25, {n: 8, loai: 'phat', sang: 2.2}); }
  khung.xong(cha);

  // ---- màn sao phía sau: rèm bóng đèn nhỏ, sáng lan từ tâm sen ra
  const n = [], sx = .36;
  for (let x = -7.7; x <= 7.7; x += sx) for (let y = 1.5; y < 11.6; y += sx) n.push(x + (Math.round(y / sx) % 2) * sx / 2, y, Z - .75);
  const pg = new T.BufferGeometry();
  pg.setAttribute('position', new T.Float32BufferAttribute(n, 3));
  const sao = new T.Points(pg, new T.ShaderMaterial({uniforms: {...U, cao: {value: 800}}, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform float p,t,cao;uniform vec3 a,b,c;uniform vec2 nen;varying vec3 m;void main(){vec2 q=position.xy-vec2(0.,${Y.toFixed(1)});float r=length(q),h=fract(sin(dot(floor(position.xy*9.),vec2(12.9,78.2)))*43758.5);float s=pow(.5+.5*cos(r*1.1-p*3.1416),8.);m=mix(b,vec3(1.,.9,.7),h)*(.25+.75*pow(.5+.5*sin(t*(1.+h*3.)+h*40.),4.)+1.6*s+nen.x);vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;gl_PointSize=max(1.2,cao*projectionMatrix[1][1]*.085/-e.z);}`,
    fragmentShader: 'varying vec3 m;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(m*pow(1.-d,1.5)*1.6,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  sao.onBeforeRender = (R_, s_, k) => { sao.material.uniforms.cao.value = (R_.getRenderTarget()?.height ?? R_.domElement.height) / 2; };
  cha.add(sao);
  g.hop(16.2, 10.4, .1, '#07060b', 0, 1.2, Z - .95);

  // ---- hai cuốn thư LED hai bên, câu đối chữ vàng
  ['Xuân sang khắp ngõ', 'Tết đến muôn nhà'].forEach((cau, i) => {
    const s = i ? 1 : -1, n = new T.Group(), k = new Gom(), t = tranh(512, 1280, (x, w, h) => { x.fillStyle = '#ffe9a6'; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = cau.split(' '); L.forEach((q, j) => { x.font = SERIF(q.length > 4 ? 150 : 176); x.shadowColor = '#ff7a00'; x.shadowBlur = 40; x.fillText(q, w / 2, h * (.15 + j * .235), w * .86); }); });
    const e = new T.Mesh(new T.PlaneGeometry(2.3, 5.9), new T.ShaderMaterial({uniforms: {...U, C: {value: t}}, vertexShader: VS, fragmentShader: `${NEN_LED}
void main(){vec2 u=(v*2.-1.)*vec2(.42,1.);vec3 m=coLive>.5?texture2D(live,vec2(.5+(v.x-.5)*.3,v.y)).rgb:mix(a*.22,b*.16,v.y)+canh(k,u*1.3)*.28;vec4 ch=texture2D(C,v);if(coLive<.5){float q=.75+.45*pow(.5+.5*cos((v.y*2.+p*.25)*6.2832),4.);m=mix(m,ch.rgb*1.6*q,ch.a);}${HAT}gl_FragColor=vec4(m*sang,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));
    k.hop(2.5, 6.1, .2, '#0c0b10', 0, -3.05, -.13);
    for (const q of [-1, 1]) {
      k.hop(.1, 6.2, .16, '#e9b04a', q * 1.22, -3.1, 0, {loai: 'vang'});
      k.them(new T.CylinderGeometry(.2, .2, 3, 20).rotateZ(Math.PI / 2), '#a4161a', 0, q * 3.18, .02, {});
      for (const u of [-1, 1]) { k.them(new T.CylinderGeometry(.27, .27, .16, 20).rotateZ(Math.PI / 2), '#ffcf66', u * 1.5, q * 3.18, .02, {loai: 'vang'}); k.cau(.13, '#ffdf95', u * 1.66, q * 3.18, .02, {loai: 'vang', n: 12}); }
    }
    n.add(e); k.xong(n);
    n.position.set(s * 7.25, 5.7, -15.4);
    n.rotation.y = -s * .3; n.scale.set(.82, .92, .9);
    cha.add(n);
  });

  // chữ trên màn LED: {lon, nho, tren}: dòng to, dòng nhỏ, dòng trên cùng; doi: dòng nhỏ cũng to gần bằng
  let chuCu = '';
  const vietChu = o => {
    const k = JSON.stringify(o);
    if (k == chuCu) return;
    chuCu = k;
    chu.veLai((x, w, h) => {
      if (!o) return;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.lineJoin = 'round';
      const dong = (s, y, co, mau, font = SERIF) => { x.font = font(co); while (x.measureText(s).width > w * .92) x.font = font(co *= .95); x.lineWidth = co * .16; x.strokeStyle = 'rgba(60,6,8,.85)'; x.strokeText(s, w / 2, y); x.fillStyle = mau; x.fillText(s, w / 2, y); };
      if (o.tren) dong(o.tren, h * .2, 44, '#fff', CHU);
      if (o.lon) dong(o.lon, h * (o.so ? .53 : o.doi ? .35 : .48), o.so ? 400 : 176, '#ffe27a');
      if (o.nho) dong(o.nho, h * (o.doi ? .66 : .8), o.doi ? 112 : 50, '#ffffff', CHU);
    });
  };
  return {U, vietChu, trong};
}

const gop = L => {
  const g = new T.BufferGeometry();
  for (const k of ['position', 'uv', 'lop']) { const s = L[0].attributes[k].itemSize, A = new Float32Array(L.reduce((n, e) => n + e.attributes[k].count * s, 0)); let i = 0; for (const e of L) { A.set(e.attributes[k].array, i); i += e.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(A, s)); }
  return g;
};
