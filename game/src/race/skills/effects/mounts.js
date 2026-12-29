// Vật cưỡi bay lúc tăng tốc, mỗi anh hùng một thứ. Riêng rồng nước của Lạc Long Quân nằm ở lac-long-quan.js.
// Người đứng cao CAO mét trên mặt đường (nhac), vật cưỡi nằm ngay dưới chân.
import * as T from 'three';
import {TAU, V, K, L, S, nay, R, RR, M, hat, dan, mo} from './toolkit.js';
import {VT} from './textures.js';
import {rong, nhuom, chimBay, canh, ngua, hoChay, tang, vachNui, gopKhoi, gieo, huong, sang} from './models.js';
import {nhom, lua, LUA, vetGio, dom} from './shared.js';

export const CAO = .8;
const nhip = (x, tan = 5) => .07 * Math.sin(x * tan);
export const nhac = (x, k) => k * (CAO * nay(x, 0, .35) + nhip(x));
const hien = (x, k) => Math.max(.001, nay(x, 0, .35) * k);

// Mây hoặc lửa cuộn dưới vật cưỡi, làm rõ là đang bay chứ không chạy trên đất
const luong = (n, map, c, {cong = .4, co = .5} = {}) => {
  const h = hat(n, map, {cong, sau: -1});
  h.ve = (x, k, y = CAO) => h.dat((i, o) => {
    const u = (x * RR(i, 1, 1.3, 2.1) + R(i, 2)) % 1, s = i % 2 ? 1 : -1;
    o.x = .9 - u * 4.4;
    o.y = y - .28 - u * .25 + .12 * Math.sin(i + x * 5);
    o.z = s * (.12 + u * RR(i, 3, .2, .9));
    o.s = co * (.5 + u) * RR(i, 4, .6, 1.2);
    o.y = Math.max(o.y, o.s * .5); // không chìm xuống đường, kẻo bị cắt ngang
    o.r = i + x * 2;
    o.a = k * Math.sin(u * Math.PI) * .7;
    o.c = typeof c == 'function' ? c(u) : c;
  });
  return h;
};

// Chim lớn sải cánh: chim lạc lửa (Trưng Trắc), hạc ngọc (Âu Cơ)
const chim = ({long, than, mau, may, vet, sangCanh, nhipCanh}) => {
  const c = chimBay(sang(...than), long, sangCanh), w = canh(long, sangCanh, 1.15), W = nhom(w), l = hat(26, long, {cong: 0}), m = luong(26, may[0], may[1], {cong: may[2]}), v = vetGio(vet, 20), d = dom(20, mau, 1.2, 1.8, .1);
  w.rotation.y = -Math.PI / 2;
  W.rotation.z = 1.02; // cánh ngả gần nằm ngang, nhìn từ sau vẫn thấy trọn sải
  W.position.set(.1, -.05, 0);
  const B = nhom(c, W), G = nhom(B, l, m, v, d);
  return {G, ve(x, k) {
    const s = hien(x, k), n = Math.sin(x * nhipCanh);
    B.scale.setScalar(1.25 * s);
    B.position.set(L(-3, .1, S(x, 0, .3)), k * (CAO - .3) + nhip(x), 0);
    B.rotation.z = .05 * Math.sin(x * 3);
    c.duoi(x);
    w.vo(K(s), n);
    m.ve(x, k);
    v.ve(x, k);
    d.ve(x, k);
    l.dat((i, o) => {
      const u = (x * RR(i, 1, .8, 1.5) + R(i, 2)) % 1;
      o.x = -.6 - u * 3.2;
      o.y = CAO + RR(i, 3, -.4, .7) - u * .6;
      o.z = RR(i, 4, -1.4, 1.4);
      o.s = RR(i, 5, .2, .38);
      o.k = .27;
      o.r = 1.5 + Math.sin(x * 4 + i);
      o.a = k * Math.min(1, u * 8) * (1 - u);
      o.c = sangCanh > 1 ? [1.3, 1.45, 1.4] : [1.1, 1, .95];
    });
  }};
};
export const chimLacLua = () => chim({
  long: VT.long(), than: [2, [.42, .02, .01], [.85, .12, .02], [1.1, .42, .08], {tron: true}], mau: M('#ff5a24', 1.2),
  may: [VT.lua(), LUA, .55], vet: M('#ff7a4a', 1.1), sangCanh: .95, nhipCanh: 8
});
export const hacNgoc = () => chim({
  long: VT.longN(), than: [3, [.62, .78, .74], [.35, .95, .82], [.5, .5, .4], {dac: true}], mau: M('#8ff5dc', 1.1),
  may: [VT.may(), [.86, 1, .97], .05], vet: M('#d6fff6', 1.1), sangCanh: 1.35, nhipCanh: 5.5
});

