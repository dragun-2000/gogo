// Đồ nghề dựng sân khấu: gom khối theo vật liệu cho nhẹ máy, chấm sáng lóa, tranh vẽ bằng mã.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {SUC} from '../graphics/device.js';

export const tranh = (w, h, ve) => {
  const c = document.createElement('canvas'), k = SUC ? .5 : 1;
  c.width = w * k;
  c.height = h * k;
  const x = c.getContext('2d'), lai = () => { x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); ve(x, w, h); };
  lai();
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  t.veLai = f => { if (f) ve = f; lai(); t.needsUpdate = true; };
  return t;
};
export const CHU = (co, dam = 800) => `${dam} ${co}px "Segoe UI",Roboto,Arial,sans-serif`, SERIF = (co, dam = 700) => `${dam} ${co}px "Times New Roman",Georgia,serif`;

const m0 = new T.Matrix4(), q0 = new T.Quaternion(), e0 = new T.Euler(), v0 = new T.Vector3(), v1 = new T.Vector3(), mau = new T.Color(), Y = new T.Vector3(0, 1, 0);
// Gom mọi khối tĩnh vào bốn lưới: mờ (vải, gỗ), kim (giàn thép), phát (đèn tự sáng), vàng (thếp vàng)
export class Gom {
  constructor() { this.L = {mo: [], kim: [], phat: [], vang: []}; }
  // o: {r: [x, y, z] xoay, s: tỉ lệ, loai: 'mo' | 'kim' | 'phat' | 'vang' (thếp vàng), sang: nhân độ sáng, doi: hàm (x, y, z) → màu}
  them(g, c, x = 0, y = 0, z = 0, {r, s = 1, loai = 'mo', sang = 1, doi} = {}) {
    g = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(g.attributes)) if (k != 'position' && k != 'normal') g.deleteAttribute(k);
    const p = g.attributes.position, C = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      mau.set(doi ? doi(p.getX(i), p.getY(i), p.getZ(i)) : c).multiplyScalar(sang);
      mau.toArray(C, i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(C, 3));
    g.applyMatrix4(m0.compose(v0.set(x, y, z), q0.setFromEuler(r ? e0.set(...r) : e0.set(0, 0, 0)), typeof s == 'number' ? v1.setScalar(s) : v1.set(...s)));
    this.L[loai].push(g);
    return this;
  }
  hop(w, h, d, c, x, y, z, o) { return this.them(new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, o); }
  tru(r, h, c, x, y, z, o = {}) { return this.them(new T.CylinderGeometry(o.r1 ?? r, r, h, o.n || 12), c, x, y + h / 2, z, o); }
  cau(r, c, x, y, z, o = {}) { return this.them(new T.SphereGeometry(r, o.n || 16, (o.n || 16) * .7 | 0), c, x, y, z, o); }
  // que thẳng nối hai điểm
  que(a, b, r, c, o = {}) {
    const p = new T.Vector3(...a), q = new T.Vector3(...b), l = p.distanceTo(q), g = new T.CylinderGeometry(o.r1 ?? r, r, l, o.n || 5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, q.clone().sub(p).normalize()));
    return this.them(g, c, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, o);
  }
  // giàn thép hộp từ a tới b, bề ngang w
  gian(a, b, w = .42, c = '#aeb4bc') {
    const p = new T.Vector3(...a), q = new T.Vector3(...b), t = q.clone().sub(p), l = t.length(), n = Math.max(1, Math.round(l / (w * 1.6)));
    t.normalize();
    const u = new T.Vector3().crossVectors(t, Math.abs(t.y) > .9 ? new T.Vector3(1, 0, 0) : Y).normalize().multiplyScalar(w / 2), v = new T.Vector3().crossVectors(t, u).normalize().multiplyScalar(w / 2);
    const goc = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => u.clone().multiplyScalar(i).addScaledVector(v, j)), o = {loai: 'kim', n: 5};
    for (const g of goc) this.que(p.clone().add(g).toArray(), q.clone().add(g).toArray(), .032, c, o);
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
      const g = goc[k], h = goc[(k + 1) % 4], [a_, b_] = i % 2 ? [g, h] : [h, g];
      this.que(p.clone().addScaledVector(t, l * i / n).add(a_).toArray(), p.clone().addScaledVector(t, l * (i + 1) / n).add(b_).toArray(), .015, c, {loai: 'kim', n: 3});
    }
    return this;
  }
  xong(cha) {
    const M = VL();
    for (const k in this.L) {
      if (!this.L[k].length) continue;
      const e = new T.Mesh(mergeGeometries(this.L[k]), M[k]);
      e.receiveShadow = k != 'phat';
      cha.add(e);
    }
    this.L = {mo: [], kim: [], phat: [], vang: []};
    return cha;
  }
}
let vl;
// máy yếu không có đèn thật rọi vào khối, nên khối tự sáng một chút theo màu của nó
const tuSang = m => { if (SUC > 1) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.62,.44,.32);'); }; m.customProgramCacheKey = () => 'tusang'; } return m; };
const VL = () => vl ??= {
  mo: tuSang(new T.MeshStandardMaterial({vertexColors: true, roughness: .72})),
  kim: tuSang(new T.MeshStandardMaterial({vertexColors: true, roughness: .38, metalness: .75})),
  phat: new T.MeshBasicMaterial({vertexColors: true, fog: false}),
  vang: vangM()
};
// Thếp vàng: ánh kim vẽ bằng công thức theo hướng nhìn, không cần ảnh môi trường; `anhVang` là màu đèn sân khấu hắt vào
export const anhVang = {value: new T.Color(1, .8, .5)};
export function vangM() {
  return new T.ShaderMaterial({vertexColors: true, side: T.DoubleSide, uniforms: {anh: anhVang},
    vertexShader: 'varying vec3 n,c,v,o;void main(){vec4 p=vec4(position,1.),q=vec4(normal,0.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;q=instanceMatrix*q;\n#endif\nn=normalMatrix*q.xyz;c=color;o=p.xyz;p=modelViewMatrix*p;v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform vec3 anh;varying vec3 n,c,v,o;void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;vec3 r=reflect(-V,N);float d=.5+.5*r.y,h=pow(max(0.,dot(N,normalize(V+vec3(-.4,.8,.5)))),18.);float day=smoothstep(.15,.6,d)*.55+smoothstep(.62,.9,d)*.9+pow(max(0.,sin(r.x*5.+r.y*3.)),6.)*.35;float f=pow(1.-max(0.,dot(N,V)),3.);
gl_FragColor=vec4(c*c*(.10+day*.75)+c*h*1.5+anh*c*f*.8,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
}

// Chấm sáng lóa quay mặt về máy quay, cộng sáng: thay cho hiệu ứng lóa hậu kỳ nên điện thoại cũng chạy được
export class Loa {
  constructor(cha, toiDa) {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.p = new T.InstancedBufferAttribute(new Float32Array(toiDa * 4), 4).setUsage(T.DynamicDrawUsage); // chỗ, cỡ
    this.c = new T.InstancedBufferAttribute(new Float32Array(toiDa * 3), 3).setUsage(T.DynamicDrawUsage);
    g.setAttribute('cho', this.p);
    g.setAttribute('mau', this.c);
    g.instanceCount = 0;
    this.m = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: {k: {value: 1}},
      vertexShader: 'attribute vec4 cho;attribute vec3 mau;varying vec2 v;varying vec3 c;void main(){v=position.xy;c=mau;vec4 p=modelViewMatrix*vec4(cho.xyz,1.);p.xy+=position.xy*cho.w;p.z+=cho.w*.3;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform float k;varying vec2 v;varying vec3 c;void main(){float d=length(v);if(d>1.)discard;float a=pow(1.-d,2.4)*.55+pow(max(0.,1.-d*3.2),2.)*1.1;gl_FragColor=vec4(c*a*k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    });
    this.mesh = new T.Mesh(g, this.m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
    this.toiDa = toiDa;
    this.co = 0; // số chấm cố định, luôn ở đầu danh sách
    cha.add(this.mesh);
  }
  dat(i, x, y, z, s, c, k = 1) {
    if (i >= this.toiDa) return;
    this.p.setXYZW(i, x, y, z, s);
    c = c.isColor ? c : mau.set(c);
    this.c.setXYZ(i, c.r * k, c.g * k, c.b * k);
  }
  them(x, y, z, s, c, k) { this.dat(this.co++, x, y, z, s, c, k); this.n = this.co; } // chấm cố định
  bat() { this.n = this.co; }
  cham(x, y, z, s, c, k) { if (this.n < this.toiDa) this.dat(this.n++, x, y, z, s, c, k); } // chấm của khung này
  xong() { this.mesh.geometry.instanceCount = Math.min(this.n, this.toiDa); this.p.needsUpdate = this.c.needsUpdate = true; }
}
