// Ngã ba Trường Tiểu học Thạch Quảng: cổng và sân trường, dãy cửa hàng phía bắc, cửa hàng vật liệu Dũng Giang ở góc ngõ.
// Đọc theo ảnh đường phố 7/2024 và ảnh vệ tinh 6/2026.
import * as T from 'three';
import {DAY, SAN, VT, trongDa} from './primary-school-area.js';
import {tiemTrangHyn} from '../common/trang-hyn-shop.js';

export function truongTieuHoc(canh) {
  const {CH, HV, M, DP, tx, W3, gy, grp, box, add, cyl, wall, roofM, gable, hip, win, sign, trang, shM, inn, flag, palm, chau, moto, geo, con, bui, rN, rr, rnd, TRG, scene, caNha, C, Pt} = canh;
  const G = new T.Group();
  CH.set('tieuhoc', G); // gộp chung với nhà ven đường
  canh.sc = G;

  const huong = (fx, fy) => Math.atan2(fx, -fy); // góc để mặt trước nhìn về hướng này
  const caoNen = (x, y, a = 0, w = 0, d = 0) => {
    let z = -1e9;
    for (const [i, j] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const X = i * w / 2, Y = j * d / 2;
      z = Math.max(z, gy(x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a)));
    }
    return z;
  };
  const dat = (x, y, a, w = 0, d = 0) => {
    const g = grp(W3(x, y, caoNen(x, y, a, w, d)), a);
    if (w)
      box(g, w, 2.5, d, '#8d877b', 0, -2.5, 0);
    return g;
  };
  const chiem = (x, y, a, w, d) => {
    HV.push([x, y, Math.max(w, d) / 2, w, d, a]);
    if (canh.ghep) // để bản đồ nhỏ có hình và người đi bộ không xuyên qua
      canh.cha.D.b.push({x: x + canh.ghep.dx, y: y + canh.ghep.dy, a, w, d, k: 'red', i: 0, r: 99, lam: true, dungSau: true}); // dungSau: thêm lúc dựng nhà, village/baked phải ghi lại
  };

  // ---- mặt sân bám theo đất; đỉnh lưới nằm ngoài mép thì kéo về đúng mép
  const veMep = (Q, x, y) => {
    let tot = 1e9, p;
    for (let i = 0; i < Q.length; i++) {
      const [a, b] = Q[i], [c, d] = Q[(i + 1) % Q.length], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
      const X = a + t * (c - a), Y = b + t * (d - b), l = (X - x) ** 2 + (Y - y) ** 2;
      if (l < tot) {
        tot = l;
        p = [X, Y];
      }
    }
    return p;
  };
  const trai = (Q, o, m, cao, tiLe = 6) => {
    const v = [], u = [], id = [], so = new Map(), X = Q.map(p => p[0]), Y = Q.map(p => p[1]);
    const x0 = Math.min(...X), y0 = Math.min(...Y), n = Math.ceil((Math.max(...X) - x0) / o), k = Math.ceil((Math.max(...Y) - y0) / o);
    const dinh = (i, j) => {
      const q = j * (n + 2) + i;
      if (!so.has(q)) {
        let x = x0 + i * o, y = y0 + j * o;
        if (!trongDa(Q, x, y))
          [x, y] = veMep(Q, x, y);
        const r = rN(x, y, 12);
        so.set(q, v.length / 3);
        v.push(x, r && r.d < 5.4 ? r.h + .045 : gy(x, y) + cao, -y);
        u.push(x / tiLe, y / tiLe);
      }
      return so.get(q);
    };
    for (let j = 0; j < k; j++)
      for (let i = 0; i < n; i++)
        if ([[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5]].some(([a, b]) => trongDa(Q, x0 + (i + a) * o, y0 + (j + b) * o))) {
          const a = dinh(i, j), b = dinh(i + 1, j), c = dinh(i, j + 1), d = dinh(i + 1, j + 1);
          id.push(a, b, c, b, d, c);
        }
    geo(v, u, id, m);
  };
  trai(SAN, .6, bui, .06, 7);
  trai([[-308, 294.4], [-302.2, 287.2], [-296.6, 290.6], [-303.4, 299]], .5, con, .085, 5);
  trai([[200, 400], [300, 375], [370, 425], [470, 505], [515, 455], [565, 430], [625, 500], [605, 640], [530, 640], [470, 720], [330, 800], [262, 770], [95, 655], [78, 640]].map(p => VT(...p)), 1.4, M('#d9d4c8', {side: T.DoubleSide, map: DP.buiD.map, normalMap: DP.buiD.normalMap, roughness: .95}), .05, 11);
  // sân gạch đỏ trước dãy lớp phía nam
  trai([[180, 640], [215, 622], [268, 655], [232, 690]].map(p => VT(...p)), .8, M('#a8624e', {side: T.DoubleSide, map: DP.btong.map}), .08, 3);

  // ổ gà đọng nước giữa ngã ba: viền méo, đất ướt nhạt dần ra ngoài
  const vung = (k, nuoc) => tx(128, 128, c => {
    for (let i = 14; i > 0; i--) {
      c.fillStyle = nuoc ? 'rgba(112,98,76,.16)' : 'rgba(132,116,92,.09)';
      c.beginPath();
      for (let j = 0; j <= 40; j++) {
        const a = j / 40 * Math.PI * 2, r = (nuoc ? 34 + i * .9 : 26 + i * 2.4) * (1 + .16 * Math.sin(a * 3 + k) + .1 * Math.sin(a * 5 + k * 2));
        c.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a));
      }
      c.fill();
    }
  });
  for (const [x, y, w, d, g] of [[-309.4, 313.6, 2.3, 1.2, .6], [-315.8, 312.4, 2, 1, 2.3], [-303.2, 318.6, 2.6, 1.1, .1], [-291.6, 318.4, 2.2, 1, .4]])
    for (const [nuoc, h] of [[0, .085], [1, .1]]) {
      const r = rN(x, y, 12), e = new T.Mesh(new T.PlaneGeometry(w * 1.6, d * 1.6).rotateX(-Math.PI / 2), M('#fff', {
        map: vung(x, nuoc), transparent: true, depthWrite: false, roughness: nuoc ? .12 : 1, polygonOffset: true, polygonOffsetFactor: -2
      }));
      e.rotation.y = g;
      e.position.copy(W3(x, y, (r && r.d < 5.4 ? r.h : gy(x, y)) + h));
      e.receiveShadow = true;
      G.add(e);
    }

  // ---- tường rào theo các điểm
  const rao = (Q, h, m, q = {}) => {
    for (let i = 1; i < Q.length; i++) {
      const [a, b] = Q[i - 1], [c, d] = Q[i], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / 3.2));
      for (let k = 0; k < n; k++) {
        const f = (k + .5) / n, x = a + (c - a) * f, y = b + (d - b) * f, g = grp(W3(x, y, gy(x, y)), Math.atan2(d - b, c - a));
        box(g, L / n + .06, h + .6, .2, m, 0, -.6, 0);
        if (q.mu)
          box(g, L / n + .06, .09, .3, q.mu, 0, h, 0);
        if (q.tru)
          box(g, .3, h + .16, .34, q.tru, -L / n / 2, 0, 0);
      }
    }
  };
  // tường gạch không trát
  const gachT = tx(256, 256, (c, w, h) => {
    c.fillStyle = '#77705f';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 4; i++) {
        c.fillStyle = `hsl(${rr(26, 38)},${rr(9, 15)}%,${rr(42, 50)}%)`;
        c.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28);
      }
    for (let i = 0; i < 260; i++) {
      c.fillStyle = ['rgba(50,46,36,.22)', 'rgba(176,164,140,.2)', 'rgba(74,84,48,.2)'][i % 3];
      c.fillRect(rnd() * w, rnd() * h, rr(3, 22), rr(2, 10));
    }
  }, [4, 2]);
  const gach = M('#fff', {map: gachT}), xam = wall('#aeb2b2');
  const dauTuong = Pt(145 / 4, 6.2);
  rao([[dauTuong[0], dauTuong[1]], [-315.6, 309.6], [-312.2, 304.9], [-309, 302.4], [-308.6, 298.3]], 1.35, gach);
  rao([[-308.6, 298.3], [-307.9, 294.6]], 1.6, xam, {mu: '#c9ccca'});
  rao([[-301.6, 286.7], [-296, 284.3], [-292.6, 282.2]], 1.55, xam, {mu: '#c9ccca'});
  rao([[-292.6, 282.2], [-289.4, 278.6]], 1.6, wall('#a79f92'));

  // ---- cổng trường: hai trụ gạch đỏ, mái ngói nhỏ, cổng phụ bên trái
  {
    const g = dat(-304.9, 290.8, huong(.78, .62)), do_ = '#8a3a33', dam = '#5b2622';
    const tru = (x, w, h) => {
      box(g, w, h, w, do_, x, 0, 0);
      for (let y = .7; y < h; y += .75)
        box(g, w + .02, .05, w + .02, dam, x, y, 0);
    };
    tru(-2.3, .85, 4.5);
    tru(2.3, .85, 4.5);
    tru(-3.9, .75, 2.9);
    const ngoi = M('#fff', {map: C.red, side: T.DoubleSide});
    box(g, 6.4, .34, 1.7, '#a3483f', 0, 4.5, 0);
    hip(g, 6.2, 1.5, 4.9, .55, ngoi, .22);
    box(g, 2.4, .24, 1.3, '#a3483f', -4, 2.9, 0);
    hip(g, 2.3, 1.15, 3.18, .4, ngoi, .15);
    sign(g, 3.75, .86, '#2a2350', [['TRƯỜNG TIỂU HỌC', .57, .3, .34, '#f0c93a'], ['THẠCH QUẢNG', .57, .7, .36, '#f0c93a']], 0, 3.6, .46, {mw: .8});
    cyl(g, .3, .03, '#e9ecee', -1.5, 4.02, .5, {r: [Math.PI / 2, 0, 0], n: 20});
    sign(g, 3.75, .6, '#c2202c', [['MỪNG ĐẢNG QUANG VINH, MỪNG XUÂN MỚI', .5, .55, .34, '#ffe23a']], 0, 2.96, .46, {mw: .92});
    // cánh cổng sắt: mở một cánh cho người đi vào
    for (const [s, r] of [[-1, 1.35], [1, 0]]) {
      const e = new T.Group();
      e.position.set(s * 1.86, 0, 0);
      e.rotation.y = s * r;
      g.add(e);
      for (let i = 0; i < 11; i++)
        box(e, .035, 2.25, .035, '#3b3e3f', -s * (.08 + i * .17), .1, 0, {c: false});
      for (const y of [.18, .95, 1.15, 2.1])
        box(e, 1.84, .05, .05, '#3b3e3f', -s * .92, y, 0);
    }
    // cờ đuôi nheo trên mái cổng
    ['#e58fd0', '#c93432', '#3b3a9c', '#4fae78', '#6a3a94', '#4fa3cf', '#e3a72c'].forEach((c, i) => {
      const x = -2.5 + i * .84;
      cyl(g, .015, 1.25, '#d6d8d6', x, 5.25, 0, {n: 5});
      box(g, .3, .72, .02, M(c, {side: T.DoubleSide}), x + .15, 5.78, 0, {r: [0, .3, i % 2 ? .12 : -.1]});
    });
  }
  // bảng truyền thông trên tường, biển quảng cáo sau tường
  const bang = (x, y, fx, fy, w, h, cao, nen, chu, chan) => {
    const g = grp(W3(x, y, gy(x, y)), huong(fx, fy));
    sign(g, w, h, nen, chu, 0, cao, 0, {});
    if (chan)
      for (const s of chan == 1 ? [0] : [-w / 2 + .05, w / 2 - .05])
        cyl(g, .035, cao + h + .05, '#a9adad', s, 0, -.06, {n: 8});
  };
  bang(-308.02, 296.4, .98, .18, 1.9, 1.15, .35, '#5b9fd6', [['CỔNG TRƯỜNG', .5, .22, .17, '#d8262e'], ['AN TOÀN GIAO THÔNG', .5, .45, .15, '#fff'], ['▲  ●  ▲  ●  ▲', .5, .74, .2, '#f4d13a']]);
  bang(-309.6, 296.8, .93, .37, 1.7, 2.3, 2.1, '#e8e2d8', [['THẾ ANH', .5, .16, .15, '#d8452c'], ['CAMERA', .5, .34, .15, '#d8452c'], ['LẮP ĐẶT TẬN NƠI', .5, .62, .07, '#555']], 2);
  bang(-307.4, 301.7, .75, .66, .95, 2, 1.75, '#2f55b0', [['━━━━━━', .5, .15, .1, '#fff'], ['━━━━━', .5, .33, .1, '#fff'], ['━━━━━━', .5, .51, .1, '#fff'], ['━━━━', .5, .69, .1, '#fff'], ['━━━━━', .5, .87, .1, '#fff']], 1);
  bang(-312.7, 306.05, .84, .55, 1.5, 1.25, .3, '#b7d12f', [['TUYỂN DỤNG', .5, .22, .2, '#d8262e'], ['CÔNG NHÂN MAY', .5, .5, .13, '#2c5a1e'], ['LƯƠNG HẤP DẪN', .5, .76, .13, '#d8262e']]);

  // ---- trong trường
  const kem = {c: '#ead9a4'};
  for (const [x, y, a, w, d, q] of [
    [-331.8, 288.2, -.571, 22.4, 8.6, kem], [-389, 275, 1.1, 53.8, 8, kem], [-378.4, 240.2, Math.PI - .58, 36, 8, kem],
    [-357.8, 229, Math.PI - .58, 13.6, 8.4, kem], [-305.5, 242.7, .9 + Math.PI, 17.5, 7.4, {c: '#e6dcc3'}]
  ]) {
    caNha(x, y, a, w, d, 1, q);
    chiem(x, y, a, w, d);
  }
  for (const [x, y, a, w, d, k, c] of [[-348.4, 299.2, -.571, 13.5, 5.6, 'red', '#d8cdb2'], [-312.6, 230.4, .9, 7, 6.6, 'grey', '#c9cbc2'], [-318.2, 223.8, .9, 7.4, 6.8, 'red', '#dcd0b4']]) {
    const g = dat(x, y, a, w, d);
    box(g, w, 3.1, d, wall(c), 0, 0, 0);
    gable(g, w, d, 3.1, 1.2, k, 0, 0, .4, c);
    trang(g, w, 3.1, d);
    chiem(x, y, a, w, d);
  }
  { // phòng bảo vệ cạnh cổng
    const [x, y, a, w, d] = [-298.6, 281.6, huong(.74, .67), 6.2, 4.6], g = dat(x, y, a, w, d), c = '#e2d3a8';
    box(g, w, 3.7, d, wall(c), 0, 0, 0);
    hip(g, w, d, 3.7, .9, M('#fff', {map: C.red, side: T.DoubleSide}), .35);
    win(g, 1.2, 1.2, 1.4, 1.1, d / 2 + .02, '#6a4a33');
    box(g, 1, 2.2, .08, '#6a4a33', -1.3, 0, d / 2 + .02);
    chiem(x, y, a, w, d);
  }
  { // cột cờ, bồn nước tròn
    const [x, y] = VT(238, 632), g = dat(x, y, 0);
    cyl(g, 1.3, .5, '#c9c2b2', 0, 0, 0, {n: 24});
    flag(W3(x, y, gy(x, y) + .4), 8);
    const [a, b] = VT(435, 748), e = dat(a, b, 0);
    cyl(e, 2.6, .55, '#b98a72', 0, 0, 0, {n: 28});
    cyl(e, 2.2, .03, M('#4d6f6c', {roughness: .1}), 0, .54, 0, {n: 28});
    cyl(e, .5, 1.3, '#cfc6b4', 0, .5, 0, {r1: .3});
  }
  const cay = (ty, x, y, h, r) => TRG(ty, x, y, gy(x, y), h, r);
  for (const [px, py, h, r] of [
    [215, 535, 13, 7.4], [292, 545, 10.5, 5.2], [576, 556, 12.5, 7.8], [345, 662, 12.5, 7], [425, 672, 11.5, 6], [436, 815, 11.5, 6.6],
    [352, 745, 11, 5.4], [445, 549, 6, 2.8], [280, 445, 3.4, 1.5], [490, 690, 4.4, 1.9], [521, 637, 4.4, 1.9], [320, 611, 3.4, 1.5], [588, 632, 5, 2.4]
  ])
    cay('A', ...VT(px, py), h, r);
  for (let i = 0; i < 12; i++) {
    cay('S', ...VT(140 + i * 10, 640 + i * 6.2), rr(.8, 1.1), .55);
    if (i < 7)
      cay('S', ...VT(476 + i * 5, 520 - i * 4), rr(.9, 1.4), .7);
  }
  cay('B', -310.8, 292.4, 6.6, 1.3);
  cay('B', -309.8, 290.2, 6, 1.2);
  // vườn sau tường gạch: keo cao, bụi chuối
  for (const [x, y, h, r] of [
    [-326.6, 311.4, 11.5, 3.8], [-330.6, 307.6, 11, 3.6], [-322.4, 305.4, 12, 3.8], [-327, 300.6, 11, 3.4], [-319, 299.4, 10.5, 3.2],
    [-334.4, 312.6, 10, 3.4], [-336.4, 303.8, 10.5, 3.6], [-316.4, 304, 9.5, 2.8]
  ])
    cay('B', x, y, h, r);
  cay('A', -325.2, 317.6, 9, 3.6);
  for (const [x, y, h] of [[-310.8, 300.6, 2.7], [-312.4, 302, 2.3], [-311.4, 298.4, 2.2], [-314.4, 304.4, 1.7], [-316.6, 307.2, 2], [-319.4, 309.6, 1.5], [-313.8, 299.8, 2.5], [-321.8, 311.6, 1.7]])
    palm(W3(x, y, gy(x, y)), h, 9, h * .95);
  for (let i = 0; i < 22; i++) {
    const f = rnd();
    cay('S', -323 + 13 * f + rr(-.6, .2), 313.6 - 10.4 * f + rr(-1.6, -.8), rr(.6, 1.6), rr(.4, .9));
  }

  // ---- dãy cửa hàng phía bắc. s: mét dọc dãy, v: mét vào trong
  const vt = (s, v) => [DAY.x + DAY.ex * s + DAY.nx * v, DAY.y + DAY.ey * s + DAY.ny * v];
  const xepT = tx(256, 256, (c, w, h) => { // cửa sắt xếp
    c.fillStyle = '#4a4a35';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? '#7f7c5c' : '#6e6b4e';
      c.fillRect(i * 16 + 3, 0, 8, h);
    }
    c.strokeStyle = '#8c8966';
    c.lineWidth = 2;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 8; i++) {
        c.beginPath();
        c.moveTo(i * 32, j * 64 + 6);
        c.lineTo(i * 32 + 32, j * 64 + 40);
        c.moveTo(i * 32 + 32, j * 64 + 6);
        c.lineTo(i * 32, j * 64 + 40);
        c.stroke();
      }
  });
  const xep = M('#fff', {map: xepT, metalness: .25, roughness: .6});
  const longDen = (g, x, y, z) => {
    add(g, new T.SphereGeometry(.21, 12, 8), '#c3241d', x, y, z);
    cyl(g, .1, .05, '#d9a441', x, y + .18, z, {n: 8});
    cyl(g, .03, .3, '#d9a441', x, y - .5, z, {n: 6});
  };
  const LUI = 2.4; // hiên sâu
  const tiem = (s0, s1, sau, h, c, q) => {
    const w = s1 - s0, [x, y] = vt((s0 + s1) / 2, 0), z = caoNen(...vt((s0 + s1) / 2, sau / 2), DAY.a, w, sau),
      g = grp(W3(x, y, Math.max(z, gy(x, y))), DAY.a), zc = -LUI - (sau - LUI) / 2;
    box(g, w, 2.6, sau + .3, '#9a9384', 0, -2.48, -sau / 2 + .15); // nền hiên cao hơn đường một chút
    box(g, w, h, sau - LUI, wall(c), 0, .1, zc);
    const cua = q.cua || [], n = cua.length;
    cua.forEach((m, i) => {
      const o = w / n, X = -w / 2 + (i + .5) * o;
      box(g, o - .7, 2.55, .1, m, X, .12, -LUI + .04);
      box(g, o - .5, .1, .16, '#8a8474', X, 2.67, -LUI + .05);
    });
    if (q.mai) // mái chính dốc nhẹ về phía sau
      add(g, new T.BoxGeometry(w + .1, .09, sau - LUI + .7), roofM(q.mai, w, sau), 0, h + .42, zc, {r: [-.05, 0, 0]});
    if (q.hien) {
      add(g, new T.BoxGeometry(w + .1, .09, LUI + .5), roofM(q.hien, w, 3), 0, q.ch || 2.95, -LUI / 2 + .15, {r: [.13, 0, 0]});
      for (let i = 0; i <= Math.round(w / 4.4); i++)
        cyl(g, .035, 2.7, '#85888a', -w / 2 + .15 + i * (w - .3) / Math.max(1, Math.round(w / 4.4)), .1, .1, {n: 8});
    }
    const [X, Y] = vt((s0 + s1) / 2, sau / 2);
    chiem(X, Y, DAY.a, w, sau);
    return g;
  };
  {
    let g = tiem(.6, 4.8, 7, 3.1, '#c9b7ae', {hien: 'grey', mai: 'grey', cua: [inn]});
    sign(g, 3.9, 1.1, '#b8231f', [['QUÁN ĂN SÁNG', .5, .36, .36, '#f3d43c'], ['GIẢI KHÁT · ĂN VẶT', .5, .74, .24, '#fff']], 0, 3.15, .2);
    box(g, 1.5, .8, .7, '#dfe3e4', -1, .1, -.3);
    box(g, 1.5, .7, .66, M('#bcd3da', {transparent: true, opacity: .45, roughness: .1}), -1, .9, -.3);

    g = tiem(4.8, 8.5, 9, 3.3, '#dcdcd6', {hien: 'grey', mai: 'grey', cua: ['#4b5557']});
    longDen(g, 1, 2.3, -.5);

    g = tiem(8.5, 13.6, 12, 3.6, '#a9a294', {hien: 'grey', ch: 3.2, mai: 'red', cua: [M('#a9b79a', {map: shM.map, roughness: .6})]});
    for (const x of [-1.5, 1.5]) {
      longDen(g, x, 2.65, -.4);
      sign(g, .34, 2.4, '#a81f1b', [['福', .5, .12, .1, '#f3c93c'], ['祿', .5, .37, .1, '#f3c93c'], ['壽', .5, .62, .1, '#f3c93c'], ['喜', .5, .87, .1, '#f3c93c']], x * 1.52, .3, -LUI + .12);
    }

    g = tiem(13.6, 18.7, 11, 2.8, '#8d7562', {hien: 'tile', ch: 2.7, mai: 'grey', cua: [xep, xep]});
    box(g, .5, .5, .5, '#6b6a63', 1.8, .1, -.4);

    g = tiem(18.7, 27.6, 13, 3.5, '#dcd8c8', {hien: 'tile', mai: 'red', cua: [xep, xep]});
    box(g, 8.9, .5, .16, '#3f3a34', 0, 3.4, -LUI + .1);
    add(g, new T.SphereGeometry(.24, 10, 8), '#5f4a35', .2, 2.35, -.2);
    box(g, .3, .42, .16, '#8f9698', 4, 1.3, -LUI + .1);

    g = tiem(27.6, 33.6, 13, 3.9, '#d8c98c', {hien: 'tile', mai: 'red', cua: [xep, xep]});
    for (const x of [-1.6, 1.6])
      box(g, 1.1, .2, .06, '#2c2a26', x, 3.32, -LUI + .08);
    sign(g, .5, .32, '#b3231f', [['BÁN VÉ SỐ', .5, .55, .3, '#ffe23a']], -1.4, 1.35, -LUI + .13);
    cyl(g, .16, .4, '#c8d3dc', 2, .1, -1);
    cyl(g, .16, .34, '#b9b2a4', 2.5, .1, -.8);

    // chái tôn xanh ở góc ngõ
    const [x, y] = vt(35.6, 3.2), t = dat(x, y, DAY.a, 3.8, 5.6), ton = roofM('green', 4, 3);
    box(t, 3.8, 2.8, 5.6, ton, 0, 0, 0);
    add(t, new T.BoxGeometry(4.3, .08, 6.6), roofM('grey', 4, 6), 0, 3, .2, {r: [.08, 0, 0]});
    chiem(x, y, DAY.a, 3.8, 5.6);
    flag(W3(...vt(33.4, -.4), gy(...vt(33.4, -.4))), 3.2);
    chau(t, 1.6, 3.1, .5);
  }
  // nhà ở phía sau các cửa hàng
  const nhaSau = (x, y, a, w, d, tang, c, m, kieu) => {
    const g = dat(x, y, a, w, d), h = 3.4 * tang;
    box(g, w, h, d, wall(c), 0, 0, 0);
    if (kieu == 'bang') {
      box(g, w + .4, .28, d + .4, '#dcd9d0', 0, h, 0);
      for (const [X, Z, W, D_] of [[0, d / 2, w, .15], [0, -d / 2, w, .15], [w / 2, 0, .15, d], [-w / 2, 0, .15, d]])
        box(g, W, .8, D_, '#efeee9', X, h + .28, Z);
    } else if (kieu == 'thai')
      hip(g, w, d, h, 2.6, m, .7);
    else
      gable(g, w, d, h, Math.min(2.4, d * .22), m, 0, 0, .5, c);
    trang(g, w, h, d, {tall: tang > 1 && w < 11});
    for (let t = 0; t < tang; t++)
      for (let i = 0, n = Math.max(2, Math.round(w / 3)); i < n; i++)
        win(g, 1.2, 1.3, -w / 2 + (i + .5) * w / n, t * 3.4 + 1, d / 2 + .03, '#7d6a50');
    if (tang > 1) { // ban công
      box(g, w * .7, .16, 1.2, '#dedbd2', 0, 3.3, d / 2 + .6);
      for (let i = 0; i <= 8; i++)
        box(g, .07, .8, .07, '#e9e6dc', -w * .35 + i * w * .7 / 8, 3.46, d / 2 + 1.14, {c: false});
      box(g, w * .7, .08, .1, '#e9e6dc', 0, 4.26, d / 2 + 1.14);
      for (const s of [-1, 1])
        box(g, .28, 3.3, .28, '#e9e6dc', s * w * .33, 0, d / 2 + 1);
    }
    chiem(x, y, a, w, d);
    return g;
  };
  const ngoiXam = M('#6d7180', {map: C.grey, side: T.DoubleSide});
  nhaSau(...vt(5, 14.5), DAY.a, 8, 8, 2, '#e3ddcc', 'tile');
  nhaSau(...vt(12.6, 19), DAY.a, 5.6, 11, 1, '#cdd0c4', 'green');
  nhaSau(...vt(18.4, 19), DAY.a, 5.4, 12, 1, '#c9c6bd', 'grey');
  nhaSau(...vt(25.4, 20.4), DAY.a, 7, 11, 1, '#d8c9a8', 'red');
  nhaSau(...vt(34, 18), DAY.a, 8.4, 9, 2, '#dfe3e6', ngoiXam, 'thai');

  // ---- phía bắc ngõ: Tiệm nail Trang Hyn, nhà ba tầng cửa sổ xanh đằng sau. Giữa tiệm và dãy cửa hàng là ngõ vào nhà thờ (stage-1/church.js)
  tiemTrangHyn(canh, {dat, chiem, longDen, cay});
  nhaSau(-267.3, 348.2, huong(.37, -.93), 6, 10.6, 3, '#dbe6ee', '', 'bang');

  // ---- góc ngõ: cửa hàng vật liệu xây dựng Dũng Giang
  // Đo lại 12/2026: mép mái hiên theo vệ tinh, hai đầu biển hiệu theo hướng nhìn trong ảnh đường phố chụp từ (-304.9, 307.4)
  const aD = huong(-.855, -.52), noiD = (X, Z) => [-293.2 + X * Math.cos(aD) + Z * Math.sin(aD), 304.5 + X * Math.sin(aD) - Z * Math.cos(aD)];
  { // gốc ở mép hiên, giữa cửa hàng; -Z đi vào trong
    const w = 10.4, g = grp(W3(...noiD(0, 0), caoNen(...noiD(0, -5), aD, w, 10)), aD), vang = '#dcc27a';
    box(g, w, 2.6, 12.4, '#8d877b', 0, -2.5, -6);
    box(g, w, .04, 3.6, M('#b06a55', {map: DP.btong.map}), 0, .1, -1.7);
    box(g, w, 3.7, 8.6, wall(vang), 0, 0, -7.9);
    for (let i = 0; i < 4; i++) {
      const X = -w / 2 + (i + .5) * w / 4;
      box(g, 2, 2.75, .1, i > 1 ? inn : M('#cdb48a', {map: shM.map}), X, .1, -3.56);
      cyl(g, .17, 3.1, '#d9b85e', X - w / 8 + .1, .1, -3.3);
    }
    cyl(g, .17, 3.1, '#d9b85e', w / 2 - .1, .1, -3.3);
    // mái hiên tôn đỏ, diềm răng cưa
    add(g, new T.BoxGeometry(w + .3, .08, 4), roofM('red', w, 4), 0, 3.55, -1.6, {r: [.1, 0, 0]});
    for (let i = 0; i < 34; i++)
      add(g, new T.ConeGeometry(.16, .2, 4), '#a03a30', -w / 2 + .15 + i * (w - .3) / 33, 3.26, .42, {r: [Math.PI, 0, 0], c: false});
    for (const X of [-w / 2 + .1, -1.6, 1.8, w / 2 - .1])
      cyl(g, .04, 3.1, '#8b98a8', X, .1, .28, {n: 8});
    sign(g, 6, 1.15, '#e4e7ea', [['XI MĂNG XUÂN THÀNH', .57, .38, .4, '#1f4f9c'], ['Dây chuyền FLSmidth · Đan Mạch', .57, .76, .24, '#2c5fae']], -2.1, 2, .36, {mw: .8});
    cyl(g, .38, .03, '#1f4f9c', -4.5, 2.57, .4, {r: [Math.PI / 2, 0, 0], n: 20});
    sign(g, 4.1, 1.15, '#2445a0', [['CỬA HÀNG VẬT LIỆU XÂY DỰNG', .5, .24, .17, '#e8ecf6'], ['DŨNG GIANG', .5, .6, .38, '#fff']], 3.05, 2, .36, {mw: .92});
    for (const X of [-3.6, 1.1, 2.6, 4])
      longDen(g, X, 1.75, -.1);
    // sân thượng lan can con tiện màu cam
    box(g, w + .3, .22, 8.8, '#e3d7b4', 0, 3.7, -7.9);
    for (let i = 0; i <= 26; i++)
      cyl(g, .07, .62, '#d98a45', -w / 2 + .1 + i * (w - .2) / 26, 3.92, -3.7, {n: 6, r1: .05});
    box(g, w + .2, .12, .24, '#e6cf98', 0, 4.54, -3.7);
    // hàng bày trước cửa: bao xi măng, chậu, ống nhựa
    for (let k = 0; k < 3; k++)
      for (let j = 0; j < 4 - k; j++)
        box(g, .72, .17, .46, j % 2 ? '#c9c4b8' : '#bdb8ab', 3 + j * .1, .12 + k * .18, -2.6 + j * .5);
    for (let i = 0; i < 6; i++)
      cyl(g, .055, 2.6, '#5f8fb8', 4.7, .1, -3.1 + i * .13, {n: 8});
    chiem(...noiD(0, -6.8), aD, w, 10.6);
    // xe máy trước cửa
    moto(W3(...noiD(1, 1.6), gy(...noiD(1, 1.6))), aD + 1.2, '#c9cccf');
  }
  { // ngôi nhà lớn lùi hẳn vào trong, tường mái trắng, mái tôn xám trên sân thượng, hiên tôn trước nhà
    const g = nhaSau(-267.3, 301, huong(-.806, -.592), 14.5, 14, 2, '#e2cf96', '', 'bang');
    box(g, 2.6, 2.5, .3, '#6a4a33', 0, 0, 7.1);
    gable(g, 9.6, 9.6, 7.3, 1.1, 'grey', 0, 0, .3, '#c9cbc8');
    add(g, new T.BoxGeometry(14, .08, 4.8), roofM('grey', 13, 4), 0, 2.95, 9.4, {r: [.08, 0, 0]});
    for (const X of [-6.2, 0, 6.2])
      cyl(g, .05, 2.85, '#8b98a8', X, 0, 11.6, {n: 8});
  }
  // kho tôn dọc theo ngõ, mái tôn gỉ cạnh đó, dãy mái tôn xanh xám phía nam nhà lớn
  for (const [x, y, a, w, d, h, k] of [[-273.6, 314.8, .342, 16, 8.8, 3.4, 'grey'], [-262.7, 318, .5, 4.6, 10.4, 2.9, 'red'], [-267.9, 287.4, .535, 20, 5, 2.9, 'grey']]) {
    const g = dat(x, y, a, w, d);
    box(g, w, h, d, k == 'red' ? wall('#cfc6b2') : roofM('grey', w, 4), 0, 0, 0);
    gable(g, w, d, h, Math.min(1.2, d * .13), k, 0, 0, .3, '#9aa0a2');
    chiem(x, y, a, w, d);
  }
  { // gian mái bằng nối cửa hàng với kho
    const [x, y, a, w, d] = [-281.2, 311.6, .342, 3.4, 8.4], g = dat(x, y, a, w, d);
    box(g, w, 3, d, wall('#d6d3c2'), 0, 0, 0);
    box(g, w + .3, .16, d + .3, '#aab3a2', 0, 3, 0);
    chiem(x, y, a, w, d);
  }
  // tấm lợp dựng cạnh tường, gạch xếp chồng
  {
    const g = grp(W3(-293.5, 311.4, gy(-293.5, 311.4)), .55);
    for (let i = 0; i < 6; i++)
      box(g, 1.5, 1, .05, roofM('grey', 2, 1), 0, .02, i * .1, {r: [-.16, 0, 0]});
    for (const [X, n] of [[1.6, 5], [2.9, 6], [4.1, 4]])
      for (let j = 0; j < n; j++)
        box(g, 1.1, .2, .75, j % 2 ? '#b4553b' : '#a34a34', X, j * .21, 0, {c: false});
  }
  // cột điện bê tông rỗng ở góc ngõ và cây si rủ
  const cotRong = (x, y, a, h) => {
    const g = dat(x, y, a);
    for (const s of [-1, 1])
      box(g, .13, h, .3, '#9d9888', s * .22, 0, 0);
    for (let k = 0; k < h; k += .62)
      box(g, .32, .16, .26, '#9d9888', 0, k, 0);
    box(g, 1.9, .1, .1, '#777', 0, h - .35, 0);
    for (const s of [-.8, 0, .8])
      cyl(g, .05, .2, '#6b4a3a', s, h - .25, 0, {n: 6});
    sign(g, .5, .62, '#c5281f', [['CÓ ĐIỆN', .5, .36, .2, '#ffe23a'], ['NGUY HIỂM', .5, .7, .17, '#ffe23a']], 0, 1.75, .17);
    return g.position.clone().add(new T.Vector3(0, h - .1, 0));
  };
  const c0 = cotRong(-296.7, 309.7, huong(-.95, -.3), 8.6), c1 = cotRong(-265.3, 324.6, huong(-.45, .89), 8.2), c2 = cotRong(-237.2, 338.6, huong(-.45, .89), 8.2);
  cay('A', -295.9, 310.8, 9.6, 5);
  cay('A', -291.5, 298, 8.6, 4.2); // cây trước đầu nam cửa hàng
  cay('A', ...vt(27, -1.2), 10.5, 5.6);
  cay('A', ...vt(17.4, -1.4), 8.6, 3.4);
  for (const [s, r] of [[27, .9], [17.4, .7]]) {
    const [x, y] = vt(s, -1.2);
    cyl(dat(x, y, 0), r, .22, '#a39c8c', 0, 0, 0, {n: 14});
  }
  { // dây điện nối vào ngõ
    const v = [], q169 = Pt(169 / 4, 7.6), dau = W3(q169[0], q169[1], gy(q169[0], q169[1]) + 7.5);
    for (const [a, b] of [[dau, c0], [c0, c1], [c1, c2]])
      for (const [o, xuong] of [[-.6, .5], [0, .7], [.6, .6], [.2, 1]]) {
        let t;
        for (let k = 0; k <= 8; k++) {
          const f = k / 8, p = a.clone().lerp(b, f);
          p.x += o;
          p.y -= xuong * 4 * f * (1 - f);
          if (t)
            v.push(...t, ...p.toArray());
          t = p.toArray();
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    scene.add(new T.LineSegments(g, new T.LineBasicMaterial({color: '#2d2f31', transparent: true, opacity: .7})));
  }
}
