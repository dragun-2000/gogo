// Quân phục kích trong nhà dân, đạn, cảnh báo
import * as T from 'three';
import {MAN} from '../../data/tracks.js';


export function phucKich(game) {
  const {P, gy, scene, rN, D, W, chg, pc, cy, sp, box3, cap, TRE, non, SAT, gop, GO, GO2, DONG, day, TAU, IMG, vm, lp, me, keu, cl, ra, RC, buiDat, hat, MB} = game;

  // ===== phục kích: chỗ nấp trên tường nhà thật, lính, đạn =====
  // Máy chủ không dựng nhà cửa, nên lấy số đo có sẵn trong `game.choNap` (do tools/export-cover-spots.mjs ghi ra)
  // xã dựng sẵn cũng chưa có nhà cửa lúc này: chỗ nấp ghi trong tệp, còn chọn chỗ nào là việc của máy chủ
  const choNap = game.choNap ?? (game.san && {CHO: game.san.cho, doT: () => null});
  const duong = MAN.filter((q, i) => q.c == chg && (game.chiMan == null || i == game.chiMan));
  const datY = choNap?.datY ?? ((m, t, h = 0) => {
    const v = P(m, t, 0);
    v.y = Math.max(gy(v.x, -v.z), -99) + h;
    return v;
  });

  // gom các mặt tường đứng gần đường rồi dò tia ngang từ mép đường ra
  const TUONG = choNap ? null : (() => {
    const B = new Map(),
      a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3(),
      n = new T.Vector3(),
      u = new T.Vector3();
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.geometry.index && !o.geometry.attributes.position)
        return;
      const g = o.geometry, p = g.attributes.position, ix = g.index, N = ix ? ix.count : p.count;
      for (let i = 0; i < N; i += 3) {
        const k = j => ix ? ix.getX(i + j) : i + j;
        a.fromBufferAttribute(p, k(0));
        b.fromBufferAttribute(p, k(1));
        c.fromBufferAttribute(p, k(2));
        n.subVectors(b, a).cross(u.subVectors(c, a));
        const L = n.length();
        if (L < .9 || Math.abs(n.y) > L * .25)
          continue;
        a.applyMatrix4(o.matrixWorld);
        b.applyMatrix4(o.matrixWorld);
        c.applyMatrix4(o.matrixWorld);
        const x = (a.x + b.x + c.x) / 3, z = (a.z + b.z + c.z) / 3, q = rN(x, -z, 24);
        if (!q)
          continue;
        const ms = [a, b, c].map(v => {
          const r = rN(v.x, -v.z, 40);
          return r ? (r.f - D.S) * 4 : null;
        }).filter(v => v != null);
        if (!ms.length)
          continue;
        const m0 = Math.min(...ms), m1 = Math.max(...ms);
        if (m1 - m0 > 90)
          continue;
        const t = {a: a.clone(), b: b.clone(), c: c.clone()};
        for (let k = Math.floor(m0 / 6); k <= Math.floor(m1 / 6); k++) {
          B.has(k) || B.set(k, []);
          B.get(k).push(t);
        }
      }
    });
    return B;
  })();

  const ray = new T.Ray();
  const hp = new T.Vector3();

  const doT = choNap?.doT ?? ((m, s, h, xa = 17) => {
    const L = TUONG.get(Math.floor(m / 6));
    if (!L)
      return null;
    const o = P(m, s * (W + .35), h), e = P(m, s * (W + 1.35), h);
    ray.set(o, e.sub(o).normalize());
    let d = xa, t = null;
    for (const q of L) {
      const r = ray.intersectTriangle(q.a, q.b, q.c, false, hp);
      if (r) {
        const k = r.distanceTo(ray.origin);
        if (k < d) {
          d = k;
          t = q;
        }
      }
    }
    if (!t)
      return null;
    const n = new T.Vector3().subVectors(t.b, t.a).cross(new T.Vector3().subVectors(t.c, t.a)).normalize();
    if (n.dot(ray.direction) > 0)
      n.negate();
    return {d, p: ray.origin.clone().addScaledVector(ray.direction, d), n, vg: -n.dot(ray.direction)};
  });

  const CHO = choNap?.CHO ?? (() => {
    const L = [],
      M2 = duong,
      a = Math.min(...M2.map(q => q.a)),
      b = Math.max(...M2.map(q => q.b));
    for (const s of[-1, 1]) {
      let cu = -99, cl2 = -99, ct = -99;
      for (let m = a + 18; m < b + 6; m += 1.5) {
        const g = doT(m, s, 1.55, 14);
        if (g && g.vg > .82 && g.d > .8 && m - cu > 7) {
          const k = [doT(m - .75, s, 1, 14), doT(m + .75, s, 1, 14), doT(m - .75, s, 2.15, 14), doT(m + .75, s, 2.15, 14)];
          if (k.every(q => q && Math.abs(q.d - g.d) < .22)) {
            L.push({k: 'cua', m, s, d: g.d + W + .35, p: g.p, n: g.n});
            cu = m;
          }
        }
        const l = doT(m, s, 4.5, 15);
        if (l && l.vg > .82 && m - cl2 > 8) {
          const k = [doT(m - .75, s, 3.95, 15), doT(m + .75, s, 3.95, 15), doT(m - .75, s, 5.05, 15), doT(m + .75, s, 5.05, 15)];
          if (k.every(q => q && Math.abs(q.d - l.d) < .22)) {
            L.push({k: 'lau', m, s, d: l.d + W + .35, p: l.p, n: l.n});
            cl2 = m;
          }
        }
        if (m - ct > 9) {
          const w = doT(m, s, .6, 7);
          if (w && !doT(m, s, 1.75, w.d + 2.4)) {
            const q = P(m, s * (W + .35 + w.d + .55), 0);
            L.push({k: 'tuong', m, s, d: W + .9 + w.d, p: q, n: new T.Vector3().subVectors(P(m, 0), q).setY(0).normalize()});
            ct = m;
          }
        }
      }
    }
    return L.sort((a, b) => a.m - b.m);
  })();

  // ---- hình: lính, cửa sổ, máy bắn đá, trâu, đao xoay
  const linh = (kieu) => {
    const S = '#c08a62',
      A = kieu == 'nem' ? '#5d3b22' : '#3f4a3a',
      L = [
        pc(
          new T.LatheGeometry([[.001, -.04], [.17, -.04], [.165, .1], [.185, .3], [.2, .4], [.17, .5], [.06, .55], [.001, .55]].map(p => new T.Vector2(...p)), 16),
          A, 0, 0, 0, 0, 0, 0, 1.05, 1, .7
        ),
        pc(new T.LatheGeometry([[.195, .08], [.2, .3], [.205, .42]].map(p => new T.Vector2(...p)), 16), '#7a4a24', 0, 0, 0, 0, 0, 0, 1.06, 1, .74),
        pc(cy(.2, .2, .07, 16), '#a02a20', 0, .02, 0, 0, 0, 0, 1.04, 1, .76), pc(cy(.055, .06, .1), S, 0, .58, 0),
        pc(sp(.11, 16, 12), S, 0, .71, .01, 0, 0, 0, .92, 1.12, 1), pc(sp(.014, 6, 5), '#120e0b', -.04, .72, .11),
        pc(sp(.014, 6, 5), '#120e0b', .04, .72, .11), box3(.07, .012, .012, '#1a1411', 0, .665, .112),
        pc(new T.ConeGeometry(.21, .17, 18), '#8a6a36', 0, .86, 0),
        pc(new T.TorusGeometry(.2, .014, 5, 20), '#a02a20', 0, .785, 0, Math.PI / 2),
        pc(sp(.035, 8, 6), '#c8372c', 0, .96, 0)
      ];
    for (let i = 0; i < 8; i++)
      L.push(box3(.09, .09, .02, i % 2 ? '#8d5a2c' : '#6e4320', -.12 + .08 * (i % 4), .18 + .13 * (i >> 2), .155, .05));
    const ong = (x0, y0, z0, x1, y1, z1, r, c) => {
      const a = new T.Vector3(x0, y0, z0),
        b = new T.Vector3(x1, y1, z1),
        d = b.clone().sub(a),
        e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
      return pc(cap(r, d.length()), c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, e.x, e.y, e.z);
    };
    if (kieu == 'cung') {
      L.push(ong(.2, .43, 0, .16, .42, .3, .052, A), ong(.16, .42, .3, .05, .44, .62, .04, S), ong(-.2, .43, 0, -.3, .4, .2, .052, A), ong(-.3, .4, .2, -.07, .47, .2, .04, S));
      L.push(pc(new T.TorusGeometry(.5, .022, 6, 20, 2.3), '#7a4a24', .05, .45, .2, 0, -Math.PI / 2, -1.15));
      for (const s of[-1, 1])
        L.push(ong(.05, .45 + s * .455, .405, -.04, .46, .16, .005, '#efe6cf'));
      L.push(ong(0, .46, .12, .03, .455, .86, .011, TRE));
      L.push(non(.03, .1, 5, SAT, .032, .455, .92, Math.PI / 2));
    } else {
      for (const s of[-1, 1])
        L.push(ong(s * .2, .45, 0, s * .25, .72, .06, .052, A), ong(s * .25, .72, .06, s * .12, .98, .1, .04, S));
      if (kieu == 'nem') {
        L.push(pc(sp(.17, 14, 12), '#7d4a2e', 0, 1.12, .1, 0, 0, 0, 1, .95, 1), pc(cy(.09, .11, .08, 12), '#5c3420', 0, 1.29, .1), pc(sp(.06, 8, 6), '#ff9a2a', 0, 1.36, .1));
      }
    }
    return L;
  };

  const chanL = () => {
    const L = [];
    for (const s of[-1, 1])
      L.push(pc(cy(.085, .065, .8, 10), '#2e2a24', s * .1, -.42, 0), box3(.1, .08, .24, '#1c1814', s * .1, -.85, .04));
    L.push(pc(cy(.17, .23, .26, 14), '#5a3c22', 0, -.12, 0, 0, 0, 0, 1, 1, .75));
    return L;
  };
  const laDeo = () => Array.from({length: 26}, (_, i) => {
    const a = i * 2.4, y = -.3 + i * .05;
    return pc(new T.CircleGeometry(.13, 5), ['#4f6b2a', '#5f7f35', '#3f5a24'][i % 3], Math.cos(a) * (.26 - y * .05), y, -.05 + Math.sin(a) * (.22 - y * .05), .4 * Math.sin(i), a, i, 1.3, .7, 1);
  });
  const khungC = gop([
    box3(1.3, .09, .12, GO, 0, .6, .03), box3(1.4, .1, .2, GO, 0, -.6, .06), box3(.09, 1.25, .12, GO, -.61, 0, .03),
    box3(.09, 1.25, .12, GO, .61, 0, .03), box3(1.18, 1.15, .03, '#0b0908', 0, 0, .015)
  ]);
  const canhC = (() => {
    const L = [box3(.58, 1.13, .035, '#5b3f28', .29, 0, 0)];
    for (let i = 0; i < 7; i++)
      L.push(box3(.44, .09, .03, '#6e4e33', .29, -.45 + i * .15, .022, .5));
    L.push(box3(.05, 1.13, .05, '#4a3220', .03, 0, .01), box3(.05, 1.13, .05, '#4a3220', .55, 0, .01));
    return gop(L);
  })();

  const mayDaG = (() => {
    const L = [];
    for (const s of[-1, 1]) {
      L.push(box3(.16, .16, 2.8, GO, s * .7, .35, 0), box3(.14, 2.1, .14, GO2, s * .7, 1.2, .1), box3(.12, 1.7, .12, GO2, s * .7, 1, .75, -.6), box3(.12, 1.7, .12, GO2, s * .7, 1, -.55, .6));
      for (const z of[-1.1, 1.1])
        L.push(pc(cy(.36, .36, .13, 16), '#5a3a20', s * .88, .36, z, 0, 0, Math.PI / 2), pc(cy(.09, .09, .17, 8), SAT, s * .88, .36, z, 0, 0, Math.PI / 2));
    }
    L.push(pc(cy(.09, .09, 1.6, 10), '#3f4346', 0, 2.2, .1, 0, 0, Math.PI / 2));
    return gop(L);
  })();

  const canDa = gop([
    box3(.16, 3.6, .16, GO, 0, .75, 0), pc(sp(.4, 12, 8), '#4d3826', 0, 2.55, 0, 0, 0, 0, 1, .5, 1),
    box3(.7, .75, .6, '#6b6d66', 0, -1.05, 0)
  ]);

  const daG = (() => {
    const g = new T.IcosahedronGeometry(.6, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        k = 1 + .13 * Math.sin(x * 7 + 1) * Math.cos(y * 6) + .08 * Math.sin(z * 11);
      p.setXYZ(i, x * k, y * k, z * k);
    }
    g.computeVertexNormals();
    return pc(g, '#8a877b');
  })();

  const trauG = (() => {
    const c = '#3d3a3c',
      L = [
        pc(sp(.62, 20, 16), c, 0, 1.12, 0, 0, 0, 0, .8, .88, 1.65), pc(sp(.5, 16, 12), c, 0, 1.3, .65, 0, 0, 0, .85, .95, 1),
        pc(sp(.3, 16, 12), c, 0, 1.2, 1.35, .5, 0, 0, .85, .95, 1.35),
        pc(sp(.17, 12, 10), '#5a5456', 0, 1.02, 1.7, 0, 0, 0, 1.1, .8, .8), pc(cy(.02, .03, .8, 5), c, 0, .95, -1.1, -.25)
      ];
    for (const s of[-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const a = i / 6;
        L.push(pc(cy(.075 - .009 * i, .085 - .009 * i, .21, 8), '#7b756a', s * (.2 + .62 * Math.sin(a * 1.5)), 1.42 + .12 * a - .05 * Math.cos(a * 3), 1.22 - .75 * a * a, 0, s * .9 * a, s * (-1.45 + a * .75)));
      }
      L.push(pc(sp(.03, 6, 5), '#d5331f', s * .21, 1.3, 1.5), pc(sp(.12, 8, 6), c, s * .34, 1.28, 1.12, 0, 0, s * -.5, 1.4, .45, .8));
    }
    return gop(L);
  })();

  const chanTr = gop([pc(cy(.13, .09, .75, 8), '#353234', 0, -.36, 0), pc(cy(.1, .11, .12, 8), '#1d1a1a', 0, -.76, 0)]);

  const xoayG = (() => {
    const L = [
      pc(cy(.78, .78, .03, 36), '#c9d1d4', 0, 0, 0, Math.PI / 2), pc(cy(.3, .3, .09, 20), DONG, 0, 0, 0, Math.PI / 2),
      pc(cy(.1, .1, .16, 12), '#8f2a20', 0, 0, 0, Math.PI / 2)
    ];
    day(L, 14, i => {
      const a = i / 14 * TAU;
      return pc(new T.ConeGeometry(.13, .34, 4), '#f2f6f7', Math.cos(a) * .88, Math.sin(a) * .88, 0, 0, 0, a - Math.PI / 2 - .55, 1, 1, .18);
    });
    return gop(L);
  })();

  const NB = {
    cungB: IMG(gop(linh('cung')), vm, 24),
    nemB: IMG(gop(linh('nem')), vm, 24),
    tayB: IMG(gop(linh('tay')), vm, 24),
    chanB: IMG(gop([...chanL(), ...laDeo()]), vm, 40),
    khungC: IMG(khungC, vm, 70),
    canhC: IMG(canhC, vm, 140),
    mayDa: IMG(mayDaG, vm, 8),
    canDa: IMG(canDa, vm, 8),
    da: IMG(daG, vm, 24),
    trau: IMG(trauG, vm, 10),
    chanTr: IMG(chanTr, vm, 40),
    xoay: IMG(xoayG, vm, 20),
    noi: IMG(gop([
      pc(sp(.17, 14, 12), '#7d4a2e'), pc(cy(.09, .11, .08, 12), '#5c3420', 0, .17, 0),
      pc(sp(.07, 8, 6), '#ffb03a', 0, .24, 0)
    ]), vm, 24),
    dayD: IMG(pc(cy(.03, .03, 14, 6), '#8d7a4c', 0, 7, 0), vm, 12)
  };

  // ---- đạn: bay thẳng hoặc vòng cung trong toạ độ đường (m, t, h)
  game.LINH = [];
  game.DAN = [];
  game.CB = [];
  const viD = (q, t) => {
    const k = (t - q.t0) / q.du;
    return [lp(q.a[0], q.b[0], k), lp(q.a[1], q.b[1], k), lp(q.a[2], q.b[2], k) + 4 * q.c * k * (1 - k)];
  };
  const banTen = (x, m, t, h) => {
    const a = [x.m, x.s * (x.d - .4), x.hh], L = Math.hypot(a[0] - m, a[1] - t, a[2] - h);
    game.DAN.push({k: 'cung', a, b: [m, t, h], c: .02 * L, du: L / 21, t0: game.tDua});
    if (Math.abs(x.m - me.m) < 45)
      keu(900, .13, 'triangle', .05, 260);
  };
  const nemNoi = (x, m, t) => game.DAN.push({k: 'noi', a: [x.m, x.s * (x.d - .3), x.hh + .5], b: [m, t, .05], c: 2.2, du: 1, t0: game.tDua});
  const TD = () => game.K.tell;
  const nhamT = (r, du, le = 0) => [r.m + Math.max(r.st > 0 ? 0 : 4, r.v) * du, cl(r.t + r.vt * du * .45 + le, -W + .2, W - .2)];

  const timCho = (r, ng = 0) => {
    const a = r.m + r.v * TD() + (ng ? 1 : 3.5),
      b = a + 15,
      L = CHO.filter(q => q.m > a && q.m < b && !game.LINH.some(l => l.x == q) && (!ng || q.s == ng));
    if (L.length && Math.random() < .9)
      return L[Math.random() * L.length | 0];
    for (let i = 0; i < 6; i++) {
      const s = ng || (Math.random() < .5 ? -1 : 1), m = ra(a, b), d = W + ra(1.7, 2.8);
      if (!doT(m, s, 1, d - W + 1)) {
        const p = datY(m, s * d);
        return {k: 'bui', m, s, d, p, n: new T.Vector3().subVectors(P(m, 0), p).setY(0).normalize()};
      }
    }
    return null;
  };

  const phai = (r, kieu, n = 1, o = {}) => {
    const x = timCho(r, o.ng);
    if (!x)
      return false;
    const p0 = P(x.m, 0).y;
    x.hh = x.k == 'cua' ? 1.55 : x.k == 'lau' ? 4.5 : x.p.y - p0 + 1.35;
    game.LINH.push({x, r, kieu, n, t0: game.tDua, ban: 0, gian: o.gian || .24, quat: o.quat, cham: o.cham || 0});
    if (Math.abs(x.m - me.m) < 40)
      keu(x.k == 'cua' || x.k == 'lau' ? 190 : 320, .1, 'square', .06, x.k == 'bui' ? 200 : 90);
    return true;
  };

  // ---- các đòn của đạo diễn
  const DON = {
    ten: ['Cung thủ cửa sổ', r => phai(r, 'cung', 1 + (Math.random() < .5))],
    lien: ['Nỏ liên châu', r => phai(r, 'cung', 3, {gian: .42})],
    quat: ['Tên xòe quạt', r => phai(r, 'cung', 1, {quat: 1})],
    cheo: [
      'Phục kích hai bên',
      r => {
        const a = phai(r, 'cung', 1, {ng: -1}), b = phai(r, 'cung', 1, {ng: 1, cham: .42});
        return a || b;
      }
    ],
    noi: ['Hũ lửa', r => phai(r, 'nem', 1 + (Math.random() < .4), {gian: .5})],
    da: [
      'Máy bắn đá',
      r => {
        const s = Math.random() < .5 ? -1 : 1,
          m = r.m + r.v * 2.2 + ra(2, 9),
          g = doT(m, s, 1.5, 15),
          d = g ? W + g.d + ra(8, 11) : W + ra(9, 13),
          n = 1 + (Math.random() < .45) + (r.cang > 16);
        game.CB.push({m, s, d, t0: game.tDua, r, n, ban: 0});
        return true;
      }
    ],
    trau: [
      'Trâu xổng chuồng',
      r => {
        const s = [-1, 1].sort(() => Math.random() - .5).find(s => {
          const m = r.m + 12;
          return !doT(m, s, 1, 8.5);
        });
        if (!s)
          return false;
        const v = 8.5, xa = W + 7.5, tt = (xa + s * r.t) / v, m = r.m + Math.max(5, r.v) * tt;
        if (m > game.M.b - 4)
          return false;
        game.BAY.push({k: 'trau', m, t: 0, s, v, xa, t1: game.tDua, r: 1});
        if (Math.abs(m - me.m) < 40)
          keu(150, .7, 'sawtooth', .1, 95);
        return true;
      }
    ]
  };

  game.DB = [];
  game.nhip = 0;
  const bocDon = () => {
    const b = ['ten', 'lien', 'quat', 'cheo', 'noi', 'da', 'trau'].sort(() => Math.random() - .5);
    game.DB = [...b.slice(0, 5), b[0], b[1]];
    game.LINH = [];
    game.DAN = [];
    game.CB = [];
    game.nhip = ra(3, 4.5);
    RC.forEach(r => r.cang = 0);
  };
  game.bocDon = bocDon;

  const daoDien = dt => {
    if (game.pha != 'chay')
      return;
    for (const r of RC)
      r.cang = r.st > 0 || r.xong ? 0 : (r.cang || 0) + dt;
    if ((game.nhip -= dt) > 0)
      return;
    const con = game.M.b - me.m, cuoi = con < 130 && con > 12;
    game.nhip = ra(4.6, 7.4) * game.K.nh * (cuoi ? .62 : 1);
    const S = RC.filter(r => !r.xong && r.st <= 0 && r.v > 4 && r.inv < .5 && r.cang > 2.8 && game.M.b - r.m > 16);
    if (!S.length)
      return;
    const dau = game.hang.find(r => !r.xong), q = Math.random();
    let r = q < .36 ? me : q < .62 ? dau : S[Math.random() * S.length | 0];
    if (!S.includes(r))
      r = S[Math.random() * S.length | 0];
    let n = 1 + (r.cang > 13) + (r.cang > 22 && Math.random() < .75) + (cuoi && Math.random() < .4);
    while (n--) {
      const L = [...game.DB].sort(() => Math.random() - .5);
      for (const k of L.slice(0, 3))
        if (DON[k][1](r))
          break;
    }
  };

  game.cuoiB = 0;

  const capPhuc = dt => {
    if (!game.khach)
      daoDien(dt);
    if (!game.khach && game.pha == 'chay' && !game.cuoiB && game.M.b - me.m < 130 && game.M.b - game.M.a > 300) {
      game.cuoiB = 1;
      game.bao('Quân canh đích xuất hiện!', 'bien');
      game.hieu('canh');
      keu(90, .7, 'sine', .2, 70);
    }
    for (const l of[...game.LINH]) {
      const e = game.tDua - l.t0 - TD() - l.cham;
      if (l.ban < l.n && e > l.ban * l.gian) {
        const i = l.ban++, r = l.r;
        if (game.khach)
          continue;
        if (l.kieu == 'cung') {
          const D0 = Math.hypot(l.x.m - r.m, l.x.d);
          for (const o of l.quat ? [-1.5, 0, 1.5] : [0]) {
            let du = D0 / 21, m, t;
            for (let k = 0; k < 3; k++) {
              [m, t] = nhamT(r, du, o + (l.quat ? 0 : (i ? (Math.random() < .5 ? -1 : 1) * ra(.5, 1.2) : ra(-.15, .15))));
              du = Math.hypot(l.x.m - m, l.x.s * l.x.d - t, l.x.hh - .7) / 21;
            }
            if (!l.quat || Math.abs(r.t + o) < W)
              banTen(l.x, m, t, .72);
          }
        } else {
          const [m, t] = nhamT(r, 1, i ? ra(-1.2, 1.2) : 0);
          nemNoi(l.x, m, t);
        }
      }
      if (e > l.n * l.gian + .7)
        game.LINH.splice(game.LINH.indexOf(l), 1);
    }
    for (const c of[...game.CB]) {
      const e = game.tDua - c.t0;
      if (c.ban < c.n && e > .75 + c.ban * .8) {
        c.ban++;
        const [m, t] = nhamT(c.r, 1.35, c.ban > 1 ? ra(-1.3, 1.3) : 0);
        if (!game.khach)
          game.DAN.push({k: 'da', a: [c.m, c.s * c.d, 3.6], b: [m, t, .45], c: 7, du: 1.35, t0: game.tDua});
        if (Math.abs(c.m - me.m) < 50)
          keu(95, .4, 'square', .09, 50);
      }
      if (e > c.n * .8 + 2.4)
        game.CB.splice(game.CB.indexOf(c), 1);
    }
    for (const q of[...game.DAN]) {
      const k = (game.tDua - q.t0) / q.du;
      if (q.k == 'cung') {
        if (q.dinh) {
          if (game.tDua > q.dinh + 2.5)
            game.DAN.splice(game.DAN.indexOf(q), 1);
          continue;
        }
        const [m, t, h] = viD(q, game.tDua);
        if (k > .2 && !game.khach)
          for (const r of RC)
            if (!r.xong && r.st <= 0 && Math.abs(m - r.m) < .42 && Math.abs(t - r.t) < .33 && h > r.h && h < r.h + 1.75) {
              game.DAN.splice(game.DAN.indexOf(q), 1);
              game.dinh(r, {k: 'cung'});
              break;
            }
        if (h < .12 || k > 2.4)
          q.dinh = game.tDua;
      } else if (k >= 1) {
        game.DAN.splice(game.DAN.indexOf(q), 1);
        const [m, t] = q.b;
        if (q.k == 'noi') {
          if (!game.khach)
            game.BAY.push({k: 'lua', m, t, r: 1.05, het: game.tDua + 2.8});
          buiDat(m, t, 5, '#4a4038');
          for (let i = 0; i < 22; i++)
            hat(P(m, t, .2), new T.Vector3(ra(-2, 2), ra(1, 3.5), ra(-2, 2)), .35, 1.1, ra(.3, .6), '#ff7a1a', true);
          if (Math.abs(m - me.m) < 40)
            keu(420, .25, 'sawtooth', .07, 90);
        } else {
          buiDat(m, t, 22, '#a8957a', 1.3);
          if (Math.abs(m - me.m) < 45) {
            keu(60, .45, 'square', .16, 34);
            game.rung = Math.max(game.rung, .3);
          }
          if (game.khach)
            continue;
          for (const r of RC)
            if (!r.xong && Math.hypot(r.m - m, r.t - t) < 1.25)
              game.dinh(r, {k: 'da'});
          game.BAY.push({k: 'da', m, t, r: .75, het: game.tDua + 3.2, x: ra(0, 6)});
        }
      } else if (q.k == 'noi' && Math.random() < dt * 30) {
        const [m, t, h] = viD(q, game.tDua);
        hat(P(m, t, h), new T.Vector3(0, .4, 0), .25, .5, .35, '#ff8a2a', true);
      }
    }
  };

  const NGD = (r) => {
    const V = [];
    for (const q of game.DAN) {
      if (q.dinh)
        continue;
      const tl = q.t0 + q.du - game.tDua;
      if (tl < -.05 || tl > 1.1)
        continue;
      const x = r.m + r.v * tl;
      if (Math.abs(q.b[0] - x) < (q.k == 'cung' ? 1.3 : 2.6))
        V.push([q, Math.max(.1, q.b[0] - r.m), q.b[1], q.k == 'cung' ? .6 : q.k == 'da' ? 1.6 : 1.4]);
    }
    return V;
  };

  const QX = (p, n) => {
    const e = Math.atan2(n.x, n.z);
    return [p, e];
  };
  const vO = new T.Vector3();

  const vePhuc = (c0) => {
    for (const x of CHO) {
      if (x.k == 'tuong' || x.m < c0 - 14 || x.m > c0 + 95 || NB.khungC.count >= 68)
        continue;
      const l = game.LINH.find(l => l.x == x),
        e = l ? game.tDua - l.t0 : 0,
        h = l ? TD() + l.n * l.gian + .7 - e : 0,
        mo = l ? Math.min(cl(e / .13, 0, 1), cl(h / .2, 0, 1)) : 0,
        y = Math.atan2(x.n.x, x.n.z);
      vO.copy(x.p).addScaledVector(x.n, .03);
      game.dm(NB.khungC, vO, y);
      const px = Math.cos(y), pz = -Math.sin(y);
      for (const s of[-1, 1]) {
        vO.copy(x.p).addScaledVector(x.n, .09);
        vO.x -= s * px * .58;
        vO.z -= s * pz * .58;
        game.dm(NB.canhC, vO, y + (s < 0 ? Math.PI : 0) + (s > 0 ? -1 : 1) * mo * 2.3);
      }
    }
    for (const l of game.LINH) {
      const x = l.x,
        e = game.tDua - l.t0,
        h = TD() + l.n * l.gian + .7 - e,
        k = Math.min(cl((e - .05) / .16, 0, 1), cl(h / .22, 0, 1)),
        cua = x.k == 'cua' || x.k == 'lau',
        tq = l.r.o.g.position,
        B = l.kieu == 'cung' ? NB.cungB : l.ban >= l.n ? NB.tayB : NB.nemB;
      if (cua)
        vO.copy(x.p).addScaledVector(x.n, -.55 + .72 * k).setY(x.p.y - .6);
      else {
        vO.copy(x.p);
        vO.y += .9 - 1.75 * (1 - k);
      }
      const y = Math.atan2(tq.x - vO.x, tq.z - vO.z),
        yn = Math.atan2(x.n.x, x.n.z),
        dy = cua ? cl(Math.atan2(Math.sin(y - yn), Math.cos(y - yn)), -1.05, 1.05) : 0,
        yy = cua ? yn + dy : y;
      game.dm(B, vO, yy, 1.06, 0, l.ban && e < TD() + .4 ? .12 : 0);
      if (!cua)
        game.dm(NB.chanB, vO, yy, 1.06);
    }
    for (const c of game.CB) {
      const e = game.tDua - c.t0, p = datY(c.m, c.s * c.d), q = P(c.m, 0), y = Math.atan2(q.x - p.x, q.z - p.z);
      game.dm(NB.mayDa, p, y);
      const u = ((e - .75) % .8 + .8) % .8,
        g = e < .75 ? -1.15 : c.ban >= c.n && e > .75 + (c.n - 1) * .8 + .15 ? .7 : lp(.7, -1.15, cl((u - .15) / .6, 0, 1));
      vO.copy(p);
      vO.y += 2.2;
      vO.x += Math.sin(y) * .1;
      vO.z += Math.cos(y) * .1;
      game.dm(NB.canDa, vO, y, 1, 0, g);
      for (const s of[-1, 1]) {
        vO.copy(p);
        vO.x += Math.cos(y) * s * 1.5;
        vO.z -= Math.sin(y) * s * 1.5;
        vO.y = gy(vO.x, -vO.z) + .9;
        game.dm(NB.tayB, vO, y, 1.06);
        game.dm(NB.chanB, vO, y, 1.06);
      }
    }
    for (const q of game.DAN) {
      const t = q.dinh || game.tDua, [m, l, h] = viD(q, t);
      if (Math.abs(m - c0) > 110)
        continue;
      if (q.k == 'cung') {
        const A = P(m, l, h), [m2, l2, h2] = viD(q, t + .02), B = P(m2, l2, h2).sub(A);
        if (MB.ten.count < 138)
          game.dm(MB.ten, A, Math.atan2(B.x, B.z), 1.25, 0, -Math.atan2(B.y, Math.hypot(B.x, B.z)));
      } else { game.dm(NB[q.k], P(m, l, h), t * 5, 1, t * 4, t * 7); }
    }
  };

  const veHet = () => {
    for (const E of Object.values(NB)) { E.instanceMatrix.needsUpdate = true; }
  };
  Object.assign(game, {CHO, doT, datY, NB, phai, DON, capPhuc, NGD, vO, vePhuc});
}
