// Chi tiết nhỏ cho dãy phố trung tâm: thứ gắn trên nhà (bồn nước, cục nóng, công tơ, ống thoát nước, đèn), hàng bày trước cửa theo nghề,
// và ven đường (cỏ mép đường, dây cờ, thùng rác, lá rụng). Đều là khối nhỏ gộp chung, ở xa thì distance-culling.js tự bỏ.
import * as T from 'three';
import {NOI_XA} from '../../village/region/places.js';
import {choPho, trongSan} from './street-fronts.js';

const rand = (a, b, k) => Math.abs(Math.sin(a * 12.9898 + b * 78.233 + k * 37.719) * 43758.5453) % 1; // ngẫu nhiên riêng, không làm cây cối đổi chỗ
const PAINT = ['#b8402f', '#2f6a9a', '#3f7f5a', '#d9a32c', '#e8e0cc', '#8a4a6e'];

export function houseDetails(canh) {
  const {M, DP, add, box, cyl, chau, bonN, mat, dark} = canh;
  const lamp = M('#fffbe8', {emissive: '#fff3c8', emissiveIntensity: .7}), steel = '#8d9296', plastic = '#dfe3e2';

  const outdoorUnit = (g, x, y, z) => { // cục nóng điều hòa
    box(g, .8, .55, .3, plastic, x, y, z + .2);
    add(g, new T.CylinderGeometry(.2, .2, .02, 14), '#4a4d4f', x - .12, y + .28, z + .36, {r: [Math.PI / 2, 0, 0], c: false});
    for (const k of [-.3, .3]) box(g, .04, .05, .36, steel, x + k, y - .05, z + .16);
    cyl(g, .02, 1.1, '#e8e4d8', x + .44, y - 1, z + .05, {n: 5});
  };
  const crate = (g, x, y, z, c) => {
    box(g, .5, .05, .36, c, x, y, z);
    for (const k of [-.165, .165]) box(g, .5, .22, .03, c, x, y + .04, z + k);
    for (const k of [-.235, .235]) box(g, .03, .22, .33, c, x + k, y + .04, z);
  };
  const stool = (g, x, z, c) => {
    cyl(g, .13, .03, c, x, .28, z, {n: 8});
    cyl(g, .15, .28, c, x, 0, z, {n: 8, r1: .1});
  };
  const broom = (g, x, z) => {
    add(g, new T.CylinderGeometry(.014, .014, 1.1, 5), '#b98f5a', x, .72, z + .06, {r: [-.12, 0, .1]});
    add(g, new T.ConeGeometry(.13, .32, 7), '#a5803f', x + .06, .17, z + .12);
  };

  // hàng bày trước cửa: mỗi nghề một bộ, đặt sát chân cột để chừa lối vào. x, z: gốc; k: hướng vào giữa nhà
  const GOODS = {
    grocery(g, x, z, k, r) {
      for (let i = 0; i < 3; i++) {
        crate(g, x + k * i * .56, .3, z, PAINT[(i + r * 9 | 0) % 6]);
        for (let j = 0; j < 5; j++) add(g, new T.IcosahedronGeometry(.085, 1), ['#d9822b', '#c8402f', '#7fa33a', '#e0c04a'][(i + (r * 7 | 0)) % 4], x + k * i * .56 - .16 + (j % 3) * .16, .56, z - .08 + (j / 3 | 0) * .16);
        box(g, .5, .3, .4, '#8a6a48', x + k * i * .56, 0, z);
      }
      for (let i = 0; i < 7; i++) box(g, .16, .22, .04, PAINT[(i + (r * 5 | 0)) % 6], x + k * i * .2, 2.1 + (i % 2) * .03, z - .2, {c: false});
    },
    clothes(g, x, z, k, r) {
      cyl(g, .02, 1.45, steel, x, 0, z, {n: 6});
      cyl(g, .02, 1.45, steel, x + k * 1.3, 0, z, {n: 6});
      box(g, 1.34, .03, .03, steel, x + k * .65, 1.45, z);
      for (let i = 0; i < 9; i++) {
        box(g, .05, .62 + rand(i, r, 3) * .2, .34, PAINT[(i * 5 + (r * 9 | 0)) % 6], x + k * (.1 + i * .135), .72 - rand(i, r, 3) * .1, z);
        box(g, .055, .1, .5, PAINT[(i * 5 + (r * 9 | 0)) % 6], x + k * (.1 + i * .135), 1.24, z);
      }
    },
    eatery(g, x, z, k, r) {
      cyl(g, .24, .42, '#8e4a32', x, 0, z, {n: 12, r1: .28}); // bếp than, nồi nước dùng
      cyl(g, .26, .4, DP.inox, x, .42, z, {n: 16});
      cyl(g, .27, .03, DP.inox, x, .82, z, {n: 16});
      box(g, 1.15, .04, .62, '#c9cdce', x + k * 1.2, .52, z);
      for (const a of [-.48, .48]) box(g, .04, .52, .5, steel, x + k * 1.2 + a, 0, z);
      for (const [a, b] of [[-.3, .5], [.3, .5], [-.3, -.5], [.3, -.5]]) stool(g, x + k * 1.2 + a, z + b, r < .5 ? '#c5342f' : '#2f6a9a');
      cyl(g, .04, .2, '#b0432f', x + k * 1.05, .56, z, {n: 6});
      cyl(g, .06, .1, '#efeadc', x + k * 1.3, .56, z, {n: 8});
    },
    workshop(g, x, z, k) {
      for (let i = 0; i < 4; i++) add(g, new T.TorusGeometry(.25, .075, 6, 16), dark, x, .08 + i * .15, z, {r: [Math.PI / 2, 0, 0]});
      box(g, .62, .72, .42, '#b8332c', x + k * .8, .08, z);
      for (let i = 0; i < 4; i++) box(g, .56, .012, .02, '#5a1814', x + k * .8, .2 + i * .16, z + .215, {c: false});
      cyl(g, .17, .5, '#2f6a9a', x + k * 1.45, 0, z, {n: 12});
      cyl(g, .19, .28, '#2b2f33', x + k * 1.9, 0, z, {n: 10});
    },
    supply(g, x, z, k, r) {
      for (let i = 0; i < 9; i++) box(g, .72, .15, .42, i % 2 ? '#bdb49e' : '#aba28d', x + k * (i % 2 ? .05 : 0), i * .15, z, {r: [0, rand(i, r, 1) * .12, 0]});
      for (let i = 0; i < 7; i++) cyl(g, .035, 2.4, ['#cfd3d4', '#3f7fa8', '#b86a3a'][i % 3], x + k * (.75 + i * .1), 0, z - .16, {n: 6});
      cyl(g, .2, .4, '#e8e4da', x + k * 1.75, 0, z, {n: 12});
    },
    electric(g, x, z, k, r) {
      for (let i = 0; i < 6; i++) box(g, .5, .42, .42, i % 3 ? '#b98f5a' : '#e8e4da', x + k * (i % 2) * .56, (i >> 1) * .43, z, {r: [0, rand(i, r, 2) * .2, 0]});
      cyl(g, .18, .04, plastic, x + k * 1.35, 0, z, {n: 12}); // quạt cây
      cyl(g, .02, 1.1, plastic, x + k * 1.35, 0, z, {n: 6});
      add(g, new T.TorusGeometry(.24, .014, 5, 18), steel, x + k * 1.35, 1.25, z + .06);
      add(g, new T.CircleGeometry(.2, 12), M('#5f8fae', {side: T.DoubleSide}), x + k * 1.35, 1.25, z + .06);
    },
    salon(g, x, z, k) {
      cyl(g, .11, .95, '#f2f2ee', x, .1, z, {n: 12}); // cột xoay tiệm tóc
      for (let i = 0; i < 4; i++) add(g, new T.CylinderGeometry(.115, .115, .09, 12, 1, true), i % 2 ? '#2f5fb0' : '#c8232c', x, .26 + i * .22, z, {r: [.25, 0, .2]});
      box(g, 1.2, .42, .4, '#e9c4cc', x + k * 1, 0, z);
    },
    hall(g, x, z, k) {
      for (let i = 0; i < 3; i++) { box(g, .44, .05, .42, '#2f6a9a', x + k * i * .5, .42, z); box(g, .44, .42, .04, '#2f6a9a', x + k * i * .5, .5, z - .2); }
      box(g, 1.5, .05, .05, steel, x + k * .5, .36, z);
      for (const a of [0, 1]) box(g, .05, .36, .4, steel, x + k * a, 0, z);
    },
    home(g, x, z, k, r) {
      chau(g, x, z, .7 + r * .5);
      chau(g, x + k * .55, z, .55 + r * .3);
      broom(g, x + k * 1.05, z - .15);
      cyl(g, .2, .26, PAINT[r * 6 | 0], x + k * 1.45, 0, z, {n: 10, r1: .25});
      for (const a of [0, .14]) box(g, .09, .03, .24, '#3a3f46', x + k * 1.9 + a, 0, z + .1, {c: false});
    }
  };

  // g: nhóm của nhà, gốc ở tâm nhà, +z nhìn ra đường
  return (g, b, trade, {H, tang, nho, caoH, tuongMau}) => {
    const {w, d} = b, e = b.that, r = k => rand(b.x, b.y, k), z = d / 2, busy = (e.do || []).length;
    // hông nhà: gờ chân, ống thoát nước mưa, cửa sổ thông gió
    for (const s of [-1, 1]) {
      cyl(g, .045, H - .25, '#c9ccc8', s * (w / 2 - .1), .1, -z - .06, {n: 6});
      if (d > 6 && r(s + 4) < .8) {
        box(g, .05, .5, .9, '#5a4636', s * (w / 2 + .01), H - 1.1, -d * .12);
        for (let i = 0; i < 4; i++) box(g, .07, .05, .82, '#cfc8b9', s * (w / 2 + .02), H - 1.03 + i * .12, -d * .12, {c: false});
      }
    }
    // mặt trước: công tơ, dây, bảng số nhà
    const m = r(1) < .5 ? -1 : 1, x0 = m * (w / 2 - .14);
    box(g, .24, .36, .14, '#c9cdcf', x0, 1.75, z + .24);
    box(g, .15, .13, .02, '#26333a', x0, 1.9, z + .32, {c: false});
    cyl(g, .014, H - 2.15, '#2b2d2f', x0 + .06, 2.1, z + .2, {n: 4});
    box(g, .26, .17, .02, '#1f4f9a', -x0, 2.15, z + .22, {c: false});
    if (nho) { // dưới mái hiên: xà gồ, đèn ống
      for (const k of [.25, .75]) box(g, w - .1, .06, .04, steel, 0, caoH - .05 - nho * k * .07, z + nho * k, {c: false});
      for (let i = 0, n = Math.max(1, Math.round(w / 5)); i < n; i++) box(g, 1.1, .05, .06, lamp, -w / 2 + (i + .5) * w / n, caoH - .14, z + Math.min(.9, nho * .5), {c: false});
      if (nho > 1.5 && r(6) < .42) { // diềm bạt mép hiên
        const n = Math.round(w / .5), A = PAINT[r(7) * 6 | 0];
        for (let i = 0; i < n; i++) box(g, w / n, .24, .02, i % 2 ? '#efeade' : A, -w / 2 + (i + .5) * w / n, caoH - .16 - nho * .07, z + nho + .06, {c: false});
      }
    }
    // trên cao
    if (tang >= 1) outdoorUnit(g, -m * (w / 2 - .75), H - 1.2, z);
    else if (H > 3.1 && r(8) < .5) { // cục nóng treo hông nhà
      const q = new T.Group();
      q.position.set(m * w / 2, 0, z - 1.3);
      q.rotation.y = m * Math.PI / 2;
      g.add(q);
      outdoorUnit(q, 0, 2.1, 0);
    }
    if (e.mai == 'bang') {
      bonN(g, w * .2 * m, H + .3, -d * .24, r(9) * 1.6);
      for (const s of [-1, 1]) box(g, .14, .5, d, tuongMau, s * (w / 2 - .06), H + .2, 0);
      if (w > 4) { // dây phơi trên sân thượng
        for (const s of [-1, 1]) cyl(g, .025, 1.7, steel, s * w * .36, H + .2, 0, {n: 5});
        box(g, w * .72, .012, .012, steel, 0, H + 1.85, 0, {c: false});
        for (let i = 0; i < 6; i++) box(g, .42, .6 + r(20 + i) * .3, .02, PAINT[(i * 2 + (r(10) * 6 | 0)) % 6], (i - 2.5) * w * .11, H + 1.86 - (.6 + r(20 + i) * .3), 0);
      }
    }
    if (r(11) < .45) { // cột ăng ten
      const h = 2.6 + r(12) * 1.4, x = -m * w * .3, y = e.mai == 'bang' ? H + .2 : H - .2;
      cyl(g, .02, h, steel, x, y, -d * .3, {n: 5});
      for (let i = 0; i < 5; i++) box(g, .7 - i * .08, .014, .014, steel, x, y + h - .1 - i * .16, -d * .3, {c: false});
    }
    // hàng trước cửa: chỉ nơi có hiên đủ sâu; nhà đã có nhiều đồ theo ảnh thì thôi
    if (b.fr && w > 3.4 && nho >= 1.2 && busy < 3) {
      const at = z + Math.min(.62, nho * .42);
      GOODS[trade](g, -m * (w / 2 - .55), at, m, r(13));
      if (w > 7 && r(14) < .7) GOODS.home(g, m * (w / 2 - .5), at, -m, r(15));
    }
  };
}

