// Nguyễn Huệ: Hỏa Hổ (đầu hổ lửa), Trống Trận (sáu trống vây), Thần Tốc (vệt lửa, cờ đào)
import * as T from 'three';
import {TAU, V, K, L, S, nay, bat, R, RR, M, hat, dan, mo} from './toolkit.js';
import {cv, matTrong, VT} from './textures.js';
import {ho, gopKhoi} from './models.js';
import {nhom, dia, lua, LUA, quanhChan, bui, vetGio, vongNo, dom} from './shared.js';

const DO = M('#ff4a1c', 1.1), CAM = M('#ff7a2a', 1.2), KHOI = [.14, .1, .09];
let matT, coT;
const nhoTrong = {};
// trống trận: thân đỏ, mặt da, đinh đồng. Mặt trống là vật liệu riêng từng chiếc để loé theo nhịp
const trong = () => {
  if (!nhoTrong.than) {
    const G = new T.Group(), go = new T.MeshStandardMaterial({color: '#9c1a14', roughness: .45, emissive: '#3a0503'}), dg = new T.MeshStandardMaterial({color: '#e0a04a', metalness: .7, roughness: .3, emissive: '#5a3408'});
    G.add(new T.Mesh(new T.LatheGeometry([[.3, -.3], [.36, -.16], [.38, 0], [.36, .16], [.3, .3]].map(p => new T.Vector2(...p)), 24), go));
    for (const y of [-.3, .3]) { const v = new T.Mesh(new T.TorusGeometry(.305, .026, 6, 24).rotateX(Math.PI / 2), dg); v.position.y = y; G.add(v); }
    for (let j = 0; j < 12; j++) { const n = new T.Mesh(new T.SphereGeometry(.02, 5, 4), dg), b = j / 12 * TAU; n.position.set(Math.cos(b) * .33, .24, Math.sin(b) * .33); G.add(n); }
    nhoTrong.than = gopKhoi(G);
    nhoTrong.mat = new T.CircleGeometry(.3, 24).rotateX(-Math.PI / 2).translate(0, .302, 0);
  }
  matT ??= cv(256, 256, (c, w) => {
    c.fillStyle = '#e8cf9c';
    c.fillRect(0, 0, w, w);
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, 'rgba(190,60,20,.7)');
    g.addColorStop(.35, 'rgba(190,60,20,.12)');
    g.addColorStop(1, 'rgba(90,50,20,.55)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
    c.globalAlpha = .65;
    matTrong(c, 128, 128, 108, '#7a1c0c');
  }, true);
  const m = new T.MeshStandardMaterial({map: matT, roughness: .6, emissive: '#ff5a1a', emissiveIntensity: 0}), q = nhom(nhoTrong.than.clone(), new T.Mesh(nhoTrong.mat, m)), G = nhom(q);
  return [G, q, m];
};

