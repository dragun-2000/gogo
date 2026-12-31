// Mặt sàn đen bóng: soi ngược cả sân khấu, vân trống đồng sáng theo nhịp, vệt đèn chạy dọc đường băng.
// Máy khỏe soi thật (vẽ thêm một lần từ dưới lên), máy yếu chỉ có vệt sáng vẽ bằng công thức.
import * as T from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {SUC} from '../graphics/device.js';

export function dungSan(cha, U, SAN) {
  const {cao, x: X, z0, z1, bang, tron} = SAN;
  const V2 = (x, z) => new T.Vector2(x, -z), s = new T.Shape();
  s.moveTo(-X, -z0); s.lineTo(-X, -z1); s.lineTo(-bang, -z1);
  const a0 = Math.asin(bang / tron);
  for (let i = 0; i <= 64; i++) { const a = -(Math.PI - a0) + i / 64 * 2 * (Math.PI - a0), q = V2(Math.sin(a) * tron, Math.cos(a) * tron); s.lineTo(q.x, q.y); }
  s.lineTo(bang, -z1); s.lineTo(X, -z1); s.lineTo(X, -z0);
  const g = new T.ShapeGeometry(s), soi = SUC == 0;
  const vs = `${soi ? 'uniform mat4 textureMatrix;varying vec4 vT;' : ''}varying vec3 w,e;void main(){w=vec3(position.x,0.,-position.y);vec3 k=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;e=vec3(k.x,k.z,-k.y);${soi ? 'vT=textureMatrix*vec4(position,1.);' : ''}gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const VET = 'float xa=smoothstep(7.,-1.,w.z+19.)*.5+.12;k+=mix(b,c,.5+.5*sin(w.x*.6+p*.8))*f*xa*(.35+nen.y*.7)*sang;'; // không soi: vệt sáng vẽ bằng công thức
  const fs = `uniform float p,sang,t;uniform vec3 a,b,c;uniform vec2 nen;uniform sampler2D D;${soi ? 'uniform sampler2D tDiffuse;uniform vec3 color;uniform float guong;varying vec4 vT;' : ''}varying vec3 w,e;
void main(){float day=smoothstep(-3.6,-2.8,w.z);vec2 q=mix((w.xz-vec2(0.,-12.2))/4.3,w.xz/${tron.toFixed(2)},step(-3.2,w.z));float r=length(q),g=t*.12;mat2 R=mat2(cos(g),-sin(g),sin(g),cos(g));float h=r<1.?texture2D(D,R*q*.5+.5).a:0.;
float song=pow(.5+.5*cos((r-fract(p)*1.3)*6.),4.)*(1.-fract(p));vec3 m=mix(a,b,clamp(r,0.,1.)),k=vec3(.012,.009,.015)+m*h*(.22+1.1*song+nen.x*.8)*sang;
vec2 o=abs(fract(w.xz)-.5);k*=1.-.5*step(.485,max(o.x,o.y));
vec3 v=normalize(w-e);float f=pow(1.-abs(v.y),3.);
${soi ? `if(guong>.5){vec2 T=vT.xy/vT.w;vec3 s=vec3(0.);float tw=0.;for(int i=0;i<9;i++){float y=float(i)-4.;float gw=exp(-y*y*.12);s+=texture2D(tDiffuse,T+vec2(sin(w.x*9.+y)*.0012,y*.0042)).rgb*gw;tw+=gw;}s/=tw;s=s/(1.+dot(s,vec3(.33))*.55);k+=s*(.20+.62*f);}else{${VET}}` : VET}
if(w.z<-2.3&&abs(w.x)<${bang.toFixed(2)}&&w.z>${z1.toFixed(1)}){float n=pow(.5+.5*sin(w.z*2.4+p*6.2832),8.),l=smoothstep(.10,.03,abs(abs(w.x)-.95));k+=mix(a,b,.6)*(n*.25+l*(.5+1.6*n))*sang;}
gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
  let e;
  if (soi) {
    e = new Reflector(g, {textureWidth: 896, textureHeight: 504, clipBias: .002, multisample: 0, shader: {name: 'san', uniforms: {guong: {value: 1}, color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null}, ...Object.fromEntries(['p', 'sang', 't', 'a', 'b', 'c', 'nen', 'D'].map(k => [k, {value: null}]))}, vertexShader: vs, fragmentShader: fs}});
    for (const k of ['p', 'sang', 't', 'a', 'b', 'c', 'nen', 'D']) e.material.uniforms[k] = U[k];
    // soi cách một hình; e.soi = 0 thì thôi hẳn. Ảnh và ma trận cùng nằm trong onBeforeRender nên bỏ cả hàm thì hai thứ vẫn khớp nhau
    const ve = e.onBeforeRender;
    let hinh = 0;
    e.soi = 1;
    e.onBeforeRender = (...q) => { e.material.uniforms.guong.value = e.soi; if (e.soi && !(hinh++ % e.cach)) ve.apply(e, q); };
    e.cach = 2;
  } else e = new T.Mesh(g, new T.ShaderMaterial({uniforms: U, vertexShader: vs, fragmentShader: fs}));
  e.rotation.x = -Math.PI / 2;
  e.position.y = cao - .05;
  cha.add(e);
  return e;
}