// Thân rồng lượn dưới chân người đứng, cổ vươn lên bên phải để nhìn từ sau vẫn thấy đầu
const thanRong = (r, x, k, day = .22) => {
  const s = hien(x, k);
  r.dat(u => {
    const q = -3.3 + u * 5.1, giua = S(q, -1, -.2) * (1 - S(q, .5, 1.2));
    return V(q, L(-.6, CAO - .24, s) + nhip(x) + .16 * Math.sin(q * 1.9 - x * 7) * (1 - giua * .85) + 1.15 * S(q, .55, 1.8), .34 * Math.sin(q * 1.6 - x * 5) * (1 - giua) * (1 - S(q, .5, 1)) + 1.02 * S(q, .35, 1.6));
  }, u => (.03 + day * Math.pow(Math.sin(Math.PI * Math.min(.58, .04 + u * .56)), .8)) * Math.min(1, s), x * 3);
};

// Rồng vàng nhà Trần (Hưng Đạo)
export const rongVang = () => {
  const r = nhuom(rong(78, .58), [.2, .07, .0], [1.0, .5, .05], [1.5, 1.15, .45]), m = luong(28, VT.may(), [1.1, .82, .4], {cong: .25}), v = vetGio(M('#ffdc8a', 1.2), 20), d = dom(26, M('#ffd25a', 1.2), 1.3, 2, .09), G = nhom(r, m, v, d);
  return {G, ve(x, k) {
    thanRong(r, x, k);
    r.dau.scale.setScalar(.66 * hien(x, k));
    huong(r.dau, V(1, -.12 + .08 * Math.sin(x * 4), -.35 + .1 * Math.sin(x * 2.3)));
    m.ve(x, k);
    v.ve(x, k);
    d.ve(x, k);
  }};
};

// Hổ lửa (Nguyễn Huệ): hổ vằn phi trên không, lưng, đuôi và bốn bàn chân bốc lửa
export const hoLua = () => {
  const h = hoChay(), p = hat(80, VT.lua(), {cong: .5}), m = luong(30, VT.lua(), LUA, {cong: .55, co: .6}), v = vetGio(M('#ff9a5a', 1.2), 20), d = dom(20, [1.8, .7, .2], 1.1, 2.2, .07), G = nhom(h, p, m, v, d);
  return {G, ve(x, k) {
    const s = hien(x, k), y = yHo(x, k);
    h.scale.setScalar(1.18 * s);
    h.position.set(.05, y, 0);
    h.phi(x * 2.4, x);
    h.dau.ham(.2 + .25 * Math.abs(Math.sin(x * 5)));
    p.dat((i, o) => {
      const u = (x * 2.2 + R(i, 1)) % 1, z = i % 4;
      if (z == 0) { const b = RR(i, 3, -1.2, 1.2); o.x = RR(i, 2, .7, 1.1) - u * .8; o.y = y + 1.45 + Math.cos(b) * .2 + u * .3; o.z = Math.sin(b) * .32; o.s = .36; } // bờm
      else if (z == 1) { o.x = -2.1 - u * .9; o.y = y + 1.5 + u * .2; o.z = .4 + .4 * Math.sin(x * 4); o.s = .22; } // chót đuôi
      else { o.x = RR(i, 4, -.9, .75) - u; o.y = y + .1 - u * .2; o.z = z == 2 ? .2 : -.2; o.s = .48; } // bàn chân
      o.s *= 1 - u * .5;
      o.r = i + x * 4;
      o.a = k * (1 - u) * .85;
      o.c = LUA(u);
    });
    m.ve(x, k, y + .1);
    v.ve(x * 1.3, k);
    d.ve(x, k);
  }};
};
const yHo = (x, k) => k * .55 * nay(x, 0, .4) + nhip(x);
export const nhacHo = (x, k) => yHo(x, k) + k * .32 * nay(x, 0, .4);

