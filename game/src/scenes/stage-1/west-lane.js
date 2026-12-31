// Ngõ bê tông phía tây ngã tư Thạch Quảng (nhánh thứ tư), 100 m đầu tính từ đường Hồ Chí Minh.
// Nguồn: ảnh đường phố 8/2025 và 7/2024 (đầu ngõ, cổng nhà hai tầng), 9/2017 (trong ngõ), ảnh vệ tinh 2026 (nhà, sân, tán cây).
// Toạ độ mét như data/stage-1.json. Đất quanh đây phẳng ngang ngã tư.
import * as T from 'three';

const huong = (fx, fy) => Math.atan2(fx, -fy); // góc xoay để mặt trước (+z) nhìn về (fx, fy)
const VUNG = [[24.5, -2422], [24.5, -2436], [23, -2442], [21, -2456], [-20, -2456], [-46, -2456], [-63, -2456], [-63, -2392], [-20, -2392], [12, -2408]];
const trongVung = (x, y) => {
  let c = false;
  for (let i = 0, j = VUNG.length - 1; i < VUNG.length; j = i++) {
    const [a, b] = VUNG[i], [d, e] = VUNG[j];
    if (b > y != e > y && x < (d - a) * (y - b) / (e - b) + a)
      c = !c;
  }
  return c;
};

// tâm x, y; mặt trước nhìn về fx, fy; rộng, sâu
const NHA = {
  quan: [19.5, -2443.7, .436, .9, 5.4, 5],
  haiTang: [-10.5, -2432, .945, -.326, 9.2, 14],
  bep: [-8.4, -2441.6, .945, -.326, 6.4, 8],
  kho: [-7, -2448.4, .945, -.326, 5, 9.5],
  xanh: [-54.6, -2429.4, .05, 1, 13, 6],
  xanhSau: [-51.2, -2437.4, .05, 1, 6.2, 10],
  do: [-58.2, -2443.4, .05, 1, 5.4, 22],
  tram: [-34, -2401, .75, -.66, 4.4, 3]
};

// chạy trước khi đo đất: thay các khối nhà trên bản đồ bằng nhà dựng ở dưới, chừa chỗ không cho cây tự mọc
export function chonNgoTay(canh) {
  const {D, lamX} = canh;
  D.b = D.b.filter(b => !trongVung(b.x, b.y) || b.that);
  for (const [x, y, fx, fy, w, d] of Object.values(NHA))
    D.b.push({x, y, a: huong(fx, fy), w, d, k: 'red', i: 0, r: 99, lam: true});
  canh.lamX = (x, y, p) => lamX(x, y, p) || trongVung(x, y);
}

