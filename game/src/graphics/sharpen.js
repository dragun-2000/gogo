// Phóng to có làm nét: cảnh vẽ vào tấm nhỏ vừa sức máy, rồi một lượt tô đưa lên đúng số điểm ảnh của màn hình và làm rõ các mép.
// Trình duyệt tự kéo giãn thì cả hình nhòe; vẽ đủ điểm ảnh của màn 1920×1080 thì card phải tô gấp ba.
import * as T from 'three';

// Canvas khỏi khử răng cưa (tấm nhỏ đã làm rồi), đỡ bốn lần bộ nhớ của canvas. Gọi trước khi dựng bộ vẽ
// loc: ảnh vân nhìn nghiêng (mặt đường, tường dọc phố) được lọc tới chừng ấy mẫu, nét hơn hẳn mà card gần như không tốn thêm
export function canvasGon(loc) {
  const C = HTMLCanvasElement.prototype, goc = C.getContext;
  C.getContext = function (k, o) {
    if (k != 'webgl2')
      return goc.call(this, k, o);
    C.getContext = goc;
    const g = goc.call(this, k, {...o, antialias: false, depth: false, stencil: false}), dat = g?.texParameterf;
    if (g) g.texParameterf = (a, b, c) => dat.call(g, a, b, b == 0x84FE && c > 1 ? Math.max(c, loc) : c); // 0x84FE: TEXTURE_MAX_ANISOTROPY_EXT
    return g;
  };
}