// Ven đường ở trung tâm
export function streetDetails(canh) {
  const {D, DP, W3, gy, hr, grp, add, box, cyl, M, rN} = canh;
  const put = (s, t) => { const q = choPho(D, s, t); return {...q, z: gy(q.x, q.y)}; };
  // cỏ, cỏ dại mọc ở mép nhựa và chân tường
  for (let s = -330; s < 330; s += .75)
    for (const p of [-1, 1]) {
      if (Math.abs(s) < 9) continue;
      const k = rand(s, p, 1), t = p * (k < .55 ? 4.75 + rand(s, p, 2) * .5 : 5.2 + rand(s, p, 3) * 3.2), q = put(s + rand(s, p, 4) * 1.4, t);
      if (rand(Math.round(s / 5), p, 5) < .3 || trongSan(q.x, q.y)) continue; // mọc từng đám
      DP.them('co', q.x, q.z - .05, -q.y, .16 + rand(s, p, 6) * .22, .3 + rand(s, p, 7) * .3);
    }
  // dây cờ đuôi nheo giăng ngang đường quanh ngã ba
  const V = [], C = [], col = ['#d8262c', '#f2c12e', '#2f7fc0', '#3f9a5a', '#f2efe4'].map(c => new T.Color(c));
  for (let s = -120; s <= 130; s += 25) {
    if (Math.abs(s) < 12 || NOI_XA.some(o => o.dung && Math.hypot(o.dung[0] - choPho(D, s, 0).x, o.dung[1] - choPho(D, s, 0).y) < 14)) continue; // không che biển hiệu nơi được đánh dấu
    const a = choPho(D, s, -7.6), b = choPho(D, s + 3, 7.6), h = hr[a.i] + 6.6, n = 30;
    for (const q of [a, b]) {
      canh.sc = canh.CH.get(Math.floor(a.i / 60)) || canh.sc;
      const g = grp(W3(q.x, q.y, gy(q.x, q.y) - .2), 0);
      cyl(g, .045, 6.95 + hr[a.i] - gy(q.x, q.y), '#c9cccd', 0, 0, 0, {n: 6});
    }
    const at = f => [a.x + (b.x - a.x) * f, h - 1.1 * 4 * f * (1 - f) * .55, -(a.y + (b.y - a.y) * f)];
    for (let i = 0; i < n; i++) {
      const p = at(i / n), q = at((i + .82) / n), m = at((i + .41) / n), c = col[(i + s) % 5 < 0 ? (i + s) % 5 + 5 : (i + s) % 5], w = .1 + rand(i, s, 1) * .16;
      V.push(...p, ...q, m[0] + w, m[1] - .42, m[2] + w);
      for (let k = 0; k < 3; k++) C.push(c.r, c.g, c.b);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(V, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2));
  g.computeVertexNormals();
  add(canh.scene, g, M('#fff', {vertexColors: true, side: T.DoubleSide, roughness: .8}));
  // thùng rác, trụ nước, đống cát sỏi nhỏ sát chân tường
  for (const [s, t, kind] of [[-66, -8.2, 0], [-24, 8.4, 0], [38, -8, 0], [84, 8.6, 0], [-142, 8.4, 0], [126, -8.4, 0], [-38, -8.6, 1], [58, 8.8, 1], [-96, 9, 1], [104, -8.8, 1]]) {
    const q = put(s, t);
    if (rN(q.x, q.y, 5.2)?.d < 4.6) continue;
    const e = grp(W3(q.x, q.y, q.z), q.a);
    if (kind) {
      add(e, new T.ConeGeometry(.9, .5, 9), '#a89a80', 0, .2, 0);
      cyl(e, .02, 1.1, '#8a6a48', .5, .1, .1, {n: 5});
      box(e, .24, .3, .03, '#6d7072', .5, .02, .1);
    } else {
      box(e, .56, .82, .6, '#2f7d4f', 0, .12, 0);
      box(e, .62, .08, .68, '#26663f', 0, .94, .02);
      for (const x of [-.22, .22]) cyl(e, .09, .05, '#1c1c1c', x, .05, -.28, {r: [0, 0, Math.PI / 2], n: 8});
    }
  }
}