export function dungNgoTay(canh) {
  const {M, DP, tx, W3, gy, grp, box, add, cyl, wall, roofM, gable, win, palm, moto, geo, TRG, scene, inn} = canh;
  const G = new T.Group(), sc0 = canh.sc;
  scene.add(G);
  canh.sc = G;
  const V = (x, y, z = 0) => W3(x, y, gy(x, y) + z);
  const dat = (x, y, fx, fy, z = .06) => grp(V(x, y, z), huong(fx, fy));
  const nha = k => {
    const [x, y, fx, fy, w, d] = NHA[k], g = dat(x, y, fx, fy);
    box(g, w, 1.2, d, '#8d877b', 0, -1.1, 0);
    return g;
  };
  // mái có đòn nóc chạy dọc chiều sâu nhà
  const maiDoc = (g, w, d, h, cao, k, tg, z = 0) => {
    const q = new T.Group();
    q.position.z = z;
    q.rotation.y = Math.PI / 2;
    g.add(q);
    gable(q, d, w, h, cao, k, 0, 0, .45, tg);
  };
  const SAT = '#8fa39a', trang = '#ece8de';

  // ---- sân và lối vào đổ bê tông
  const be = M('#c4b9a3', {side: T.DoubleSide, map: DP.btong.map, roughness: .95});
  const san = (Q, cao = .07, m = be) => {
    const v = [], u = [], id = [], n = 6, [a, b, c, d] = Q;
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const p = i / n, q = j / n, f = e => (a[e] * (1 - p) + b[e] * p) * (1 - q) + (d[e] * (1 - p) + c[e] * p) * q, x = f(0), y = f(1);
        v.push(x, gy(x, y) + cao, -y);
        u.push(x / 6, y / 6);
        if (i < n && j < n) {
          const s = j * (n + 1) + i;
          id.push(s, s + n + 1, s + 1, s + 1, s + n + 1, s + n + 2);
        }
      }
    geo(v, u, id, m);
  };
  san([[39.4, -2447], [37.4, -2438.6], [23.4, -2432], [22.2, -2438.6]], .05, canh.dM); // hai lề miệng ngõ là đất, không có cỏ
  san([[17.8, -2440.4], [23.4, -2443.2], [27, -2438.6], [18.4, -2433]]); // trước quán
  san([[18.2, -2437], [18.8, -2432.6], [6.5, -2427.4], [6, -2434]]); // lối vào cổng nhà hai tầng
  san([[6.2, -2434], [6.6, -2430.6], [-3.4, -2427.4], [-5, -2438.4]], .06);
  san([[-51.4, -2427], [-51.4, -2413.8], [-46.6, -2413.8], [-46.6, -2427]]); // lối vào nhà mái xanh
  san([[-46.4, -2427], [-51, -2427], [-48, -2450], [-44.4, -2450]], .06);

  // ---- tường rào gạch không trát
  const gach = tx(256, 128, (c, w, h) => {
    c.fillStyle = '#5f5a53';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++)
      for (let i = -1; i < 4; i++) {
        const k = 104 + (i * 29 + j * 47 + 90) % 34;
        c.fillStyle = `rgb(${k + 6},${k},${k - 9})`;
        c.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28);
      }
  }, [1, 1]);
  const gachM = M('#fff', {map: gach, roughness: .95});
  const tuong = (L, h = 1.35, m = gachM) => {
    for (let i = 1; i < L.length; i++) {
      const [a, b] = [L[i - 1], L[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = dat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l, 0);
      const q = new T.BoxGeometry(l + .14, h + .4, .15), u = q.attributes.uv;
      for (let k = 0; k < u.count; k++)
        u.setXY(k, u.getX(k) * (k > 7 ? l : .15) / 1.7, u.getY(k) * (h + .4) / .85);
      add(g, q, m, 0, h / 2 - .2, 0);
    }
  };
  tuong([[18.1, -2440.2], [18, -2437], [12.3, -2434.9], [5.8, -2434.1]]);
  tuong([[6.5, -2430.4], [4.6, -2428.7], [-6.9, -2424], [-17.2, -2420.8], [-32, -2417.4]]);
  tuong([[-51.6, -2416.9], [-55, -2416.3], [-62, -2416.6]], 1.1);
  tuong([[-46.4, -2417.4], [-46.2, -2427], [-43.6, -2450]], 1.5, wall('#dcdad2'));
  // đoạn rào cây khô cạnh nhà mái xanh
  for (let i = 0; i < 5; i++) {
    const g = dat(-33.6 - i * 2.7, -2417.5 + Math.sin(i) * .2, 0, 1, 0);
    cyl(g, .05, 1.2, '#7a6a54', 0, 0, 0, {n: 6});
    for (const y of [.45, .95])
      add(g, new T.CylinderGeometry(.035, .04, 2.8, 5), '#8a7a62', -1.35, y, 0, {r: [0, 0, 1.57 + Math.sin(i * 3 + y) * .06]});
  }

  // cổng hai cánh sắt: nan đứng, có viền
  const canhCong = (g, x, k, w, h, xoay, mau) => {
    const q = new T.Group();
    q.position.set(x, .08, 0);
    q.rotation.y = xoay;
    g.add(q);
    for (const u of [.03, w - .03])
      box(q, .06, h, .05, mau, k * u, 0, 0);
    for (const y of [0, h * .42, h - .06])
      box(q, w, .06, .05, mau, k * w / 2, y, 0);
    const n = Math.round(w / .16);
    for (let i = 1; i < n; i++)
      box(q, .025, h - .05, .025, mau, k * i * w / n, 0, 0, {c: false});
  };

  // ---- nhà hai tầng cuối đoạn thẳng, cổng có mái ngói nhỏ (ảnh 8/2025)
  {
    const g = dat(6.15, -2432.25, .974, .226), t = wall(trang);
    for (const x of [-1.6, 1.6]) {
      box(g, .42, 2.7, .42, t, x, 0, 0);
      box(g, .56, .1, .56, '#d8d2c2', x, 2.1, 0);
    }
    box(g, 3.7, .2, .5, t, 0, 2.6, 0);
    gable(g, 3.7, 1.1, 2.8, .4, 'tile', 0, 0, .14, trang);
    canhCong(g, -1.38, 1, 1.36, 2.15, 0, '#d9dbd6');
    canhCong(g, 1.38, -1, 1.36, 2.15, 0, '#d9dbd6');
    box(g, .8, .42, .03, '#8f2f3a', .55, 1.72, .06);
  }
  {
    const g = nha('haiTang'), [, , , , w, d] = NHA.haiTang, z = d / 2, t = wall(trang), lan = '#f1ede2';
    box(g, w, 7, d - 2, t, 0, 0, -1);
    maiDoc(g, w, d + .2, 7, 2, 'tile', trang);
    box(g, w, .22, 2.2, '#ddd8ca', 0, 3.4, z - 1);
    for (const x of [-w / 2 + .2, -1.5, 1.5, w / 2 - .2]) {
      box(g, .32, 3.4, .32, t, x, 0, z - .2);
      box(g, .28, 3.4, .28, t, x, 3.6, z - .2);
      box(g, .42, .14, .42, lan, x, 3.2, z - .2);
    }
    for (const y of [3.72, 4.42])
      box(g, w, .1, .14, lan, 0, y, z - .14);
    for (let i = 0; i <= 30; i++) // con tiện ban công
      cyl(g, .05, .62, lan, -w / 2 + .2 + i * (w - .4) / 30, 3.8, z - .14, {n: 6, r1: .035});
    for (const y of [0, 3.6]) {
      box(g, 1.7, 2.5, .08, '#6b4a33', 0, y + .05, z - 1.98);
      for (const x of [-3, 3])
        win(g, 1.5, 1.5, x, y + 1, z - 1.96, '#6b4a33');
    }
    box(g, w + .4, .16, 1.4, '#a59e90', 0, 0, z + .4);
    for (const k of [-1, 1]) { // cửa sổ hai bên hông
      const q = new T.Group();
      q.position.x = k * w / 2;
      q.rotation.y = k * Math.PI / 2;
      g.add(q);
      for (const x of [-3.4, .4, 4.2])
        for (const y of k > 0 ? [4.5] : [1, 4.5])
          win(q, 1.2, 1.4, x, y, .03, '#6b4a33');
    }
    // gian phụ mái đỏ phía ngõ
    box(g, 2.8, 2.9, 7, wall('#d9d2c2'), w / 2 + 1.4, 0, 1.4);
    add(g, new T.BoxGeometry(3.4, .09, 7.6), roofM('red', 8, 4), w / 2 + 1.5, 3.1, 1.4, {r: [0, 0, -.13]});
    box(g, 1, 2.1, .06, '#4f8a72', w / 2 + 1.4, 0, 4.93);
  }
  for (const k of ['bep', 'kho']) {
    const g = nha(k), [, , , , w, d] = NHA[k];
    box(g, w, 2.8, d, wall('#c2b59c'), 0, 0, 0);
    maiDoc(g, w, d, 2.8, 1.5, 'tile', '#c2b59c');
    box(g, .95, 2, .06, '#6b4a33', 0, 0, d / 2 + .02);
    win(g, 1, 1, w / 2 - 1.2, 1, d / 2 + .02, '#6b4a33');
  }

  // ---- quán nhỏ đầu ngõ: tường trắng, cửa sắt xếp xanh, mái tôn che ra sát ngõ
  {
    const g = nha('quan'), [, , , , w, d] = NHA.quan, z = d / 2, xanh = '#3f7a5c';
    box(g, w, 3.1, d, wall('#d9d7cf'), 0, 0, 0);
    gable(g, w, d, 3.1, 1, 'red', 0, 0, .3, '#d9d7cf');
    for (const x of [-1.35, 1.35]) {
      box(g, 1.9, 2.3, .05, canh.DP.phong.home, x, 0, z + .01);
      for (let i = 0; i <= 12; i++)
        box(g, .06, 2.25, .06, xanh, x - .95 + i * 1.9 / 12, 0, z + .07, {c: false});
      for (const y of [.4, 1.2, 2.2])
        box(g, 1.9, .06, .05, xanh, x, y, z + .09, {c: false});
      for (const k of [-.45, .45])
        box(g, .2, .2, .04, '#5f5a50', x + k, 2.62, z + .02);
    }
    add(g, new T.BoxGeometry(w + .6, .08, 4.1), roofM('grey', w, 4), 0, 2.95, z + 2, {r: [.07, 0, 0]});
    box(g, w + .6, .3, .06, '#8a3f3a', 0, 2.62, z + 4.02);
    for (const x of [-w / 2, 0, w / 2])
      cyl(g, .045, 2.7, '#8a8d8f', x, 0, z + 3.9, {n: 8});
    // chữ trên hai tấm biển bị cây che trong ảnh nên chỉ để mảng màu
    box(g, 2.2, .8, .06, '#c98d84', -1.3, 2.15, z + 4.08);
    box(g, 1, .3, .07, '#e2d3cc', -1.2, 2.4, z + 4.09);
    const b = dat(17.2, -2434.9, .95, -.3); // biển hồng đứng cạnh lối đi
    box(b, 1, 1.45, .06, '#c98fae', 0, .15, 0);
    box(b, .6, .16, .07, '#5a2f4a', -.05, 1.15, 0);
    box(b, .55, .5, .07, '#e8d7e2', 0, .35, 0);
  }
  moto(V(20.6, -2438.6, .08), .9, '#2b3f66');
  moto(V(22.2, -2439.6, .08), 1.1, '#3a3d42');
  { // biển nhường đường, quay mặt cho người từ ngõ đi ra
    const g = dat(30.2, -2441.9, -.9, .44);
    cyl(g, .045, 2.9, '#c9c4ba', 0, 0, 0, {n: 8});
    for (let i = 0; i < 4; i++)
      cyl(g, .05, .3, '#b9372f', 0, .3 + i * .62, 0, {n: 8});
    for (const [r, c, z] of [[.52, '#8f8f8a', .05], [.5, '#c22a24', .062], [.33, '#e8b52c', .075]])
      add(g, new T.CylinderGeometry(r, r, .015, 3), c, 0, 2.62, z, {r: [Math.PI / 2, Math.PI, 0]});
  }

  // ---- nhà mái tôn xanh phía tây và cổng sắt ở mét thứ 100
  {
    const g = dat(-49.2, -2416.9, 0, 1), tru = wall('#8d8278');
    for (const x of [-2, 2]) {
      box(g, .5, 1.75, .5, tru, x, 0, 0);
      box(g, .66, .1, .66, '#7d736a', x, 1.75, 0);
      add(g, new T.SphereGeometry(.24, 12, 9), '#6f655d', x, 2.05, 0);
    }
    canhCong(g, -1.72, 1, 1.7, 1.75, 0, SAT);
    canhCong(g, 1.72, -1, 1.7, 1.75, 1.1, SAT);
  }
  {
    const g = nha('xanh'), [, , , , w, d] = NHA.xanh, z = d / 2, t = wall('#9cc3d6');
    box(g, w, 3.3, d, t, 0, 0, 0);
    gable(g, w, d, 3.3, 1.1, 'green', 0, 0, .4, '#9cc3d6');
    add(g, new T.BoxGeometry(w, .08, 2.3), roofM('red', w, 4), 0, 3, z + 1.05, {r: [.08, 0, 0]});
    for (const x of [-w / 2 + .3, -2.4, 2.4, w / 2 - .3]) {
      cyl(g, .13, 2.9, '#e2b23c', x, 0, z + 1.9, {n: 12});
      box(g, .36, .14, .36, '#4f86a8', x, 2.76, z + 1.9);
    }
    box(g, w, .14, 2.4, '#a8604c', 0, 0, z + 1.1);
    box(g, 1.7, 2.3, .07, '#7a3c2c', 0, .12, z + .03);
    for (const x of [-4.2, 4.2])
      win(g, 1.4, 1.4, x, 1.1, z + .03, '#7a3c2c');
    const s = nha('xanhSau'), r = nha('do');
    box(s, 6.2, 3.1, 10, t, 0, 0, 0);
    maiDoc(s, 6.2, 10, 3.1, 1, 'green', '#9cc3d6');
    box(r, 5.4, 2.9, 22, wall('#d9cfb8'), 0, 0, 0);
    maiDoc(r, 5.4, 22, 2.9, 1.2, 'red', '#d9cfb8');
  }

  // ---- cột phát sóng dây néo và nhà trạm sơn xanh
  {
    const g = nha('tram'), [, , , , w, d] = NHA.tram;
    box(g, w, 3, d, wall('#3f9a80'), 0, 0, 0);
    box(g, w + .7, .2, d + .7, '#4aa88d', 0, 3, 0);
    box(g, .9, 2.05, .06, '#2f6f78', -w / 2 + .9, 0, d / 2 + .02);
    const X = -32, Y = -2398, CAO = 55, DOT = 10, h = CAO / DOT, RO = .62, c = dat(X, Y, 0, 1, 0);
    box(c, 1.6, .5, 1.6, '#a59e90', 0, -.2, 0);
    const luoi = tx(64, 512, (k, W, H) => {
      k.clearRect(0, 0, W, H);
      k.strokeStyle = '#fff';
      k.lineWidth = 9;
      k.strokeRect(3, 0, W - 6, H);
      k.lineWidth = 6;
      k.beginPath();
      for (let i = 0; i < 8; i++) {
        k.moveTo(i % 2 ? W : 0, i * H / 8);
        k.lineTo(i % 2 ? 0 : W, (i + 1) * H / 8);
        k.moveTo(0, i * H / 8);
        k.lineTo(W, i * H / 8);
      }
      k.stroke();
    }, [1, 1]);
    const mau = ['#b8372f', '#dcdcd8'].map(m => M(m, {map: luoi, alphaTest: .35, side: T.DoubleSide, roughness: .6}));
    for (let i = 0; i < DOT; i++)
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI * 2 / 3, r = RO * .289;
        add(c, new T.PlaneGeometry(RO, h), mau[i % 2], Math.sin(a) * r, .3 + (i + .5) * h, Math.cos(a) * r, {r: [0, a, 0]});
      }
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI * 2 / 3 + .5;
      cyl(c, .03, 3, '#b9bdbe', Math.sin(a) * .8, CAO - 3.4, Math.cos(a) * .8, {n: 6});
      box(c, .3, 2, .16, '#e6e7e4', Math.sin(a) * .95, CAO - 3, Math.cos(a) * .95);
      add(c, new T.BoxGeometry(.05, .05, .9), '#9a9da0', Math.sin(a) * .45, CAO - 2, Math.cos(a) * .45, {r: [0, a, 0]});
    }
    // dây néo xuống ba bệ bê tông
    for (const [x, y] of [[-43.2, -2408.9], [-19.6, -2412.5], [-33, -2380.5]]) {
      const b = dat(x, y, X - x, Y - y, 0);
      box(b, 2.2, .16, 1.7, '#cfcabd', 0, 0, 0);
      box(b, .5, .45, .5, '#bdb6a6', 0, 0, 0);
      const xa = Math.hypot(X - x, Y - y);
      for (const z of [14, 27, 40, 53]) {
        const l = Math.hypot(xa, z - .4);
        add(b, new T.CylinderGeometry(.014, .014, l, 4), '#8d9194', 0, (z + .4) / 2, xa / 2, {r: [Math.atan2(xa, z - .4), 0, 0], c: false});
      }
    }
  }

  // ---- cột điện bê tông và dây chạy dọc ngõ
  {
    const C = [[32.6, -2435.6], [8.2, -2424.9], [-13.4, -2421.5], [-36.5, -2417], [-59.6, -2416]], CAO = 7.4;
    C.forEach(([x, y], i) => {
      const g = dat(x, y, 1, 0, 0);
      cyl(g, .15, CAO, '#a5a29a', 0, 0, 0, {r1: .1});
      box(g, 1.1, .08, .08, '#77797a', 0, CAO - .5, 0);
      if (i == 3)
        box(g, .45, .7, .25, '#d6d8d4', 0, 2.4, .2);
    });
    const v = [];
    for (let i = 1; i < C.length; i++)
      for (const [e, o] of [[-.5, 0], [0, .05], [.5, 0], [0, -.55]]) {
        let cu;
        for (let k = 0; k <= 10; k++) {
          const f = k / 10, p = V(C[i - 1][0] + (C[i][0] - C[i - 1][0]) * f, C[i - 1][1] + (C[i][1] - C[i - 1][1]) * f + e, CAO - .42 + o - 2 * f * (1 - f)).toArray();
          if (cu)
            v.push(...cu, ...p);
          cu = p;
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    G.add(new T.LineSegments(g, new T.LineBasicMaterial({color: '#2d2f31', transparent: true, opacity: .75})));
  }

  // ---- cây
  const cay = (ty, x, y, h, r) => TRG(ty, x, y, gy(x, y) - .06, h, r);
  const lech = (i, k = 1) => (Math.abs(Math.sin(i * 12.9898 * k) * 43758.5453) % 1) - .5;
  for (const [x, y, h, r] of [
    [2, -2428.9, 10.5, 3.6], [14.4, -2440, 9, 3.4], [9.4, -2439.4, 10, 3.8], [14, -2448.5, 10, 4.4], [4.4, -2444, 9, 3.8], [19, -2452, 10, 4.4], [2, -2452, 9.5, 4], // vườn sau quán
    [-22, -2428, 7, 2.8], [-26, -2436, 8, 3.4], [-31, -2441, 9, 4], [-28, -2449, 9.5, 4.2], [-38.6, -2420.6, 9.5, 2.8], [-41.6, -2423, 8, 2.6], [-37, -2429, 9, 3.8], [-40, -2437, 9.5, 4], [-37, -2447, 10, 4.4],
    [21, -2407, 9, 4], [10, -2407, 6, 2.2], [-2.4, -2416.8, 6, 2.2], [18, -2415.5, 6.5, 2.4], [-24, -2396, 7, 3], [-60.5, -2422, 7, 2.6]
  ])
    cay('A', x, y, h, r);
  for (const [x, y, h] of [[7.5, -2449.6, 7.2], [16.6, -2445.8, 7.8]]) // dừa
    palm(V(x, y), h, 14, 3.3);
  for (const [x, y, h] of [ // chuối
    [9.6, -2424, 2.6], [5, -2420.4, 3], [-9.4, -2414.8, 2.6], [-13, -2411.6, 3], [-12.6, -2425.2, 3], [-16, -2424.4, 2.6], [-20.2, -2422.6, 3.2], [-24.6, -2421.8, 2.8], [-29, -2420.4, 3], [-56.4, -2419.6, 3], [-59, -2420.4, 2.7]
  ])
    palm(V(x, y), h, 8, 2.5);
  const doc = [[20, -2433.2], [-5.9, -2421.5], [-16.3, -2418.3], [-31.5, -2414.5], [-42.6, -2413.3]]; // tim ngõ
  let n = 0;
  for (let i = 1; i < doc.length; i++) {
    const [a, b] = [doc[i - 1], doc[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l;
    for (let s = 0; s < l; s += 1.05, n++) {
      const x = a[0] + u * s, y = a[1] + v * s, bac = 2.6 + lech(n) * .5, nam = 2 + lech(n, 2) * .3;
      if (x > -19) // hàng rào cây phía bắc
        cay('S', x + v * bac, y - u * bac, 1.15 + lech(n, 3) * .5, .75);
      if (x < 3 && x > -34 && n % 2) // bụi thấp sát chân tường phía nam
        cay('S', x - v * nam, y + u * nam, .7 + lech(n, 4) * .4, .42);
      cay('G', x + v * (1.9 + lech(n, 5) * .4), y - u * (1.9 + lech(n, 5) * .4), .4, .5);
      if (x < 4)
        cay('G', x - v * 1.9, y + u * 1.9, .35, .45);
    }
  }
  for (let y = -2394; y > -2421; y -= 1.9) // ruộng mía, ngô phía bắc ngõ
    for (let x = -13; x < 16; x += 1.9) {
      const ngo = -2424.3 - (x) * .45; // tim ngõ tại x
      n++;
      if (y > ngo + 6.5 && trongVung(x, y) && Math.hypot(x - 10, y + 2407) > 2.5)
        cay('M', x + lech(n), y + lech(n, 2), 2 + lech(n, 3) * .6, 1.3);
    }
  for (let i = 0; i < 28; i++) { // khóm tre dày phía bắc
    const x = -61.5 + (i % 7) * 2.6 + lech(i + 5) * 1.4, y = -2409 + (i / 7 | 0) * 3.8 + lech(i + 5, 2) * 1.4;
    if (Math.hypot(x + 43.2, y + 2408.9) > 2.5)
      cay('T', x, y, 9.5 + lech(i + 5, 3) * 3, 2.5);
  }
  for (let i = 0; i < 90; i++) { // dong riềng, bụi thấp trong vườn
    const x = -14 + lech(i + 9) * 60, y = -2438 - lech(i + 9, 2) * 24, gan = Object.values(NHA).some(q => Math.hypot(x - q[0], y - q[1]) < Math.max(q[4], q[5]) / 2 + 1.5);
    if (!gan && !(x > -6 && y > -2439) && x < 15)
      cay('S', x, y, .9 + lech(i, 3) * .5, .7);
  }
  for (let i = 0; i < 130; i++) { // cỏ dại quanh trạm phát sóng
    const x = -29.5 + lech(i + 3) * 31, y = -2404 + lech(i + 3, 2) * 20, ngo = x > -16.3 ? -2418.5 : x > -31.5 ? -2418.3 - (x + 16.3) * .25 : -2414.3;
    if (y > ngo + 2.6 && Math.hypot(x + 34, y + 2401) > 3.4)
      cay('G', x, y, .5 + lech(i, 3) * .5, .8);
  }
  for (const [x, y] of [[29.4, -2443], [27.8, -2442.7], [26.2, -2442.5], [24.8, -2441.6]]) // bụi cây sát hông nhà cao tầng
    cay('S', x, y, 1.5, .8);
  canh.sc = sc0;
}
