// Lán, quán, nhà sàn, bể bơi, sân
import * as T from 'three';


export function lanQuan(canh) {
  const {box, grp, Q, dirY, cyl, add, tranh, thanh, goM, ton, sign, lancan, tre, M, LG, hip, til2, tx, moto, dens, noise, muot, con, sdt, wd, rnd, flag, flat, scene, palm} = canh;

  // ---- lán, quán
  const ghe = (p, x, z, c = '#c02530') => {
    box(p, .34, .05, .34, c, x, .4, z);
    for (const a of[-.13, .13])
      for (const b of[-.13, .13])
        box(p, .04, .4, .04, c, x + a, 0, z + b);
  };
  const bGhe = (p, x, z, c = '#7b4a30') => {
    box(p, 1.5, .06, .75, c, x, .72, z);
    for (const a of[-.65, .65])
      box(p, .06, .72, .6, c, x + a, 0, z);
    for (const a of[-.45, .45])
      for (const b of[-.62, .62])
        ghe(p, x + a, z + b);
  };

  const lan = (X, Y, w, d, dx, dy, h, m, o = {}) => {
    const g = grp(Q(X, Y), dirY(dx, dy));
    if (o.san)
      box(g, w, o.san + 1.5, d, '#7c5a40', 0, -1.5, 0);
    const y = o.san || 0, n = Math.max(1, Math.round(w / 3.4));
    for (let i = 0; i <= n; i++)
      for (const z of[-d / 2 + .2, d / 2 - .2])
        cyl(g, o.cot || .07, h + (z < 0 ? .3 : 0) + 1, o.mc || '#7a6a50', -w / 2 + .2 + i * (w - .4) / n, y - 1, z);
    if (o.mai == 'doc')
      add(g, new T.BoxGeometry(w + .9, .07, d + 1.1), m, 0, y + h + .22, 0, {r: [.07, 0, 0]});
    else {
      const r = o.nc || d * .24, L = Math.hypot(d / 2 + .6, r * (1 + 1.2 / d)), a = Math.atan2(r, d / 2);
      for (const s of[1, -1])
        add(g, new T.BoxGeometry(w + 1, m == tranh ? .22 : .07, L), m, 0, y + h + r - Math.sin(a) * L / 2, s * Math.cos(a) * L / 2, {r: [s * a, 0, 0]});
      thanh(g, [-w / 2 - .3, y + h + r - .12, 0], [w / 2 + .3, y + h + r - .12, 0], .06, '#6b5a42');
    }
    for (const z of[-d / 2 + .2, d / 2 - .2])
      thanh(g, [-w / 2, y + h, z], [w / 2, y + h, z], .05, '#6b5a42');
    if (o.lung)
      box(g, w, o.lung, .08, o.ml || goM(w, 2), 0, y, -d / 2 + .2);
    return g;
  };

  {
    const g = lan(-12.6, 2.4, 9, 6.4, 1, -.25, 2.9, ton('grey'), {nc: 1.3, lung: 2.3, ml: '#5d5548'});
    bGhe(g, -2.4, .6);
    bGhe(g, 1.6, .8);
    bGhe(g, -.4, -1.6);
    box(g, 1.8, 1.6, .6, '#54616a', 2.7, 0, -2.5);
    for (let i = 0; i < 9; i++)
      box(g, .3, .35, .25, ['#c7a63a', '#b8413a', '#3e7d5a', '#d9d4c6'][i % 4], 2 + (i % 5) * .36, 1.65, -2.5);
    // băng vải trước quán, lưới che nắng (theo ảnh 8/2020; không ghi số điện thoại)
    sign(g, 6.2, .95, '#f2d024', [['ẨM THỰC · GIẢI KHÁT', .5, .36, .42, '#c3201c'], ['CHO THUÊ SẠP', .5, .78, .24, '#1f3f9a']], -.6, 2.3, 3.5);
    add(g, new T.PlaneGeometry(6, 1.9), M('#23272a', {side: T.DoubleSide, roughness: 1}), -4.45, 1.95, 0, {r: [0, Math.PI / 2, 0]});
    const b = add(g, new T.ConeGeometry(.22, 2.2, 8), '#24408c', 3.8, 1.9, 3.1);
    thanh(g, [3.8, 0, 3.1], [3.8, 3.2, 3.1], .03, '#999');
  }

  {
    const g = lan(-14.2, -6.2, 8, 6, 1, .1, 2.7, ton('grey'), {mai: 'doc', lung: 1.9, ml: '#5c5347'});
    bGhe(g, -2, .4);
    bGhe(g, 1.4, .2);
    sign(g, .75, .6, '#c9b48c', [], 1, 1.2, 3.06);
  }

  // chòi mái tôn xanh nhỏ (ảnh 5/2022)
  {
    const g = grp(Q(-6.4, 6.4), dirY(.75, -.6));
    box(g, 2, 1.25, 1.5, '#1f5b56', 0, 0, 0);
    box(g, 2.1, .08, 1.6, '#d6d4cb', 0, 1.25, 0);
    for (const x of[-.95, .95])
      for (const z of[-.7, .7])
        box(g, .06, 2.6, .06, '#c7cccb', x, 0, z);
    const e = add(g, new T.ConeGeometry(1.75, .85, 4, 1), ton('green'), 0, 3, 0, {r: [0, Math.PI / 4, 0]});
    e.scale.z = .85;
    sign(g, .75, .5, '#3f6fb0', [], -.2, .6, .8);
  }

  // bậc đất lên chòi lá trên cao, vải đỏ
  {
    const a = [-8.4, 10], b = [-14.4, 17], n = 15;
    for (let i = 0; i < n; i++) {
      const f = i / n, X = a[0] + (b[0] - a[0]) * f, Y = a[1] + (b[1] - a[1]) * f, g = grp(Q(X, Y, .06), dirY(.65, -.76));
      box(g, 2.1, .3, .34, '#a88558', 0, -.18, 0);
      thanh(g, [-1, .14, .18], [1, .14, .18], .05, '#8a6a42');
    }
    lancan([[-7.2, 10.6], [-9.4, 13.2], [-11.8, 16]], .85);
    const g = lan(-17.6, 19.4, 6.4, 4.6, .6, -.8, 2.3, tranh, {san: .7, nc: 1.6});
    for (let i = 0; i <= 12; i++)
      box(g, .05, .7, .05, tre, -3 + i * .5, .7, 2.3);
    thanh(g, [-3.1, 1.42, 2.3], [3.1, 1.42, 2.3], .04, tre);
    add(g, new T.PlaneGeometry(.9, .8), M('#3f8f6a', {side: T.DoubleSide}), -1, 1.5, 2.4);
    const c = lan(-10.6, 20.6, 4.6, 3.4, .5, -.85, 2.2, M('#a3282a', {side: T.DoubleSide}), {nc: .9});
    const v = Q(-9, 14.6),
      e = add(LG, new T.PlaneGeometry(2.2, .9, 6, 1), M('#cf2524', {side: T.DoubleSide}), v.x, v.y + 2.6, v.z, {r: [.1, .5, -.25]});
    thanh(LG, [v.x + 1, v.y, v.z], [v.x + 1, v.y + 3.1, v.z], .05, '#8a7752');
  }

  // chòi lá lưng đồi phía tây
  for (const [X, Y, w, d] of[[-26, 24, 6, 4], [-35, 20, 7, 4.5], [-24, 10, 7, 4.5], [-37, -4, 5.5, 4.5], [-48, 30, 6.5, 4.5], [-30, 2, 5, 4]])
    lan(X, Y, w, d, .5, -.8, 2.3, tranh, {san: .5, nc: 1.5});

  // bờ đông: lán, bếp, chõng tre dưới tán
  {
    const g = lan(15.5, 8.2, 5.4, 4.2, -1, -.35, 2.3, ton('grey'), {mai: 'doc'});
    for (let i = 0; i < 3; i++)
      box(g, .8, .8, .5, ['#2f64a8', '#b5332f', '#3a7fc0'][i], -1.6 + i * 1.5, 0, -.6);
    ghe(g, .8, 1.2, '#2f64a8');
    ghe(g, 1.6, 1, '#2f64a8');
    box(g, 2, .7, .7, '#7c5a40', -1, 0, 1);
    const k = lan(12.4, 12.6, 3.8, 3.2, -1, -.2, 2.2, M('#a8413a', {side: T.DoubleSide}), {mai: 'doc'});
    box(k, 3, .8, 2, '#b1443c', 0, 0, 0);
  }

  {
    const g = lan(20, -1.5, 13, 5, -1, .05, 2.5, ton('grey'), {mai: 'doc', san: .35, mc: '#8a7a5e'});
    for (let i = 0; i < 4; i++)
      bGhe(g, -4.8 + i * 3.2, .4, '#6b4a35');
    box(g, 1.8, 1.5, 1, '#dcd9cf', 1.6, .35, -1.6);
  }

  {
    const g = lan(15.5, -13.5, 8.5, 6, -.8, .6, 2.2, tranh, {nc: 1.5});
    for (const [x, z, c] of[[-2.4, 1, '#2f64a8'], [-.6, 1.4, '#c02530'], [1.4, 1, '#c02530'], [2.6, -.6, '#2f64a8']]) {
      box(g, 1.1, .05, .6, '#8a5a3a', x, .55, z);
      ghe(g, x, z + .8, c);
    }
    const l = add(LG, new T.PlaneGeometry(10, 4.5, 8, 4), M('#1f2322', {side: T.DoubleSide}), 0, 0, 0);
    l.position.copy(Q(9.2, -14.5, 2.7));
    l.rotation.set(-Math.PI / 2 + .05, 0, .5);
    for (const [x, y] of[[5, -13], [12.6, -10.6], [13, -17]]) {
      const v = Q(x, y);
      cyl(LG, .05, 2.7, '#7a6a50', v.x, v.y, v.z);
    }
  }

  for (const [x, y, c] of[[10.8, -24, '#2f62b8'], [14.5, -27, '#3a6fc4']]) {
    const g = grp(Q(x, y), .6);
    for (const s of[1, -1])
      add(g, new T.BoxGeometry(4, .05, 2.6), M(c, {side: T.DoubleSide}), 0, 1.4, s * 1, {r: [s * .75, 0, 0]});
  }
  // hồ bơi, nhà mái đỏ bờ đông (theo ảnh từ trên cao)
  {
    const g = grp(Q(20, -29), .55);
    box(g, 10, 1.4, 7, '#b9b3a4', 0, -1.15, 0);
    box(g, 8.6, .06, 5.6, M('#5fa9b8', {roughness: .1}), 0, .24, 0);
    const k = lan(24, -18.5, 8, 6, -.6, -.7, 2.6, ton('red'), {nc: 1.2});
  }

  // ---- nhà sàn quán ăn và sân (toàn cảnh 360° thứ hai)
  {
    const g = grp(Q(-19, -30.5), dirY(.42, -.9)), w = 20, d = 9;
    box(g, w + 1.6, 2.2, d + 3, '#a5371f', 0, -2.1, 1);
    for (let i = 0; i <= 5; i++)
      for (const z of[-3.8, 0, 3.8]) {
        cyl(g, .24, 2.9, '#8a4b2a', -w / 2 + .6 + i * (w - 1.2) / 5, 0, z, {n: 12});
        box(g, .62, 1.05, .62, '#c79a5e', -w / 2 + .6 + i * (w - 1.2) / 5, 0, z);
      }
    box(g, w - 1, 2.8, .15, bricc(), 0, 0, -2.2);
    box(g, w + .4, .3, d + .4, '#8a4f2c', 0, 2.9, 0);
    box(g, w, 2.7, d - 1.4, goM(w, 2.7), 0, 3.2, -.4);
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 + 1.7 + i * 3.32;
      box(g, 1.5, 2, .08, '#20262b', x, 3.4, 3.13);
      for (const s of[-1, 1])
        box(g, .75, 2, .07, '#9a5a30', x + s * 1.15, 3.4, 3.17);
      for (let k = 0; k < 6; k++)
        box(g, .06, .7, .06, '#b8703e', x - .65 + k * .26, 3.35, 3.24);
      box(g, 1.5, .07, .1, '#b8703e', x, 4.05, 3.24);
    }
    hip(g, w, d, 6, 3.6, til2, 1.2);
    box(g, w + 2.5, .2, .14, '#2f7a66', 0, 5.86, d / 2 + 1.15);
    for (let i = 0; i < 11; i++)
      box(g, 1.6, .12, .34, '#8a4f2c', w / 2 + 1, .2 + i * .27, 3 - i * .4);
    sign(g, .95, 2.2, '#e7dfd0', [['QUÁN', .5, .2, .13, '#7a2f1c'], ['NHÀ SÀN', .5, .36, .13, '#7a2f1c'], ['cơm · gà đồi', .5, .6, .09, '#3b3a34'], ['cá suối', .5, .72, .09, '#3b3a34']], w / 2 - 2.6, .35, 4.9);
    add(g, new T.TorusGeometry(.42, .13, 8, 18), '#e9e6df', w / 2 - 3.8, .62, 5.2, {r: [-.25, 0, 0]});
    for (let i = 0; i < 2; i++)
      add(g, new T.TorusGeometry(.42, .15, 8, 18), '#e0552a', w / 2 - 1.2 + i * 1, .16, 6.2, {r: [Math.PI / 2, 0, 0]});
    for (let i = 0; i < 3; i++)
      box(g, .05, 1.7, .9, ['#c02a3a', '#7a2a52', '#caa23a'][i], w / 2 - 4.8 + i * .3, .5, 4.4);
  }

  function bricc() {
    return M('#fff', {map: tx(256, 128, (c, w, h) => {
      c.fillStyle = '#d8c29a';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#9a5a38';
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 16; x++)
          if ((x + y) % 2)
            c.fillRect(x * 16, y * 16, 15, 15);
    })});
  }

  {
    const g = grp(Q(-22, -44), dirY(.9, .3));
    box(g, 9, 1.6, 7, '#a5371f', 0, -1.5, 0);
    add(g, new T.BoxGeometry(10, .09, 8), ton('red'), 0, 3.2, 0, {r: [.08, 0, 0]});
    for (const x of[-4.2, 0, 4.2])
      for (const z of[-3, 3])
        cyl(g, .06, 3.3, '#c9ccca', x, 0, z);
    bGhe(g, -2, -.6);
    bGhe(g, 2, -.8);
    g.updateMatrixWorld(true);
    for (let i = 0; i < 4; i++)
      moto(g.localToWorld(new T.Vector3(-3 + i * 1, .1, 2.4)), g.rotation.y + 1.5, ['#22262a', '#8c2a30', '#2b3f66', '#555'][i]);
    box(g, .8, 1.9, .6, '#8d9396', 3.9, .1, 3);
  }

  // sân bê tông và lối đi (đất, đá)
  const loi = (q, w, m, z) => {
    const v = [], u = [], id = [], p = dens(q, 1.2);
    let L = 0;
    p.forEach((a, i) => {
      const b = p[Math.max(0, i - 1)],
        c = p[Math.min(p.length - 1, i + 1)],
        l = Math.hypot(c[0] - b[0], c[1] - b[1]),
        n = [(c[1] - b[1]) / l, -(c[0] - b[0]) / l];
      if (i)
        L += Math.hypot(a[0] - b[0], a[1] - b[1]);
      const W = typeof w == 'function' ? w(L) : w;
      [-1, -.5, 0, .5, 1].forEach(k => {
        const e = Q(a[0] + n[0] * k * W / 2, a[1] + n[1] * k * W / 2, z);
        v.push(e.x, e.y, e.z);
        u.push(k * W / 10, L / 5);
      });
      if (i)
        for (let k = 0; k < 4; k++) {
          const o = i * 5 + k;
          id.push(o - 5, o - 4, o, o - 4, o + 1, o);
        }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    g.computeVertexNormals();
    add(LG, g, m, 0, 0, 0, {c: false});
  };

  const datM = M('#fff', {
    side: T.DoubleSide,
    map: tx(256, 256, (c, w, h) => {
      c.fillStyle = '#b18d5f';
      c.fillRect(0, 0, w, h);
      noise(c, w, h, 9000, .4, ['#8a6a42', '#cfae7e', '#9b7a50'], 4);
    }, [1, 1])
  });

  const tam = (x0, y0, x1, y1, m, f) => {
    const v = [], u = [], id = [], n = x1 - x0 + 1;
    for (let Y = y0; Y <= y1; Y++)
      for (let X = x0; X <= x1; X++) {
        const p = Q(X, Y, .08);
        v.push(p.x, p.y, p.z);
        u.push(X / 5, Y / 5);
      }
    for (let j = 0; j < y1 - y0; j++)
      for (let i = 0; i < x1 - x0; i++)
        if (f(x0 + i + .5, y0 + j + .5)) {
          const a = j * n + i;
          id.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    g.computeVertexNormals();
    add(LG, g, m, 0, 0, 0, {c: false});
  };

  const DI = muot([
    [-21, -77], [-17, -66], [-12, -54], [-8.5, -44], [-6.2, -35], [-6.4, -27], [-9, -18], [-9.6, -9],
    [-7.6, -.6], [-4, 1.2], [-1.6, .3], [0, .1]
  ]);
  loi(DI.filter(p => p[1] < -33), 3.4, con, .32);
  tam(-20, -54, 0, -32, con, (X, Y) => Math.hypot((X + 10) / 8.6, (Y + 43) / 8.8) < 1);
  loi(DI.filter(p => p[1] > -36 && p[0] < -1.8), 2.6, datM, .17);
  {
    const k = (X, Y) => {
      const q = sdt(X, Y, 30);
      return !q || Math.abs(q[1]) > wd(q[0]) + .6;
    };
    tam(-20, -12, -2, 13, datM, (X, Y) => k(X, Y) && Math.hypot((X + 11) / 9, (Y - .5) / 11.5) < 1);
    tam(7, -20, 26, 14, datM, (X, Y) => k(X, Y) && Math.hypot((X - 16) / 9, (Y + 2) / 14) < 1);
  }
  for (let i = 0; i < 9; i++) {
    const Y = -34 + i * 1.1, X = -6.35;
    box(grp(Q(X, Y, .2), .1), 2.4, .24, .35, '#a39a86', 0, -.1, 0);
  }
  lancan([[-3.4, -47], [-3.2, -41], [-3, -35]], .9);

  // dây cờ, dây đỏ
  {
    const co = (a, b, h, n, s) => {
      const A = Q(...a, h), B = Q(...b, h), v = [];
      let o;
      for (let i = 0; i <= n; i++) {
        const f = i / n, p = [A.x + (B.x - A.x) * f, A.y + (B.y - A.y) * f - s * 4 * f * (1 - f), A.z + (B.z - A.z) * f];
        if (o)
          v.push(...o, ...p);
        o = p;
        if (i % 2 && n > 12)
          add(
            LG, new T.CircleGeometry(.16, 3),
            M(['#d63a34', '#e2c23c', '#3c8fc4', '#4aa35e'][i % 4], {side: T.DoubleSide}), p[0], p[1] - .12, p[2],
            {r: [0, rnd() * 3, -Math.PI / 2]}
          );
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      LG.add(new T.LineSegments(g, new T.LineBasicMaterial({color: '#b03030'})));
    };
    co([-5, 8], [14, 14], 4.2, 10, .5);
    co([2, -32], [14, -24], 4.6, 26, .7);
    co([14, -24], [26, -34], 4.6, 26, .8);
  }

  flag(Q(14, -24), 5.2);
  flag(Q(-13, -60), 3.6);
  // biển chỉ đường ở cuối đường xe (biển của mô hình, không phải biển thật)
  {
    const g = grp(Q(-15.4, -72.6), dirY(-.35, -.9));
    sign(g, 2.2, 1, '#1f6b4a', [['THÁC MÂY', .5, .36, .36, '#fff'], ['đi bộ 80 m', .5, .74, .22, '#e6f2ea']], 0, 1.5, 0);
    for (const x of[-.8, .8])
      cyl(g, .05, 2.4, '#8a8d8f', x, -.1, -.1);
  }
  // chuối quanh lán, quán
  canh.sc = LG;
  for (const [X, Y, h] of[[-18.6, 4.4, 3.2], [-19.4, 1.4, 2.7], [-19.6, -5, 3.4], [-18.4, -9.6, 2.8], [-22, 13.4, 3], [-7.4, 15.4, 2.6], [23.4, 6.6, 3.2], [22.4, -9.4, 2.9], [-30.4, -24, 3.3], [-31.6, -36, 3]])
    palm(Q(X, Y, -.1), h, 8, 2.1);
  flat(LG, scene);
  Object.assign(canh, {DI});
}
