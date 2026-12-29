// Lạc Long Quân: Long Uy (rồng gầm), Long Trói (rồng quấn), Long Hành (cưỡi rồng nước)
import * as T from 'three';
import {TAU, V, K, L, S, bat, R, RR, M, hat, dan, mo} from './toolkit.js';
import {VT} from './textures.js';
import {rong, huong} from './models.js';
import {nhom, dia, vetGio, vongNo, dom} from './shared.js';

const NUOC = M('#2fd8ff', .95), BOT = M('#c4f7ff', 1.1);

export default {
  'long-uy': {
    don(_, __, ___, tam) {
      const r = rong(80, .5), d = dia(NUOC, 1.6), s = [0, 1, 2].map(() => dan(VT.vong(), 2, 2, NUOC)), g = hat(70, VT.toa(), {cong: .5}), G = nhom(r, d, ...s, g);
      return {G, ve(x, e) {
        const q = S(x, 0, e.k.bao), k = 1 - S(x, e.het, e.het + .4), song = Math.max(0, x - e.k.bao) * e.k.lan, gam = bat(x, .45, .55, .9, 1.1);
        d.ve(S(x, 0, .2) * k, x);
        r.visible = k > .02;
        r.dat(u => {
          const v = q - (1 - u) * Math.min(1, q + .02), a = v * TAU * 1.2 + 2.6, dn = S(v, .8, 1);
          return V(Math.cos(a) * L(1.15, .5, v) * (1 - dn) + dn * .7, -.1 + v * 2.55 - (1 - k) * 1.8, Math.sin(a) * L(1.15, .5, v) * (1 - dn));
        }, u => (.03 + .15 * Math.pow(u, .6)) * Math.min(1, q * 3) * k, x * 2);
        r.dau.quaternion.identity();
        huong(r.dau, V(1, -.12 + .1 * Math.sin(x * 40) * gam, 0));
        r.dau.scale.setScalar((.5 + .05 * gam) * k * S(q, .1, .4) + .001);
        s.forEach((o, i) => {
          const c = Math.min(tam, song - i * .9);
          o.scale.setScalar(Math.max(.01, c));
          mo(o, c > 0 ? (1 - i * .25) * k * (1 - .5 * S(c, tam * .8, tam)) : 0);
        });
        g.dat((i, o) => {
          const a = R(i, 1) * TAU, c = Math.min(tam, song) * RR(i, 2, .85, 1.02), u = (x * 3 + R(i, 3)) % 1;
          o.x = Math.cos(a) * c;
          o.y = .1 + Math.sin(u * Math.PI) * RR(i, 4, .3, 1.3);
          o.z = Math.sin(a) * c;
          o.s = RR(i, 5, .06, .2);
          o.a = song > 0 ? k * (1 - u) : 0;
          o.c = BOT;
        });
      }};
    },
    dinh() {
      const s = [0, 1, 2].map(() => dan(VT.vong(), 2, 2, NUOC, {ro: 9})), d = dia(NUOC, 1), g = dom(22, BOT, .8, 1.5, .12), G = nhom(...s, d, g);
      return {G, ve(x, k) {
        d.ve(k * .7, -x);
        g.ve(x, k);
        s.forEach((e, i) => {
          e.position.y = .3 + i * .42 + .05 * Math.sin(x * 4 + i);
          e.scale.setScalar(.72 - .08 * i);
          e.rotation.set(.16 * Math.sin(x * 2 + i * 2), x * (i % 2 ? -3 : 3), .14 * Math.cos(x * 2 + i));
          mo(e, k * .9 * S(x, i * .05, .15 + i * .05));
        });
      }};
    }
  },
  'long-troi': {
    don() {
      const r = rong(50, .42), g = hat(30, VT.toa(), {cong: .5}), G = nhom(r, g);
      return {G, ve(x, e, {A, D}) {
        const h = K((x - e.k.bao * .5) / (e.no - e.k.bao * .5)), k = 1 - S(x, e.no, e.no + .2), dl = Math.min(.95, 4 / Math.max(3, D));
        const P = v => V(L(A.x, 0, v), L(A.y, .7, v) + .3 * Math.sin(v * D * 1.1 - x * 6) * Math.sin(v * Math.PI), L(A.z, 0, v) + .35 * Math.sin(v * D * .9 - x * 5) * Math.sin(v * Math.PI));
        r.visible = h > .01 && k > .02;
        r.dat(u => P(K(h - (1 - u) * dl * Math.min(1, h / dl + .001))), u => (.02 + .13 * Math.pow(Math.sin(Math.PI * Math.min(.58, .05 + u * .56)), .8)) * k, x * 3);
        r.dau.scale.setScalar(.42 * k + .001);
        g.dat((i, o) => { const p = P(K(h - R(i, 1) * .15)); o.x = p.x + RR(i, 2, -.3, .3); o.y = p.y + RR(i, 3, -.3, .3); o.z = p.z + RR(i, 4, -.3, .3); o.s = RR(i, 5, .06, .16); o.a = h > .01 ? k * .9 : 0; o.c = BOT; });
      }};
    },
    dinh() {
      const r = rong(110, .42), d = dia(NUOC, 1.4), n = vongNo(NUOC, 1.5), g = dom(30, BOT, 1.1, 2.1, .12), G = nhom(r, d, n, g);
      return {G, ve(x, k) {
        const h = S(x, -.08, .32), xiet = 1 - .08 * bat(x, .3, .4, .55, .8) - .06 * bat(x, .85, .95, 1.1, 1.3);
        r.dat(u => {
          const v = u * h, a = Math.PI + v * TAU * 3.2, dn = S(v, .9, 1);
          return V(Math.cos(a) * L(.72, .56, v) * xiet, .22 + v * 1.55 + dn * .25, Math.sin(a) * L(.72, .56, v) * xiet);
        }, u => (.02 + .105 * Math.pow(Math.sin(Math.PI * Math.min(.6, .05 + u * .58)), .8)) * k, x * 3);
        if (h > .95)
          huong(r.dau, V(-1, -.1, .5 * Math.sin(x * 3)));
        r.dau.scale.setScalar(.42 * k + .001);
        d.ve(k, -x);
        n.ve(x);
        g.ve(x, k);
      }};
    }
  },
  'long-hanh': {
    dang: 'luot',
    nhac: (x, k) => k * (.8 + .07 * Math.sin(x * 5)),
    chay() {
      const r = rong(70, .56), b = hat(36, VT.may(), {cong: .3, sau: -1}), g = hat(50, VT.toa(), {cong: .5}), v = vetGio(M('#8fefff', 1.1)), d = dia(NUOC, 1.2), G = nhom(r, b, g, v, d);
      return {G, ve(x, k) {
        r.dat(u => {
          const q = -2.6 + u * 4.2, giua = S(q, -1, -.2) * (1 - S(q, .5, 1.2));
          return V(q, L(-.6, .58, k) + .07 * Math.sin(x * 5) + .12 * Math.sin(q * 1.9 - x * 7) * (1 - giua * .8) + 1.15 * S(q, .55, 1.6), .28 * Math.sin(q * 1.6 - x * 5) * (1 - giua) * (1 - S(q, .5, 1)) + 1.02 * S(q, .35, 1.5));
        }, u => .03 + .22 * Math.pow(Math.sin(Math.PI * Math.min(.58, .04 + u * .56)), .8), x * 3);
        huong(r.dau, V(1, -.12 + .08 * Math.sin(x * 4), -.35 + .1 * Math.sin(x * 2.3)));
        r.dau.scale.setScalar(.64 * k + .001);
        d.ve((1 - S(x, .4, .8)) * k, x * 2);
        v.ve(x, k);
        b.dat((i, o) => { const u = (x * 1.9 + R(i, 1)) % 1, s = i % 2 ? 1 : -1; o.x = 1.2 - u * 3.6; o.y = .1 + .35 * Math.sin(u * 3) * R(i, 2); o.z = s * (.25 + u * .7); o.s = .25 + u * .5; o.r = i; o.a = k * Math.sin(u * Math.PI) * .5; o.c = [.8, 1, 1.05]; });
        g.dat((i, o) => { const u = (x * RR(i, 1, 1.2, 2.2) + R(i, 2)) % 1, s = i % 2 ? 1 : -1; o.x = 1.4 - u * 3.4; o.y = .1 + Math.sin(u * Math.PI) * RR(i, 3, .2, 1); o.z = s * (.2 + u * RR(i, 4, .4, 1.2)); o.s = RR(i, 5, .05, .14); o.a = k * (1 - u); o.c = BOT; });
      }};
    }
  }
};
