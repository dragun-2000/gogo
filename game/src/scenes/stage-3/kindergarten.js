// Trường Mầm non Thạch Quảng
import * as T from 'three';
import {congTruong} from './kindergarten-gate.js';
import {tuongRao} from './kindergarten-walls.js';
import {nhaHoc} from './kindergarten-classrooms.js';
import {sanChoi} from './kindergarten-playground.js';


export function truongMamNon(canh) {
  const {grp, W3, zs, GA0, M, DP, C, wall, con, rep, tx, noise, box, rr, cyl, Pt, D, gy, hd, sign, rnd, XY, lerp, palm, flat, scene, HG, CH} = canh;

  // ===== Trường Mầm non Thạch Quảng: dựng tay theo ảnh 7/2024 và ảnh từ trên cao =====
  const TR = new T.Group();
  canh.sc = TR;
  const SG = grp(W3(0, 0, zs), GA0);
  const P3 = (u, v, y = 0) => new T.Vector3(u, y, -v);
  const gs = (u, v, ry = 0, y = 0) => {
    const g = new T.Group();
    g.position.set(u, y, -v);
    g.rotation.y = ry;
    SG.add(g);
    return g;
  };
  const ngoi = M('#fff', {side: T.DoubleSide, color: '#ffc8bb', map: DP.ngoi.map, normalMap: DP.ngoi.normalMap});
  const tonD = M('#fff', {map: C.red, color: '#ffd9d2', side: T.DoubleSide});
  const kem = wall('#efe8d6');
  const hong = '#c4736c';
  const doT = '#a64a45';
  const vang = '#a98a4a';

  const mang = (q, m, y = .03, k = 5) => {
    const g = new T.ShapeGeometry(new T.Shape(q.map(p => new T.Vector2(...p))));
    g.rotateX(-Math.PI / 2);
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++)
      u.setXY(i, u.getX(i) / k, u.getY(i) / k);
    const e = new T.Mesh(g, m);
    e.position.y = y;
    e.receiveShadow = true;
    SG.add(e);
    return e;
  };

  const san = M('#e6d3b3', {map: con.map, normalMap: con.normalMap});
  const sanX = M('#f2ece0', {map: con.map, normalMap: con.normalMap});
  const co0 = M('#7f9a52', {map: rep(
    tx(256, 256, (c, w, h) => {
      c.fillStyle = '#b9c79a';
      c.fillRect(0, 0, w, h);
      noise(c, w, h, 9000, .5, ['#7c9458', '#d6dcb8', '#8fa468', '#c8b98c'], 4);
    }, [1, 1]),
    1, 1
  )});
  mang([[-18, 2.7], [19, 2.7], [17.5, 5.6], [11, 9.4], [-8.6, 9.4], [-17, 5.6]], san, .03);
  mang([[-23, 9.4], [53, 5.6], [53, 46], [-23, 46]], san, .02);
  mang([[8, 19], [28, 19], [28, 37], [8, 37]], sanX, .035);
  mang([[-54, 10.4], [-23, 8], [-23, 60], [-12, 97]], co0, .03);

  const {cong, GV0} = congTruong(canh, {gs, hong, kem, doT, SG, ngoi, vang});
  tuongRao(canh, {gs, kem, ngoi, vang, TR});
  const {MC} = nhaHoc(canh, {gs, tonD});
  sanChoi(canh, {gs, mang, MC});
  // bảng xanh ven đường phía tây, bảng tin
  {
    const p = Pt(D.Z - 7, -5.2), g = grp(W3(p[0], p[1], gy(p[0], p[1])), hd(D.Z - 7) + 1.2);
    for (const x of[-.6, .6])
      cyl(g, .04, 3.1, '#cfd2d4', x, 0, 0);
    sign(g, 1.5, 1.9, '#2a6fb8', [['', .5, .5, .1, '#fff']], 0, 1.3, .05);
  }
  // ruộng: cọc tre, bờ mương có cây con
  for (let i = 0; i < 16; i++) {
    const d = 560 + i * 13 + rr(-3, 3);
    if (Math.abs(d - 612) < 6)
      continue;
    const p = Pt(d / 4, rr(4.8, 6.4)), g = grp(W3(p[0], p[1], gy(p[0], p[1]) - .2), rnd());
    for (let k = 0; k < 3; k++)
      cyl(g, .03, rr(.9, 1.5), '#c9a56a', rr(-.3, .3), 0, rr(-.3, .3));
  }

  {
    const a = [-7.6, -7], b = [-26, -150], n = 36;
    for (let i = 0; i < n; i++) {
      const f = (i + .5) / n,
        [x, y] = XY(lerp(a[0], b[0], f) - 0, lerp(a[1], b[1], f)),
        [x1, y1] = XY(lerp(a[0], b[0], f + .01), lerp(a[1], b[1], f + .01)),
        g = grp(W3(x, y, zs - .75), Math.atan2(y1 - y, x1 - x));
      box(g, 4, .85, .16, '#a39c8a', 0, -.3, 0);
      box(g, 4, .85, .16, '#a39c8a', 0, -.3, 1.1);
      if (i % 2)
        palm(new T.Vector3(...g.position.toArray()).add(new T.Vector3(.8, .4, 0)), .35, 7, 1.1);
    }
  }

  {
    flat(TR, scene);
    flat(HG, scene);
    for (const g of CH.values())
      flat(g, scene);
    for (const c of cong) {
      const q = solo0(c.e);
      q.position.copy(TR.localToWorld(SG.localToWorld(P3(-.3 + c.s * 2.32, GV0))));
      c.o = q;
    }
  }
  function solo0(g) {
    const w = new T.Group();
    flat(g, w);
    const h = new T.Group();
    h.add(w);
    scene.add(h);
    return h;
  }
  const moCong = k => { for (const c of cong)
    c.o.rotation.y = GA0 + c.s * k * 1.65; } ;
  moCong(0);
}
