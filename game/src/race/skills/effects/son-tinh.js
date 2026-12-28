// Sơn Tinh: Thạch Hãm (đất lún), Sơn Phong (núi vây), Sơn Bộ (bậc đá)
import * as T from 'three';
import {TAU, V, K, L, S, nay, bat, R, RR, M, hat, mo} from './toolkit.js';
import {VT} from './textures.js';
import {gieo, vachNui, tang, gopKhoi, nut1, nut2} from './models.js';
import {dan} from './toolkit.js';
import {nhom, dia, bui, vetGio, toe} from './shared.js';

const REU = M('#9ad82e', 1), DAT = [.5, .45, .36], nut = (r, t) => dan(t, r * 2, r * 2, [1, 1, 1], {cong: 0, ro: 3});
// phiến đá nghiêng quanh một vòng, gộp thành một khối
const phien = (hang, hat_) => {
  gieo(hat_);
  const G = new T.Group();
  hang.forEach(([n, r, ngh, co, day], v) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + v * .3, h = tang(co * RR(i, v, .85, 1.15), day, v < 2 && R(i, v + 5) < .5);
      h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      h.rotation.set(-Math.sin(a) * ngh, R(i, 9), Math.cos(a) * ngh);
      G.add(h);
    }
  });
  return gopKhoi(G);
};

export default {
  'thach-ham': {
    don(w, _, bk) {
      const e0 = nut(bk * 1.35, nut2()), p = phien([[6, .5, .5, .22, .16], [9, .86, .32, .2, .12]], 31), b = bui(22, DAT, bk), t = toe(18, [.42, .39, .33], 1, 1, VT.da(), .14, 0), G = nhom(e0, p, b, t);
      return {G, ve(x, e) {
        const k = 1 - S(x, e.het - .5, e.het), n = nay(x, .1, e.k.bao);
        e0.scale.setScalar(L(.4, 1, S(x, 0, e.k.bao)));
        mo(e0, S(x, 0, .15) * k);
        p.scale.set(bk, n, bk);
        p.position.y = L(-.3, .03, n) - (1 - k) * .4;
        p.visible = n > .01 && k > .01;
        b.ve(x - .1, 1);
        t.ve(x - .1);
      }};
    },
    dinh() {
      const p = phien([[5, .34, .7, .16, .13], [7, .55, .4, .15, .09]], 17), b = hat(14, VT.may(), {cong: 0, sau: -2}), t = toe(16, [.42, .39, .33], .9, 1, VT.da(), .13, 0), G = nhom(p, b, t);
      return {G, ve(x, k) {
        const n = nay(x, 0, .25) * k;
        p.scale.set(1, n + .001, 1);
        p.position.y = .02 + .03 * Math.abs(Math.sin(x * 9));
        p.rotation.y = .06 * Math.sin(x * 9);
        t.ve(x);
        b.dat((i, o) => { const u = (x * 1.3 + R(i, 1)) % 1; o.x = -.2 - u * 1.4; o.y = .1 + u * .3; o.z = RR(i, 2, -.4, .4); o.s = .25 + u * .5; o.r = i; o.a = k * (1 - u) * .45; o.c = DAT; });
      }};
    }
  },
  'son-phong': {
    don() {
      const N = [...Array(6)].map((_, i) => { const e = nut(.6, nut1()); e.rotation.y = i * 1.7; return e; }), b = bui(18, DAT, .5), G = nhom(...N, b);
      return {G, ve(x, e, {A}) {
        const u = K((x - e.k.bao * .6) / (e.no - e.k.bao * .6)), k = 1 - S(x, e.no, e.no + .3);
        N.forEach((q, i) => {
          const f = (i + .5) / 6;
          q.position.x = L(A.x, 0, f);
          q.position.z = L(A.z, 0, f);
          mo(q, S(u, f - .1, f) * k);
        });
        b.position.set(L(A.x, 0, u), 0, L(A.z, 0, u));
        b.ve((x * 2.2) % .7, u > 0 && u < 1 ? .8 : 0);
      }};
    },
    dinh() {
      gieo(12);
      // chừa phía sau lưng thấp hơn để người bị vây vẫn thấy đường
      const N = [[.55, 2.5, .8], [-.6, 2.2, .8], [1.75, 1.5, .72], [-1.8, 1.3, .7], [2.75, .7, .6], [-2.7, .6, .6]].map(([a, h, w]) => {
        const n = vachNui(w, h, w * .8);
        n.position.set(Math.cos(a) * .95, 0, Math.sin(a) * .88);
        n.rotation.y = a * 1.3;
        return [n, h];
      });
      const e0 = nut(1.7, nut2()), b = bui(26, DAT, 1.3), t = toe(26, [.42, .39, .33], 1.3, 1.6, VT.da(), .17, 0), la = hat(18, VT.la(), {cong: 0}), G = nhom(...N.map(q => q[0]), e0, b, t, la);
      return {G, ve(x, k) {
        N.forEach(([n, h], i) => { n.position.y = -h * (1 - nay(x, i * .02, .2 + i * .02)) - (1 - k) * h - .03; });
        mo(e0, S(x, 0, .1) * k);
        b.ve(x, 1);
        t.ve(x);
        la.dat((i, o) => { const u = (x * .5 + R(i, 1)) % 1; o.x = RR(i, 2, -1.2, 1.2) + .2 * Math.sin(x * 2 + i); o.y = 2.6 * (1 - u); o.z = RR(i, 3, -1.2, 1.2); o.s = .16; o.k = .5; o.r = x * 3 + i; o.a = k * S(x, .15, .3); o.c = [.3, .6, .12]; });
      }};
    }
  },
  'son-bo': {
    nhac: (x, k) => k * (.3 + .1 * Math.abs(Math.sin(x * 9))),
    chay() {
      gieo(44);
      const H = [...Array(5)].map(() => tang(.42, .5, true)), b = hat(24, VT.may(), {cong: 0, sau: -2}), t = hat(18, VT.da(), {cong: 0}), v = vetGio(M('#c8ff7a', 1)), d = dia(REU, 1.1), G = nhom(...H, b, t, v, d);
      return {G, ve(x, k, r) {
        // bậc đá đứng yên trên đường, nhô lên đúng lúc chân tới rồi sụt xuống phía sau
        const buoc = 1.15, dau = Math.floor(r.m / buoc) - 2;
        for (let i = dau; i < dau + 5; i++) {
          const h = H[((i % 5) + 5) % 5], q = i * buoc - r.m;
          h.position.set(q, L(-.56, -.22, bat(q, -2.6, -.7, .4, 1.5)) * k - (1 - k) * .6, i % 2 ? .12 : -.12);
          h.rotation.y = i * 1.7;
        }
        b.dat((i, o) => { const u = (x * 1.8 + R(i, 1)) % 1; o.x = .2 - u * 2.6; o.y = .08 + u * .4 * R(i, 2); o.z = RR(i, 3, -.5, .5); o.s = .25 + u * .6; o.r = i; o.a = k * (1 - u) * .45; o.c = DAT; });
        t.dat((i, o) => { const u = (x * RR(i, 1, 1, 1.8) + R(i, 2)) % 1; o.x = .2 - u * 2.4; o.y = .1 + Math.sin(u * Math.PI) * RR(i, 3, .2, .9); o.z = RR(i, 4, -.6, .6); o.s = RR(i, 5, .05, .12); o.r = x * 9; o.a = k * (1 - u); o.c = [.45, .42, .34]; });
        v.ve(x, k);
        d.ve((1 - S(x, .4, .8)) * k, x * 2);
      }};
    }
  }
};