// Ngựa sắt bay (Thánh Gióng): bốn vó đạp trên lửa, không chạm đất
export const nguaBay = () => {
  const n = ngua(), h = hat(90, VT.lua(), {cong: .5}), m = luong(34, VT.lua(), LUA, {cong: .55, co: .75}), v = vetGio(M('#ffb05a', 1.1), 20), d = dom(20, [1.8, .8, .2], 1.1, 2.2, .07), G = nhom(n, h, m, v, d);
  return {G, ve(x, k) {
    const y = k * .62 * nay(x, 0, .4) + nhip(x);
    n.scale.setScalar(1.1);
    n.m.uniforms.tan.value = K(1 - S(x, 0, .3) * k);
    n.position.set(.05, y, 0);
    n.phi(x * 2.6);
    m.ve(x, k, y + .15);
    v.ve(x, k);
    d.ve(x, k);
    h.dat((i, o) => {
      const w = (x * 2.2 + R(i, 1)) % 1, z = i % 4, q = R(i, 3);
      if (z == 0) { o.x = L(1, .47, q) - w * .9; o.y = y + L(2.1, 1.52, q) + w * .3; o.s = .3; } // bờm
      else if (z == 1) { o.x = -1.1 - w * 1.6; o.y = y + 1.3 + .22 * Math.sin(w * 5 + x * 6); o.s = .4; } // đuôi
      else { o.x = RR(i, 4, -.85, .85) - w; o.y = y + .08 - w * .2; o.z = z == 2 ? .18 : -.18; o.s = .5; } // vó
      o.s *= 1 - w * .5;
      o.a = k * (1 - w) * .9;
      o.r = i + x * 3;
      o.c = LUA(w);
    });
  }};
};
export const nhacNgua = (x, k) => k * (1.12 * nay(x, 0, .4)) + nhip(x) * k;

// Đỉnh núi bay (Sơn Tinh): phiến đá phủ rêu, chân núi chúc xuống, đá vụn bay quanh
export const nuiBay = () => {
  gieo(44);
  const Q = new T.Group(), mat = tang(.78, .16, true), chan = vachNui(1.15, .75, 1);
  mat.position.y = -.14;
  chan.rotation.x = Math.PI;
  chan.position.y = -.1;
  Q.add(mat, chan);
  for (let i = 0; i < 4; i++) { const h = vachNui(.24, RR(i, 1, .22, .42), .22), a = i / 4 * TAU + .7; h.position.set(Math.cos(a) * .62, -.02, Math.sin(a) * .58); Q.add(h); }
  const nui = gopKhoi(Q), da = [...Array(7)].map((_, i) => tang(RR(i, 2, .1, .2), .14, i % 2 == 0)), m = luong(24, VT.may(), [.72, .82, .5], {cong: .05}), v = vetGio(M('#c8ff7a', 1), 18), la = hat(24, VT.la(), {cong: 0}), d = dom(24, M('#a8ee4a', 1.1), 1.1, 1.8, .1), G = nhom(nui, ...da, m, v, la, d);
  return {G, ve(x, k) {
    const s = hien(x, k), y = L(-.5, CAO, S(x, 0, .3)) * k + nhip(x);
    nui.position.set(.05, y - .02, 0);
    nui.rotation.set(.05 * Math.sin(x * 4), 0, .04 * Math.sin(x * 3));
    nui.scale.set(1.25 * s, s, s);
    da.forEach((e, i) => {
      const a = i / 7 * TAU + x * 2.4;
      e.position.set(Math.cos(a) * 1.35, y - .15 + .35 * Math.sin(a * 2 + i), Math.sin(a) * 1.15);
      e.rotation.set(x * 2 + i, x * 3, i);
      e.scale.setScalar(s);
    });
    m.ve(x, k);
    v.ve(x, k);
    d.ve(x, k);
    la.dat((i, o) => { const u = (x * RR(i, 1, .8, 1.6) + R(i, 2)) % 1; o.x = 1 - u * 4; o.y = y + RR(i, 3, -.3, 1.2); o.z = RR(i, 4, -1.2, 1.2) + .2 * Math.sin(x * 5 + i); o.s = .2; o.k = .5; o.r = x * 6 + i; o.a = k * Math.sin(u * Math.PI); o.c = [.35, .68, .12]; });
  }};
};

