// Góc nhìn nhập vai: hai tay và quả còn trước mắt. Lấy đúng tay áo, bàn tay của nhân vật (lọc từ lưới của họ) nên tụ lực, ném, bắt, dựng khiên
// đều dùng lại động tác trong fighter.js (bộ dáng DANG_MAT).
import * as T from 'three';
import {NguoiNem, dangNguoi} from './fighter.js';

const TAY = new Set([5, 6, 7, 9, 10, 11]); // xương bắp tay, cẳng tay, bàn tay hai bên
const XA = .13; // bàn tay chibi to: đẩy tay ra trước bấy nhiêu mét cho khỏi choán màn hình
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

const tayRieng = g => { const t = chiTay(g); return {g: t, thua: t}; }; // tay ở sát mắt: luôn dùng lưới đầy đủ

export function tayCam({kho, cam, R, scene}) {
  scene.add(cam); // để tay đi theo máy quay
  const gl = R.getContext(), co = {}, goc = new T.Group();
  goc.rotation.y = Math.PI; // nhân vật nhìn về +z, máy quay nhìn về -z
  goc.scale.setScalar(TO);
  cam.add(goc);
  let h = null, lac = 0, nhun = 0, cu = 0;
  // luôn nằm trước cảnh: tay không chọc vào tường khi đứng sát
  const truoc = () => gl.depthRange(0, .04), sau = () => gl.depthRange(0, 1);
  const lay = ai => {
    if (!co[ai]) {
      const e = co[ai] = new NguoiNem({...kho, [ai]: {...kho[ai], ...tayRieng(kho[ai].g)}}, ai);
      e.root.traverse(o => {
        if (!o.isMesh) return;
        o.renderOrder = -1;
        o.onBeforeRender = truoc;
        o.onAfterRender = sau;
      });
      goc.add(e.root);
    }
    for (const k in co) co[k].root.visible = k == ai;
    return co[ai];
  };
  return {
    lay,
    an() { goc.visible = false; },
    ve(dt, r) {
      h = lay(dangNguoi(r));
      const c = kho.qua[r.loai];
      if (h.qua.geometry != c.g) Object.assign(h.qua, {geometry: c.g, material: c.m}); // quả còn theo màu đội
      goc.visible = true;
      goc.scale.setScalar(TO / h.d.tayK); // tay ngắn hơn thì phóng cho vừa khung nhìn
      h.dang({dt, vz: 0, vx: 0, pitch: 0, h: 0, giat: r.giat, nap: r.nap, luc: r.luc, bat: r.bat, khien: r.khien, da: r.da?.c.k, chet: -1, dan: r.dan, cui: 0, mat: true});
      const v = Math.hypot(r.vx, r.vz), chay = Math.min(1, v / 5);
      nhun += dt * (4 + v * 1.5);
      lac += (Math.max(-.05, Math.min(.05, Math.atan2(Math.sin(r.yaw - cu), Math.cos(r.yaw - cu)) * 1.2)) - lac) * Math.min(1, dt * 9);
      cu = r.yaw;
      goc.position.set((lac + Math.sin(nhun) * .012 * chay) * TO, (-.168 - h.d.vai / h.d.tayK + Math.abs(Math.cos(nhun)) * .014 * chay - (r.h > .05 ? .02 : 0)) * TO, -XA * TO);
    }
  };
}
