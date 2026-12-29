// Rồng cưỡi: thân vảy chồng lớp, bụng khoang, vây lưng và bờm hình ngọn lửa, bốn chân vuốt.
// Thân uốn theo đường cong tính lại mỗi khung; đầu là lưới dựng từ tranh (mount-models.js). Dùng cho rồng nước và rồng vàng.
import * as T from 'three';
import {TAU, V, K, L, S, R, RR} from './toolkit.js';
import {con, elip, nan} from './sculpt.js';
import {gopKhoi, huong} from './models.js';

const SANG = 'vec3 nang=normalize(vec3(.35,.85,.4));';
// da: màu lưng, hong: màu hông, bung: bụng, vien: mép vảy, ria: viền sáng quanh mình, trong_: độ đặc (rồng nước trong hơn)
const daM = q => new T.ShaderMaterial({
  transparent: q.dac < 1, side: T.FrontSide,
  uniforms: {t: {value: 0}, a: {value: 1}, da: {value: V(...q.da)}, hong: {value: V(...q.hong)}, bung: {value: V(...q.bung)}, vien: {value: V(...q.vien)}, ria: {value: V(...q.ria)}, dac: {value: q.dac}, nuoc: {value: q.nuoc ?? 0}},
  vertexShader: 'varying vec3 n,e,s,w;varying vec2 u;attribute vec3 doc;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=mat3(modelMatrix)*normal;s=mat3(modelMatrix)*doc;w=(modelMatrix*vec4(position,1.)).xyz;e=cameraPosition-w;u=uv;gl_Position=projectionMatrix*q;}',
  fragmentShader: `varying vec3 n,e,s,w;varying vec2 u;uniform float t,a,dac,nuoc;uniform vec3 da,hong,bung,vien,ria;
void main(){vec3 N=normalize(n),E=normalize(e),D=normalize(s),G=cross(N,D);${SANG}
float cao=sin(u.y*6.28318),b=smoothstep(-.42,-.6,cao);
vec2 g=vec2(-u.x*7.,u.y*18.);float r=floor(g.x),f=fract(g.x);
vec2 p=vec2(fract(g.y+mod(r,2.)*.5)-.5,f);float d=length(p*vec2(1.15,.86));
if(d>.62){p=vec2(fract(g.y+mod(r+1.,2.)*.5)-.5,f*.5);d=min(.46,length(p));}
float mep=smoothstep(.44,.6,d);
float k=fract(u.x*5.5),kh=smoothstep(.0,.16,k)*smoothstep(1.,.7,k);
N=normalize(N+(1.-b)*(G*p.x*.75-D*(p.y-.3)*.7)+b*D*(k-.45)*.9);
float sang=.5+.5*dot(N,nang),vienS=pow(1.-max(0.,dot(N,E)),2.6),bong=pow(max(0.,dot(reflect(-E,N),nang)),22.);
vec3 c=mix(hong,da,smoothstep(-.1,.85,cao));c*=.72+.4*(1.-d);c=mix(c,vien,mep*.75*(1.-b));c=mix(c,bung*(.45+.65*kh),b);
c*=.32+1.05*sang*sang;c+=bong*vien*.9+vienS*ria;
if(nuoc>0.){float q=sin(w.x*9.+w.y*13.+t*5.)*sin(w.z*11.-w.y*7.+t*3.7);c+=nuoc*smoothstep(.55,.95,q)*vec3(.25,.5,.55);}
gl_FragColor=vec4(c,a*clamp(dac+vienS*.5+mep*.2,0.,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
// Vây, bờm: gốc màu da, ngọn sáng
const vayM = q => new T.ShaderMaterial({
  side: T.DoubleSide, transparent: true, uniforms: {goc: {value: V(...q.goc)}, ngon: {value: V(...q.ngon)}, a: {value: 1}},
  vertexShader: 'varying vec3 n;varying vec2 u;void main(){u=uv;vec4 l=instanceMatrix*vec4(position,1.);n=mat3(modelMatrix)*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*l;}',
  fragmentShader: `varying vec3 n;varying vec2 u;uniform vec3 goc,ngon;uniform float a;void main(){vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);${SANG}
float s=.55+.55*abs(dot(N,nang));vec3 c=mix(goc,ngon,smoothstep(.1,1.,u.y));c*=s*(.78+.3*sin(u.x*19.+u.y*3.));c+=ngon*pow(u.y,3.)*.35;gl_FragColor=vec4(c,a*smoothstep(1.02,.8,u.y));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});

