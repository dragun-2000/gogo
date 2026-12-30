// Nhà văn hóa - khu thể thao Thôn Phố, phía tây đường Hồ Chí Minh, ngay nam ngã tư Thạch Quảng.
// Cổng, hàng rào, bồn cây: ảnh đường phố 8/2025. Nhà, sân, chữ trên cổng: ảnh 7/2024 và 5/2022. Vị trí: ảnh vệ tinh.
// Trong nhóm: x là mét về phía bắc dọc hàng rào, z là mét về phía đường, gốc nằm trên hàng rào.
import * as T from 'three';

export const NVH = {s: -26.3, t: -14.5, nam: -16, bac: 3.7, sau: -34}; // gốc nhóm, hai đầu hàng rào, lưng nhà
const XANH = '#6d9fc2', NHAT = '#a9c8d8', KEM = '#e3dcc4', DEN = '#2a2522';

export function nhaVanHoa(canh) {
  const {grp, st, WE, box, cyl, add, M, tx, noise, wall, roofM, inn, sign, flag, DP, palm} = canh;
  const g = grp(st(NVH.s, NVH.t), WE);
  const P = (x, z, y = 0) => st(NVH.s + x, NVH.t + z, y);

  // ---- nền: sân xi măng cũ, lối vào, bồn đất cao phía bắc
  const xm = tx(512, 512, (c, w, h) => {
    c.fillStyle = '#9c917d';
    c.fillRect(0, 0, w, h);
    noise(c, w, h, 9000, .32, ['#6f6656', '#bdb39d', '#7f7664'], 6);
    c.strokeStyle = 'rgba(80,72,58,.35)';
    c.lineWidth = 2;
    for (const k of [0, 256]) {
      c.strokeRect(k, 0, 256, 256);
      c.strokeRect(k, 256, 256, 256);
    }
  }, [1, 1]);
  const xmM = M('#fff', {map: xm, roughness: .95});
  const san = (x0, x1, z0, z1, y, m = xmM) => {
    const q = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), u = q.attributes.uv;
    for (let i = 0; i < u.count; i++)
      u.setXY(i, u.getX(i) * (x1 - x0) / 6, u.getY(i) * (z1 - z0) / 6);
    add(g, q, m, (x0 + x1) / 2, y, (z0 + z1) / 2, {c: false});
  };
  san(NVH.nam - .2, NVH.bac + .2, -16, 0, .06);
  san(NVH.nam - .2, NVH.bac + 1, 0, 7.1, .05);
  const dat = '#6f6350', bo = '#8d877b';
  box(g, 6.2, .16, 4.6, dat, 1.7, 0, 2.5);
  for (const [w, d, x, z] of [[6.4, .16, 1.7, 4.85], [.16, 4.7, -1.45, 2.5], [.16, 4.7, 4.85, 2.5]])
    box(g, w, .24, d, bo, x, 0, z);
  // tấm đan rãnh thoát nước sát mép đường
  for (let x = NVH.nam + .6; x < NVH.bac; x += 1.25)
    box(g, 1.2, .06, .75, '#979080', x, .02, 6.6, {c: false});

  // ---- sân cầu lông và lưới
  const vach = '#e9e5da';
  for (const x of [-10.1, -8.7, -5.4, -1.4, 1.9, 3.3])
    box(g, .05, .012, 6.1, vach, x, .062, -8.2, {c: false});
  for (const z of [-11.25, -10.8, -8.2, -5.6, -5.15])
    box(g, 13.4, .012, .05, vach, -3.4, .062, z, {c: false});
  for (const z of [-11.4, -5])
    cyl(g, .035, 1.6, '#c9cccb', -3.4, .05, z);
  const luoi = tx(256, 32, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f1efe6';
    c.fillRect(0, 0, w, 5);
    c.strokeStyle = 'rgba(80,60,45,.8)';
    for (let i = 0; i < w; i += 6) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, h);
      c.stroke();
    }
    for (let j = 6; j < h; j += 6) {
      c.beginPath();
      c.moveTo(0, j);
      c.lineTo(w, j);
      c.stroke();
    }
  }, [1, 1]);
  add(g, new T.PlaneGeometry(6.4, .7), M('#fff', {map: luoi, alphaTest: .4, side: T.DoubleSide}), -3.4, 1.27, -8.2, {r: [0, Math.PI / 2, 0], c: false});
  for (const [x, z] of [[-3.9, -14.8], [2.6, -14.8], [-13.6, -2.2]])
    cyl(g, .05, 5.4, '#c4c7c6', x, 0, z);

  // ---- hàng rào: chân tường xanh ô kem, trên là ô bê tông có tranh trúc và hoa
  const tranh = [0, 1].map(k => M('#fff', {roughness: .9, map: tx(64, 192, (c, w, h) => {
    c.fillStyle = '#e8e0c6';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = k ? '#c79a35' : '#2f8a5c';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(30, h - 14);
    c.quadraticCurveTo(k ? 44 : 26, h / 2, 34, 18);
    c.stroke();
    for (let i = 0; i < 11; i++) {
      c.beginPath();
      const y = 24 + i * 14, d = i % 2 ? 1 : -1;
      k ? c.arc(32 + d * 11, y, 7, 0, 7) : c.ellipse(32 + d * 12, y, 12, 4, d * .6, 0, 7);
      c.fill();
    }
  }, [1, 1])}));
  const tru = (x, h = 1.95, w = .3) => {
    box(g, w, h - .16, w, XANH, x, 0, 0);
    box(g, w + .12, .07, w + .12, XANH, x, h - .2, 0);
    box(g, w + .2, .1, w + .2, NHAT, x, h - .1, 0);
  };
  const oRao = (a, b) => {
    const w = b - a, x = (a + b) / 2, s = w - .1;
    box(g, w, .3, .24, XANH, x, 0, 0);
    box(g, w, .5, .14, XANH, x, .3, 0);
    box(g, s - .1, .27, .2, KEM, x, .36, 0);
    box(g, w, .13, .26, XANH, x, .72, 0);
    box(g, w, .09, .24, NHAT, x, 1.67, 0);
    for (const y of [.86, 1.57])
      box(g, s, .09, .13, KEM, x, y, 0);
    const n = Math.max(3, Math.round(s / .46)), b0 = s / n;
    for (let i = 0; i <= n; i++) {
      const u = x - s / 2 + i * b0;
      box(g, .06, .7, .1, KEM, u, .9, 0, {c: false});
      if (i == n)
        break;
      box(g, .18, .54, .1, tranh[i % 2], u + b0 / 2, .98, 0, {c: false});
      for (const y of [1.08, 1.36])
        box(g, b0, .05, .08, KEM, u + b0 / 2, y, 0, {c: false});
    }
  };
  const nam = [-16, -13.7, -11.6, -9.3], bac = [-2.3, -.3, 1.7, 3.7];
  for (const L of [nam, bac])
    for (let i = 1; i < 4; i++)
      oRao(L[i - 1] + .15, L[i] - .15);
  for (const x of [-16, -13.7, -11.6, -.3, 1.7, 3.7])
    tru(x);
  // tờ áp phích đỏ cạnh cổng: chữ trong ảnh không đọc được nên chỉ để mảng màu
  box(g, .75, .72, .03, '#b3202c', -10.1, .88, .13);
  box(g, .34, .4, .035, '#e6d9d2', -10.1, 1, .13);

  // ---- ba trụ cổng trát đá rửa xám, mũ xanh
  const da = DP.tuong('#a5a7ab', 1, 0);
  const truCong = (x, h, w) => {
    box(g, w, h - .36, w, da, x, 0, 0);
    box(g, w + .08, .28, w + .08, XANH, x, h - .36, 0);
    box(g, w + .16, .06, w + .16, NHAT, x, h - .4, 0);
    box(g, w + .24, .1, w + .24, NHAT, x, h - .1, 0);
  };
  truCong(-9.3, 3, .56);
  truCong(-4.5, 3, .56);
  truCong(-2.3, 2.34, .46);

  // ---- cánh cổng sắt: khung đen, nan trắng ngang, ô trám ở giữa; k là phía bản lề
  const canhCong = (x, k, xoay) => {
    const q = new T.Group(), R = 2.08, H = 2.32, nan = '#e6e2d6';
    q.position.set(x, .1, 0);
    q.rotation.y = xoay;
    g.add(q);
    for (const u of [.04, R - .04])
      box(q, .08, H, .06, DEN, k * u, 0, 0);
    for (const y of [0, H - .07])
      box(q, R, .07, .06, DEN, k * R / 2, y, 0);
    box(q, .035, H - .1, .04, nan, k * R * .5, .05, 0, {c: false});
    const cao = 1.12, r = .5; // ô trám
    for (let i = 1; i < 15; i++) {
      const y = i * H / 15, v = Math.max(0, r - Math.abs(y - cao)), l = R - .16 - v;
      box(q, l, .035, .035, nan, k * (.08 + l / 2), y, 0, {c: false});
    }
    const L = r * Math.SQRT2;
    for (const s of [-1, 1]) {
      const e = add(q, new T.BoxGeometry(L, .05, .06), nan, k * (R - .05 - r / 2), cao + s * r / 2, 0, {r: [0, 0, s * k * Math.PI / 4]});
      e.castShadow = false;
      for (const m of [.68, .4])
        add(q, new T.BoxGeometry(L * m, .035, .05), DEN, k * (R - .05 - r * m / 2), cao + s * r * m / 2, 0, {r: [0, 0, s * k * Math.PI / 4], c: false});
      add(q, new T.BoxGeometry(L * .42, .03, .045), DEN, k * (R - .3), cao + s * .1, 0, {r: [0, 0, -s * k * Math.PI / 4], c: false});
    }
  };
  canhCong(-9, 1, .2);
  canhCong(-4.8, -1, .3);
  box(g, .06, 2.1, 1.5, DEN, -2.6, .08, -1); // cửa nhỏ mở gập vào trong

  // ---- băng chữ trên cổng, hai đầu vát ra ngoài
  {
    const B = 3.2, H = .74, HB = .54;
    const s = new T.Shape([[-2.5, 0], [2.5, 0], [B, H], [2.3, H], [2.11, HB], [-2.11, HB], [-2.3, H], [-B, H]].map(p => new T.Vector2(...p)));
    const mat = M('#fff', {roughness: .6, map: tx(1536, 178, (c, w, h) => {
      const X = x => (x + B) / (2 * B) * w, Y = y => h - y / H * h;
      c.fillStyle = '#cf2a27';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#e6c35a';
      c.lineWidth = 5;
      for (const k of [-1, 1]) {
        c.beginPath();
        [[1.6, .02], [2.3, H - .02], [B - .04, H - .02], [2.48, .02]].forEach(([x, y]) => c.lineTo(X(k * x), Y(y)));
        c.closePath();
        c.stroke();
      }
      const vang = '#f0d27a', chu = (t, x, y, z, m) => {
        c.font = `800 ${z}px "Arial Black","Segoe UI",Arial`;
        c.lineWidth = z * .07;
        c.strokeStyle = '#8f6a1c';
        c.strokeText(t, X(x), Y(y), m);
        c.fillStyle = vang;
        c.fillText(t, X(x), Y(y), m);
      };
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      chu('ỦY BAN NHÂN DÂN', -1.42, .41, 13, 170);
      chu('XÃ THẠCH QUẢNG', -1.42, .34, 13, 170);
      chu('NHÀ VĂN HÓA - KHU THỂ THAO', .42, .37, 62, 740);
      chu('THÔN PHỐ', .12, .125, 58, 330);
      c.fillStyle = '#f6d34c';
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 23 : 59, a = -Math.PI / 2 + i * Math.PI / 5;
        c.lineTo(X(2.4) + r * Math.cos(a), Y(.35) + r * Math.sin(a));
      }
      c.fill();
      // búa liềm
      c.save();
      c.translate(X(-2.4), Y(.36));
      c.beginPath();
      c.arc(0, 0, 46, -1.25, 2.2);
      c.arc(-13, -7, 41, 1.75, -.95, true);
      c.closePath();
      c.fill();
      c.lineCap = 'round';
      c.strokeStyle = '#f6d34c';
      c.lineWidth = 11;
      c.beginPath();
      c.moveTo(-28, 32);
      c.lineTo(-44, 46);
      c.stroke();
      c.beginPath();
      c.moveTo(-20, -18);
      c.lineTo(32, 38);
      c.stroke();
      c.translate(-24, -22);
      c.rotate(-Math.PI / 4);
      c.fillRect(-20, -9, 38, 18);
      c.restore();
    }, [1, 1])});
    const q = new T.Group();
    q.position.set(-6.9, 3.02, 0);
    g.add(q);
    add(q, new T.ExtrudeGeometry(s, {depth: .2, bevelEnabled: false}), '#b9251f', 0, 0, -.1);
    const f = new T.ShapeGeometry(s), p = f.attributes.position, u = f.attributes.uv;
    for (let i = 0; i < p.count; i++)
      u.setXY(i, (p.getX(i) + B) / (2 * B), p.getY(i) / H);
    add(q, f, mat, 0, 0, .112, {c: false});
    // cờ đuôi nheo bảy màu
    ['#a9d8c0', '#dd6f93', '#7fb9dc', '#e2a93a', '#e8d63c', '#54408f', '#d9603a'].forEach((mau, i) => {
      const x = -2.75 + i * .92, y = Math.abs(x) > 2.2 ? H : HB;
      cyl(q, .012, .9, '#c8c8c2', x, y, 0, {n: 5});
      const c = new T.Shape([[0, .88], [.17, .62], [.13, .3], [.03, .12]].map(p => new T.Vector2(...p)));
      add(q, new T.ShapeGeometry(c), M(mau, {side: T.DoubleSide}), x, y, 0, {r: [0, -.5, 0]});
    });
  }

  // ---- nhà họp: tường vàng kem, hiên lát gạch đỏ, mái tôn có diềm xanh trùm ra trước
  {
    const q = new T.Group(), W = 10, H = 3.35, F = -4; // F: mặt tường so với mép mái trước
    q.position.set(-6, 0, -15.6);
    q.rotation.y = .13;
    g.add(q);
    const vang = wall('#dcc184');
    box(q, W + .4, .16, 4.2, '#8f4a3a', 0, 0, F + 2.1);
    box(q, W + .4, .165, 4.2, '#8d4b3c', 0, 0, F + 2.1);
    box(q, W - .4, .14, 1.35, '#9a9385', .2, .16, F + .62);
    box(q, W - .4, .13, .95, '#a59e90', .2, .3, F + .45);
    box(q, W, H, 13.5, vang, 0, 0, F - 6.75);
    // gian trái có cửa sổ, mái hắt cong; ba cửa đi bên phải
    const khung = '#4a443d';
    box(q, 1.15, 1.35, .1, khung, -3.5, 1.05, F + .02);
    box(q, .04, 1.35, .13, '#8a8274', -3.5, 1.05, F + .02);
    add(q, new T.CylinderGeometry(1, 1, .5, 14, 1, false, -.95, 1.9), '#6b4532', -3.5, 1.95, F + .25, {r: [-Math.PI / 2, 0, 0]}).scale.set(1, 1, .72);
    for (const [x, w] of [[-1.75, .8], [-.45, 1.1], [1.7, 1.1], [3.85, 1.1]]) {
      box(q, w, 2.1, .1, khung, x, .43, F + .02);
      box(q, .03, 2.05, .13, '#77706a', x, .45, F + .02);
      for (const k of [-.27, .27])
        box(q, w * .42, .16, .1, '#2b2824', x + k * w, 2.62, F + .02);
    }
    for (const x of [-1.15, .62, 2.78, 4.85]) {
      cyl(q, .13, H - .5, '#e2cd98', x, .43, F + 1.1, {n: 14, r1: .11});
      box(q, .4, .14, .4, '#cfa95a', x, H - .2, F + 1.1);
    }
    box(q, 6.4, .55, 1.4, vang, 1.85, H - .1, F + .7);
    sign(q, 6.2, .5, '#e2cc95', [['THÔN PHỐ', .5, .54, .66, '#b3342b', '#e8d9a0']], 1.85, H - .08, F + 1.42, {px: 768});
    box(q, .8, .75, .04, '#a8372c', .62, 1.5, F + .1);
    // ghế băng gỗ dưới hiên
    for (const x of [-.4, 1.8, 4]) {
      box(q, 1.5, .06, .4, '#6d3f2a', x, .85, F + .55);
      box(q, 1.5, .5, .05, '#6d3f2a', x, .95, F + .37);
      for (const k of [-.68, .68])
        box(q, .06, .43, .38, '#5a3322', x + k, .43, F + .55);
    }
    // mái tôn đỏ, diềm tôn xanh, viền đỏ
    const D = 18, a = .1;
    for (const k of [-1, 1])
      add(q, new T.BoxGeometry(W / 2 + .75, .08, D), roofM('red', D, 6), k * (W / 4 + .3), 4.95 - .02, -D / 2 + .3, {r: [0, 0, -k * a]});
    box(q, W + 1.1, 1.05, .07, roofM('green', W, 4), 0, 3.85, .3);
    box(q, W + 1.2, .1, .14, '#8c2f28', 0, 4.9, .32);
    for (const k of [-1, 1])
      box(q, .06, .9, D, roofM('green', D, 4), k * (W / 2 + .52), 3.85, -D / 2 + .3);
    for (const x of [-5.3, -1.75, 1.75, 5.3])
      cyl(q, .05, 3.9, '#b4b8b7', x, 0, .1);
    // bạt đen che nắng phía bắc, vách tôn phía nam
    const bat = M('#23272a', {side: T.DoubleSide, roughness: 1}), b = new T.PlaneGeometry(4, 3.5, 14, 1), v = b.attributes.position;
    for (let i = 0; i < v.count; i++)
      v.setZ(i, Math.sin(v.getX(i) * 7) * .09);
    b.computeVertexNormals();
    add(q, b, bat, W / 2 + .35, 2.1, F + 2.1, {r: [0, Math.PI / 2, 0]});
    box(q, .06, 2.4, 4, roofM('grey', 4, 4), -W / 2 - .45, 1.4, F + 2.1);
    box(q, .14, 1.4, 4, wall('#cfcabb'), -W / 2 - .45, 0, F + 2.1);
    box(q, 1.5, .5, .04, '#c9342c', -3.4, 2.6, F + .04);
  }
  flag(P(.1, -15), 4.2);
  flag(P(5, 5.8), 3.4); // trước trụ ốp gạch của tiệm bên cạnh

  // ---- tường rào trắng phía nam
  {
    const w = wall('#dcdcd5');
    box(g, .16, 1.9, 15.6, w, NVH.nam - .25, 0, -7.9);
    for (let z = 0; z > -16; z -= 3.1)
      box(g, .26, 2.05, .26, w, NVH.nam - .25, 0, z);
  }

  // ---- trước cổng: bàn ghế đá, bồn hoa, biển trên thân cây, cây cụt phía nam
  {
    const da2 = '#9c9688', y = .16;
    cyl(g, .24, .12, da2, 2.05, y, 3.35, {n: 16, r1: .3});
    cyl(g, .3, .45, da2, 2.05, y + .1, 3.35, {n: 16, r1: .2});
    cyl(g, .56, .08, '#a8a294', 2.05, y + .55, 3.35, {n: 24, r1: .6});
    const ghe = (x, z, ry, c) => {
      const q = new T.Group();
      q.position.set(x, y, z);
      q.rotation.y = ry;
      g.add(q);
      box(q, 1.3, .07, .36, da2, 0, .4, 0);
      add(q, new T.BoxGeometry(1.3, .42, .07), c, 0, .72, -.2, {r: [-.15, 0, 0]});
      for (const k of [-.45, .45])
        box(q, .12, .4, .32, da2, k, 0, 0);
    };
    ghe(.95, .75, 0, '#8b867a');
    ghe(2.9, .85, 0, '#7c4236');
    ghe(3.35, 2.4, -1.35, '#7c4236');
    for (const [w, d, x, z] of [[2, .12, -.2, 1.15], [2, .12, -.2, 2.35], [.12, 1.3, -1.2, 1.75], [.12, 1.3, .8, 1.75]])
      box(g, w, .36, d, '#a39d90', x, y, z);
    box(g, 1.9, .3, 1.1, '#594a38', -.2, y, 1.75);
    for (const [x, z, h] of [[-.7, 1.6, .9], [-.1, 1.9, 1.2], [.4, 1.6, 1.35]]) {
      const p = P(x, z, .4);
      DP.them('bui', p.x + canh.sc.position.x, p.y + canh.sc.position.y, p.z + canh.sc.position.z, h, h * .45);
    }
    sign(g, .56, .75, '#3f6f8e', [['XE ÔM', .5, .5, .3, '#e6ece8']], 2.55, 1.75, 2.35, {px: 128});

    // cây bị cưa cành, bồn tròn
    const cx = -13, cz = 2.1, vo = '#6c5a4b';
    cyl(g, 1.25, .2, '#8d877b', cx, .02, cz, {n: 18});
    cyl(g, 1.1, .24, '#55603a', cx, .02, cz, {n: 18});
    cyl(g, .17, 3.6, vo, cx, 0, cz, {r1: .13});
    const canhCay = (x, y0, z, dx, dy, dz, r) => {
      const v = new T.Vector3(dx, dy, dz), e = add(g, new T.CylinderGeometry(r * .7, r, v.length(), 7), vo, x + dx / 2, y0 + dy / 2, z + dz / 2);
      e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    };
    canhCay(cx, 3.4, cz, -.55, 2.3, .1, .1);
    canhCay(cx, 3.5, cz, .1, 2.6, -.2, .11);
    canhCay(cx, 3.2, cz, .95, 1.7, .2, .1);
    canhCay(cx + .5, 4.1, cz + .1, .1, 1.2, .1, .06);
    canhCay(cx - .3, 4.6, cz, -.4, 1, -.2, .06);
    canhCay(cx, 1.9, cz, .45, .6, .1, .05);
  }

  // dừa sau vách phía nam
  palm(P(-19, -17), 8.2, 15, 3.6);
}

// Cây lớn quanh nhà văn hóa: [s, t, cao, bán kính tán]
export const CAY_NVH = [
  [NVH.s + 2.6, NVH.t + 1.9, 10.5, 5.2], [NVH.s + 4.4, NVH.t - 3.4, 9.5, 4], [NVH.s + 9.5, NVH.t - 15, 11, 5.4], [NVH.s + 6, NVH.t - 24, 11.5, 5.6],
  [NVH.s + 15, NVH.t - 24, 11, 5.4], [NVH.s - 18, NVH.t - 24, 12, 6], [NVH.s - 22, NVH.t - 18, 11, 5.4], [NVH.s - 14, NVH.t - 31, 11.5, 5.4]
];
