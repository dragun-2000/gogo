// Khối bo tròn kiểu đồ chơi, dùng chung cho lớp học, đồ dùng và nhân vật của phần Học tập
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const KHO = new Map();
export const mau = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  if (!KHO.has(k))
    KHO.set(k, new T.MeshStandardMaterial({color: c, roughness: .62, ...o}));
  return KHO.get(k);
};
export const them = (cha, geo, m, x = 0, y = 0, z = 0, o = {}) => {
  const e = new T.Mesh(geo, typeof m == 'string' ? mau(m) : m);
  e.position.set(x, y, z);
  if (o.r)
    e.rotation.set(...o.r);
  if (o.s)
    e.scale.set(...o.s);
  e.castShadow = !o.khongBong;
  e.receiveShadow = true;
  cha.add(e);
  return e;
};
export const nhom = (cha, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  cha?.add(g);
  return g;
};
export const hop = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cau = (r, n = r < .05 ? 12 : r < .12 ? 18 : 26) => new T.SphereGeometry(r, n, n * .7 | 0);
export const tru = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);
export const nang = (r, l) => new T.CapsuleGeometry(r, l, 6, 16);
export const cung = (r, day, goc) => new T.TorusGeometry(r, day, 8, 20, goc);
// thân xoay quanh trục đứng theo đường viền [[bán kính, cao], ...]
export const tien = L => new T.LatheGeometry(new T.SplineCurve(L.map(p => new T.Vector2(...p))).getPoints(26), 32);
export const ve = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
