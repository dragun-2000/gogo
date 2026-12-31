// Chín góc máy của đêm hội và đạo diễn tự chọn: cắt cảnh theo ô nhạc, ai xem cũng thấy cùng một lượt cắt.
// Toạ độ theo khung sân khấu (place.js). Mỗi máy: t: giây của chương trình, c: người đang ở giữa sân khấu → [chỗ đặt, nhìn vào, góc mở].
import * as T from 'three';

const {sin, cos, PI, min, max, exp, abs, floor} = Math;
export const TEN_MAY = ['Toàn cảnh', 'Cận ca sĩ', 'Cần cẩu', 'Ray hông', 'Flycam', 'Hậu trường', 'Sát sân khấu', 'Khán giả', 'Quanh sàn tròn'];
const MAY = [
  t => [[-1.7 + 1.4 * sin(t * .07), 6 + .5 * sin(t * .05), 21.2 - 1.2 * sin(t * .06)], [-.2, 8.9, -9], 58],
  (t, c) => [[c.x * .7 + .9 + .8 * sin(t * .13), 2.95, c.z + 6.1 - .5 * sin(t * .09)], [c.x, 2.45, c.z], 32],
  t => [[8.8 * cos(t * .055), 7.6 + 1.3 * sin(t * .08), 4 + 1.6 * sin(t * .055)], [0, 4.1, -10.5], 54],
  t => [[-5, 2.6, -5.2 + 1.5 * sin(t * .1)], [1, 2.6, -11], 50],
  t => [[-3 + 9 * sin(t * .05), 24 + 2 * sin(t * .07), 62], [0, 15, -20], 52],
  t => [[2.6 * cos(t * .06) + .4, 5.2, -15.6], [-.3, 1.6, 6], 64],
  t => [[-2.4 + .7 * sin(t * .11), 1.95, -5.2], [.7, 3.7, -12], 62],
  t => [[1.6 + .8 * sin(t * .06), 3.1, 12.6 - .8 * sin(t * .05)], [0, 5.6, -10], 52],
  t => { const a = .75 * sin(t * .085) + .25; return [[5.8 * sin(a), 2.95, 5.8 * cos(a)], [-.1, 2.6, -1.5], 50]; }
];
// khổ dọc của điện thoại: đứng gần hơn, mở rộng hơn
const DOC = {
  0: t => [[-.3 + .8 * sin(t * .07), 5, 19], [-.1, 9.4, -9], 84],
  1: (t, c) => [[c.x * .7 + .9 + .5 * sin(t * .13), 3, c.z + 7.1], [c.x, 2.75, c.z], 44],
  2: t => [[7 * cos(t * .055), 7.4 + sin(t * .08), 6.5], [0, 5.4, -10.5], 76],
  7: t => [[-.2 + .6 * sin(t * .06), 3.6, 12.5], [0, 5.6, -10], 80]
};
// theo kiểu đoạn nhạc, máy nào thay phiên nhau
const PHIEN = {nghi: [0, 4, 7], dem: [0], hat: [1, 8, 3, 1, 0, 6, 1, 7], cao: [2, 0, 7, 8, 6, 4, 1, 2], nhe: [2, 7, 5, 3, 0, 6], no: [0, 0, 4, 7]};

export function gocMay(cam, cho, dan) {
  const e = new T.Vector3(), l = new T.Vector3(), n = new T.Vector3(), Y = new T.Vector3(0, 1, 0), c = {x: 0, z: 0};
  let tay = -1, dang = 0, yaw = 0, pitch = 0, phong = 1, keo = false, thaLuc = 0, moi = true;
  const tuChon = o => {
    if (o.k == 'nghi') return PHIEN.nghi[floor(o.nghi / 3.4) % 3];
    if (o.k == 'dem') return 0;
    const doan = o.bai.doan.indexOf(o.doan), nua = o.bai.nhip < 90 ? 2 : 4, i = floor((o.o - o.doan.p0 / 4) / nua); // cắt mỗi 4 ô, bài chậm mỗi 2 ô
    const L = PHIEN[o.k == 'no' ? 'no' : o.doan.hat ? 'hat' : o.luc > .85 ? 'cao' : 'nhe'];
    return L[(i + doan * 2 + o.i) % L.length];
  };
  return {
    get may() { return dang; },
    get tay() { return tay; },
    // -1: để đạo diễn chọn
    chon(i) { tay = i; yaw = pitch = 0; phong = 1; },
    keo(dx, dy) { keo = true; yaw = max(-1.1, min(1.1, yaw + dx)); pitch = max(-.5, min(.6, pitch + dy)); },
    tha() { keo = false; thaLuc = 1.6; },
    zoom(k) { phong = max(.45, min(1.25, phong * k)); },
    ve(o, dt) {
      const i = tay < 0 ? tuChon(o) : tay;
      if (i != dang) { dang = i; moi = true; if (tay < 0) yaw = pitch = 0; }
      const q = dan.chinh, r = q.x != null ? q : {x: 0, z: -9.4}, k = moi ? 1 : 1 - exp(-dt * 3); // máy theo người chính, đuổi từ từ
      c.x += (r.x - c.x) * k; c.z += (max(-12, r.z) - c.z) * k;
      moi = false;
      if (!keo && tay < 0 && (thaLuc -= dt) < 0) { const u = exp(-dt * 1.4); yaw *= u; pitch *= u; phong += (1 - phong) * (1 - u); }
      const doc = cam.aspect < .8, [p, v, f] = (doc && DOC[i] || MAY[i])(o.s, c);
      e.copy(cho.W(...p)); l.copy(cho.W(...v));
      if (yaw || pitch) {
        n.copy(l).sub(e);
        const xa = n.length(), g = Math.atan2(n.x, n.z) + yaw, h = max(-1.2, min(1.2, Math.asin(n.y / xa) + pitch));
        l.set(sin(g) * cos(h), sin(h), cos(g) * cos(h)).multiplyScalar(xa).add(e);
      }
      cam.position.copy(e);
      cam.up.copy(Y);
      cam.lookAt(l);
      cam.fov = min(88, f * (doc && !DOC[i] ? 1.32 : cam.aspect < 1.4 && !doc ? 1.12 : 1) * phong);
      cam.near = .3; cam.far = 12000;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
    }
  };
}
