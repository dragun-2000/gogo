// Cây lớn, tre, rêu, sương quanh thác; chuyển động nước
import * as T from 'three';


export function cayQuanhThac(canh) {
  const {ghep, crown, rnd, rr, Q, thanh, flat, scene, lay, sdt, wd, CU, ptS, zp, DI, cau, LC, gy, tuft, gmM, o3, kc, nb, add, tx, W3, botT, guong} = canh;

  // ---- cây lớn, tre, rêu quanh thác
  const K1 = crown(190, .58);
  const K2 = crown(56, .62);

  const KT = (X, Y, n, h) => {
    const g = new T.Group();
    canh.sc = g;
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, k = rr(.5, 2.4), p = Q(X + Math.cos(a) * .7, Y + Math.sin(a) * .7, -.2), q = [];
      const H = h * rr(.75, 1.1);
      for (let s = 0; s < 4; s++)
        q.push([p.x + Math.cos(a) * k * (s / 3) ** 2, p.y + H * s / 3, p.z - Math.sin(a) * k * (s / 3) ** 2]);
      for (let s = 1; s < 4; s++)
        thanh(g, q[s - 1], q[s], .055 - .012 * s, ['#55643a', '#6d7a45', '#7f8450'][i % 3]);
    }
    flat(g, scene);
    const L = [];
    for (let i = 0; i < 9; i++)
      L.push([X + rr(-3, 3), Y + rr(-3, 3), h * rr(.8, 1.12), rr(1.5, 2.4)]);
    lay(L, K2, {c: ['#cfe0a0', '#dfe8ac', '#bcd48e']});
  };

  KT(12.4, -3.6, 26, 12);
  KT(9.8, -6.4, 18, 11);
  KT(16.5, 3, 14, 11);
  KT(5.4, -34, 14, 10);
  KT(-20, 36, 16, 11);
  KT(24, 24, 16, 12);

  const BT = [
    [13.8, 5.2, 11, 4.8], [17, 12, 12, 5], [21, 7, 12, 5], [8.6, -19.5, 13.5, 4.2], [5.8, -25.5, 17, 4.6],
    [12, -18.5, 12, 4.2], [-20, -13, 8.5, 3.6], [-9, 25, 11, 4.6], [-13, 29, 12.5, 5], [-4, 33, 13, 5], [2, 42, 14, 5.4],
    [-22, 14, 9, 3.8], [23, 17, 13, 5.2], [29, 14, 12, 5], [27, 3, 12, 5], [29, -7, 11.5, 4.8], [36, 26, 13, 5.2],
    [44, 34, 13, 5], [14, 55, 14, 5.4], [24, 66, 14, 5.6], [34, 83, 14, 5.4], [48, 94, 14, 5.6], [62, 52, 13, 5.4],
    [74, 66, 14, 5.6], [86, 78, 14, 5.4], [-30, -20, 9, 4], [-31, -52, 9, 3.8], [-25, -60, 9, 4], [-7, -64, 8.5, 3.6],
    [11, -38, 11, 4.6], [17, -44, 10.5, 4.4], [9, -52, 10, 4.2], [20, -56, 10, 4.4], [-33, -62, 8, 3.4],
    [-9, -57, 8, 3.2], [31, -24, 11, 4.6], [30, -38, 11, 4.6]
  ];

  lay(BT.filter(([X, Y]) => {
    const q = sdt(X, Y, 30);
    return !q || Math.abs(q[1]) > wd(q[0]) + 1.8;
  }), K1, {t: 1});
  const BU = [];
  const GR = [];
  for (const [d, t, r] of CU) {
    const e = ptS(d);
    for (let i = 0; i < 6; i++)
      BU.push([
        0, 0, 0, rr(.28, .62) * Math.min(1.2, r * .6), 0,
        e.x + e.nx * (t + rr(-.55, .55) * r) - ptS(d + .01).x * 0 + rr(-.5, .5) * r * .6,
        e.y + e.ny * (t + rr(-.55, .55) * r) + rr(-.5, .5) * r * .6, zp(d, t) + .55
      ]);
  }

  const dau = ghep ? -258 : -62; // trong xã suối còn chảy tiếp xuống sông
  for (let d = dau; d < 140; d += .7)
    for (const s of[-1, 1]) {
      const e = ptS(d), w = wd(d);
      for (let k = 0; k < 2; k++) {
        const t = s * (w + rr(1.3, 4.6)), X = e.x + e.nx * t, Y = e.y + e.ny * t, q = sdt(X, Y, 30);
        if (q && Math.abs(q[1]) < wd(q[0]) + 1)
          continue;
        const pp = Math.min(...DI.map(p => Math.hypot(p[0] - X, p[1] - Y)));
        if (pp < 1.9 || X > -6 && X < 1 && Y > -2 && Y < 9 || X > -13 && X < -3 && Y < -33 && Y > -52 || X < -3 && X > -17 && Y > -11 && Y < 14 || cau(LC[0] + X, LC[1] + Y) > 0 || X > 8 && X < 18 && Y > -5 && Y < 6)
          continue;
        (rnd() < .5 ? GR : BU).push([X, Y, 0, rr(.35, 1.15)]);
      }
    }

  for (const [x0, y0, x1, y1, n] of[
    [-4.6, 4, -2.2, 8, 5], [-6, -15, -2, -3, 34], [-17, -26, -9, -14, 30], [-26, -26, -20, -6, 40], [-24, 8, -16, 13, 20],
    [-28, -60, -20, -50, 20], [-30, 28, -8, 40, 40], [18, 10, 30, 22, 30], [22, -20, 34, 2, 40], [4, -60, 18, -46, 40]
  ])
    for (let i = 0; i < n; i++) {
      const X = rr(x0, x1), Y = rr(y0, y1), q = sdt(X, Y, 30);
      if (q && Math.abs(q[1]) < wd(q[0]) + 1 || Math.min(...DI.map(p => Math.hypot(p[0] - X, p[1] - Y))) < 1.7)
        continue;
      (rnd() < .5 ? GR : BU).push([X, Y, 0, rr(.4, 1.2)]);
    }

  {
    const L = BU.map(b => b.length > 5 ? [b[5], b[6], 0, b[3], b[7] - (gy(LC[0] + b[5], LC[1] + b[6]))] : b);
    lay(L, K2, {y: .95});
    const c = new T.InstancedMesh(tuft, gmM, GR.length * 3);
    let n = 0;
    for (const [X, Y, , r] of GR)
      for (let k = 0; k < 3; k++) {
        o3.position.copy(Q(X + rr(-.7, .7), Y + rr(-.7, .7), -.06));
        o3.rotation.set(0, rnd() * 6, 0);
        o3.scale.set(r * 1.3, r * rr(.7, 1.2), r * 1.3);
        o3.updateMatrix();
        c.setMatrixAt(n, o3.matrix);
        c.setColorAt(n++, kc.setHSL(rr(.2, .29), rr(.15, .4), rr(.62, .9)));
      }
    c.receiveShadow = true;
    c.computeBoundingSphere();
    scene.add(c);
  }

  // bờ suối phủ kín bụi rậm, tán cây khép dần lên phía trên, cù lao có cây (ảnh 360° 8/2020)
  {
    const bam = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
    const tranh = (X, Y) => {
      const q = sdt(X, Y, 30);
      return q && Math.abs(q[1]) < wd(q[0]) + .7 || Math.min(...DI.map(p => Math.hypot(p[0] - X, p[1] - Y))) < 2.4 || cau(LC[0] + X, LC[1] + Y) > 0
        || X > -17 && X < -2 && Y > -12 && Y < 13 || X > -20 && X < -1 && Y > -55 && Y < -32 || X > 7 && X < 27 && Y > -21 && Y < 15 || X > 14 && X < 28 && Y > -34 && Y < -14;
    };
    const RAM = [], CAY = [];
    for (let i = 0, d = dau + 2; d < 142; d += 1.25, i++)
      for (const s of[-1, 1]) {
        const e = ptS(d), w = wd(d);
        for (let k = 0; k < 2; k++) {
          const b = bam(i + k * 311, s + 2), t = s * (w + 1 + k * 2.1 + b * 1.3), X = e.x + e.nx * t, Y = e.y + e.ny * t;
          if (!tranh(X, Y))
            RAM.push([X, Y, (1.1 + b * 1.5 + k * .5) * (s < 0 && d < 12 ? .5 : 1), 1 + bam(i, k + 7) * .7]);
        }
        if (i % 4 == (s > 0 ? 0 : 2) && (d > 14 || d < -98)) {
          const b = bam(i, s + 9), t = s * (w + 3.4 + b * 4), X = e.x + e.nx * t, Y = e.y + e.ny * t;
          if (!tranh(X, Y))
            CAY.push([X, Y, 10 + b * 5, 4 + b * 1.4]);
        }
      }
    CU.forEach(([d, t, r], i) => {
      const e = ptS(d);
      for (let k = 0; k < (r > 1.7 ? 3 : 1); k++) {
        const g = t + (bam(i, k) - .5) * r, l = (bam(k, i) - .5) * r;
        RAM.push([e.x + e.nx * g + l * .4, e.y + e.ny * g + l, 1 + bam(i, k + 4) * 1.3, .7 + bam(i, k + 5) * .5, zp(d, t) + .45 - (gy(LC[0] + e.x + e.nx * g + l * .4, LC[1] + e.y + e.ny * g + l))]);
      }
    });
    lay(RAM, K2);
    lay(CAY, K1, {t: 1});
  }

  // đá tảng rêu
  {
    canh.sc = new T.Group();
    for (const [X, Y, r] of[
      [-6.2, 2.6, .6], [-4.4, -9, .5], [2, 13.4, .7], [-1.2, 7.4, .45], [13, 20, 1], [24, 40, 1.2], [-10.4, 10.6, .6],
      [8.6, -9, .7], [1.2, -13, .8], [6.4, 3.6, .5]
    ]) {
      const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = 1 + .22 * nb(p.getX(i) * 3 + X, p.getY(i) * 3 + p.getZ(i) * 2);
        p.setXYZ(i, p.getX(i) * k * 1.2, p.getY(i) * k * .75, p.getZ(i) * k);
      }
      g.computeVertexNormals();
      const v = Q(X, Y);
      add(canh.sc, g, r > .6 ? '#8a7d4c' : '#b59a62', v.x, v.y + r * .2, v.z);
    }
    flat(canh.sc, scene);
  }

  // sương mỏng trên thác
  const suong = [];

  {
    const m = new T.SpriteMaterial({
      map: tx(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,255,255,.55)');
        g.addColorStop(.45, 'rgba(255,255,255,.2)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
      transparent: true,
      opacity: .22,
      depthWrite: false
    });
    for (const [d, t, s] of[[26, 0, 5], [33, 4, 5], [40, -4, 6], [52, 3, 7], [60, -4, 7], [72, 2, 8], [101, 0, 8], [110, 0, 9], [118, 0, 9],
      [9, -4, 4.5], [9.5, 2, 5], [20, -5, 4], [20.6, 4, 4.5], [26, 7, 5], [38, 6, 5], [44, 0, 6], [50, 6, 6], [56, -7, 6], [63, 3, 7], [-5.4, 1, 3.4], [-16, 0, 3]]) {
      const e = ptS(d), p = new T.Sprite(m);
      p.position.copy(W3(LC[0] + e.x + e.nx * t, LC[1] + e.y + e.ny * t, zp(d) + s * .22));
      p.scale.set(s, s * .6, 1);
      scene.add(p);
      suong.push(p);
    }
  }

  const nuoc = t => {
    botT.offset.y = -(t * .55) % 1;
    guong.w.rotation.z = -t * .55;
    canh.songT.offset.y = t * .035 * canh.songH % 1;
    if (canh.songU)
      canh.songU.value = t;
  };
  Object.assign(canh, {nuoc});
}
