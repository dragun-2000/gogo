// Mô hình của chiêu: đá, vòng đồng, rồng nước, ngựa sắt, rùa vàng, đầu hổ lửa, đôi cánh.
// Lưới nặn một lần rồi dùng chung; mỗi hiệu ứng chỉ tạo thêm vật thể trỏ tới lưới đó.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {con, elip, nan} from './sculpt.js';
import {cv, vienDS} from './textures.js';
import {K, L, TAU, V} from './toolkit.js';

let sd = 1;
const rd = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; };
export const gieo = n => { sd = n; };
const lam = f => { let k; return () => k ??= f(); };

// Gộp mọi khối cùng vật liệu trong nhóm thành một, bớt lượt vẽ
export const gopKhoi = G => {
  G.updateMatrixWorld(true);
  const g0 = G.matrixWorld.clone().invert(), L = new Map();
  G.traverse(e => {
    if (!e.isMesh) return;
    let g = e.geometry.index ? e.geometry.toNonIndexed() : e.geometry.clone();
    for (const k in g.attributes) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(g0.clone().multiply(e.matrixWorld));
    if (!L.has(e.material)) L.set(e.material, []);
    L.get(e.material).push(g);
  });
  const N = new T.Group();
  for (const [m, ds] of L) {
    const chung = Object.keys(ds[0].attributes).filter(k => ds.every(g => g.attributes[k]));
    for (const g of ds) for (const k in g.attributes) if (!chung.includes(k)) g.deleteAttribute(k);
    N.add(new T.Mesh(mergeGeometries(ds), m));
  }
  return N;
};

// ---- vòng đồng, xích
export const dongM = lam(() => new T.MeshStandardMaterial({color: '#e2a24a', metalness: .85, roughness: .32, bumpMap: vienDS(), bumpScale: 3, emissive: '#c2381a', emissiveIntensity: .35}));
export const vongDong = (r = .3, h = .13) => { const g = new T.Group(), pts = [[r, -h / 2], [r + .045, -h / 2], [r + .062, -h * .3], [r + .062, h * .3], [r + .045, h / 2], [r, h / 2], [r, -h / 2]].map(p => new T.Vector2(...p)), l = new T.LatheGeometry(pts, 72); const u = l.attributes.uv; for (let i = 0; i < u.count; i++) { u.setX(i, u.getX(i) * 5); } g.add(new T.Mesh(l, dongM())); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, q = new T.Mesh(new T.BoxGeometry(.05, h * 1.3, .05), dongM()); q.position.set(Math.cos(a) * (r + .06), 0, Math.sin(a) * (r + .06)); q.rotation.y = -a; g.add(q); } g.traverse(e => { if (e.isMesh) e.castShadow = true; }); return g; };
export const xich = n => {
  const e = new T.InstancedMesh(new T.TorusGeometry(.05, .016, 6, 12).scale(1.5, 1, 1), dongM(), n), q = new T.Quaternion(), r = new T.Quaternion(), k = new T.Matrix4(), X = V(1, 0, 0), mot = V(1, 1, 1);
  e.frustumCulled = false;
  e.noi = (a, b, s) => { // kéo xích từ a tới b, s là phần đã hiện
    const d = b.clone().sub(a), dai = d.length();
    q.setFromUnitVectors(X, d.normalize());
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, p = a.clone().addScaledVector(d, u * dai);
      p.y -= .12 * Math.sin(u * Math.PI) * dai;
      e.setMatrixAt(i, k.compose(p, q.clone().multiply(r.setFromAxisAngle(X, i % 2 ? Math.PI / 2 : 0)), mot));
    }
    e.count = Math.round(n * K(s));
    e.instanceMatrix.needsUpdate = true;
  };
  return e;
};

