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

// samples: số mẫu khử răng cưa
export function phongNet(R, samples = 4) {
  const rt = new T.WebGLRenderTarget(4, 4, {samples, stencilBuffer: false, resolveDepthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter});
  // để three.js chỉnh màu ngay trong mã tô như khi vẽ thẳng ra màn hình, khỏi cần ảnh 16 bit
  rt.isXRRenderTarget = true;
  rt.texture.colorSpace = T.SRGBColorSpace;
  rt.texture.internalFormat = 'RGBA8';
  const e = {value: new T.Vector2()}, m = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false, uniforms: {C: {value: rt.texture}, e},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    // làm nét theo độ tương phản quanh điểm: chỗ đã gắt thì nhẹ tay, kẻo có viền trắng
    fragmentShader: `varying vec2 v;uniform sampler2D C;uniform vec2 e;
void main(){vec3 c=texture2D(C,v).rgb,a=texture2D(C,v+vec2(e.x,0.)).rgb,b=texture2D(C,v-vec2(e.x,0.)).rgb,d=texture2D(C,v+vec2(0.,e.y)).rgb,f=texture2D(C,v-vec2(0.,e.y)).rgb;
vec3 lo=min(c,min(min(a,b),min(d,f))),hi=max(c,max(max(a,b),max(d,f)));float l=min(lo.g,1.-hi.g),w=sqrt(clamp(l/max(hi.g,.01),0.,1.))*.19;
vec3 q=(c-(a+b+d+f)*w)/(1.-4.*w);gl_FragColor=vec4(clamp(q,lo,hi),1.);}`
  });
  const s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  q.frustumCulled = false;
  s.add(q);
  return {
    rt,
    co(w, h) {
      rt.setSize(w, h);
      e.value.set(.75 / w, .75 / h);
    },
    ve(scene, c) {
      R.setRenderTarget(rt);
      R.render(scene, c);
      const k = [R.info.render.calls, R.info.render.triangles];
      R.setRenderTarget(null);
      R.render(s, cam);
      return k;
    }
  };
}
