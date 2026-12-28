// Lê Lợi: Thuận Thiên (ba vầng gươm), Rùa Vàng (mai rùa úp), Kiếm Quang Bộ (gươm ánh sáng)
import * as T from 'three';
import {TAU, V, K, L, S, nay, bat, R, RR, M, hat, dan, mo, dai} from './toolkit.js';
import {cv, VT} from './textures.js';
import {rua, sang} from './models.js';
import {nhom, dia, vetGio, vongNo, dom, toe} from './shared.js';

const LAM = M('#4f8fff', 1.1), TRANG = M('#b8d8ff', 1.2), VANG = M('#ffc14a', 1.1);
let vt;
// vầng gươm: trăng khuyết nằm ngang, bụng cong hướng tới trước
const vang = () => dan(vt ??= cv(128, 256, (c, w, h) => {
  const g = c.createRadialGradient(-30, 128, 75, -30, 128, 150);
  g.addColorStop(0, 'rgba(120,180,255,0)');
  g.addColorStop(.62, 'rgba(110,170,255,.45)');
  g.addColorStop(.86, '#dff0ff');
  g.addColorStop(.92, '#fff');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'destination-in';
  const q = c.createLinearGradient(0, 0, 0, h);
  q.addColorStop(.03, 'rgba(0,0,0,0)');
  q.addColorStop(.5, '#000');
  q.addColorStop(.97, 'rgba(0,0,0,0)');
  c.fillStyle = q;
  c.fillRect(0, 0, w, h);
}, true), 1.3, 2.6, LAM, {cong: .4, ro: 9});

