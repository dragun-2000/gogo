// Thánh Gióng: Thiết Kỵ (ngựa sắt phun lửa), Đạp Sơn (lồng tre vàng), Thần Mã (cưỡi ngựa sắt)
import * as T from 'three';
import {TAU, V, K, L, S, nay, bat, R, RR, M, hat, dan, mo} from './toolkit.js';
import {VT} from './textures.js';
import {ngua, gopKhoi, nut1} from './models.js';
import {nhom, dia, lua, LUA, quanhChan, bui, vetGio, vongNo, dom} from './shared.js';

const VANG = M('#ffb02e', 1.1);

export default {
  'thiet-ky': {
    don(w, dai_) {
      const n = ngua(), nua = dai_ / 2, v = [-1, 1].map(s => dan(VT.chay(), dai_ + .4, w, [1.6, .9, .7], {cong: .3})), f = lua(70, i => [RR(i, 21, -nua, nua), RR(i, 22, -w, w)], .9, .7), p = hat(50, VT.lua(), {cong: .5}), b = bui(18, [.35, .3, .26], .8), G = nhom(n, ...v, f, p, b);
      v.forEach((e, i) => { e.position.z = (i - .5) * w; e.rotation.y = i * Math.PI; });
      n.scale.setScalar(1.2);
      return {G, ve(x, e) {
        const u = (x - .25) / 1, X = L(-nua - 7, nua + 8, u), co = u > 0 && u < 1, k = (1 - S(x, e.het - .4, e.het)), q = S(X, -nua, nua) * k;
        n.visible = co;
        n.position.set(X, .06 + .1 * Math.abs(Math.sin(x * 12)), 0);
        n.phi(x * 3);
        v.forEach(o => mo(o, q));
        f.ve(x, q);
        b.ve((x * 2) % .7, co ? .8 : 0, X - .8);
        p.dat((i, o) => {
          const c = (x * 2.4 + R(i, 1)) % 1;
          if (i % 2) { o.x = X + 1.7 + c * 1.7; o.y = 1.75 - c * 1.2; o.z = RR(i, 2, -.4, .4) * c * 2; o.s = .25 + c * .7; }
          else { o.x = X + (i % 4 ? .75 : -.95) - c * 1.4; o.y = (i % 4 ? 2 - R(i, 3) * .7 : 1.4) + c * .4; o.z = 0; o.s = .42 * (1 - c * .5); }
          o.a = co ? (1 - c) * .9 : 0;
          o.r = i + x * 3;
          o.c = LUA(c);
        });
      }};
    },
    dinh() {
      const f = lua(34, quanhChan(.25, .7), .8, .5), d = dia(M('#ff5a14', 1.1), .95), t = dom(16, [1.8, .7, .15], .8, 1.8, .07), G = nhom(f, d, t);
      return {G, ve(x, k) { f.ve(x, k * S(x, 0, .2)); d.ve(k * .8, x); t.ve(x, k); }};
    }
  },
  'dap-son': {
    don() {
      const N = [...Array(6)].map((_, i) => { const e = dan(nut1(), 1.2, 1.2, [1.2, 1, .6], {cong: .2, ro: 3}); e.rotation.y = i * 2; return e; }), n = vongNo(VANG, 1.5), b = bui(16), G = nhom(...N, n, b);
      return {G, ve(x, e, {A}) {
        const k = 1 - S(x, e.no, e.no + .3), u = K((x - e.k.bao * .7) / (e.no - e.k.bao * .7));
        n.position.set(A.x, 0, A.z);
        b.position.copy(n.position);
        n.ve(x - .25);
        b.ve(x - .25, 1);
        N.forEach((q, i) => { const f = (i + .5) / 6; q.position.x = L(A.x, 0, f); q.position.z = L(A.z, 0, f); mo(q, S(u, f - .1, f) * k); });
      }};
    },
    dinh() {
      const n = 12, C = new T.Group(), tre = new T.MeshStandardMaterial({color: '#d99a22', roughness: .45, metalness: .1, emissive: '#6a3600', emissiveIntensity: .35}), dot = new T.MeshStandardMaterial({color: '#8a5a10', roughness: .6});
      for (let j = 0; j < 8; j++) {
        const h = 2.7 / 8, r = .055 * (1 - j * .05), c = new T.Mesh(new T.CylinderGeometry(r * .94, r, h * .96, 8), tre), k = new T.Mesh(new T.TorusGeometry(r * .98, .013, 5, 10).rotateX(Math.PI / 2), dot);
        c.position.y = h * (j + .5);
        k.position.y = h * j;
        C.add(c, k);
      }
      const B = gopKhoi(C).children.map(e => { const q = new T.InstancedMesh(e.geometry, e.material, n); q.frustumCulled = false; return q; });
      const la = hat(80, VT.la(), {cong: 0}), d = dia(VANG, 1.45), no = vongNo(VANG, 1.6), b = bui(18), g = dom(20, VANG, 1.1, 2.3), G = nhom(...B, la, d, no, b, g);
      const mt = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), ngh = .15;
      // hai cây sau lưng thưa ra cho dễ nhìn
      const goc = i => -Math.PI + .3 + i / (n - 1) * (TAU - .6), cao = i => RR(i, 1, .85, 1.1);
      return {G, ve(x, k) {
        for (let i = 0; i < n; i++) {
          const a = goc(i), s = nay(x, i * .012, .22 + i * .012) * k;
          eu.set(-Math.sin(a) * ngh, 0, Math.cos(a) * ngh + .012 * Math.sin(x * 9 + i));
          mt.compose(V(Math.cos(a) * .9, 0, Math.sin(a) * .85), qt.setFromEuler(eu), V(1, Math.max(.001, s * cao(i)), 1));
          B.forEach(q => q.setMatrixAt(i, mt));
        }
        B.forEach(q => q.instanceMatrix.needsUpdate = true);
        la.dat((i, o) => {
          const j = i % n, a = goc(j), h = RR(i, 2, .5, 1), s = nay(x, .15 + R(i, 3) * .1, .35 + R(i, 3) * .1) * k, r = 1 - h * .42;
          o.x = Math.cos(a) * .9 * r + RR(i, 4, -.2, .2);
          o.y = h * 2.7 * cao(j);
          o.z = Math.sin(a) * .85 * r + RR(i, 6, -.2, .2);
          o.s = .3 * s * RR(i, 7, .7, 1.2);
          o.k = .36;
          o.r = RR(i, 8, -2.4, 2.4) + .12 * Math.sin(x * 5 + i);
          o.a = s;
          o.c = i % 4 ? [.38, .66, .1] : [1, .78, .18];
        });
        d.ve(k, x * .6);
        no.ve(x);
        b.ve(x, 1);
        g.ve(x, k);
      }};
    }
  },
  'than-ma': {
    dang: 'cuoi',
    nhac: (x, k) => k * (.5 + .07 * Math.abs(Math.sin(x * 16))),
    chay() {
      const n = ngua(), h = hat(70, VT.lua(), {cong: .5}), v = vetGio(M('#ffb05a', 1.1)), d = dia(VANG, 1.3), b = bui(14, [.4, .34, .28], .5), g = dom(16, [1.8, .8, .2], 1, 1.6, .06), G = nhom(n, h, v, d, b, g);
      n.scale.setScalar(1.05);
      return {G, ve(x, k) {
        n.m.uniforms.tan.value = K(1 - S(x, 0, .3) * k);
        n.position.set(.05, .03 + .07 * Math.abs(Math.sin(x * 16)), 0);
        n.phi(x * 2.6);
        v.ve(x, k);
        d.ve((1 - S(x, .4, .8)) * k, x * 2);
        b.ve((x * 2) % .7, k * .7, -.9);
        g.ve(x, k);
        h.dat((i, o) => {
          const w = (x * 2.2 + R(i, 1)) % 1, z = i % 4, q = R(i, 3);
          if (z == 0) { o.x = L(.95, .45, q) - w * .9; o.y = L(2, 1.45, q) + w * .3; o.s = .26; }
          else if (z == 1) { o.x = -1.05 - w * 1.2; o.y = 1.25 + .2 * Math.sin(w * 5 + x * 6); o.s = .34; }
          else { o.x = RR(i, 4, -.8, .8) - w * .8; o.y = .1 + w * .25; o.z = z == 2 ? .16 : -.16; o.s = .38; }
          o.s *= 1 - w * .5;
          o.a = k * (1 - w) * .85;
          o.r = i + x * 3;
          o.c = LUA(w);
        });
      }};
    }
  }
};