export default {
  'hoa-ho': {
    don(w, dai_) {
      const h = ho(), nua = dai_ / 2, v = [-1, 1].map(() => dan(VT.chay(), dai_ + .4, w, [1.6, .75, .6], {cong: .3})), p = hat(90, VT.lua(), {cong: .5}), f = lua(70, i => [RR(i, 21, -nua, nua), RR(i, 22, -w, w)], 1, .7), k0 = hat(14, VT.may(), {cong: 0, sau: -2}), G = nhom(h, ...v, p, f, k0);
      v.forEach((e, i) => { e.position.z = (i - .5) * w; e.rotation.y = i * Math.PI; });
      return {G, ve(x, e) {
        const u = (x - .3) / .95, X = L(-nua - 5, nua + 5, u), co = u > 0 && u < 1, s = S(u, 0, .15) * (1 - S(u, .85, 1)), q = S(X, -nua, nua) * (1 - S(x, e.het - .4, e.het));
        h.visible = co;
        h.position.set(X, 1.4 + .12 * Math.sin(u * 9), 0);
        h.rotation.set(0, Math.PI / 2, 0);
        h.scale.setScalar(1.7 * s + .001);
        h.ham(.25 + .3 * Math.abs(Math.sin(x * 6)));
        h.m.uniforms.t.value = x;
        h.m.uniforms.tan.value = S(u, .8, 1) * .8;
        v.forEach(o => mo(o, q));
        f.ve(x, q);
        p.dat((i, o) => {
          const c = (x * 1.9 + R(i, 1)) % 1, b = R(i, 2) * TAU, bm = i < 40;
          o.x = X - (bm ? .1 : .6) - c * (bm ? 1.1 : 2.6);
          o.y = 1.4 + Math.sin(b) * (bm ? .85 : .55) * (1 - c * .3) + c * .3;
          o.z = Math.cos(b) * (bm ? .8 : .5);
          o.s = L(bm ? .6 : .85, .3, c);
          o.a = co ? (1 - c) * .75 * s : 0;
          o.r = i + x * 4;
          o.c = LUA(c);
        });
        k0.dat((i, o) => { const c = (x * .6 + R(i, 1)) % 1; o.x = RR(i, 2, -nua, nua); o.y = .8 + c * 2; o.z = RR(i, 3, -w, w); o.s = .6 + c * .9; o.r = i; o.a = q * .28 * (1 - c); o.c = KHOI; });
      }};
    },
    dinh() {
      const f = lua(38, quanhChan(.2, .65), 1.1, .55), d = dia(DO, .95), k0 = hat(10, VT.may(), {cong: 0, sau: -2}), G = nhom(f, d, k0);
      return {G, ve(x, k) {
        f.ve(x * 1.2, k * S(x, 0, .2));
        d.ve(k * .8, -x);
        k0.dat((i, o) => { const c = (x * .8 + R(i, 1)) % 1; o.x = -c * .8; o.y = .9 + c * 1.3; o.z = RR(i, 3, -.3, .3); o.s = .3 + c * .5; o.r = i; o.a = k * .3 * (1 - c); o.c = KHOI; });
      }};
    }
  },
  'trong-tran': {
    don() {
      const s = [...Array(5)].map(() => dan(VT.vong(), 2, 2, CAM)), n = vongNo(CAM, 1.5, 3), G = nhom(...s, n);
      return {G, ve(x, e, {A}) {
        s.forEach((q, i) => { const u = (x - e.k.bao * .5 - i * .07) / .38; q.position.set(L(A.x, 0, u), .06, L(A.z, 0, u)); q.scale.setScalar(.5 + .5 * K(u)); mo(q, u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0); });
        n.position.set(A.x, 0, A.z);
        n.ve(x);
      }};
    },
    dinh() {
      const n = 6, D = [...Array(n)].map((_, i) => {
        const t = trong(), a = i / n * TAU + TAU / 12;
        t[1].rotation.z = .95; // mặt trống ngả vào trong
        t[0].rotation.y = -a;
        t[0].position.set(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.1);
        return t;
      });
      const v = D.map(() => dan(VT.vong(), 2, 2, CAM)), d = dia(DO, 1.5), b = bui(20), tr = [0, 1, 2].map(() => dan(VT.vong(), 2, 2, M('#ff9a3a', 1.2), {ro: 9})), G = nhom(...D.map(t => t[0]), ...v, d, b, ...tr);
      return {G, ve(x, k) {
        let ph = 0;
        D.forEach(([g, q, m], i) => {
          const p = x - .2 - (i % 3) * .1, w = p > 0 ? p % .3 : 9, e = Math.exp(-w * 14) * k;
          g.position.y = L(3.6, .42, S(x, i * .02, .16 + i * .02) ** 2) - (1 - k) * 1.2;
          q.scale.setScalar(.95 + .12 * e);
          m.emissiveIntensity = .8 * e;
          ph = Math.max(ph, e);
          const u = p > 0 ? w / .3 : 0;
          v[i].position.set(L(g.position.x, 0, u * .6), .06 + u * .4, L(g.position.z, 0, u * .6));
          v[i].scale.setScalar(.25 + u * .5);
          mo(v[i], p > 0 ? (1 - u) * .8 * k : 0);
        });
        tr.forEach((z, i) => { const u = (x * 1.7 + i / 3) % 1; z.position.y = .3 + i * .5; z.scale.setScalar(.8 - .2 * u); mo(z, k * S(x, .15, .3) * (1 - u * .6)); });
        d.ve(k * (.6 + .4 * ph), x * .5);
        d.scale.setScalar(1 + .06 * ph);
        b.ve(x - .12, 1);
      }};
    }
  },
  'than-toc': {
    chay() {
      coT ??= cv(256, 192, (c, w, h) => {
        c.fillStyle = '#d01a1c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = c.fillStyle = '#f5bf4e';
        c.lineWidth = 12;
        c.strokeRect(6, 6, w - 12, h - 12);
        for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(w, i * 24); c.lineTo(w - 22, i * 24 + 12); c.lineTo(w, i * 24 + 24); c.fill(); }
      }, true);
      const vai = new T.MeshStandardMaterial({map: coT, side: T.DoubleSide, roughness: .8, emissive: '#5a0806'}), can = new T.MeshStandardMaterial({color: '#6a3a1c'});
      const C = [-1, 1].map(s => { const g = new T.PlaneGeometry(1, .7, 12, 4).translate(.5, 0, 0), e = new T.Mesh(g, vai), c = new T.Mesh(new T.CylinderGeometry(.02, .02, 2.3, 6), can), q = nhom(c, e); c.position.y = 1.15; q.position.set(-.5, 0, s * .95); return [q, g, g.attributes.position.array.slice()]; });
      const h = hat(80, VT.lua(), {cong: .5}), v = vetGio(M('#ff9a5a', 1.2), 22), d = dia(DO, 1.2), dv = dan(VT.chay(), 3, .7, [1.7, .85, .6], {cong: .3}), t = dom(16, [1.8, .7, .15], 1, 1.8, .06), G = nhom(...C.map(q => q[0]), h, v, d, dv, t);
      dv.position.x = -1.7;
      return {G, ve(x, k) {
        const n = nay(x, 0, .35) * k;
        C.forEach(([q, g, P], i) => {
          q.scale.setScalar(n + .001);
          q.rotation.z = .2;
          const p = g.attributes.position;
          for (let j = 0; j < p.count; j++) { const X = P[j * 3]; p.setXYZ(j, -X * .95, P[j * 3 + 1] + 1.9 + .07 * X * Math.sin(X * 6 - x * 13 + i), .16 * X * Math.sin(X * 5.5 - x * 12 + i)); }
          p.needsUpdate = true;
        });

        v.ve(x * 1.4, k); d.ve((1 - S(x, .4, .8)) * k, x * 2); mo(dv, k * .9); t.ve(x, k);
        h.dat((i, o) => { const w = (x * 2.6 + R(i, 1)) % 1, y = R(i, 2); o.x = -.15 - w * 2.5; o.y = .1 + y * 1.5 + w * .1; o.z = RR(i, 4, -.35, .35) * (1 - w * .3); o.s = L(.5, .2, w); o.a = k * (1 - w) * .65 * Math.min(1, w * 5); o.r = i + x * 5; o.c = LUA(w); });
      }};
    }
  }
};
