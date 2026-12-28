// Trường Mầm non Thạch Quảng
import * as T from 'three';


export function truongMamNon(canh) {
  const {grp, W3, zs, GA0, M, DP, C, wall, con, rep, tx, noise, box, add, hip, win, mat, roofM, moto, rr, glass, gable, cyl, flagT, Pt, D, gy, hd, sign, rnd, XY, lerp, palm, flat, scene, HG, CH} = canh;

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

  // cổng
  const chuT = (w, h, rows, o = {}) => M('#fff', {
    map: tx(1024, Math.round(1024 * h / w), (c, W, H) => {
      c.fillStyle = o.bg || '#e9e6dc';
      c.fillRect(0, 0, W, H);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (const [t, x, y, s, col] of rows) {
        let z = s * H;
        do {
          c.font = `700 ${z}px "Segoe UI",Arial`;
          z *= .97;
        } while (c.measureText(t).width > W * .95);
        c.fillStyle = 'rgba(60,50,30,.35)';
        c.fillText(t, x * W + 3, y * H + 3);
        c.fillStyle = col;
        c.fillText(t, x * W, y * H);
      }
    }),
    roughness: .6
  });

  const GV0 = 9.4;
  const CG = gs(-.3, GV0);
  const cong = [];

  {
    const g = CG, p0 = 2.92;
    const tru = (x, w, h, b) => {
      box(g, w + .12, .85, w + .12, hong, x, 0, 0);
      box(g, w + .2, .12, w + .2, '#efe9dc', x, .85, 0);
      box(g, w, h - .97, w, kem, x, .97, 0);
      for (const y of b)
        box(g, w + .2, .14, w + .2, '#efe9dc', x, y, 0);
    };
    tru(-p0, 1.15, 6.55, [4.1, 5.15, 6.4]);
    tru(p0, 1.15, 6.55, [4.1, 5.15, 6.4]);
    tru(-5.85, 1.05, 3.75, [3.35]);
    tru(5.85, 1.05, 3.75, [3.35]);
    for (const s of[-1, 1]) {
      box(g, 1.18, 1.1, 1.18, doT, s * p0, 5.32, 0);
      for (const z of[.6, -.6])
        box(g, .45, .62, .04, '#f1ede2', s * p0, 5.55, z);
      box(g, 3, .62, .7, doT, s * 4.45, 3.78, 0);
      for (let i = 0; i < 3; i++)
        for (const z of[.36, -.36])
          box(g, .46, .42, .04, '#e9d9a0', s * 4.45 - .75 + i * .75, 3.88, z), box(g, .3, .05, .06, '#3c7a4a', s * 4.45 - .75 + i * .75, 4.06, z);
      box(g, 3, .18, .9, '#efe9dc', s * 4.45, 3.6, 0);
      box(g, 1.15, .6, 1.15, doT, s * 5.85, 3.8, 0);
      for (const z of[.58, -.58])
        box(g, .36, .36, .04, '#f1ede2', s * 5.85, 3.92, z);
    }
    // vòm và biển tên
    {
      const s = new T.Shape();
      s.moveTo(-2.4, 6.45);
      s.lineTo(2.4, 6.45);
      s.lineTo(2.4, 4.55);
      s.quadraticCurveTo(0, 5.7, -2.4, 4.55);
      const e = add(g, new T.ExtrudeGeometry(s, {depth: .6, bevelEnabled: false}), '#efe8d6', 0, 0, -.3);
      box(g, .45, .5, .74, '#f4f0e6', 0, 5.02, 0);
      const b = chuT(4.6, 1, [['TRƯỜNG MẦM NON THẠCH QUẢNG', .5, .52, .36, '#8a7434']]);
      add(g, new T.PlaneGeometry(4.6, .98), b, 0, 5.92, .32);
    }
    box(g, 7.4, .2, 2.1, '#f1ecdf', 0, 6.62, 0);
    const r1 = gs(0, 0);
    SG.remove(r1);
    g.add(r1);
    r1.position.y = 0;
    hip(r1, 8.3, 2.7, 6.9, 1.35, ngoi, .75);
    for (const s of[-1, 1]) {
      box(g, 4.5, .16, 1.7, '#f1ecdf', s * 5.1, 4.42, 0);
      const r = new T.Group();
      r.position.x = s * 5.35;
      g.add(r);
      hip(r, 3.7, 1.7, 4.66, .95, ngoi, .55);
    }
    box(g, 1.6, .06, .12, '#e9e9e4', 0, 6.5, 1.2);
    const phu = add(g, new T.CylinderGeometry(.42, .42, .06, 8), '#c98e2e', -p0 - .0, 2.05, .6, {r: [Math.PI / 2, 0, 0]});
    add(g, new T.CylinderGeometry(.2, .2, .08, 16), '#5a3a1c', -p0, 2.05, .62, {r: [Math.PI / 2, 0, 0]});
    box(g, .62, .55, .05, '#b08a3c', p0, 1.85, .6);
    // cánh cổng: cánh chính mở được khi lại gần
    const canhCong = (w, h, arc, dir) => {
      const e = new T.Group();
      box(e, w, 1.05, .07, vang, dir * w / 2, .08, 0);
      box(e, w * .82, .6, .1, '#b99a58', dir * w / 2, .3, 0);
      for (let i = 0; i <= w / .17; i++) {
        const x = i * .17, y = h + arc * Math.sin(Math.min(1, x / w) * Math.PI / 2);
        box(e, .035, y - 1.1, .035, vang, dir * x, 1.1, 0, {c: i % 2 == 0});
      }
      for (const y of[1.12, 1.75, 2.05, h - .25])
        box(e, w, .06, .06, vang, dir * w / 2, y, 0);
      for (let i = 0; i < w / .3 - .5; i++)
        add(e, new T.TorusGeometry(.12, .018, 6, 14), vang, dir * (.18 + i * .3), 1.9, 0);
      box(e, .09, h, .09, vang, dir * .04, 0, 0);
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 1) / n,
          y0 = h + arc * Math.sin(a * Math.PI / 2),
          y1 = h + arc * Math.sin(b * Math.PI / 2),
          l = Math.hypot(w / n, y1 - y0);
        add(e, new T.BoxGeometry(l + .02, .09, .09), vang, dir * (a + b) / 2 * w, (y0 + y1) / 2, 0, {r: [0, 0, Math.atan2(y1 - y0, w / n) * dir]});
      }
      return e;
    };
    for (const s of[-1, 1]) {
      const q = canhCong(1.35 * 2, 2.95, 0, 1);
      q.scale.x = .82;
      q.position.set(s * 4.45 - 1.1, 0, 0);
      g.add(q);
    }
    cong.push(...[-1, 1].map(s => ({s, e: canhCong(2.28, 3.05, .45, -s)})));
  }

  // nhà bảo vệ, hàng rào, tường tranh
  {
    const g = gs(8.5, 10.6);
    box(g, 4, 3, 3.2, kem, 0, 0, 0);
    hip(g, 4, 3.2, 3.05, 1.35, ngoi, .55);
    win(g, 1.2, 1.2, .9, 1.15, 1.62, '#b7a26a');
    for (let i = 0; i < 7; i++)
      box(g, .04, 1.9, .04, vang, -1.6 + i * .2, .7, 1.66);
  }

  const tranhT = k => M('#fff', {
    map: tx(
      2048, 512,
      (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#3aa5dc');
        g.addColorStop(.6, '#8fd0ea');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#7fc35a';
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= w; x += 32)
          c.lineTo(x, h * .68 + Math.sin(x * .006 + k) * 28);
        c.lineTo(w, h);
        c.fill();
        c.fillStyle = k ? '#8d9196' : '#e2a552';
        c.beginPath();
        c.moveTo(0, h * .95);
        c.bezierCurveTo(w * .3, h * .68, w * .6, h * 1.02, w, h * .76);
        c.lineTo(w, h * .9);
        c.bezierCurveTo(w * .6, h * 1.14, w * .3, h * .84, 0, h);
        c.fill();
        const may = (x, y) => {
          c.fillStyle = '#fff';
          for (const [a, b, r] of[[0, 0, 30], [32, -8, 36], [68, 2, 28]]) {
            c.beginPath();
            c.arc(x + a, y + b, r, 0, 7);
            c.fill();
          }
        },
          cay = (x, y, s) => {
            c.fillStyle = '#7a4a26';
            c.fillRect(x - 8 * s, y - 90 * s, 16 * s, 95 * s);
            c.fillStyle = '#2f8f43';
            for (const [a, b, r] of[[-40, -110, 40], [38, -116, 42], [0, -150, 48]]) {
              c.beginPath();
              c.arc(x + a * s, y + b * s, r * s, 0, 7);
              c.fill();
            }
          },
          be = (x, y, s, a, b) => {
            c.fillStyle = '#2d2320';
            c.beginPath();
            c.arc(x, y - 92 * s, 22 * s, 0, 7);
            c.fill();
            c.fillStyle = '#f3c9a0';
            c.beginPath();
            c.arc(x, y - 86 * s, 18 * s, 0, 7);
            c.fill();
            c.fillStyle = a;
            c.fillRect(x - 17 * s, y - 68 * s, 34 * s, 38 * s);
            c.fillStyle = b;
            c.fillRect(x - 17 * s, y - 32 * s, 13 * s, 30 * s);
            c.fillRect(x + 4 * s, y - 32 * s, 13 * s, 30 * s);
            c.strokeStyle = '#f3c9a0';
            c.lineWidth = 8 * s;
            c.beginPath();
            c.moveTo(x - 17 * s, y - 60 * s);
            c.lineTo(x - 38 * s, y - 38 * s);
            c.moveTo(x + 17 * s, y - 60 * s);
            c.lineTo(x + 38 * s, y - 44 * s);
            c.stroke();
          },
          oto2 = (x, y, s, a) => {
            c.fillStyle = a;
            c.fillRect(x - 55 * s, y - 42 * s, 110 * s, 28 * s);
            c.beginPath();
            c.arc(x, y - 42 * s, 34 * s, Math.PI, 0);
            c.fill();
            c.fillStyle = '#222';
            for (const d of[-32, 32]) {
              c.beginPath();
              c.arc(x + d * s, y - 12 * s, 14 * s, 0, 7);
              c.fill();
            }
          };
        may(260, 90);
        may(980, 70);
        may(1600, 110);
        cay(130, h * .8, 1.1);
        cay(1820, h * .78, 1.35);
        if (k) {
          be(330, h * .84, 1.35, '#d8432f', '#2b4f9a');
          be(480, h * .82, 1.3, '#e66aa0', '#5a3a8a');
          be(760, h * .92, 1.7, '#d9b23a', '#7a5a26');
          oto2(1420, h * .84, 1.4, '#d8342c');
          oto2(1640, h * .88, 1.3, '#f0c230');
          c.fillStyle = '#2a2f36';
          c.fillRect(1090, h * .36, 26, 120);
          c.fillRect(1070, h * .2, 66, 96);
          ['#e23b2e', '#f1c232', '#4caf50'].forEach((q, i) => {
            c.fillStyle = q;
            c.beginPath();
            c.arc(1103, h * .24 + i * 30, 12, 0, 7);
            c.fill();
          });
          c.fillStyle = '#fff';
          for (let i = 0; i < 5; i++)
            c.fillRect(1180 + i * 34, h * .86, 20, 46);
        } else
          for (const [x, a, b] of[
            [420, '#e2574c', '#2f6fb0'], [560, '#f0c230', '#7a3f86'], [900, '#e66aa0', '#2b4f9a'],
            [1060, '#d8432f', '#3a3a3a'], [1300, '#4caf50', '#7a4a26'], [1500, '#3f8fd0', '#a22d2d']
          ])
            be(x, h * .88, 1.45, a, b);
      },
      [1, 1]
    ),
    roughness: .8
  });

  const tw = (a, b, h, m, q = {}) => {
    const du = b[0] - a[0],
      dv = b[1] - a[1],
      L = Math.hypot(du, dv),
      g = gs((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dv, du));
    const e = q.f ? [mat('#8fbcd0'), mat('#8fbcd0'), mat('#8fbcd0'), mat('#8fbcd0'), m, mat('#cfd9d6')] : m;
    add(g, new T.BoxGeometry(L, h + .5, .18), e, 0, (h - .5) / 2, 0);
    if (q.p)
      for (let i = 0; i <= Math.round(L / q.p); i++)
        box(g, .34, h + .2, .34, '#7fa9cf', -L / 2 + i * L / Math.round(L / q.p), 0, 0);
    if (q.r)
      for (let i = 0; i < L / .22; i++)
        box(g, .035, .5, .035, vang, -L / 2 + i * .22, h, 0, {c: false});
    if (q.r)
      box(g, L, .04, .04, vang, 0, h + .4, 0);
    return g;
  };

  {
    const g = tw([-9.4, 9.2], [-6.6, 9.4], .75, '#4fae7c');
    for (let i = 0; i < 14; i++)
      box(g, .04, 1.7, .04, vang, -1.3 + i * .2, .75, 0);
    box(g, 2.8, .05, .05, vang, 0, 2.3, 0);
  }
  tw([-17, 5.4], [-9.4, 9.2], 2.2, tranhT(0), {f: 1, r: 1});
  tw([10.6, 9], [17.2, 5.3], 2.2, tranhT(1), {f: 1, r: 1});
  {
    const c = '#d8d8d0', q = [];
    tw([-54.6, 9.6], [-17, 5.4], 2, c, {p: 3.7, r: 1});
    tw([17.2, 5.3], [52.7, 5.1], 2, '#d9d6ca', {p: 3.6});
    tw([52.7, 5.1], [52.5, 100], 2, '#dcdcd6', {p: 6});
    tw([52.5, 100], [-10.8, 98.7], 2, c, {p: 6});
    tw([-10.8, 98.7], [-54.6, 9.6], 2, '#c9d2c6', {p: 6});
  }

  // nhà để xe sát tường
  {
    const g = gs(29.5, 9);
    box(g, 25, 3.1, .16, '#e4dfcf', 0, 0, 2.6);
    for (let i = 0; i < 8; i++)
      for (const z of[-2.2])
        box(g, .12, 2.7, .12, '#9aa0a3', -12.2 + i * 3.5, 0, z);
    add(g, new T.BoxGeometry(25.6, .1, 6), roofM('red', 24, 6), 0, 3.15, .1, {r: [-.09, 0, 0]});
    g.updateMatrixWorld(true);
    for (let i = 0; i < 9; i++)
      if (i != 4) {
        const w = TR.worldToLocal(g.localToWorld(new T.Vector3(-10.5 + i * 2.4, .03, 0)));
        canh.sc = TR;
        moto(w, GA0 + Math.PI / 2 + rr(-.1, .1), ['#a22d2d', '#2b3f66', '#333a40', '#d9dcde', '#7a2430'][i % 5]);
      }
  }

  // nhà học hai tầng chữ L
  const MC = ['#e8772e', '#7ac943', '#3f8fd0', '#f0c230', '#d85a9a'];
  const lanh = '#7ecb3c';

  const hoc = (u, v, ry, w, d, xs) => {
    const g = gs(u, v, ry), F = 3.75, h = 2 * F;
    box(g, w, .45, d + 1, '#b9aa90', 0, 0, .5);
    for (let i = 0; i < 2; i++) {
      const y = .45 + i * F;
      box(g, w, F, d - 2.4, wall(i ? '#f0d98c' : '#efe0b0'), 0, y, -1.2);
      box(g, w, .3, d, '#efe9da', 0, y + F - .3, 0);
      const n = Math.round(w / 3.9);
      for (let k = 0; k <= n; k++) {
        const x = -w / 2 + .2 + k * (w - .4) / n;
        if (xs && x > xs[0] && x < xs[1])
          continue;
        box(g, .38, F - .3, .38, MC[k % 3], x, y, d / 2 - .2);
      }
      for (let k = 0; k < n; k++) {
        const x = -w / 2 + (k + .5) * w / n;
        box(g, 1.15, 2.35, .1, '#5e86b5', x - .9, y, d / 2 - 2.36);
        win(g, 1.5, 1.35, x + .75, y + .95, d / 2 - 2.36, '#e9e3d2');
        win(g, 1.5, 1.35, x, y + 1, -d / 2 - .01, '#e9e3d2');
      }
      if (i) {
        for (let k = 0; k < w / .62; k++) {
          const x = -w / 2 + .35 + k * .62;
          if (xs && x > xs[0] && x < xs[1])
            continue;
          box(g, .5, .8, .07, MC[k % 5], x, y + .05, d / 2 - .12, {c: false});
        }
        box(g, w, .1, .16, '#f3efe4', 0, y + .92, d / 2 - .12);
      }
    }
    box(g, w + 1.2, .42, d + 1.5, lanh, 0, h + .42, 0);
    return g;
  };

  {
    const g = hoc(9, 52.5, 0, 64, 13, [-13.8, -4.2]);
    hip(g, 64, 13, 8.35, 2.7, tonD, .85);
    const e = hoc(34.6, 34.5, -Math.PI / 2, 23, 13);
    const r = new T.Group();
    e.add(r);
    r.position.x = -0;
    hip(r, 30, 12.8, 8.35, 2.68, tonD, .8);
    r.position.x = -3.4;
  }

  {
    const g = gs(.2, 41.8);
    // sảnh
    box(g, 9.6, .45, 9.4, '#b9aa90', 0, 0, -.2);
    for (let i = 0; i < 3; i++)
      box(g, 9.8, .15, .4, '#c6b89e', 0, .3 - i * .15, 4.7 + i * .38);
    for (const x of[-4.2, -2.5, 2.5, 4.2])
      box(g, .55, 7.4, .55, Math.abs(x) > 3 ? '#7ac943' : '#f0a23a', x, .45, 3.9), box(g, .6, 1.2, .6, '#e8772e', x, .45, 3.9);
    for (const s of[-1, 1])
      for (let i = 0; i < 6; i++)
        box(g, .06, 5.8, .06, ['#3f8fd0', '#e9e4d6'][i % 2], s * (2.85 + i * .2), 1.2, 3.95);
    box(g, 9.4, .35, 8.6, '#efe9da', 0, 3.85, 0);
    box(g, 5, .95, .08, '#8d6fae', 0, 4.2, 4.1);
    for (let i = 0; i < 9; i++)
      box(g, .06, .95, .12, '#5b4a7a', -2.2 + i * .55, 4.2, 4.1);
    box(g, 10.4, .5, 9, lanh, 0, 7.7, 0);
    const s = new T.Shape([[-5, 0], [5, 0], [0, 2.1]].map(p => new T.Vector2(...p)));
    add(g, new T.ExtrudeGeometry(s, {depth: .4, bevelEnabled: false}), '#e2a63a', 0, 8.2, 4);
    const s2 = new T.Shape([[-3.9, .18], [3.9, .18], [0, 1.8]].map(p => new T.Vector2(...p)));
    add(g, new T.ShapeGeometry(s2), '#e9d36a', 0, 8.2, 4.42);
    for (let i = 1; i < 8; i++) {
      const a = i * Math.PI / 8;
      add(g, new T.BoxGeometry(1.5, .09, .03), '#4f9fd6', Math.cos(a) * 1.05, 8.42 + Math.sin(a) * .62, 4.45, {r: [0, 0, a * .82 + .28]});
    }
    add(g, new T.CircleGeometry(.55, 20, 0, Math.PI), '#4f9fd6', 0, 8.4, 4.47);
    for (const q of[-1, 1]) {
      const l = Math.hypot(5.4, 2.2);
      add(g, new T.BoxGeometry(l, .14, 9.6), tonD, q * 2.65, 9.3, -.3, {r: [0, 0, -q * .39]});
    }
    box(g, 4.4, 2.7, .1, '#6b4a33', 0, .45, -3.7);
    for (let i = 0; i < 4; i++)
      box(g, .9, 2.3, .05, glass, -1.6 + i * 1.07, .55, -3.63);
  }

  // nhà bếp phía sau, nhà nhỏ đông
  {
    const g = gs(-4.1, 80.5, -Math.PI / 2);
    box(g, 16, 3.4, 8, wall('#e6dfca'), 0, 0, 0);
    gable(g, 16, 8, 3.4, 1.8, 'red', 0, 0, .5, '#e6dfca');
    for (let i = 0; i < 4; i++)
      win(g, 1.4, 1.2, -6 + i * 4, 1.1, 4.02);
    const e = gs(47, 27.5);
    box(e, 6.5, 3, 7.5, wall('#e2dcc8'), 0, 0, 0);
    add(e, new T.BoxGeometry(7.1, .1, 8.2), roofM('red', 8, 8), 0, 3.15, 0, {r: [0, 0, .07]});
  }

  // sân: cột cờ, bồn cây, chậu, thùng rác xanh
  {
    const g = gs(13, 33);
    box(g, 2.6, .35, 2.6, '#c9beaa', 0, 0, 0);
    box(g, 1.8, .3, 1.8, '#d8cfbd', 0, .35, 0);
    cyl(g, .07, 9.5, '#d9dcde', 0, .6, 0, {r1: .045});
    const f = new T.PlaneGeometry(2.1, 1.4, 10, 2), p = f.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, Math.sin(p.getX(i) * 4) * .12);
    add(g, f, M('#fff', {side: T.DoubleSide, map: flagT}), 1.12, 9.1, 0);
  }

  const bon = (u, v, w, d) => {
    const g = gs(u, v);
    for (const z of[-d / 2, d / 2])
      box(g, w, .35, .18, '#e08a5a', 0, 0, z);
    for (const x of[-w / 2, w / 2])
      box(g, .18, .35, d, '#e08a5a', x, 0, 0);
    box(g, w - .2, .22, d - .2, '#6a5238', 0, 0, 0);
  };
  bon(-16, 33, 9, 6);
  bon(-16, 24.5, 9, 6);
  bon(14, 41.5, 12, 4);
  bon(20, 14.5, 6, 1.6);
  bon(28, 14.5, 5, 1.6);
  for (let i = 0; i < 12; i++) {
    const g = gs(-20.5 + (i < 6 ? i * 2.4 : 0) + (i >= 6 ? 24.4 + (i - 6) * 2.6 : 0), i < 6 ? 18.6 : 12.9);
    cyl(g, .26, .5, ['#c26a3a', '#8a8d8f'][i % 2], 0, 0, 0, {r1: .36});
  }
  for (const [u, v] of[[5.4, 13], [-7, 14], [24, 20]])
    cyl(gs(u, v), .32, 1, '#2f7fc4', 0, 0, 0, {r1: .36});
  // khu vui chơi
  const VC2 = gs(-38, 24, .25);

  {
    const g = VC2;
    mang([[-45, 18], [-31, 16], [-29, 30], [-44, 32]], M('#3f7fc4', {roughness: .7}), .05);
    const b = (w, h, d, c, x, y, z, o) => box(g, w, h, d, c, x, y, z, o);
    // cầu trượt liên hoàn
    for (const x of[-1, 1])
      for (const z of[-1, 1])
        cyl(g, .07, 3, '#f0c230', x, 0, z);
    b(2.2, .12, 2.2, '#d8432f', 0, 1.5, 0);
    for (const s of[-1, 1])
      b(.06, .75, 2.1, s > 0 ? '#3f8fd0' : '#7ac943', s * 1.05, 1.62, 0);
    add(g, new T.ConeGeometry(1.75, 1.1, 4), '#d8432f', 0, 3.55, 0, {r: [0, Math.PI / 4, 0]});
    add(g, new T.BoxGeometry(.75, .08, 3.3), '#f0c230', 0, .86, 2.5, {r: [.48, 0, 0]});
    for (const s of[-.4, .4])
      add(g, new T.BoxGeometry(.06, .3, 3.3), '#e8772e', s, 1, 2.5, {r: [.48, 0, 0]});
    for (let i = 0; i < 5; i++)
      b(.8, .07, .25, '#3f8fd0', 0, .28 + i * .29, -2.1 + i * .23);
    // xích đu
    {
      const e = new T.Group();
      e.position.set(7, 0, 1);
      g.add(e);
      for (const x of[-2.2, 2.2])
        for (const s of[-1, 1])
          add(e, new T.CylinderGeometry(.05, .05, 2.8, 8), '#7ac943', x, 1.3, s * .6, {r: [s * -.44, 0, 0]});
      add(e, new T.CylinderGeometry(.05, .05, 4.6, 8), '#d8432f', 0, 2.55, 0, {r: [0, 0, Math.PI / 2]});
      for (const x of[-1.1, 1.1]) {
        for (const s of[-.25, .25])
          box(e, .02, 1.9, .02, '#555', x + s, .6, 0);
        box(e, .6, .06, .3, '#f0c230', x, .55, 0);
      }
    }
    {
      const e = new T.Group();
      e.position.set(-6, 0, 5);
      g.add(e);
      box(e, .3, .5, .3, '#3f8fd0', 0, 0, 0);
      add(e, new T.BoxGeometry(3.2, .09, .32), '#e8772e', 0, .6, 0, {r: [0, 0, .16]});
    }
    {
      const e = new T.Group();
      e.position.set(5, 0, 9);
      g.add(e);
      cyl(e, 1.25, .12, '#d85a9a', 0, .35, 0, {n: 20});
      cyl(e, .08, .9, '#777', 0, 0, 0);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257;
        box(e, .3, .4, .3, MC[i], Math.cos(a) * .85, .45, Math.sin(a) * .85);
      }
    }
    for (let i = 0; i < 7; i++)
      add(g, new T.TorusGeometry(.32, .12, 8, 16), MC[i % 5], -8 + i * .9, .32, 10, {r: [0, Math.PI / 2, 0]});
  }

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
    const m = TR.children.length;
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
