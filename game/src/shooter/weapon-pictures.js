// Ảnh vũ khí cho thẻ đội và bảng thông tin: chụp thẳng từ hình 3D trong game nên luôn khớp với món đang cầm, khỏi vẽ tay và khỏi tải thêm.
import * as T from 'three';

// mon: {tên: lưới}; m: vật liệu chung. Trả về {tên: địa chỉ ảnh}. nhin: hướng đặt máy quay
export function chupMon(R, mon, m, {W = 384, H = 160, nhin = [0, .12, 1]} = {}) {
  const sc = new T.Scene(), cam = new T.OrthographicCamera(), den = new T.DirectionalLight('#fff', 9), rt = new T.WebGLRenderTarget(W, H, {samples: 4}), px = new Uint8Array(W * H * 4), ra = {};
  den.position.set(-.4, 1.2, 1);
  sc.add(den, new T.HemisphereLight('#dfe8ff', '#8a7a66', 2.4));
  const cu = {rt: R.getRenderTarget(), mau: R.getClearColor(new T.Color()), a: R.getClearAlpha(), bong: R.shadowMap.enabled, tu: R.shadowMap.needsUpdate};
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = W;
  c.height = H;
  R.setClearColor(0, 0);
  R.shadowMap.enabled = false;
  for (const k in mon) {
    const e = new T.Mesh(mon[k], m), b = new T.Box3().setFromBufferAttribute(mon[k].attributes.position), g = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3());
    const nua = Math.max(d.x / 2, d.z / 2, (d.y / 2) * W / H) * 1.04;
    Object.assign(cam, {left: -nua, right: nua, top: nua * H / W, bottom: -nua * H / W, near: .01, far: 20});
    cam.position.set(...nhin).normalize().multiplyScalar(5).add(g);
    cam.lookAt(g);
    cam.updateProjectionMatrix();
    sc.add(e);
    R.setRenderTarget(rt);
    R.clear();
    R.render(sc, cam);
    R.readRenderTargetPixels(rt, 0, 0, W, H, px);
    sc.remove(e);
    const a = x.createImageData(W, H);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const s = ((H - 1 - j) * W + i) * 4, t = (j * W + i) * 4, al = px[s + 3];
        for (let q = 0; q < 3; q++) { // ảnh vẽ ra tệp còn là màu tuyến tính, đã nhân độ trong
          const v = al ? Math.min(1, (px[s + q] / al) ** .72 * 1.15 + .02) : 0; // súng đen vẫn phải rõ hình trên nền tối
          a.data[t + q] = 255 * (v < .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
        }
        a.data[t + 3] = al;
      }
    x.putImageData(a, 0, 0);
    ra[k] = c.toDataURL('image/png');
  }
  R.setRenderTarget(cu.rt);
  R.setClearColor(cu.mau, cu.a);
  R.shadowMap.enabled = cu.bong;
  R.shadowMap.needsUpdate = cu.tu;
  rt.dispose();
  return ra;
}
