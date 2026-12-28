// Hình bẫy và hộp quà
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';


export function vatPham(game) {
  const {pc, cy, gop, TAU, W, sp, cv, cap, lp, scene, vm, vk, bM} = game;

  // ---- bộ bẫy cổ trang: hình khối
  const GO = '#6b4426';
  const GO2 = '#8a5c34';
  const SON = '#8f2a20';
  const DONG = '#a9793a';
  const DONG2 = '#6f8a68';
  const SAT = '#b9bfc0';
  const DA = '#8b8c80';
  const DA2 = '#6d7066';
  const TRE = '#c9ad68';
  const TRE2 = '#a58a4b';
  const XH = .75;
  const day = (L, n, f) => { for (let i = 0; i < n; i++)
    L.push(f(i)); } ;
  const box3 = (w, h, d, c, ...a) => pc(new T.BoxGeometry(w, h, d), c, ...a);
  const non = (r, h, n, c, ...a) => pc(new T.ConeGeometry(r, h, n), c, ...a);

  const laG = (() => {
    const L = [];
    day(L, 70, i => {
      const a = i * 2.4, r = .115 * Math.sqrt(i);
      return pc(
        new T.CircleGeometry(.15, 5), ['#7d7a3c', '#8f7440', '#5f6e33', '#a08a4e', '#6c5a30'][i % 5],
        Math.cos(a) * r, .02 + .02 * (i % 4), Math.sin(a) * r, -Math.PI / 2 + .25 * Math.sin(i * 3), 0, i * 1.7, 1.25, .62, 1
      );
    });
    day(L, 5, i => pc(cy(.018, .018, 1.9, 5), TRE2, -.6 + i * .3, .03, 0, Math.PI / 2, 0, .08 * Math.sin(i * 4)));
    return gop(L);
  })();

  const hoG = (() => {
    const L = [
      pc(new T.CircleGeometry(.98, 30), '#0d0906', 0, .014, 0, -Math.PI / 2),
      pc(new T.RingGeometry(.76, 1, 30), '#2b1d13', 0, .02, 0, -Math.PI / 2)
    ];
    day(L, 26, i => {
      const a = i / 26 * TAU, r = 1.03 + .07 * Math.sin(i * 7.3);
      return pc(new T.DodecahedronGeometry(.11 + .04 * Math.sin(i * 5.1), 0), i % 3 ? '#8a6743' : '#6f5033', Math.cos(a) * r, .03, Math.sin(a) * r, i, i * 2, 0, 1.25, .62, 1);
    });
    day(L, 19, i => {
      const a = i * 2.4, r = .17 * Math.sqrt(i);
      return non(.04, .5 + .1 * Math.sin(i * 3), 6, i % 2 ? '#d8bf83' : '#c2a566', Math.cos(a) * r, .18, Math.sin(a) * r, .18 * Math.sin(i), 0, .18 * Math.cos(i));
    });
    day(L, 9, i => {
      const a = i / 9 * TAU;
      return pc(cy(.02, .02, .7, 5), TRE, Math.cos(a) * .95, .1, Math.sin(a) * .95, .5 * Math.sin(a), a, 1.2);
    });
    return gop(L);
  })();

  const khaG = (() => {
    const L = [], n = Math.round(W * 2 / .34);
    for (let i = 0; i <= n; i++) {
      const x = -W + i * W * 2 / n;
      L.push(pc(new T.CircleGeometry(.12, 10), '#1c130c', x, .015, .1 * Math.sin(i * 2.1), -Math.PI / 2));
      L.push(pc(new T.RingGeometry(.12, .17, 10), '#7a5d3e', x, .017, .1 * Math.sin(i * 2.1), -Math.PI / 2));
    }
    return gop(L);
  })();

  const cocG = (() => {
    const L = [], n = Math.round(W * 2 / .34);
    for (let i = 0; i <= n; i++) {
      const x = -W + i * W * 2 / n, z = .1 * Math.sin(i * 2.1), h = .62 + .1 * Math.sin(i * 4.7);
      L.push(pc(cy(.075, .09, h + .3, 9), i % 2 ? '#4d3826' : '#5e452e', x, (h - .3) / 2 - .12, z, -.32));
      L.push(pc(cy(.082, .082, .06, 9), '#5b6063', x, h - .2, z - .17, -.32));
      L.push(non(.08, .3, 9, SAT, x, h - .02, z - .23, -.32));
    }
    return gop(L);
  })();

  const mai = (w, y) => {
    const L = [];
    for (const s of[-1, 1]) {
      L.push(box3(w, .07, .62, '#7d3528', 0, y, s * .25, s * .55));
      day(L, Math.round(w / .2), i => pc(cy(.05, .05, .62, 6), i % 2 ? '#9a4532' : '#8a3b2b', -w / 2 + .1 + i * .2, y + .05, s * .26, Math.PI / 2 + s * .55));
    }
    L.push(box3(w + .2, .12, .12, '#5e2a20', 0, y + .2, 0));
    for (const s of[-1, 1])
      L.push(pc(new T.TorusGeometry(.24, .05, 6, 10, 1.9), '#5e2a20', s * (w / 2 + .05), y + .42, 0, 0, 0, s > 0 ? -1.7 : -.2 + Math.PI));
    return L;
  };

  const giaG = (() => {
    const L = [], x = W + XH;
    for (const s of[-1, 1]) {
      L.push(pc(cy(.14, .17, 5, 12), SON, s * x, 2.5, 0));
      L.push(pc(cy(.3, .36, .35, 12), DA, s * x, .17, 0));
      L.push(box3(.09, 1.5, .09, GO, s * (x - .42), 4.3, 0, 0, 0, s * .75));
      day(L, 3, i => pc(cy(.18, .18, .06, 12), '#d0a23c', s * x, 1.1 + i * 1.4, 0));
    }
    L.push(pc(cy(.13, .13, 2 * x + 1.1, 10), GO, 0, 4.75, 0, 0, 0, Math.PI / 2));
    L.push(pc(cy(.2, .2, .3, 12), '#3f4346', 0, 4.75, 0, 0, 0, Math.PI / 2));
    return gop([...L, ...mai(2 * x + .9, 5.1)]);
  })();

  const LC2 = 3.75;

  const chuyG = (() => {
    const L = [];
    day(L, 15, i => pc(new T.TorusGeometry(.085, .024, 6, 10), '#5b6063', 0, -.1 - i * .19, 0, 0, i % 2 * Math.PI / 2, 0, 1, 1.35, 1));
    L.push(pc(sp(.52, 20, 16), '#565a5e', 0, -LC2 + .35, 0));
    L.push(pc(new T.TorusGeometry(.525, .045, 8, 26), DONG, 0, -LC2 + .35, 0, Math.PI / 2));
    day(L, 34, i => {
      const y = 1 - 2 * (i + .5) / 34,
        r = Math.sqrt(1 - y * y),
        a = i * 2.4,
        d = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
        e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d));
      return non(.065, .26, 7, SAT, d.x * .61, d.y * .61 - LC2 + .35, d.z * .61, e.x, e.y, e.z);
    });
    return gop(L);
  })();

  const ND = W > 3 ? 3 : 2;
  const WD = W * 2 / ND;

  const khungG = (() => {
    const L = [];
    for (let i = 0; i <= ND; i++) {
      const x = i == 0 ? -W - .15 : i == ND ? W + .15 : -W + i * WD;
      L.push(box3(.17, 5, .24, i == 0 || i == ND ? SON : GO, x, 2.5, 0));
      if (i == 0 || i == ND)
        L.push(box3(.5, .3, .6, DA, x, .15, 0));
    }
    L.push(box3(W * 2 + .9, .24, .3, SON, 0, 4.9, 0));
    L.push(box3(W * 2 + .5, .12, .2, '#d0a23c', 0, 4.68, 0));
    return gop([...L, ...mai(W * 2 + 1.2, 5.25)]);
  })();

  const daoG = (() => {
    const s = new T.Shape(), w = WD / 2 - .14;
    s.moveTo(-w, .95);
    s.lineTo(w, .95);
    s.lineTo(w, .16);
    s.quadraticCurveTo(0, -.12, -w, .34);
    s.closePath();
    const g = new T.ExtrudeGeometry(s, {depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .03, bevelSegments: 1});
    const e = new T.Shape();
    e.moveTo(-w, .42);
    e.lineTo(-w, .3);
    e.quadraticCurveTo(0, -.16, w, .12);
    e.lineTo(w, .24);
    e.quadraticCurveTo(0, -.02, -w, .42);
    return gop([
      pc(g, '#aeb8bd', 0, 0, -.025),
      pc(new T.ExtrudeGeometry(e, {depth: .09, bevelEnabled: false}), '#ffffff', 0, 0, -.045),
      box3(w * 2 + .06, .2, .16, GO, 0, 1.02, 0), box3(.05, 3, .05, '#c6b48a', 0, 2.5, 0),
      pc(new T.TorusGeometry(.13, .035, 6, 14), '#d0a23c', 0, .72, .05)
    ]);
  })();

  const noG = (() => {
    const L = [
      box3(1.1, .5, 1.1, DA, 0, .25, 0), box3(.9, .16, .9, DA2, 0, .56, 0), pc(cy(.1, .14, .5, 10), GO, 0, .8, 0),
      box3(.2, .16, 1.7, GO2, 0, 1.02, .05), box3(.26, .1, .5, SON, 0, 1.13, -.45),
      pc(new T.TorusGeometry(.95, .05, 8, 24, 2.3), GO, 0, 1.05, -.32, Math.PI / 2, 0, Math.PI / 2 - 1.15, 1, 1, 1.3),
      pc(sp(.11, 12, 10), DONG, 0, 1.18, -.72, 0, 0, 0, 1, 1, 1.5)
    ];
    for (const s of[-1, 1]) {
      L.push(pc(cy(.012, .012, 1.05, 4), '#efe6cf', s * .42, 1.06, .02, 0, s * 1.02, Math.PI / 2));
      L.push(non(.06, .2, 8, DONG, s * .88, 1.05, .06, 0, 0, -s * 1.57));
      L.push(pc(cy(.16, .16, .07, 14), DONG, s * .17, 1.02, -.35, 0, 0, Math.PI / 2));
    }
    day(L, 5, i => pc(cy(.015, .015, .95, 5), TRE, (i - 2) * .07, 1.15, .3, Math.PI / 2));
    day(L, 5, i => non(.03, .12, 5, DONG, (i - 2) * .07, 1.15, .82, Math.PI / 2));
    return gop(L);
  })();

  const tenG = gop([
    pc(cy(.018, .018, 1, 5), TRE, 0, 0, 0, Math.PI / 2), non(.045, .17, 6, '#d9a24a', 0, 0, .56, Math.PI / 2),
    ...[0, 1, 2].map(i => box3(.004, .11, .2, '#c8372c', Math.sin(i * 2.09) * .04, Math.cos(i * 2.09) * .04, -.42, 0, 0, -i * 2.09))
  ]);

  const trongG = (() => {
    const g = new T.LatheGeometry([[.8, -.5], [.82, -.46], [.82, -.3], [.7, -.2], [.62, 0], [.64, .22], [.76, .42], [.78, .5]].map(p => new T.Vector2(...p)), 34),
      L = [pc(g, DONG, 0, 0, 0, 0, 0, Math.PI / 2)];
    for (const y of[-.46, -.3, -.12, .1, .42])
      L.push(pc(new T.TorusGeometry(y < -.2 || y > .3 ? .81 : .65, .022, 6, 34), y == -.12 ? DONG2 : '#d3a255', -y, 0, 0, 0, Math.PI / 2));
    day(L, 4, i => pc(new T.TorusGeometry(.13, .026, 6, 12, Math.PI), DONG2, .12, Math.sin(i * 1.57) * .66, Math.cos(i * 1.57) * .66, i * -1.57, Math.PI / 2, 0));
    day(L, 30, i => non(.045, .16, 5, SAT, .38, Math.sin(i / 30 * TAU) * .85, Math.cos(i / 30 * TAU) * .85, Math.PI / 2 - i / 30 * TAU));
    return gop(L);
  })();

  const trongT = cv(512, 512, (c, w) => {
    const o = 256;
    c.translate(o, o);
    const g = c.createRadialGradient(0, 0, 20, 0, 0, 256);
    g.addColorStop(0, '#d6a75a');
    g.addColorStop(.6, '#a77a3e');
    g.addColorStop(1, '#7f7a4e');
    c.fillStyle = g;
    c.fillRect(-o, -o, w, w);
    c.strokeStyle = '#4f3a1e';
    c.fillStyle = '#f0cd85';
    for (const r of[66, 80, 112, 120, 160, 168, 206, 214, 246]) {
      c.lineWidth = r % 4 ? 3 : 5;
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.stroke();
    }
    c.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * TAU, r = i % 2 ? 22 : 62;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.stroke();
    for (let i = 0; i < 40; i++) {
      c.save();
      c.rotate(i / 40 * TAU);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(86, -5);
      c.lineTo(108, 0);
      c.lineTo(86, 5);
      c.stroke();
      c.restore();
    }
    c.fillStyle = '#4f3a1e';
    for (let i = 0; i < 16; i++) {
      c.save();
      c.rotate(i / 16 * TAU);
      c.beginPath();
      c.moveTo(188, -30);
      c.quadraticCurveTo(196, -8, 186, 8);
      c.lineTo(196, 30);
      c.lineTo(180, 10);
      c.quadraticCurveTo(168, 2, 182, -8);
      c.closePath();
      c.fill();
      c.restore();
    }
    for (let i = 0; i < 60; i++) {
      c.save();
      c.rotate(i / 60 * TAU);
      c.beginPath();
      c.arc(140, 0, 6, 0, 7);
      c.stroke();
      c.beginPath();
      c.arc(230, 0, 5, 0, 7);
      c.fill();
      c.restore();
    }
  });

  const trongM = mergeGeometries([
    new T.CircleGeometry(.78, 34).rotateY(-Math.PI / 2).translate(-.505, 0, 0),
    new T.CircleGeometry(.8, 34).rotateY(Math.PI / 2).translate(.505, 0, 0)
  ]);

  const rongG = (() => {
    const L = [
      box3(1.1, .75, 1.2, DA2, 0, .37, -.15), box3(1.25, .12, 1.35, DA, 0, .8, -.15),
      pc(cap(.3, .45), DA, 0, 1.15, -.4, .7), pc(sp(.4, 18, 14), DA, 0, 1.62, -.12, 0, 0, 0, .95, .85, 1.1),
      pc(sp(.27, 16, 12), DA, 0, 1.6, .32, 0, 0, 0, 1, .62, 1.25), box3(.42, .09, .5, DA2, 0, 1.33, .3, .38),
      pc(sp(.09, 10, 8), DA, -.13, 1.75, .6), pc(sp(.09, 10, 8), DA, .13, 1.75, .6),
      box3(.3, .05, .42, '#5b1c14', 0, 1.42, .32, .2)
    ];
    for (const s of[-1, 1]) {
      L.push(pc(sp(.09, 12, 10), '#ffb02e', s * .24, 1.8, .14));
      L.push(pc(sp(.13, 12, 8), DA2, s * .24, 1.9, .08, .3, 0, s * -.3, 1.2, .45, 1));
      L.push(pc(cap(.045, .5), '#a9aa9c', s * .2, 2.12, -.35, -.9, 0, s * -.25));
      L.push(pc(cap(.03, .2), '#a9aa9c', s * .28, 2.25, -.38, .1, 0, s * -.5));
      L.push(pc(new T.TorusGeometry(.3, .022, 5, 14, 2.4), '#a9aa9c', s * .4, 1.45, .55, 0, s * .8, s > 0 ? -1 : 1.9));
      day(L, 4, i => non(.03, .11, 5, '#e9e4d2', s * .15, 1.47, .22 + i * .12, Math.PI));
      day(L, 5, i => non(.1, .42, 6, i % 2 ? DA2 : DA, s * (.36 + .03 * i), 1.75 - i * .17, -.25 - .05 * i, -1.4, 0, s * -.7));
      L.push(pc(new T.TorusGeometry(.12, .035, 6, 16), DA2, s * .35, .55, .46));
    }
    day(L, 5, i => non(.08, .32, 5, DA2, 0, 2.05 - i * .17, -.35 - i * .1, -.8));
    return gop(L);
  })();

  const nomG = (() => {
    const L = [], r = (y) => lp(1, .34, Math.pow(y / 2.05, 1.5));
    day(L, 22, i => {
      const a = i / 22 * TAU,
        A = new T.Vector3(Math.cos(a) * r(0), 0, Math.sin(a) * r(0)),
        B = new T.Vector3(Math.cos(a) * r(1.1), 1.1, Math.sin(a) * r(1.1)),
        C = new T.Vector3(Math.cos(a) * r(2.05), 2.05, Math.sin(a) * r(2.05)),
        g = new T.TubeGeometry(new T.CatmullRomCurve3([A, B, C]), 6, .026, 5);
      return pc(g, i % 2 ? TRE : TRE2);
    });
    for (const y of[.06, .55, 1.1, 1.6, 2.03])
      L.push(pc(new T.TorusGeometry(r(y), .035, 6, 30), y > 1.9 ? SON : TRE2, 0, y, 0, Math.PI / 2));
    day(L, 16, i => non(.03, .2, 5, '#e6d29b', Math.cos(i / 16 * TAU) * 1, -.05, Math.sin(i / 16 * TAU), Math.PI));
    L.push(pc(cy(.012, .012, 6, 4), '#c6b48a', 0, 5, 0));
    return gop(L);
  })();

  const canh = (n, r, h, ng, c) => Array.from({length: n}, (_, i) => {
    const a = i / n * TAU, g = new T.ConeGeometry(.17, h, 8);
    g.scale(1, 1, .22);
    g.translate(0, h / 2, 0);
    g.rotateX(ng);
    g.rotateY(-a + Math.PI / 2);
    return pc(g, c, Math.cos(a) * r, .05, Math.sin(a) * r);
  });
  const senG = gop([
    ...canh(9, .2, .42, 1.22, DONG), ...canh(9, .12, .34, .75, '#cf9a48'), pc(cy(.17, .22, .1, 16), DONG2, 0, .05, 0),
    pc(sp(.075, 12, 10), '#d5432f', 0, .15, 0)
  ]);
  const senD = gop([...canh(9, .52, 1.15, -.22, DONG), ...canh(9, .56, .8, .18, '#cf9a48'), pc(cy(.56, .62, .1, 20), DONG2, 0, .05, 0)]);
  const vongG = pc(new T.RingGeometry(.52, .64, 36), '#fff', 0, .025, 0, -Math.PI / 2);

  const hinh = {
    toc: [
      '#ef8a17',
      c => {
        c.beginPath();
        [[74, 14], [34, 70], [60, 70], [50, 114], [94, 54], [67, 54]].forEach(p => c.lineTo(...p));
        c.fill();
      }
    ],
    bay: [
      '#b3312b',
      c => {
        c.lineWidth = 9;
        c.beginPath();
        c.arc(64, 68, 34, 0, 7);
        c.stroke();
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * TAU;
          c.beginPath();
          c.moveTo(64 + 34 * Math.cos(a - .2), 68 + 34 * Math.sin(a - .2));
          c.lineTo(64 + 15 * Math.cos(a), 68 + 15 * Math.sin(a));
          c.lineTo(64 + 34 * Math.cos(a + .2), 68 + 34 * Math.sin(a + .2));
          c.fill();
        }
      }
    ],
    khien: [
      '#1f7fc4',
      c => {
        c.beginPath();
        c.moveTo(64, 14);
        c.quadraticCurveTo(84, 28, 106, 28);
        c.quadraticCurveTo(106, 88, 64, 114);
        c.quadraticCurveTo(22, 88, 22, 28);
        c.quadraticCurveTo(44, 28, 64, 14);
        c.fill();
      }
    ],
    go: [
      '#2f8f4e',
      c => {
        c.lineWidth = 15;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(34, 96);
        c.lineTo(76, 54);
        c.stroke();
        c.lineWidth = 14;
        c.beginPath();
        c.arc(84, 44, 20, -.2, 4.2);
        c.stroke();
      }
    ]
  };

  const LOAI = Object.keys(hinh);
  const TEN = {toc: 'Tăng tốc', bay: 'Nhặt được 2 bẫy', khien: 'Khiên chắn 1 lần', go: 'Gỡ hết bẫy 60 m phía trước'};
  const goiM = {};
  const IMG = (g, m, n) => {
    const e = new T.InstancedMesh(g, m, n);
    e.frustumCulled = false;
    e.count = 0;
    e.receiveShadow = true;
    scene.add(e);
    return e;
  };
  const goiG = new T.BoxGeometry(.72, .72, .72);

  for (const k of LOAI) {
    const t = cv(128, 128, (c, w) => {
      c.fillStyle = hinh[k][0];
      c.fillRect(0, 0, w, w);
      c.strokeStyle = '#fff';
      c.lineWidth = 7;
      c.strokeRect(6, 6, w - 12, w - 12);
      c.fillStyle = c.strokeStyle = '#fff';
      hinh[k][1](c);
    });
    goiM[k] = IMG(goiG, new T.MeshStandardMaterial({map: t, roughness: .45, emissiveMap: t, emissive: '#fff', emissiveIntensity: .32}), 24);
  }

  const MB = {
    ho: IMG(hoG, vm, 60),
    coc: IMG(cocG, vm, 40),
    chuy: IMG(chuyG, vk, 16),
    ten: IMG(tenG, vm, 140),
    trong: IMG(trongG, vk, 24),
    trongM: IMG(trongM, new T.MeshStandardMaterial({map: trongT, roughness: .42, metalness: .55}), 24),
    rong: IMG(rongG, vm, 16),
    nom: IMG(nomG, vm, 40),
    sen: IMG(senG, vk, 90),
    senD: IMG(senD, vk, 8)
  };

  const vong = IMG(vongG, new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: .9, depthWrite: false}), 160);
  const goiV = IMG(new T.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), bM, 90);
  Object.assign(game, {GO, GO2, DONG, SAT, TRE, day, box3, non, LC2, LOAI, TEN, goiM, IMG, MB, vong, goiV});
}
