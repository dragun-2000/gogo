// Nhà khu trung tâm lên đèn ban đêm: ô cửa sổ sáng gắn trên tường thật (windows.json do tools/concert/find-windows.mjs dò ra),
// và gian hàng, phòng khách mặt phố sáng đèn bên trong. Ban ngày trả lại đúng số cũ.
import * as T from 'three';
import CUA from './windows.json';

const bam = (i, k) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };
const KINH = v => !v.emissiveMap && v.roughness < .13 && v.metalness < .6 && v.envMapIntensity > 1.2 && !v.emissive.getHex(); // kính cửa sổ, cửa hàng
const SANG = [['#ffc163', '#ff8a2e'], ['#ffd58a', '#ffa143'], ['#ffb14f', '#ff7a2a'], ['#fff0cf', '#ffc98a'], ['#ff9d5c', '#ff5a3c'], ['#cfe6ff', '#8fb8ff']];

export function dungNha(cha, scene) {
  const nhom = new T.Group(), n = CUA.length, xaNhat = Math.max(...CUA.map(q => Math.hypot(q[0], q[2])), 1);
  nhom.rotation.y = -cha.rotation.y; // số trong tệp theo hướng của xã, gốc ở tâm sân khấu
  cha.add(nhom);
  const g = new T.InstancedBufferGeometry(), o = new T.PlaneGeometry(2, 2), cho_ = new Float32Array(n * 4), huong = new Float32Array(n * 4), a = new Float32Array(n * 3), b = new Float32Array(n * 3), c = new T.Color();
  g.index = o.index; g.setAttribute('position', o.attributes.position);
  CUA.forEach(([x, y, z, nx, nz], i) => {
    const s = SANG[bam(i, 1) < .9 ? bam(i, 2) * 5 | 0 : 5], l = Math.hypot(nx, nz);
    cho_.set([x + nx / l * .05, y, z + nz / l * .05, Math.hypot(x, z) / xaNhat], i * 4);
    huong.set([nx / l, nz / l, .9 + .22 * bam(i, 3), bam(i, 4)], i * 4);
    c.set(s[0]).toArray(a, i * 3); c.set(s[1]).toArray(b, i * 3);
  });
  g.setAttribute('cho', new T.InstancedBufferAttribute(cho_, 4)); g.setAttribute('huong', new T.InstancedBufferAttribute(huong, 4));
  g.setAttribute('c1', new T.InstancedBufferAttribute(a, 3)); g.setAttribute('c2', new T.InstancedBufferAttribute(b, 3)); g.instanceCount = n;
  // tấm vẽ rộng gấp ba ô cửa: giữa là cửa, quanh là quầng sáng hắt lên tường. Trộn kiểu nhân sẵn: cửa che tường, quầng thì cộng thêm
  const m = new T.ShaderMaterial({transparent: true, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: {k: {value: 1}},
    vertexShader: `attribute vec4 cho,huong;attribute vec3 c1,c2;uniform float k;varying vec2 v;varying vec3 a,b;varying float s,h;void main(){vec2 w=vec2(.55,.65)*huong.z;v=position.xy*3.*w;a=c1;b=c2;h=huong.w;s=smoothstep(cho.w*.75+h*.2,cho.w*.75+h*.2+.05,k);
vec3 p=cho.xyz+vec3(huong.y,0.,-huong.x)*v.x+vec3(0.,v.y,0.);v/=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 v;varying vec3 a,b;varying float s,h;
float khung(float x,float r){return smoothstep(r,r-.03,abs(x));}
void main(){vec2 q=abs(v);float trong=step(max(q.x,q.y),1.);vec3 c;float al=0.;
if(trong>.5){float vien=max(q.x,q.y),giua=max(khung(v.x,.05),h<.6?khung(v.y-.34,.045):khung(abs(v.y)-.36,.04));
float den=exp(-1.6*length(v-vec2(0.,.55)));c=mix(b*.62,a*1.25,clamp(den*1.5+.15,0.,1.));
float rem=smoothstep(.42+.10*sin(v.y*2.+h*6.),.60,q.x)*step(.2,h);c=mix(c,mix(b,a,.35)*(.62+.24*sin(v.x*46.)),rem*.75);
if(h>.55&&h<.8)c*=1.-.72*smoothstep(.02,-.02,length((v-vec2((h-.67)*3.,-.95))*vec2(1.,.72))-.42)*.8-.55*smoothstep(.02,-.02,length(v-vec2((h-.67)*3.,-.36))-.19);
if(h>=.8)c*=1.-.6*smoothstep(.0,-.05,v.y+.72+.12*sin(v.x*17.+h*40.)*sin(v.x*7.));
c=mix(c,vec3(.085,.045,.02),max(giua,smoothstep(.90,.93,vien)));c*=s;al=.35+.65*s;if(s<.01)al=0.;}
else{vec2 d=max(q-1.,0.);float l=exp(-2.6*length(d))*smoothstep(3.,1.6,max(q.x,q.y));c=b*l*.30*s;c*=v.y<0.?1.25:1.;}
gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.a=al;}`});
  const e = new T.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 2; nhom.add(e);

  // gian hàng mặt phố: vật liệu có sẵn ảnh bên trong, ban ngày chỉ hửng nhẹ (graphics/building-materials.js)
  const hang = new Map();
  let k = 0;
  const dat = () => { for (const [v, q] of hang) if (q.kinh) v.emissive.set(k ? '#ff9f45' : q.mau).multiplyScalar(k || 1), v.emissiveIntensity = k ? .55 : q.cu; else v.emissiveIntensity = k ? q.cu + (1.7 - q.cu) * k : q.cu; };
  const tim = () => {
    for (const q of scene.children) if (q !== cha) q.traverse(e => { for (const v of [].concat(e.material || [])) if (v.isMeshStandardMaterial && !v.transparent && !hang.has(v)) {
      if (v.emissiveMap && v.map && v.emissiveIntensity < .2) hang.set(v, {cu: v.emissiveIntensity});
      else if (KINH(v)) hang.set(v, {kinh: 1, cu: v.emissiveIntensity, mau: v.emissive.clone()});
    } });
    dat();
  };
  return {tim, so: n, get hang() { return hang.size; }, sang(v) { k = v; m.uniforms.k.value = v * 1.02; dat(); if (!v) hang.clear(); }};
}
