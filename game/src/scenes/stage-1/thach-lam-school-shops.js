// Trung tâm Thạch Lâm: trường THCS, nhà hàng, biển, cờ
import * as T from 'three';


export function thachLamTruongQuan(canh) {
  const {grp, Q, dirY, box, wall, win, hip, sat, gable, sign, mat, rao, add, roofM, cyl, flag, LG, V, Z0, hd, bM, til2, rr, veh, M, sT, tx, PL, scene, palm, flat} = canh;

  // ---- trường THCS Thạch Lâm
  const KEM = '#e4d6b0';
  const VANG = '#d9bd7a';

  const day = (X, Y, L, d, fl, dx, dy, k) => {
    const g = grp(Q(X, Y), dirY(dx, dy)), c = fl > 1 ? VANG : KEM, n = Math.round(L / 3.6), H = 3.5 * fl;
    box(g, L + .6, 3.2, d + .6, '#a09882', 0, -2.75, 0);
    box(g, L, H, d - 2.2, wall(c), 0, .45, -1.1);
    for (let f = 0; f < fl; f++) {
      const y = .45 + f * 3.5;
      box(g, L, .22, 2.3, '#cbbd98', 0, y - .2, d / 2 - 1.1);
      for (let i = 0; i <= n; i++)
        box(g, .3, 3.5, .3, wall('#efe4c4'), -L / 2 + .15 + i * (L - .3) / n, y, d / 2 - .2);
      for (let i = 0; i < n; i++) {
        const x = -L / 2 + (i + .5) * L / n;
        if (i % 2) {
          box(g, 1.2, 2.4, .08, '#7a3f2c', x, y, d / 2 - 2.17);
          box(g, .04, 2.4, .1, '#4d2519', x, y, d / 2 - 2.15);
        } else
          win(g, 1.7, 1.4, x, y + .9, d / 2 - 2.2, '#5f7a6a');
        win(g, 1.7, 1.3, x, y + 1, -d / 2 - .02 + .0, '#5f7a6a');
      }
      if (f) {
        for (let i = 0; i < L / .32; i++)
          box(g, .07, .75, .07, '#e9dcb6', -L / 2 + .2 + i * .32, y, d / 2 - .12);
        box(g, L, .12, .18, '#d3c294', 0, y + .78, d / 2 - .12);
      } else
        box(g, L, .12, .3, '#b3a784', 0, .35, d / 2);
    }
    if (k == 'hip')
      hip(g, L, d, H + .5, 2.2, sat, .7);
    else
      gable(g, L, d, H + .45, 1.7, 'red', 0, 0, .5, c);
    return g;
  };

  day(-109.5, 30, 36, 8.5, 1, -.94, .34);
  day(-136, 27, 30, 8, 1, .45, .89);
  {
    const g = day(-158.5, 51, 28, 9, 2, .9, -.43, 'hip');
    sign(g, 9, .9, '#2f7fc0', [], -2, 3.35, 4.7);
    for (let i = 0; i < 9; i++)
      box(g, .7, .3, .02, '#e6eef4', -5.4 + i * .85, 3.65, 4.79, {c: false});
    for (const x of[-10, -3, 4, 11])
      box(g, .8, 2.2, .04, '#c8262a', x, 1, 4.75);
  }
  day(-176, 86, 15, 8, 1, .95, .3);

  {
    const cot = g => {
      box(g, .42, 2.25, .42, mat('#dba58c'), 0, -.3, 0);
      box(g, .56, .14, .56, mat('#ebe2ca'), 0, 1.95, 0);
    },
      tuong = (g, w) => {
        box(g, w, .95, .18, mat('#e6dbbf'), 0, -.3, 0);
        box(g, w, .3, .18, mat('#e6dbbf'), 0, 1.45, 0);
        for (let i = 0; i < 6; i++)
          box(g, w / 6 * .62, .8, .16, mat('#e2d6b8'), -w / 2 + (i + .5) * w / 6, .65, 0);
      },
      dac = (g, w) => box(g, w, 1.95, .18, mat('#e6dbbf'), 0, -.3, 0);
    rao([-97, 57.8], [-111.8, 56.8], {b: 2.6, f: tuong, t: cot});
    rao([-111.8, 56.8], [-115.4, 56.6], {b: 3.6, f: dac, t: cot});
    rao([-122.6, 57.2], [-125, 58.6], {b: 3, f: dac, t: cot});
    const w = [[-125, 58.6], [-131, 65], [-141, 75.2], [-152, 83], [-169, 89]];
    for (let i = 1; i < w.length; i++)
      rao(w[i - 1], w[i], {b: 2.6, f: tuong, t: cot});
    const g = grp(Q(-119, 56.8), dirY(.12, 1));
    for (const x of[-2.6, 2.6]) {
      box(g, .85, 3.6, .85, mat('#ebe2ca'), x, -.2, 0);
      box(g, .95, .7, .95, '#a58a62', x, 3.3, 0);
    }
    box(g, 6.2, .75, .6, wall('#e6c35a'), 0, 3.3, 0);
    sign(g, 4.6, .72, '#e9b53a', [['TRƯỜNG TRUNG HỌC CƠ SỞ THẠCH LÂM', .5, .58, .5, '#b3261e']], 0, 3.32, .36);
    for (const s of[1, -1])
      add(g, new T.BoxGeometry(7.4, .12, 1.9), roofM('tile', 8, 4), 0, 4.55, s * .78, {r: [s * .62, 0, 0]});
    box(g, 7.4, .16, .24, '#8c3a2e', 0, 5.02, 0);
    for (const s of[-1, 1]) {
      const q = new T.Group();
      q.position.set(s * 2.1, 0, -.2);
      q.rotation.y = s * 1.25;
      g.add(q);
      for (let i = 0; i < 8; i++)
        box(q, .05, 1.9, .05, '#6f7a74', -s * i * .26, .1, 0);
      for (const y of[.15, 1, 1.95])
        box(q, 1.9, .06, .06, '#6f7a74', -s * .9, y, 0);
    }
    {
      const c = grp(Q(-131, 45), 0);
      box(c, 2.2, .35, 2.2, '#b3a894', 0, 0, 0);
      cyl(c, .05, 9, '#d5d7d8', 0, .3, 0);
    }
    const f = Q(-131, 45);
    flag(f, 9);
    add(LG, new T.CylinderGeometry(.42, .42, .05, 20), '#2f6fb0', 0, 0, 0).position.copy(Q(-109, 57.4, 1.5));
    LG.children.at(-1).rotation.x = Math.PI / 2;
  }

  // ---- nhà hàng Quang Đức km100 (khung theo đường: x dọc đường, +z ra mặt đường)
  {
    const g = grp(V(Z0 / 1 + 128 / 4, -21, -.05), hd(Z0 + 32)),
      cot = (x, z, h = 2.9) => {
        box(g, .62, h + .2, .62, bM(1.6, h), x, -.2, z);
        box(g, .8, .16, .8, '#8a4a34', x, h - .05, z);
      };
    for (const [x, w] of[[-21, 14], [-6, 14]]) {
      add(g, new T.BoxGeometry(w + .8, .1, 5.2), til2, x, 3.65, 2.2, {r: [.35, 0, 0]});
      add(g, new T.BoxGeometry(w + .8, .1, 5.2), til2, x, 3.65, -2.6, {r: [-.35, 0, 0]});
      box(g, w + .8, .18, .3, '#7a3a2c', x, 4.5, -.2);
      box(g, w, 2.8, .2, '#4a3527', x, 0, -4.6);
      for (let i = 0; i < 4; i++)
        cot(x - w / 2 + .3 + i * (w - .6) / 3, 4.2, 2.7);
      for (let i = 0; i < 3; i++) {
        box(g, 1.8, .08, .9, '#7a5234', x - 4.4 + i * 4.4, .72, -1.6);
        for (const s of[-.9, .9])
          box(g, 1.7, .45, .35, '#6a452c', x - 4.4 + i * 4.4, 0, -1.6 + s);
      }
    }
    sign(g, 5.6, .95, '#3b2a20', [['Nhà hàng', .5, .24, .26, '#e0a53c'], ['QUANG ĐỨC Km100', .5, .66, .48, '#e0a53c']], 5.2, 3.1, 4.95);
    cot(2.6, 4.6, 3.1);
    cot(8, 4.6, 3.1);
    add(g, new T.BoxGeometry(6.8, .1, 3), til2, 5.3, 4.42, 4.5, {r: [.26, 0, 0]});
    {
      const e = new T.Group();
      e.position.set(16, 0, 8);
      g.add(e);
      for (const x of[-3.6, 3.6]) {
        box(e, .85, 3.4, .85, bM(1.6, 3.4), x, -.2, 1.2);
        box(e, .85, 3.4, .85, bM(1.6, 3.4), x, -.2, -3.6);
      }
      for (const s of[1, -1])
        add(e, new T.BoxGeometry(9, .12, 3.9), til2, 0, 4.1, -1.2 + s * 1.75, {r: [s * .36, 0, 0]});
      box(e, 9, .18, .3, '#7a3a2c', 0, 4.8, -1.2);
      box(e, 8.4, .35, .2, '#6b3b28', 0, 3.15, 2.6);
      box(e, 4.6, 2.7, .2, wall('#d9d8d2'), .6, 0, -5);
      box(e, 3, 1, .6, '#d8d6cf', .6, 0, -4.3);
      box(e, .9, .7, .05, '#7d98a5', -.4, 1.4, -4.87);
      box(e, .9, .7, .05, '#b5a88c', 1.4, 1.4, -4.87);
    }
    for (let i = 0; i < 8; i++) {
      const w = 3.6, x = 22.5 + i * w, q = new T.Group();
      q.position.set(x, 0, 11.2);
      g.add(q);
      box(q, w, .5, .34, wall('#a9a294'), 0, -.3, 0);
      box(q, w, .95, .26, bM(w, .95), 0, .2, 0);
      for (let k = 0; k < 7; k++)
        box(q, .22, .45, .22, '#a85a3c', -w / 2 + .26 + k * w / 7, 1.15, 0);
      box(q, w, .2, .32, '#a85a3c', 0, 1.58, 0);
      box(q, .45, 2.1, .45, bM(1.6, 2), -w / 2, -.2, 0);
    }
    // bệ gỗ, đá, xe bán tải
    {
      const l = add(g, new T.CylinderGeometry(.42, .6, 6.4, 14, 6), '#7a604a', 9.5, .95, 11.4, {r: [0, .06, Math.PI / 2 + .06]});
      const p = l.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = 1 + .13 * Math.sin(p.getY(i) * 2.7 + Math.atan2(p.getX(i), p.getZ(i)) * 3);
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
      }
      l.geometry.computeVertexNormals();
      for (const x of[7.8, 8.7, 11, 11.9])
        cyl(g, .26, .42, '#c3bdae', x, 0, 12.4, {r1: .3});
      for (const [x, z] of[[7.3, 11.4], [11.6, 11.4]])
        box(g, .5, .45, .8, '#8b8272', x, 0, z);
    }
    for (const [x, z] of[[3.6, 11.6]])
      for (let i = 0; i < 9; i++)
        add(g, new T.IcosahedronGeometry(rr(.35, .6), 0), ['#7a6a4a', '#8c7b56', '#665a40'][i % 3], x + rr(-.6, .6), rr(.1, .6), z + rr(-.6, .6));
    for (let i = 0; i < 5; i++)
      cyl(g, .28, .4, '#b9b3a4', 18.6 + i * .9, 0, 12 + rr(-.3, .3), {r1: .32});
    for (let i = 0; i < 4; i++)
      box(g, .5, 1, .5, '#2e6f56', -14 + i * .7, 0, 8.2);
    const pk = () => {
      const q = veh(5.2, 1.9, 1.8, '#a51f22', {
        p: [[-2.6, .5], [2.5, .5], [2.6, .95], [2.35, 1.15], [1.2, 1.22], [.5, 1.8], [-.9, 1.82], [-1.1, 1.2], [-2.6, 1.2]],
        g: [[1, 1.26], [.45, 1.72], [-.78, 1.74], [-.88, 1.26]],
        x: [-1.65, 1.65],
        r: .42
      });
      box(q, 1.35, .04, 1.5, '#1d1d1d', -1.82, 1.2, 0);
      return q;
    };
    for (const [x, z, r] of[[-3.4, 7.6, 1.9], [-7.4, 7.8, 1.75]]) {
      const q = pk();
      q.position.set(x, .05, z);
      q.rotation.y = r;
      g.add(q);
    }
    // chòi mái ngói phía sau, lưới che
    const ch = (X, Y, w, d, m = til2) => {
      const c = grp(Q(X, Y), .35);
      box(c, w, .25, d, '#9a8a74', 0, -.1, 0);
      for (const a of[-1, 1])
        for (const b of[-1, 1])
          box(c, .25, 2.8, .25, '#6d4630', a * (w / 2 - .3), 0, b * (d / 2 - .3));
      hip(c, w, d, 2.8, 1.8, m, .6);
      box(c, w - 1.8, .08, .9, '#7a5234', 0, .75, 0);
    };
    for (const [x, y, w, d] of[[-13.5, 132, 6, 6], [14, 146, 7, 5], [26, 144, 6, 5], [7, 126, 6, 6], [-3, 121, 6.5, 6], [-2, 108, 9, 8]])
      ch(x, y, w, d);
    const lt = M('#34505a', {side: T.DoubleSide, transparent: true, opacity: .82, roughness: 1});
    for (const [x, z, w, d] of[[-8, -9.5, 30, 7], [17, -6, 16, 7]])
      add(g, new T.BoxGeometry(w, .04, d), lt, x, 4.3, z);
  }

  // ---- biển, cờ, cột điện, đèn
  {
    const p = sT(66, 7.6), g = grp(Q(...p), hd(Z0 + 16) - Math.PI / 2 - .12);
    sign(
      g, 4.4, 2.7, '#dfe8f0',
      [
        ['ỦY BAN NHÂN DÂN XÃ THẠCH LÂM', .55, .1, .075, '#2a5d94'],
        ['KHU DU LỊCH THÁC MÂY', .55, .2, .085, '#2a5d94'], ['THÁC MÂY', .5, .45, .34, '#c4202c', '#ffffff'],
        ['MAY WATERFALL', .5, .7, .17, '#1f4f9a'], ['◀  10 KM', .5, .89, .15, '#161616']
      ],
      0, 2.2, 0, {b: '#9fb4c4'}
    );
    for (const x of[-1.3, 1.3])
      for (const z of[-.12])
        cyl(g, .06, 4.8, '#8a8d8f', x, -.2, z);
  }

  {
    const p = sT(58, -9.5), g = grp(Q(...p), hd(Z0 + 15) - Math.PI / 2 + .35);
    sign(g, 5, 4, '#dfe3e0', [['Thanh Niên Thanh Hóa', .5, .3, .15, '#b5402f']], 0, 2, 0, {b: '#5d8a6a'});
    for (const [y, w] of[[5.15, 3.6], [4.05, 2.4], [3.65, 2]])
      box(g, w, .14, .02, '#c98a6a', .4, y, .09, {c: false});
    for (const x of[-1.6, 0, 1.6])
      cyl(g, .07, 5, '#7d8486', x, -.6, -.12);
    for (const x of[-1.6, 1.6])
      add(g, new T.BoxGeometry(.08, 3.6, .08), '#7a6a50', x, 1.3, -1.1, {r: [-.6, 0, 0]});
  }

  {
    const g = grp(V(Z0 + 59 / 4, -5.9), hd(Z0 + 15) - Math.PI / 2);
    for (let i = 0; i < 8; i++)
      cyl(g, .045, .36, i % 2 ? '#e9e6df' : '#c4242a', 0, i * .36, 0);
    const m = M('#fff', {
      side: T.DoubleSide,
      transparent: true,
      alphaTest: .5,
      map: tx(128, 128, (c) => {
        c.fillStyle = '#c7252b';
        c.beginPath();
        c.arc(64, 64, 62, 0, 7);
        c.fill();
        c.fillStyle = '#eceae4';
        c.beginPath();
        c.arc(64, 64, 47, 0, 7);
        c.fill();
        c.fillStyle = '#c7252b';
        c.fillRect(30, 54, 28, 20);
        c.fillStyle = '#1b1b1b';
        c.fillRect(70, 54, 28, 20);
      })
    });
    add(g, new T.PlaneGeometry(.95, .95), m, 0, 2.9, .06);
  }

  const phuon = (X, Y) => {
    const g = grp(Q(X, Y), rr(0, 6));
    cyl(g, .03, 2.9, '#c9b98f', 0, 0, 0);
    const f = new T.Shape([[0, 0], [.75, -.25], [.55, -1.5], [0, -1.1]].map(p => new T.Vector2(...p)));
    add(g, new T.ShapeGeometry(f), M('#d3281f', {side: T.DoubleSide}), .03, 2.85, 0);
  };
  for (const [x, y] of[
    [16, 72], [9, 71], [2, 70.6], [-6, 70.3], [-14, 63.4], [-101, 58.6], [-105, 58.4], [-110, 58], [-125, 60.4],
    [-130, 66], [-135, 71], [-139, 75], [-146, 80.5]
  ])
    phuon(x, y);
  for (const [x, y] of[[-37, 62.7], [-46, 68], [-80, 61.5], [-92, 65.5], [-107, 65]])
    flag(Q(x, y), 3.6);
  const tb = (X, Y, y, lo) => {
    const g = grp(Q(X, Y), 0);
    cyl(g, .16, 8.4, '#a3a199', 0, -.2, 0, {r1: .11});
    for (const h of[7.7, 7])
      box(g, .1, .1, 1.5, '#6f7072', 0, h, 0);
    if (lo) { for (const [a, b] of lo)
      box(g, .42, .55, .22, '#c9ccca', a, b, .24); }
    return Q(X, Y);
  };
  const TP = [null, [-31.6, 62.2], [-60.3, 62.6], [-96.5, 60.2], [-128.5, 59.5], [-145, 81], [-172, 93]].map((p, i) => !p ? PL[190] : tb(...p, 0, i == 1 ? [[.1, 2.6], [-.1, 4.2], [.3, 1.7]] : i == 2 ? [[0, 2.2]] : 0));

  {
    const v = [];
    for (let i = 1; i < TP.length; i++)
      for (const [dz, h, s] of[[-.7, 7.8, .9], [0, 7.8, 1], [.7, 7.8, .95], [-.5, 7.1, 1.1], [.5, 7.1, 1.2], [0, 6.3, 1.3]]) {
        let o;
        const a = TP[i - 1], b = TP[i];
        for (let k = 0; k <= 12; k++) {
          const f = k / 12, p = [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f + h - s * 4 * f * (1 - f), a.z + (b.z - a.z) * f + dz];
          if (o)
            v.push(...o, ...p);
          o = p;
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    scene.add(new T.LineSegments(g, new T.LineBasicMaterial({color: '#2f3234', transparent: true, opacity: .7})));
  }

  for (const [x, y] of[[-38.6, 62.8], [-90, 65.7], [-141, 80]]) {
    const g = grp(Q(x, y), 0);
    cyl(g, .06, 5.6, '#8f9698', 0, 0, 0);
    box(g, .08, .08, 1.4, '#8f9698', 0, 5.5, y > 64.5 ? -.6 : .6);
    box(g, .25, .1, .6, '#d8dad9', 0, 5.5, y > 64.5 ? -1.3 : 1.3);
  }

  {
    const g = grp(Q(-79.5, 60.8), 0);
    box(g, .22, 5.2, .22, '#a09d93', 0, -.2, 0);
    for (const r of[.4, 2.6, -1.6])
      add(g, new T.ConeGeometry(.34, .5, 14, 1, true), M('#c9cbc8', {side: T.DoubleSide}), Math.sin(r) * .4, 4.8, Math.cos(r) * .4, {r: [-Math.PI / 2 * Math.cos(r), 0, Math.PI / 2 * Math.sin(r)]});
    const t = grp(Q(-79.5, 46), 0);
    for (const x of[-1.4, 1.4])
      cyl(t, .16, 9, '#a3a199', x, -.2, 0, {r1: .12});
    for (const y of[8.4, 7.2, 4.6])
      box(t, 3.6, .14, .16, '#74777a', 0, y, 0);
    box(t, 1.2, 1.3, .9, '#8b9291', 0, 3.2, 0);
    box(t, 3, .12, 1, '#74777a', 0, 3.05, 0);
    for (const x of[-1, 0, 1])
      cyl(t, .07, .4, '#6b3b2c', x, 8.5, 0);
  }

  // quầy lá, đống vật liệu, máy trộn bê tông, biển nhỏ bên ngõ
  {
    const g = grp(Q(-141.5, 92.5), .7);
    for (const x of[-1.4, 1.4])
      for (const z of[-1, 1])
        cyl(g, .06, 2.3, '#7a6242', x, 0, z);
    const k = M('#a48c62', {side: T.DoubleSide, roughness: 1});
    for (const s of[1, -1])
      add(g, new T.BoxGeometry(3.8, .18, 1.9), k, 0, 2.55, s * .75, {r: [s * .5, 0, 0]});
    box(g, 2.6, .8, .9, '#8a7352', 0, 0, 0);
    const m = grp(Q(-147, 83.4), .4);
    add(m, new T.CylinderGeometry(.5, .35, .8, 12), '#9b8d7f', 0, 1.1, 0, {r: [.5, 0, 0]});
    add(m, new T.TorusGeometry(.42, .05, 6, 16), '#b03a34', 0, 1.1, .5);
    for (const x of[-.4, .4])
      box(m, .08, .9, .6, '#6f6a62', x, 0, 0);
    for (let i = 0; i < 16; i++)
      add(LG, new T.CylinderGeometry(.06, .06, 4, 5), '#a08a62', 0, 0, 0, {r: [0, .5, Math.PI / 2]}).position.copy(Q(-155 + rr(-.3, .3), 85.4 + (i % 6) * .14, .2 + (i / 6 | 0) * .12));
    for (const [x, y, c] of[[-46, 80.5, '#a98a5a'], [-41, 76, '#8f8c86'], [-68, 57.6, '#6d6f72']]) {
      const e = add(LG, new T.ConeGeometry(1.5, .75, 14), c, 0, 0, 0);
      e.position.copy(Q(x, y, .45));
    }
    const b = grp(Q(-139.5, 86.6), -.5);
    sign(b, .9, 1.5, '#2f8a4c', [['THỊT', .5, .35, .22, '#fff'], ['SẠCH', .5, .62, .22, '#ffe36b']], 0, .6, 0);
  }

  {
    const g = grp(Q(...sT(140, 15)), hd(Z0 + 35) + Math.PI);
    for (const x of[-5, -1.7, 1.7, 5])
      for (const z of[-1.8, 1.8])
        cyl(g, .09, 2.6, '#8d867a', x, -.3, z);
    add(g, new T.BoxGeometry(11.4, .09, 5), roofM('grey', 12, 4), 0, 2.45, 0, {r: [.07, 0, 0]});
  }
  for (const s of[96, 120, 137, 152])
    box(grp(V(Z0 + s / 4, 5.5), 0), .17, .75, .17, '#e6e2d8', 0, -.1, 0), box(grp(V(Z0 + s / 4, 5.5), 0), .18, .2, .18, '#c4312c', 0, .5, 0);
  for (const [X, Y, n] of[[-2, 97, 3], [33, 94, 2], [-58, 93, 2], [30, 99, 2]])
    for (let i = 0; i < n; i++)
      palm(Q(X + rr(-1.4, 1.4), Y + rr(-1.4, 1.4)), rr(2, 3.4), 9, 2.6);
  {
    const v = Q(-78, 33);
    palm(v, 8.5, 13, 2.8);
  }
  for (const [s, t] of[[131, -10.4], [150.5, -10.8], [158, -9.2], [164, -9.4], [170, -9.6]])
    palm(Q(...sT(s, t)), .5, 11, 1.7);
  const GL = T.LineSegments && null;
  flat(LG, scene);
}
