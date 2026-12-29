// Đồ vật và cây dùng lại nhiều lần: xe, ghế, quầy, cờ, cột điện, mái nhà
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';


export function vatThe(canh) {
  const {add, dark, grp, rnd, box, rr, M, DP, cyl, st, A, WE, mat, scene, INS} = canh;

  // xe bán tải trắng
  const wheel = (p, x, z, r) => {
    add(p, new T.CylinderGeometry(r, r, .26, 20), dark, x, r, z, {r: [Math.PI / 2, 0, 0]});
    add(p, new T.CylinderGeometry(r * .6, r * .6, .28, 10), '#b9bcc0', x, r, z, {r: [Math.PI / 2, 0, 0]});
  };
  // xe trái cây, ghế
  const stool = (v, c = '#b33644') => {
    const g = grp(v, rnd() * 3);
    box(g, .36, .05, .36, c, 0, .42, 0);
    for (const a of[-.14, .14])
      for (const b of[-.14, .14])
        box(g, .04, .42, .04, c, a, 0, b);
  };
  const goods = (p, w, d, y, n, cols, x = 0, z = 0) => {
    for (let i = 0; i < n; i++)
      add(p, new T.IcosahedronGeometry(rr(.045, .1), 1), cols[rnd() * cols.length | 0], x + rr(-w / 2, w / 2), y + .08, z + rr(-d / 2, d / 2));
  };
  const fr = ['#c8402f', '#d99a2b', '#7fa33a', '#e0c04a', '#8a3b5a', '#d86b38'];

  // xe máy
  const moto = (v, ry, c) => {
    const g = grp(v, ry),
      sn = M(c, {roughness: .25, metalness: .2}),
      q = (p, d, m, x) => {
        const s = new T.Shape(p.map(a => new T.Vector2(...a)));
        add(g, new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2}), m, 0, 0, -d / 2);
      };
    for (const x of[-.6, .62]) {
      add(g, new T.TorusGeometry(.25, .05, 10, 26), dark, x, .3, 0);
      add(g, new T.TorusGeometry(.2, .014, 6, 24), DP.inox, x, .3, 0);
      add(g, new T.CylinderGeometry(.075, .075, .1, 12), '#8d9092', x, .3, 0, {r: [Math.PI / 2, 0, 0]});
      for (let i = 0; i < 4; i++)
        add(g, new T.BoxGeometry(.4, .016, .016), '#a9acad', x, .3, 0, {r: [0, 0, i * .785]});
    }
    q([[-.86, .66], [-.5, .72], [.02, .6], [.12, .44], [-.1, .38], [-.42, .46], [-.8, .56]], .16, sn);
    q([[.12, .42], [.3, .36], [.42, .6], [.5, .94], [.42, .98], [.3, .66]], .3, sn);
    q([[-.78, .74], [-.5, .8], [-.02, .74], [.04, .68], [-.5, .71]], .2, dark);
    q([[.44, .5], [.62, .6], [.8, .52], [.62, .56]], .08, sn);
    for (const z of[-.07, .07])
      add(g, new T.CylinderGeometry(.022, .022, .62, 8), DP.inox, .53, .6, z, {r: [0, 0, .3]});
    q([[.36, .92], [.5, .9], [.54, 1.02], [.42, 1.1]], .13, sn);
    add(g, new T.SphereGeometry(.07, 12, 8), '#f2f0e4', .54, .98, 0);
    add(g, new T.CylinderGeometry(.016, .016, .62, 6), '#26282a', .38, 1.06, 0, {r: [Math.PI / 2, 0, 0]});
    for (const z of[-1, 1]) {
      add(g, new T.CylinderGeometry(.024, .024, .12, 8), dark, .38, 1.06, z * .29, {r: [Math.PI / 2, 0, 0]});
      cyl(g, .008, .2, '#333', .4, 1.06, z * .2);
      add(g, new T.SphereGeometry(.05, 8, 6), '#33373a', .4, 1.27, z * .2).scale.set(.3, 1, 1.3);
    }
    box(g, .34, .2, .2, '#6f7376', 0, .26, 0);
    add(g, new T.CylinderGeometry(.045, .05, .6, 10), DP.inox, -.42, .3, .15, {r: [0, 0, 1.45]});
    box(g, .05, .06, .16, '#b3231c', -.9, .66, 0);
  };

  // ô, sạp chợ
  const umb = (v, c, r = 1.9, h = 2.5) => {
    const g = grp(v, rnd() * 3);
    const e = add(g, new T.ConeGeometry(r, .62, 8, 1, true), M(c, {side: T.DoubleSide, roughness: .7}), 0, h, 0);
    e.rotation.z = rr(-.06, .06);
    cyl(g, .03, h + .3, '#888', 0, 0, 0);
    cyl(g, .22, .12, '#777', 0, 0, 0);
  };

  const stall = (v, ry = 0) => {
    const g = grp(v, ry);
    box(g, 2.2, .06, 1.1, '#7d6d58', 0, .6, 0);
    for (const x of[-1, 1])
      for (const z of[-.45, .45])
        box(g, .05, .6, .05, '#666', x, 0, z);
    goods(g, 2, .9, .68, 55, ['#5b8a3a', '#8bab4a', '#c84a35', '#d9a13a', '#e4dcc4', '#6d8a3f']);
    for (let i = 0; i < 3; i++)
      cyl(g, .22, .3, ['#b8433f', '#4f86a8', '#ddd6c4'][i], -.8 + i * .8, 0, .95, {r1: .27});
  };

  // lan can, cờ, cọc, cột điện
  const rail = (s0, s1, t) => {
    for (let s = s0; s < s1; s += 2)
      box(grp(st(s, t), A * -1), .16, .8, .16, '#b9b4a6', 0, 0, 0);
    const p = st((s0 + s1) / 2, t);
    const g = grp(p, -A);
    box(g, .08, .32, s1 - s0, '#c9b98f', 0, .45, 0);
  };

  const flag = (v, h = 3) => {
    const g = grp(v, -A + rr(-.5, .5));
    cyl(g, .025, h, '#ddd', 0, 0, 0);
    const f = new T.PlaneGeometry(.95, .63, 8, 2), p = f.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, Math.sin(p.getX(i) * 6) * .09);
    add(g, f, M('#fff', {side: T.DoubleSide, map: canh.flagT}), .5, h - .4, 0, {r: [0, 0, -.35]});
  };

  const pole = (v, h, l) => {
    const g = grp(v, WE + (l > 0 ? Math.PI : 0));
    cyl(g, .15, h, '#9b9a94', 0, 0, 0, {r1: .1});
    if (l) {
      add(g, new T.TorusGeometry(1.2, .04, 6, 12, Math.PI / 2), '#8a8d8f', 0, h - .1, 1.2, {r: [0, Math.PI / 2, 0]});
      box(g, .25, .1, .6, '#ccc', 0, h + 1.02, 1.4);
    } else {
      box(g, 1.8, .1, .1, '#777', 0, h - .7, 0);
      box(g, 1.4, .1, .1, '#777', 0, h - 1.5, 0);
    }
  };

  const crown = (n, sz) => {
    const a = [];
    for (let i = 0; i < n; i++) {
      const g = new T.PlaneGeometry(sz, sz),
        u = new T.Vector3(rr(-1, 1), rr(-.75, 1), rr(-1, 1)).normalize(),
        r = .35 + .65 * Math.cbrt(rnd());
      g.rotateX(rr(0, 3));
      g.rotateY(rr(0, 6.3));
      g.translate(u.x * r, u.y * r * .8, u.z * r);
      const nn = g.attributes.normal;
      for (let k = 0; k < 4; k++)
        nn.setXYZ(k, u.x * .7, u.y * .7 + .5, u.z * .7);
      a.push(g);
    }
    return mergeGeometries(a);
  };

  const veh = (L, w, h, c, o = {}) => {
    const g = new T.Group(), s = new T.Shape((o.p || []).map(p => new T.Vector2(...p)));
    const e = new T.ExtrudeGeometry(s, {depth: w - .1, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1});
    add(g, e, M(c, {roughness: .3, metalness: .25}), 0, 0, -w / 2 + .05);
    if (o.g)
      for (const z of[w / 2 + .03, -w / 2 - .03]) {
        const q = new T.Shape(o.g.map(p => new T.Vector2(...p)));
        add(g, new T.ShapeGeometry(q), M('#1c2328', {side: T.DoubleSide, roughness: .12}), 0, 0, z);
      }
    for (const x of o.x)
      for (const z of[w / 2 - .1, -w / 2 + .1])
        wheel(g, x, z, o.r || .36);
    return g;
  };

  // thân xe bo tròn: nối các mặt cắt [x, đáy, nóc, rộng dưới, rộng trên]
  const than = (g, sec, m) => {
    const P = [], I = [], n = 16;
    sec.forEach(([x, y0, y1, w, wt]) => {
      for (let k = 0; k < n; k++) {
        const a = k / n * 6.2832,
          c1 = Math.cos(a),
          s1 = Math.sin(a),
          e = .42,
          X = Math.sign(c1) * Math.abs(c1) ** e,
          Y = Math.sign(s1) * Math.abs(s1) ** e,
          f = (Y + 1) / 2;
        P.push(x, y0 + (y1 - y0) * f, X * (w + (wt - w) * f) / 2);
      }
    });
    for (let i = 0; i < sec.length - 1; i++)
      for (let k = 0; k < n; k++) {
        const a = i * n + k, b = i * n + (k + 1) % n;
        I.push(a, a + n, b, b, a + n, b + n);
      }
    for (const [i, d] of[[0, 1], [sec.length - 1, 0]]) {
      const c0 = P.length / 3, q = sec[i];
      P.push(q[0], (q[1] + q[2]) / 2, 0);
      for (let k = 0; k < n; k++) {
        const a = i * n + k, b = i * n + (k + 1) % n;
        d ? I.push(c0, a, b) : I.push(c0, b, a);
      }
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    G.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
    G.setIndex(I);
    G.computeVertexNormals();
    return add(g, G, m);
  };

  // xe bán tải: thân, buồng lái, thùng hở, vòm bánh đen
  const banTai = c => {
    const g = new T.Group(),
      sn = M(c, {roughness: .3, metalness: .05}),
      ki = M('#0d1316', {roughness: .05, metalness: .3, envMapIntensity: 1.6}),
      nh = M('#191b1d', {roughness: .7});
    than(g, [
      [-2.68, .62, 1.12, 1.7, 1.66], [-2.6, .5, 1.2, 1.84, 1.78], [-1, .46, 1.2, 1.88, 1.8], [.7, .46, 1.2, 1.88, 1.78],
      [1.3, .48, 1.2, 1.88, 1.7], [2.2, .52, 1.1, 1.84, 1.62], [2.55, .56, 1, 1.72, 1.55], [2.68, .64, .9, 1.5, 1.4]
    ], sn);
    than(g, [
      [-1.08, 1.1, 1.3, 1.66, 1.6], [-.86, 1.1, 1.74, 1.68, 1.34], [-.3, 1.1, 1.83, 1.68, 1.34], [.3, 1.1, 1.8, 1.68, 1.32],
      [1.22, 1.08, 1.2, 1.64, 1.5]
    ], ki);
    than(g, [[-.95, 1.7, 1.76, 1.32, 1.22], [-.3, 1.79, 1.87, 1.36, 1.24], [.3, 1.75, 1.82, 1.34, 1.22], [.42, 1.7, 1.75, 1.28, 1.2]], sn);
    box(g, 1.4, .05, 1.46, nh, -1.83, 1.17, 0);
    for (const s of[-1, 1]) {
      for (const [x, a] of[[-.93, .1], [-.12, 0], [.86, -1]])
        add(g, new T.BoxGeometry(.08, x > .5 ? .84 : .66, .05), sn, x, 1.44, s * .745, {r: [-s * .25, 0, -a]});
      for (const x of[-1.62, 1.66]) {
        add(g, new T.CylinderGeometry(.4, .4, .27, 26), nh, x, .4, s * .8, {r: [Math.PI / 2, 0, 0]});
        add(g, new T.CylinderGeometry(.25, .25, .28, 20), '#3a3d40', x, .4, s * .805, {r: [Math.PI / 2, 0, 0]});
        for (let i = 0; i < 6; i++)
          add(g, new T.BoxGeometry(.06, .22, .02), '#b9bcc0', x + Math.sin(i * 1.047) * .13, .4 + Math.cos(i * 1.047) * .13, s * .95, {r: [0, 0, -i * 1.047]});
        add(g, new T.TorusGeometry(.46, .055, 8, 22, Math.PI), nh, x, .44, s * .91);
      }
      box(g, 2.2, .07, .16, nh, 0, .42, s * .98);
      box(g, .2, .15, .34, '#e9edee', 2.5, .84, s * .6);
      box(g, .1, .34, .16, '#9c1f1a', -2.66, .8, s * .78);
      box(g, .16, .16, .2, nh, .92, 1.2, s * 1.02);
      add(g, new T.CylinderGeometry(.022, .022, 1.2, 8), '#b9bcc0', -.3, 1.9, s * .52, {r: [0, 0, Math.PI / 2]});
      for (const x of[-.72, .12])
        box(g, .17, .04, .03, nh, x, 1.04, s * .94);
      box(g, .012, .56, .012, '#8b8f92', -.12, .56, s * .945);
    }
    box(g, .08, .26, 1, nh, 2.68, .66, 0);
    box(g, .12, .16, 1.7, nh, 2.62, .5, 0);
    box(g, .1, .14, 1.7, '#8d9092', -2.72, .52, 0);
    return g;
  };

  const car = c => {
    const g = new T.Group(),
      sn = M(c, {roughness: .22, metalness: .35, envMapIntensity: 1.3}),
      ki = M('#0d1316', {roughness: .05, metalness: .3, envMapIntensity: 1.6}),
      nh = M('#191b1d', {roughness: .7});
    const hop = (sec, m) => than(g, sec, m);
    hop(
      [
        [-2.28, .42, .92, 1.6, 1.5], [-2.2, .32, 1.02, 1.78, 1.66], [-1.6, .26, 1.06, 1.84, 1.72],
        [0, .24, 1.04, 1.86, 1.74], [.9, .25, 1.03, 1.85, 1.7], [1.5, .27, .97, 1.83, 1.6], [2.1, .32, .86, 1.76, 1.5],
        [2.32, .42, .74, 1.6, 1.4]
      ],
      sn
    );
    hop(
      [
        [-2.02, .98, 1.08, 1.6, 1.5], [-1.72, .98, 1.5, 1.62, 1.22], [-1.2, .98, 1.64, 1.64, 1.22],
        [-.2, .98, 1.67, 1.65, 1.22], [.35, .98, 1.58, 1.64, 1.2], [1.18, .96, 1.04, 1.6, 1.44]
      ],
      ki
    );
    hop([
      [-1.66, 1.5, 1.54, 1.2, 1.1], [-1.2, 1.6, 1.68, 1.24, 1.12], [-.2, 1.63, 1.71, 1.24, 1.12],
      [.3, 1.57, 1.62, 1.2, 1.1]
    ], sn);
    for (const s of[-1, 1]) {
      for (const x of[-1.12, -.15])
        add(g, new T.BoxGeometry(.08, .62, .05), sn, x, 1.29, s * .725, {r: [-s * .33, 0, 0]});
      for (const x of[-1.38, 1.42]) {
        add(g, new T.CylinderGeometry(.35, .35, .23, 26), nh, x, .35, s * .8, {r: [Math.PI / 2, 0, 0]});
        add(g, new T.CylinderGeometry(.22, .22, .24, 20), DP.inox, x, .35, s * .803, {r: [Math.PI / 2, 0, 0]});
        for (let i = 0; i < 5; i++)
          add(g, new T.BoxGeometry(.05, .2, .02), '#2b2d2f', x + Math.sin(i * 1.257) * .12, .35 + Math.cos(i * 1.257) * .12, s * .925, {r: [0, 0, -i * 1.257]});
        add(g, new T.TorusGeometry(.39, .035, 8, 20, Math.PI), nh, x, .36, s * .91);
      }
      box(g, .12, .13, .36, '#e9edee', 2.2, .68, s * .58);
      box(g, .1, .2, .28, '#9c1f1a', -2.23, .76, s * .64);
      box(g, .16, .12, .2, sn, .72, 1.05, s * 1);
      box(g, 3.2, .05, .03, nh, 0, .62, s * .93);
    }
    box(g, .06, .16, .8, nh, 2.29, .55, 0);
    box(g, .06, .14, 1.5, nh, -2.27, .42, 0);
    box(g, .03, .12, .48, '#eceeea', -2.3, .66, 0);
    box(g, .03, .11, .44, '#eceeea', 2.33, .44, 0);
    return g;
  };

  const palm = (v, h, n, L, c) => {
    const g = grp(v, rnd() * 6), cu = h < 4.3;
    add(g, new T.CylinderGeometry(cu ? .09 : .12, cu ? .15 : .2, h, 10), cu ? '#8d8c58' : '#8b7d68', 0, h / 2, 0);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.28 + rr(-.2, .2), W = cu ? L * .3 : L * .36, q = new T.PlaneGeometry(W, L, 2, 8);
      q.translate(0, L / 2, 0);
      const p = q.attributes.position, k0 = rr(.5, .75);
      for (let k = 0; k < p.count; k++) {
        const y = p.getY(k), x = p.getX(k);
        p.setZ(k, y * y / L * k0 - Math.abs(x) * (cu ? .35 : .55));
      }
      q.rotateX(rr(.15, .95));
      q.computeVertexNormals();
      const e = add(g, q, cu ? DP.chuoiM : DP.duaM, 0, h, 0);
      e.rotation.y = a;
    }
  };

  // ===== cây, cỏ =====
  const card = (n) => {
    const a = [];
    for (let i = 0; i < n; i++) {
      const g = new T.PlaneGeometry(2.3, 2.3);
      g.rotateY(i * Math.PI / n);
      const nn = g.attributes.normal;
      for (let k = 0; k < 4; k++)
        nn.setXYZ(k, 0, 1, .2);
      a.push(g);
    }
    return mergeGeometries(a);
  };

  // ---- nhà
  const hip = (p, w, d, h, rise, m, ov = .6) => {
    const a = w / 2 + ov, b = d / 2 + ov, r = Math.max(.1, a - b), y0 = h - .1, y1 = h + rise, v = [], u = [];
    const f = (...q) => {
      for (let i = 2; i < q.length; i++)
        for (const k of[0, i - 1, i]) {
          v.push(...q[k].slice(0, 3));
          u.push(q[k][3] / 4, q[k][4] / 4);
        }
    },
      S = Math.hypot(b, rise);
    f([-a, y0, b, -a, 0], [a, y0, b, a, 0], [r, y1, 0, r, S], [-r, y1, 0, -r, S]);
    f([a, y0, -b, -a, 0], [-a, y0, -b, a, 0], [-r, y1, 0, r, S], [r, y1, 0, -r, S]);
    f([a, y0, b, -b, 0], [a, y0, -b, b, 0], [r, y1, 0, 0, S]);
    f([-a, y0, -b, -b, 0], [-a, y0, b, b, 0], [-r, y1, 0, 0, S]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.computeVertexNormals();
    add(p, g, m);
    box(p, 2 * a, .14, .1, '#7d6a5c', 0, y0 - .12, b - .05);
    box(p, 2 * a, .14, .1, '#7d6a5c', 0, y0 - .12, -b + .05);
    for (const s of[-1, 1])
      box(p, .1, .14, 2 * b, '#7d6a5c', s * (a - .05), y0 - .12, 0);
  };

  const lay = (L, g, o = {}) => {
    if (!o.m) {
      L.forEach(([X, Y, h, r, z = 0]) => {
        const p = canh.Q(X, Y, z);
        DP.them(o.t ? 'cay' : o.c ? 'tre' : 'bui', p.x, p.y - (o.t ? .1 : .05), p.z, o.c && !o.t ? h : o.t ? h : (h || r * 1.25) + r * .1, o.c && !o.t ? r * 1.3 : r * 1.05);
      });
      return;
    }
    const c = new T.InstancedMesh(g, o.m || canh.lm, L.length),
      t = o.t ? new T.InstancedMesh(new T.CylinderGeometry(.55, 1, 1, 8), mat('#76695a'), L.length) : null;
    L.forEach(([X, Y, h, r, z = 0], i) => {
      const p = canh.Q(X, Y, z);
      canh.o3.rotation.set(0, rnd() * 6, 0);
      canh.o3.position.set(p.x, p.y + Math.max(r * .5, h - r * .8), p.z);
      canh.o3.scale.set(r, r * (o.y || .9), r);
      canh.o3.updateMatrix();
      c.setMatrixAt(i, canh.o3.matrix);
      c.setColorAt(i, o.c ? canh.kc.set(o.c[i % o.c.length]) : canh.kc.setHSL(rr(.21, .29), rr(.1, .32), rr(.68, .95)));
      if (t) {
        const q = h - r * .75;
        canh.o3.position.set(p.x, p.y + q / 2, p.z);
        canh.o3.scale.set(.09 + r * .045, q, .09 + r * .045);
        canh.o3.updateMatrix();
        t.setMatrixAt(i, canh.o3.matrix);
      }
    });
    for (const e of[c, t])
      if (e) {
        e.castShadow = true;
        e.receiveShadow = true;
        e.computeBoundingSphere();
        e.userData.far = 1500;
        scene.add(e);
        INS.push(e);
      }
  };

  // cây trong chậu: dùng bụi cây thật của thư viện, đặt theo toạ độ của nhóm p
  const chau = (p, x, z, h = .9, y = 0) => {
    cyl(p, .17, .32, '#8a5a3e', x, y, z, {r1: .23});
    p.updateWorldMatrix(true, false);
    const v = p.localToWorld(new T.Vector3(x, y + .28, z));
    DP.them('bui', v.x, v.y, v.z, h, h * .48);
  };

  Object.assign(canh, {chau, wheel, stool, goods, fr, moto, umb, stall, rail, flag, pole, crown, veh, car, banTai, palm, card, hip, lay});
}
