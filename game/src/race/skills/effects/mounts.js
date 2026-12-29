// Linh sủng cưỡi lúc tăng tốc, mỗi anh hùng một con:
//   chim lạc lửa, voi chín ngà, rồng nước, ngựa sắt, hạc ngọc, rùa vàng, hổ lửa, rồng vàng
// Hình con vật ở models/mounts/*.linh (mount-models.js), riêng thân rồng tính theo đường cong (dragon-mount.js).
// Ở đây là cử động và mây, lửa, gió đi kèm. Người đứng cao CAO mét trên mặt đường (nhac), con vật nằm ngay dưới chân.
import * as T from 'three';
import {TAU, V, K, L, S, nay, R, RR, M, hat, dan, mo, it} from './toolkit.js';
import {VT} from './textures.js';
import {huong, sung, gopKhoi} from './models.js';
import {nhom, LUA, vetGio, dom} from './shared.js';
import {linh, guong} from './mount-models.js';
import {rongCuoi} from './dragon-mount.js';
import tepPhuong from '../../../models/mounts/phuong.linh';
import tepHac from '../../../models/mounts/hac.linh';
import tepHo from '../../../models/mounts/ho.linh';
import tepNgua from '../../../models/mounts/ngua.linh';
import tepVoi from '../../../models/mounts/voi.linh';
import tepRua from '../../../models/mounts/rua.linh';
import tepRong from '../../../models/mounts/dau-rong.linh';

export const CAO = .8;
const nhip = (x, tan = 5) => .07 * Math.sin(x * tan);
export const nhac = (x, k) => k * (CAO * nay(x, 0, .35) + nhip(x));
const hien = (x, k) => Math.max(.001, nay(x, 0, .35) * k);

// Mây hoặc lửa cuộn dưới vật cưỡi, làm rõ là đang bay chứ không chạy trên đất
const luong = (n, map, c, {cong = .4, co = .5} = {}) => {
  const h = hat(n = it(n), map, {cong, sau: -1});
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

// Chim lớn sải cánh: chim lạc lửa (Trưng Trắc), hạc ngọc (Âu Cơ). Dải đuôi dài bay phía sau là dải mềm vẽ riêng.
const chim = ({tep, vien, lua: chay, long, mau, may, vet, sangLong, nhipCanh, dai: dd, mauDai}) => {
  const c = linh(tep, {vien, lua: chay}), l = hat(it(20), long, {cong: 0}), m = luong(22, may[0], may[1], {cong: may[2]}), v = vetGio(vet, 18), d = dom(20, mau, 1.2, 1.8, .1);
  const D = [...Array(dd)].map((_, i) => daiLong(16, mauDai[i % mauDai.length])), G = nhom(c, ...D, l, m, v, d);
  return {G, ve(x, k) {
    const s = hien(x, k), n = Math.sin(x * nhipCanh), n2 = Math.sin(x * nhipCanh - .9), lui = L(-3, .15, S(x, 0, .3)), y = k * (CAO - .02) + nhip(x);
    c.scale.setScalar(1.15 * s);
    c.position.set(lui, y, 0);
    c.rotation.z = .05 * Math.sin(x * 3);
    const X = c.x;
    if (X) {
      for (const [q, z] of [['p', 1], ['t', -1]]) {
        X['c' + q + '1'].rotation.x = -z * (.1 + .3 * n) * K(s);
        X['c' + q + '2'].rotation.x = -z * (.05 + .34 * n2) * K(s);
      }
      X.co.rotation.z = -.05 * n;
      X.duoi.rotation.z = .1 * Math.sin(x * 5);
      X.duoi.rotation.y = .1 * Math.sin(x * 3.3);
    }
    D.forEach((e, i) => {
      const g = dd > 1 ? i / (dd - 1) * 2 - 1 : 0;
      e.dat(u => V(lui - 1.05 - u * (2.6 - .7 * Math.abs(g)), y - .06 + .16 * Math.sin(u * 5 - x * 6 + i) * u + .1 * u, g * (.16 + u * .95) + .14 * Math.sin(u * 4 - x * 4.4 + i * 1.3) * u), s, k);
    });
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
      o.c = sangLong;
    });
  }};
};
export const chimLacLua = () => chim({
  tep: tepPhuong, vien: [.6, .2, .04], lua: 1, long: VT.long(), mau: M('#ff5a24', 1.2), may: [VT.lua(), LUA, .55], vet: M('#ff7a4a', 1.1), sangLong: [1.1, 1, .95], nhipCanh: 6.5,
  dai: 5, mauDai: [[[.6, .03, .01], [1.25, .42, .05]], [[.75, .16, .01], [1.4, .85, .2]]]
});
export const hacNgoc = () => chim({
  tep: tepHac, vien: [.45, .85, .75], long: VT.longN(), mau: M('#8ff5dc', 1.1), may: [VT.may(), [.86, 1, .97], .05], vet: M('#d6fff6', 1.1), sangLong: [1.3, 1.45, 1.4], nhipCanh: 5,
  dai: 5, mauDai: [[[.1, .55, .48], [.75, 1.2, 1.1]], [[.75, .95, .9], [.2, .8, .7]]]
});

