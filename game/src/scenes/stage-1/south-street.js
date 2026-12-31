// Đoạn dốc từ nhà hàng Sơn Xinh xuống bến xe: hàng rào, cổng, tường, ruộng mía, khung mái sân Lý Linh, xe bán trái cây.
// Nhà và biển hiệu nằm ở street-fronts.js; số liệu ở data/south-street.js.
import * as T from 'three';
import {MIA_NAM, RAO_NAM} from '../../data/south-street.js';
import {choPho} from './street-fronts.js';

export function phoNam(canh) {
  const {D, M, W3, gy, grp, box, add, cyl, roofM, umb, stool, palm, TRG, scene, tx} = canh;
  const G = new T.Group(), sc0 = canh.sc;
  scene.add(G);
  canh.sc = G;
  // nhóm có +z nhìn ra đường
  const dat = (s, t, z = 0) => { const q = choPho(D, s, t); return grp(W3(q.x, q.y, gy(q.x, q.y) + z), q.a + (t > 0 ? Math.PI : 0)); };
  const V = (s, t, z = 0) => { const q = choPho(D, s, t); return W3(q.x, q.y, gy(q.x, q.y) + z); };
  const cay = (ty, s, t, h, r) => { const q = choPho(D, s, t); TRG(ty, q.x, q.y, gy(q.x, q.y) - .06, h, r); };
  const lech = (i, k = 1) => (Math.abs(Math.sin(i * 12.9898 * k) * 43758.5453) % 1) - .5;

  const luoi = M('#a9afad', {alphaTest: .4, side: T.DoubleSide, roughness: .6, map: tx(128, 128, (c, W, H) => {
    c.strokeStyle = '#fff';
    c.lineWidth = 5;
    for (let i = -4; i < 8; i++) {
      c.beginPath();
      c.moveTo(i * 32, 0);
      c.lineTo(i * 32 + W, H);
      c.moveTo(i * 32 + W, 0);
      c.lineTo(i * 32, H);
      c.stroke();
    }
  }, [2, 2])});

  for (const {p, s: [a, b], t, k, h = 1.5, m, c, ngoi} of RAO_NAM) {
    if (k == 'cong') {
      const w = b - a, g = dat((a + b) / 2, p * t), cao = ngoi ? 2.6 : 2;
      for (const e of [-1, 1])
        box(g, .42, cao + 1, .42, c, e * (w / 2 - .2), -.7, 0);
      const r = w - .84, n = Math.round(r / .22);
      for (let i = 0; i <= n; i++)
        box(g, .035, cao - .5, .035, m, -r / 2 + i * r / n, .1, 0, {c: false});
      for (const y of [.12, .8, cao - .45])
        box(g, r, .06, .05, m, 0, y, 0);
      if (ngoi) {
        box(g, w + .3, .22, .6, c, 0, cao + .25, 0);
        for (const e of [-1, 1])
          add(g, new T.BoxGeometry(w + .9, .08, .85), roofM('tile', w, 1), 0, cao + .68, e * .36, {r: [e * .5, 0, 0]});
      }
      continue;
    }
    const n = Math.max(1, Math.round((b - a) / 2.2)), w = (b - a) / n; // từng khúc ngắn bậc theo dốc
    for (let i = 0; i < n; i++) {
      const g = dat(a + (i + .5) * w, p * t);
      if (k == 'tuong') {
        box(g, w + .02, h + .8, .18, m, 0, -.7, 0);
        box(g, w + .02, .07, .26, '#c9c5ba', 0, h + .1, 0);
      } else if (k == 'luoi') {
        add(g, new T.PlaneGeometry(w, 2), luoi, 0, 1.05, 0);
        cyl(g, .04, 2.1, m, w / 2, 0, 0, {n: 6});
      } else {
        box(g, w, 1.2, .2, m, 0, -.7, 0);
        box(g, w, .09, .24, m, 0, 1.35, 0);
        box(g, .32, 2.4, .32, c, w / 2, -.7, 0);
        box(g, .42, .1, .42, c, w / 2, 1.7, 0);
        for (let j = 0; j < 7; j++)
          box(g, .13, .86, .1, m, -w / 2 + (j + .5) * w / 7, .5, 0, {c: false});
      }
    }
  }

  // ---- khung sắt căng bạt trên sân nhà hàng Lý Linh
  {
    const CAO = 5, SAT = '#a9aeb0', thanh = (A, B, r) => {
      const l = A.distanceTo(B), e = add(G, new T.CylinderGeometry(r, r, l, 5), SAT, 0, 0, 0);
      e.position.copy(A).add(B).multiplyScalar(.5);
      e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    };
    const dan = (A, B) => { // dàn hai thanh có giằng chéo
      const L = A.clone(), K = B.clone();
      L.y -= .32;
      K.y -= .32;
      thanh(A, B, .03);
      thanh(L, K, .03);
      const n = Math.round(A.distanceTo(B) / .7);
      for (let i = 0; i < n; i++)
        thanh((i % 2 ? A : L).clone().lerp(i % 2 ? B : K, i / n), (i % 2 ? L : A).clone().lerp(i % 2 ? K : B, (i + 1) / n), .015);
    };
    const nen = V(-602, 10).y, o = (s, t) => { const v = V(s, t); v.y = nen + CAO; return v; };
    for (const [s, t] of [[-602.6, 8.6], [-596.2, 7], [-596.2, 19]]) {
      const c = V(s, t);
      thanh(c, o(s, t), .05);
    }
    dan(o(-602.6, 8.6), o(-596.2, 7));
    dan(o(-602.6, 8.6), o(-602.6, 20));
    dan(o(-596.2, 7), o(-596.2, 19));
    dan(o(-602.6, 14.4), o(-596.2, 13));
    // đèn lồng, đèn dây dưới mái hiên
    for (let i = 0; i < 13; i++) {
      const v = V(-618.6 + i * 1.2, 16.9);
      add(G, new T.SphereGeometry(.15, 8, 6), ['#e9e4da', '#c8323a', '#d9849a', '#e9e4da'][i % 4], v.x, nenLy() + 2.82, v.z);
    }
    function nenLy() { return V(-611.5, 17).y; }
  }

  // ---- xe bán trái cây ven đường
  {
    const g = dat(-773.6, 8.4), hong = '#e0588f';
    box(g, 2.4, .85, .9, hong, 0, .4, 0);
    box(g, 2.2, .4, .03, '#fbe9f0', 0, .66, .47);
    box(g, 2.4, .05, .95, '#e9ecec', 0, 1.25, 0);
    for (const a of [-1.15, 1.15])
      for (const b of [-.4, .4])
        cyl(g, .025, .9, '#c9cdce', a, 1.25, b, {n: 5});
    for (let i = 0; i < 9; i++)
      add(g, new T.BoxGeometry(.3, .04, 1.3), i % 2 ? '#fff' : hong, -1.2 + i * .3, 2.2, .05, {r: [.14, 0, 0]});
    for (let i = 0; i < 8; i++)
      add(g, new T.SphereGeometry(.09, 6, 5), ['#e08a2a', '#c8323a', '#7fae3a', '#e8c83a'][i % 4], -.8 + i * .22, 1.36, .1);
    for (const a of [-.8, .8])
      add(g, new T.TorusGeometry(.3, .05, 6, 16), '#1d2022', a, .33, .3);
    umb(V(-771.4, 9), '#8f1f26', 1.5);
    for (let i = 0; i < 4; i++)
      stool(V(-770.6 + (i % 2) * 1.2, 8.6 + (i >> 1) * 1.1), '#5d6a70');
  }

  // ---- mía, chuối, bụi
  let n = 0;
  for (const [a, b, c, d] of MIA_NAM)
    for (let s = a; s < b; s += 1.9)
      for (let t = c; t < d; t += 1.9)
        cay('M', s + lech(++n), t + lech(n, 2), 2.2 + lech(n, 3) * .6, 1.3);
  for (const [s, t, h] of [[-481, 14, 3.4], [-478, 14.4, 3.8], [-475.6, 15.6, 3], [-479.4, 16.6, 3.6], [-783, 12, 3], [-787, 13.4, 3.6], [-779.4, -13, 3.2], [-742, -11, 3], [-672, 30, 3], [-658, 31, 3]])
    palm(V(s, t), h, 8, 2.5);
  for (const [s, t, h] of [[-664, 33, 7.6], [-690, 34, 7], [-700, 26, 7.4], [-579, 47, 6.8]])
    palm(V(s, t), h, 14, 3.3);
  // bụi rậm sát hộ lan phía tây, cỏ trên các lô đất trống
  for (const [a, b, c, d, k] of [[-846, -744, -13, -7.4, 1], [-843, -778, 7.6, 13, 1], [-760, -692, 7.6, 14, 1], [-699, -683, -14, -8, 1], [-646, -631, -13, -9, .6], [-597, -590, -14, -8, 1], [-552, -543, -15, -8, 1], [-531, -521, -15, -7.6, 1], [-500, -492, -9.8, -7.4, .8], [-581, -569, 8, 15, 1], [-554, -550, 9.6, 14, 1], [-427, -416, 7.4, 14, 1], [-398, -388, -11, -8, 1]])
    for (let s = a; s < b; s += 1.7)
      for (let t = c; t < d; t += 1.9) {
        n++;
        if (lech(n, 5) < .1)
          cay('S', s + lech(n), t + lech(n, 2), (.9 + lech(n, 3) * .7) * k, .8);
        cay('G', s + lech(n, 4) * 1.6, t + lech(n, 6) * 1.6, .6, .8);
      }
  canh.sc = sc0;
}
