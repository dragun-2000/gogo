// Hưng Đạo Đại Vương: Hịch Tướng Sĩ (lời hịch vàng), Cọc Bạch Đằng, Hào Khí Đông A (đoàn quân ánh sáng)
import * as T from 'three';
import {TAU, V, K, L, S, nay, bat, R, RR, M, hat, dan, mo, dai} from './toolkit.js';
import {cv, VT} from './textures.js';
import {gopKhoi} from './models.js';
import {nhom, dia, vetGio, vongNo, dom, toe} from './shared.js';

const VANG = M('#ffb83a', 1.15), NUOC = M('#7fe8c8', 1);
let hichT, chuT, linhT, goT;
const chu = () => chuT ??= ['HỊCH', 'TƯỚNG', 'SĨ', 'ĐỒNG', 'LÒNG', 'ĐÁNH', 'GIẶC', 'GIỮ', 'NƯỚC'].map(s => cv(256, 128, c => {
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 78px Times,serif';
  c.lineWidth = 12;
  c.lineJoin = 'round';
  c.strokeStyle = 'rgba(90,40,0,.9)';
  c.strokeText(s, 128, 66, 236);
  c.fillStyle = '#fff';
  c.fillText(s, 128, 66, 236);
}, true));
const toChu = (i, c = 1.1) => dan(chu()[i % 9], c / 2, c, VANG, {dung: true, cong: 0, ro: 9});
// lính Trần nhìn từ sau lưng: nón, áo giáp, giáo dựng
const linh = () => linhT ??= cv(128, 256, c => {
  c.fillStyle = '#fff';
  const o = (...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
  o([64, 40], [88, 66], [40, 66]);
  c.beginPath(); c.arc(64, 73, 13, 0, TAU); c.fill();
  o([40, 90], [88, 90], [94, 104], [86, 152], [94, 186], [34, 186], [42, 152], [34, 104]);
  o([34, 96], [24, 100], [18, 140], [28, 142], [36, 112]);
  o([92, 96], [104, 100], [108, 136], [100, 140], [90, 112]);
  o([44, 186], [60, 186], [58, 246], [44, 246]);
  o([68, 186], [84, 186], [90, 238], [76, 242]);
  c.fillRect(102, 30, 5, 214);
  o([104.5, 2], [112, 26], [104.5, 36], [97, 26]);
  c.globalCompositeOperation = 'destination-out';
  c.globalAlpha = .55;
  for (const y of [112, 128, 144, 160]) c.fillRect(42, y, 44, 3);
}, true);

export default {
  'hich': {
    don(_, __, ___, tam) {
      hichT ??= cv(512, 192, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#caa05a'); g.addColorStop(.5, '#f3dca6'); g.addColorStop(1, '#c2934c');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#8a2a14';
        c.lineWidth = 4;
        c.strokeRect(12, 12, w - 24, h - 24);
        c.fillStyle = '#7a1a0c';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '700 64px Times,serif';
        c.fillText('HỊCH TƯỚNG SĨ', w / 2, h / 2 + 2, w - 60);
      }, true);
      const giay = new T.Mesh(new T.PlaneGeometry(1.9, .7).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({map: hichT, side: T.DoubleSide, fog: false})), truc = [-1, 1].map(() => new T.Mesh(new T.CylinderGeometry(.05, .05, .84, 10), new T.MeshStandardMaterial({color: '#8a2412', roughness: .5, emissive: '#2a0803'}))), cuon = nhom(giay, ...truc);
      const n = 14, C = [...Array(n)].map((_, i) => toChu(i)), s = [0, 1, 2].map(() => dan(VT.vong(), 2, 2, VANG)), d = dia(VANG, 1.5), G = nhom(cuon, ...C, ...s, d);
      return {G, ve(x, e) {
        const k = 1 - S(x, e.het, e.het + .45), song = Math.max(0, x - e.k.bao) * e.k.lan, m = nay(x, .05, .4);
        cuon.position.set(.6, 2.75 + .04 * Math.sin(x * 5), 0);
        cuon.scale.setScalar(S(x, 0, .12) * k + .001);
        giay.scale.z = Math.max(.03, m);
        truc.forEach((q, i) => q.position.z = (i ? 1 : -1) * .95 * m);
        d.ve(S(x, 0, .2) * k, x);
        s.forEach((q, i) => { const c = Math.min(tam, song - i * 1.1); q.scale.setScalar(Math.max(.01, c)); mo(q, c > 0 ? (1 - i * .25) * k * (1 - .5 * S(c, tam * .8, tam)) : 0); });
        C.forEach((q, i) => { const a = i / n * TAU + .2, c = Math.min(tam, song) * (i % 2 ? .95 : .62); q.position.set(Math.cos(a) * c, .75 + .5 * (i % 2) - song * .03, Math.sin(a) * c); q.scale.setScalar(.7 + song * .06); mo(q, song > .2 ? k : 0); });
      }};
    },
    dinh() {
      const C = [0, 1, 2, 3, 4].map(i => toChu(i + 3, .62)), d = dia(VANG, 1), n = vongNo(VANG, 1.2), g = dom(16, VANG, .8, 1.8, .08), G = nhom(...C, d, n, g);
      return {G, ve(x, k) {
        d.ve(k * .8, x);
        n.ve(x % 1.1);
        g.ve(x, k);
        C.forEach((q, i) => { const a = i / 5 * TAU + x * 1.8; q.position.set(Math.cos(a) * .7, .55 + .5 * (i % 2) + .06 * Math.sin(x * 4 + i), Math.sin(a) * .7); mo(q, k * S(x, i * .04, .15 + i * .04)); });
      }};
    }
  },
  'bach-dang': {
    don() {
      const d = [0, 1, 2].map(() => dai(24, NUOC, .32, .2)), g = hat(36, VT.toa(), {cong: .4}), b = hat(16, VT.may(), {cong: .1, sau: -2}), G = nhom(...d, g, b);
      return {G, ve(x, e, {A}) {
        const u = S(x, e.k.bao * .4, e.no), k = 1 - S(x, e.no, e.no + .3), P = (q, i) => V(L(A.x, 0, q), .07 + .05 * Math.sin(q * 20 - x * 14 + i), L(A.z, 0, q) + (i - 1) * .4 + .1 * Math.sin(q * 11 + i * 2));
        d.forEach((q, i) => q.dat(w => [P(w * u, i), 1], V(0, 0, 1), u > 0 ? k * .8 : 0, x));
        g.dat((i, o) => { const p = P(K(u - R(i, 1) * .1), 1); o.x = p.x; o.y = .1 + R(i, 2) * .7; o.z = p.z + RR(i, 3, -.7, .7); o.s = RR(i, 4, .06, .16); o.a = u > 0 && u < 1 ? 1 : 0; o.c = [.8, 1.1, 1.05]; });
        b.dat((i, o) => { const p = P(K(u - R(i, 1) * .2), 1); o.x = p.x; o.y = .15; o.z = p.z + RR(i, 2, -.6, .6); o.s = RR(i, 3, .35, .7); o.r = i; o.a = u > 0 ? k * .5 : 0; o.c = [.85, 1, .97]; });
      }};
    },
    dinh() {
      goT ??= cv(64, 256, (c, w, h) => { c.fillStyle = '#7a5636'; c.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { c.fillStyle = R(i, 1) < .5 ? `rgba(30,16,8,${R(i, 2) * .45})` : `rgba(180,135,90,${R(i, 2) * .35})`; c.fillRect(R(i, 3) * w, R(i, 4) * h, RR(i, 5, 1, 3), RR(i, 6, 12, 80)); } }, true);
      const go = new T.MeshStandardMaterial({map: goT, roughness: .85, emissive: '#2a1a0c'}), sat = new T.MeshStandardMaterial({color: '#6c727c', metalness: .6, roughness: .4, emissive: '#1a1d22'}), Q = new T.Group();
      const than = new T.Mesh(new T.CylinderGeometry(.075, .1, 2, 9), go), mui = new T.Mesh(new T.ConeGeometry(.088, .4, 9), sat), dai_ = new T.Mesh(new T.TorusGeometry(.085, .018, 5, 12).rotateX(Math.PI / 2), sat);
      than.position.y = 1; mui.position.y = 2.18; dai_.position.y = 2;
      Q.add(than, mui, dai_);
      // vòng trong 9 cọc, vòng ngoài 5; phía sau lưng thấp để còn nhìn thấy đường
      const n = 14, B = gopKhoi(Q).children.map(e => { const q = new T.InstancedMesh(e.geometry, e.material, n); q.frustumCulled = false; return q; }), cho = [...Array(n)].map((_, i) => { const v = i < 9, a = v ? i / 9 * TAU + .35 : (i - 9) / 5 * TAU + .1; return [a, v ? .88 : 1.4, RR(i, 1, .75, 1.05) * (v ? 1 : .65) * (Math.cos(a) < -.3 ? .5 : 1), v ? .2 : .42]; });
      const mt = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(), no = vongNo(NUOC, 1.8, 3), t = toe(40, [.8, 1.1, 1.05], 1.4, 2), b = hat(18, VT.may(), {cong: .1, sau: -2}), d = dia(VANG, 1.45), G = nhom(...B, no, t, b, d);
      return {G, ve(x, k) {
        cho.forEach(([a, r, h, ng], i) => {
          const s = nay(x, R(i, 7) * .06, .2 + R(i, 7) * .06);
          eu.set(-Math.sin(a) * ng, 0, Math.cos(a) * ng);
          mt.compose(V(Math.cos(a) * r, -2.4 * h * (1 - s) - (1 - k) * 2.6 * h, Math.sin(a) * r), qt.setFromEuler(eu), V(1, h, 1));
          B.forEach(q => q.setMatrixAt(i, mt));
        });
        B.forEach(q => q.instanceMatrix.needsUpdate = true);
        no.ve(x);
        t.ve(x);
        d.ve(k * .9 * S(x, .1, .3), x * .5);
        b.dat((i, o) => { const a = R(i, 1) * TAU, q = RR(i, 2, .7, 1.6); o.x = Math.cos(a) * q; o.y = .12; o.z = Math.sin(a) * q; o.s = RR(i, 3, .3, .6); o.r = i + x; o.a = k * .5; o.c = [.85, 1, .97]; });
      }};
    }
  },
  'dong-a': {
    chay() {
      const l = hat(8, linh(), {cong: .3}), v = vetGio(M('#ffdc8a', 1.2), 22), s = [0, 1, 2, 3].map(() => dai(20, VANG, .09)), d = dia(VANG, 1.4), g = dom(22, VANG, 1.3, 2, .07), b = hat(18, VT.may(), {cong: .1, sau: -2}), G = nhom(l, v, ...s, d, g, b);
      // quân chạy hai bên và phía sau, chừa giữa đường cho người chơi nhìn
      const cho = [[.5, 1.15], [.5, -1.15], [-.6, 1.6], [-.6, -1.6], [-1.6, 1.1], [-1.6, -1.1], [-1.5, 2.1], [-1.5, -2.1]];
      return {G, ve(x, k) {
        l.dat((i, o) => { const n = S(x, i * .03, .25 + i * .03); o.x = cho[i][0] - (1 - n) * 2; o.z = cho[i][1]; o.y = .92 + .08 * Math.abs(Math.sin(x * 10 + i * 1.3)); o.s = 2.1; o.k = .5 * (i % 2 ? 1 : -1); o.r = .04 * Math.sin(x * 10 + i); o.a = k * n * .72; o.c = [1.3, .85, .25]; });
        v.ve(x, k);
        d.ve((1 - S(x, .4, .8)) * k, x * 2);
        g.ve(x, k);
        s.forEach((e, i) => e.dat(u => [V(.8 - (1 - u) * 3.6, .35 + (i >> 1) * .9 + .06 * Math.sin(x * 8 + u * 7 + i), (i % 2 ? 1 : -1) * (.7 + .1 * i)), u], undefined, k * .7, x));
        b.dat((i, o) => { const u = (x * 1.7 + R(i, 1)) % 1; o.x = .3 - u * 2.6; o.y = .1 + u * .3; o.z = RR(i, 2, -1.6, 1.6); o.s = .25 + u * .5; o.r = i; o.a = k * (1 - u) * .4; o.c = [.75, .62, .42]; });
      }};
    }
  }
};
