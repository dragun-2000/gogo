// Khởi tạo máy vẽ, ánh sáng, vật liệu và các hàm dựng hình cơ bản; ba cảnh dùng chung
import * as T from 'three';
import {DEP} from '../../graphics/index.js';
import {NHA} from '../../graphics/building-materials.js';
import {DIEM_ANH, canhBoVe} from '../../graphics/device.js';


// Điện thoại: tấm vẽ lớn thì thu nhỏ cho đỡ tốn bộ nhớ. `goc` giữ bề ngang thật vì mesh-packing.js xếp ảnh theo cỡ đó.
function thuNho(c) {
  const k = Math.sqrt(DIEM_ANH / (c.width * c.height));
  if (k >= 1)
    return c;
  const n = document.createElement('canvas');
  n.width = Math.max(1, Math.round(c.width * k));
  n.height = Math.max(1, Math.round(c.height * k));
  n.goc = c.width;
  const x = n.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(c, 0, 0, n.width, n.height);
  c.width = c.height = 0;
  return n;
}

export function khoiTao(canh) {
  canh.sd = 7;
  const rnd = () => (canh.sd = (canh.sd * 16807) % 2147483647) / 2147483647;
  canh.rnd = rnd;
  const rr = (a, b) => a + rnd() * (b - a);
  canh.rr = rr;
  const INS = [];
  const {cha} = canh; // cảnh ghép vào cảnh khác (stage-1/kindergarten-road.js) dùng chung máy vẽ và vật liệu của cảnh đó
  const R = cha ? cha.R : new T.WebGLRenderer({
    antialias: !/hq/.test(location.hash), preserveDrawingBuffer: /hq/.test(location.hash),
    powerPreference: 'high-performance'
  });
  if (!cha)
    R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  R.shadowMap.enabled = true;
  R.debug.checkShaderErrors = /hq|soi/.test(location.hash);
  R.shadowMap.type = T.PCFShadowMap; // PCFSoft đã bị three.js bỏ: nó tự đổi sang PCF ở lần đổ bóng đầu, làm mọi vật liệu phải biên dịch lại
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.04;
  if (!cha)
    document.body.prepend(R.domElement), canhBoVe(R.domElement);
  const scene = cha ? new T.Group() : new T.Scene();
  const cam = cha ? cha.cam : new T.PerspectiveCamera(60, 1, .3, 12000);
  scene.fog = new T.Fog('#c9d7dd', 120, 5200);
  canh.sc = scene;
  const DP = cha ? Object.assign(Object.create(cha.DP), {innV: cha.DP.innV, them: canh.them}) : DEP(R, scene, cam, !!canh.san);
  const HET = DP.HET;
  if (!cha)
    Object.assign(DP, NHA(DP));
  const KL = {A: 'cay', B: 'cay', C: 'cay', S: 'bui', H: 'hoa', T: 'tre', G: 'co', L: 'lua', M: 'mia', P: 'cay'};

  const TRG = (ty, x, y, z, h, r) => {
    if (ty == 'G') {
      for (let i = 0; i < 3; i++) {
        const a = Math.sin(x * 7.1 + y * 3.3 + i * 2.1) * 3.14,
          b = r * (.25 + .55 * Math.abs(Math.sin(x * 3.7 + y * 9.1 + i * 5)));
        DP.them('co', x + Math.cos(a) * b, z - .07, -y - Math.sin(a) * b, h * (.75 + .4 * Math.abs(Math.sin(i * 4 + x))), r * .62);
      }
      return;
    }
    DP.them(KL[ty], x, z, -y, ty == 'G' ? h * 1.05 : h, 'GLM'.includes(ty) ? r : r * 1.04, ty == 'P' ? {k: 3} : ty == 'H' ? {c: [1, 1, 1]} : ty == 'L' ? {c: [1.05, 1.12, .8]} : {});
  };

  const tx = (w, h, f, rep) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(thuNho(c));
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    if (rep) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(...rep);
    }
    return t;
  };
  canh.tx = tx;
  const noise = (c, w, h, n, a, cols, s = 2) => {
    for (let i = 0; i < n; i++) {
      c.globalAlpha = rnd() * a;
      c.fillStyle = cols[rnd() * cols.length | 0];
      const z = rr(.5, s);
      c.fillRect(rnd() * w, rnd() * h, z, z);
    }
    c.globalAlpha = 1;
  };
  canh.noise = noise;
  const A = 10.1 * Math.PI / 180;
  const sa = Math.sin(A);
  const ca = Math.cos(A);
  const st = (s, t, h = 0) => new T.Vector3(s * sa + t * ca, h, -(s * ca - t * sa));
  const xy = (x, y, h = 0) => new T.Vector3(x, h, -y);
  const WE = Math.atan2(ca, sa);
  const EA = WE + Math.PI;
  const M = (c, o = {}) => new T.MeshStandardMaterial({color: c, roughness: .85, ...o});
  canh.M = M;
  const mm = {};
  const mat = c => mm[c] ??= M(c);
  const add = (p, g, m, x = 0, y = 0, z = 0, o = {}) => {
    const e = new T.Mesh(g, typeof m == 'string' ? mat(m) : m);
    e.position.set(x, y, z);
    if (o.r)
      e.rotation.set(...o.r);
    e.castShadow = o.c !== false;
    e.receiveShadow = true;
    p.add(e);
    return e;
  };
  const box = (p, w, h, d, m, x, y, z, o) => (DP.innV && m === DP.inn && (m = DP.innV[DP.innN++ % 5]), 0) || add(p, new T.BoxGeometry(w, h, d), m, x, y + h / 2, z, o);
  const cyl = (p, r, h, m, x, y, z, o = {}) => add(p, new T.CylinderGeometry(o.r1 ?? r, r, h, o.n || 10), m, x, y + h / 2, z, o);
  const grp = (v, ry) => {
    const g = new T.Group();
    g.position.copy(v);
    g.rotation.y = ry;
    canh.sc.add(g);
    return g;
  };
  const asph = DP.nhua.map;
  const dirt = DP.datL.map;

  const corr = (col, n = 16) => tx(
    256, 64,
    (c, w, h) => {
      c.fillStyle = col;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const g = c.createLinearGradient(i * w / n, 0, (i + 1) * w / n, 0);
        g.addColorStop(0, 'rgba(0,0,0,.28)');
        g.addColorStop(.5, 'rgba(255,255,255,.18)');
        g.addColorStop(1, 'rgba(0,0,0,.28)');
        c.fillStyle = g;
        c.fillRect(i * w / n, 0, w / n, h);
      }
      noise(c, w, h, 900, .2, ['#222', '#863'], 3);
    },
    [1, 1]
  );

  const tile = DP.ngoi.map;

  const tile0 = tx(
    256, 256,
    (c, w, h) => {
      c.fillStyle = '#a5483a';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          c.fillStyle = `hsl(${rr(7, 15)},${rr(30, 42)}%,${rr(33, 44)}%)`;
          c.fillRect(x * 16 + (y % 2) * 8, y * 16, 15, 14);
        }
      c.fillStyle = 'rgba(0,0,0,.25)';
      for (let y = 0; y < 16; y++)
        c.fillRect(0, y * 16 + 13, w, 3);
    },
    [1, 1]
  );

  const plaster = col => tx(256, 256, (c, w, h) => {
    c.fillStyle = col;
    c.fillRect(0, 0, w, h);
    noise(c, w, h, 2500, .12, ['#000', '#fff', '#765'], 4);
    const g = c.createLinearGradient(0, h * .7, 0, h);
    g.addColorStop(0, 'rgba(70,60,40,0)');
    g.addColorStop(1, 'rgba(70,60,40,.3)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });

  const shut = tx(128, 128, (c, w, h) => {
    c.fillStyle = '#8d8a83';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) {
      c.fillStyle = 'rgba(0,0,0,.3)';
      c.fillRect(0, y * 8, w, 2);
      c.fillStyle = 'rgba(255,255,255,.18)';
      c.fillRect(0, y * 8 + 3, w, 2);
    }
  });
  const rep = (t, a, b) => {
    const q = t.clone();
    q.wrapS = q.wrapT = T.RepeatWrapping;
    q.repeat.set(a, b);
    q.needsUpdate = true;
    return q;
  };
  const C = {red: corr('#a34a40'), green: corr('#4d776c'), grey: corr('#80868a'), white: corr('#d5d6d2')};
  const roofM0 = (k, w, d) => DP.maiM(k, w, d);
  const rfC = {};
  const roofM = (k, w, d) => {
    w = Math.max(4, Math.round(w / 4) * 4);
    d = k == 'tile' ? Math.max(4, Math.round(d / 4) * 4) : 4;
    return rfC[k + w + '_' + d] ??= roofM0(k, w, d);
  };
  const gbC = {};
  const gbM = c => gbC[c] ??= DP.tuong(c, .8, 0, {side: T.DoubleSide});
  const glass = M('#2c3b44', {roughness: .12, metalness: .5});
  const dark = M('#1c1c1c');
  const inn = DP.inn;
  const shM = M('#fff', {map: DP.cuon.map, normalMap: DP.cuon.normalMap, roughness: .55, metalness: .25});
  const wallM = {};
  const wall = c => wallM[c] ??= DP.tuong(c);

  const text = (w, h, bg, rows, o = {}) => tx(o.px || 1024, Math.round((o.px || 1024) * h / w), (c, W, H) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    if (o.st) {
      c.fillStyle = 'rgba(255,255,255,.2)';
      for (let i = 0; i < 40; i++)
        c.fillRect(i * W / 40, 0, 2, H);
    }
    if (o.b) {
      c.strokeStyle = o.b;
      c.lineWidth = H * .07;
      c.strokeRect(0, 0, W, H);
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const [t, x, y, s, col, ol] of rows) {
      let z = s * H;
      const vua = W * (o.mw || .92), do_ = () => {
        c.font = `700 ${z}px "Segoe UI",Arial`;
        z *= .96;
        return c.measureText(t).width;
      };
      const w0 = do_();
      if (w0 > vua) { // chữ rộng gần như tỉ lệ với cỡ: nhảy qua những cỡ chắc chắn còn quá rộng
        for (let n = Math.floor(Math.log(vua / w0) / Math.log(.96)) - 2; n > 0; n--)
          z *= .96;
        while (do_() > vua);
      }
      if (ol) {
        c.strokeStyle = ol;
        c.lineWidth = z * .12;
        c.strokeText(t, x * W, y * H);
      }
      c.fillStyle = col;
      c.fillText(t, x * W, y * H);
    }
    noise(c, W, H, 700, .1, ['#000', '#fff'], 5);
  });

  const sign = (p, w, h, bg, rows, x, y, z, o = {}) => {
    const m = [
      mat('#77736a'), mat('#77736a'), mat('#77736a'), mat('#77736a'),
      M('#fff', {map: text(w, h, bg, rows, o), roughness: .55}), mat('#77736a')
    ];
    const e = add(p, new T.BoxGeometry(w, h, .14), m, x, y + h / 2, z);
    if (o.ry)
      e.rotation.y = o.ry;
    return e;
  };

  const win = (p, w, h, x, y, z, f = '#4a4f55') => {
    const k = ['#8a8578', '#7d6a50', '#7b6a58'].includes(f) ? '#6a4a32' : f;
    for (const s of[-1, 1])
      box(p, .09, h + .18, .16, k, x + s * (w / 2 + .04), y - .09, z + .03);
    for (const a of[y - .09, y + h])
      box(p, w + .18, .09, .16, k, x, a, z + .03);
    box(p, w + .42, .09, .3, '#cfc8b9', x, y - .18, z + .1);
    box(p, w + .5, .1, .42, '#d6d0c2', x, y + h + .14, z + .16);
    box(p, w, h, .04, DP.kinh, x, y, z + .02);
    const n = Math.max(2, Math.round(w / .6));
    for (let i = 1; i < n; i++)
      box(p, .05, h, .05, k, x - w / 2 + i * w / n, y, z + .06, {c: false});
    box(p, w, .05, .05, k, x, y + h * .7, z + .06, {c: false});
    if (w < 1.7)
      for (let i = 1; i < w / .13; i++)
        box(p, .014, h * .7, .014, '#d5d6d2', x - w / 2 + i * .13, y, z + .1, {c: false});
  };

  const gable = (p, w, d, h, rise, k, x = 0, z = 0, ov = .5, wc = '#d9d2c3') => {
    const W = w + 2 * ov, L = Math.hypot(d / 2 + ov, rise * (1 + 2 * ov / d)), a = Math.atan2(rise, d / 2);
    for (const s of[1, -1])
      add(p, new T.BoxGeometry(W, .1, L), roofM(k, W, L), x, h + rise - Math.sin(a) * L / 2 + .05, z + s * Math.cos(a) * L / 2, {r: [s * a, 0, 0]});
    const g = new T.Shape([new T.Vector2(-d / 2, 0), new T.Vector2(d / 2, 0), new T.Vector2(0, rise)]);
    for (const s of[1, -1])
      add(p, new T.ShapeGeometry(g), gbM(wc), x + s * (w / 2 - .02), h, z, {r: [0, Math.PI / 2, 0]});
    const rc = k == 'tile' ? '#8e4030' : k == 'red' ? '#8a352c' : k == 'green' ? '#3c6656' : '#80868a';
    if (k == 'tile')
      for (let i = 0; i < W / .42; i++)
        add(p, new T.CylinderGeometry(.13, .145, .44, 8, 1, true, -1.7, 3.4), rc, x - W / 2 + .21 + i * .42, h + rise + .03, z, {r: [0, 0, Math.PI / 2]});
    else
      box(p, W, .07, .44, rc, x, h + rise + .03, z);
    for (const s of[-1, 1]) {
      const by = h - rise * 2 * ov / d;
      box(p, W, .16, .05, '#d9d4c6', x, by - .13, z + s * (d / 2 + ov - .03));
      add(p, new T.CylinderGeometry(.075, .075, W, 8, 1, true, 1.6, 3.2), M('#b9bdbc', {side: T.DoubleSide}), x, by - .02, z + s * (d / 2 + ov + .06), {r: [0, 0, Math.PI / 2]});
      for (const q of[1, -1])
        add(p, new T.BoxGeometry(.05, .16, L), '#d9d4c6', x + q * (W / 2 - .02), h + rise - Math.sin(a) * L / 2 - .06, z + s * Math.cos(a) * L / 2, {r: [s * a, 0, 0]});
    }
  };

  const MSO = ['#e3bf6c', '#8fb3c4', '#dda183', '#a4c094', '#efe3c6', '#cfb2bd', '#d9d3c4', '#7fae9f'];

  const lanC = (p, w, y, z, x = 0, cc = '#d9dcdd') => {
    const n = Math.max(2, Math.round(w / .95));
    for (let i = 0; i <= n; i++)
      cyl(p, .028, .92, DP.inox, x - w / 2 + i * w / n, y, z, {n: 6});
    for (const h of[.9, .62, .36, .12])
      add(p, new T.CylinderGeometry(h > .8 ? .032 : .016, h > .8 ? .032 : .016, w, 6), DP.inox, x, y + h, z, {r: [0, 0, Math.PI / 2]});
  };

  const bonN = (p, x, y, z, ry = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    p.add(g);
    for (const a of[-.55, .55])
      for (const b of[-.38, .38])
        box(g, .06, .75, .06, '#7d8184', a, 0, b);
    add(g, new T.CylinderGeometry(.5, .5, 1.45, 20), DP.inox, 0, 1.22, 0, {r: [0, 0, Math.PI / 2]});
    for (const s of[-1, 1])
      add(g, new T.SphereGeometry(.5, 18, 8, 0, 6.29, 0, 1.57), DP.inox, s * .72, 1.22, 0, {r: [0, 0, -s * Math.PI / 2]}).scale.set(1, .32, 1);
    cyl(g, .12, .12, DP.inox, 0, 1.68, 0);
    cyl(g, .03, 1.1, '#d9d9d6', .8, -.2, .3);
  };

  const trang = (g, w, h, d, o = {}) => {
    const t = o.tall,
      z = d / 2,
      wp = g.getWorldPosition(new T.Vector3()),
      mc = MSO[(Math.abs(Math.round(wp.x * .7 + wp.z * 1.3))) % 8],
      hs = q => Math.abs(Math.sin(wp.x * q + wp.z * q * 1.7)) % 1;
    if (!t) {
      box(g, w + .06, .42, d + .06, '#8c857a', 0, 0, 0);
      box(g, w + .02, .12, .05, '#ece7da', 0, h - .32, z + .02);
      cyl(g, .045, h - .3, '#c9cbc8', w / 2 - .12, .1, z + .07);
      if (hs(3.1) < .3)
        bonN(g, w * .28, h - .1, -z - 1, .2), box(g, 1.8, h - .1, 1.5, '#a8a296', w * .28, 0, -z - 1);
      if (o.f && w > 4.5) { box(g, Math.min(3, w * .4), .16, .9, '#b3aca0', 0, -.02, z + .45); }
      return;
    }
    const n = Math.max(1, Math.round((h - 3.3) / 3.2)), v = DP.tuong(mc, .8, 0);
    box(g, w - .04, h - 3.35, .08, v, 0, 3.35, z + .02);
    for (let i = 0; i < n; i++) {
      const y = 3.35 + i * 3.2, b = 1.05;
      box(g, w + .1, .2, b + .1, '#e2ddd0', 0, y - .12, z + b / 2);
      box(g, w + .14, .1, .06, mc, 0, y - .06, z + b + .06);
      if (hs(5.3 + i) < .7)
        lanC(g, w - .2, y + .08, z + b - .04);
      else {
        const m = Math.round((w - .3) / .26);
        for (let k = 0; k <= m; k++)
          cyl(g, .055, .72, '#efeade', -w / 2 + .15 + k * (w - .3) / m, y + .08, z + b - .04, {n: 7, r1: .04});
        box(g, w, .12, .2, '#efeade', 0, y + .8, z + b - .04);
      }
      for (const s of[-1, 1])
        lanC2(g, s * (w / 2 - .08), y + .08, z + b / 2, b);
      const c = Math.min(1.7, w * .34);
      box(g, c + .24, 2.5, .1, '#efeade', -w * .2, y + .08, z + .07);
      box(g, c, 2.32, .08, DP.cua, -w * .2, y + .08, z + .12);
      if (w > 3.6)
        win(g, Math.min(1.5, w * .28), 1.45, w * .26, y + .95, z + .08, '#efeade');
      if (hs(8.7 + i) < .45) {
        box(g, .82, .56, .3, '#e6e7e4', w * .36, y + .3, z + .25);
        add(g, new T.CylinderGeometry(.2, .2, .02, 18), '#4a4d4f', w * .36 - .12, y + .58, z + .41, {r: [Math.PI / 2, 0, 0]});
      }
    }
    box(g, w + .3, .22, .5, '#e9e4d7', 0, h - .02, z + .12);
    for (const s of[-1, 1])
      box(g, .15, .75, d, DP.tuong('#b5afa2', 1, 0), s * (w / 2 - .07), h + .2, 0);
    if (hs(2.3) < .75)
      bonN(g, w * .12, h + .3, -d * .22, hs(4) * 1.6);
    if (hs(6.1) < .5) {
      box(g, w * .45, 2.5, 2.6, wall('#c3bdaf'), -w * .2, h + .2, -d * .28);
      add(g, new T.BoxGeometry(w * .45 + .5, .08, 3.2), roofM('grey', 4, 4), -w * .2, h + 2.85, -d * .28, {r: [.08, 0, 0]});
    }
  };

  const lanC2 = (p, x, y, z, l) => {
    for (const h of[.9, .5, .12])
      add(p, new T.CylinderGeometry(.022, .022, l, 6), DP.inox, x, y + h, z, {r: [Math.PI / 2, 0, 0]});
  };

  const nguoi = (p, c, mu) => {
    const da = '#b98a68',
      q = (a, b, r, m, r1) => {
        const A = new T.Vector3(...a),
          B = new T.Vector3(...b),
          L = A.distanceTo(B),
          e = add(p, new T.CapsuleGeometry(r, L, 3, 8), m);
        e.position.copy(A).lerp(B, .5);
        e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize());
        return e;
      };
    q([-.24, .88, 0], [-.14, 1.32, 0], .155, c).scale.set(.85, 1, 1.12);
    for (const s of[-1, 1]) {
      q([-.2, .86, s * .1], [.16, .8, s * .13], .082, '#2c3240');
      q([.17, .76, s * .13], [.12, .42, s * .13], .06, '#2c3240');
      box(p, .25, .08, .1, '#1b1b1b', .17, .3, s * .13);
      q([-.12, 1.34, s * .2], [.08, 1.12, s * .27], .05, c);
      q([.08, 1.12, s * .27], [.36, 1.07, s * .28], .036, da);
    }
    q([-.12, 1.42, 0], [-.11, 1.48, 0], .05, da);
    add(p, new T.SphereGeometry(.105, 14, 10), da, -.1, 1.6, 0);
    add(p, new T.SphereGeometry(.138, 16, 10, 0, 6.29, 0, 1.75), M(mu, {roughness: .25}), -.115, 1.63, 0);
  };

  /*const sky=new T.Mesh(*/
  const sky0 = new T.Mesh(new T.SphereGeometry(1, 3, 2), new T.MeshBasicMaterial({
    side: T.BackSide,
    fog: false,
    map: tx(1024, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h * .52);
      g.addColorStop(0, '#7fa9cc');
      g.addColorStop(.6, '#b7cfdf');
      g.addColorStop(1, '#e6edf0');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) {
        const x = rnd() * w, y = rr(.12, .49) * h, r = rr(14, 60);
        const q = c.createRadialGradient(x, y, 0, x, y, r);
        q.addColorStop(0, 'rgba(255,255,255,.2)');
        q.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = q;
        c.setTransform(1, 0, 0, .38, 0, y * .62);
        c.fillRect(x - r, y - r, 2 * r, 2 * r);
        c.setTransform(1, 0, 0, 1, 0, 0);
      }
    })
  }));

  const sky = DP.sky;
  scene.add(new T.HemisphereLight(0, 0, 0));
  const sun = DP.sun;
  Object.assign(canh, {
    INS, R, scene, cam, DP, HET, TRG, A, st, xy, WE, EA, mat, add, box, cyl, grp, asph, dirt, tile,
    rep, C, roofM, glass, dark, inn, shM, wall, text, sign, win, gable, trang, nguoi, sky, sun
  });
}
