// Trường mầm non: nhà bảo vệ, hàng rào, tường tranh, nhà để xe
import * as T from 'three';

export function tuongRao(canh, {gs, kem, ngoi, vang, TR}) {
  const {box, hip, win, M, tx, mat, add, roofM, moto, GA0, rr} = canh;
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
    const c = '#d8d8d0';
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
}
