// Hậu kỳ riêng của đêm hội cho máy khỏe: chỗ sáng gắt lóa ra xung quanh, chỉnh màu ấm, tối dần bốn góc.
// Máy yếu không dùng, đã có các chấm lóa trong kit.js thay thế.
import * as T from 'three';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';

export function dungLoa(R, {manh = .34, toa = .55, nguong = 1.9} = {}) {
  const rt = new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 4}), b = new UnrealBloomPass(new T.Vector2(4, 4), manh, toa, nguong), s = new T.Vector2();
  const q = new FullScreenQuad(new T.ShaderMaterial({uniforms: {C: {value: null}}, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D C;varying vec2 v;void main(){vec3 c=texture2D(C,v).rgb;vec2 q=v-.5;c*=1.-dot(q,q)*.75;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,1.10);g=mix(g,g*g*(3.-2.*g),.22);g+=vec3(.012,.004,.02)*(1.-l);gl_FragColor=vec4(clamp(g,0.,1.),1.);
#include <colorspace_fragment>
}`}));
  let nhe = 0, cu = null; // 0: viền răng cưa lọc bốn lần, quầng sáng tính ở nửa cỡ; 1: lọc hai lần, một phần tư cỡ; 2: không lọc, một phần tám cỡ
  return {b, nhe(v) { nhe = v; }, ve(scene, cam) {
    R.getDrawingBufferSize(s);
    if (cu !== nhe) { cu = nhe; rt.dispose(); rt.samples = [4, 2, 0][nhe]; rt.width = 0; }
    if (rt.width != s.x || rt.height != s.y) { rt.setSize(s.x, s.y); const k = nhe + 1; b.setSize(s.x >> k, s.y >> k); }
    R.setRenderTarget(rt); R.clear(); R.render(scene, cam);
    b.render(R, null, rt, 0, false);
    R.setRenderTarget(null);
    q.material.uniforms.C.value = rt.texture;
    q.render(R);
  }};
}
