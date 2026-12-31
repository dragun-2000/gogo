// Xe tải, xe khách, xe cứu thương. Mọi hàm dựng vào nhóm g: gốc ở mặt đất giữa xe, đầu xe hướng +z.
import * as T from 'three';

export function vehicles({M, DP, add, box, cyl}) {
  const black = '#1d2022', chrome = '#c9cccd', glassM = M('#17212a', {side: T.DoubleSide, roughness: .08, metalness: .25, envMapIntensity: 1.5}), rubber = M('#1b1c1e', {roughness: .9});
  const paint = c => M(c, {roughness: .3, metalness: .12, envMapIntensity: 1.1});
  // khối thân: đường viền nhìn ngang [z, cao], rộng w, mép vát
  const body = (g, outline, w, m, bevel = .07) => {
    const e = new T.ExtrudeGeometry(new T.Shape(outline.map(p => new T.Vector2(...p))), {depth: w - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2});
    e.translate(0, 0, bevel - w / 2);
    e.rotateY(-Math.PI / 2);
    return add(g, e, m);
  };
  const pane = (g, outline, x, m) => { // kính hông, hai bên
    for (const s of [-1, 1]) {
      const e = new T.ShapeGeometry(new T.Shape(outline.map(p => new T.Vector2(...p))));
      e.rotateY(-Math.PI / 2);
      add(g, e, m, s * x, 0, 0, {c: false});
    }
  };
  const wheel = (g, x, z, r = .5, w = .3) => {
    const s = Math.sign(x);
    add(g, new T.CylinderGeometry(r, r, w, 22), rubber, x, r, z, {r: [0, 0, Math.PI / 2]});
    add(g, new T.CylinderGeometry(r * .58, r * .5, w + .03, 16), '#a9adaf', x, r, z, {r: [0, 0, Math.PI / 2]});
    add(g, new T.CylinderGeometry(r * .2, r * .2, w + .1, 8), '#6d7174', x + s * .02, r, z, {r: [0, 0, Math.PI / 2]});
    for (let i = 0; i < 6; i++) box(g, .03, .07, .07, '#55595c', x + s * (w / 2 + .02), r - .035 + Math.sin(i * 1.047) * r * .38, z + Math.cos(i * 1.047) * r * .38, {c: false});
  };
  const mirror = (g, x, y, z) => {
    box(g, .26, .03, .03, black, x - Math.sign(x) * .1, y + .3, z);
    box(g, .07, .42, .2, black, x, y, z);
  };
  const lights = (g, w, y, z) => {
    for (const s of [-1, 1]) {
      box(g, .42, .24, .06, '#f3f1e4', s * (w / 2 - .34), y, z);
      box(g, .12, .24, .06, '#e08a2a', s * (w / 2 - .08), y, z - .01);
    }
  };

  const truck = (g, c, bed = '#7a5a3c', tarp) => {
    const p = paint(c);
    body(g, [[1.98, .72], [2.22, .72], [2.34, 1.05], [2.62, 1.2], [2.98, 1.2], [3.26, 1.05], [3.38, .72], [3.72, .72], [3.8, 1.2], [3.72, 1.95], [3.36, 3.02], [3.2, 3.12], [2.05, 3.12], [1.98, 3.02]], 2.34, p);
    add(g, new T.BoxGeometry(2.02, 1.06, .04), glassM, 0, 2.46, 3.63, {r: [-.32, 0, 0]});
    pane(g, [[2.5, 1.95], [3.6, 1.95], [3.3, 2.82], [2.5, 2.82]], 1.176, glassM);
    for (const s of [-1, 1]) {
      box(g, .012, 1.75, .02, black, s * 1.178, 1.2, 2.44, {c: false});
      box(g, .03, .05, .18, black, s * 1.18, 1.72, 2.62, {c: false});
      mirror(g, s * 1.42, 2.05, 3.62);
      box(g, .3, .06, .4, black, s * 1.05, .5, 2.1); // bậc lên xe
      add(g, new T.BoxGeometry(.03, .5, .02), black, s * .4, 2.25, 3.72, {r: [-.32, 0, s * .9], c: false});
    }
    box(g, 2.1, .06, .34, black, 0, 3.0, 3.52); // tấm che nắng
    box(g, 1.5, .34, .05, black, 0, 1.38, 3.86);
    for (let i = 0; i < 3; i++) box(g, 1.42, .03, .03, chrome, 0, 1.44 + i * .1, 3.89, {c: false});
    lights(g, 2.3, 1.05, 3.88);
    box(g, 2.4, .32, .2, '#3a3e41', 0, .62, 3.86);
    box(g, .5, .13, .02, '#f2f2ee', 0, .72, 3.97, {c: false});
    for (const s of [-1, 1]) box(g, .12, .24, 8, black, s * .42, .74, -.2);
    cyl(g, .28, .9, '#8f9598', -.98, .72, .9, {r: [Math.PI / 2, 0, 0], n: 14}).rotation.x = Math.PI / 2; // bình dầu
    box(g, .4, .4, .7, '#33383b', .95, .55, .9);
    box(g, 2.4, .14, 5.8, bed, 0, 1.1, -1.3);
    for (const z of [2.8, -2.2, -3.4]) for (const s of [-1, 1]) wheel(g, s * 1.02, z);
    for (const s of [-1, 1]) {
      box(g, .5, .5, .04, black, s * .95, .4, -4.02);
      box(g, .34, .14, .05, '#b3231c', s * .9, .98, -4.22);
    }
    if (tarp) {
      const n = 14, V = []; // bạt phủ khum, có nếp
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; V.push([Math.cos(a) * 1.22, 1.35 + Math.sin(a) ** .6 * 1.55]); }
      const e = new T.ExtrudeGeometry(new T.Shape([[1.22, 1.24], ...V, [-1.22, 1.24]].map(q => new T.Vector2(...q))), {depth: 5.7, steps: 12, bevelEnabled: false}), q = e.attributes.position;
      for (let i = 0; i < q.count; i++) if (q.getY(i) > 1.4) q.setY(i, q.getY(i) - .07 * Math.abs(Math.sin(q.getZ(i) * 3.3)));
      e.computeVertexNormals();
      add(g, e, M(tarp, {roughness: .85, side: T.DoubleSide}), 0, 0, -4.15);
      return g;
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) box(g, .05, i ? .07 : .34, 5.8, bed, s * 1.17, 1.24 + (i ? .2 : 0) + i * .3, -1.3);
      for (let i = 0; i < 8; i++) box(g, .07, 2, .07, '#5d4630', s * 1.17, 1.2, -4.15 + i * .815);
      for (let i = 0; i < 6; i++) box(g, 2.35, i ? .07 : .34, .05, bed, 0, 1.24 + (i ? .2 : 0) + i * .3, s < 0 ? -4.17 : 1.57);
    }
    // gỗ keo bóc vỏ xếp trên thùng, thứ hàng xe tải ở đây hay chở
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 8 - (r % 2); i++) {
        const k = Math.abs(Math.sin(i * 7.3 + r * 3.1));
        add(g, new T.CylinderGeometry(.12, .13, 5.1 + k * .4, 8), ['#c99a66', '#b98a58', '#d8ae7a'][(i + r) % 3], -1 + (i + (r % 2) * .5) * .285, 1.38 + r * .24, -1.3 + (k - .5) * .3, {r: [Math.PI / 2, 0, 0]});
      }
    return g;
  };

  const coach = (g, c, stripe) => {
    const p = paint(c), L = 4.8;
    body(g, [[-L, .62], [-3.62, .62], [-3.5, .95], [-3.2, 1.1], [-2.8, 1.1], [-2.5, .95], [-2.38, .62], [2.38, .62], [2.5, .95], [2.8, 1.1], [3.2, 1.1], [3.5, .95], [3.62, .62], [L - .08, .62], [L, 1.2], [L - .08, 2.1], [L - .42, 3.18], [L - .7, 3.34], [-L + .3, 3.34], [-L, 3.1]], 2.48, p, .09);
    add(g, new T.BoxGeometry(2.2, 1.5, .04), glassM, 0, 2.34, L - .12, {r: [-.27, 0, 0]});
    for (let i = 0; i < 6; i++) pane(g, [[-4.55 + i * 1.42, 1.85], [-3.2 + i * 1.42, 1.85], [-3.2 + i * 1.42, 2.88], [-4.55 + i * 1.42, 2.88]], 1.247, glassM);
    for (const s of [-1, 1]) {
      box(g, .02, .24, 9.2, stripe, s * 1.245, 1.32, 0, {c: false});
      box(g, .02, .07, 9.2, stripe, s * 1.245, 1.64, 0, {c: false});
      for (let i = 0; i < 6; i++) box(g, .012, .5, 1.2, '#d6cbb0', s * 1.24, 2.3, -3.9 + i * 1.42, {c: false}); // rèm
      for (let i = 0; i < 3; i++) box(g, .015, .62, .015, '#7d8184', s * 1.248, .68, -1.7 + i * 1.5, {c: false}); // khoang hành lý
      for (const z of [-3, 3]) wheel(g, s * 1.08, z, .5, .3);
      mirror(g, s * 1.5, 2.3, L - .1);
      box(g, .3, .3, .05, '#b3231c', s * .95, 1, -L - .06);
    }
    box(g, .02, 2.05, .95, '#26313a', 1.252, .74, 4.02, {c: false}); // cửa lên xuống
    lights(g, 2.4, .86, L + .05);
    box(g, 2.5, .28, .16, '#3a3e41', 0, .5, L);
    box(g, 1.7, .2, .03, '#e8b13a', 0, 3.02, L - .4, {r: [-.27, 0, 0], c: false});
    box(g, 1.5, .22, 2.2, '#dfe2e0', 0, 3.38, -1);
    box(g, .5, .13, .02, '#f2f2ee', 0, .58, L + .09, {c: false});
    return g;
  };

  const ambulance = g => {
    const p = paint('#f4f5f3');
    body(g, [[-2.6, .42], [-1.98, .42], [-1.86, .74], [-1.6, .84], [-1.3, .84], [-1.04, .74], [-.92, .42], [1.02, .42], [1.14, .74], [1.4, .84], [1.7, .84], [1.96, .74], [2.08, .42], [2.5, .42], [2.56, .95], [1.95, 1.24], [1.3, 2.05], [1.1, 2.18], [-2.45, 2.2], [-2.6, 2.05]], 1.86, p);
    add(g, new T.BoxGeometry(1.6, .98, .03), glassM, 0, 1.68, 1.74, {r: [-.67, 0, 0]});
    pane(g, [[.45, 1.26], [1.76, 1.26], [1.2, 1.92], [.45, 1.92]], .936, glassM);
    pane(g, [[-2.4, 1.36], [-.75, 1.36], [-.75, 1.9], [-2.4, 1.9]], .936, M('#c9d8df', {side: T.DoubleSide, roughness: .3}));
    for (const s of [-1, 1]) {
      box(g, .015, .16, 5, '#c8232c', s * .937, 1, -.04, {c: false});
      for (const [w, h] of [[.5, .16], [.16, .5]]) box(g, .018, h, w, '#c8232c', s * .945, 1.62 - h / 2, -1.55, {c: false});
      for (const z of [-1.45, 1.55]) wheel(g, s * .82, z, .34, .22);
      box(g, .34, .16, .06, '#f3f1e4', s * .66, .84, 2.56);
      mirror(g, s * 1.08, 1.1, 1.5);
    }
    box(g, 1.2, .14, .26, '#2f5fd0', 0, 2.24, .7);
    box(g, .3, .15, .27, '#c8232c', 0, 2.24, .7);
    box(g, 1.8, .2, .12, '#3a3e41', 0, .42, 2.52);
    return g;
  };
  return {truck, coach, ambulance};
}
