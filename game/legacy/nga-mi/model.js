// Nhân vật Nga Mi: nạp mô hình, dáng theo xương
import * as T from 'three';


export function ngaMiHinh(game) {
  const {cl, lp, me, VJ} = game;


  // ===== Nga Mi: nhân vật có xương + 3 chiêu =====
  const NM = (() => {
    const D0 = window.NGAMI, s = atob(D0.bin), B = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++)
      B[i] = s.charCodeAt(i);
    const ta = (C, [o, n]) => new C(B.buffer, o, n),
      nx = D0.ten.length,
      g = new T.BufferGeometry(),
      at = (k, a, n, nz) => g.setAttribute(k, new T.BufferAttribute(a, n, nz));
    at('position', Float32Array.from(ta(Int16Array, D0.p), x => x / 16000), 3);
    at('normal', Float32Array.from(ta(Int8Array, D0.n), x => x / 127), 3);
    at('uv', ta(Uint16Array, D0.u), 2, true);
    at('skinIndex', ta(Uint8Array, D0.j), 4);
    at('skinWeight', ta(Uint8Array, D0.w), 4, true);
    g.setIndex(new T.BufferAttribute(ta(Uint16Array, D0.i), 1));
    const map = new T.Texture();
    map.colorSpace = T.SRGBColorSpace;
    map.flipY = false;
    map.anisotropy = 4;
    const im = new Image();
    im.onload = () => {
      map.image = im;
      map.needsUpdate = true;
    };
    im.src = D0.anh;
    const X = D0.ten.map((t, i) => {
      const b = new T.Bone();
      b.name = t;
      b.position.fromArray(D0.nghi[i]);
      b.quaternion.fromArray(D0.nq[i]);
      return b;
    }),
      goc = new T.Group(),
      H = D0.ten.indexOf('Hips');
    X.forEach((b, i) => (D0.cha[i] < 0 ? goc : X[D0.cha[i]]).add(b));
    const me_ = new T.SkinnedMesh(g, new T.MeshStandardMaterial({map, roughness: .85, side: T.DoubleSide}));
    me_.frustumCulled = false;
    me_.receiveShadow = true;
    goc.add(me_);
    me_.bind(new T.Skeleton(X, X.map((_, i) => new T.Matrix4().fromArray(D0.ib, i * 16))), new T.Matrix4());
    const CL = {};
    for (const k in D0.clip) {
      const c = D0.clip[k];
      CL[k] = {...c, d: ta(Int16Array, c.q), x: c.x || X.map((_, i) => i), dai: (c.n - 1) * c.dt};
    }
    const Q = new Float32Array(nx * 4);
    let y = .9;
    // trộn một động tác vào tư thế đang có; w=1 là thay hẳn
    const tron = (k, t, w, lap) => {
      if (w <= .001)
        return;
      const c = CL[k], n = c.x.length;
      let f = lap ? (t / c.dt) % c.n : cl(t / c.dt, 0, c.n - 1);
      if (f < 0)
        f += c.n;
      const a = Math.floor(f) % c.n, b = lap ? (a + 1) % c.n : Math.min(a + 1, c.n - 1), u = f - Math.floor(f);
      for (let i = 0; i < n; i++) {
        const o = c.x[i] * 4, A = (a * n + i) * 4, E = (b * n + i) * 4;
        let d = 0, e = 0;
        const q = [0, 0, 0, 0];
        for (let j = 0; j < 4; j++)
          d += c.d[A + j] * c.d[E + j];
        const sg = d < 0 ? -1 : 1;
        for (let j = 0; j < 4; j++) {
          q[j] = (c.d[A + j] * (1 - u) + sg * c.d[E + j] * u) / 32767;
          e += q[j] * Q[o + j];
        }
        const s2 = e < 0 ? -1 : 1;
        for (let j = 0; j < 4; j++)
          Q[o + j] = w >= 1 ? q[j] : Q[o + j] * (1 - w) + s2 * q[j] * w;
      }
      if (n == nx)
        y = lp(y, lp(c.y[a], c.y[b], u), w);
    };
    const xong = () => {
      for (let i = 0; i < nx; i++)
        X[i].quaternion.set(Q[i * 4], Q[i * 4 + 1], Q[i * 4 + 2], Q[i * 4 + 3]).normalize();
      X[H].position.y = y;
    };
    return {goc, X, CL, tron, xong, tay: n => X[D0.ten.indexOf(n)]};
  })();

  me.o.g.add(NM.goc);
  const CHIEU = [
    {n: 'Nga Mi Thích', ng: 'Thích', gia: 30, cd: 5, tam: 17, k: 'c1', f0: .4},
    {n: 'Lụa Hồng Trói Bước', ng: 'Lụa', gia: 50, cd: 9, tam: 14, k: 'c2', f0: .467},
    {n: 'Liên Hoa Phật Quang', ng: 'Sen', gia: 85, cd: 20, tam: 11, k: 'c3', f0: .467}
  ];
  const RA = .3;
  const MN = {max: 100, dau: 50, hoi: 5};
  const nmS = {t: 0, ph: 0, d: 1, n: 0, c: 0, k: 'c1', tc: 0};

  const dangNM = (o, r) => {
    const dt = cl(game.tg - nmS.t, 0, .1), G_ = NM.goc;
    nmS.t = game.tg;
    const e = k => 1 - Math.exp(-dt * k),
      ket = r.st > 0,
      dung_ = ket || r.v < .8 || r.troi > game.tDua,
      k0 = ket ? cl((3 - r.st) * 4, 0, 1) : 0;
    nmS.ph += dt / NM.CL.chay.dai * NM.CL.chay.dai * lp(.9, 1.8, cl(r.v / 8.3, 0, 1.4));
    nmS.d = lp(nmS.d, dung_ ? 1 : 0, e(12));
    nmS.n = lp(nmS.n, r.h > .02 ? 1 : 0, e(18));
    NM.tron('chay', nmS.ph, 1, 1);
    NM.tron('dung', game.tg, nmS.d, 1);
    NM.tron('nhay', cl((VJ - r.vh) / (2 * VJ), 0, 1) * NM.CL.nhay.dai, nmS.n);
    if (r.ra || nmS.c > .01) {
      if (r.ra) {
        nmS.k = CHIEU[r.ra.i].k;
        const x = game.tDua - r.ra.t0, f0 = CHIEU[r.ra.i].f0;
        nmS.tc = x < RA ? x * f0 / RA : f0 + (x - RA);
        nmS.c = lp(nmS.c, x < .85 ? 1 : 0, e(20));
      } else
        nmS.c = lp(nmS.c, 0, e(12));
      NM.tron(nmS.k, nmS.tc, nmS.c);
    }
    if (r.xong && r.v < .8)
      NM.tron('c3', .5 + .12 * Math.sin(game.tg * 5), .9);
    let rx = .1 * cl(r.v / 8.3, 0, 1.3) * (1 - nmS.n), py = 0, ry = 0;
    if (ket) {
      if (r.kieu == 'ho')
        py = -.82 * k0;
      else if (r.kieu == 'nom' || r.kieu == 'dat')
        ry = Math.sin(r.st * 8) * .14;
      else {
        rx = 1.42 * k0;
        py = .16 * k0;
      }
    }
    G_.rotation.set(rx, ry, 0);
    G_.position.y = py;
    NM.xong();
  };

  Object.assign(game, {NM, CHIEU, RA, MN, dangNM});
}
