// Trường mầm non: cổng
import * as T from 'three';

export function congTruong(canh, {gs, hong, kem, doT, SG, ngoi, vang}) {
  const {M, tx, box, add, hip} = canh;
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
      add(g, new T.ExtrudeGeometry(s, {depth: .6, bevelEnabled: false}), '#efe8d6', 0, 0, -.3);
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
    add(g, new T.CylinderGeometry(.42, .42, .06, 8), '#c98e2e', -p0 - .0, 2.05, .6, {r: [Math.PI / 2, 0, 0]});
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
  return {cong, GV0};
}
