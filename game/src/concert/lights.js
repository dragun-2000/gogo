// Ánh sáng sân khấu: đèn quét có luồng, vệt sáng trên sàn, đèn rọi chính vào nghệ sĩ, màu đổi theo bài và nhịp.
// Luồng đèn là tấm quay theo máy quay, vẽ một lượt cho tất cả, có khói trôi bên trong.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {Gom, Loa, anhVang} from './kit.js';
import {den} from './decor.js';
import {MAI, SAN} from './stage.js';

const {sin, cos, PI, abs, max, floor} = Math;
// chỗ treo: [x, y, z, dài, bề rộng cuối luồng, nhóm]. nhóm: 0 giàn trước, 1 sau hoa sen hắt lên trời, 2 chân sàn, 3 hai tháp bên
export const DEN = [];
for (let i = 0; i < 10; i++) DEN.push([(i - 4.5) * 1.55, MAI - .95, SAN.z1 - .9, 15, 1.15, 0]);
for (let i = 0; i < 12; i++) DEN.push([(i - 5.5) * 1.3, 1.6, SAN.z0 - .5, 46, 2.6, 1]);
for (let i = 0; i < 8; i++) DEN.push([(i < 4 ? -1 : 1) * (2.2 + (i % 4) * 1.45), SAN.cao + .1, SAN.z1 - .25, 13, .9, 2]);
for (const s of [-1, 1]) for (let i = 0; i < 4; i++) DEN.push([s * 7.75, 3 + i * 2.2, SAN.z0 + 1.1, 24, 1.3, 3]);

export function dungDen(cha) {
  const n = DEN.length, g = new T.InstancedBufferGeometry(), P = new Float32Array(n * 4), H = new Float32Array(n * 4), C = new Float32Array(n * 3);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const aP = new T.InstancedBufferAttribute(P, 4), aH = new T.InstancedBufferAttribute(H, 4), aC = new T.InstancedBufferAttribute(C, 3);
  g.setAttribute('goc', aP); g.setAttribute('huong', aH); g.setAttribute('mau', aC);
  g.instanceCount = n;
  const m = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: {t: {value: 0}, k: {value: 1}},
    vertexShader: `attribute vec4 goc,huong;attribute vec3 mau;varying vec2 v;varying vec3 c,w;varying float l;void main(){v=position.xy;c=mau;l=huong.w;vec3 o=goc.xyz+huong.xyz*position.y*huong.w;w=o;vec4 A=modelViewMatrix*vec4(goc.xyz,1.),B=modelViewMatrix*vec4(goc.xyz+huong.xyz*huong.w,1.);vec4 q=mix(A,B,position.y);vec3 b=normalize(cross(B.xyz-A.xyz,q.xyz));q.xyz+=b*position.x*mix(.07,goc.w,position.y);gl_Position=projectionMatrix*q;}`,
    fragmentShader: `uniform float t,k;varying vec2 v;varying vec3 c,w;varying float l;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float x=min(abs(v.x),1.),y=clamp(v.y,0.,1.),a=pow(1.-x,1.7)*.75+exp(-x*x*22.)*.5;float d=y*l;a*=pow(1.-y,1.35)*(1.+5.*exp(-d*.8));a*=.55+.75*n(w*.55+vec3(t*.25,-t*.12,t*.1));gl_FragColor=vec4(c*a*k*.30,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const e = new T.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 5; cha.add(e);
  // thân đèn
  const th = new Gom(); th.hop(.34, .26, .34, '#0d0d11', 0, -.13, 0); th.tru(.17, .3, '#17171d', 0, .05, 0, {n: 14}); th.them(new T.TorusGeometry(.17, .02, 6, 20).rotateX(PI / 2), '#6a6a78', 0, .35, 0);
  const tam = new T.Group(); th.xong(tam);
  const than = new T.InstancedMesh(tam.children[0].geometry, tam.children[0].material, n), loa = new Loa(cha, n + 60), M = new T.Matrix4(), Y = new T.Vector3(0, 1, 0), q = new T.Quaternion(), h = new T.Vector3(), o = new T.Vector3(), c = new T.Color(), mot = new T.Vector3(1, 1, 1);
  than.frustumCulled = false; cha.add(than);
  // đèn thật rọi vào khối: hai đèn màu hai bên, một đèn ấm trước mái, một đèn trên khán giả
  const that = (SUC > 1 ? [] : [[-3.6, 6, -10.5, 70, 22], [3.6, 6, -10.5, 70, 22], [0, 9, 3.5, 420, 40], [0, 4.5, -4, 90, 24]]).map(([x, y, z, k, d]) => { const l = new T.PointLight('#fff', k, d, 1.7); l.position.set(x, y, z); l.k0 = k; cha.add(l); return l; });
  const ROI = new T.Color(1, .9, .74);

  /* o_: dangO; dich: chỗ người đang hát, để đèn rọi theo */
  return {that, loa, than, m, ve(o_, dt) {
    const {bai, p, luc, s} = o_, mau = bai.mau.map(k => new T.Color(k)), manh = luc > .85, dap = o_.doan ? Math.pow(1 - p % 1, 3) : 0, dem = o_.k == 'dem';
    m.uniforms.t.value = s;
    loa.bat();
    DEN.forEach(([x, y, z, dai, rong, nhom], i) => {
      const a = p * PI / 8, j = i % 10, u = x / 7.5;
      let k = 1;
      if (nhom == 0) { h.set(u * .45 * sin(a) + .16 * sin(a * 2 + j), -1, .55 + .4 * sin(a + j * .6)); k = luc > .5 ? .55 : .42; }
      else if (nhom == 1) { h.set(u * (.75 + .35 * sin(a)), 1, .10 + .16 * sin(a * .5 + j)); k = manh ? 1.25 : luc > .5 ? .7 : .28; }
      else if (nhom == 2) { h.set(u * .5 + .3 * sin(a + j), 1, .75 + .2 * sin(a * 2)); k = manh ? .55 : .12; }
      else { h.set(-Math.sign(x) * (.8 + .3 * sin(a + j)), .05 + .35 * sin(a * .5 + j), 1.1); k = luc > .5 ? .55 : .2; }
      h.normalize();
      if (dem) k *= .3;
      k *= .8 + .5 * dap * (floor(p + i) % 2 ? 1 : .4);
      c.copy(mau[(i + floor(p / 8)) % 3]).lerp(ROI, .18).multiplyScalar(k * (SUC ? .8 : 1));
      P.set([x, y, z, rong], i * 4); H.set([h.x, h.y, h.z, dai], i * 4); C.set([c.r, c.g, c.b], i * 3);
      than.setMatrixAt(i, M.compose(o.set(x, y, z).addScaledVector(h, -.25), q.setFromUnitVectors(Y, h), mot));
      loa.cham(x + h.x * .14, y + h.y * .14, z + h.z * .14, .62, c, 1.5);
    });
    loa.xong();
    aP.needsUpdate = aH.needsUpdate = aC.needsUpdate = than.instanceMatrix.needsUpdate = true;
    if (that.length) { that[0].color.copy(mau[0]).lerp(ROI, .25); that[1].color.copy(mau[2]).lerp(ROI, .25); that[2].color.copy(ROI); that[3].color.copy(mau[1]).lerp(ROI, .5); }
    that.forEach((l, i) => { l.intensity = l.k0 * (i == 2 ? .85 : .6 + .5 * luc + .5 * dap); });
    anhVang.value.copy(mau[1]).lerp(ROI, .4).multiplyScalar(.7 + .6 * dap);
    den.value.setRGB(.80, .76, .74);
  }};
}