export default {
  'thuan-thien': {
    don() {
      const s = [...Array(6)].map(vang), n = vongNo(LAM, 1.4), d = dai(18, LAM, .35), G = nhom(...s, n, d);
      return {G, ve(x, e, {A}) {
        const tu = e.k.bao * .75;
        s.forEach((q, i) => {
          const c = i % 3, sau = i > 2, u = (x - tu - c * .1 - sau * .03) / (e.no - tu - .2);
          q.position.set(L(A.x, .4, u), L(A.y, .8, K(u)) + (c - 1) * .12, L(A.z, 0, u));
          q.rotation.set([.5, -.5, 0][c], 0, .08);
          q.scale.setScalar((.6 + .35 * K(u)) * (c == 2 ? 1.2 : 1));
          mo(q, u > 0 ? (1 - S(u, .92, 1.25)) * Math.min(1, u * 9) * (sau ? .4 : 1) : 0);
        });
        n.position.set(A.x, 0, A.z);
        n.ve(x - .15);
        const u = S(x, tu, e.no);
        d.dat(q => [V(L(A.x, 0, q * u), .05, L(A.z, 0, q * u)), 1], V(0, 0, 1), u > 0 ? .7 * (1 - S(x, e.no, e.no + .3)) : 0, x);
      }};
    },
    dinh() {
      const s = [0, 1, 2].map(() => dan(VT.vong(), 2, 2, LAM, {ro: 9, cong: .4})), n = vongNo(TRANG, 1.4, 3), d = dia(LAM, 1), t = toe(24, TRANG, 1.2, 1.4), G = nhom(...s, n, d, t);
      return {G, ve(x, k) {
        d.ve(k * .7, x);
        n.ve(x % 1);
        t.ve(x);
        s.forEach((e, i) => { e.position.y = .3 + i * .4; e.rotation.set(.3 * Math.sin(x * 2 + i * 2), x * (i % 2 ? -4 : 4), .3 * Math.cos(x * 2 + i)); e.scale.setScalar(.68 - .07 * i); mo(e, k * .9 * S(x, i * .05, .15 + i * .05)); });
      }};
    }
  },
  'rua-vang': {
    nhacDich: (x, k) => .8 * nay(x, 0, .3) * k,
    don() {
      const n = vongNo(LAM, 1.8, 3), d = dai(22, LAM, .4), g = hat(26, VT.toa(), {cong: .5}), G = nhom(n, d, g);
      return {G, ve(x, e, {A}) {
        const u = S(x, e.k.bao * .5, e.no), k = 1 - S(x, e.no, e.no + .3), P = q => V(L(A.x, 0, q), .06, L(A.z, 0, q) + .25 * Math.sin(q * 9));
        d.dat(q => [P(q * u), 1], V(0, 0, 1), u > 0 ? k * .8 : 0, x);
        n.ve(x - .35);
        g.dat((i, o) => { const p = P(K(u - R(i, 1) * .12)); o.x = p.x; o.z = p.z + RR(i, 2, -.4, .4); o.y = .1 + R(i, 3) * .6 * Math.abs(Math.sin(x * 9 + i)); o.s = RR(i, 4, .06, .16); o.a = u > 0 && u < 1 ? 1 : 0; o.c = TRANG; });
      }};
    },
    dinh() {
      const r = rua(), v = new T.Mesh(new T.SphereGeometry(1, 36, 22, 0, TAU, 0, Math.PI * .55), sang(1, [.2, .13, .03], [.85, .5, .12], [1.7, 1.1, .32], {sau: false, hai: true})), d = dia(VANG, 1.6), n = vongNo(TRANG, 1.8, 3), t = toe(34, TRANG, 1.5, 1.7), G = nhom(r, v, d, n, t);
      v.renderOrder = 8;
      r.scale.setScalar(.92);
      r.rotation.y = .12;
      return {G, ve(x, k) {
        const a = nay(x, 0, .3);
        r.position.y = L(-1.3, .24, a) - (1 - k) * 1.5;
        r.boi(x);
        v.position.y = L(3, r.position.y + .5, S(x, .12, .34));
        v.scale.set(.98, 1.85, .92).multiplyScalar(nay(x, .1, .34) + .001);
        v.material.uniforms.a.value = .5 * k;
        v.material.uniforms.t.value = x;
        d.ve(k, x * .5);
        n.ve(x);
        t.ve(x);
      }};
    }
  },
  'kiem-quang': {
    chay() {
      const f = new T.Shape();
      f.moveTo(0, -.2); f.lineTo(2.3, -.17); f.quadraticCurveTo(2.9, -.1, 3.2, 0); f.quadraticCurveTo(2.9, .1, 2.3, .17); f.lineTo(0, .2);
      const luoi = (c, o) => new T.Mesh(new T.ShapeGeometry(f).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({color: new T.Color(...c), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, fog: false})), a = luoi([.25, .5, 1.3], .6), b = luoi([1.1, 1.2, 1.4], .85), chan = new T.Mesh(new T.BoxGeometry(.09, .07, .8), new T.MeshStandardMaterial({color: '#ffc45a', emissive: '#a86a10', metalness: .7, roughness: .3}));
      b.scale.set(.97, 1, .32);
      b.position.y = .01;
      a.renderOrder = b.renderOrder = 9;
      const kg = nhom(a, b, chan), v = vetGio(M('#a8ccff', 1.2), 22), s = [...Array(4)].map((_, i) => dai(22, i % 2 ? VANG : LAM, .07)), no = [0, 1].map(() => dan(VT.vong(), 2, 2, LAM, {dung: true, ro: 9})), d = dia(LAM, 1.2), G = nhom(kg, v, ...s, ...no, d);
      return {G, ve(x, k) {
        kg.position.set(.55, 1.02, 0);
        kg.scale.setScalar(nay(x, 0, .3) * k + .001);
        kg.rotation.z = L(1.4, .02, S(x, .08, .3));
        v.ve(x * 1.2, k);
        d.ve((1 - S(x, .4, .8)) * k, x * 2);
        no.forEach((e, i) => { const u = (x * 1.8 + i * .5) % 1; e.position.set(3 - u * 4.2, 1.02, 0); e.scale.setScalar(.15 + u * 1.05); mo(e, k * Math.sin(u * Math.PI) * .6); });
        s.forEach((e, i) => e.dat(w => { const q = 1 - w, r = .1 + q * .95, g = i / 4 * TAU + q * 4 - x * 7; return [V(3.4 - q * 5.4, 1.02 + Math.sin(g) * r * .8, Math.cos(g) * r), .4 + w * .6]; }, undefined, k * .8, x));
      }};
    }
  }
};
