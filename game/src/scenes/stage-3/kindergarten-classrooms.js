// Trường mầm non: nhà học hai tầng, nhà bếp
import * as T from 'three';

export function nhaHoc(canh, {gs, tonD}) {
  const {box, wall, win, hip, add, glass, gable, roofM} = canh;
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
  return {MC};
}
