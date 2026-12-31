// Nhà thờ Giáo điểm Thạch Quảng (giáo phận Thanh Hóa, thôn Quảng Tân) và nhà dân quanh lối vào, phía bắc ngã ba trường Tiểu học.
// Vị trí, hình khối, màu mái: ảnh vệ tinh Google Earth 25/6/2026. Mặt trước nhà thờ, bậc thềm, sân gạch: hai ảnh khách chụp 11/2024 trên Google Maps.
// Chưa có ảnh gần: hai bên hông nhà thờ, nhà xứ, cổng, mặt trước nhà dân. Những chỗ đó là phỏng theo.
import * as T from 'three';

const F = [208.75, -2436.7], HN = [.055, -.998]; // giữa chân mặt chính; hướng nhìn ra sân (nam)
const THEM = .5, SAU = 31.6, RONG = 9.7, HIEN = 2.2; // cao thềm, chiều dài, bề ngang, chiều sâu hiên
const vaoTrong = (x, z) => [F[0] - HN[1] * x + HN[0] * z, F[1] + HN[0] * x + HN[1] * z]; // khung của nhà thờ (x sang đông, z ra sân) → toạ độ xã

// khuôn viên: san phẳng
export const KHU_NT = {Q: [[193, -2386.4], [241, -2385], [252, -2415], [228.8, -2424], [223.3, -2427.4], [223.3, -2453], [198, -2453], [197.8, -2437]], le: 7};
// nhà dân quanh đó: chỉ dọn nhà và cây tự sinh
export const XOM_NT = [[148, -2428], [197.6, -2428], [198, -2453], [223.4, -2453], [223.4, -2427.4], [252, -2415], [262, -2428], [270, -2445], [281, -2456], [283, -2474], [247, -2487.6], [224, -2499], [213.6, -2503.6], [207.8, -2501], [206.6, -2476], [180, -2476], [165, -2484], [150, -2484]];
// thềm cao hơn sân: người đi bộ bước lên được
export const THEM_NT = {Q: [[-5.3, 4.8], [5.3, 4.8], [5.3, -HIEN], [-5.3, -HIEN]].map(p => vaoTrong(...p)), le: 1.1, cao: THEM};
export const LOI_NT = [[229, -2499.6], [209, -2441], [209, -2449], [217, -2456], [217, -2470], [215, -2489], [226, -2436], [226, -2408], [213, -2399], [200, -2425]];

export const NHA_NT = [
  {k: 'ntThan', q: [...vaoTrong(0, -(HIEN + SAU) / 2), ...HN, 9.4, SAU - HIEN]},
  {k: 'ntCanh', q: [...vaoTrong(0, -26.4), ...HN, 16.8, 10.2]},
  {k: 'ntXu', q: [238.3, -2405.8, -.998, -.06, 20.6, 10]}, // nhà xứ
  {k: 'ntSau', q: [234.4, -2392, 0, -1, 14.6, 6.4]},
  {k: 'ntLan', q: [213.5, -2390.8, .02, -1, 17, 8.2]},
  {k: 'ntKho', q: [248.2, -2412.2, .94, .34, 4.8, 4.2]},
  {k: 'bietThu', q: [179.4, -2453, 1, -.04, 22.6, 12.8]},
  {k: 'maiDo', q: [171.4, -2473, -.3, -.954, 8.4, 11]},
  {k: 'maiDen', q: [199, -2471.6, .1, -.995, 7.2, 8.6]},
  {k: 'maiHong', q: [200, -2462.4, .05, -.999, 9, 8]},
  {k: 'xamNho', q: [210.4, -2470, .1, -.995, 3.8, 9]},
  {k: 'xanhLon', q: [235.8, -2474.6, .34, -.94, 10.4, 21]},
  {k: 'xanhDay', q: [224, -2469.2, .34, -.94, 5, 4.6]},
  {k: 'maiBang', q: [249, -2466.6, .25, -.968, 8.8, 14]},
  {k: 'maiDai', q: [259.4, -2468, .27, -.963, 6, 24]},
  {k: 'xamDai', q: [271.4, -2458.4, .3, -.954, 7.4, 18.6]},
  {k: 'tonGi', q: [233, -2431, .1, -.995, 17.6, 6.4]},
  {k: 'tonLam', q: [245.6, -2432.4, .1, -.995, 6, 7]},
  {k: 'tonCuoi', q: [244, -2440, .1, -.995, 5.6, 5.6]}
];

