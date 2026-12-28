// Người chạy (hình tạm) và dáng chạy
import * as T from 'three';


export function nguoiChay(game) {
  const {gop, vm, pc, sp, cy, TAU, cap, scene, cl} = game;


  // ---- nhân vật
  const nguoiChay = q => {
    const g = new T.Group(),
      th = new T.Group(),
      S = q.da,
      A = q.ao,
      Q = q.quan,
      me = (L, p, x = 0, y = 0, z = 0) => {
        const e = new T.Mesh(gop(L), vm);
        e.position.set(x, y, z);
        p.add(e);
        return e;
      };
    g.add(th);
    const lat = (pts, n = 20) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
    const hong = me([pc(lat([[.001, -.13], [.12, -.12], [.165, -.04], [.16, .08], [.15, .12], [.001, .13]]), Q, 0, 0, 0, 0, 0, 0, 1, 1, .72)], th, 0, .94, 0);
    const than = me(
      [
        pc(lat([[.001, 0], [.148, .0], [.152, .1], [.168, .25], [.186, .37], [.172, .45], [.1, .505], [.055, .53], [.001, .53]]), A, 0, 0, 0, 0, 0, 0, 1.06, 1, .66),
        pc(sp(.066), A, -.182, .425, 0), pc(sp(.066), A, .182, .425, 0),
        pc(new T.BoxGeometry(.19, .17, .02), '#f4f1e6', 0, .27, -.124, .05),
        pc(new T.BoxGeometry(.19, .17, .02), '#f4f1e6', 0, .27, .124, -.05)
      ],
      th, 0, 1.02, 0
    );
    const dau = me(
      [
        pc(cy(.05, .058, .1), S, 0, .02, 0), pc(sp(.108, 22, 18), S, 0, .15, .008, 0, 0, 0, .93, 1.16, 1.02),
        pc(sp(.07), S, 0, .085, .035, 0, 0, 0, .95, .8, .9), pc(sp(.018, 8, 6), S, -.101, .14, 0, 0, 0, 0, .7, 1.5, 1),
        pc(sp(.018, 8, 6), S, .101, .14, 0, 0, 0, 0, .7, 1.5, 1), pc(sp(.02, 8, 6), S, 0, .135, .117, 0, 0, 0, .8, 1.1, 1),
        pc(sp(.0135, 8, 6), '#1b1512', -.037, .163, .104), pc(sp(.0135, 8, 6), '#1b1512', .037, .163, .104),
        pc(new T.BoxGeometry(.04, .007, .01), q.toc, -.037, .188, .104, 0, 0, .08),
        pc(new T.BoxGeometry(.04, .007, .01), q.toc, .037, .188, .104, 0, 0, -.08),
        pc(new T.BoxGeometry(.045, .008, .01), '#8d4238', 0, .085, .103),
        pc(new T.SphereGeometry(.117, 22, 14, 0, TAU, 0, 1.65), q.toc, 0, .165, -.012, -.3, 0, 0, .97, 1.1, 1.05),
        ...(q.non ? [
          pc(new T.ConeGeometry(.27, .2, 28, 1, true), '#e2cf9c', 0, .31, 0),
          pc(new T.ConeGeometry(.262, .19, 28, 1, true), '#b99d62', 0, .303, 0, 0, 0, 0, 1, 1, 1)
        ]
          : q.mu ? [
          pc(new T.SphereGeometry(.123, 20, 10, 0, TAU, 0, 1.4), q.mu, 0, .185, -.004, -.08, 0, 0, .97, 1.02, 1.04),
          pc(cy(.085, .085, .012, 18), q.mu, 0, .21, .12, .12, 0, 0, 1, 1, .95)
        ]
          : q.duoi ? [pc(cap(.035, .16), q.toc, 0, .12, -.15, .35), pc(new T.TorusGeometry(.034, .012, 6, 12), A, 0, .2, -.125, 1.2)] : [])
      ],
      th, 0, 1.52, 0
    );
    const tay = s => {
      const v = new T.Group(), k = new T.Group();
      v.position.set(s * .205, 1.44, 0);
      me([pc(cap(.044, .19), S, 0, -.14, 0), pc(cy(.056, .062, .15, 14), A, 0, -.055, 0)], v);
      k.position.y = -.27;
      me([
        pc(cap(.037, .17), S, 0, -.11, 0), pc(sp(.043, 10, 8), S, 0, -.25, .005, 0, 0, 0, .8, 1.15, .9),
        pc(cy(.041, .041, .03), s > 0 ? '#26313a' : A, 0, -.19, 0)
      ], k);
      v.add(k);
      th.add(v);
      return [v, k];
    };
    const chan = s => {
      const v = new T.Group(), k = new T.Group(), b = new T.Group();
      v.position.set(s * .085, .9, 0);
      me([pc(cap(.067, .28), S, 0, -.2, 0), pc(cy(.08, .094, .25, 14), Q, 0, -.1, 0)], v);
      k.position.y = -.42;
      me([
        pc(cap(.049, .29), S, 0, -.19, 0), pc(sp(.052, 10, 8), S, 0, -.11, -.018, 0, 0, 0, .95, 1.7, .95),
        pc(cy(.049, .046, .09), '#f2f2ee', 0, -.355, 0)
      ], k);
      b.position.y = -.41;
      me([
        pc(sp(.058, 14, 10), q.giay, 0, -.012, .045, 0, 0, 0, .82, .75, 1.9),
        pc(new T.BoxGeometry(.088, .028, .235), '#f4f4f0', 0, -.052, .045)
      ], b);
      k.add(b);
      v.add(k);
      th.add(v);
      return [v, k, b];
    };
    const L = tay(-1), RR = tay(1), l = chan(-1), r = chan(1);
    const bong = new T.Mesh(new T.PlaneGeometry(1.25, 1.25), bM);
    bong.rotation.x = -Math.PI / 2;
    bong.renderOrder = 2;
    scene.add(bong);
    g.traverse(e => { if (e.isMesh)
      e.receiveShadow = true; } );
    scene.add(g);
    const cot = new T.Mesh(cy(.55, .55, 2.6, 28).translate(0, 1.3, 0), new T.MeshBasicMaterial({
      color: q.mau, transparent: true, opacity: 0, side: 2, depthWrite: false, blending: T.AdditiveBlending,
      alphaMap: cotT
    }));
    cot.visible = false;
    scene.add(cot);
    const kh = new T.Mesh(new T.IcosahedronGeometry(1.02, 2), new T.MeshBasicMaterial({color: '#5cc4ff', transparent: true, opacity: .2, depthWrite: false, wireframe: false, side: 2}));
    kh.position.y = .95;
    kh.scale.set(.75, 1, .75);
    kh.visible = false;
    g.add(kh);
    return {g, th, hong, than, dau, L, R: RR, l, r, bong, cot, kh};
  };

  const cv = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  const bM = new T.MeshBasicMaterial({
    color: '#000',
    transparent: true,
    opacity: .6,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    alphaMap: cv(64, 64, (c, w) => {
      const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
      g.addColorStop(0, '#fff');
      g.addColorStop(.45, '#999');
      g.addColorStop(1, '#000');
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
    })
  });

  const cotT = cv(4, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#000');
    g.addColorStop(1, '#fff');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });

  const dang = (o, r) => {
    const f = r.pha, v = cl(r.v / 8, 0, 1.35), s = Math.sin(f), c = Math.cos(f), x = o, bay = r.h > .02;
    const ch = (q, s, c) => {
      q[0].rotation.x = -(.16 + s * .92) * v - (1 - v) * .0;
      q[1].rotation.x = .12 + (.25 + 1.25 * Math.max(0, c) + .25 * Math.max(0, -s)) * v;
      q[2].rotation.x = -.1 + .35 * Math.max(0, -s) * v;
    };
    x.l[0].rotation.z = x.r[0].rotation.z = 0;
    if (r.st > 0 && !['ho', 'nom', 'dat'].includes(r.kieu)) {
      const k = cl((3 - r.st) * 4, 0, 1);
      x.th.rotation.x = 1.42 * k;
      x.th.position.y = .13 * k;
      ch(x.l, .0, 0);
      ch(x.r, 0, 0);
      x.l[1].rotation.x = .5 * k;
      x.r[1].rotation.x = .2;
      x.L[0].rotation.set(-2.5 * k, 0, -.5);
      x.R[0].rotation.set(-2.3 * k, 0, .5);
      x.L[1].rotation.x = x.R[1].rotation.x = -.6;
      x.dau.rotation.x = -.5 * k;
      return;
    }
    if (r.st > 0 && (r.kieu == 'nom' || r.kieu == 'dat')) {
      const w = Math.sin(r.st * 8) * .12;
      x.th.rotation.x = .12;
      x.th.position.y = -.06;
      x.th.rotation.y = w;
      for (const q of[x.l, x.r]) {
        q[0].rotation.x = -.35;
        q[1].rotation.x = .6;
        q[2].rotation.x = -.2;
      }
      x.L[0].rotation.set(-1.5 + w, 0, -.25);
      x.R[0].rotation.set(-1.5 - w, 0, .25);
      x.L[1].rotation.x = x.R[1].rotation.x = -.5;
      x.dau.rotation.x = -.2;
      return;
    }
    if (r.st > 0) {
      const k = cl((3 - r.st) * 4, 0, 1), w = Math.sin(r.st * 9) * .18;
      x.th.rotation.x = 0;
      x.th.position.y = -.82 * k;
      ch(x.l, 0, 0);
      ch(x.r, 0, 0);
      x.L[0].rotation.set(-2.7 + w, 0, -.35);
      x.R[0].rotation.set(-2.7 - w, 0, .35);
      x.L[1].rotation.x = x.R[1].rotation.x = -.35;
      x.dau.rotation.x = -.25;
      return;
    }
    x.dau.rotation.x = -.1 * v;
    x.th.rotation.x = .17 * v;
    x.th.position.y = (Math.abs(c) * .07 - .035) * v;
    x.th.rotation.y = s * .1 * v;
    x.than.rotation.y = -s * .2 * v;
    if (r.xong && r.v < .5) {
      const w = Math.sin(game.tg * 8) * .2;
      ch(x.l, 0, 0);
      ch(x.r, 0, 0);
      x.L[0].rotation.set(-2.8, 0, -.35 + w);
      x.R[0].rotation.set(-2.8, 0, .35 + w);
      x.L[1].rotation.x = x.R[1].rotation.x = -.2;
      return;
    }
    if (bay) {
      x.l[0].rotation.x = -1.15;
      x.l[1].rotation.x = 1;
      x.r[0].rotation.x = .55;
      x.r[1].rotation.x = .95;
      x.L[0].rotation.set(.7, 0, -.35);
      x.R[0].rotation.set(-1.1, 0, .35);
      x.L[1].rotation.x = x.R[1].rotation.x = -1.1;
      return;
    }
    if (r.dangC) { // cưỡi ngựa hoặc lướt trên lưng rồng: chân đứng yên, người nhún theo
      const cuoi = r.dangC == 'cuoi', n = Math.sin(game.tg * (cuoi ? 16 : 7));
      x.th.rotation.set(cuoi ? .22 : .12, cuoi ? 0 : .55, 0);
      x.th.position.y = cuoi ? .03 * n : -.1 + .03 * n;
      x.than.rotation.y = 0;
      for (const [q, k] of [[x.l, -1], [x.r, 1]]) {
        q[0].rotation.x = cuoi ? -.75 : -.45 * k - .15;
        q[0].rotation.z = k * (cuoi ? .42 : .2);
        q[1].rotation.x = cuoi ? 1.15 : .6;
        q[2].rotation.x = -.2;
      }
      x.L[0].rotation.set(cuoi ? -.75 : -.5, 0, cuoi ? .1 : -.75);
      x.R[0].rotation.set(cuoi ? -.75 : .3, 0, cuoi ? -.1 : .75);
      x.L[1].rotation.x = x.R[1].rotation.x = cuoi ? -.55 : -.3;
      return;
    }
    ch(x.l, s, c);
    ch(x.r, -s, -c);
    x.L[0].rotation.set(s * .85 * v, 0, -.12);
    x.R[0].rotation.set(-s * .85 * v, 0, .12);
    x.L[1].rotation.x = -.15 - 1.35 * v;
    x.R[1].rotation.x = -.15 - 1.35 * v;
  };

  // Đổi màu áo đã nhuộm sẵn trong lưới
  const nhuomAo = (o, cu, moi) => {
    const a = new T.Color(cu), b = new T.Color(moi);
    o.th.traverse(e => {
      const c = e.geometry?.attributes.color;
      if (!c)
        return;
      for (let i = 0; i < c.count; i++)
        if (Math.abs(c.getX(i) - a.r) + Math.abs(c.getY(i) - a.g) + Math.abs(c.getZ(i) - a.b) < 1e-4)
          c.setXYZ(i, b.r, b.g, b.b);
      c.needsUpdate = true;
    });
  };

  Object.assign(game, {nguoiChay, cv, bM, dang, nhuomAo});
}