// Một lá bờm: gốc ở 0, mọc lên +y, ngả về -x như lửa bị gió thổi; dày ở giữa
let laG;
const la = () => laG ??= (() => {
  const n = 6, P = [], N = [], U = [], I = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, w = .125 * Math.sin(Math.PI * Math.min(.97, .16 + u * .8)) * (1 - u * .3), x = -.62 * u * u + .1 * Math.sin(u * 6), y = u * .9;
    for (const [j, z] of [[-1, 0], [0, .045 * (1 - u)], [1, 0]]) { P.push(x + j * w, y + j * w * .55, z); N.push(j * .5, .1, 1); U.push(.5 + j * .5, u); }
    if (i < n) for (const j of [0, 1]) { const a = i * 3 + j; I.push(a, a + 1, a + 4, a, a + 4, a + 3); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  return g;
})();

// Chân rồng ngả ra sau, năm vuốt; gốc ở vai
let chanG;
const chan = m => {
  chanG ??= nan([con(V(0, .04, 0), V(-.16, -.26, .05), .115, .07, .05), con(V(-.16, -.26, .05), V(.06, -.44, .08), .068, .045, .04), elip(new T.Matrix4(), [.1, -.47, .08], [.085, .04, .07], .03),
    ...[-1, 0, 1].map(i => con(V(.13, -.47, .08 + i * .045), V(.27, -.48, .08 + i * .1), .028, .02, .02)), ...[-1, 0, 1].map(i => con(V(.27, -.48, .08 + i * .1), V(.35, -.55, .08 + i * .115), .017, .003, .01)), con(V(.04, -.46, .08), V(-.1, -.54, .08), .024, .004, .02)],
  [V(-.4, -.66, -.2), V(.45, .2, .36)], .032);
  return new T.Mesh(chanG, m);
};
const chanM = q => new T.MeshStandardMaterial({color: new T.Color(...q.hong).multiplyScalar(1.15), roughness: .42, metalness: .35, emissive: new T.Color(...q.da), emissiveIntensity: .35});

const mt = new T.Matrix4(), xo = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler();
export const rongCuoi = (dau, q, n = 60) => {
  const NG = 16, C = (n + 1) * (NG + 1), g = new T.BufferGeometry(), P = new Float32Array(C * 3), Nn = new Float32Array(C * 3), D = new Float32Array(C * 3), U = new Float32Array(C * 2), I = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < NG; j++) { const b = i * (NG + 1) + j; I.push(b, b + NG + 2, b + NG + 1, b, b + 1, b + NG + 2); }
  for (const [k, a, c] of [['position', P, 3], ['normal', Nn, 3], ['doc', D, 3], ['uv', U, 2]]) g.setAttribute(k, new T.BufferAttribute(a, c).setUsage(T.DynamicDrawUsage));
  g.setIndex(I);
  const m = daM(q), mv = vayM(q), than = new T.Mesh(g, m), G = new T.Group(), VAY = 34, BOM = 58, DUOI = 11, vay = new T.InstancedMesh(la(), mv, VAY + BOM + DUOI), mc = chanM(q), CH = [[.66, 1], [.66, -1], [.3, 1], [.3, -1]].map(([u, s]) => { const e = chan(mc); e.u = u; e.s = s; e.castShadow = true; return e; });
  than.frustumCulled = vay.frustumCulled = false;
  than.renderOrder = 6;
  vay.renderOrder = 7;
  than.castShadow = true;
  G.add(than, vay, dau, ...CH);
  G.dau = dau;
  G.m = m;
  const Q = [...Array(n + 1)].map(() => ({p: V(), t: V(), s: V(), b: V(), r: 0}));
  const tai = u => Q[Math.round(K(u) * n)];
  const la_ = (i, o, ngang, len, ngua, co, lech = 0) => { // đặt một lá theo khung của thân
    const a = ngang, px = V().copy(o.b).multiplyScalar(Math.cos(a)).addScaledVector(o.s, Math.sin(a)); // hướng mọc
    const z = V().crossVectors(o.t, px);
    mt.makeBasis(o.t, px, z);
    xo.makeRotationZ(ngua);
    mt.multiply(xo).scale(V(co, co * len, co)).setPosition(o.p.x + px.x * o.r * .9 + o.t.x * lech, o.p.y + px.y * o.r * .9 + o.t.y * lech, o.p.z + px.z * o.r * .9 + o.t.z * lech);
    vay.setMatrixAt(i, mt);
  };
  G.dat = (f, r, x, k) => {
    Q.forEach((o, i) => { o.p.copy(f(i / n)); o.r = r(i / n); });
    let l = 0;
    for (let i = 0; i <= n; i++) {
      const o = Q[i];
      o.t.copy(Q[Math.min(n, i + 1)].p).sub(Q[Math.max(0, i - 1)].p).normalize();
      o.s.set(0, 1, 0).cross(o.t).normalize();
      o.b.copy(o.t).cross(o.s);
      if (i) l += o.p.distanceTo(Q[i - 1].p);
      for (let j = 0; j <= NG; j++) {
        const a = j / NG * TAU, c = Math.cos(a), s = Math.sin(a), e = i * (NG + 1) + j, nx = o.s.x * c + o.b.x * s, ny = o.s.y * c + o.b.y * s, nz = o.s.z * c + o.b.z * s;
        P.set([o.p.x + nx * o.r, o.p.y + ny * o.r, o.p.z + nz * o.r], e * 3);
        Nn.set([nx, ny, nz], e * 3);
        D.set([o.t.x, o.t.y, o.t.z], e * 3);
        U.set([l, j / NG], e * 2);
      }
    }
    for (const a of ['position', 'normal', 'doc', 'uv']) g.attributes[a].needsUpdate = true;
    m.uniforms.t.value = x;
    let i = 0;
    for (let j = 0; j < VAY; j++) { const u = .05 + j / VAY * .9, o = tai(u); la_(i++, o, 0, 1, -.35 + .12 * Math.sin(x * 7 - j * .6), k * (.16 + .2 * S(u, .1, .85)) * (j % 2 ? 1 : .8)); }
    for (let j = 0; j < BOM; j++) { const v = Math.sqrt(R(j, 2)), o = tai(.82 + v * .17), a = (R(j, 3) * 2 - 1) * 2.1; la_(i++, o, a, 1.35, -1.05 + .22 * Math.sin(x * 6 + j) + v * .3, k * RR(j, 5, .42, .74) * (.7 + v * .4)); }
    for (let j = 0; j < DUOI; j++) { const o = tai(.02), a = (j / (DUOI - 1) - .5) * 2.6; la_(i++, o, a, 1.7, -1.3 + .2 * Math.sin(x * 6 + j), k * (.75 - Math.abs(a) * .16)); }
    vay.instanceMatrix.needsUpdate = true;
    const d = Q[n];
    dau.position.copy(d.p);
    CH.forEach((e, j) => {
      const o = tai(e.u);
      mt.makeBasis(o.t, o.b, V().crossVectors(o.t, o.b));
      e.quaternion.setFromRotationMatrix(mt).multiply(qt.setFromEuler(eu.set(e.s * .5, 0, -.55 + .35 * Math.sin(x * 5 + j * 1.7))));
      e.position.copy(o.p).addScaledVector(o.s, -e.s * o.r * .7).addScaledVector(o.b, -o.r * .3);
      e.scale.set(k, k, k * e.s);
      e.visible = k > .02;
    });
  };
  return G;
};