// Dải lông đuôi: nằm ngang theo thân, gốc nhỏ, ngọn xoè mắt lông
const daiLong = (n, [m0, m1]) => {
  const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * 9), U = [], I = [];
  for (let i = 0; i <= n; i++) {
    U.push(i / n, 0, i / n, .5, i / n, 1);
    if (i < n) for (const j of [0, 1]) { const a = i * 3 + j; I.push(a, a + 1, a + 4, a, a + 4, a + 3); }
  }
  g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  const m = new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: {m0: {value: V(...m0)}, m1: {value: V(...m1)}, a: {value: 1}},
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // tơ lông xiên hai bên sống, cuối dải là mắt lông ba vòng
    fragmentShader: `varying vec2 u;uniform vec3 m0,m1;uniform float a;void main(){float s=abs(u.y-.5)*2.,to=.5+.5*sin((u.x*26.-s*2.2)*6.283);
vec3 c=mix(m0,m1,smoothstep(.1,.95,u.x*.75+s*.25));c*=.72+.36*to;c=mix(c,m1*1.25,smoothstep(.1,.0,s));
vec2 q=vec2((u.x-.86)*7.,s*1.05);float d=length(q);c=mix(c,m1*1.2,smoothstep(.78,.7,d));c=mix(c,m0*.8,smoothstep(.55,.48,d));c=mix(c,vec3(1.3,1.1,.6),smoothstep(.24,.17,d));
float A=smoothstep(1.,.8,s+.22*to*smoothstep(.1,.5,u.x)*step(.78,d))*smoothstep(0.,.06,u.x)*smoothstep(1.,.985,u.x);if(A<.02)discard;gl_FragColor=vec4(c,A*a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const e = new T.Mesh(g, m), t = V(), w = V();
  e.frustumCulled = false;
  e.renderOrder = 5;
  e.dat = (f, co, ro) => {
    e.visible = ro > .01;
    let tr = f(0);
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = f(u), r = co * (.05 + .1 * S(u, 0, .7) + .07 * S(u, .72, .86)) * (1 - .8 * S(u, .9, 1));
      t.copy(p).sub(tr);
      if (!i) t.set(-1, 0, 0);
      w.set(-t.z, 0, t.x).normalize().multiplyScalar(r);
      P.set([p.x - w.x, p.y - r * .25, p.z - w.z, p.x, p.y, p.z, p.x + w.x, p.y - r * .25, p.z + w.z], i * 9);
      tr = p;
    }
    g.attributes.position.needsUpdate = true;
    m.uniforms.a.value = ro;
  };
  return e;
};

// Rồng lượn dưới chân người đứng, cổ vươn lên bên phải để nhìn từ sau vẫn thấy đầu
const RONG = {
  vang: {da: [.62, .2, .02], hong: [.95, .52, .06], bung: [1.15, .82, .42], vien: [1.5, 1.05, .35], ria: [1, .55, .12], goc: [.55, .06, .01], ngon: [1.5, .62, .08], dac: 1, dau: {da: [1.1, .62, .12]}},
  nuoc: {da: [.01, .1, .26], hong: [.02, .3, .5], bung: [.45, .82, .9], vien: [.35, 1, 1.1], ria: [.15, .75, 1], goc: [.02, .2, .45], ngon: [.55, 1.15, 1.3], dac: .9, nuoc: 1, dau: {da: [.2, .68, .85], bom: [.12, .5, .85]}}
};
const chiaDau = (e, d) => { huong(e, d); e.rotateY(-Math.PI / 2); }; // đầu nhìn theo +x
const rongBay = (q, may, vet, sao) => {
  const r = rongCuoi(linh(tepRong, {vien: q.ria, ...q.dau}), q), m = luong(26, VT.may(), may, {cong: .2}), v = vetGio(vet, 18), d = dom(24, sao, 1.3, 2, .09), G = nhom(r, m, v, d);
  return {G, ve(x, k) {
    const s = hien(x, k);
    r.dat(u => {
      const q = -4.1 + u * 5.9, giua = S(q, -1, -.2) * (1 - S(q, .5, 1.2));
      return V(q, L(-.6, CAO - .27, s) + nhip(x) + .24 * Math.sin(q * 1.9 - x * 6) * (1 - giua * .9) + 1.2 * S(q, .55, 1.8), .5 * Math.sin(q * 1.5 - x * 4.5) * (1 - giua) * (1 - S(q, .5, 1)) + 1.02 * S(q, .35, 1.6));
    }, u => (.02 + .255 * Math.pow(Math.sin(Math.PI * Math.min(.56, .03 + u * .56)), .85)) * (1 - .22 * S(u, .8, 1)) * Math.min(1, s), x, Math.min(1, s));
    r.dau.scale.setScalar(1.15 * s);
    chiaDau(r.dau, V(1, -.12 + .08 * Math.sin(x * 4), -.35 + .1 * Math.sin(x * 2.3)));
    m.ve(x, k);
    v.ve(x, k);
    d.ve(x, k);
  }};
};
export const rongVang = () => rongBay(RONG.vang, [1.1, .82, .4], M('#ffdc8a', 1.2), M('#ffd25a', 1.2)); // rồng vàng nhà Trần (Hưng Đạo)
export const rongNuoc = () => rongBay(RONG.nuoc, [.75, 1, 1.1], M('#8fefff', 1.1), M('#9ff2ff', 1.2)); // rồng nước (Lạc Long Quân)

// Lửa bốc ở bốn bàn chân và chót đuôi. CH: [x, y, z] từng chỗ, theo vật cưỡi
const luaChan = (n, cho, co = .42) => {
  const h = hat(it(n), VT.lua(), {cong: .5});
  h.ve = (x, k, y) => h.dat((i, o) => {
    const u = (x * 2.2 + R(i, 1)) % 1, c = cho[i % cho.length];
    o.x = c[0] + RR(i, 2, -.12, .12) - u * .9;
    o.y = y + c[1] + u * RR(i, 3, -.12, .2);
    o.z = c[2] + RR(i, 4, -.08, .08);
    o.s = co * RR(i, 5, .6, 1.15) * (1 - u * .5);
    o.r = i + x * 4;
    o.a = k * (1 - u) * .85;
    o.c = LUA(u);
  });
  return h;
};
// Thú bốn chân phi trên không. q: tệp, độ cao lưng, nhịp phi, cử động riêng
const thu = ({tep, vien, chay, lua: cl, may, vet, sao, cao, sai, buoc, them, co = 1}) => {
  const h = linh(tep, {vien, lua: chay}), p = cl && luaChan(56, cl), m = luong(26, may[0], may[1], {cong: may[2], co: .6}), v = vetGio(vet, 18), d = dom(18, sao, 1.1, 2.2, .07), G = nhom(h, ...(p ? [p] : []), m, v, d);
  return {G, con: h, ve(x, k) {
    const s = hien(x, k), y = cao(x, k), pha = x * sai;
    h.scale.setScalar(co * s);
    h.position.set(.05, y, 0);
    h.rotation.z = (buoc.nhun ?? .07) * Math.sin(pha * TAU + 1) * K(s);
    if (h.x) {
      guong(h.x, pha, buoc);
      them(h.x, x, pha * TAU);
    }
    p?.ve(x, k, y);
    m.ve(x, k, y + .15);
    v.ve(x * 1.2, k);
    d.ve(x, k);
  }};
};
const day = (X, x, bien = .22, xoe = .1) => { // đuôi và cổ đưa theo nhịp
  X.d1.rotation.set(0, bien * Math.sin(x * 4), -xoe + .12 * Math.sin(x * 6));
  X.d2.rotation.set(0, bien * 1.4 * Math.sin(x * 4 - .9), -xoe * .7 + .16 * Math.sin(x * 6 - .8));
};
const caoThu = c => (x, k) => k * c * nay(x, 0, .4) + nhip(x);
const LUNG = {ho: 1.16, ngua: 1.45, voi: 1.88}; // lưng cao so với bàn chân
// Người cưỡi ngồi vừa trên lưng: hông người cao chừng .95 m so với chân
const nhacThu = (cao, lung) => (x, k) => cao(x, k) + k * (lung - .9) * nay(x, 0, .4);

const caoHo = caoThu(.55), caoNgua = caoThu(.55), caoVoi = caoThu(.4);
export const nhacHo = nhacThu(caoHo, LUNG.ho), nhacNgua = nhacThu(caoNgua, LUNG.ngua), nhacVoi = nhacThu(caoVoi, LUNG.voi);
// Hổ lửa giáp vàng (Nguyễn Huệ)
export const hoLua = () => thu({
  tep: tepHo, vien: [.9, .4, .1], chay: 1, cao: caoHo, sai: 2.3, buoc: {truoc: .85, sau: .8, gap: 1.05, lech: [0, .5, 2.7, 3.2], nhun: .09},
  lua: [[.6, .08, .2], [.6, .08, -.2], [-.7, .08, .2], [-.7, .08, -.2], [-1.5, .9, 0]], may: [VT.lua(), LUA, .55], vet: M('#ff9a5a', 1.2), sao: [1.8, .7, .2],
  them(X, x, a) { day(X, x); X.co.rotation.z = .1 * Math.sin(a + 2); X.dau.rotation.z = -.12 * Math.sin(a + 2); }
});
// Ngựa sắt bờm lửa (Thánh Gióng): bốn vó đạp trên lửa, không chạm đất
export const nguaBay = () => thu({
  tep: tepNgua, vien: [.95, .4, .08], chay: 1, cao: caoNgua, sai: 2.5, buoc: {truoc: .85, sau: .75, gap: 1.25},
  lua: [[.65, .08, .18], [.65, .08, -.18], [-.75, .08, .2], [-.75, .08, -.2], [-1.4, .8, 0]], may: [VT.lua(), LUA, .55], vet: M('#ffb05a', 1.1), sao: [1.8, .8, .2],
  them(X, x, a) { day(X, x, .16, .5); X.co.rotation.z = -.12 + .1 * Math.sin(a + 2.4); X.dau.rotation.z = .1 - .08 * Math.sin(a + 2.4); }
});
// Voi chín ngà (Sơn Tinh), con vật trong lễ vật Vua Hùng thách cưới
export const voiThan = () => {
  const e = thu({
    tep: tepVoi, vien: [.45, .75, .25], cao: caoVoi, sai: 1.55, buoc: {truoc: .55, sau: .5, gap: .7, lech: [0, 3.14, 2.2, 5.3], nhun: .045},
    may: [VT.may(), [.72, .82, .5], .05], vet: M('#c8ff7a', 1), sao: M('#a8ee4a', 1.1),
    them(X, x, a) { day(X, x, .1); X.co.rotation.z = .05 * Math.sin(a + 1); X.v1.rotation.z = .25 + .12 * Math.sin(x * 3); X.v2.rotation.z = .35 + .25 * Math.sin(x * 3 - .8); }
  }), nga = [], la = hat(it(22), VT.la(), {cong: 0}), ve = e.ve;
  e.G.add(la);
  e.ve = (x, k) => {
    ve(x, k);
    if (!nga.length && e.con.x) { // khối có sẵn hai ngà, thêm bảy
      const m = new T.MeshStandardMaterial({color: '#f3ead2', roughness: .35, emissive: '#6b6046', emissiveIntensity: .25});
      for (const [z, y, dai_, to] of [[.13, -.1, .55, .7], [.2, .06, .5, .6], [.17, -.24, .42, .55]])
        for (const s of [1, -1])
          nga.push(sung([V(.1, -.42 + y, s * z), V(.1 + dai_ * .5, -.62 + y, s * (z + .1)), V(.1 + dai_, -.5 + y, s * (z + .12))], .042 * to / .6, m));
      nga.push(sung([V(.14, -.5, 0), V(.42, -.74, 0), V(.72, -.66, 0)], .036, m));
      e.con.x.dau.add(gopKhoi(nhom(...nga)));
    }
    la.dat((i, o) => { const u = (x * RR(i, 1, .8, 1.6) + R(i, 2)) % 1; o.x = 1 - u * 4; o.y = RR(i, 3, .3, 2.2); o.z = RR(i, 4, -1.4, 1.4) + .2 * Math.sin(x * 5 + i); o.s = .2; o.k = .5; o.r = x * 6 + i; o.a = k * Math.sin(u * Math.PI); o.c = [.35, .68, .12]; });
  };
  return e;
};

// Gươm Thuận Thiên
let guomK; // khối đã gộp, các thanh dùng chung
const guom = () => {
  if (!guomK) {
    // lưỡi: mặt cắt hình thoi, sống nổi ở giữa, mép sáng, mũi thon về +x
    const D = [[-.95, .13], [-.8, .17], [.4, .15], [1.5, .165], [2.1, .13], [2.42, .06], [2.6, .001]], P = [], C = [], xanh = [.16, .3, .95], thep_ = [.62, .74, 1], mep = [1.25, 1.4, 1.6];
    const dinh = ([x, w], i) => [[x, .055 * Math.min(1, w * 8), 0, xanh], [x, .03 * Math.min(1, w * 8), w * .45, thep_], [x, 0, w, mep], [x, .03 * Math.min(1, w * 8), -w * .45, thep_], [x, 0, -w, mep]];
    for (let i = 0; i < D.length - 1; i++)
      for (const y of [1, -1]) for (const [m, n] of [[0, 1], [1, 2], [3, 0], [4, 3]]) {
        const A = dinh(D[i]), B = dinh(D[i + 1]), t = [A[m], B[m], B[n], A[m], B[n], A[n]];
        for (const [x, h, z, c] of y > 0 ? t.reverse() : t) { P.push(x, h * y, z); C.push(...c); }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.computeVertexNormals();
    const thep = new T.MeshStandardMaterial({vertexColors: true, metalness: .35, roughness: .28, emissive: '#1c3cff', emissiveIntensity: .3}), vang = new T.MeshStandardMaterial({color: '#e8a838', emissive: '#7a3c04', emissiveIntensity: .55, metalness: .55, roughness: .3}), da = new T.MeshStandardMaterial({color: '#5a1210', roughness: .8}), ngoc = new T.MeshBasicMaterial({color: new T.Color(.5, 1.5, 1.3)});
    const G = new T.Group(), them = (e, x, y = 0, z = 0) => { e.position.set(x, y, z); G.add(e); }, nam = q => q.rotateZ(Math.PI / 2);
    G.add(new T.Mesh(g, thep));
    for (const s of [1, -1]) { // chắn tay uốn hình mây
      G.add(sung([V(-.98, 0, s * .05), V(-.94, 0, s * .26), V(-.8, 0, s * .42), V(-.66, 0, s * .4), V(-.68, 0, s * .31)], .075, vang), sung([V(-1, 0, s * .06), V(-1.06, 0, s * .22), V(-1.2, 0, s * .28), V(-1.24, 0, s * .2)], .05, vang));
      them(new T.Mesh(new T.SphereGeometry(.05, 12, 8), ngoc), -.98, s * .085);
    }
    them(new T.Mesh(new T.SphereGeometry(.13, 16, 10).scale(1, .75, 1), vang), -.98);
    them(new T.Mesh(nam(new T.CylinderGeometry(.05, .055, .6, 10)), da), -1.34);
    for (let i = 0; i < 6; i++) them(new T.Mesh(new T.TorusGeometry(.055, .014, 6, 12).rotateY(Math.PI / 2), vang), -1.12 - i * .085);
    them(new T.Mesh(new T.SphereGeometry(.09, 14, 10), vang), -1.7);
    them(new T.Mesh(new T.SphereGeometry(.05, 10, 8), ngoc), -1.8);
    guomK = gopKhoi(G);
    guomK.traverse(e => { e.castShadow = true; });
  }
  return guomK.clone();
};
const RUA_CAO = .3, MAI = 1.34; // bụng cách đường, đỉnh mai cao so với bàn chân
export const nhacRua = (x, k) => k * (RUA_CAO + MAI) * nay(x, 0, .35) + nhip(x) * k;
// Rùa Vàng chở người, gươm Thuận Thiên hộ bốn góc (Lê Lợi)
export const ruaThan = () => {
  const r = linh(tepRua, {vien: [.55, .6, 1]}), ho4 = [0, 1, 2, 3].map(guom), hq = dan(VT.toa(), 4.6, 2.4, M('#3f74ff', 1.2), {cong: .8, ro: 4}), v = vetGio(M('#a8ccff', 1.2), 24), d = dom(24, M('#7fb0ff', 1.3), 1.2, 1.8, .1), m = luong(20, VT.may(), [.7, .85, 1.15], {cong: .3, co: .45}), G = nhom(r, ...ho4, hq, v, d, m);
  return {G, ve(x, k) {
    const s = hien(x, k), y = k * RUA_CAO * nay(x, 0, .35) + nhip(x);
    r.position.set(L(-3, .1, S(x, 0, .28)), y, 0);
    r.scale.setScalar(s);
    r.rotation.set(.06 * Math.sin(x * 2.6), 0, .05 * Math.sin(x * 3.4));
    if (r.x) {
      for (const [c, z, lech] of [['tp', 1, 0], ['tt', -1, 0], ['sp', 1, 1.6], ['st', -1, 1.6]]) {
        r.x[c].rotation.set(-z * (.1 + .42 * Math.sin(x * 5.5 - lech)), z * .3 * Math.cos(x * 5.5 - lech), 0);
      }
      r.x.dau.rotation.z = .1 * Math.sin(x * 3);
    }
    hq.position.set(-.1, y + .1, 0);
    mo(hq, .55 * k);
    ho4.forEach((e, i) => {
      const z = i % 2 ? 1 : -1, xa = i > 1;
      e.position.set((xa ? -1.2 : .2) + .15 * Math.sin(x * 5 + i), y + (xa ? 1.7 : 1.15) + .08 * Math.sin(x * 6 + i * 2), z * (xa ? 1.85 : 1.6));
      e.rotation.x = z * .5;
      e.scale.setScalar(.46 * hien(x - .1 - i * .04, k));
    });
    v.ve(x * 1.3, k);
    d.ve(x, k);
    m.ve(x, k);
  }};
};
