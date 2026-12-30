// Đồ nghề dựng hiệu ứng chiêu: hàm nhịp, hạt, hình dán, dải sáng.
// Hệ trục của mọi hiệu ứng: x chạy tới, y lên, z sang phải. Gốc nằm dưới chân người (hoặc giữa vùng trúng).
import * as T from 'three';
import {SUC} from '../../../graphics/device.js';

export const TAU = Math.PI * 2;
// Bán kính vòng sóng lúc này: khép từ tầm xa nhất vào người ra chiêu. Chưa trúng thì 0
export const vongKhep = (x, k) => x < k.bao ? 0 : Math.max(0, k.tam - (x - k.bao) * k.lan);
// Độ dày hạt của hình sắp vẽ: 1 là đủ. pool.js hạ xuống cho chiêu của người khác khi đông
export const DAY = {v: 1};
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const K = x => x < 0 ? 0 : x > 1 ? 1 : x;
export const L = (a, b, t) => a + (b - a) * t;
// S: chuyển êm 0 → 1; nay: bật lên quá đà rồi về 1; bat: hiện từ a-b, tắt từ c-d
export const S = (t, a, b) => { const x = K((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const nay = (t, a, b) => { const x = K((t - a) / (b - a)) - 1; return x <= -1 ? 0 : 1 + 2.2 * x * x * x + 1.2 * x * x; };
export const bat = (t, a, b, c, d) => S(t, a, b) * (1 - S(t, c, d));
// số ngẫu nhiên cố định theo thứ tự hạt, để khung nào cũng ra cùng một chỗ
export const R = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return x - Math.floor(x); };
export const RR = (i, k, a, b) => a + (b - a) * R(i, k);
export const M = (c, s = 1) => { const q = new T.Color(c); return [q.r * s, q.g * s, q.b * s]; };

// Đoạn cuối của mọi bộ tô: đổi màu cho đúng màn hình rồi nhân sẵn độ mờ.
// `cong` 0 là phủ thường, 1 là cộng sáng. Nhiều lớp cộng sáng chồng nhau thì cháy trắng và chói mắt, nên hạ phần cộng
// xuống một nửa và chặn độ sáng của từng lớp ở mức SANG; màu của chiêu nhờ vậy cũng đậm hơn.
export const RA = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb*=min(1.,.8/max(.001,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b))));
A=clamp(A,0.,1.)*.88;gl_FragColor=vec4(gl_FragColor.rgb*A,A*(1.-cong*.5));`;
// số hạt trang trí: điện thoại vẽ bớt
export const it = n => SUC ? Math.ceil(n * .55) : n;
export const PHA = {
  transparent: true, depthWrite: false, blending: T.CustomBlending,
  blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation
};
const TRANG = [1, 1, 1];

// Hạt luôn quay mặt về máy quay, sát máy quay thì mờ đi kẻo thành đốm to lóa mắt. e.dat((i, o) => ...) đặt o.x,y,z, s cỡ, k tỉ lệ ngang/dọc, r góc, a độ rõ, c màu
export const hat = (n, map, {cong = .35, sau = 0} = {}) => {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('uv', b.attributes.uv);
  const [A, B, C] = [4, 4, 2].map((k, i) => {
    const q = new T.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(T.DynamicDrawUsage);
    g.setAttribute('ABC'[i], q);
    return q;
  });
  const m = new T.ShaderMaterial({
    ...PHA, side: T.DoubleSide, uniforms: {m: {value: map}, cong: {value: cong}}, // k âm là lật hình, nên phải vẽ cả hai mặt
    vertexShader: 'attribute vec4 A,B;attribute vec2 C;varying vec2 u;varying vec4 c;void main(){u=uv;c=B;float a=cos(C.x),b=sin(C.x);vec2 p=position.xy*A.w*vec2(C.y,1.);p=vec2(a*p.x-b*p.y,b*p.x+a*p.y);vec4 q=modelViewMatrix*vec4(A.xyz,1.);c.a*=smoothstep(1.2,4.,-q.z);q.xy+=p;gl_Position=projectionMatrix*q;}',
    fragmentShader: 'uniform sampler2D m;uniform float cong;varying vec2 u;varying vec4 c;void main(){vec4 t=texture2D(m,u);float A=t.a*c.a;if(A<.004)discard;gl_FragColor=vec4(t.rgb*c.rgb,1.);' + RA + '}'
  });
  const e = new T.Mesh(g, m), o = {};
  e.frustumCulled = false;
  e.renderOrder = 10 + sau;
  e.dat = f => {
    const n_ = n > 12 ? Math.ceil(n * DAY.v) : n; // nhóm ít hạt là hình chính (chim, hạc), không bớt
    let so = 0;
    for (let i = 0; i < n_; i++) {
      o.x = o.y = o.z = o.r = 0;
      o.s = .1;
      o.k = o.a = 1;
      o.c = TRANG;
      f(i, o);
      if (o.a < .004)
        continue;
      A.setXYZW(so, o.x, o.y, o.z, o.s);
      B.setXYZW(so, o.c[0], o.c[1], o.c[2], K(o.a));
      C.setXY(so++, o.r, o.k);
    }
    g.instanceCount = so;
    e.visible = so > 0;
    A.needsUpdate = B.needsUpdate = C.needsUpdate = true;
  };
  return e;
};

const danM = (map, c, cong) => new T.ShaderMaterial({
  ...PHA, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  uniforms: {m: {value: map}, c: {value: V(...c)}, o: {value: 1}, cong: {value: cong}},
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D m;uniform vec3 c;uniform float o,cong;varying vec2 u;void main(){vec4 t=texture2D(m,u);float A=t.a*o;if(A<.004)discard;gl_FragColor=vec4(t.rgb*c,1.);' + RA + '}'
});
// Hình dán mặt đường, w dọc đường, h ngang đường. dung: dựng đứng, quay mặt về phía sau người chạy
export const dan = (map, w, h, c = TRANG, {dung = false, cong = .2, ro = 4} = {}) => {
  const g = new T.PlaneGeometry(w, h);
  dung ? g.rotateY(-Math.PI / 2) : g.rotateX(-Math.PI / 2);
  const e = new T.Mesh(g, danM(map, c, cong));
  e.position.y = dung ? 0 : .03;
  e.renderOrder = ro;
  return e;
};
export const mo = (e, a) => {
  e.visible = a > .004;
  e.material.uniforms.o.value = K(a);
};

// Dải sáng theo đường cong. e.dat(u => [điểm, bề rộng], hướng rộng, độ rõ)
export const dai = (n, c, w = .2, cong = .4) => {
  const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * 6), U = [], I = [];
  for (let i = 0; i <= n; i++) {
    U.push(i / n, 0, i / n, 1);
    if (i < n)
      I.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  }
  g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  const m = new T.ShaderMaterial({
    ...PHA, side: T.DoubleSide, uniforms: {c: {value: V(...c)}, o: {value: 1}, t: {value: 0}, cong: {value: cong}},
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float o,t,cong;void main(){float e=1.-abs(u.y*2.-1.);float A=smoothstep(0.,.5,e)*smoothstep(0.,.35,u.x)*smoothstep(1.,.93,u.x);A*=(.65+.35*sin(u.x*30.-t*14.+u.y*5.))*o;gl_FragColor=vec4(mix(c,vec3(1.4),pow(e,6.)*.5),1.);' + RA + '}'
  });
  const e = new T.Mesh(g, m), len = V(0, 1, 0);
  e.frustumCulled = false;
  e.renderOrder = 9;
  e.dat = (f, up = len, o = 1, t = 0) => {
    e.visible = o > .005;
    if (!e.visible)
      return;
    for (let i = 0; i <= n; i++) {
      const [p, k] = f(i / n), q = w * (k ?? 1);
      P.set([p.x - up.x * q, p.y - up.y * q, p.z - up.z * q, p.x + up.x * q, p.y + up.y * q, p.z + up.z * q], i * 6);
    }
    g.attributes.position.needsUpdate = true;
    m.uniforms.o.value = o;
    m.uniforms.t.value = t;
  };
  return e;
};
