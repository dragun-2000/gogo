// Âu Cơ: Mây Tiên (mây và chim hạc), Bọc Trăm Trứng (vỏ trứng ngọc), Cánh Tiên (cánh trắng)
import * as T from 'three';
import {TAU, V, K, L, S, nay, bat, R, RR, M, hat, dai} from './toolkit.js';
import {VT} from './textures.js';
import {canh, sang} from './models.js';
import {nhom, dia, vetGio, vongNo, dom, bayToi} from './shared.js';

const NGOC = M('#5fe8d0', 1), MAY = [[.8, 1, .96], [1, .86, .94], [1, .96, .82], [.86, .92, 1], [1, 1, 1]], TIA = [M('#b8fff2', 1.1), M('#ffd6ee', 1.1), M('#fff0b0', 1.1)];
const trung = n => {
  const e = new T.InstancedMesh(new T.SphereGeometry(.1, 10, 8).scale(.82, 1.1, .82), sang(3, [.75, .88, .84], [.5, .8, .72], [.6, .55, .35]), n);
  e.frustumCulled = false;
  e.renderOrder = 7;
  return e;
};
const mt = new T.Matrix4(), q0 = new T.Quaternion();

export default {
  'may-tien': {
    don(_, __, ___, tam) {
      const m = hat(110, VT.may(), {cong: 0}), h = hat(5, VT.hac(), {cong: .2}), d = dia(NGOC, 1.5), g = dom(20, TIA[0], 1.4), G = nhom(m, h, d, g);
      return {G, ve(x, e) {
        const k = 1 - S(x, e.het + .05, e.het + .5), song = Math.min(tam, Math.max(0, x - e.k.bao) * e.k.lan), v = S(x, 0, .3);
        d.ve(v * k, -x);
        g.ve(x, v * k);
        m.dat((i, o) => {
          const a = R(i, 1) * TAU + x * .6, r = L(.5 + R(i, 2) * .5, song * RR(i, 3, .7, 1), S(song, 0, .5));
          o.x = Math.cos(a) * r;
          o.y = .15 + R(i, 4) * .45;
          o.z = Math.sin(a) * r;
          o.s = L(.4, RR(i, 5, .9, 1.7), song / tam);
          o.r = i + x * .4;
          o.a = v * k * .6;
          o.c = MAY[i % 5];
        });
        h.dat((i, o) => {
          const a = i / 5 * TAU + x * 1.6, r = 1.1 + song * .8;
          o.x = Math.cos(a) * r;
          o.y = 1 + song * .16 + .2 * Math.sin(x * 5 + i);
          o.z = Math.sin(a) * r;
          o.s = .8 * v;
          o.k = Math.sin(a) > 0 ? -1 : 1;
          o.a = k;
          o.c = [.95, 1.1, 1.08];
        });
      }};
    },
    dinh() {
      const m = hat(36, VT.may(), {cong: 0}), h = hat(2, VT.hac(), {cong: .2}), d = dia(NGOC, 1), g = dom(14, TIA[1], .8, 1.6), G = nhom(m, h, d, g);
      return {G, ve(x, k) {
        d.ve(k * .7, -x);
        g.ve(x, k);
        m.dat((i, o) => { const a = R(i, 2) * TAU + x * RR(i, 3, .6, 1.4), r = RR(i, 4, .15, .75); o.x = Math.cos(a) * r; o.y = .1 + R(i, 5) * .5; o.z = Math.sin(a) * r; o.s = RR(i, 6, .4, .75) * S(x, 0, .25); o.r = i + x * .4; o.a = k * .62; o.c = MAY[i % 5]; });
        h.dat((i, o) => { const a = i * Math.PI + x * 2.4; o.x = Math.cos(a) * .85; o.y = 1.5 + .15 * Math.sin(x * 4 + i); o.z = Math.sin(a) * .85; o.s = .55; o.k = Math.cos(a) > 0 ? 1 : -1; o.a = k; o.c = [.95, 1.1, 1.08]; });
      }};
    }
  },
  'boc-trung': {
    don() {
      const n = 40, E = trung(n), g = dai(16, NGOC, .2), G = nhom(E, g);
      return {G, ve(x, e, {A}) {
        const k = 1 - S(x, e.no, e.no + .12);
        for (let i = 0; i < n; i++) {
          const u = S(x, e.k.bao * .8 + R(i, 1) * .12, e.no - .12 + R(i, 1) * .12), b = i * .9 + x * 6, p = bayToi(A, u, .7, .3 + R(i, 3) * 1.4), r = L(.7, .5, u);
          p.y += Math.sin(b) * r * .7;
          p.z += Math.cos(b) * r;
          E.setMatrixAt(i, mt.compose(p, q0, V(1, 1, 1).multiplyScalar(S(x, R(i, 2) * .3, .15 + R(i, 2) * .3) * k + .001)));
        }
        E.instanceMatrix.needsUpdate = true;
        const h = K((x - e.k.bao) / e.k.bay);
        g.dat(q => [bayToi(A, K(h - (1 - q) * .5), .7), q], undefined, h > 0 ? k * .7 : 0, x);
      }};
    },
    dinh() {
      const n = 100, E = trung(n), v = new T.Mesh(new T.SphereGeometry(1, 36, 24), sang(3, [.12, .34, .32], [.4, .95, .84], [.5, .65, .5], {sau: false})), d = dia(NGOC, 1.35), no = vongNo(NGOC, 1.5), g = dom(20, TIA[2], 1.2, 2.4), G = nhom(E, v, d, no, g);
      v.position.y = 1.02;
      v.renderOrder = 8;
      return {G, ve(x, k) {
        const s = nay(x, -.05, .25), vo = 1 - k;
        for (let i = 0; i < n; i++) {
          const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + x * .5, q = L(1.9, 1, S(x, 0, .22)) * (1 + vo * 1.1);
          E.setMatrixAt(i, mt.compose(V(Math.cos(a) * r * .84 * q, 1.02 + y * 1.12 * q - vo * vo * .6, Math.sin(a) * r * .84 * q), q0, V(1, 1, 1).multiplyScalar(k * .95 + .001)));
        }
        E.instanceMatrix.needsUpdate = true;
        v.scale.set(.86 * s, 1.15 * s, .86 * s);
        v.material.uniforms.a.value = k * .7;
        v.material.uniforms.t.value = x * .5;
        d.ve(k, x * .6);
        no.ve(x);
        g.ve(x, k);
      }};
    }
  },
  'canh-tien': {
    nhac: (x, k) => k * (.22 + .05 * Math.sin(x * 6)),
    chay() {
      const c = canh(VT.longN(), .8, 1.1), v = vetGio(M('#d6fff6', 1.1)), l = [0, 1, 2].map(i => dai(22, [M('#7ff5e4', 1), M('#fff0c0', .95), M('#ffd0ea', .95)][i], .13)), h = hat(18, VT.longN(), {cong: 0}), m = hat(20, VT.may(), {cong: 0, sau: -1}), d = dia(NGOC, 1.1), G = nhom(c, v, ...l, h, m, d);
      c.rotation.y = -Math.PI / 2;
      return {G, ve(x, k) {
        const n = nay(x, 0, .4) * k;
        c.vo(K(n), .8 * Math.sin(x * 6));
        c.scale.setScalar(.62 * n + .001);
        c.position.set(-.2, 1.45, 0);
        v.ve(x, k);
        d.ve((1 - S(x, .4, .8)) * k, -x * 2);
        l.forEach((e, i) => e.dat(u => [V(-.1 - (1 - u) * 3, .75 + i * .18 + .16 * Math.sin((1 - u) * 5 - x * 6 + i * 1.4) * (1.2 - u), (i - 1) * .35 + .18 * Math.sin((1 - u) * 4 - x * 5 + i)), .4 + .8 * Math.sin(u * Math.PI)], undefined, k * .85, x));
        h.dat((i, o) => { const u = (x * RR(i, 1, .6, 1.1) + R(i, 2)) % 1; o.x = -.3 - u * 2.8; o.y = RR(i, 3, .6, 2.2) - u * .4; o.z = RR(i, 4, -1, 1); o.s = RR(i, 5, .18, .34); o.k = .27; o.r = 1.5 + Math.sin(x * 3 + i); o.a = k * Math.min(1, u * 7) * (1 - u); o.c = [.95, 1, 1]; });
        m.dat((i, o) => { const u = (x * 1.4 + R(i, 1)) % 1; o.x = .4 - u * 2.8; o.y = .12 + .25 * R(i, 2); o.z = RR(i, 3, -.5, .5); o.s = .3 + u * .5; o.r = i; o.a = k * Math.sin(u * Math.PI) * .5; o.c = MAY[i % 5]; });
      }};
    }
  }
};
