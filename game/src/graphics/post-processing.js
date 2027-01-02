// Vẽ khung hình: bóng tiếp xúc, chỉnh màu, tự giảm độ nét
import * as T from 'three';
import {SUC} from './device.js';


const NAP_MOI_DOT = [24e6, 16e6, 6e6][SUC]; // byte mỗi đợt đưa lên card đồ họa

export function hauKy(dh) {
  const {HQ, capNhat, R} = dh;

  // ---- ảnh hậu kỳ: bóng tiếp xúc + chỉnh màu
  const qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const qg = new T.PlaneGeometry(2, 2);
  const mk = (f, u, o = {}) => new T.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: f,
    depthTest: false,
    depthWrite: false,
    ...o
  });
  // 32 bit mỗi điểm ảnh thay vì 64, đỡ một nửa băng thông của card; hình lệch nhiều nhất 2 trên 255. Máy không có thì dùng kiểu cũ
  const gon = R.extensions.has('EXT_color_buffer_float') ? {type: T.UnsignedInt101111Type, format: T.RGBFormat} : {type: T.HalfFloatType};
  const rt = new T.WebGLRenderTarget(4, 4, {...gon, samples: HQ ? 4 : 2, depthTexture: new T.DepthTexture(4, 4)});
  const ao = new T.WebGLRenderTarget(4, 4, {minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false});
  const PU = {
    D: {value: rt.depthTexture}, I: {value: new T.Matrix4()}, P: {value: new T.Matrix4()},
    r: {value: new T.Vector2()}, nf: {value: new T.Vector2()}
  };
  const DZ = 'uniform sampler2D D;uniform vec2 nf;float Z(vec2 p){float d=texture2D(D,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}';

  const aoM = mk(
    `#define NS ${HQ ? 14 : 7}
varying vec2 v;uniform vec2 r;uniform mat4 I,P;${DZ}
vec3 W(vec2 p){float z=Z(p);vec4 q=I*vec4(p*2.-1.,1.,1.);return q.xyz/q.w*(-z/(q.z/q.w));}
void main(){vec3 p=W(v);float z=-p.z;if(z>230.){gl_FragColor=vec4(1.);return;}vec2 e=1./r;vec3 a=W(v+vec2(e.x,0.))-p,b=p-W(v-vec2(e.x,0.)),c=W(v+vec2(0.,e.y))-p,d=p-W(v-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));float o=0.,f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
for(int i=0;i<NS;i++){float k=(float(i)+.5)/float(NS),R=mix(.12,1.7,k*k)*(1.+z*.012),t=f+float(i)*2.39996;vec2 s=v+vec2(cos(t),sin(t))*R*P[1][1]*.5/z*vec2(r.y/r.x,1.);vec3 q=W(s)-p;float l=length(q);o+=max(0.,dot(q,n)/l-.10)*smoothstep(R*2.2,R*.6,l);}
gl_FragColor=vec4(vec3(clamp(1.-o/float(NS)*1.75,0.,1.)),1.);}`,
    PU
  );

  const hkM = mk(
    `varying vec2 v;uniform sampler2D C,A;uniform vec2 ar;uniform float on;${DZ}
void main(){vec3 c=texture2D(C,v).rgb;float z=Z(v),s=0.,w=0.;if(on>.5&&z<230.){for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 p=v+(vec2(float(i),float(j))+.5)/ar;float k=1./(.02+abs(Z(p)-z)/z*18.);s+=texture2D(A,p).r*k;w+=k;}float a=mix(s/w,1.,smoothstep(120.,230.,z));c*=mix(vec3(1.),vec3(a,a*a*.12+a*.88,a*a*.2+a*.8),.92);}
vec2 q=v-.5;c*=1.-dot(q,q)*.22;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));float u=1.-clamp(max(g.r,max(g.g,g.b))-min(g.r,min(g.g,g.b)),0.,1.);g=mix(vec3(l),g,1.04+.16*u);g*=mix(vec3(.96,.99,1.05),vec3(1.035,1.01,.965),smoothstep(.12,.7,l));g=mix(g,g*g*(3.-2.*g),.24);gl_FragColor=vec4(clamp(g,0.,1.),1.);
#include <colorspace_fragment>
}`,
    {...PU, C: {value: rt.texture}, A: {value: ao.texture}, ar: {value: new T.Vector2()}, on: {value: 1}}
  );

  const qm = new T.Mesh(qg, aoM);
  const qs = new T.Scene();
  qm.frustumCulled = false;
  qs.add(qm);
  const sz = new T.Vector2();
  dh.W0 = 0;
  dh.H0 = 0;
  dh.pt = 0;
  dh.cham = 0;
  dh.muc = 0;

  // HET.san = {scene, cam}: vẽ một cảnh khác thay cho cảnh đường chạy (màn chọn tướng)
  const HET = () => {
    const scene = HET.san?.scene || dh.scene, cam = HET.san?.cam || dh.cam;
    const f = !HET.san && capNhat(HET.ep);
    if (!HET.san)
      HET.ep = 0;
    if (HET.loa && !HET.san) { // đêm hội Tết vẽ theo cách riêng (concert/bloom.js)
      if (f)
        R.shadowMap.needsUpdate = true;
      return HET.loa(scene, cam);
    }
    if (HET.nhe) {
      if (HET.net) // bộ vẽ nhẹ: phóng to có làm nét (sharpen.js)
        return [HET.calls, HET.tri] = HET.net.ve(scene, cam);
      R.setRenderTarget(null);
      R.render(scene, cam);
      HET.calls = R.info.render.calls;
      HET.tri = R.info.render.triangles;
      return;
    }
    if (f)
      R.shadowMap.needsUpdate = true;
    R.getDrawingBufferSize(sz);
    if (sz.x != dh.W0 || sz.y != dh.H0) {
      dh.W0 = sz.x;
      dh.H0 = sz.y;
      rt.setSize(dh.W0, dh.H0);
      ao.setSize(dh.W0 >> 1, dh.H0 >> 1);
      PU.r.value.set(dh.W0 >> 1, dh.H0 >> 1);
      hkM.uniforms.ar.value.set(dh.W0 >> 1, dh.H0 >> 1);
    }
    cam.updateMatrixWorld();
    PU.I.value.copy(cam.projectionMatrixInverse);
    PU.P.value.copy(cam.projectionMatrix);
    PU.nf.value.set(cam.near, cam.far);
    R.setRenderTarget(rt);
    R.render(scene, cam);
    const i = R.info.render.calls, t = R.info.render.triangles, sh = R.shadowMap.enabled;
    R.shadowMap.enabled = false;
    if (hkM.uniforms.on.value > .5) {
      qm.material = aoM;
      R.setRenderTarget(ao);
      R.render(qs, qc);
    }
    qm.material = hkM;
    R.setRenderTarget(null);
    R.render(qs, qc);
    R.shadowMap.enabled = sh;
    HET.calls = i;
    HET.tri = t;
    // máy yếu: giảm dần độ nét để vẫn chạy mượt
    const n = performance.now(), d = n - dh.pt;
    dh.pt = n;
    if (!HQ && !HET.tay && d < 220) {
      dh.cham = dh.cham * .97 + d * .03;
      if (dh.cham > 29 && dh.muc < 4) {
        dh.muc++;
        dh.cham = 20;
        if (dh.muc == 1)
          R.setPixelRatio(Math.min(R.getPixelRatio(), .9));
        else if (dh.muc == 2)
          hkM.uniforms.on.value = 0;
        else
          R.setPixelRatio(dh.muc == 3 ? .78 : .66);
        R.setSize(innerWidth, innerHeight);
      }
    }
  };

  // Nhờ card đồ họa biên dịch mọi kiểu vật liệu của cảnh cùng lúc, trong khi màn tải vẫn chạy.
  // Không làm trước thì khung hình đầu phải chờ từng kiểu một, trang đứng hình vài giây.
  // Máy ít bộ nhớ: bỏ vân nổi (màn nhỏ không thấy, mà tốn thêm một tấm ảnh và một kiểu vật liệu), biên dịch mỗi lượt vài kiểu
  const tungNhom = async () => {
    const co = new Map();
    dh.scene.traverse(e => {
      for (const m of [].concat(e.material || [])) {
        if (m.normalMap)
          m.normalMap = null;
        co.has(m) || co.set(m, e);
      }
    });
    const L = [...new Set(co.values())];
    while (L.length) {
      R.setRenderTarget(HET.nhe ? null : rt);
      const cho = L.splice(0, 6).map(e => R.compileAsync(e, dh.cam, dh.scene));
      R.setRenderTarget(null);
      await Promise.all(cho);
    }
  };
  HET.bienDich = () => {
    capNhat(1);
    R.setRenderTarget(HET.nhe && !HET.loa ? null : rt);
    const xong = SUC > 1 ? tungNhom() : R.compileAsync(dh.scene, dh.cam);
    R.setRenderTarget(null);
    HET.ep = 1;
    return Promise.race([xong, new Promise(r => setTimeout(r, 20000))]);
  };

  // Đưa lưới và ảnh của cảnh lên card đồ họa từng đợt nhỏ. Dồn hết vào khung hình đầu thì bộ nhớ vọt lên gấp ba,
  // máy yếu mất luôn bộ vẽ 3D (trình duyệt còn chặn không cho trang mở lại), máy khỏe cũng đứng hình một nhịp.
  HET.napDan = async () => {
    const {scene, cam} = dh, gl = R.getContext(), an = [], L = [];
    scene.traverse(e => {
      if (!e.geometry)
        return;
      an.push([e, e.visible, e.frustumCulled]);
      if (!e.isInstancedMesh && !e.isSkinnedMesh && !e.isSprite)
        L.push(e);
      e.visible = false;
      e.frustumCulled = false;
    });
    const nang = e => {
      let n = 0;
      for (const k in e.geometry.attributes)
        n += e.geometry.attributes[k].array?.byteLength || 0;
      for (const m of [].concat(e.material))
        for (const k of ['map', 'normalMap', 'alphaMap', 'emissiveMap'])
          n += (m[k]?.image?.width || 0) * (m[k]?.image?.height || 0) * 4;
      return n;
    };
    const bong = R.shadowMap.needsUpdate;
    R.shadowMap.needsUpdate = false;
    R.setRenderTarget(HET.nhe ? null : rt);
    if (HET.nhe)
      R.setViewport(0, 0, 1, 1); // màn tải đang che, chỉ cần chép dữ liệu chứ không cần vẽ ra hình
    for (let i = 0; i < L.length;) {
      const dot = [];
      for (let n = 0; i < L.length && n < NAP_MOI_DOT && dot.length < 400; i++) {
        n += nang(L[i]);
        L[i].visible = true;
        dot.push(L[i]);
      }
      R.render(scene, cam);
      gl.finish(); // chờ chép xong để trình duyệt thả bản trung gian
      for (const e of dot)
        e.visible = false;
      await new Promise(r => setTimeout(r));
    }
    R.setRenderTarget(null);
    if (HET.nhe)
      R.setViewport(0, 0, innerWidth, innerHeight);
    R.shadowMap.needsUpdate = bong;
    for (const [e, v, f] of an) {
      e.visible = v;
      e.frustumCulled ||= f; // khối xã vừa lên card tự bật lại (village/baked/load.js): đừng tắt mất
    }
  };

  Object.assign(dh, {rt, hkM, HET});
}