export function nhaTho(canh, {datN, nha, san, be, cay, dat}) {
  const {M, C, DP, tx, W3, geo, rN, box, wall, win, cyl, add, hip, gable, roofM, moto, chau, palm, noise, shM, inn} = canh, gy = canh.gyNen || canh.gy;
  const XANH = '#abcbdc', VIEN = '#8193a5', COT = '#9db6c9', DO = '#7a1f2b', GO = '#6b3432', TRANG = '#eef1f0', DA = '#8f928f', VANG = '#b8904a';
  const v = (x, y, h = .1) => W3(x, y, gy(x, y) + h);
  const quay = (g, x, y, z, r) => {
    const t = new T.Group();
    t.position.set(x, y, z);
    t.rotation.y = r;
    g.add(t);
    return t;
  };
  const den = {};
  const tonDen = (w, L, mau) => den[[mau, w, L]] ??= Object.assign(roofM('grey', w, L).clone(), {color: new T.Color(mau)});

  // ---- mặt sân
  const gachSan = M('#fff', {side: T.DoubleSide, roughness: .92, map: tx(512, 512, (c, w, h) => { // gạch block đỏ nâu, mạch lớn từng ô vuông
    c.fillStyle = '#8f7468';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        c.fillStyle = `hsl(${13 + (i * 7 + j * 5) % 8},${19 + (i * 3 + j * 7) % 8}%,${52 + (i * 5 + j * 11) % 9}%)`;
        c.fillRect(i * 32 + 1, j * 32 + 1, 30, 30);
      }
    c.fillStyle = '#c5b6a4';
    for (const k of [0, 256]) {
      c.fillRect(k, 0, 7, h);
      c.fillRect(0, k, w, 7);
    }
    noise(c, w, h, 6000, .16, ['#5f4a40', '#d8c3b0', '#6d7252'], 4);
  }, [1, 1])});
  const gachThem = M('#fff', {roughness: .7, map: tx(256, 256, (c, w, h) => {
    c.fillStyle = '#8a4a3c';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = `hsl(${10 + (i * 3 + j) % 5},${40 + (i + j * 3) % 7}%,${47 + (i * 5 + j * 3) % 6}%)`;
        c.fillRect(i * 64 + 1, j * 64 + 1, 62, 62);
      }
    noise(c, w, h, 1500, .12, ['#5a2f26', '#d9a08c'], 3);
  }, [3, 2])});
  san([[194.6, -2387.6], [230, -2387], [230, -2424], [197.6, -2437]], be);
  san([[229.6, -2395], [243.6, -2395], [247.6, -2416.4], [229.6, -2424]], be, .085);
  san([[197.6, -2434], [230, -2420], [223.2, -2428], [223.2, -2442]], be, .13);
  san([[197.6, -2434], [223.2, -2430], [223.2, -2442], [198, -2442]], be, .14);
  san([[198.1, -2439.4], [223.2, -2439.4], [223.2, -2452.9], [198.1, -2452.9]], gachSan, .17, 2.5, 2.6);

  // dải đường theo các điểm, bám mặt đất
  const loi = (Q, w, m, cao = .1) => {
    const p = [], V = [], U = [], I = [];
    Q.forEach(([x, y], i) => {
      const e = Q[i + 1];
      if (!e)
        return p.push([x, y]);
      const n = Math.ceil(Math.hypot(e[0] - x, e[1] - y) / 1.5);
      for (let k = 0; k < n; k++)
        p.push([x + (e[0] - x) * k / n, y + (e[1] - y) * k / n]);
    });
    let s = 0;
    p.forEach(([x, y], i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (i)
        s += Math.hypot(x - p[i - 1][0], y - p[i - 1][1]);
      for (const k of [-1, 0, 1]) {
        const X = x + (b[1] - a[1]) / l * k * w / 2, Y = y - (b[0] - a[0]) / l * k * w / 2;
        V.push(X, gy(X, Y) + cao, -Y);
        U.push(.5 + k * w / 12, s / 6);
      }
      if (i)
        for (let k = 0; k < 2; k++) {
          const b = i * 3 + k;
          I.push(b - 3, b, b - 2, b - 2, b, b + 1);
        }
    });
    geo(V, U, I, m);
  };
  loi([[215.4, -2451.8], [216.2, -2456], [217.2, -2462], [217.2, -2476], [216, -2487], [213.6, -2495], [213, -2503.4], [213.6, -2507]], 3.6, be); // ngõ từ ngã ba vào nhà thờ
  loi([[149, -2444], [157.6, -2435.6], [166, -2432.4], [173, -2431.6], [184.6, -2431]], 2.6, M('#efe3cf', {side: T.DoubleSide, map: DP.buiD.map}), .07);

  const tuong = (Q, h, m, mu = '#dfe5e6') => { // tường rào từng khúc theo mặt đất
    const vo = wall(m);
    for (let i = 1; i < Q.length; i++) {
      const [a, b] = Q[i - 1], [c, d] = Q[i], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / 3)), r = Math.atan2(d - b, c - a);
      for (let k = 0; k < n; k++) {
        const f = (k + .5) / n, g = dat(a + (c - a) * f, b + (d - b) * f, Math.sin(r), -Math.cos(r));
        box(g, L / n + .02, h + .9, .16, vo, 0, -.9, 0);
        box(g, L / n + .02, .07, .28, mu, 0, h, 0);
        box(g, .3, h + 1.05, .3, vo, -L / n / 2, -.9, 0);
      }
    }
  };
  tuong([[193, -2387], [194.4, -2411], [197.7, -2437], [198, -2453], [213.2, -2453]], 1.7, '#d5dfe2');
  tuong([[217.8, -2453], [223.3, -2453], [223.3, -2427.5]], 1.5, '#cfd2cc');
  tuong([[228.8, -2424.2], [251.6, -2415], [241, -2386]], 1.6, '#cfcabd');
  tuong([[193, -2387], [205, -2386.4]], 1.5, '#cfcabd');

  // ---- tượng thạch cao trắng: áo dài, hai tay dang nhẹ
  const tuongThanh = (p, x, y, z, h) => {
    const g = quay(p, x, y, z, 0), m = M('#f3f4f1', {roughness: .55}), s = h / 1.8;
    g.scale.setScalar(s);
    add(g, new T.LatheGeometry([[.3, 0], [.29, .06], [.25, .5], [.2, .95], [.22, 1.2], [.23, 1.36], [.14, 1.47], [.06, 1.52], [.055, 1.58]].map(q => new T.Vector2(...q)), 16), m, 0, 0, 0);
    add(g, new T.SphereGeometry(.105, 14, 10), m, 0, 1.68, 0).scale.y = 1.2;
    add(g, new T.SphereGeometry(.125, 12, 8), m, 0, 1.69, -.035).scale.set(1, 1.15, .9);
    for (const e of [-1, 1]) {
      add(g, new T.CylinderGeometry(.07, .1, .42, 8), m, e * .27, 1.2, .04, {r: [0, 0, e * .5]});
      add(g, new T.CylinderGeometry(.045, .09, .36, 8), m, e * .43, .98, .14, {r: [-.5, 0, e * .6]});
      add(g, new T.SphereGeometry(.05, 8, 6), m, e * .53, .83, .23);
    }
    for (let i = 0; i < 7; i++) // nếp áo
      add(g, new T.CylinderGeometry(.018, .03, .95, 5), m, Math.sin(i * .42 - 1.26) * .245, .5, Math.cos(i * .42 - 1.26) * .245, {c: false});
  };
  const thanhGia = (p, x, y, z, h, m = '#5f6f80') => {
    const t = h * .07;
    box(p, t, h, t, m, x, y, z);
    box(p, h * .62, t, t, m, x, y + h * .62, z);
    for (const [a, b] of [[0, h], [-h * .31, h * .655], [h * .31, h * .655]]) // đầu thánh giá hình hoa
      add(p, new T.SphereGeometry(t * .95, 8, 6), m, x + a, y + b, z);
  };

  { // ================= Nhà thờ
    const g = dat(...F, ...HN), vo = wall(XANH), CAO = THEM + 5.8, NOC = CAO + 4.1, n2 = RONG / 2;
    // nền, thân, cánh ngang
    box(g, 9.8, THEM + 1, SAU, '#8f9a9f', 0, -1, -SAU / 2);
    box(g, 9.4, CAO - THEM, SAU - HIEN, vo, 0, THEM, -(SAU + HIEN) / 2);
    box(g, 17.1, THEM + 1, 10.5, '#8f9a9f', 0, -1, -26.4);
    box(g, 16.8, CAO - THEM, 10.2, vo, 0, THEM, -26.4);
    const doc = quay(g, 0, 0, -SAU / 2 - .5, Math.PI / 2); // mái ngói đỏ hai dốc, hai mái cắt nhau thành chữ thập
    gable(doc, SAU - .5, 9.4, CAO, 3.75, 'tile', 0, 0, .42, XANH);
    const ngang = quay(g, 0, 0, -26.4, 0);
    gable(ngang, 16.8, 10.2, CAO, 3.75, 'tile', 0, 0, .42, XANH);

    // mặt chính: một mảng tường khoét ba vòm
    const NHIP = [[-4.28, -1.74], [-1.3, 1.3], [1.74, 4.28]], CHAN = THEM + 2.95, VOM = .85;
    const s = new T.Shape([[-n2, THEM - .2], [n2, THEM - .2], [n2, CAO], [0, NOC], [-n2, CAO]].map(p => new T.Vector2(...p)));
    for (const [a, b] of NHIP) {
      const q = new T.Path(), r = (b - a) / 2;
      q.moveTo(a, THEM - .1);
      q.lineTo(a, CHAN);
      for (let i = 1; i <= 20; i++)
        q.lineTo((a + b) / 2 - Math.cos(i / 20 * Math.PI) * r, CHAN + Math.sin(i / 20 * Math.PI) * VOM);
      q.lineTo(b, THEM - .1);
      s.holes.push(q);
      add(g, new T.TorusGeometry(r + .12, .12, 8, 26, Math.PI), VIEN, (a + b) / 2, CHAN, .02).scale.y = (VOM + .12) / (r + .12); // gờ vòm
      add(g, new T.TorusGeometry(r + .3, .05, 6, 26, Math.PI), COT, (a + b) / 2, CHAN, .02).scale.y = (VOM + .3) / (r + .3);
    }
    const mat = new T.ExtrudeGeometry(s, {depth: .32, bevelEnabled: false});
    { // vân tường theo mét, một ô 4 m
      const u = mat.attributes.uv;
      for (let i = 0; i < u.count; i++)
        u.setXY(i, u.getX(i) / 4, u.getY(i) / 4);
    }
    add(g, mat, vo, 0, 0, -.32);
    // hiên: trần, hai bên hông để ngỏ, cột vuông có đế và đầu cột
    box(g, RONG - .1, .2, HIEN, TRANG, 0, CHAN + VOM + .12, -HIEN / 2);
    for (const e of [-1, 1])
      box(g, .3, CAO - CHAN - .35, HIEN, vo, e * (n2 - .15), CHAN + .35, -HIEN / 2);
    const cot = (x, z, w = .44) => {
      box(g, w, CHAN - THEM, w, COT, x, THEM, z);
      box(g, w + .2, .5, w + .2, VIEN, x, THEM, z);
      box(g, w + .1, .1, w + .1, VIEN, x, THEM + .56, z);
      box(g, w + .12, .1, w + .12, VIEN, x, CHAN - .34, z);
      box(g, w + .24, .16, w + .24, VIEN, x, CHAN - .14, z);
    };
    for (const x of [-4.55, -1.52, 1.52, 4.55])
      cot(x, -.12);
    for (const e of [-1, 1])
      cot(e * 4.5, -HIEN + .1, .34);
    // cửa giữa hai cánh, hai cửa bên đỏ sẫm, ô vòm kính màu
    const kinhMau = tx(256, 128, (c, w, h) => {
      c.fillStyle = '#2f3b46';
      c.fillRect(0, 0, w, h);
      const MAU = ['#d9b13a', '#4f8f6a', '#c9573f', '#3f78a8', '#e6dcb8'];
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 3; j++) {
          c.fillStyle = MAU[(i + j * 2) % 5];
          c.beginPath();
          c.arc(w / 2, h, 118 - j * 36, Math.PI + i * Math.PI / 9 + .03, Math.PI + (i + 1) * Math.PI / 9 - .03);
          c.arc(w / 2, h, 88 - j * 36, Math.PI + (i + 1) * Math.PI / 9 - .03, Math.PI + i * Math.PI / 9 + .03, true);
          c.fill();
        }
    });
    const mKinh = M('#fff', {map: kinhMau, roughness: .25, side: T.DoubleSide});
    const banNguyet = (p, r, x, y, z) => { // ô vòm nửa hình tròn
      const h = new T.CircleGeometry(r, 24, 0, Math.PI), u = h.attributes.uv, q = h.attributes.position;
      for (let i = 0; i < u.count; i++)
        u.setXY(i, .5 + q.getX(i) / r * .47, q.getY(i) / r * .94);
      add(p, h, mKinh, x, y, z, {c: false});
      add(p, new T.TorusGeometry(r + .07, .08, 6, 22, Math.PI), VIEN, x, y, z);
      box(p, r * 2 + .3, .1, .14, VIEN, x, y - .08, z);
    };
    const zc = -HIEN + .05;
    box(g, 2.2, 2.75, .08, '#4f2725', 0, THEM, zc);
    for (const e of [-1, 1]) {
      box(g, .98, 2.62, .1, GO, e * .51, THEM + .03, zc + .02);
      for (const [y, h] of [[.2, .7], [1.05, 1.35]])
        box(g, .62, h, .04, '#7d4340', e * .53, THEM + y, zc + .08, {c: false});
      box(g, .05, .26, .06, VANG, e * .1, THEM + 1.2, zc + .1, {c: false});
      const x = e * 3;
      box(g, 1.5, 2.2, .08, '#5a151f', x, THEM + .55, zc);
      for (const o of [-1, 1]) {
        box(g, .7, 2.1, .1, DO, x + o * .36, THEM + .6, zc + .02);
        for (let i = 0; i < 9; i++) // lá sách
          box(g, .54, .05, .04, '#93303d', x + o * .36, THEM + .75 + i * .21, zc + .08, {c: false});
      }
      banNguyet(g, .62, x, THEM + 2.86, zc);
      add(g, new T.SphereGeometry(.07, 8, 6), '#fff6dc', x, CHAN + VOM + .08, -1.1, {c: false});
      box(g, .22, .3, .2, '#2b2f33', e * (n2 - .1), CAO - 1.1, .2); // đèn pha
    }
    banNguyet(g, .92, 0, THEM + 2.88, zc);
    box(g, .7, .5, .04, '#e6e9e6', 4, THEM + 1.15, zc); // bảng giờ lễ, chữ trong ảnh không đọc được

    // ba khung tròn
    const tranh = k => M('#fff', {roughness: .5, map: tx(256, 256, (c, w) => {
      const [nen, giua, ao, khan] = [['#5b3a22', '#d9a14a', '#8a3b2a', '#d8c09a'], ['#4f9a45', '#e9f0b0', '#f7f6ee', '#f7f6ee'], ['#123a6b', '#4fa3d8', '#2b5fa8', '#dfe9f2']][k];
      const q = c.createRadialGradient(128, 104, 8, 128, 128, 128);
      q.addColorStop(0, giua);
      q.addColorStop(1, nen);
      c.fillStyle = q;
      c.fillRect(0, 0, w, w);
      c.fillStyle = 'rgba(255,240,180,.75)'; // hào quang
      c.beginPath();
      c.arc(128, 74, 34, 0, 7);
      c.fill();
      c.fillStyle = ao;
      c.beginPath();
      c.moveTo(108, 96);
      c.quadraticCurveTo(72, 150, 66, 256);
      c.lineTo(190, 256);
      c.quadraticCurveTo(184, 150, 148, 96);
      c.fill();
      c.fillStyle = khan;
      c.beginPath();
      c.ellipse(128, 78, 23, 29, 0, 0, 7);
      c.fill();
      c.fillStyle = '#d9a982';
      c.beginPath();
      c.ellipse(128, 80, 14, 19, 0, 0, 7);
      c.fill();
      if (k == 1) // hai luồng sáng từ ngực
        for (const [m, e] of [['rgba(220,60,60,.7)', 1], ['rgba(190,220,250,.85)', -1]]) {
          c.fillStyle = m;
          c.beginPath();
          c.moveTo(128, 136);
          c.lineTo(128 + e * 14, 250);
          c.lineTo(128 + e * 62, 250);
          c.fill();
        }
      if (k == 0) { // Đức Mẹ bế Chúa Hài Đồng
        c.fillStyle = '#e8dcc0';
        c.beginPath();
        c.ellipse(152, 146, 20, 32, .4, 0, 7);
        c.fill();
        c.fillStyle = '#d9a982';
        c.beginPath();
        c.arc(158, 112, 12, 0, 7);
        c.fill();
      }
    })});
    [[-2.95, .42], [0, .6], [2.95, .42]].forEach(([x, r], k) => {
      add(g, new T.CircleGeometry(r, 30), tranh(k), x, THEM + 4.62, .05, {c: false});
      add(g, new T.TorusGeometry(r + .05, .085, 8, 32), VIEN, x, THEM + 4.62, .04);
    });
    { // hốc tượng Chúa
      const y = THEM + 5.45;
      box(g, 1.15, 1.35, .05, '#dfe7ea', 0, y + .2, .01);
      add(g, new T.CircleGeometry(.575, 20, 0, Math.PI), '#dfe7ea', 0, y + 1.55, .036, {c: false});
      add(g, new T.TorusGeometry(.68, .11, 8, 24, Math.PI), VIEN, 0, y + 1.5, .08);
      box(g, 1.75, .14, .46, VIEN, 0, y, .2);
      box(g, 1.55, .12, .34, VIEN, 0, y - .12, .15);
      for (const e of [-1, 1]) {
        cyl(g, .085, 1.2, COT, e * .68, y + .26, .14, {n: 12});
        box(g, .27, .14, .3, VIEN, e * .68, y + .14, .14);
        box(g, .3, .12, .32, VIEN, e * .68, y + 1.42, .14);
      }
      tuongThanh(g, 0, y + .14, .2, 1.5);
    }
    { // ngôi sao vàng nhiều cánh
      const q = new T.Shape();
      for (let i = 0; i < 16; i++) {
        const a = Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? .16 : i % 4 ? .5 : i % 8 ? .66 : .8;
        q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      add(g, new T.ExtrudeGeometry(q, {depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .04, bevelSegments: 1}), M(VANG, {metalness: .45, roughness: .4}), 0, THEM + 8.15, .03);
    }
    // diềm hồi: gờ và dải hoa văn chạy theo hai mép dốc
    const dx = n2 + .25, dy = NOC - CAO + .2, L = Math.hypot(dx, dy), goc = Math.atan2(dy, dx);
    for (const e of [-1, 1]) {
      const t = new T.Group();
      t.position.set(0, NOC + .1, -.08);
      t.rotation.z = -e * goc;
      g.add(t);
      box(t, L, .13, .66, VIEN, e * L / 2, 0, 0);
      box(t, L - .1, .05, .1, VIEN, e * L / 2, -.36, .12);
      for (let i = 0; i < 20; i++) {
        add(t, new T.TorusGeometry(.1, .026, 4, 10), '#dfe7ea', e * (.25 + (i + .5) * (L - .4) / 20), -.17, .11, {c: false});
        add(t, new T.ConeGeometry(.055, .12, 4), VIEN, e * (.25 + (i + .5) * (L - .4) / 20), -.42, .11, {r: [Math.PI, 0, 0], c: false});
      }
      // đấu đỡ và tháp nhọn hai góc
      const x = e * (n2 + .12);
      box(g, .5, .3, .7, XANH, x - e * .1, CAO - .75, -.15);
      box(g, .85, .5, .85, XANH, x, CAO - .45, -.15);
      box(g, 1, .1, 1, VIEN, x, CAO + .05, -.15);
      box(g, .56, .8, .56, XANH, x, CAO + .15, -.15);
      box(g, .7, .09, .7, VIEN, x, CAO + .92, -.15);
      add(g, new T.ConeGeometry(.42, 1.4, 4), VIEN, x, CAO + 1.7, -.15, {r: [0, Math.PI / 4, 0]});
      thanhGia(g, x, CAO + 2.36, -.15, .4, VIEN);
    }
    box(g, .5, .4, .5, VIEN, 0, NOC, -.12);
    thanhGia(g, 0, NOC + .35, -.12, 1.75);

    // hai bên hông: trụ tường, cửa sổ vòm (phỏng theo)
    for (const e of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const t = quay(g, e * 4.7, 0, -HIEN - 1.7 - i * 3.15, e * Math.PI / 2);
        box(t, .4, CAO - THEM - .1, .22, COT, 1.6, THEM, .08);
        box(t, 1.3, 1.9, .06, '#e8eef0', 0, THEM + 1.2, .02);
        box(t, 1.1, 1.8, .08, DO, 0, THEM + 1.25, .03);
        box(t, .05, 1.8, .05, '#4a1018', 0, THEM + 1.25, .06, {c: false});
        banNguyet(t, .56, 0, THEM + 3.2, .05);
      }
      const t = quay(g, e * 8.4, 0, -26.4, e * Math.PI / 2);
      for (const x of [-4.9, 4.9])
        box(t, .44, CAO - THEM, .24, COT, x, THEM, .06);
      box(t, 1.9, 2.5, .08, GO, 0, THEM, .03);
      box(t, .05, 2.4, .05, '#3f1d1b', 0, THEM, .07, {c: false});
      banNguyet(t, .9, 0, THEM + 2.75, .05);
      for (const x of [-3, 3]) {
        box(t, 1.1, 1.8, .08, DO, x, THEM + 1.25, .03);
        banNguyet(t, .56, x, THEM + 3.2, .05);
      }
      add(t, new T.TorusGeometry(.62, .1, 8, 28), VIEN, 0, THEM + 5.9, .04);
      add(t, new T.CircleGeometry(.6, 26), DP.kinh, 0, THEM + 5.9, .03, {c: false});
      thanhGia(t, 0, THEM + 5.4, .06, 1, VIEN);
      for (let i = 0; i < 3; i++)
        box(t, 3 + i * .5, .17, .4, DA, 0, THEM - .17 - i * .165, .2 + i * .36);
    }

    for (const x of [-6.4, -3.2, 0, 3.2, 6.4]) { // tường sau (phỏng theo)
      const t = quay(g, x, 0, Math.abs(x) < 4.7 ? -SAU : -31.5, Math.PI);
      box(t, 1.1, 1.8, .08, DO, 0, THEM + 1.25, .03);
      banNguyet(t, .56, 0, THEM + 3.2, .05);
    }

    // thềm gạch đỏ, ba bậc đá
    box(g, 10.6, .06, 4.8, gachThem, 0, THEM - .06, 2.4);
    box(g, 10.6, 1.4, 4.8, DA, 0, THEM - 1.46, 2.4);
    box(g, RONG, .04, HIEN, gachThem, 0, THEM - .01, -HIEN / 2);
    for (let i = 0; i < 3; i++)
      box(g, 11.4 + i * 1.1, .6, 5.2 + i * .42, i % 2 ? '#8b8e8b' : '#9a9d99', 0, THEM - .73 - i * .125, 2.6 + i * .21);
    for (const e of [-1, 1]) { // chậu kim tiền trắng hai bên cửa
      cyl(g, .19, .55, '#e4e6e2', e * 4.1, THEM, .75, {n: 14, r1: .26});
      const p = g.localToWorld(new T.Vector3(e * 4.1, THEM + .45, .75));
      DP.them('bui', p.x, p.y, p.z, .95, .42);
    }
    { // tượng Chúa trên bệ đá bên trái sân
      const t = quay(g, -7.6, 0, 1.6, .25);
      box(t, 1.9, .3, 1.9, '#a5a59d', 0, 0, 0);
      box(t, 1.25, 1.25, 1.25, '#b9b8af', 0, .3, 0);
      box(t, .8, .8, .04, '#cfd0ca', 0, .5, .64);
      box(t, 1.6, .16, 1.6, '#a5a59d', 0, 1.5, 0);
      box(t, 1.05, .16, 1.05, '#c4c4bc', 0, 1.66, 0);
      tuongThanh(t, 0, 1.82, 0, 2.3);
      for (const [x, z] of [[-1.5, 1.2], [1.4, 1.3], [-1.8, -.6]])
        chau(t, x, z, 1.4);
    }
    for (const z of [-24, -26.5, -29]) // bồn cây sát cánh đông
      chau(g, 9.6, z, 1.2);
  }

  { // ================= Cổng: hai trụ, thánh giá nhỏ (phỏng theo)
    const g = dat(215.5, -2453, .1, -.995);
    for (const e of [-1, 1]) {
      box(g, .55, 3.3, .55, wall(XANH), e * 2.3, -.5, 0);
      box(g, .75, .5, .75, VIEN, e * 2.3, -.35, 0);
      box(g, .75, .14, .75, VIEN, e * 2.3, 2.8, 0);
      add(g, new T.ConeGeometry(.42, .5, 4), VIEN, e * 2.3, 3.19, 0, {r: [0, Math.PI / 4, 0]});
      thanhGia(g, e * 2.3, 3.4, 0, .5, VIEN);
      const c = quay(g, e * 2, 0, 0, e * 1.35); // cánh sắt mở vào trong
      for (let i = 0; i < 11; i++)
        box(c, .035, 1.9, .035, '#4b5a68', -e * (.08 + i * .18), .1, 0, {c: false});
      for (const y of [.2, 1, 1.9])
        box(c, 1.95, .05, .05, '#4b5a68', -e * .97, y, 0);
    }
  }

  // ================= nhà một, hai, ba tầng; o.doc: nóc chạy dọc theo chiều sâu
  const nhaDan = (k, o) => {
    const g = datN(k), [, , , , w, d] = nha[k], tang = o.tang || 1, h = o.h || 3.4 * tang + .2, z = d / 2, vo = wall(o.tg);
    box(g, w, h, d, vo, 0, 0, 0);
    box(g, w + .05, .4, d + .05, '#8c857a', 0, 0, 0);
    const e = o.doc ? quay(g, 0, 0, 0, Math.PI / 2) : g, a = o.doc ? d : w, b = o.doc ? w : d;
    if (o.mai == 'bang') {
      box(g, w + .3, .2, d + .3, '#d9d6cc', 0, h, 0);
      for (const s of [-1, 1]) {
        box(g, w, .7, .14, vo, 0, h + .2, s * (z - .07));
        box(g, .14, .7, d, vo, s * (w / 2 - .07), h + .2, 0);
      }
    } else if (o.mai[0] == '#') { // tôn hoặc ngói sẫm màu
      const r = o.cao || 1.4, L = Math.hypot(b / 2 + .45, r * (1 + .9 / b)), t = Math.atan2(r, b / 2);
      for (const s of [1, -1])
        add(e, new T.BoxGeometry(a + .8, .1, L), tonDen(a, L, o.mai), 0, h + r - Math.sin(t) * L / 2 + .05, s * Math.cos(t) * L / 2, {r: [s * t, 0, 0]});
      box(e, a + .8, .07, .44, tonDen(4, 4, o.mai), 0, h + r + .03, 0);
      const f = new T.Shape([new T.Vector2(-b / 2, 0), new T.Vector2(b / 2, 0), new T.Vector2(0, r)]);
      for (const s of [1, -1])
        add(e, new T.ShapeGeometry(f), M(o.tg, {side: T.DoubleSide}), s * (a / 2 - .02), h, 0, {r: [0, Math.PI / 2, 0]});
    } else
      gable(e, a, b, h, o.cao || 1.4, o.mai, 0, 0, .4, o.tg);
    for (let f = 0; f < tang; f++) {
      const n = Math.max(2, Math.round(w / 3.2));
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + (i + .5) * w / n, y = f * 3.4;
        if (!f && o.cuon)
          box(g, w / n - .6, 2.7, .08, i % 2 ? canh.DP.phong.hall : shM, x, .05, z + .03);
        else if (i == n >> 1)
          box(g, 1.3, 2.4, .1, '#6a4a33', x, y + .05, z + .03);
        else
          win(g, 1.3, 1.4, x, y + 1, z + .02, '#7d6a50');
      }
      for (const s of [-1, 1])
        for (let i = 0; i < Math.floor(d / 4.5); i++)
          win(quay(g, s * w / 2, 0, -z + 2.4 + i * 4.5, s * Math.PI / 2), 1.2, 1.2, 0, f * 3.4 + 1.1, .02, '#7d6a50');
      if (f) { // ban công
        box(g, w * .86, .16, 1.2, '#e4e2da', 0, 3.4 * f - .1, z + .6);
        box(g, w * .86, .07, .07, '#eceae3', 0, 3.4 * f + .92, z + 1.14);
        for (let i = 0; i <= 10; i++)
          box(g, .06, .9, .06, '#eceae3', -w * .43 + i * w * .086, 3.4 * f, z + 1.14, {c: false});
      }
    }
    if (o.hien) {
      add(g, new T.BoxGeometry(w + .3, .08, 2.6), roofM(o.hien, w, 4), 0, 2.95, z + 1.2, {r: [.1, 0, 0]});
      box(g, w, 1.1, 2.4, '#a8624e', 0, -1, z + 1.2);
      for (let i = 0; i <= 3; i++)
        cyl(g, .05, 2.8, '#a9aeb0', -w / 2 + .15 + i * (w - .3) / 3, 0, z + 2.2, {n: 8});
    }
    return g;
  };

  { // ================= Nhà xứ: một tầng, tường chắn mái trắng, mặt tây nhô ra ba khối
    const g = datN('ntXu'), [, , , , w, d] = nha.ntXu, z = d / 2, vo = wall('#eceae0'), H = 4.1;
    box(g, w, H, d, vo, 0, 0, 0);
    box(g, w + .05, .5, d + .05, '#8c8f90', 0, 0, 0);
    add(g, new T.BoxGeometry(w - .5, .1, d - .5), tonDen(w, d, '#6b7382'), 0, H + .28, 0, {r: [-.03, 0, 0]});
    for (const s of [-1, 1]) {
      box(g, w + .2, .8, .18, TRANG, 0, H, s * z);
      box(g, .18, .8, d, TRANG, s * w / 2, H, 0);
    }
    for (const x of [-7.6, 0, 7.6]) {
      box(g, 3.9, H, 1.2, vo, x, 0, z + .6);
      box(g, 4.2, .9, 1.45, TRANG, x, H - .05, z + .6);
      if (x)
        win(g, 1.8, 1.7, x, 1, z + 1.22, '#e9ece6');
      else {
        box(g, 2, 2.6, .1, '#6d4a33', 0, .35, z + 1.22);
        box(g, .05, 2.5, .14, '#3b271a', 0, .35, z + 1.24, {c: false});
        thanhGia(g, 0, H + .85, z + .9, .9, VIEN);
      }
    }
    for (const x of [-3.8, 3.8]) {
      box(g, 1.3, 2.4, .1, '#6d4a33', x - .9, .35, z + .04);
      win(g, 1.3, 1.5, x + .9, 1.1, z + .02, '#e9ece6');
      box(g, 3.7, .35, 1.3, '#b9b2a4', x, 0, z + .65);
    }
    for (let i = 0; i < 3; i++)
      box(g, 3 + i * .5, .12, .4, '#b9b2a4', 0, .24 - i * .12, z + 1.4 + i * .34);
    for (const x of [-9.8, -5.2, 5.2, 9.8])
      chau(g, x, z + 1.7, 1.1);
    box(g, 1.6, 1.3, 1.6, '#d8d9d4', 1.6, H + .3, -z + 1.2); // bồn nước trên mái
    // nhà phụ nối phía bắc, kho tôn góc đông nam
    const p = datN('ntSau'), [, , , , a, b] = nha.ntSau;
    box(p, a, 3, b, wall('#dcd8cc'), 0, 0, 0);
    add(p, new T.BoxGeometry(a + .6, .1, b + 1), tonDen(a, b, '#5d6470'), 0, 3.35, 0, {r: [.07, 0, 0]});
    for (let i = 0; i < 3; i++)
      box(p, 2.6, 2.5, .08, i % 2 ? canh.DP.phong.hall : shM, -a / 2 + 1.8 + i * 3, .05, b / 2 + .03);
    const q = datN('ntKho');
    box(q, 4.8, 2.5, 4.2, tonDen(4, 4, '#7f9aa0'), 0, 0, 0);
    add(q, new T.BoxGeometry(5.2, .08, 4.8), tonDen(5, 4, '#6f9096'), 0, 2.7, 0, {r: [.07, 0, 0]});
  }
  { // nhà sinh hoạt mái tôn xám, để ngỏ ba mặt, bàn ghế bên trong
    const [x, y, fx, fy, w, d] = nha.ntLan, g = datN('ntLan'), z = d / 2;
    box(g, w, 3, .16, wall('#dfe3e0'), 0, 0, -z + .1);
    for (let i = 0; i <= 4; i++)
      for (const e of [-1, 1])
        cyl(g, .07, e > 0 ? 3.1 : 3.6, '#9aa3a6', -w / 2 + .2 + i * (w - .4) / 4, 0, e * (z - .2), {n: 8});
    add(g, new T.BoxGeometry(w + .7, .1, d + .9), tonDen(w, d, '#8d9a99'), 0, 3.5, 0, {r: [.06, 0, 0]});
    for (let i = 0; i < 5; i++) {
      const X = -w / 2 + 2 + i * 3.25;
      box(g, 1.3, .06, .8, '#7a5a42', X, .72, 0);
      for (const a of [-.55, .55])
        box(g, .06, .72, .7, '#5f6468', X + a, 0, 0);
      for (const b of [-1, 1])
        box(g, 1.3, .42, .3, '#8a6a4e', X, 0, b * .75);
    }
    for (let i = 0; i < 4; i++)
      moto(v(x + 3 + i * 1.1, y - z - 1.3), 1.4, ['#22262a', '#7a1f24', '#2b3f66', '#5d6468'][i]);
  }

  { // ================= Biệt thự mái ngói sẫm phía tây nam, sân thể thao xi măng cạnh đó
    const g = datN('bietThu'), [x, y, , , w, d] = nha.bietThu, z = d / 2, ngoi = M('#5b5f70', {map: C.grey, side: T.DoubleSide}), vo = wall('#e9e4d6'), H = 4.2;
    box(g, w, H, d, vo, 0, 0, 0);
    box(g, w + .06, .6, d + .06, '#6f6a66', 0, 0, 0);
    hip(g, w, d, H, 3.6, ngoi, .8);
    for (const [X, W, D, r] of [[3.4, 8.4, 5, 2.9], [-5.4, 6.4, 2.6, 2.2]]) { // hai khối nhô ra mặt đông
      box(g, W, H, D, vo, X, 0, z + D / 2);
      const t = quay(g, X, 0, z - 1, Math.PI / 2), dai = D + 6;
      hip(t, Math.max(dai, W + .2) + 1, W, H, r, ngoi, .6);
      win(g, 2.2, 1.9, X, .9, z + D + .02, '#e9ece6');
    }
    box(g, 1.8, 2.7, .1, '#5d3b28', -1.4, .1, z + .04);
    for (const X of [-9.6, 9.4])
      win(g, 1.7, 1.7, X, 1, z + .02, '#e9ece6');
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        win(quay(g, s * w / 2, 0, -4 + i * 4, s * Math.PI / 2), 1.6, 1.6, 0, 1.1, .02, '#e9ece6');
    for (let i = 0; i < 5; i++)
      win(quay(g, -8.6 + i * 4.3, 0, -z, Math.PI), 1.6, 1.5, 0, 1.1, .02, '#e9ece6');
    const co = M('#fff', {side: T.DoubleSide, roughness: .95, map: tx(256, 256, (c, a, b) => { // gạch trồng cỏ
      c.fillStyle = '#7f9468';
      c.fillRect(0, 0, a, b);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          c.fillStyle = (i * 3 + j) % 3 ? '#a3ab98' : '#8fa081';
          c.fillRect(i * 64 + 5, j * 64 + 5, 54, 54);
        }
      noise(c, a, b, 2500, .2, ['#5f7a48', '#c3c8b8'], 4);
    }, [1, 1])});
    san([[177, -2432.6], [197, -2432], [197.4, -2441.6], [174, -2441.6]], co, .08, 2, 4);
    san([[186.4, -2441.6], [197.4, -2441.6], [197.4, -2464], [186.4, -2464]], co, .08, 2, 4);
    const ke = M('#fff', {side: T.DoubleSide, roughness: .95, map: tx(256, 512, (c, a, b) => {
      c.fillStyle = '#b3aa9b';
      c.fillRect(0, 0, a, b);
      noise(c, a, b, 5000, .16, ['#8b8274', '#d3cbbd'], 4);
      c.strokeStyle = '#e6e4da';
      c.lineWidth = 4;
      c.strokeRect(14, 14, a - 28, b - 28);
      c.strokeRect(34, 14, a - 68, b - 28);
      for (const q of [.32, .5, .68]) {
        c.beginPath();
        c.moveTo(14, b * q);
        c.lineTo(a - 14, b * q);
        c.stroke();
      }
    })});
    san([[155.6, -2443.6], [166, -2443.4], [165.4, -2463.4], [155, -2463]], ke, .1, 2, 0);
    for (const X of [155.2, 165.9])
      cyl(dat(X, -2453.4, 0, -1), .05, 1.6, '#5f6a70', 0, 0, 0, {n: 8});
    add(dat(160.5, -2453.4, 0, -1), new T.PlaneGeometry(10.6, .75), M('#e8ebe6', {side: T.DoubleSide, transparent: true, opacity: .45}), 0, 1.15, 0, {c: false});
  }

  // ================= nhà dân dọc ngõ
  nhaDan('maiDo', {tg: '#d9cdb4', mai: 'red', doc: 1});
  nhaDan('maiDen', {tg: '#dfe0da', mai: '#59606c', tang: 2, doc: 1});
  nhaDan('maiHong', {tg: '#cfc6b6', mai: 'red', h: 3, cao: .9});
  nhaDan('xamNho', {tg: '#c4c1b8', mai: '#8b9096', h: 2.7, cao: .7, doc: 1});
  nhaDan('xanhDay', {tg: '#c9ccc8', mai: '#6d7a80', h: 2.8, cao: .6});
  nhaDan('maiBang', {tg: '#e4dfd0', mai: 'bang', hien: 'red'});
  nhaDan('maiDai', {tg: '#d9ccb2', mai: 'red', doc: 1, cuon: 1});
  nhaDan('xamDai', {tg: '#d2cec2', mai: '#b0aca4', doc: 1, h: 3.3, cao: 1});
  { // nhà lớn hai mái tôn xanh song song, máng trắng ở giữa
    const g = nhaDan('xanhLon', {tg: '#d8dfe0', mai: 'bang', tang: 2, cuon: 1}), [, , , , w, d] = nha.xanhLon;
    for (const e of [-1, 1])
      add(g, new T.BoxGeometry(w / 2 - .1, .1, d + .8), tonDen(d, 4, '#5f8f9a'), e * w / 4, 8.25, 0, {r: [0, 0, -e * .1]});
    box(g, .7, .5, d + .6, TRANG, 0, 8.2, 0);
    box(g, w, .1, 4, '#a8624e', 0, -.02, d / 2 + 2);
  }
  for (const [k, m, h] of [['tonGi', '#96584a', 2.7], ['tonLam', '#8ea6b4', 2.8], ['tonCuoi', '#8f5548', 2.5]]) { // mấy lán tôn cũ sau nhà xứ
    const g = datN(k), [, , , , w, d] = nha[k];
    box(g, w, h - .3, .14, '#8d8577', 0, 0, -d / 2 + .1);
    box(g, w * .5, h - .3, d - .4, wall('#b9b1a0'), -w / 4, 0, -.1);
    for (let i = 0; i <= 4; i++)
      cyl(g, .06, h - .1, '#7f7a70', -w / 2 + .15 + i * (w - .3) / 4, 0, d / 2 - .15, {n: 6});
    add(g, new T.BoxGeometry(w + .5, .08, d + .7), tonDen(w, d, m), 0, h, 0, {r: [.07, 0, 0]});
  }

  // ================= cây: vị trí và tán theo ảnh vệ tinh
  for (const [x, y, h, r] of [
    [217, -2444.2, 11, 7], [203, -2451.6, 4.6, 2.2], [210.6, -2456.6, 7, 3.6], [199.6, -2446.4, 6, 2.6], [199.6, -2450.6, 5.6, 2.4], [223.6, -2459.4, 9.5, 5.6],
    [213.9, -2464.6, 8.4, 3.9], [220.6, -2483.4, 8.4, 3.8], [237.4, -2446.4, 12.5, 7.6], [248.6, -2450.6, 12.5, 7.6], [255.6, -2438.4, 11, 6.2], [236, -2425.4, 10, 5.4],
    [229.6, -2442, 9, 4.4], [260.8, -2448, 9.5, 5], [275.6, -2471.6, 10, 5.4], [243.4, -2458.4, 7, 3.4], [254.4, -2480, 4, 2.2], [246.4, -2478.6, 3.4, 2],
    [195.4, -2392.6, 8, 4.4], [201, -2391.6, 5, 2.4], [203.6, -2396, 3, 1.4], [206.6, -2397.6, 3, 1.4], [195.4, -2459, 5.4, 2.8], [194.8, -2449.4, 5, 2.4],
    [171, -2444.6, 5.4, 2.6], [170.4, -2456.6, 6, 3], [169.6, -2462.4, 6, 3], [160.4, -2470.6, 6.4, 3.4], [156, -2479.6, 9, 5], [173, -2434.8, 7, 3.4], [186.8, -2470, 5, 2.6],
    [192.6, -2476, 5, 2.2], [205.6, -2466, 4, 2]
  ])
    cay('A', x, y, h, r);
  for (const [x, y, h] of [[199.4, -2399.4, 3], [191, -2407, 5.4], [189, -2414, 3], [198.8, -2430, 2.2], [223.9, -2399.2, 1.8]])
    palm(v(x, y, 0), h, 10, h > 5 ? 3 : 1.8);
  for (let i = 0; i < 9; i++) // hàng cây thấp sát cánh đông và dọc tường tây
    cay('S', i < 5 ? 217 : 199.2, i < 5 ? -2405.6 - i * 2 : -2415 - (i - 5) * 4, 1.2, .7);
}
