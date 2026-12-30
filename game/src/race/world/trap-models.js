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
  const day = (L, n, f) => { for (let i = 0; i < n; i++)
    L.push(f(i)); } ;
  const box3 = (w, h, d, c, ...a) => pc(new T.BoxGeometry(w, h, d), c, ...a);
  const non = (r, h, n, c, ...a) => pc(new T.ConeGeometry(r, h, n), c, ...a);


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
  const TEN = {toc: 'Tăng tốc', khien: 'Khiên chắn 1 lần', go: 'Gỡ hết bẫy 60 m phía trước'};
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
    nom: IMG(nomG, vm, 40)
  };

  const vong = IMG(vongG, new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: .9, depthWrite: false}), 160);
  const goiV = IMG(new T.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), bM, 90);
  Object.assign(game, {GO, GO2, DONG, SAT, TRE, day, box3, non, LC2, LOAI, TEN, goiM, IMG, MB, vong, goiV});
}
