// Góc nhìn nhập vai: hai tay và khẩu súng trước mắt. Lấy đúng tay áo, găng của nhân vật (lọc từ lưới của họ) nên chạy, giật,
// thay đạn, đổi súng, ném bom đều dùng lại động tác trong fighter-model.js.
import * as T from 'three';
import {DauSi} from './fighter-model.js';
import {hinhSung} from './gun-models.js';

const TAY = new Set([5, 6, 7, 9, 10, 11]); // xương bắp tay, cẳng tay, bàn tay hai bên
const TO = 3; // phóng to và đẩy ra xa cùng một lượng: nhìn y như cũ mà không bị cắt vì đứng quá sát máy quay

const chiTay = g => {
  const J = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, I = g.index.array, L = [];
  const tay = v => { let s = 0; for (let k = 0; k < 4; k++) if (TAY.has(J[v * 4 + k])) s += W[v * 4 + k]; return s > 150; };
  for (let i = 0; i < I.length; i += 3)
    if (tay(I[i]) && tay(I[i + 1]) && tay(I[i + 2]))
      L.push(I[i], I[i + 1], I[i + 2]);
  const o = new T.BufferGeometry();
  for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
  o.setIndex(new T.BufferAttribute(Uint16Array.from(L), 1));
  return o;
};

export function tayCam({kho, cam, R, scene}) {
  scene.add(cam); // để tay đi theo máy quay
  const gl = R.getContext(), co = {}, goc = new T.Group();
  goc.rotation.y = Math.PI; // nhân vật nhìn về +z, máy quay nhìn về -z
  goc.scale.setScalar(TO);
  cam.add(goc);
  let h = null, lac = 0, nhun = 0, cu = 0;
  // luôn nằm trước cảnh: súng không chọc vào tường khi đứng sát
  const truoc = () => gl.depthRange(0, .04), sau = () => gl.depthRange(0, 1);
  const lay = loai => {
    if (!co[loai]) {
      const e = co[loai] = new DauSi({...kho, [loai]: {...kho[loai], g: chiTay(kho[loai].g)}}, loai);
      e.root.traverse(o => {
        if (!o.isMesh) return;
        o.renderOrder = -1;
        o.onBeforeRender = truoc;
        o.onAfterRender = sau;
      });
      goc.add(e.root);
    }
    for (const k in co) co[k].root.visible = k == loai;
    return co[loai];
  };
  return {
    lay,
    get nong() { return h && goc.visible ? h.root.localToWorld(h.nong.clone()) : null; },
    an() { goc.visible = false; },
    // ngam 0..1: đưa súng vào giữa mắt
    ve(dt, r, ngam) {
      h = lay(r.loai);
      goc.visible = true;
      h.sungDai(hinhSung(r));
      h.chon(r.cam);
      for (const k of ['dai', 'ngan', 'bom']) h.vk[k].visible = h.vk[k].parent == h.root; // món đang đeo thì ở ngoài tầm mắt
      h.dang({dt, vz: 0, vx: 0, pitch: 0, h: 0, giat: Math.max(0, r.giat), nap: Math.max(r.nap, r.tiem), nem: r.nem, chet: -1, bom: false, cui: 0});
      if (h.tayBom) h.vk.bom.visible = true;
      const v = Math.hypot(r.vx, r.vz), chay = Math.min(1, v / 5) * (1 - ngam);
      nhun += dt * (4 + v * 1.5);
      lac += (Math.max(-.05, Math.min(.05, Math.atan2(Math.sin(r.yaw - cu), Math.cos(r.yaw - cu)) * 1.2)) - lac) * Math.min(1, dt * 9);
      cu = r.yaw;
      const dai = r.cam == 'dai', vai = dai && r.sung == 'hoa-tien', x = vai ? .065 : dai ? .035 : .06, y = vai ? -.035 + .015 * ngam : dai ? .035 : -.03, z = vai ? -.16 : dai ? .10 : .0; // vai: ống phóng to, để thấp và đẩy ra xa cho khỏi che màn hình
      goc.position.set(
        (x * (vai ? 1 - .5 * ngam : 1) + (dai ? -.153 : -.105) * ngam + lac + Math.sin(nhun) * .010 * chay) * TO,
        (-1.615 + y + (dai ? .055 : .10) * ngam + Math.abs(Math.cos(nhun)) * .012 * chay - Math.max(0, r.h > .05 ? .02 : 0)) * TO,
        (z - r.giat * .015) * TO);
    }
  };
}
