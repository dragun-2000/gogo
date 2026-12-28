// Nền tảng của trận: toạ độ trên đường, bộ nhớ máy, dựng lưới có màu
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';


export function nen(game) {
  const {chg, scene, sun, Pt, D} = game;

  const $ = i => document.getElementById(i);
  const TAU = Math.PI * 2;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const lp = (a, b, t) => a + (b - a) * t;
  const W = [0, 3.7, 1.95, 2.6][chg];
  const ra = (a, b) => a + Math.random() * (b - a);
  const TRUOC = new Set(scene.children);
  sun.shadow.normalBias = .09;
  const nho = {
    get: k => {
      try { return localStorage.getItem('chaybay.' + k); } catch { return null; }
    },
    set: (k, v) => {
      try { localStorage.setItem('chaybay.' + k, v); } catch {}
    }
  };
  const P = (m, t, h = 0) => {
    const p = Pt(D.S + m / 4, t, h + .06);
    return new T.Vector3(p[0], p[2], -p[1]);
  };
  const huong = m => {
    const a = P(m - 1.5, 0), b = P(m + 1.5, 0);
    return Math.atan2(b.x - a.x, b.z - a.z);
  };
  // ---- dựng lưới có màu
  const o3 = new T.Object3D();

  const pc = (g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
    g = g.index ? g.toNonIndexed() : g;
    o3.position.set(x, y, z);
    o3.rotation.set(rx, ry, rz);
    o3.scale.set(sx, sy, sz);
    o3.updateMatrix();
    g.applyMatrix4(o3.matrix);
    const n = g.attributes.position.count, k = new T.Color(c), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++)
      a.set([k.r, k.g, k.b], i * 3);
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    g.deleteAttribute('uv');
    return g;
  };

  const gop = L => mergeGeometries(L);
  const vm = new T.MeshStandardMaterial({vertexColors: true, roughness: .72});
  const vk = new T.MeshStandardMaterial({vertexColors: true, roughness: .38, metalness: .55});
  const cy = (r, R2, h, n = 12) => new T.CylinderGeometry(r, R2, h, n);
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 5, 12);
  const sp = (r, a = 18, b = 14) => new T.SphereGeometry(r, a, b);
  Object.assign(game, {$, TAU, cl, lp, W, ra, TRUOC, nho, P, huong, pc, gop, vm, vk, cy, cap, sp});
}