// samples: số mẫu khử răng cưa. dep: máy tính, thêm bóng tiếp xúc ở khe góc, chân tường, chân người và quầng sáng nhẹ quanh chỗ chói.
// Điện thoại chỉ có làm nét và tối nhẹ bốn góc: không đọc độ sâu, không thêm lượt vẽ nào.
export function phongNet(R, samples = 4, dep = false) {
  const rt = new T.WebGLRenderTarget(4, 4, {samples, stencilBuffer: true, resolveDepthBuffer: dep, resolveStencilBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter}); // stencil: bóng nắng của người (sun-shadow.js)
  if (dep) rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, T.DepthStencilFormat);
  // để three.js chỉnh màu ngay trong mã tô như khi vẽ thẳng ra màn hình, khỏi cần ảnh 16 bit
  rt.isXRRenderTarget = true;
  rt.texture.colorSpace = T.SRGBColorSpace;
  rt.texture.internalFormat = 'RGBA8';
  const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const tam = () => new T.WebGLRenderTarget(4, 4, {depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter});
  const to = (fragmentShader, uniforms, defines = {}) => new T.ShaderMaterial({depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VS, fragmentShader, uniforms, defines});
  const e = {value: new T.Vector2()}, nf = {value: new T.Vector2()}, goc = {value: new T.Vector2()}, D = {value: rt.depthTexture || null}, ea = {value: new T.Vector2()}, eq = {value: new T.Vector2()};
  const ao = dep && tam(), ao2 = dep && tam(), q1 = dep && tam(), q2 = dep && tam();
  const Z = 'uniform sampler2D D;uniform vec2 nf;float Z(vec2 p){return nf.x*nf.y/(nf.y-texture2D(D,p).r*(nf.y-nf.x));}';
  // làm nét theo độ tương phản quanh điểm: chỗ đã gắt thì nhẹ tay, kẻo có viền trắng
  const m = to(`varying vec2 v;uniform sampler2D C,A,Q;uniform vec2 e,ea;${Z}
void main(){vec3 c=texture2D(C,v).rgb,a=texture2D(C,v+vec2(e.x,0.)).rgb,b=texture2D(C,v-vec2(e.x,0.)).rgb,d=texture2D(C,v+vec2(0.,e.y)).rgb,f=texture2D(C,v-vec2(0.,e.y)).rgb;
vec3 lo=min(c,min(min(a,b),min(d,f))),hi=max(c,max(max(a,b),max(d,f)));float l=min(lo.g,1.-hi.g),w=sqrt(clamp(l/max(hi.g,.01),0.,1.))*.19;
vec3 q=clamp((c-(a+b+d+f)*w)/(1.-4.*w),lo,hi);
#ifdef DEP
float z=Z(v);
if(z<95.){float s=0.,t=0.;for(int i=0;i<4;i++){vec2 p=v+(vec2(i&1,i>>1)-.5)*ea;float k=1./(.03+abs(Z(p)-z)/z*14.);s+=texture2D(A,p).r*k;t+=k;}
float o=mix(s/t,1.,smoothstep(45.,95.,z));q*=mix(vec3(.16,.20,.32),vec3(1.),o);}
vec3 g=texture2D(Q,v).rgb;q=1.-(1.-q)*(1.-g*.30);
#endif
vec2 k=v-.5;q*=1.-smoothstep(.16,.62,dot(k,k))*.42;gl_FragColor=vec4(q,1.);}`, {C: {value: rt.texture}, A: {value: ao2?.texture}, Q: {value: q2?.texture}, e, ea, D, nf});
  // bóng tiếp xúc: nhìn quanh mỗi điểm xem có mặt nào che không, vẽ nửa độ nét
  const mAo = dep && to(`varying vec2 v;uniform vec2 goc,ea;${Z}
vec3 W(vec2 p){float z=Z(p);return vec3((p*2.-1.)*goc*z,-z);}
void main(){vec3 p=W(v);float z=-p.z;if(z>95.){gl_FragColor=vec4(1.);return;}vec2 x=vec2(ea.x,0.),y=vec2(0.,ea.y);vec3 a=W(v+x)-p,b=p-W(v-x),c=W(v+y)-p,d=p-W(v-y),n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float o=0.,f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
for(int i=0;i<9;i++){float k=(float(i)+.5)/9.,r=mix(.07,1.25,k*k)*(1.+z*.014),t=f+float(i)*2.39996;vec3 q=W(v+vec2(cos(t),sin(t))*r*.5/(goc*z))-p;float l=length(q)+1e-4;o+=max(0.,dot(q,n)/l-.12-.002*z)*smoothstep(r*2.4,r*.6,l);}
gl_FragColor=vec4(vec3(clamp(1.-o/9.*2.1,0.,1.)),1.);}`, {D, nf, goc, ea});
  const mAoN = dep && to(`varying vec2 v;uniform sampler2D C;uniform vec2 ea;${Z}
void main(){float z=Z(v),s=0.,t=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 p=v+(vec2(i,j)+.5)*ea;float k=1./(.02+abs(Z(p)-z)/z*18.);s+=texture2D(C,p).r*k;t+=k;}gl_FragColor=vec4(vec3(s/t),1.);}`, {C: {value: ao.texture}, D, nf, ea});
  // quầng sáng: chỉ lấy chỗ gần cháy trắng (mặt trời, kim loại, đèn), nhòe ở một phần tám độ nét
  const mLoc = dep && to(`varying vec2 v;uniform sampler2D C;uniform vec2 eq;
void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 c=texture2D(C,v+(vec2(i&1,i>>1)-.5)*eq).rgb;s+=c*smoothstep(.80,1.,max(c.r,max(c.g,c.b)));}gl_FragColor=vec4(s*.25,1.);}`, {C: {value: rt.texture}, eq});
  const mNhoe = dep && to(`varying vec2 v;uniform sampler2D C;uniform vec2 h;
void main(){vec3 s=texture2D(C,v).rgb*.196;for(int i=1;i<5;i++){float k=float(i)*2.-.5;s+=(texture2D(C,v+h*k).rgb+texture2D(C,v-h*k).rgb)*(i==1?.175:i==2?.121:i==3?.071:.035);}gl_FragColor=vec4(s,1.);}`, {C: {value: null}, h: {value: new T.Vector2()}});
  if (dep) m.defines.DEP = 1;
  const s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  q.frustumCulled = false;
  s.add(q);
  const luot = (vl, ra) => { q.material = vl; R.setRenderTarget(ra); R.render(s, cam); };
  let bat = dep;
  return {
    rt,
    // tắt, mở phần đẹp thêm: máy đuối thì bỏ trước khi để hình nhòe
    get dep() { return bat; },
    set dep(x) {
      x = dep && x;
      if (x == bat) return;
      bat = x;
      x ? m.defines.DEP = 1 : delete m.defines.DEP;
      m.needsUpdate = true;
    },
    co(w, h) {
      rt.setSize(w, h);
      e.value.set(.75 / w, .75 / h);
      if (!dep) return;
      const a = Math.ceil(w / 2), b = Math.ceil(h / 2), c = Math.ceil(w / 8), d = Math.ceil(h / 8);
      ao.setSize(a, b);
      ao2.setSize(a, b);
      q1.setSize(c, d);
      q2.setSize(c, d);
      ea.value.set(1 / a, 1 / b);
      eq.value.set(1 / c, 1 / d);
    },
    ve(scene, c) {
      R.setRenderTarget(rt);
      R.render(scene, c);
      const k = [R.info.render.calls, R.info.render.triangles];
      if (bat) {
        nf.value.set(c.near, c.far);
        goc.value.set(1 / c.projectionMatrix.elements[0], 1 / c.projectionMatrix.elements[5]);
        luot(mAo, ao);
        luot(mAoN, ao2);
        luot(mLoc, q1);
        const u = mNhoe.uniforms;
        u.C.value = q1.texture; u.h.value.set(eq.value.x, 0);
        luot(mNhoe, q2);
        u.C.value = q2.texture; u.h.value.set(0, eq.value.y);
        luot(mNhoe, q1);
        m.uniforms.Q.value = q1.texture;
      }
      luot(m, null);
      return k;
    }
  };
}