// Ngự kiếm (Lê Lợi): đứng trên gươm Thuận Thiên khổng lồ, bốn gươm sáng hộ hai bên
let luoiG;
const guom = (day = 1) => {
  if (!luoiG) { // tiết diện hình thoi, mũi thon về +x
    const s = new T.Shape([[-.95, -.2], [1.75, -.17], [2.2, -.1], [2.55, 0], [2.2, .1], [1.75, .17], [-.95, .2]].map(p => new T.Vector2(...p)));
    luoiG = new T.ExtrudeGeometry(s, {depth: .02, bevelEnabled: true, bevelThickness: .045, bevelSize: .05, bevelSegments: 1}).rotateX(-Math.PI / 2);
  }
  const thep = new T.MeshStandardMaterial({color: '#cfe0ff', metalness: .75, roughness: .22, emissive: '#2c55ff', emissiveIntensity: .75}), vang = new T.MeshStandardMaterial({color: '#ffc45a', emissive: '#b06a10', metalness: .7, roughness: .3}), G = new T.Group();
  const tru = (r, l, x, m) => { const e = new T.Mesh(new T.CylinderGeometry(r, r, l, 12).rotateZ(Math.PI / 2), m); e.position.x = x; return e; };
  const chan = new T.Mesh(new T.BoxGeometry(.16, .12, .95), vang), nut = new T.Mesh(new T.SphereGeometry(.1, 14, 10), vang), song = new T.Mesh(new T.BoxGeometry(2.6, .012, .05), new T.MeshBasicMaterial({color: new T.Color(.8, 1.2, 2)}));
  chan.position.x = -.98;
  nut.position.x = -1.66;
  song.position.set(.45, .075 * day, 0);
  G.add(new T.Mesh(luoiG, thep), chan, tru(.055, .62, -1.32, vang), nut, song);
  return G;
};
export const nguKiem = () => {
  const g = guom(), ho4 = [0, 1, 2, 3].map(() => guom()), hq = dan(VT.toa(), 5.4, 1.5, M('#3f74ff', 1.2), {cong: .8, ro: 6}), v = vetGio(M('#a8ccff', 1.2), 26), d = dom(26, M('#7fb0ff', 1.3), 1.2, 1.8, .1), m = luong(20, VT.toa(), M('#5a8cff', 1.2), {cong: .8, co: .35}), G = nhom(g, ...ho4, hq, v, d, m);
  return {G, ve(x, k) {
    const s = hien(x, k), y = CAO * Math.min(1, s) - .1 + nhip(x);
    g.position.set(L(-4, .15, S(x, 0, .28)), y, 0);
    g.scale.set(1.45 * s, 1.1, 1.45 * s);
    g.rotation.x = .08 * Math.sin(x * 4);
    hq.position.set(.4, y - .1, 0);
    mo(hq, .8 * k);
    ho4.forEach((e, i) => {
      const z = i % 2 ? 1 : -1, xa = i > 1;
      e.position.set((xa ? -1.1 : .1) + .15 * Math.sin(x * 5 + i), y + (xa ? .75 : .35) + .08 * Math.sin(x * 6 + i * 2), z * (xa ? 1.75 : 1.25));
      e.rotation.x = z * .5;
      e.scale.setScalar(.42 * hien(x - .1 - i * .04, k));
    });
    v.ve(x * 1.3, k);
    d.ve(x, k);
    m.ve(x, k);
  }};
};
