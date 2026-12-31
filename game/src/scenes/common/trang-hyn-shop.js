// Tiệm nail Trang Hyn ở đầu ngõ vào nhà thờ, ngã ba trường Tiểu học.
// Vị trí: người dùng khoanh trên ảnh vệ tinh. Tường trắng, cửa cuốn kem, mái hiên viền sọc, bồn cây, thềm gạch đỏ, đèn lồng, cổng xanh: ảnh đường phố 7/2024.
// Ảnh đó chụp lúc đóng cửa và chưa thấy biển: biển hiệu, đồ nghề bên trong là phần thêm vào.
import * as T from 'three';

export const TRANG_HYN = {x: -268.4, y: 336.3, fx: .37, fy: -.93, w: 8.6, d: 5.6}; // toạ độ cảnh 3

export function tiemTrangHyn(canh, {dat, chiem, longDen, cay}) {
  const {M, DP, tx, box, cyl, add, wall, sign, roofM, inn, chau, moto, flag, W3, gy} = canh;
  const {x, y, fx, fy, w, d} = TRANG_HYN, a = Math.atan2(fx, -fy), g = dat(x, y, a, w, d), z = d / 2, H = 3.3;
  const TRANG = '#f1efea', HONG = '#f2b9c8', SEN = '#c9446f', VANG = '#d9b25f', KEM = '#dccabd';
  const ra = (X, Z) => [x + X * Math.cos(a) + Z * Math.sin(a), y + X * Math.sin(a) - Z * Math.cos(a)];
  const vo = wall(TRANG);
  chiem(x, y, a, w, d);

  // ---- thân nhà: gian trái mở cửa đón khách, gian phải kéo cửa cuốn
  const x0 = -w / 2 + .35, x1 = 1.15, xg = (x0 + x1) / 2, rg = x1 - x0;
  box(g, w, H, .2, vo, 0, 0, -z + .1);
  box(g, .35, H, d, vo, -w / 2 + .175, 0, 0);
  box(g, w / 2 - x1, H, d, vo, (w / 2 + x1) / 2, 0, 0);
  box(g, rg, .55, .25, vo, xg, H - .55, z - .125);
  box(g, w + .5, .2, d + .5, '#c9c9c6', 0, H, 0); // mái bằng
  for (const s of [-1, 1])
    box(g, w + .5, .28, .12, TRANG, 0, H + .2, s * (z + .19));
  box(g, rg, .06, d - .2, M('#e9dcd6', {map: DP.btong.map, roughness: .5}), xg, .02, 0);
  box(g, rg, .05, d - .3, '#fbf7f5', xg, H - .06, 0);
  box(g, rg, 2.7, .05, HONG, xg, .05, -z + .23);
  for (const X of [x0 + .03, x1 - .03])
    box(g, .05, 2.7, d - .5, '#f8dfe5', X, .05, -.1);
  const cuaX = (x1 + w / 2) / 2 - .35;
  const cuon = M('#fff', {roughness: .6, map: tx(64, 256, (c, W, h) => { // nan cửa cuốn màu kem; ảnh cửa cuốn dùng chung vốn xám
    c.fillStyle = KEM;
    c.fillRect(0, 0, W, h);
    for (let i = 0; i < 24; i++) {
      c.fillStyle = 'rgba(90,70,58,.35)';
      c.fillRect(0, i * h / 24, W, 2.5);
      c.fillStyle = 'rgba(255,255,255,.3)';
      c.fillRect(0, i * h / 24 + 4, W, 2);
    }
  })});
  box(g, 2.1, 2.55, .08, cuon, cuaX, .05, z + .03);
  box(g, 2.3, .28, .24, '#b9aca4', cuaX, 2.6, z + .08);

  // khung kính gian trái, một cánh mở
  const kinh = M('#cfe3ea', {transparent: true, opacity: .22, roughness: .05, metalness: .2}), khung = '#f7f4f0';
  for (const X of [x0 + .05, x0 + 1.75, x0 + 2.9, x1 - .05])
    box(g, .07, 2.7, .09, khung, X, .05, z - .2);
  box(g, rg, .07, .09, khung, xg, 2.3, z - .2);
  box(g, 1.6, 2.2, .03, kinh, x0 + .9, .1, z - .2, {c: false});
  box(g, x1 - x0 - 3, 2.2, .03, kinh, (x0 + 2.9 + x1) / 2, .1, z - .2, {c: false});
  {
    const e = new T.Group();
    e.position.set(x0 + 2.85, 0, z - .18);
    e.rotation.y = 1.9;
    g.add(e);
    box(e, 1.05, 2.2, .03, kinh, .52, .1, 0, {c: false});
    for (const q of [.04, 1.03])
      box(e, .06, 2.22, .06, khung, q, .08, 0);
    for (const q of [.08, 2.25])
      box(e, 1.05, .06, .06, khung, .53, q, 0);
    box(e, .04, .5, .1, VANG, .92, .95, 0);
  }

  // ---- trong tiệm
  const den = M('#fff', {emissive: '#ffe9ee', emissiveIntensity: .9});
  for (const X of [xg - 1.2, xg + 1.2])
    box(g, .12, .05, 3.6, den, X, H - .14, -.3, {c: false});
  const SON = ['#c81e3a', '#f29bb2', '#7a1f4a', '#f4d9c8', '#e8602c', '#3f6fa8', '#2e8f7a', '#f0c23c', '#8a5fb0', '#1f1c22', '#f7f2ee', '#d4567c'];
  const lo = (p, X, Y, Z, i) => { // lọ sơn
    box(p, .055, .075, .055, SON[i % 12], X, Y, Z, {c: false});
    cyl(p, .017, .07, '#26222a', X, Y + .075, Z, {n: 6});
  };
  { // kệ sơn trên tường sau
    const X = xg - .95, Z = -z + .36;
    box(g, 1.9, 1.7, .03, '#fff', X, 1, -z + .27);
    for (let j = 0; j < 5; j++) {
      box(g, 1.9, .03, .2, '#fff', X, 1.02 + j * .33, Z);
      for (let i = 0; i < 16; i++)
        lo(g, X - .84 + i * .112, 1.05 + j * .33, Z, i * 5 + j * 7);
    }
  }
  { // gương tròn viền vàng, chữ tên tiệm trên tường hồng
    const X = xg + 1.25, Z = -z + .28;
    add(g, new T.CircleGeometry(.5, 30), M('#cfdde2', {roughness: .05, metalness: .85}), X, 1.65, Z, {c: false});
    add(g, new T.TorusGeometry(.52, .035, 8, 34), VANG, X, 1.65, Z);
    add(g, new T.TorusGeometry(.6, .018, 6, 34), den, X, 1.65, Z, {c: false});
  }
  const ghe = (X, Z, r, c) => { // ghế xoay nệm tròn có tựa
    const e = new T.Group();
    e.position.set(X, .06, Z);
    e.rotation.y = r;
    g.add(e);
    cyl(e, .2, .03, '#c9cdce', 0, 0, 0, {n: 14});
    cyl(e, .03, .42, '#c9cdce', 0, 0, 0, {n: 8});
    cyl(e, .22, .1, c, 0, .42, 0, {n: 18});
    box(e, .36, .34, .06, c, 0, .6, -.2);
  };
  [[x0 + .95, .1], [x1 - .95, .1]].forEach(([X, Z], k) => { // bàn làm móng: đèn cong, gối kê tay, máy hơ, khay sơn
    box(g, 1.2, .05, .52, '#fff', X, .76, Z);
    box(g, 1.1, .1, .44, HONG, X, .66, Z);
    for (const e of [-.5, .5])
      box(g, .06, .62, .42, '#f3efec', X + e, .06, Z);
    add(g, new T.CapsuleGeometry(.055, .26, 4, 10), SEN, X, .86, Z + .12, {r: [0, 0, Math.PI / 2]});
    box(g, .24, .12, .22, '#fff', X + .38, .81, Z - .05);
    box(g, .16, .05, .02, '#8fa8ff', X + .38, .84, Z + .065, {c: false});
    cyl(g, .07, .03, VANG, X - .45, .81, Z - .12, {n: 12});
    cyl(g, .012, .42, VANG, X - .45, .81, Z - .12, {n: 6});
    add(g, new T.TorusGeometry(.2, .012, 6, 14, Math.PI / 2), VANG, X - .25, 1.23, Z - .12, {r: [0, 0, Math.PI / 2]});
    box(g, .34, .03, .06, den, X - .1, 1.41, Z - .12, {c: false});
    for (let i = 0; i < 6; i++)
      lo(g, X - .22 + i * .08, .81, Z - .17, i * 3 + k * 5);
    ghe(X, Z - .62, 0, '#f7f2ee');
    ghe(X, Z + .68, Math.PI, SEN);
  });
  { // ghế nệm làm móng chân và chậu ngâm, tủ nhỏ, bình hoa
    const X = x1 - .75, Z = -1.75;
    box(g, .85, .42, .8, SEN, X, .06, Z);
    box(g, .85, .75, .2, SEN, X, .45, Z - .38);
    for (const e of [-.42, .42])
      box(g, .14, .32, .75, '#b03a60', X + e, .45, Z);
    cyl(g, .26, .2, '#fff', X, .06, Z + .72, {n: 18, r1: .3});
    cyl(g, .25, .01, '#a8dbe6', X, .23, Z + .72, {n: 18});
    box(g, .5, .75, .4, '#fff', x0 + .4, .06, -2.2);
    cyl(g, .07, .22, '#e9d3da', x0 + .4, .81, -2.2, {n: 12, r1: .1});
    for (let i = 0; i < 9; i++)
      add(g, new T.IcosahedronGeometry(.06, 0), i % 3 ? '#e57f9e' : '#5f8a4a', x0 + .4 + Math.sin(i * 2.4) * .12, 1.12 + (i % 4) * .05, -2.2 + Math.cos(i * 2.4) * .12);
  }

  // ---- tranh, biển
  const tay = (c, X, Y, s, da, mau) => { // bàn tay xòe, móng sơn
    c.save();
    c.translate(X, Y);
    c.scale(s, s);
    c.fillStyle = da;
    c.beginPath();
    c.ellipse(0, 40, 46, 56, 0, 0, 7);
    c.fill();
    c.fillRect(-26, 60, 52, 90);
    [[-56, 6, -.75, 62], [-32, -38, -.24, 84], [-8, -50, -.05, 94], [17, -44, .12, 86], [39, -22, .34, 66]].forEach(([x, y, r, l], i) => {
      c.save();
      c.translate(x, y);
      c.rotate(r);
      c.fillStyle = da;
      c.beginPath();
      c.ellipse(0, 0, 11.5, l / 2, 0, 0, 7);
      c.fill();
      c.fillStyle = mau[i % mau.length];
      c.beginPath();
      c.ellipse(0, -l / 2 + 7, 8.5, 18, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.fillRect(-4, -l / 2 - 4, 2.5, 14);
      c.restore();
    });
    c.restore();
  };
  const hoa = (c, X, Y, r, m) => {
    c.fillStyle = m;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.ellipse(X + Math.cos(i * 1.257) * r * .6, Y + Math.sin(i * 1.257) * r * .6, r * .55, r * .38, i * 1.257, 0, 7);
      c.fill();
    }
    c.fillStyle = '#f4d27a';
    c.beginPath();
    c.arc(X, Y, r * .25, 0, 7);
    c.fill();
  };
  const tam = (p, W, h, px, ve, X, Y, Z, o = {}) => add(p, new T.BoxGeometry(W, h, o.day || .05), ['#efe9e6', '#efe9e6', '#efe9e6', '#efe9e6'].map(c => M(c)).concat(M('#fff', {roughness: .5, map: tx(px, Math.round(px * h / W), ve)}), M('#d8d2cf')), X, Y + h / 2, Z, o);
  const tamBien = (c, W, h) => {
    const q = c.createLinearGradient(0, 0, W, 0);
    q.addColorStop(0, '#f7c6d3');
    q.addColorStop(.5, '#fdeef1');
    q.addColorStop(1, '#f3b3c5');
    c.fillStyle = q;
    c.fillRect(0, 0, W, h);
    c.strokeStyle = '#c99a4a';
    c.lineWidth = h * .035;
    c.strokeRect(h * .05, h * .05, W - h * .1, h * .9);
    tay(c, h * .52, h * .46, h / 270, '#f1c9b2', ['#c81e3a', '#d4567c', '#c81e3a', '#d9b25f', '#c81e3a']);
    for (const [X, Y, r] of [[W - h * .42, h * .32, h * .16], [W - h * .24, h * .66, h * .12], [W - h * .62, h * .74, h * .09]])
      hoa(c, X, Y, r, '#d4567c');
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#8a5a20';
    c.font = `700 ${h * .2}px "Segoe UI",Arial`;
    c.fillText('TIỆM NAIL', W * .52, h * .24);
    c.fillStyle = '#b32656';
    c.font = `italic 700 ${h * .5}px Georgia,"Times New Roman",serif`;
    c.fillText('Trang Hyn', W * .52, h * .63);
  };
  tam(g, 6.4, 1.25, 1024, tamBien, -.75, H + .15, z + 1.75, {day: .14});
  for (const X of [-3.6, -.75, 2.1])
    cyl(g, .03, 1.6, '#8d9294', X, H - .1, z + 1.62, {n: 6});
  for (let i = 0; i < 5; i++) { // đèn hắt biển
    cyl(g, .012, .5, '#3a3d40', -3.4 + i * 1.32, H + 1.45, z + 2, {n: 5}).rotation.x = 1.1;
    add(g, new T.ConeGeometry(.08, .13, 10), '#3a3d40', -3.4 + i * 1.32, H + 1.62, z + 2.26, {r: [-.6, 0, 0]});
  }
  // tranh mẫu dán trên cửa cuốn và mảng tường phải, dải chữ dán kính
  tam(g, 1.1, 1.5, 384, (c, W, h) => {
    c.fillStyle = '#fbe6eb';
    c.fillRect(0, 0, W, h);
    tay(c, W * .5, h * .42, W / 190, '#efc3aa', ['#7a1f4a', '#f29bb2', '#d9b25f', '#f29bb2', '#7a1f4a']);
    hoa(c, W * .16, h * .14, W * .09, '#e57f9e');
    hoa(c, W * .86, h * .86, W * .1, '#e57f9e');
  }, cuaX, .75, z + .1);
  tam(g, .62, 1.7, 256, (c, W, h) => { // bảng mẫu móng
    c.fillStyle = '#fff';
    c.fillRect(0, 0, W, h);
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 4; i++) {
        const X = W * (.17 + i * .22), Y = h * (.08 + j * .105);
        c.fillStyle = SON[(i * 5 + j * 3) % 12];
        c.beginPath();
        c.ellipse(X, Y, W * .07, h * .042, 0, 0, 7);
        c.fill();
        if ((i + j) % 3 == 0)
          hoa(c, X, Y, W * .045, '#fff');
      }
  }, w / 2 - .42, .7, z + .06);
  sign(g, .62, .3, '#c9446f', [['MỞ CỬA', .5, .55, .5, '#fff']], x0 + .55, 1.55, z - .1, {px: 256});

  // ---- mái hiên tôn, viền vải sọc xanh đỏ
  add(g, new T.BoxGeometry(w + .5, .07, 2), roofM('grey', w, 4), 0, H - .12, z + .95, {r: [.09, 0, 0]});
  for (const X of [-w / 2 - .1, x1 + .1, w / 2 + .1])
    cyl(g, .045, H - .25, '#b9bfc1', X, 0, z + 1.8, {n: 8});
  for (let i = 0; i < 30; i++)
    box(g, (w + .5) / 30, i % 2 ? .3 : .24, .03, ['#b23a34', '#f0ece4', '#2f7f8f'][i % 3], -w / 2 - .25 + (i + .5) * (w + .5) / 30, H - .5, z + 1.93, {c: false});
  longDen(g, 3.2, H - .75, z + 1.5);
  longDen(g, -3.4, H - .75, z + 1.5);

  // ---- thềm gạch đỏ có bó vỉa, bồn cây, chậu hoa, ghế đá
  box(g, w + .6, .9, 2.8, '#a59d90', 0, -.86, z + 1.4);
  box(g, w + .4, .04, 2.7, M('#b5654f', {map: DP.btong.map}), 0, .03, z + 1.38);
  { // bồn vuông trắng có cây đầu ngõ
    const [p, q] = ra(-w / 2 - 1.5, z + .2), e = dat(p, q, a);
    box(e, 2.1, .62, 2.1, '#d2ccc0', 0, 0, 0);
    box(e, 1.8, .66, 1.8, '#5d4b36', 0, 0, 0);
    cay('A', p, q, 5.6, 2.5); // tán nhỏ để nhìn từ ngã ba còn thấy biển
  }
  for (const [X, h] of [[-4.1, .9], [1.15, 1], [4.1, .8]])
    chau(g, X, z + 2.35, h, .06);
  { // hộp đèn đứng trước cửa
    const e = new T.Group();
    e.position.set(-3.5, .06, z + 2.1);
    e.rotation.y = -.5;
    g.add(e);
    tam(e, .7, 1.25, 256, (c, W, h) => {
      c.fillStyle = '#c9446f';
      c.fillRect(0, 0, W, h);
      tay(c, W * .5, h * .3, W / 230, '#f6d3c1', ['#fff', '#f4d27a']);
      c.textAlign = 'center';
      c.fillStyle = '#fff';
      c.font = `700 ${W * .17}px "Segoe UI",Arial`;
      c.fillText('NAIL', W / 2, h * .7);
      c.font = `italic 700 ${W * .19}px Georgia,serif`;
      c.fillText('Trang Hyn', W / 2, h * .85);
    }, 0, .15, 0, {day: .14});
    for (const s of [-.28, .28])
      box(e, .06, .15, .4, '#5f6468', s, 0, 0);
  }
  box(g, 1.3, .07, .38, '#c9c4b8', 3.1, .45, z + .75);
  for (const s of [-.45, .45])
    box(g, .12, .42, .32, '#b3aea2', 3.1 + s, .05, z + .75);
  for (const [X, r, c] of [[1.9, 1.5, '#e8e4e2'], [2.9, 1.62, '#c9446f']]) {
    const [p, q] = ra(X, z + 3.3);
    moto(W3(p, q, gy(p, q) + .09), a + r, c);
  }
  flag(W3(...ra(w / 2 + .5, z + 2.4), gy(...ra(w / 2 + .5, z + 2.4))), 3.2);

  // ---- sân nhỏ bên phải: trụ trắng, tường thấp, cổng sắt xanh
  {
    const [p, q] = ra(w / 2 + 2.9, z - .3), e = dat(p, q, a), xanh = '#4f7fa8';
    for (const X of [-2.7, -.5, 2.7])
      box(e, .34, 2.5, .34, vo, X, -.2, 0);
    box(e, 2, 1.1, .16, vo, -1.6, 0, 0);
    for (let i = 0; i < 9; i++)
      box(e, .04, .75, .04, '#6a4a3a', -2.45 + i * .21, 1.1, 0, {c: false});
    box(e, 2, .05, .06, '#6a4a3a', -1.6, 1.85, 0);
    for (let i = 0; i < 15; i++)
      box(e, .05, 2, .04, xanh, -.25 + i * .2, .08, 0, {c: false});
    for (const Y of [.12, 1, 2])
      box(e, 2.9, .07, .06, xanh, 1.1, Y, 0);
  }
}
