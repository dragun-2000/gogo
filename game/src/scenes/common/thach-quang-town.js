// Khu phố ngã tư Thạch Quảng; cảnh 1 và cảnh 3 dùng chung, phần khác nhau nằm trong tuyPho
import * as T from 'three';
import {hoaTiet} from './textures.js';
import {cauQuangCong} from './quang-cong-bridge.js';
import {CAY_NVH, nhaVanHoa} from './culture-house.js';


export function phoThachQuang(canh) {
  const {HG, dens, tuyPho, strip, dM, aM, grp, st, WE, box, wall, inn, shM, win, M, add, rr, cyl, dark, wheel, goods, fr, stool, roofM, sign, gable, glass, EA, moto, banTai, DP, tx, chau, xy, umb, stall, flag, pole} = canh;

  canh.sc = HG;
  // Đường nhánh vào trường mầm non: phễu mở ra ở ngã tư rồi hẹp dần, hai mép đọc trên ảnh vệ tinh 6/2026 (toạ độ quanh ngã tư)
  if (tuyPho.duongNhanh)
    strip(dens([[-2, 8.2], [14, 2.3], [30, -3.6], [58.5, -15.7], [73, -22.4], [84, -28]]), 10.5, dM, .012);
  {
    const s = new T.Shape([
      [5.9, 13.5], [15.2, 10], [25.4, 5.6], [33.5, -.6], [45, -6], [60, -12.6], [74.4, -19.2], [85.3, -24.3],
      [82.3, -31], [71.6, -25.8], [57, -19.2], [28.5, -7.1], [12.6, -1.3], [7.6, .4], [4.6, -2.6], [1.6, -10.4]
    ].map(p => new T.Vector2(...p))), g = new T.ShapeGeometry(s);
    g.rotateX(-Math.PI / 2);
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++)
      u.setXY(i, u.getX(i) / 6, u.getY(i) / 6);
    const e = new T.Mesh(g, tuyPho.matSan);
    e.position.y = .045;
    e.receiveShadow = true;
    canh.sc.add(e);
  }

  {
    const pad = (q, m, y) => {
      const g = new T.ShapeGeometry(new T.Shape(q.map(p => new T.Vector2(...p))));
      g.rotateX(-Math.PI / 2);
      const u = g.attributes.uv;
      for (let i = 0; i < u.count; i++)
        u.setXY(i, u.getX(i) / 6, u.getY(i) / 6);
      const e = new T.Mesh(g, m);
      e.position.y = y;
      e.receiveShadow = true;
      canh.sc.add(e);
    };
    pad([[4, 8], [24, 2], [60, -13], [62, -8], [38, 9], [20, 18], [18, 30], [10, 34], [7, 28]], dM, .02);
    pad([[7, 8], [15, 4.5], [34, -2], [35, 3], [20, 14], [14, 20], [8, 18]], tuyPho.matSan, .034);
    pad([[7, -1], [24, -7.5], [24, -14], [6, -32], [2, -30]], dM, .016);
  }

  const RC = -1.75;

  // ---- vỉa hè phía tây: gạch bông trước cửa hàng, nối liền tới lề đất
  const gachT = tx(256, 256, (c, w, h) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = (i + j) % 2 ? '#a89a86' : '#8d8274';
        c.fillRect(i * 64, j * 64, 64, 64);
        c.strokeStyle = 'rgba(70,58,46,.55)';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(i * 64 + 32, j * 64 + 32, 17, 0, 7);
        c.stroke();
        c.strokeStyle = 'rgba(52,46,40,.6)';
        c.lineWidth = 2;
        c.strokeRect(i * 64, j * 64, 64, 64);
      }
  }, [1, 1]);
  const gachM = M('#fff', {map: gachT, roughness: .8, side: T.DoubleSide});
  const lat = (s0, s1, t0, t1, m, y, k) => {
    const v = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]], g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v.flatMap(([s, t]) => st(s, t, y).toArray()), 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(v.flatMap(([s, t]) => [s / k, t / k]), 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.computeVertexNormals();
    const e = new T.Mesh(g, m), n = g.attributes.normal;
    for (let i = 0; i < 4; i++)
      n.setXYZ(i, 0, 1, 0);
    e.receiveShadow = true;
    canh.sc.add(e);
  };
  lat(-22.3, 5.8, -7.4, -11.4, gachM, .05, 1.6);
  lat(-22.3, 5.8, -7.25, -7.4, M('#8f8a80'), .055, 1);

  // nhà cao tầng: tầng trệt ốp đá đen, cửa kính tối, cửa cuốn kéo nửa
  {
    const g = grp(st(-2.2, -11.2), WE), w = 15.4, H = 13.4,
      da = M('#1d1f21', {roughness: .22, metalness: .15}), kd = M('#10161a', {roughness: .06, metalness: .35, envMapIntensity: 1.5}),
      cuonD = M('#8b8e90', {map: shM.map, normalMap: shM.normalMap, roughness: .55, metalness: .25});
    box(g, w, H, 12, wall('#e9e8e4'), 0, 0, -6);
    box(g, w + .8, .35, 12.8, '#5b5b5d', 0, H, -6);
    box(g, w, 4.75, .1, da, 0, 0, .02);
    for (const x of[-7.45, -2.55, 2.55, 7.45])
      box(g, .5, 4.75, .5, da, x, 0, .1);
    for (const x of[-5, 0, 5]) {
      box(g, 4.4, 2.7, .1, kd, x, .12, .08);
      box(g, 4.4, 1.35, .14, cuonD, x, 2.8, .1);
      for (const k of[-2.2, -.05, 2.1])
        box(g, .07, 2.7, .06, '#4d5154', x + k, .12, .15);
      box(g, 4.4, .07, .06, '#4d5154', x, 2.1, .15);
      for (const k of[-.2, .12])
        box(g, .035, .6, .05, DP.inox, x + k, .95, .19);
    }
    for (let i = 0; i < 3; i++)
      box(g, .12, 8.2, .16, '#55565a', 3.1 + i * .45, 5.1, .08);
    box(g, 2.6, 8.4, .14, '#6b6765', -3.5, 5, .05);
    for (const y of[6.2, 10.1]) {
      win(g, 2.9, 2.5, .6, y, .08);
      win(g, 2.5, 2.1, 6, y, .08);
    }
    for (const y of[5.1, 9.3]) {
      box(g, 3.4, .45, 1.7, '#efeeea', -6.1, y, .85);
      box(g, 3.4, .95, .06, M('#7fb0c4', {transparent: true, opacity: .45, roughness: .1}), -6.1, y + .45, 1.66);
      box(g, 2.6, 2.6, .1, '#7a3c22', -6.1, y + .5, .06);
      for (let i = 0; i < 7; i++)
        add(g, new T.IcosahedronGeometry(rr(.18, .34), 1), '#4b7434', -7.4 + i * .45, y + .65, 1.45);
    }
    box(g, w + .3, .3, 2.1, '#2a2c2e', 0, 4.6, 1.05);
    box(g, w + .3, .08, 2.16, '#8f9294', 0, 4.9, 1.05);
    for (const x of[-6.2, 1.2]) {
      chau(g, x, 1.5, 1.3);
    }
    const hong = new T.Group(); // hông phía bắc nhìn ra ngõ
    hong.position.x = w / 2;
    hong.rotation.y = Math.PI / 2;
    g.add(hong);
    for (const y of [5.4, 9.4])
      for (const x of [2.2, 6, 9.8]) {
        win(hong, 1.4, 2, x, y, .04, '#4a4644');
        box(hong, 1.9, .14, .3, '#5b5b5d', x, y + 2.2, .12);
      }
  }

  {
    const g = grp(st(-1.2, -8.1), WE);
    g.add(banTai('#eef0f0'));
  }

  {
    const g = grp(st(3.2, -8.6), WE);
    box(g, 2.6, .1, 1.1, '#8b7a63', 0, .75, 0);
    goods(g, 2.4, 1, .85, 90, fr);
    for (const z of[.5, -.5])
      wheel(g, 0, z, .38);
    stool(st(1.4, -7.6));
    stool(st(5.1, -7.8));
  }

  // ---- nhà thuốc + mái che, s -22.6..-10, sát nhà văn hóa
  {
    const g = grp(st(-16.3, -11), WE), w = 12.6;
    add(g, new T.BoxGeometry(w, .12, 7), roofM('grey', w, 7), 0, 3.75, -1.2, {r: [.07, 0, 0]});
    box(g, w + .2, .34, .1, '#3b2c24', 0, 3.42, 2.3);
    for (const x of[-3.4, -.4]) // đèn lồng đỏ
      add(g, new T.SphereGeometry(.24, 14, 10), '#c22a22', x, 3.05, 1.9).scale.set(1, .85, 1);
    for (let i = 0; i < 3; i++) { // kệ hàng
      box(g, 2.2, .05, .5, '#c9ccca', -.2, .5 + i * .6, -1.1);
      goods(g, 2, .3, .56 + i * .6, 14, fr, -.2, -1.1);
    }
    box(g, 1.3, 3.4, .5, wall('#d3bd84'), -5.6, 0, 1.4); // trụ ốp gạch vàng sát nhà văn hóa
    for (const x of[-2, 2])
      box(g, .3, 3.7, .3, wall('#d8c595'), x, 0, 1.4);
    box(g, w, 3.5, .2, wall('#b9b29f'), 0, 0, -4.6);
    box(g, 6.6, 3.2, .1, inn, 2.8, 0, -1);
    box(g, w, .1, 6, gachM, 0, 0, -1.5);
    sign(
      g, 8.2, 1.6, '#4a2419',
      [['PHÒNG CHẨN TRỊ Y HỌC CỔ TRUYỀN', .42, .24, .2, '#e7b64a'], ['HỒNG QUANG ĐƯỜNG', .42, .62, .42, '#f0c14b']],
      2.4, 3.5, 2.35, {b: '#c9963a'}
    );
    sign(g, 1.1, 2, '#4a2419', [['HỒNG', .5, .42, .16, '#f0c14b'], ['QUANG', .5, .62, .16, '#f0c14b']], 5.7, 1.4, 2.1, {b: '#c9963a'});
    box(g, 2.4, .9, 1, '#3f78a8', -3.6, 0, -.6);
    goods(g, 2, .7, .95, 30, fr, -3.6, -.6);
  }

  // ---- quán ăn phía bắc s 12..30
  {
    const g = grp(st(21, -10), WE), w = 17;
    box(g, w, 3.9, 4.2, wall('#dfb23c'), 0, 0, -2.1);
    box(g, 9, 3.9, 11, wall('#dfb23c'), 4, 0, -5.5);
    { // nhà hai tầng trát xi măng phía sau: hông chạy dọc theo ngõ phía tây nên xoay lệch với mặt đường
      const q = new T.Group(), r = 8.2, sau = 10.5, xm = wall('#a39f96');
      q.position.set(-8.3, 0, -3.9);
      q.rotation.y = -.31;
      g.add(q);
      box(q, r, 7, sau, xm, r / 2, 0, -sau / 2);
      const m = new T.Group();
      m.position.set(r / 2, 0, -sau / 2);
      m.rotation.y = Math.PI / 2;
      q.add(m);
      gable(m, sau, r, 7, 1.9, 'tile', 0, 0, .45, '#d8a04a');
      const h = new T.Group(); // hông nhìn ra ngõ
      h.rotation.y = -Math.PI / 2;
      q.add(h);
      for (const x of [-2.2, -5.2, -8.6]) {
        win(h, 1.1, 1.4, x, 4.5, .03, '#e8e6de');
        box(h, 1.5, .1, .5, '#c9954a', x, 6.15, .25);
      }
    }
    box(g, 7.6, 2, 6, '#3f6a62', 4, 3.9, -6);
    box(g, w - .5, 3, .1, inn, 0, 0, .03);
    for (const x of[-8.2, -4.4, 0, 4.3, 8.2])
      box(g, .35, 3.2, .3, '#dba528', x, 0, .1);
    box(g, 3.2, 2.9, .1, '#d9a82e', -6.3, 0, .12);
    win(g, 1.1, 1.4, -6, 4.8, -2.42);
    add(g, new T.BoxGeometry(w, .1, 2.6), roofM('green', w, 3), 0, 3.3, 1.2, {r: [.1, 0, 0]});
    for (const x of[-8.3, -2.8, 2.8, 8.3])
      cyl(g, .05, 3.2, '#8a8d8f', x, 0, 2.35);
    const y = 3.5;
    sign(g, 4.1, 2.5, '#e6ebea', [['MIỄN PHÍ SHIP HÀNG', .5, .55, .2, '#235a93']], -6.6, y, .5, {b: '#c9ccc8'});
    sign(g, 7, 2.9, '#e9edea', [['BẾP ĐẬU', .5, .2, .2, '#2f8a5b'], ['CHÁO DINH DƯỠNG', .5, .5, .19, '#c0392b'], ['SỮA HẠT · TRÀ SỮA', .5, .8, .17, '#cfa631']], -.9, y, .6, {b: '#d8b23b'});
    sign(g, 3, 2.9, '#e7ebe6', [['BÚN', .5, .32, .3, '#ddb53c', '#a98318'], ['CHẢ', .5, .68, .3, '#ddb53c', '#a98318']], 4.2, y, .6, {b: '#d8b23b'});
    sign(g, 2.8, 2.7, '#e7ebe6', [['CHÁO', .5, .32, .3, '#ddb53c', '#a98318'], ['LÒNG', .5, .68, .3, '#ddb53c', '#a98318']], 7.2, y, .6, {b: '#d8b23b'});
    sign(g, 1.5, 2, '#1f7a4c', [['CHÁO', .5, .22, .17, '#fff'], ['DINH DƯỠNG', .5, .48, .15, '#f4e08a'], ['SỮA HẠT', .5, .74, .14, '#fff']], -3.3, 0, 3, {ry: .3});
    sign(g, .8, 2.3, '#f3efe8', [['TÓC', .5, .24, .15, '#c0282d'], ['NAM', .5, .5, .15, '#234f8a'], ['NỮ', .5, .76, .15, '#c0282d']], -5.1, 1.5, 2.6, {b: '#c0282d', px: 256});
    for (const [x, z] of[[2.2, 3], [3, 3.5], [5.6, 3.1], [6.3, 3.6]])
      stool(g.localToWorld(new T.Vector3(x, 0, z)), '#b3262b');
    for (let i = 0; i < 5; i++)
      box(g, .9, rr(.8, 1.7), .6, ['#5c7f86', '#8a5b3c', '#3e6b57', '#b7b2a6'][i % 4], -2 + i * 2, 0, 1.2);
    add(g, new T.CylinderGeometry(.55, .55, 1.5, 20), DP.inox, -9.4, 1.2, -2, {r: [0, 0, 1.57]});
    for (const x of[-.5, .5])
      for (const z of[-.35, .35])
        box(g, .07, .75, .07, '#6d7174', -9.4 + x, 0, -2 + z);
  }

  {
    const g = grp(st(37, -10), WE);
    box(g, 12, 3.6, 9, wall('#e0c987'), 0, 0, -5);
    gable(g, 12, 9, 3.6, 1.8, 'tile', 0, -5);
    const s = new T.Shape([[-2.2, 0], [2.2, 0], [2.2, .8], [1.2, 1], [0, 2], [-1.2, 1], [-2.2, .8]].map(p => new T.Vector2(...p)));
    add(g, new T.ExtrudeGeometry(s, {depth: .25, bevelEnabled: false}), '#b96f4a', -1, 3.4, -.5);
    add(g, new T.BoxGeometry(12, .1, 3.6), roofM('red', 12, 4), 0, 3.1, 1.2, {r: [.12, 0, 0]});
    for (const x of[-5.8, 0, 5.8])
      cyl(g, .07, 3, '#6d6a63', x, 0, 2.8);
    box(g, 2, 1.9, 4.2, '#5c6a70', -2.5, .5, 0);
    box(g, 2, 1.5, 1.3, '#3e566b', -2.5, .5, 2.6);
    box(g, 1.7, .6, .05, glass, -2.5, 1.3, 3.27);
    for (const x of[-3.4, -1.6])
      for (const z of[-1.3, 2.3])
        add(g, new T.CylinderGeometry(.42, .42, .25, 16), dark, x, .42, z, {r: [0, 0, Math.PI / 2]});
  }

  // ---- đông: tạp hóa Bản Nhân, đúng góc ngã tư, hông nhà chạy dọc đường nhánh
  {
    const g = grp(xy(7.9, -3.8), Math.atan2(-.93, -.37)), w = 7.4;
    box(g, w, 3.6, 8, wall('#cfd4d2'), 0, 0, -4);
    box(g, 4.6, 2.9, .1, inn, .35, 0, .02);
    gable(g, w, 8, 3.6, 1.4, 'tile', 0, -4);
    add(g, new T.BoxGeometry(w + 1, .1, 3.2), roofM('grey', w, 3), 0, 3.15, 1.3, {r: [.06, 0, 0]});
    for (const x of[-4, 4])
      cyl(g, .05, 3.1, '#8a8d8f', x, 0, 2.7);
    sign(
      g, w + .8, 1.75, '#cdb02c',
      [
        ['CỬA HÀNG TẠP HÓA', .52, .22, .2, '#fff'], ['BẢN NHÂN', .52, .6, .44, '#fff', '#b08f1a'],
        ['LẠC VIỆT', .15, .5, .2, '#f4f4ee', '#8d8d80']
      ],
      0, 3.2, 2.75, {st: 1, b: '#b79a22'}
    );
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++)
        box(g, .42, .32, .42, '#dfae24', 1.1 + j * .44 - .4, .1 + i * .34, -.1 + .4);
    box(g, 2.3, .35, 1.1, '#6f6a60', -1.2, .15, 1.6);
    goods(g, 2.1, .9, .55, 60, ['#e5e3da', '#9db07a', '#d8c9a0', '#b3d0d8'], -1.2, 1.6);
    box(g, 2.4, .7, .8, '#9a9388', 2, .05, 1.7);
    for (let i = 0; i < 14; i++)
      box(g, .3, .2, .3, ['#b83b35', '#e0d9c8', '#2f7d57', '#d8a92f'][i % 4], .95 + (i % 7) * .33, .78, 1.5 + (i / 7 | 0) * .35);
    for (let i = 0; i < 4; i++)
      box(g, .5, .4, .45, '#5f6365', -1.6, i * .42, .35);
    add(g, new T.SphereGeometry(.4, 12, 8), '#b5404a', -3.1, .25, 1.7).scale.set(1.3, .6, .8);
    box(g, w + 1.4, .1, 4, '#8a8171', 0, -.02, 1.9);
    for (let i = 0; i < 5; i++) {
      chau(g, 4.4 + i * .45, 2.4 + (i % 2) * .5, 1.05 + (i % 3) * .2);
    }
  }

  // quán dưới tán cây s -5.5..-22
  {
    const g = grp(st(-13.2, 11), EA), w = 11;
    box(g, w, 3, 3, wall('#8f8a78'), 0, 0, -1.5);
    box(g, w - 1, 2.5, .1, inn, 0, 0, .03);
    add(g, new T.BoxGeometry(w, .1, 4.5), roofM('grey', w, 4), 0, 2.95, 1.5, {r: [.08, 0, 0]});
    for (const x of[-5.3, 0, 5.3])
      cyl(g, .06, 2.8, '#6d6a63', x, 0, 3.4);
    sign(g, 5, 1.1, '#4d7f86', [['CHUYÊN ...', .5, .5, .4, '#e8efef']], 1, 3.05, 2.2);
    box(g, 2.2, .06, .9, '#d8d4c4', -2.6, .74, 3);
    for (const x of[-3.5, -1.7])
      box(g, .06, .74, .7, '#999', x, 0, 3);
    for (const [x, z] of[[-3.7, 2.4], [-3.8, 3.7], [-1.4, 2.4], [-1.3, 3.6]]) {
      box(g, .42, .05, .42, '#3f8f86', x, .42, z);
      box(g, .42, .5, .05, '#3f8f86', x, .45, z + .2);
      for (const a of[-.17, .17])
        for (const b of[-.17, .17])
          box(g, .04, .42, .04, '#3f8f86', x + a, 0, z + b);
    }
    if (canh.chg != 1) { // cảnh 1 dựng dãy nhà ở đây theo data/street-fronts.js
    const q = grp(st(-21.4, 10.5), EA);
    box(q, 4, 2.6, 4, '#6a5b48', 0, 0, -2);
    add(q, new T.BoxGeometry(4.6, .1, 5), roofM('grey', 4, 4), 0, 2.7, -1.2, {r: [.1, 0, 0]});
    box(q, 3, 1.5, .4, '#d3622a', -.4, .4, .5, {r: [.1, 0, 0]});
    sign(q, 2, 1.1, '#5f87a8', [['SỬA CHỮA', .5, .5, .24, '#f0eee6']], 3.6, .5, .3);
    }
  }

  moto(st(-13.5, -10), WE + .4, '#a22d2d');
  moto(st(-14.6, -10.2), WE + .5, '#2b3f66');
  moto(st(-14, 9.6), EA + .3, '#8c2a30');
  moto(st(-15, 9.8), EA + .5, '#333a40');
  moto(st(27, -8), WE + .2, '#6c7075');
  moto(xy(13.2, 12.6), 1, '#7a2430');
  moto(st(60, RC + 1.6), WE + 0.02, '#2a4f86');

  // ---- Minh Sơn Mobile + dãy bên
  {
    const a = [16.5, 12.4],
      b = [33.3, 4.5],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dir = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = [dir[1], -dir[0]],
      ry = Math.atan2(n[0], -n[1]);
    const g = grp(xy((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), ry), w = L;
    box(g, w, 3.7, 10, wall('#d3b04a'), 0, 0, -5);
    box(g, w - 3, 3.6, 8, wall('#d9cfb4'), .6, 3.7, -6);
    box(g, w - 2, 2.9, .1, inn, 0, 0, .03);
    for (const x of[-8.8, -3, 3, 8.8])
      box(g, .5, 3.6, .4, '#d9ab2c', x, 0, .1);
    for (const x of[-4.3, 3.6]) {
      gable(g, 5.4, 7, 7.3, 2.4, 'tile', x, -6, .6, '#e3d9bd');
      const f = new T.Shape([[-2.6, 0], [2.6, 0], [0, 2.4]].map(p => new T.Vector2(...p)));
      add(g, new T.ShapeGeometry(f), M('#e3d9bd', {side: T.DoubleSide}), x, 7.3, -1.9);
      for (const s of[1, -1]) {
        const l = Math.hypot(3, 2.6);
        add(g, new T.BoxGeometry(l, .12, 3.2), roofM('tile', 3, 3), x + s * 1.45, 8.6, -3.2, {r: [0, 0, -s * .75]});
      }
      win(g, 1.5, 1.5, x, 4.9, -1.95, '#efe7d2');
    }
    sign(
      g, 11.5, 2.2, '#23211b',
      [['MINH SƠN MOBILE', .57, .38, .42, '#e9b92b'], ['MUA · BÁN · SỬA CHỮA', .57, .78, .15, '#e9e3cf']], -3,
      3.5, .6, {b: '#d8a52a', mw: .78}
    );
    sign(g, 5.4, 1.5, '#1d1c1b', [['COFFEE LASVEGAS', .5, .5, .46, '#e9c46a']], 6.4, 3.6, .6);
    // khung vàng, ban công có giàn gỗ và chậu cây
    for (const y of[3.4, 5.75])
      box(g, 11.9, .2, .3, '#d9a728', -3, y, .55);
    for (const x of[-8.95, 2.95])
      box(g, .2, 2.5, .3, '#d9a728', x, 3.4, .55);
    for (let i = 0; i < 11; i++)
      box(g, .1, .14, 2.3, '#9a5a30', -6 + i * .6, 7.05, -1);
    for (const x of[-6.2, .2])
      box(g, .14, 1.4, .14, '#9a5a30', x, 5.7, 0);
    for (let i = 0; i < 9; i++)
      add(g, new T.IcosahedronGeometry(.3, 1), ['#3f6a30', '#55803d'][i % 2], -5.8 + i * .7, 6, -.1 + (i % 3) * .1);
    for (let i = 0; i < 6; i++)
      box(g, .9, .5 + (i % 3) * .25, .6, ['#23364d', '#8a2f2a', '#c9ccca'][i % 3], -7.6 + i * 1.5, 0, .5);
    sign(g, 1.3, 1.9, '#e9b92b', [['ÉP KÍNH', .5, .3, .16, '#8a1f1a'], ['THAY PIN', .5, .6, .15, '#1d1c1b']], 1.6, 0, 2.3, {px: 256, ry: .2});
    add(g, new T.BoxGeometry(w, .1, 2.4), roofM('grey', w, 2), 0, 3.35, 1.2, {r: [.08, 0, 0]});
    const s = [14, 20],
      e = [16.3, 12.8],
      l = Math.hypot(e[0] - s[0], e[1] - s[1]),
      h = grp(xy((s[0] + e[0]) / 2 - .3, (s[1] + e[1]) / 2), -Math.PI / 2 - .28);
    sign(h, 3.4, 2.5, '#3b8fb0', [['vinaphone', .5, .5, .32, '#fff']], -1.9, 3, 0);
    sign(h, 3.7, 2.7, '#c4cdd1', [['CHUYỂN TIỀN', .5, .33, .24, '#3a4a57'], ['RÚT TIỀN', .5, .68, .24, '#3a4a57']], 1.75, 3, 0);
    box(h, 7.4, 3, .2, wall('#a8a698'), 0, 0, -.4);
    const k = grp(xy(40.8, .7), ry);
    box(k, 14, 6.4, 9, wall('#d8a92c'), 0, 0, -5);
    box(k, 14, .4, 9.6, '#2b2927', 0, 6.4, -5);
    gable(k, 14, 9.6, 6.8, 1.7, 'red', 0, -5, .3, '#d8a92c');
    box(k, 14.1, .5, .3, '#2b2927', 0, 3.1, -.35);
    for (const x of[-6.8, 6.8])
      box(k, .4, 3.1, .3, '#2b2927', x, 0, -.38);
    for (let i = 0; i < 4; i++)
      {
      win(k, 1.8, 1.8, -5.2 + i * 3.5, 3.9, -.45, '#2b2927');
      for (const s of[-1, 1]) // cánh cửa chớp xanh
        box(k, .62, 1.8, .07, '#3b6ea5', -5.2 + i * 3.5 + s * 1.24, 3.9, -.4);
    }
    box(k, 12, 2.8, .1, inn, 0, 0, -.45);
    sign(k, 8, 1, '#1d1c1b', [['TRÀ SỮA · CAFE', .5, .5, .5, '#e8e6df']], 0, 3, -.2);
    const u = grp(xy(24, 22.6), ry);
    box(u, 8, 6.6, 8, wall('#d5d8d8'), 0, 0, 0);
    gable(u, 8, 8, 6.6, 1.8, 'grey');
    win(u, 1.4, 1.5, 0, 4.3, 4.05);
  }

  for (const [x, y, c] of[
    [9.4, 17.4, '#3d4a78'], [12.3, 17.8, '#c9756f'], [11.6, 14.9, '#e4dcd0'], [8.8, 14.6, '#dcd8cc'],
    [8.6, 20.6, '#d3d0c6'], [11.6, 21.2, '#5b8fb4'], [8.4, 23.8, '#3d4246'], [15, 23.4, '#e6e2d6'],
    [12, 24.6, '#cfcabd'], [9.4, 27.2, '#4a6d8f'], [15.6, 26.6, '#c9756f'], [12.4, 28, '#ded9ca']
  ]) {
    umb(xy(x, y), c);
    if (y > 6)
      stall(xy(x + rr(-.4, .4), y - .2), rr(-.5, .5));
  }

  for (let i = 0; i < 9; i++)
    stool(xy(rr(8.2, 13), rr(13.6, 24)), ['#b33644', '#3b6fa8'][i % 2]);
  {
    const g = grp(xy(13, 25.5), Math.atan2(-13, 25.5) * 1 + .0);
    g.rotation.y = Math.atan2(-13, 25.5);
    sign(g, 3.8, 2.2, '#26221f', [['Coffee', .5, .38, .44, '#e9e4da'], ['TEA MILK', .6, .8, .2, '#e9e4da']], 0, 4.7, 0, {b: '#5a4a3a'});
    for (const x of[-1.7, 1.7])
      cyl(g, .06, 5, '#555', x, 0, -.1);
  }
  const flagT = hoaTiet.flagT(canh);
  canh.flagT = flagT;
  cauQuangCong(canh);
  for (const s of[72, 77]) {
    flag(st(s, 5.6));
    flag(st(s, RC - 7));
  }
  for (const s of[-34, -46, -58]) {
    flag(st(s, 7));
    if (s != -34) // trước cổng nhà văn hóa
      flag(st(s, RC - 7.5));
  }
  for (const [x, y] of[[8.2, .5], [10.6, -.3]]) {
    const g = grp(xy(x, y), 0);
    box(g, .24, .55, .24, '#e6e2d8', 0, 0, 0);
    box(g, .25, .18, .25, '#c4312c', 0, .55, 0);
  }
  pole(st(-5.5, 6.6), 6, 1);
  flag(st(-5.6, 6.3), 5);
  pole(st(16, -7.6), 6.2, -1);
  flag(st(16.2, -7.3), 4.6);
  pole(st(-21.2, -11), 6, -1);
  const PS = [-90, -55, -22, 11, 41, 78, 112, 150].map(s => st(s, -9.3 + (s == 11 ? -.3 : 0)));
  PS.forEach(p => pole(p, 8.5, 0));
  const PE = [xy(8.8, 25), xy(15, 11.6), xy(47.6, -5), xy(78, -20)];
  PE.forEach(p => pole(p, 8, 0));

  {
    const v = [],
      cat = (a, b, h1, h2, sg) => {
        let o;
        for (let i = 0; i <= 14; i++) {
          const f = i / 14, p = [a.x + (b.x - a.x) * f, h1 + (h2 - h1) * f - sg * 4 * f * (1 - f), a.z + (b.z - a.z) * f];
          if (o)
            v.push(...o, ...p);
          o = p;
        }
      };
    for (let i = 1; i < PS.length; i++)
      for (let k = 0; k < 6; k++) {
        const d = new T.Vector3((k % 3 - 1) * .7, 0, 0);
        cat(PS[i - 1].clone().add(d), PS[i].clone().add(d), 7.8 - (k / 3 | 0) * .8, 7.8 - (k / 3 | 0) * .8, .7 + k * .08);
      }
    for (let i = 1; i < PE.length; i++)
      for (let k = 0; k < 4; k++)
        cat(PE[i - 1], PE[i], 7.3 - k * .35, 7.3 - k * .35, .6);
    for (let k = 0; k < 5; k++) {
      cat(PS[3], PE[0], 7.8 - k * .3, 7.4 - k * .3, .5 + k * .1);
      cat(PS[3], PE[1], 7.6 - k * .25, 7.2 - k * .3, .8);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    canh.sc.add(new T.LineSegments(g, new T.LineBasicMaterial({color: '#2d2f31', transparent: true, opacity: .75})));
  }

  nhaVanHoa(canh);
  const leaf = hoaTiet.leaf(canh);
  canh.leaf = leaf;
  const lm = hoaTiet.lm(canh);
  canh.lm = lm;
  const near = [];
  const far = [];

  const big = [
    [st(-12.5, 8.3), 12.5, 6], [st(-17, 9.5), 11, 5], ...canh.chg == 1 ? [] : [[st(-27, 9), 10, 5]],
    ...CAY_NVH.map(([s, t, h, r]) => [st(s, t), h, r]), [xy(17.5, 36), 11, 6], [xy(22, 31), 10.5, 5.5],
    [xy(13.5, 42), 10, 5.5], [xy(20, 43), 10.5, 5.5], [st(8.5, -19), 10, 3.6], [st(40, -14), 10, 4.6],
    [st(65.5, -14.5), 9.5, 4.6], [st(33, -22), 11, 4.5],
    // tán rợp hai bên phố; cảnh 1 trồng theo CAY_PHO trong data/street-fronts.js
    ...canh.chg == 1 ? [] : [[st(-51, 9), 11, 4.8], [st(-71, 10), 12, 5.4], [st(-83, 9.5), 11, 5], [st(-107, 9.5), 12, 5.2], [st(-124, 10), 11, 4.8],
    [st(-52.8, -11.5), 10, 4.2], [st(-70, -11.5), 9, 3.6], [st(-103, -11), 11.5, 5], [st(-117, -11.5), 11, 4.8], [st(-130, -11), 11, 4.8],
    [st(84, -10.5), 11, 4.8], [st(103, -10.5), 11.5, 5], [st(118, -10.5), 10.5, 4.6], [st(66, 10.5), 11, 4.8], [st(82, 10), 11.5, 5],
    [st(101, 10.5), 11, 4.8], [st(118, 9.5), 10, 4.4]]
  ];

  for (const [s, t, h] of canh.chg == 1 ? [[51, -11.5, 9]] : [[43, -11.5, 9], [64, -10.5, 8]]) {
    const g = grp(st(s, t), 0);
    cyl(g, .2, h, '#8a7a62', 0, 0, 0, {r1: .14});
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * 6.28, q = new T.PlaneGeometry(.7, 3.6, 1, 8);
      q.translate(0, 1.8, 0);
      const p = q.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const y = p.getY(k);
        p.setZ(k, y * y * .17);
        p.setX(k, p.getX(k) * (1 - y / 4));
      }
      q.rotateX(1);
      const e = add(g, q, M('#5b8040', {side: T.DoubleSide}), 0, h, 0);
      e.rotation.y = a;
    }
  }

  Object.assign(canh, {big});
}
