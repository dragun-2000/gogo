// Mảnh hiệu ứng nhiều chiêu dùng chung: mặt trống dưới chân, lửa, bụi, vệt gió, vòng nổ.
import * as T from 'three';
import {TAU, V, K, L, R, RR, hat, dan, mo, it} from './toolkit.js';
import {VT} from './textures.js';
import {gieo} from './models.js';

// Mỗi hiệu ứng là một nhóm: them() để bỏ hình vào, ve() cập nhật theo giây
export const nhom = (...e) => { const G = new T.Group(); if (e.length) G.add(...e); return G; };

// Mặt trống đồng xoay dưới chân, dấu chung của mọi anh hùng
export const dia = (c, r = 1.1) => {
  const e = dan(VT.trong(), r * 2, r * 2, c);
  e.ve = (a, goc) => { mo(e, a); e.rotation.y = goc; };
  return e;
};

const mauLua = u => u < .3 ? [1.9, 1.05 * (1 - u), .22] : u < .65 ? [1.6, .5 * (1.3 - u), .05] : [.8 * (1.4 - u), .09, .03];
export const LUA = mauLua;

// Lửa cháy trên một khoảng. f(i) => [x, z] chỗ cháy
export const lua = (n, f, cao = .8, co = .55) => {
  const h = hat(n = it(n), VT.lua(), {cong: .5}), cho = [...Array(n)].map((_, i) => f(i));
  h.ve = (t, k) => h.dat((i, o) => {
    const u = (t * RR(i, 1, .9, 1.8) + R(i, 2)) % 1;
    o.x = cho[i][0] + .1 * Math.sin(t * 5 + i) * u;
    o.y = .06 + u * cao * RR(i, 4, .5, 1.2);
    o.z = cho[i][1];
    o.s = co * RR(i, 6, .6, 1.2) * (1 - u * .6);
    o.r = R(i, 7) * 6 + t * 2;
    o.a = k * Math.sin(u * Math.PI) * .8;
    o.c = mauLua(u);
  });
  return h;
};
export const quanhChan = (r0, r1) => i => { const a = R(i, 31) * TAU, r = RR(i, 32, r0, r1); return [Math.cos(a) * r, Math.sin(a) * r]; };

export const bui = (n, c = [.55, .5, .42], r = 1.2) => {
  const h = hat(it(n), VT.may(), {cong: 0, sau: -2});
  h.ve = (t, k, x = 0) => h.dat((i, o) => {
    const u = K(t * RR(i, 1, .8, 1.4)), a = R(i, 2) * TAU;
    o.x = x + Math.cos(a) * r * (.35 + u * .9);
    o.y = .1 + u * RR(i, 3, .1, .6);
    o.z = Math.sin(a) * r * (.35 + u * .9);
    o.s = .35 + u * .8;
    o.r = a;
    o.a = t > 0 ? k * (1 - u) * .55 : 0;
    o.c = c;
  });
  return h;
};

// Vệt gió lùi về sau khi chạy nhanh, là nét dài nằm dọc đường nên dùng hộp dẹt chứ không dùng hạt
export const vetGio = (c, n = 16) => {
  const e = new T.InstancedMesh(new T.BoxGeometry(1, .018, .018), new T.MeshBasicMaterial({transparent: true, opacity: .55, depthWrite: false, fog: false}), n), k = new T.Matrix4(), q = new T.Quaternion();
  e.material.color.setRGB(...c);
  e.frustumCulled = false;
  e.ve = (t, a) => {
    for (let i = 0; i < n; i++) {
      const u = (t * RR(i, 1, 1.6, 2.8) + R(i, 2)) % 1, g = RR(i, 3, -.5, Math.PI + .5), r = RR(i, 4, .75, 1.35);
      e.setMatrixAt(i, k.compose(V(2.2 - u * 4.6, .9 + Math.sin(g) * r * .8, Math.cos(g) * r), q, V(a * Math.sin(u * Math.PI) * RR(i, 5, .5, 1.3), 1, 1)));
    }
    e.instanceMatrix.needsUpdate = true;
    e.visible = a > .01;
  };
  return e;
};

export const vongNo = (c, r = 1.4, n = 2) => {
  const G = nhom(...[...Array(n)].map(() => dan(VT.vong(), 2, 2, c)));
  G.ve = t => G.children.forEach((e, i) => {
    const u = (t - i * .14) / .6;
    e.scale.setScalar(.2 + K(u) * r);
    mo(e, u > 0 && u < 1 ? 1 - u : 0);
  });
  return G;
};

// Đốm sáng bay lên quanh người
export const dom = (n, c, r = 1.1, cao = 2.2, co = .1) => {
  const h = hat(it(n), VT.toa(), {cong: .6});
  h.ve = (t, k) => h.dat((i, o) => {
    const u = (t * RR(i, 1, .5, 1.1) + R(i, 2)) % 1, a = R(i, 3) * TAU + t * .6, q = r * RR(i, 4, .5, 1);
    o.x = Math.cos(a) * q;
    o.y = u * cao;
    o.z = Math.sin(a) * q;
    o.s = co * RR(i, 5, .5, 1.4);
    o.a = k * Math.sin(u * Math.PI);
    o.c = c;
  });
  return h;
};

// Đốm sáng bắn ra một lần lúc trúng
export const toe = (n, c, r = 1.3, cao = 1.3, map = VT.toa(), co = .12, cong = .6) => {
  const h = hat(it(n), map, {cong});
  h.ve = (t, k = 1) => h.dat((i, o) => {
    const u = K(t * RR(i, 1, 1.1, 2)), a = R(i, 2) * TAU;
    o.x = Math.cos(a) * (.3 + u * r);
    o.y = .15 + Math.sin(u * Math.PI) * RR(i, 3, .3, 1) * cao;
    o.z = Math.sin(a) * (.3 + u * r);
    o.s = co * RR(i, 4, .5, 1.4);
    o.r = t * 8 * RR(i, 5, -1, 1);
    o.a = t > 0 && u < 1 ? k * (1 - u * u) : 0;
    o.c = c;
  });
  return h;
};

// Đường bay từ người ra chiêu (A) tới mục tiêu (gốc toạ độ)
export const bayToi = (A, u, cao = .6, y = .8) => {
  const p = V(L(A.x, 0, u), L(A.y, y, u), L(A.z, 0, u));
  p.y += Math.sin(K(u) * Math.PI) * cao;
  return p;
};
export {gieo};