// ---- đá
const daT = lam(() => cv(256, 256, (c, w) => { c.fillStyle = '#9a9588'; c.fillRect(0, 0, w, w); for (let i = 0; i < 1600; i++) { const v = rd(70, 190) | 0; c.fillStyle = `rgba(${v},${v - 4},${v - 16},.28)`; c.fillRect(rd(0, w), rd(0, w), rd(1, 9), rd(1, 26)); } c.strokeStyle = 'rgba(40,36,28,.5)'; for (let i = 0; i < 26; i++) { c.lineWidth = rd(1, 3); c.beginPath(); let x = rd(0, w), y = 0; c.moveTo(x, y); while (y < w) c.lineTo(x += rd(-16, 16), y += rd(14, 46)); c.stroke(); } }, true));
const daM = lam(() => new T.MeshStandardMaterial({map: daT(), color: '#a59e8f', roughness: .93, emissive: '#6d6a5c', emissiveIntensity: .08, flatShading: true, vertexColors: true}));
const nhuomDa = (g, reu = true) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const n = g.attributes.normal, C = []; for (let i = 0; i < n.count; i += 3) { const y = (n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3, k = reu && y > .42 ? 1 : 0, v = rd(.72, 1.1); for (let j = 0; j < 3; j++) k ? C.push(.4 * v, .78 * v, .16 * v) : C.push(v * 1.3, v * 1.26, v * 1.14); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
export const vachNui = (w, h, d) => { const g = new T.CylinderGeometry(.16, .5, 1, 11, 9), p = g.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + .5, z = p.getZ(i), k = [x, y, z].map(q => q.toFixed(3)).join(); let r = m.get(k); if (!r) m.set(k, r = [rd(-.07, .07), rd(-.05, .05), rd(-.07, .07), 1 + .28 * Math.sin(Math.atan2(z, x) * 3 + y * 3)]); p.setXYZ(i, (x * r[3] + r[0] + .1 * Math.sin(y * 5)) * w, Math.max(-.02, y + (y > .05 ? r[1] : 0)) * h * (1 + .22 * Math.max(0, 1 - Math.hypot(x, z) * 5) * (y > .9 ? 1 : 0)), (z * r[3] + r[2]) * d); } const e = new T.Mesh(nhuomDa(g), daM()); e.castShadow = e.receiveShadow = true; return e; };
export const tang = (r, h, reu) => { const n = 5 + (rd(0, 3) | 0), s = new T.Shape(); for (let i = 0; i < n; i++) { const a = i / n * TAU + rd(-.2, .2), q = r * rd(.8, 1.12); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const g = new T.ExtrudeGeometry(s, {depth: h, bevelThickness: r * .1, bevelSize: r * .1, bevelSegments: 1}).rotateX(-Math.PI / 2); const e = new T.Mesh(nhuomDa(g, reu), daM()); e.castShadow = e.receiveShadow = true; return e; };
const nutT = (w0, sang_) => cv(512, 512, c => { c.scale(.5, .5); const cu = sd;
  const g = c.createRadialGradient(512, 512, 30, 512, 512, 500); g.addColorStop(0, `rgba(26,20,12,${w0})`); g.addColorStop(.55, `rgba(40,32,20,${w0 * .55})`); g.addColorStop(1, 'rgba(60,48,32,0)'); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); c.lineCap = c.lineJoin = 'round'; gieo(77);
  const nh = (x, y, a, w, n, sau) => { const P = [[x, y]]; for (let i = 0; i < n; i++) { a += rd(-.34, .34); const b = rd(28, 58); x += Math.cos(a) * b; y += Math.sin(a) * b; P.push([x, y]); if (sau && rd() < .3) nh(x, y, a + (rd() < .5 ? -1 : 1) * rd(.6, 1.1), w * .6, 4, sau - 1); } for (const [k, m] of [[3.4, 'rgba(255,190,60,.2)'], [1.9, '#17110a'], [.42, sang_]]) { P.forEach((p, i) => { if (!i) return; c.beginPath(); c.moveTo(...P[i - 1]); c.lineTo(...p); c.lineWidth = Math.max(1, w * k * (1 - i / P.length * .75)); c.strokeStyle = m; c.stroke(); }); } };
  for (let i = 0; i < 12; i++) nh(512, 512, i / 12 * TAU + rd(-.15, .15), 8.5, 11, 2);
  sd = cu;
}, true);
export const nut1 = lam(() => nutT(.25, '#ffc94a')), nut2 = lam(() => nutT(.95, '#ffd257'));

// ---- rồng nước
const nuocM = (o = {}) => new T.ShaderMaterial({transparent: true, side: T.DoubleSide, uniforms: {vay: {value: o.vay ?? 1}, k: {value: o.lap ?? 1}, dam: {value: o.dam ?? .8}, t: {value: 0}, doi: {value: 0}, d0: {value: V()}, d1: {value: V()}, d2: {value: V()}},
  vertexShader: 'varying vec3 n,e,w;varying vec2 u;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*q;}',
  fragmentShader: `varying vec3 n,e,w;varying vec2 u;uniform float vay,k,dam,t,doi;uniform vec3 d0,d1,d2;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);float f=pow(1.-max(0.,dot(N,e)),2.2),d=.5+.5*dot(N,normalize(vec3(.3,.9,.45)));
vec2 g=u*vec2(k,1.);g.y*=1.;float r=floor(g.x),c=0.;vec2 q=fract(vec2(g.y*12.+mod(r,2.)*.5,g.x));float l=length((q-vec2(.5,.0))*vec2(1.1,1.));c=smoothstep(.62,.72,l)*smoothstep(.95,.74,l);
float s=ns(w.xz*7.+w.y*9.)+.5*ns(w.zy*17.+w.x*12.);float v=smoothstep(.08,.0,abs(s-.78));
vec3 a=mix(vec3(.0,.10,.15),vec3(.02,.46,.5),d);a=mix(a,vec3(.32,.92,.9),f*.85);a+=c*vay*vec3(.2,.62,.58)*(.35+.65*d);a+=v*vec3(.35,.55,.55)*(1.-vay*.6);a+=pow(max(0.,dot(reflect(-e,N),normalize(vec3(.35,.85,.4)))),36.)*vec3(1.1);
if(doi>.5){float l=dot(a,vec3(.25,.5,.25));a=mix(d0,d1,smoothstep(.02,.55,l));a=mix(a,d2,smoothstep(.5,1.3,l));}
gl_FragColor=vec4(a,clamp(dam+f*.3+c*.15+doi*.2,0.,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const ngaM = lam(() => new T.MeshStandardMaterial({color: '#f2f7f4', roughness: .3, metalness: .1, emissive: '#9fd8d4', emissiveIntensity: .3}));
const sung = (pts, r, m) => { const c = new T.CatmullRomCurve3(pts), n = 22, g = new T.TubeGeometry(c, n, 1, 8), p = g.attributes.position; for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), k = r * (1 - i / n * .93); for (let j = 0; j <= 8; j++) { const e = i * 9 + j; p.setXYZ(e, q.x + (p.getX(e) - q.x) * k, q.y + (p.getY(e) - q.y) * k, q.z + (p.getZ(e) - q.z) * k); } } g.computeVertexNormals(); return new T.Mesh(g, m); };
const dauRong = lam(() => { // đầu nhìn về +z, gốc ở gáy
  const G = new T.Group(), M = nuocM({vay: .35, lap: 9, dam: .93}), M0 = nuocM({vay: 0, dam: .7}), tr = new T.MeshStandardMaterial({color: '#0a3a44', roughness: .5});
  const khoi = (mc, m) => { const N = 26, P = [], U = [], I = []; mc.forEach(([z, w, y0, y1, mu], i) => { for (let j = 0; j <= N; j++) { const a = j / N * TAU, c = Math.cos(a), q = Math.sin(a), k = Math.sign(c) * Math.pow(Math.abs(c), mu), e = Math.sign(q) * Math.pow(Math.abs(q), mu); P.push(k * w, (y0 + y1) / 2 + e * (y1 - y0) / 2, z); U.push(i / mc.length, j / N); if (i < mc.length - 1 && j < N) { const b = i * (N + 1) + j; I.push(b, b + 1, b + N + 2, b, b + N + 2, b + N + 1); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return new T.Mesh(g, m); };
  // sọ và hàm trên
  G.add(khoi([[-.35, .3, -.3, .3, .9], [-.1, .4, -.2, .4, .85], [.15, .42, -.08, .43, .8], [.35, .36, -.02, .36, .75], [.55, .26, .0, .25, .75], [.8, .22, .0, .22, .75], [1.0, .235, -.01, .27, .75], [1.13, .2, .0, .26, .8], [1.22, .1, .06, .17, .9], [1.23, .001, .1, .12, 1]], M));
  const H = new T.Group(); H.position.set(0, -.08, .05); H.rotation.x = .24; G.add(H);
  H.add(khoi([[-.2, .3, -.2, .06, .9], [.1, .32, -.17, .04, .8], [.4, .24, -.13, .02, .75], [.75, .19, -.1, .02, .75], [.95, .17, -.09, .03, .8], [1.05, .09, -.05, .02, .9], [1.06, .001, -.02, 0, 1]], M));
  const luoi = khoi([[0, .14, .02, .08, .8], [.4, .13, .05, .1, .8], [.7, .1, .1, .14, .8], [.88, .02, .16, .18, 1]], new T.MeshStandardMaterial({color: '#d8604f', roughness: .4})); H.add(luoi);
  const rang = (x, y, z, h, p, d) => { const e = new T.Mesh(new T.ConeGeometry(h * .24, h, 8), ngaM()); e.position.set(x, y + d * h * .4, z); if (d < 0) e.rotation.x = Math.PI; p.add(e); };
  for (const q of [-1, 1]) { rang(q * .17, .02, 1.05, .24, G, -1); rang(q * .18, .02, .82, .11, G, -1); for (let i = 0; i < 4; i++) rang(q * (.21 + i * .025), .01, .7 - i * .12, .1, G, -1); rang(q * .13, .02, .95, .2, H, 1); for (let i = 0; i < 5; i++) rang(q * (.15 + i * .02), .02, .8 - i * .12, .09, H, 1);
    const mat = new T.Mesh(new T.SphereGeometry(.082, 20, 14), new T.MeshBasicMaterial({color: '#ffe27a', toneMapped: false})); mat.position.set(q * .31, .3, .33); G.add(mat); const dg = new T.Mesh(new T.SphereGeometry(.05, 12, 10), new T.MeshBasicMaterial({color: '#2a1600'})); dg.scale.set(.5, 1.25, .6); dg.position.set(q * .355, .305, .372); G.add(dg);
    const may = khoi([[-.1, .05, .0, .1, 1], [.1, .09, .02, .14, 1], [.3, .06, .0, .08, 1], [.36, .001, .02, .03, 1]], M0); may.position.set(q * .27, .37, .1); may.rotation.set(.28, q * -.25, 0); G.add(may);
    G.add(sung([V(q * .2, .38, -.05), V(q * .3, .68, -.35), V(q * .42, .84, -.75), V(q * .4, 1.06, -1.1)], .085, ngaM()), sung([V(q * .3, .68, -.36), V(q * .48, .86, -.36), V(q * .56, 1.06, -.5)], .05, ngaM()), sung([V(q * .42, .84, -.75), V(q * .6, .92, -.92), V(q * .68, 1.08, -1.1)], .04, ngaM()));
    G.add(sung([V(q * .2, .12, 1.06), V(q * .5, .1, 1.2), V(q * .82, .3, .85), V(q * 1.05, .16, .3), V(q * 1.2, .34, -.3)], .034, M0)); // râu
    const lo = new T.Mesh(new T.SphereGeometry(.05, 12, 8), tr); lo.position.set(q * .1, .24, 1.12); G.add(lo);
    for (let i = 0; i < 9; i++) { const a = -.7 + i * .27, r = .36, l = .75 + .35 * Math.sin(i * 1.9); G.add(sung([V(q * Math.cos(a) * r, .06 + Math.sin(a) * r, -.12), V(q * Math.cos(a) * (r + .22), .08 + Math.sin(a) * (r + .24), -.45), V(q * Math.cos(a) * (r + .24), .1 + Math.sin(a) * (r + .2) + .08, -.5 - l * .6), V(q * Math.cos(a) * (r + .34), .16 + Math.sin(a) * (r + .32), -.55 - l)], .1, M0)); } }
  return gopKhoi(G);
});
// thân rồng cập nhật tại chỗ. G.dat(u => điểm, u => bán kính, độ trôi của vảy); G.dau là đầu
const Zz = V(0, 0, 1), mt4 = new T.Matrix4(), O0 = V(), LEN = V(0, 1, 0);
export const huong = (e, d) => e.quaternion.setFromRotationMatrix(mt4.lookAt(d, O0, LEN)); // quay +z theo hướng d
export const rong=(n=70,ds=.6)=>{const G=new T.Group(),m1=nuocM(),m2=nuocM({vay:0,dam:.55}),N=10,g=new T.BufferGeometry(),q=new T.BufferGeometry(),P=new Float32Array((n+1)*(N+1)*3),Nn=new Float32Array(P.length),U=new Float32Array((n+1)*(N+1)*2),I=[],P2=new Float32Array((n+1)*6),N2=new Float32Array((n+1)*6),U2=[],I2=[];for(let i=0;i<=n;i++){U2.push(i*.3,0,i*.3,1);if(i<n)I2.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2);for(let j=0;j<=N;j++)if(i<n&&j<N){const b=i*(N+1)+j;I.push(b,b+N+1,b+N+2,b,b+N+2,b+1)}}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Nn,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);q.setAttribute('position',new T.BufferAttribute(P2,3));q.setAttribute('normal',new T.BufferAttribute(N2,3));q.setAttribute('uv',new T.Float32BufferAttribute(U2,2));q.setIndex(I2);const A=new T.Mesh(g,m1),B=new T.Mesh(q,m2),D=dauRong().clone();D.scale.setScalar(ds);D.traverse(e=>e.renderOrder=7)
;[A,B].forEach(e=>{e.frustumCulled=false;e.renderOrder=6});G.add(A,B,D);G.dau=D;
 G.dat=(f,r,troi=0)=>{const C=[];for(let i=0;i<=n;i++)C.push(f(i/n));let l=0;for(let i=0;i<=n;i++){const T0=C[Math.min(n,i+1)].clone().sub(C[Math.max(0,i-1)]).normalize();let Sx=V(0,1,0).cross(T0);if(Sx.lengthSq()<.02)Sx.set(0,0,1);Sx.normalize();const Bx=T0.clone().cross(Sx),q=r(i/n);if(i)l+=C[i].distanceTo(C[i-1]);for(let j=0;j<=N;j++){const a=j/N*TAU,ca=Math.cos(a),sa=Math.sin(a),k=i*(N+1)+j;const nx=Sx.x*ca+Bx.x*sa,ny=Sx.y*ca+Bx.y*sa,nz=Sx.z*ca+Bx.z*sa;P.set([C[i].x+nx*q,C[i].y+ny*q,C[i].z+nz*q],k*3);Nn.set([nx,ny,nz],k*3);U.set([l*5.5-troi,j/N],k*2)}const cao=q*(1.5+.8*Math.abs(Math.sin(i*.9))),b=C[i];P2.set([b.x+Bx.x*q*.9,b.y+Bx.y*q*.9,b.z+Bx.z*q*.9,b.x-T0.x*q+Bx.x*(q+cao),b.y-T0.y*q+Bx.y*(q+cao),b.z-T0.z*q+Bx.z*(q+cao)],i*6);N2.set([Sx.x,Sx.y,Sx.z,Sx.x,Sx.y,Sx.z],i*6)}for(const e of[g,q])for(const k of['position','normal','uv'])e.attributes[k].needsUpdate=true;D.position.copy(C[n]);huong(D,C[n].clone().sub(C[n-3]))};return G};

// Đổi màu rồng nước thành rồng khác: tối, thân, sáng. Đầu dùng chung vật liệu nên phải chép riêng.
export const nhuom = (G, d0, d1, d2) => {
  G.traverse(e => {
    if (e.material?.uniforms?.doi) {
      e.material = e.material.clone();
      const u = e.material.uniforms;
      u.doi.value = 1;
      u.d0.value = V(...d0);
      u.d1.value = V(...d1);
      u.d2.value = V(...d2);
    }
  });
  return G;
};

// ---- đôi cánh, mở về hai bên, vỗ được: W.vo(mở, nhịp)
export const canh = (tex, sang = 1, dai_ = 1) => {
  const g = new T.PlaneGeometry(.25, 1, 2, 4).translate(0, .5, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .125, y = p.getY(i); p.setZ(i, -.03 * x * x - .1 * y * y); }
  g.computeVertexNormals();
  const m = new T.MeshBasicMaterial({map: tex, alphaTest: .4, side: T.DoubleSide, fog: false}), Q = [];
  m.color.setScalar(sang);
  for (const s of [-1, 1]) for (const [n, l0, l1, z] of [[14, .5, 1.35, 0], [10, .36, .76, .03], [8, .22, .42, .06]]) for (let i = 0; i < n; i++) Q.push([s, i / (n - 1), l0, l1, z]);
  const e = new T.InstancedMesh(g, m, Q.length), k = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler();
  e.frustumCulled = false;
  e.vo = (mo, nhip = 0) => {
    Q.forEach(([s, f, l0, l1, z], i) => {
      const a = L(-1.9, L(-.5, .62 + nhip * .35, mo), Math.pow(f, 1.25)) - Math.PI / 2, l = L(l0, l1 * dai_, Math.pow(f, .8)) * L(.6, 1, mo);
      eu.set(0, 0, a * s);
      e.setMatrixAt(i, k.compose(V(s * (.06 + f * .78 * L(.4, 1, mo)), .1 + (.5 * Math.sin(f * 1.9) + nhip * .35 * f) * L(1.1, 1, mo), z), q.setFromEuler(eu), V(l * (1.5 - .45 * f), l, l)));
    });
    e.instanceMatrix.needsUpdate = true;
  };
  return e;
};

// ---- ngựa sắt, rùa vàng, đầu hổ lửa
const I=new T.Matrix4(),nho={},G0=(k,f)=>nho[k]??=f(),c=(a,b,r,q,k=.06)=>con(V(...a),V(...b),r,q,k),e=(p,r,k=.06,op=1,q)=>elip(I,p,r,k,op,q);
const oN='float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}';
// chất liệu tự sáng: ria sáng, vân chạy. kieu 0 sắt nung, 1 vàng mai rùa, 2 lửa, 3 ngọc
export const sang=(kieu,m0,m1,m2,o={})=>new T.ShaderMaterial({fog:false,transparent:true,side:o.hai?T.DoubleSide:T.FrontSide,depthWrite:o.sau??true,uniforms:{t:{value:0},a:{value:1},m0:{value:V(...m0)},m1:{value:V(...m1)},m2:{value:V(...m2)},k:{value:kieu},tan:{value:0},tron:{value:o.tron?1:0},dac:{value:o.dac?1:0}},vertexShader:'varying vec3 n,v,p,w;void main(){p=position;vec4 l=vec4(position,1.);vec3 nn=normal;\n#ifdef USE_INSTANCING\nl=instanceMatrix*l;nn=mat3(instanceMatrix)*nn;\n#endif\nvec4 q=modelViewMatrix*l;w=normalize(mat3(modelMatrix)*nn);n=normalize(normalMatrix*nn);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:`uniform float t,a,k,tan,tron,dac;uniform vec3 m0,m1,m2;varying vec3 n,v,p,w;${oN}
void main(){vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);if(k<.5){vec3 b=vec3(ns(p*16.),ns(p*16.+9.),ns(p*16.+21.))-.5;N=normalize(N+b*.55);}float f=pow(1.-max(0.,dot(N,v)),k>1.5?1.6:2.4),d=.5+.5*dot(w,normalize(vec3(.3,.8,.5)));vec3 c;float A=a;float z=ns(p*5.+vec3(t*-1.5,-t*3.,0.));
if(k<.5){float s=pow(max(0.,dot(reflect(-v,N),normalize(vec3(.3,.8,.5)))),26.);float nut=smoothstep(.03,.0,abs(ns(p*5.5)-.5))*smoothstep(.25,.6,ns(p*2.3+4.));c=m0*(.25+d*.9)+s*vec3(.5,.45,.45)+m1*f*1.2+m2*nut*(.6+.6*z);}
else if(k<1.5){vec2 g=vec2(atan(p.z,p.x)*2.55,acos(clamp(normalize(p).y,-1.,1.))*4.2);g.x+=mod(floor(g.y),2.)*.5;vec2 q=abs(fract(g)-.5);float o=smoothstep(.38,.5,max(q.x,q.y));c=m0*(.35+d*.75)+m1*f+m2*o*(.8+.5*sin(t*4.-length(p.xz)*5.));}
else if(k<2.5){float q=ns(p*3.2+vec3(-t*2.,-t*4.,t));float so=smoothstep(.52,.6,abs(sin(p.y*13.+p.x*p.x*8.+abs(p.z)*4.)))*step(p.z,.32);float q2=ns(p*8.+vec3(0.,-t*7.,-t*3.));c=mix(m0,m1,smoothstep(.45,1.0,d*.55+q*.35+q2*.25));c=mix(c,m2,pow(f,1.2)*.9);if(tron<.5){c*=1.-so*.82;A*=smoothstep(-1.1,-.1,p.z+q*.7+q2*.4-.45)*(.72+.28*q2);}if(tron<.5&&q2*.6+q*.5<.62-(p.z+1.1)*.75)discard;}
else if(k>3.5){float q=ns(p*4.),u=sin(p.x*17.+p.y*24.-abs(p.z)*8.+q*7.);float so=smoothstep(.3,.6,u);c=mix(m0,m1,smoothstep(.2,.95,d));c=mix(c,vec3(.75,.55,.34)*(.5+.5*d),smoothstep(-.35,-.95,w.y)*.7);c*=1.-so*.9;c+=m2*(pow(f,1.6)*.75+so*pow(z,3.)*1.1);}
else{c=m0*(.4+.6*d)+m1*f*1.5+m2*pow(z,4.);A*=max(dac,.25+f*.9);}
if(tan>0.&&ns(p*9.)<tan)discard;gl_FragColor=vec4(c,clamp(A,0.,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const lg=(D,a,b,r)=>nan(D,[V(...a),V(...b)],r);
export const ngua=()=>{const G=new T.Group(),m=sang(0,[.075,.07,.085],[.9,.24,.05],[2.4,.62,.07]),mm=(k,D,a,b,r=.028)=>{const q=new T.Mesh(G0(k,()=>lg(D(),a,b,r)),m);q.renderOrder=3;return q};
 const T0=mm('ngua',()=>[e([-.5,1.1,0],[.36,.31,.27],.12),e([0,1.06,0],[.5,.26,.25],.14),e([.46,1.1,0],[.31,.34,.25],.12),c([.6,1.24,0],[.98,1.74,0],.2,.115,.12),c([.98,1.76,0],[1.36,1.5,0],.125,.075,.05),c([1.0,1.66,0],[1.26,1.46,0],.09,.06,.04),e([1.38,1.49,0],[.075,.075,.07],.03),c([.93,1.84,.06],[.9,2.0,.075],.035,.008,.02),c([.93,1.84,-.06],[.9,2.0,-.075],.035,.008,.02),...[0,1,2,3,4,5,6].map(i=>c([.94-i*.075,1.84-i*.105,0],[.76-i*.085,1.98-i*.1,0],.05,.008,.03)),c([-.82,1.22,0],[-1.02,1.18,0],.06,.05,.05),e([.0,1.3,0],[.24,.06,.25],.02),c([.62,1.0,-.2],[.62,1.0,.2],.07,.07,.02)],[-1.3,.6,-.42],[1.6,2.15,.42],.036);G.add(T0);
 for(const s of[-1,1]){const x=new T.Mesh(new T.SphereGeometry(.026,10,8),new T.MeshBasicMaterial({color:new T.Color(3,1.3,.3)}));x.position.set(1.1,1.72,s*.085);G.add(x)}
 G.chan=[];for(const[x,s,tr]of[[.5,.13,1],[.5,-.13,1],[-.56,.14,0],[-.56,-.14,0]]){const A=new T.Group(),B=new T.Group();A.position.set(x,1.02,s);A.add(mm(tr?'ct':'cs',()=>[c([0,.05,0],[tr?0:-.06,-.46,0],tr?.12:.16,.066,.03)],[-.3,-.6,-.25],[.3,.3,.25],.024));B.position.set(tr?0:-.06,-.46,0);B.add(mm('cd',()=>[c([0,0,0],[0,-.42,0],.062,.042,.03),c([0,-.43,0],[.03,-.53,0],.055,.085,.02)],[-.2,-.68,-.2],[.25,.12,.2],.02));A.add(B);G.add(A);G.chan.push([A,B,tr])}
 G.phi=p=>{G.chan.forEach(([A,B,tr],i)=>{const a=p*TAU+[0,.55,2.6,3.15][i];A.rotation.z=Math.sin(a)*(tr?.85:.75)+(tr?.1:-.1);B.rotation.z=(tr?-1:-1)*Math.max(0,Math.cos(a))*(1.25)-.1});T0.rotation.z=0;G.rotation.z=.07*Math.sin(p*TAU+1);m.uniforms.t.value=p*2};G.m=m;return G};
export const rua=()=>{const G=new T.Group(),m=sang(1,[.52,.27,.04],[.95,.52,.12],[1.35,.85,.24]),b=sang(0,[.5,.28,.05],[.8,.46,.1],[.5,.3,.05]);const mai=new T.Mesh(new T.SphereGeometry(1,48,24,0,TAU,0,Math.PI*.52),m);mai.scale.set(1.12,.72,.95);mai.renderOrder=3;const vien=new T.Mesh(new T.TorusGeometry(1.0,.09,10,60).rotateX(Math.PI/2),b);vien.scale.set(1.13,1,.96);const than=new T.Mesh(G0('rua',()=>lg([e([0,-.06,0],[1.02,.2,.86],.05),c([.95,.02,0],[1.42,.3,0],.17,.14,.08),e([1.56,.36,0],[.21,.155,.165],.06),c([-1.0,-.02,0],[-1.35,-.08,0],.08,.01,.04)],[-1.5,-.5,-1],[1.9,.7,1],.034)),b);G.add(mai,vien,than);G.chan=[];for(const[x,z]of[[.68,.72],[.68,-.72],[-.7,.7],[-.7,-.7]]){const q=new T.Mesh(G0('rc',()=>lg([c([0,0,0],[.12,-.1,.42],.17,.12,.05),e([.2,-.13,.5],[.2,.07,.16],.05)],[-.3,-.35,-.3],[.6,.3,.8],.03)),b);q.position.set(x,-.05,z*.8);q.scale.z=Math.sign(z);G.add(q);G.chan.push(q)}for(const s of[-1,1]){const x=new T.Mesh(new T.SphereGeometry(.032,10,8),new T.MeshBasicMaterial({color:new T.Color(3,3,2)}));x.position.set(1.66,.42,s*.125);G.add(x)}G.m=m;G.b=b;G.boi=t=>{G.chan.forEach((q,i)=>q.rotation.y=.35*Math.sin(t*4+i*1.7));m.uniforms.t.value=b.uniforms.t.value=t};return G};
export const ho=()=>{const m=sang(2,[.32,.02,.0],[1.0,.24,.015],[1.5,.72,.14]),H=new T.Group(),k=new T.Mesh(G0('ho',()=>lg([e([0,.05,-.1],[.46,.42,.44],.05),e([0,.0,-.7],[.38,.36,.6],.2),e([0,-.02,.36],[.24,.17,.26],.09),e([.13,-.07,.52],[.13,.1,.12],.05),e([-.13,-.07,.52],[.13,.1,.12],.05),e([.32,-.12,.12],[.16,.24,.2],.09),e([-.32,-.12,.12],[.16,.24,.2],.09),e([.17,.24,.26],[.13,.055,.1],.05,1,[0,0,-.35]),e([-.17,.24,.26],[.13,.055,.1],.05,1,[0,0,.35]),e([.33,.42,-.12],[.12,.11,.06],.05),e([-.33,.42,-.12],[.12,.11,.06],.05),e([.17,.15,.33],[.085,.05,.09],.03,-1),e([-.17,.15,.33],[.085,.05,.09],.03,-1),e([0,-.22,.4],[.2,.1,.3],.03,-1)],[-.62,-.55,-1.3],[.62,.72,.8],.032)),m);const J=new T.Mesh(G0('hoh',()=>lg([c([.17,0,0],[.09,-.02,.4],.08,.055,.05),c([-.17,0,0],[-.09,-.02,.4],.08,.055,.05),c([0,-.02,.1],[0,-.03,.38],.1,.07,.05)],[-.4,-.3,-.25],[.4,.25,.72],.028)),m);J.position.set(0,-.24,.02);H.add(k,J);const r=new T.MeshBasicMaterial({color:new T.Color(1.15,1.0,.7)});const rg=(x,y,z,h,p,d)=>{const q=new T.Mesh(new T.ConeGeometry(h*.22,h,8),r);q.position.set(x,y,z);if(d)q.rotation.x=Math.PI;p.add(q)};for(const s of[-1,1]){rg(s*.13,-.2,.56,.22,H,1);rg(s*.09,.09,.4,.15,J,0);for(let i=0;i<3;i++)rg(s*(.045+i*.0),-.16,.6-i*.02,.07,H,1);const x=new T.Mesh(new T.SphereGeometry(.05,12,10),new T.MeshBasicMaterial({color:new T.Color(2.2,1.9,.4)}));x.scale.set(1,.6,.6);x.position.set(s*.17,.155,.34);x.rotation.z=s*.35;H.add(x)}const mui=new T.Mesh(new T.SphereGeometry(.06,12,8),new T.MeshBasicMaterial({color:'#3a0a02'}));mui.scale.set(1.2,.7,.7);mui.position.set(0,.04,.62);H.add(mui);H.ham=a=>{J.rotation.x=a};H.m=m;return H};
// chim lớn nhìn về +x: thân, cổ, mỏ dài, mào; đuôi là chín lông dài. duoi(x) cho đuôi phất
export const chimBay = (m, long, sangLong = 1) => {
  const G = new T.Group(), than = new T.Mesh(G0('chim', () => lg([e([0, 0, 0], [.6, .2, .25], .1), c([.42, .05, 0], [.86, .36, 0], .15, .08, .12), e([.93, .4, 0], [.13, .09, .085], .05), c([1, .4, 0], [1.42, .33, 0], .05, .01, .03), c([-.45, .02, 0], [-.85, .06, 0], .15, .06, .1), ...[0, 1, 2].map(i => c([.9 - i * .05, .46, 0], [.66 - i * .1, .74 - i * .07, 0], .035, .008, .03))], [-1, -.35, -.36], [1.5, .85, .36], .034)), m);
  than.renderOrder = 6;
  const g = new T.PlaneGeometry(.26, 1, 2, 5).translate(0, .5, 0).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), n = 9, q = new T.InstancedMesh(g, new T.MeshBasicMaterial({map: long, alphaTest: .4, side: T.DoubleSide, fog: false}), n), k = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler();
  q.material.color.setScalar(sangLong);
  q.frustumCulled = false;
  for (const s of [-1, 1]) { const x = new T.Mesh(new T.SphereGeometry(.022, 8, 6), new T.MeshBasicMaterial({color: new T.Color(2.4, 1.8, .5)})); x.position.set(.98, .43, s * .075); G.add(x); }
  G.add(than, q);
  G.duoi = x => {
    for (let i = 0; i < n; i++) {
      const a = (i - 4) / 4, l = 1.75 - Math.abs(a) * .6;
      eu.set(0, a * .5 + .05 * Math.sin(x * 5 + i), .1 + .1 * Math.sin(x * 6 - i * .5));
      q.setMatrixAt(i, k.compose(V(-.7, .05 + i % 2 * .02, a * .06), qt.setFromEuler(eu), V(l, 1, 1.15)));
    }
    q.instanceMatrix.needsUpdate = true;
    if (m.uniforms) m.uniforms.t.value = x * .4;
  };
  return G;
};
// Hổ chạy nhìn về +x: thân, bốn chân có khớp, đuôi; đầu lấy từ ho(). phi(p) guồng chân, p tính bằng sải
export const hoChay = () => {
  const G = new T.Group(), m = sang(4, [.26, .05, .0], [.72, .2, .015], [1.3, .42, .05]);
  const khoi = (k, D, a, b, r) => { const q = new T.Mesh(G0(k, () => lg(D(), a, b, r)), m); q.renderOrder = 3; return q; };
  const than = khoi('hoT', () => [e([-.52, .84, 0], [.32, .27, .25], .12), e([-.05, .8, 0], [.5, .23, .23], .14), e([.42, .86, 0], [.31, .3, .27], .12), e([.4, 1.06, 0], [.2, .1, .14], .1), c([.55, .98, 0], [.92, 1.2, 0], .22, .19, .12)], [-1, .45, -.42], [1.25, 1.55, .42], .036);
  const duoi = khoi('hoD', () => [c([0, 0, 0], [-.36, -.12, 0], .065, .055, .05), c([-.36, -.12, 0], [-.72, -.1, .1], .055, .05, .05), c([-.72, -.1, .1], [-.98, .14, .24], .05, .05, .05), c([-.98, .14, .24], [-1.02, .4, .36], .05, .055, .05)], [-1.2, -.35, -.2], [.2, .6, .55], .026), dau = ho();
  duoi.position.set(-.78, .92, 0);
  dau.position.set(1.2, 1.14, 0);
  dau.rotation.y = Math.PI / 2;
  G.add(than, duoi, dau);
  const chan = [];
  for (const [x, s, tr] of [[.44, .17, 1], [.44, -.17, 1], [-.56, .18, 0], [-.56, -.18, 0]]) {
    const A = new T.Group(), B = new T.Group();
    A.position.set(x, .78, s);
    A.add(khoi(tr ? 'hoA' : 'hoB', () => [c([0, .04, 0], [tr ? 0 : -.05, -.36, 0], tr ? .13 : .17, .085, .04)], [-.3, -.55, -.25], [.3, .3, .25], .026));
    B.position.set(tr ? 0 : -.05, -.36, 0);
    B.add(khoi('hoC', () => [c([0, 0, 0], [0, -.32, 0], .085, .062, .04), e([.05, -.37, 0], [.13, .07, .095], .04)], [-.2, -.55, -.2], [.28, .16, .2], .022));
    A.add(B);
    G.add(A);
    chan.push([A, B, tr]);
  }
  G.dau = dau;
  G.phi = (p, x) => {
    chan.forEach(([A, B, tr], i) => {
      const a = p * TAU + [0, .5, 2.7, 3.2][i];
      A.rotation.z = Math.sin(a) * .85 + (tr ? .1 : -.05);
      B.rotation.z = -Math.max(0, Math.cos(a)) * 1.15 - .1;
    });
    G.rotation.z = .08 * Math.sin(p * TAU + 1);
    duoi.rotation.set(.3 * Math.sin(x * 5), .35 * Math.sin(x * 4), .1 * Math.sin(x * 6));
    m.uniforms.t.value = dau.m.uniforms.t.value = x;
  };
  return G;
};
