// Vườn Hoa Doanh Thu: chỗ tắm suối, nghỉ mát mùa hè ở thôn Nội Thành (vùng Thạch Lâm cũ).
// Theo ảnh khách chụp 2022-2023: cổng tre lợp lá quấn hoa, chòi lá lan can đỏ bên suối, bàn tròn đỏ, đu cao quấn vải đỏ,
// cầu đỏ, cây hoa hồng, guồng nước, bè tre, võng xanh ngọc, dây hoa treo, luống hoa hình sao, đập tràn.
// Hàng chòi, đường, khúc suối, đập đặt theo ảnh vệ tinh; các món nhỏ thì ước chừng chỗ.
import * as T from 'three';
import {trongHoa} from '../common/flowers.js';
import {docDuLieu} from '../../village/region/data.js';
import {DAT_VUON, CAU_DO, BE_TRE, SAN_CHOI, DAO, LOI_VUON, sanVuon} from '../../data/doanh-thu-garden.js';

const DO = '#c22a2a', NAU = '#6b4a30', TRE = '#b88748', DA = '#8c877a', HONG = '#f0569a';

export function dungVuonHoa(canh) {
  if (!canh.vung?.G)
    return;
  const {D, scene, M, tx, W3, grp, box, add, cyl, sign, TRG, DP, gm, flat, ghep, thacMay} = canh;
  thacMay?.tuyen.push(...LOI_VUON.flatMap(([x, y]) => [x, -y]));
  const V = docDuLieu(canh.vung.G, D, canh.gy, ghep, thacMay), z = (x, y) => V.tam(x, y);
  const G = canh.sc = new T.Group(), {bong, khom, r} = trongHoa(canh);
  const huong = (fx, fy) => Math.atan2(fx, -fy);
  const dat = (x, y, a = 0, cao = 0) => grp(W3(x, y, z(x, y) + cao), a);
  const cay = (ty, x, y, h, R) => TRG(ty, x, y, z(x, y) - .1, h, R);
  const thanh = (p, a, b, R, m) => {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), e = add(p, new T.CylinderGeometry(R, R * 1.1, d.length(), 7), m);
    e.position.copy(A).addScaledVector(d, .5);
    e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return e;
  };
  const the = (x, y, cao = 0) => [x, z(x, y) + cao, -y]; // điểm theo toạ độ cảnh
  const la = M('#fff', {side: T.DoubleSide, roughness: 1, map: tx(256, 256, (c, w, h) => { // mái lá cọ khô
    c.fillStyle = '#8f7a5c';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2800; i++) {
      const x = r() * w, y = r() * h;
      c.strokeStyle = `hsla(${r(24, 40)},${r(16, 34)}%,${r(26, 62)}%,.6)`;
      c.lineWidth = r(1, 2.6);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + r(-6, 6), y + r(14, 52));
      c.stroke();
    }
  })});

  // ---- mặt đất vẽ một tấm: cỏ, đất nện, lối đi, mép suối. Cùng lưới 4 m với đất của xã nên nằm khít
  const X0 = -3200, Y0 = 5141, W = 120, H = 52, TL = 9;
  const noiNen = tx(W * TL, H * TL, (c, w, h) => {
    const X = x => (x - X0) * TL, Y = y => h - (y - Y0) * TL;
    c.fillStyle = '#6f8a3e';
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = 'round';
    const net = (L, rong, mau) => { c.beginPath(); L.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); c.lineWidth = rong * TL; c.strokeStyle = mau; c.stroke(); };
    const dom = (x, y, R, mau) => { const g = c.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), R * TL); g.addColorStop(0, mau); g.addColorStop(.6, mau); g.addColorStop(1, 'rgba(140,112,80,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); };
    for (let i = 0; i < 260; i++) { // cỏ chỗ dày chỗ thưa
      c.fillStyle = `rgba(${r(70, 150) | 0},${r(110, 150) | 0},${r(44, 70) | 0},.16)`;
      c.beginPath();
      c.ellipse(r() * w, r() * h, r(8, 60), r(8, 40), r(0, 3), 0, 7);
      c.fill();
    }
    const DAT = 'rgba(146,116,82,.92)';
    net([[-3200, 5174], [-3181, 5180], [-3168, 5184], [-3129, 5187], [-3104, 5181], [-3080, 5170]], 7, DAT);
    for (const [x, y, R] of [[-3155, 5177, 11], [-3143, 5177, 9], [-3164, 5178, 8], [-3094, 5168, 11], [-3107, 5165, 8], [-3116, 5160, 7], [-3172, 5160, 6]])
      dom(x, y, R, DAT);
    net([[-3156, 5181], [-3154, 5170], [-3150, 5160], [-3153, 5150]], 3, DAT);
    net([[-3151, 5162], [-3136, 5157.5], [-3120, 5156.5], [-3096, 5157]], 2.6, DAT);
    net([[-3151, 5162], [-3166, 5159], [-3187, 5158]], 2.4, DAT);
    net([[-3200, 5151], [-3180, 5152.5], [-3160, 5151], [-3140, 5148.5], [-3080, 5145]], 5, 'rgba(158,146,116,.95)'); // cuội, cát mép nước
    for (let i = 0; i < 9000; i++) {
      const q = r();
      c.fillStyle = q < .5 ? `rgba(40,60,20,${r(.04, .16)})` : `rgba(214,206,160,${r(.04, .16)})`;
      c.fillRect(r() * w, r() * h, r(1, 3), r(1, 3));
    }
  });
  {
    const trong = (x, y) => { let c = false; for (let i = 0, j = DAT_VUON.length - 1; i < DAT_VUON.length; j = i++) { const [a, b] = [DAT_VUON[i], DAT_VUON[j]]; if (a[1] > y != b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const v = [], u = [], id = [], nx = W / 4, ny = H / 4;
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const x = X0 + i * 4, y = Y0 + j * 4, k = v.length / 3;
        v.push(x, z(x, y) + .045, -y);
        u.push(i / nx, j / ny);
        if (i < nx && j < ny && (trong(x + 2, y + 2) || trong(x + 2, y - 1)))
          id.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
      }
    canh.geo(v, u, id, gm(noiNen, '1.'));
  }

  // ---- hoa giả màu hồng trên cây khô, chùm hoa treo
  const cayHong = (p, x, y, zz, h, mau = HONG) => {
    cyl(p, .09, h * .5, NAU, x, y, zz, {r1: .06});
    const O = [];
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4, t = r(.3, 1.15), e = [x + Math.cos(a) * h * .36 * t, y + h * r(.55, .95), zz + Math.sin(a) * h * .36 * t];
      thanh(p, [x, y + h * .45, zz], e, .025, NAU);
      const R = h * r(.05, .085); // tán là những búi tròn, cánh hoa phủ ngoài
      add(p, new T.IcosahedronGeometry(R, 1), i % 3 ? '#ee6ba3' : '#f58fb9', ...e).scale.y = .8;
      for (let k = 0; k < 70; k++) {
        const t = r(0, 6.283), c = r(-1, 1), s = Math.sqrt(1 - c * c), q = R * r(.9, 1.6);
        O.push([e[0] + Math.cos(t) * s * q, e[1] + c * q * .85, e[2] + Math.sin(t) * s * q]);
      }
    }
    bong(p, O.filter((_, i) => i % 3), .065, mau == HONG ? '#ff86b8' : mau);
    bong(p, O.filter((_, i) => i % 3 == 0), .055, '#ffc4dc');
  };
  const chum = (p, x, y, zz, dai, mau, co = .075) => {
    const O = [], n = dai * 34;
    for (let i = 0; i < n; i++)
      O.push([x + r(-.055, .055), y - i / 34, zz + r(-.055, .055)]);
    bong(p, O, co * .72, mau);
  };

  // ---- cổng tre lợp lá, hai trụ xếp cũi quấn hoa vàng, hoa tím; nhìn ra đường
  {
    const g = dat(-3156, 5181.2, huong(-.08, 1)), B = 2.35;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 22; i++) {
        const k = i % 2, y = .06 + i * .13;
        for (const e of [-.42, .42])
          thanh(g, k ? [s * B - .55, y, e] : [s * B + e, y, -.55], k ? [s * B + .55, y, e] : [s * B + e, y, .55], .065, i % 3 ? TRE : '#8d6a42');
      }
      for (const [e, m] of [[-.38, '#f2b32c'], [-.14, '#b58be0'], [.12, '#f2b32c'], [.36, '#c79bea']])
        chum(g, s * B + e, 2.8 - Math.abs(e), .56, r(1.7, 2.3), m, .1);
      cyl(g, .07, 3.5, NAU, s * (B - .35), 0, 0);
    }
    for (const y of [2.95, 3.5])
      for (const e of [-.45, .45])
        thanh(g, [-B - .9, y, e], [B + .9, y, e], .08, NAU);
    sign(g, 3.9, .52, '#5a3a22', [['VƯỜN HOA DOANH THU', .5, .52, .62, '#ff5a4a']], 0, 2.98, .5, {px: 1024});
    for (const s of [-1, 1])
      add(g, new T.BoxGeometry(2 * B + 2.6, .16, 1.35), la, 0, 3.95, s * .52, {r: [s * .55, 0, 0]});
    for (const s of [-1, 1])
      khom(g, s * (B + 1.2), 0, .9, .5, s < 0 ? '#e2324a' : '#f4c430');
  }
  // hàng rào tre dọc đường
  const rao = L => {
    for (let k = 1; k < L.length; k++) {
      const [a, b] = [L[k - 1], L[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / .2), P = i => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n];
      for (let i = 0; i < n; i++) {
        const [x, y] = P(i);
        thanh(G, the(x, y, -.1), the(x, y, 1.02 + r(-.08, .1)), .032, i % 4 ? TRE : '#8f7046');
      }
      for (const h of [.35, .8])
        for (let i = 0; i < n; i += 10)
          thanh(G, the(...P(i), h), the(...P(Math.min(n, i + 10)), h), .035, NAU);
    }
  };
  rao([[-3159.2, 5181.5], [-3168, 5180.3], [-3181, 5176.2], [-3193, 5170]]);
  rao([[-3152.8, 5181.5], [-3142, 5182.3]]);
  rao([[-3134, 5182.8], [-3128, 5183], [-3112, 5179.4]]);
  // quầy nước mái tôn đỏ cạnh đường, đúng chỗ mái đỏ trên ảnh vệ tinh
  {
    const g = dat(-3138, 5178.6, huong(-.05, 1));
    for (const x of [-3.4, 0, 3.4])
      for (const e of [-1.6, 1.6])
        cyl(g, .06, 2.7, NAU, x, -.2, e);
    for (const s of [-1, 1])
      add(g, new T.BoxGeometry(7.8, .07, 2.3), M('#a8352c', {roughness: .55, metalness: .1}), 0, 2.85, s * 1.02, {r: [s * .28, 0, 0]});
    box(g, 6.6, .95, .5, '#94704a', 0, 0, 1.2);
    box(g, 6.8, .06, .7, '#7a5534', 0, .95, 1.2);
    box(g, 6.8, 1.9, .06, '#a98a5e', 0, 0, -1.6);
    for (const [x, c] of [[-2.4, '#e9b93c'], [-1.9, '#3f8f4e'], [-1.2, '#d4472f'], [1.1, '#e88a2a'], [1.7, '#d9d2c0'], [2.5, '#3f8f4e']])
      cyl(g, .13, .3, c, x, 1.01, 1.2, {n: 10});
    for (const x of [-1.7, 1.7])
      box(g, 1.1, 1.5, .5, '#c9d5d8', x, 0, -1.2);
  }

  // ---- chòi lá dài bên suối: sàn gỗ kê cao, tám gian, lan can đỏ
  const lanCan = (p, x0, x1, zz, y, mau = DO) => {
    for (const h of [.42, .82])
      thanh(p, [x0, y + h, zz], [x1, y + h, zz], .035, mau);
    const n = Math.max(1, Math.round((x1 - x0) / .45));
    for (let i = 0; i <= n; i++)
      thanh(p, [x0 + (x1 - x0) * i / n, y, zz], [x0 + (x1 - x0) * i / n, y + .84, zz], .025, mau);
  };
  const banThap = (p, x, y, zz) => {
    box(p, 1.3, .06, .75, '#8a3a24', x, y + .32, zz);
    for (const a of [-.5, .5])
      for (const b of [-.28, .28])
        box(p, .07, .32, .07, '#6e2d1c', x + a, y, zz + b);
  };
  {
    const {x0, x1, y, d, cao} = SAN_CHOI, n = 8, w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + .5) * w, g = grp(W3(x, y, z(x, y + d / 2) + cao), 0); // z+ là phía nam, ra suối
      box(g, w, .1, d, i % 2 ? '#8b6a45' : '#94724b', 0, -.1, 0);
      for (const a of [-w / 2 + .08, w / 2 - .08])
        for (const e of [-d / 2 + .15, d / 2 - .15]) {
          cyl(g, .075, 2.3, DO, a, 0, e);
          cyl(g, .1, 2.6, DA, a, -2.65, e);
        }
      lanCan(g, -w / 2 + .1, w / 2 - .1, d / 2 - .12, 0);
      for (const s of [-1, 1])
        add(g, new T.BoxGeometry(w + .3, .2, d * .5 + 1.15), la, 0, 2.88 + (i % 2) * .04, s * (d / 4 + .15), {r: [s * .58, 0, 0]});
      thanh(g, [-w / 2, 3.68, 0], [w / 2, 3.68, 0], .13, '#7d6a4c');
      banThap(g, 0, 0, .3);
      for (const [a, c] of [[-.95, '#c9a86a'], [.95, '#b7955a']])
        box(g, .5, .04, .5, c, a, 0, .3);
      if (i % 2)
        for (let k = 0; k < 5; k++)
          chum(g, -w / 2 + .4 + k * .7, 2.2, -d / 2 + .1, r(.4, .8), k % 2 ? HONG : '#d3202a', .06);
    }
  }
  // chòi lẻ bốn cột, mái bốn phía
  const choi = (x, y, a, w = 3, cao = .45) => {
    const g = dat(x, y, a, cao);
    box(g, w, .1, w, '#8f6d47', 0, -.1, 0);
    for (const s of [-1, 1])
      for (const e of [-1, 1])
        cyl(g, .08, 2.3 + cao, NAU, s * (w / 2 - .1), -cao - .15, e * (w / 2 - .1));
    add(g, new T.ConeGeometry(w * .95, 1.7, 4, 1, true), la, 0, 2.9, 0, {r: [0, Math.PI / 4, 0]});
    add(g, new T.ConeGeometry(w * .42, .8, 4, 1, true), la, 0, 3.6, 0, {r: [0, Math.PI / 4, 0]});
    lanCan(g, -w / 2 + .1, w / 2 - .1, -w / 2 + .1, 0);
    banThap(g, 0, 0, 0);
    box(g, 1, cao / 2, .4, '#7a5a3a', 0, -cao, w / 2 + .2);
  };
  choi(-3138, 5153.2, Math.PI, 3.2);
  choi(-3164.5, 5155.6, Math.PI + .2, 3.2);
  choi(-3128, 5166, .3, 3);
  choi(-3176, 5168, -.4, 3);
  choi(-3103, 5168, .8, 3);

  // ---- bàn tròn đỏ dưới ô lợp lá
  const banDo = (x, y) => {
    const g = dat(x, y, r(0, 3));
    cyl(g, .07, 2.5, DO, 0, 0, 0);
    cyl(g, .95, .07, DO, 0, .7, 0, {n: 24});
    for (let i = 0; i < 7; i++)
      cyl(g, .17, .42, '#b02323', Math.cos(i * .9) * 1.4, 0, Math.sin(i * .9) * 1.4, {n: 14});
    add(g, new T.ConeGeometry(2.05, 1.05, 18, 1, true), la, 0, 2.75, 0);
    cyl(g, 1.75, .05, '#a39a88', 0, -.02, 0, {n: 26});
  };
  for (const [x, y] of [[-3147, 5167.4], [-3141.6, 5163.6], [-3120, 5162.6], [-3111, 5162.8]])
    banDo(x, y);

  // ---- đu cao: bốn cột tre chụm đầu, quấn vải đỏ
  {
    const g = dat(-3136, 5170.6, .35), h = 9;
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        const a = [s * 1.9, -.1, e * 1.5], b = [s * 1.15, h, -e * .12];
        thanh(g, a, b, .075, TRE);
        for (let i = 1; i < 19; i++) {
          const t = i / 19, q = a.map((v, k) => v + (b[k] - v) * t), q2 = a.map((v, k) => v + (b[k] - v) * (t + .022));
          thanh(g, q, q2, .098, i % 2 ? DO : '#e04a3c');
        }
      }
    thanh(g, [-1.6, h - .1, 0], [1.6, h - .1, 0], .1, TRE);
    for (const s of [-.38, .38])
      thanh(g, [s, h - .1, 0], [s, .62, 0], .022, '#d9cfae');
    box(g, 1, .06, .36, '#7a5534', 0, .56, 0);
    for (const s of [-1, 1])
      thanh(g, [s * 1.15, h, 0], [s * 6, 1.4, s * 1], .012, '#d33');
    // cây hoa đỏ dưới chân
    cayHong(g, 3.6, 0, 1.6, 2.6, '#e02f42');
  }

  // ---- luống hoa hình sao viền gạch, hoa vàng dọc bãi cỏ
  {
    const [cx, cy] = [-3170, 5172.4], P = Array.from({length: 10}, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 1.5 : 3.4; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
    P.forEach((p, i) => {
      const q = P[(i + 1) % 10], g = grp(W3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)), Math.atan2(q[1] - p[1], q[0] - p[0]));
      box(g, Math.hypot(q[0] - p[0], q[1] - p[1]) + .12, .5, .13, '#b9b4a8', 0, -.2, 0);
    });
    const g = dat(cx, cy);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, R = Math.sqrt(i / 26) * 1.9;
      khom(g, Math.cos(a) * R, 0, Math.sin(a) * R, .36, ['#e2324a', '#f4c430', '#f3eef6', HONG][i % 4], 1.1);
    }
  }
  for (let i = 0; i < 46; i++) {
    const [x, y] = i < 24 ? [-3192 + i * 1.05, 5165.5 + Math.sin(i) * .7] : [-3132 + (i - 24) * 1.1, 5174.6 + Math.sin(i * 2) * .6];
    khom(dat(x, y), 0, -.05, 0, r(.28, .42), i % 5 ? '#f4b41f' : '#f08a24', 1.2);
  }
  // trái tim hoa hồng để chụp ảnh
  {
    const g = dat(-3183, 5170, .5), O = [];
    for (let i = 0; i < 520; i++) {
      const t = i / 520 * 6.283;
      O.push([1.05 * Math.sin(t) ** 3 + r(-.09, .09), 1.5 + .066 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + r(-.09, .09), r(-.09, .09)]);
    }
    bong(g, O, .085, '#e23a5e');
    for (const s of [-1, 1])
      thanh(g, [s * .55, 0, 0], [s * .55, 1.1, 0], .03, NAU);
  }

  // ---- cầu đỏ cong ra đảo nhỏ
  {
    const {a, b, w} = CAU_DO, n = 14, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const P = (i, t, h = 0) => { const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; return [x + nx * t, sanVuon(V, x, y) + h, -(y + ny * t)]; };
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 4; k++) { // ván ngang
        const f = i + (k + .5) / 4;
        thanh(G, P(f, -w / 2, -.06), P(f, w / 2, -.06), .075, k % 2 ? '#8b5f3c' : '#7d5333');
      }
      for (const s of [-1, 1]) {
        for (const h of [.45, .9])
          thanh(G, P(i, s * w / 2, h), P(i + 1, s * w / 2, h), .045, DO);
        thanh(G, P(i, s * w / 2, -.12), P(i + 1, s * w / 2, -.12), .07, '#9c2222');
        thanh(G, P(i, s * w / 2, -.1), P(i, s * w / 2, .98), .05, DO);
        thanh(G, P(i + .5, s * w / 2, 0), P(i + .5, s * w / 2, .9), .025, DO);
        if (i % 4 == 2)
          thanh(G, P(i, s * w / 2, -.1), P(i, s * w / 2, -3), .07, '#4d3a30');
      }
    }
  }
  const nuoc = (x, y) => V.ganSong(x, y, 30).z;
  for (const [i, [x, y, R]] of DAO.entries()) {
    const g = grp(W3(x, y, nuoc(x, y)), 0);
    cyl(g, R, 2.4, DA, 0, -1.95, 0, {n: 20, r1: R * .94});
    cyl(g, R * .86, .08, '#7b8f45', 0, .42, 0, {n: 20});
    for (let k = 0; k < 17; k++) {
      const h = new T.IcosahedronGeometry(r(.2, .42), 1), a = k * .37 + r(-.1, .1);
      h.scale(r(.8, 1.3), r(.5, .8), r(.8, 1.2));
      add(g, h, ['#a19a8a', '#8b8575', '#958d7a'][k % 3], Math.cos(a) * R * r(.94, 1.04), r(.2, .36), Math.sin(a) * R * r(.94, 1.04), {r: [0, r(0, 3), 0]});
    }
    cayHong(g, i ? 0 : .5, .45, i ? 0 : -.4, i ? 2.7 : 3.4);
  }

  // ---- guồng nước cạnh tường kè
  {
    const x = -3191.4, y = 5154.4, g = grp(W3(x, y, nuoc(x, y) + 1.35), .5), R = 2;
    for (const e of [-.42, .42]) {
      for (const q of [R, R * .7])
        add(g, new T.TorusGeometry(q, .045, 6, 32), '#54382a', 0, 0, e);
      for (let i = 0; i < 12; i++)
        thanh(g, [0, 0, e], [Math.cos(i * .5236) * R, Math.sin(i * .5236) * R, e], .032, '#6a4833');
    }
    for (let i = 0; i < 16; i++) {
      const a = i * .3927;
      add(g, new T.BoxGeometry(.42, .05, .95), '#4b3326', Math.cos(a) * R * .92, Math.sin(a) * R * .92, 0, {r: [0, 0, a]});
    }
    thanh(g, [0, 0, -1], [0, 0, 1], .09, '#463226');
    for (const e of [-1, 1])
      for (const s of [-1, 1])
        thanh(g, [0, .1, e * .95], [s * .9, -2.6, e * 1.1], .075, NAU);
    const k = grp(W3(-3192.6, 5157.4, z(-3192.6, 5157.4) - 1.2), .3); // tường kè đá
    box(k, 9, 1.35, .5, DA, 2.6, 0, 0);
  }

  // ---- bè tre và phao
  BE_TRE.forEach(([x, y, a, dai, rong], k) => {
    const g = grp(W3(x, y, nuoc(x, y) + .1), a), n = Math.round(rong / .2);
    for (let i = 0; i < n; i++)
      thanh(g, [-dai / 2 + r(-.2, .2), 0, (i + .5) * rong / n - rong / 2], [dai / 2 + r(-.2, .2), 0, (i + .5) * rong / n - rong / 2], .095, ['#c39a5a', '#b88748', '#a77a45'][i % 3]);
    for (const e of [-.38, 0, .38])
      thanh(g, [dai * e, .12, -rong / 2], [dai * e, .12, rong / 2], .05, NAU);
    for (let i = 0; i < 2; i++)
      add(g, new T.TorusGeometry(.42, .15, 10, 24), '#17191b', dai * (i ? .66 : -.62), .04, rong * (i ? .5 : -.6) + k * .3, {r: [Math.PI / 2, 0, 0]});
  });

  // ---- đập tràn phía thượng nguồn: bậc đá, nước trắng xoá
  {
    const s = V.song.find(q => q.w == 5.5 && q.xanh.some(t => t > .9));
    let i = 0;
    s.p.forEach((p, k) => { if (Math.abs(p[0] + 3222) + Math.abs(p[1] - 5148) < Math.abs(s.p[i][0] + 3222) + Math.abs(s.p[i][1] - 5148)) i = k; });
    const p = s.p[i], q = s.p[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, w = s.wa[i] + .8, g = grp(W3(...p, s.z[i]), Math.atan2(uy, ux)); // x+ là xuôi dòng
    const bot = M('#fff', {alphaTest: .42, side: T.DoubleSide, roughness: .55, map: tx(256, 512, (c, W, H) => {
      for (let k = 0; k < 900; k++) {
        c.strokeStyle = `rgba(${r(225, 255) | 0},255,255,${r(.35, .95)})`;
        c.lineWidth = r(1, 5);
        const x = r(-20, W), y = r() * H, d = r(14, 70);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + d, y + r(-4, 4));
        c.stroke();
      }
    })});
    for (let k = 0; k < 3; k++) {
      box(g, 1.5, .55, 2 * w, k % 2 ? '#7f7a6c' : '#8a8475', k * 1.35 - 1.5, -.12 - k * .13, 0);
      add(g, new T.PlaneGeometry(2.2, 2 * w), bot, k * 1.35 - 1.2, .47 - k * .14, 0, {r: [-Math.PI / 2, -.1, 0], c: false});
    }
    add(g, new T.PlaneGeometry(6, 2 * w), bot, 5, .06, 0, {r: [-Math.PI / 2, 0, 0], c: false});
    for (let k = 0; k < 34; k++) {
      const e = r(.3, .85), h = new T.IcosahedronGeometry(e, 1);
      h.scale(1, .7, 1.2);
      add(g, h, ['#938d7e', '#7d786b', '#a59e8c'][k % 3], r(-2.6, 5), .1, (k % 2 ? 1 : -1) * w * Math.sqrt(r()));
    }
  }

  // ---- cây cao tán xanh, võng, dây hoa treo, dây đu ra suối
  const CAY = [[-3150, 5172, 10], [-3144.6, 5171.4, 11], [-3158, 5168.6, 10.5], [-3160.4, 5162.8, 11.5], [-3154.4, 5163.6, 10], [-3145, 5158.6, 11], [-3134, 5161.2, 10.5], [-3127, 5171.8, 11], [-3121, 5168.8, 10], [-3115, 5170.8, 11.5], [-3108.6, 5172, 10], [-3125, 5157.8, 10.5], [-3107, 5159, 9.5], [-3099, 5160.6, 10.5], [-3091, 5159, 11], [-3167, 5164.6, 10], [-3172, 5157.6, 9.5], [-3189, 5162, 11], [-3180, 5162.6, 10], [-3195, 5158, 11.5], [-3088, 5164, 10]];
  CAY.forEach(([x, y, h], i) => {
    cay('ABC'[i % 3], x, y, h, 2.9 + r(0, .8));
    if (i % 3 == 0)
      cyl(dat(x, y), .75, .3, '#b3aa98', 0, -.1, 0, {n: 16, r1: .7});
  });
  cay('B', -3152.4, 5152.6, 12.5, 4.2);
  { // dây đu ra suối, buộc trên cành cây cao
    const [x, y] = [-3152.4, 5149.6];
    thanh(G, the(-3152.4, 5152.6, 8.4), [x, z(-3152.4, 5152.6) + 8.6, -y], .1, NAU);
    thanh(G, [x, z(-3152.4, 5152.6) + 8.6, -y], [x, nuoc(x, 5147) + 1.7, -5148.6], .02, '#e8dfc4');
  }
  const VAI = M('#1fa9a0', {side: T.DoubleSide, roughness: .8});
  const vong = (a, b) => {
    const [A, B] = [the(a[0], a[1], 1.55), the(b[0], b[1], 1.55)].map(q => new T.Vector3(...q)), d = B.clone().sub(A), n = new T.Vector3(-d.z, 0, d.x).normalize(), v = [], u = [], id = [];
    for (let i = 0; i <= 12; i++) {
      const t = .16 + .68 * i / 12, k = (i / 12 - .5) * 2, rong = .1 + .5 * Math.sqrt(1 - k * k * .95), c = A.clone().addScaledVector(d, t);
      c.y -= .75 * (1 - (2 * t - 1) ** 2) + .1;
      for (const s of [-1, 0, 1]) {
        v.push(c.x + n.x * s * rong, c.y + (s ? .22 : 0) * (1 - k * k), c.z + n.z * s * rong);
        u.push(i / 12, s);
      }
      if (i)
        for (const s of [0, 1])
          id.push(i * 3 - 3 + s, i * 3 - 2 + s, i * 3 + s, i * 3 - 2 + s, i * 3 + 1 + s, i * 3 + s);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    g.computeVertexNormals();
    add(G, g, VAI);
    thanh(G, A.toArray(), [v[3], v[4], v[5]], .014, '#e8dfc4');
    thanh(G, B.toArray(), [v.at(-6), v.at(-5), v.at(-4)], .014, '#e8dfc4');
  };
  for (const [a, b] of [[0, 1], [3, 4], [6, 5], [8, 9], [13, 14], [15, 3], [18, 17], [12, 13]])
    vong(CAY[a], CAY[b]);
  // dây hoa đỏ, hồng thả từ dây căng giữa các cây
  for (const [a, b] of [[2, 0], [4, 5], [1, 4], [7, 8], [8, 11], [15, 18], [11, 12]]) {
    const [A, B] = [the(...CAY[a].slice(0, 2), 4.3), the(...CAY[b].slice(0, 2), 4.3)], n = Math.round(Math.hypot(A[0] - B[0], A[2] - B[2]) / .62);
    const P = t => A.map((v, k) => v + (B[k] - v) * t - (k == 1 ? Math.sin(t * Math.PI) * .35 : 0));
    for (let i = 0; i < 6; i++)
      thanh(G, P(i / 6), P((i + 1) / 6), .012, '#5b4a3a');
    for (let i = 1; i < n; i++)
      chum(G, ...P(i / n), r(.7, 1.6), ['#d3202a', '#ee4b7e', '#d3202a', '#ff9dc0'][i % 4], .075);
  }
  // chuối cảnh, bụi thấp dọc rào và góc vườn; cỏ
  for (let i = 0; i < 40; i++) {
    const t = i / 39, x = -3196 + t * 110;
    if (Math.abs(x + 3156) > 5 && Math.abs(x + 3138) > 6)
      cay('S', x, (x < -3168 ? 5175 + (x + 3181) * .33 : x < -3129 ? 5179.4 : 5180 - (x + 3129) * .34) - r(.4, 1.4), r(.7, 1.4), r(.5, .9));
  }
  for (const [x, y] of [[-3196, 5166], [-3197, 5162], [-3196, 5154], [-3085, 5162], [-3084.6, 5156], [-3085, 5151], [-3089, 5150]])
    cay('S', x, y, r(1.6, 2.6), r(1.2, 1.7));
  for (let i = 0; i < 620; i++) {
    const x = r(-3196, -3086), y = r(5155, 5179);
    if (V.coGi(x, y) & 1 || Math.hypot(x + 3155, y - 5177) < 9 || Math.hypot(x + 3143, y - 5177) < 8 || Math.hypot(x + 3097, y - 5167) < 11 || x > -3124 && y < 5160 || Math.hypot(x + 3170, y - 5172.4) < 3.6)
      continue;
    cay('G', x, y, r(.12, .24), .42);
  }
  flat(G, scene);
}
