// Trưng Trắc: Hồng Vũ (mưa lông vũ), Song Khóa (vòng đồng), Hồng Phi (cánh chim lạc)
import {TAU, V, K, L, S, nay, bat, R, RR, M, hat, dai} from './do-nghe.js';
import {VT} from './van.js';
import {vongDong, xich, canh} from './mo-hinh.js';
import {nhom, dia, vetGio, vongNo, toe, dom, bayToi} from './chung.js';

const DO = M('#ff3a22', 1.1), CAM = M('#ff9a2e', 1.2);

export default {
  'hong-vu': {
    don(w, dai_) {
      const h = hat(110, VT.long(), {cong: 0}), l = hat(9, VT.lac(), {cong: .2}), G = nhom(h, l), nua = dai_ / 2;
      return {G, ve(x, e) {
        const tat = 1 - S(x, e.het - .35, e.het + .1);
        l.dat((i, o) => {
          const u = (x - .1 - i * .03) / .9;
          o.x = L(-nua - 6, nua + 9, u);
          o.y = 2.6 + 1.7 * Math.sin(K(u) * Math.PI) + (i % 3) * .3;
          o.z = (i % 3 - 1) * w * .5 + .2 * Math.sin(i * 5);
          o.s = .85 * (1 + .2 * Math.sin(x * 18 + i));
          o.k = 1.6;
          o.a = bat(u, 0, .1, .85, 1);
          o.c = [1.5, .42, .14];
        });
        h.dat((i, o) => {
          const u = (x - e.k.bao * .7 - R(i, 1) * 1.3) / RR(i, 2, .4, .6), r = K(u);
          o.x = RR(i, 4, -nua, nua) + .15 * Math.sin(x * 4 + i);
          o.y = Math.max(.14, L(5, .1, r));
          o.z = RR(i, 5, -w, w);
          o.s = RR(i, 6, .5, .85);
          o.k = .27;
          o.r = Math.PI + (r < 1 ? .4 * Math.sin(x * 5 + i) : RR(i, 7, -1.5, 1.5));
          o.a = u < 0 ? 0 : Math.min(1, u * 8) * tat;
          o.c = [1.15, 1, .95];
        });
      }};
    },
    dinh() {
      const b = hat(26, VT.long(), {cong: 0}), d = dia(DO, 1), t = dom(16, DO, .8, 1.5), G = nhom(b, d, t);
      return {G, ve(x, k) {
        d.ve(k * .8, x);
        t.ve(x, k);
        b.dat((i, o) => {
          const a = i * 2.4 + x * .8, n = nay(x, i * .012, i * .012 + .2);
          o.x = Math.cos(a) * RR(i, 3, .28, .5);
          o.y = .14 + R(i, 1) * .75;
          o.z = Math.sin(a) * RR(i, 3, .28, .5);
          o.s = .46 * n;
          o.k = .27;
          o.r = RR(i, 4, -.9, .9) + Math.PI * (i % 2);
          o.a = k;
          o.c = [1.25, 1.1, 1];
        });
      }};
    }
  },
  'song-khoa': {
    don() {
      const v = [0, 1].map(() => vongDong(.3, .15)), d = [0, 1].map(() => dai(16, CAM, .1)), G = nhom(...v, ...d);
      return {G, ve(x, e, {A}) {
        for (const i of [0, 1]) {
          const u = K((x - e.k.bao - i * .03) / (e.k.bay - .03)), P = q => {
            const p = bayToi(A, q, .8 - i * .3, .2);
            p.z += Math.sin(q * Math.PI) * (i ? -.5 : .6) + (i ? -.14 : .14);
            return p;
          };
          v[i].position.copy(P(u));
          v[i].position.y += (.9 + .1 * Math.sin(x * 9 + i)) * (1 - S(u, 0, .4)); // xoay trên tay giơ cao rồi mới ném
          v[i].scale.setScalar(S(x, .05, .35) * (x > e.no ? 0 : 1.15) + .001);
          v[i].rotation.set(L(1.2, 0, u), x * 11, L(.6, 0, u));
          d[i].dat(q => [P(K(u - (1 - q) * .5)), q], undefined, u > 0 && x < e.no ? 1 : 0, x);
        }
      }};
    },
    dinh() {
      const v = [0, 1].map(() => vongDong(.17, .15)), d = dia(CAM, 1.5), n = vongNo(CAM, 1.6), t = toe(34, CAM), C = [], X = [];
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + .78;
        C.push(V(Math.cos(a) * 1.35, .3, Math.sin(a) * 1.2));
        X.push(xich(9));
      }
      const coc = C.map(() => vongDong(.03, .5)), G = nhom(...v, d, n, t, ...X, ...coc);
      return {G, ve(x, k) {
        const s = nay(x, 0, .18) * k;
        v.forEach((e, i) => { e.position.set(0, .16, i ? -.12 : .12); e.scale.setScalar(s + .001); });
        d.ve(k, x * .6);
        n.ve(x);
        t.ve(x);
        C.forEach((p, i) => {
          coc[i].position.set(p.x, L(2.2, .2, S(x, i * .03, .14 + i * .03)), p.z);
          coc[i].scale.setScalar(k + .001);
          X[i].visible = k > .3;
          X[i].noi(V(0, .16, p.z > 0 ? .12 : -.12), p, S(x, .12, .34));
        });
      }};
    }
  },
  'hong-phi': {
    chay() {
      const c = canh(VT.long(), .95), l = hat(26, VT.long(), {cong: 0}), v = vetGio(M('#ff7a4a', 1.1)), d = dia(DO, 1.1), G = nhom(c, l, v, d);
      c.rotation.y = -Math.PI / 2;
      return {G, ve(x, k) {
        const m = nay(x, 0, .4) * k, nh = Math.sin(x * 9) * .8;
        c.vo(K(m), nh);
        c.scale.setScalar(.6 * m + .001);
        c.position.set(-.2, 1.2, 0);
        v.ve(x, k);
        d.ve((1 - S(x, .4, .8)) * k, x * 2);
        l.dat((i, o) => {
          const u = (x * RR(i, 1, .8, 1.5) + R(i, 2)) % 1;
          o.x = -.3 - u * 3;
          o.y = RR(i, 3, .3, 2) - u * .4;
          o.z = RR(i, 4, -1, 1);
          o.s = RR(i, 5, .2, .38);
          o.k = .27;
          o.r = 1.5 + Math.sin(x * 4 + i);
          o.a = k * Math.min(1, u * 8) * (1 - u);
          o.c = [1.15, 1, .95];
        });
      }};
    }
  }
};
