// Trang trí quanh Thác Mây: cổng tre, đèn lồng, hoa dọc lối, bè tre, giàn cồng chiêng, cây còn, khung dệt.
// Phần này do game thiết kế thêm cho đẹp và để kể chuyện văn hóa Mường, không phải chép từ ảnh thật.
import * as T from 'three';
import {trongHoa} from '../common/flowers.js';

export function trangTriThac(canh) {
  const {Q, LC, W3, zp, grp, dirY, box, cyl, add, sign, thanh, tranh, tre, M, lay, sdt, wd, ptS, DI, cau, flat, scene, flag, palm} = canh;
  const G = canh.sc = new T.Group(), {khom, bong, r} = trongHoa(canh);
  const DEM = '#5a4028', VANG = '#e9c24a', DONG = M('#b98a3a', {metalness: .75, roughness: .34}), sang = M('#ffd79a', {emissive: '#ff9a3c', emissiveIntensity: 1.1, roughness: .9});

  const denLong = (p, x, y, z, k = 1) => { // đèn đan tre: thân bầu, vành trên dưới, tua đỏ
    const e = add(p, new T.SphereGeometry(.2 * k, 12, 8), sang, x, y, z);
    e.scale.y = 1.25;
    for (let i = 0; i < 6; i++) {
      const t = add(p, new T.TorusGeometry(.207 * k, .012 * k, 4, 18), '#8a5a2a', x, y, z, {r: [0, i * Math.PI / 6, 0], c: false});
      t.scale.y = 1.25;
    }
    for (const s of [-1, 1])
      cyl(p, .09 * k, .04 * k, DEM, x, y + s * .25 * k - .02, z, {n: 10});
    cyl(p, .02 * k, .24 * k, '#c3262c', x, y - .5 * k, z, {n: 6});
  };

  { // cổng tre lợp tranh ở đầu lối đi bộ
    const g = grp(Q(-18.3, -69.8), dirY(-.34, -.94)), W = 5.4;
    for (const s of [-1, 1]) {
      for (const [a, b] of [[0, 0], [.34, .1], [.12, .36]])
        cyl(g, .11, 4.3, tre, s * (W / 2 + a), -.4, b, {n: 10});
      for (const y of [.7, 1.9, 3])
        add(g, new T.TorusGeometry(.3, .035, 6, 14), DEM, s * (W / 2 + .15), y, .14, {r: [Math.PI / 2, 0, 0]});
      denLong(g, s * (W / 2 - .7), 2.85, .1, 1.35);
      khom(g, s * (W / 2 + .5), -.05, .7, .75, '#e2324a', 1.2);
      khom(g, s * (W / 2 + 1.4), -.05, .4, .6, '#f4c430', 1.2);
    }
    for (const y of [3.35, 4.05])
      thanh(g, [-W / 2 - .9, y, .1], [W / 2 + .9, y, .1], .09, tre);
    for (let i = 0; i < 12; i++)
      thanh(g, [-W / 2 + .3 + i * (W - .6) / 11, 3.35, .1], [-W / 2 + .3 + i * (W - .6) / 11, 4.05, .1], .03, DEM);
    for (const s of [-1, 1])
      add(g, new T.BoxGeometry(W + 2.8, .2, 1.5), tranh, 0, 4.62, .1 + s * .55, {r: [s * .72, 0, 0]});
    sign(g, 4.3, .8, '#5b3a20', [['THÁC MÂY', .5, .42, .56, '#ffe9b0'], ['XÃ THẠCH QUẢNG', .5, .83, .2, '#ffe9b0']], 0, 3.3, .24, {px: 1024});
  }

  // cọc đèn và bụi hoa hai bên lối đi
  const kc = (X, Y) => {
    const q = sdt(X, Y, 30);
    return q && Math.abs(q[1]) < wd(q[0]) + 1.1 || cau(LC[0] + X, LC[1] + Y) > 0;
  };
  const MAU = ['#e2324a', '#f4c430', '#f08a24', '#d957a0', '#f3eef6', '#8f5bc4'];
  let tich = 0;
  DI.forEach((p, i) => {
    if (!i || i > DI.length - 2) return;
    const a = DI[i - 1], l = Math.hypot(p[0] - a[0], p[1] - a[1]), nx = (p[1] - a[1]) / l, ny = -(p[0] - a[0]) / l;
    const b1 = tich / 9 | 0, k1 = tich / 1.7 | 0;
    tich += l;
    if (p[1] > -54 && p[1] < -33) return; // qua sân bê tông thì thôi
    if ((tich / 9 | 0) != b1) {
      const s = b1 % 2 ? 1 : -1, X = p[0] + nx * s * 2, Y = p[1] + ny * s * 2;
      if (!kc(X, Y)) {
        const g = grp(Q(X, Y), Math.atan2(ny * s, nx * s) + Math.PI);
        cyl(g, .05, 2.7, tre, 0, -.2, 0, {n: 8});
        thanh(g, [0, 2.35, 0], [.62, 2.55, 0], .03, tre);
        denLong(g, .58, 2.12, 0);
      }
    }
    if ((tich / 1.7 | 0) != k1)
      for (const s of [-1, 1]) {
        const e = 2.05 + r(0, .9), X = p[0] + nx * s * e, Y = p[1] + ny * s * e;
        if (!kc(X, Y))
          khom(grp(Q(X, Y, -.05), 0), 0, 0, 0, r(.3, .5), MAU[r(0, 5.99) | 0]);
      }
  });
  // hoa mọc ven bờ thác, thưa dần lên cao
  for (let d = -4; d < 62; d += 2.6)
    for (const s of [-1, 1]) {
      const e = ptS(d), t = s * (wd(d) + r(1.2, 2.4)), X = e.x + e.nx * t, Y = e.y + e.ny * t;
      if (r() < .72 && !kc(X, Y) && Math.min(...DI.map(p => Math.hypot(p[0] - X, p[1] - Y))) > 2 && !(X > 7 && X < 18 && Y > -4 && Y < 13))
        khom(grp(Q(X, Y, .1), 0), 0, 0, 0, r(.38, .62), MAU[r(0, 5.99) | 0], .9);
    }

  { // tảng đá khắc tên thác bên lối vào
    const g = grp(Q(-12.4, -21.4), dirY(.45, -.89)), h = new T.IcosahedronGeometry(1, 4), p = h.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .07 * Math.sin(x * 5 + y * 3) + .05 * Math.sin(y * 7 - z * 4);
      p.setXYZ(i, x * 1.75 * k, y * 1.15 * k, Math.min(z * .8 * k, .42));
    }
    h.computeVertexNormals();
    add(g, h, '#9c8a66', 0, .8, 0);
    add(g, new T.PlaneGeometry(2.4, .95), M('#fff', {alphaTest: .4, roughness: .6, map: canh.tx(1024, 400, (c, w, H) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 230px Georgia,"Times New Roman",serif';
      c.lineWidth = 16;
      c.strokeStyle = '#5d1a14';
      c.strokeText('Thác Mây', w / 2, H / 2);
      c.fillStyle = '#c8322a';
      c.fillText('Thác Mây', w / 2, H / 2);
    })}), 0, .98, .47, {c: false});
    for (const [x, z, c] of [[-1.8, .5, 0], [-1.1, .85, 1], [1.2, .85, 3], [1.9, .45, 4], [0, 1, 2]])
      khom(g, x, -.05, z, .42, MAU[c], 1.2);
  }

  { // bè tre trên hồ dưới cầu
    for (const [X, Y, a] of [[4.6, -11.6, .5], [2.6, -13.4, 1.1]]) {
      const g = grp(W3(LC[0] + X, LC[1] + Y, zp(-12, 0) + .13), a);
      for (let i = 0; i < 9; i++)
        thanh(g, [(i - 4) * .15, 0, -2 + Math.abs(i - 4) * .08], [(i - 4) * .15, 0, 2 - Math.abs(i - 4) * .05], .07, ['#b88748', '#a77a45', '#c79a5c'][i % 3]);
      for (const z of [-1.5, 0, 1.5])
        thanh(g, [-.7, .08, z], [.7, .08, z], .035, DEM);
      box(g, .5, .28, .36, '#8a5a34', 0, .1, -.8);
    }
  }

  { // sân văn hóa: giàn cồng chiêng, cây còn, khung dệt
    const g = grp(Q(-3.9, -45.4), dirY(-.95, .3));
    for (const s of [-1, 1]) {
      cyl(g, .09, 2.5, DEM, s * 2.7, -.1, 0, {n: 8});
      for (const z of [-.5, .5])
        thanh(g, [s * 2.7, .75, 0], [s * 2.7, 0, z], .05, DEM);
      box(g, .5, .14, .2, VANG, s * 2.7, 2.38, 0);
    }
    thanh(g, [-3.1, 2.3, 0], [3.1, 2.3, 0], .08, DEM);
    for (const [x, R] of [[-2.05, .22], [-1.42, .27], [-.68, .33], [.22, .4], [1.4, .52]]) {
      const y = 2.05 - R - .15;
      add(g, new T.CylinderGeometry(R, R * .93, .1, 28), DONG, x, y, 0, {r: [Math.PI / 2, 0, 0]});
      add(g, new T.SphereGeometry(R * .28, 14, 8, 0, 6.29, 0, Math.PI / 2), DONG, x, y, .04, {r: [Math.PI / 2, 0, 0]});
      for (const e of [-1, 1])
        thanh(g, [x + e * R * .5, y + R * .85, 0], [x + e * R * .3, 2.3, 0], .012, '#c3262c');
    }
    // cây còn: thân tre cao, vòng tròn dán giấy đỏ vàng, dải lụa
    const c = grp(Q(-12.6, -41.6), dirY(.2, -1));
    cyl(c, .085, 7.4, tre, 0, -.1, 0, {n: 10, r1: .05});
    cyl(c, .8, .3, '#a39a86', 0, -.12, 0, {n: 18});
    add(c, new T.TorusGeometry(.42, .035, 8, 32), '#c3262c', 0, 7.2, 0);
    add(c, new T.RingGeometry(.17, .41, 32), M('#f3d25a', {side: T.DoubleSide}), 0, 7.2, 0);
    [['#c3262c', .5], ['#2f8f5a', -.4], ['#2f6fc4', 0]].forEach(([m, x], i) =>
      add(c, new T.PlaneGeometry(.12, 1.7, 1, 6), M(m, {side: T.DoubleSide}), x * .8, 6, .06, {r: [.08, 0, x * .3 + i * .02]}));
    // khung dệt thổ cẩm dưới mái nhà sàn, tấm vải đang dệt dở
    const k = grp(Q(-13.4, -36.6), dirY(.42, -.9));
    for (const x of [-.7, .7])
      for (const z of [-.9, .9])
        box(k, .09, z < 0 ? 1.8 : 1.1, .09, '#6d4a2e', x, 0, z);
    for (const [y, z] of [[1.7, -.9], [1, .9], [.45, -.9], [.45, .9]])
      box(k, 1.5, .08, .09, '#6d4a2e', 0, y, z);
    for (const x of [-.7, .7])
      box(k, .08, .08, 1.8, '#6d4a2e', x, .9, 0);
    const vai = M('#fff', {side: T.DoubleSide, map: canh.tx(256, 512, (q, w, h) => {
      q.fillStyle = '#1c1c28';
      q.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) {
        q.fillStyle = ['#b8242b', '#d9a13a', '#2f7a56', '#e8e0d0'][y / 64 % 4];
        q.fillRect(0, y, w, 6);
        q.fillRect(0, y + 46, w, 3);
        for (let x = 0; x < w; x += 32) {
          q.beginPath();
          q.moveTo(x + 16, y + 10);
          q.lineTo(x + 28, y + 26);
          q.lineTo(x + 16, y + 42);
          q.lineTo(x + 4, y + 26);
          q.fill();
        }
      }
    })});
    add(k, new T.PlaneGeometry(1.05, 1.5), vai, 0, 1.03, .1, {r: [-Math.PI / 2, 0, 0]});
    // vải phơi trên sào
    const s = grp(Q(-16.2, -38.6), dirY(.3, -.95));
    for (const x of [-1.9, 1.9])
      cyl(s, .05, 2.2, tre, x, -.1, 0, {n: 8});
    thanh(s, [-2.1, 2.05, 0], [2.1, 2.05, 0], .04, tre);
    for (const x of [-1.2, 0, 1.2])
      add(s, new T.PlaneGeometry(.9, 1.6), vai, x, 1.25, .05);
  }
  for (const [X, Y] of [[-21.4, -73], [-14.6, -66.8], [-17.6, -47], [-15, -33.4]])
    palm(Q(X, Y, -.1), 2.8, 9, 2);
  flat(G, scene);
}
