// Dựng cây, bụi, tre, cỏ, lúa, mía
import * as T from 'three';


export function dungCay(dh) {
  const {tp, fbm, sm, mix, ra, r0, anh, laM, TL} = dh;

  // ---- vỏ cây
  const vo = tp(
    256,
    (u, v) => {
      const a = fbm(u, v * .25, 16, 4), b = fbm(u, v, 5, 4), k = sm(.42, .6, a), g = sm(.6, .75, b) * .35;
      return [mix(64, 132, k) * (1 - g) + g * 118, mix(52, 114, k) * (1 - g) + g * 122, mix(40, 94, k) * (1 - g) + g * 96, k];
    },
    3
  );
  const voM = new T.MeshStandardMaterial({...vo, roughness: .95, vertexColors: true});

  // ---- dựng cây: thân, cành cấp một, cành nhỏ, tấm lá có tối sáng theo độ sâu tán
  const khung = () => {
    const P = [], N = [], U = [], C = [], I = [[], []];
    return {
      P,
      N,
      U,
      C,
      I,
      tube(p, r, n) {
        const b = P.length / 3;
        let L = 0;
        p.forEach((q, i) => {
          const d = new T.Vector3().subVectors(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)]).normalize(),
            a = new T.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(),
            e = d.clone().cross(a);
          if (i)
            L += q.distanceTo(p[i - 1]);
          for (let k = 0; k <= n; k++) {
            const t = k / n * 6.2832,
              x = a.x * Math.cos(t) + e.x * Math.sin(t),
              y = a.y * Math.cos(t) + e.y * Math.sin(t),
              z = a.z * Math.cos(t) + e.z * Math.sin(t);
            P.push(q.x + x * r[i], q.y + y * r[i], q.z + z * r[i]);
            N.push(x, y, z);
            U.push(k / n * 2, L * 9);
            const s = mix(.8, 1, Math.min(1, q.y * 4));
            C.push(s, s, s);
            if (i < p.length - 1 && k < n) {
              const v = b + i * (n + 1) + k;
              I[0].push(v, v + n + 1, v + 1, v + 1, v + n + 1, v + n + 2);
            }
          }
        });
      },
      card(p, up, nn, s, cen, ao, w = 1) {
        const x = up.clone().cross(nn).normalize(), b = P.length / 3, o = p.clone().sub(cen).normalize();
        for (const [a, e] of[[-.5, -.12], [.5, -.12], [.5, .88], [-.5, .88]]) {
          const q = p.clone().addScaledVector(x, a * s * w).addScaledVector(up, e * s);
          P.push(q.x, q.y, q.z);
          const m = q.clone().sub(cen).normalize().lerp(o, .35).addScaledVector(nn, (nn.dot(o) < 0 ? -1 : 1) * .6);
          m.y += .28;
          m.normalize();
          N.push(m.x, m.y, m.z);
          U.push(a + .5, e + .12);
          C.push(ao * .98, ao, ao * .95);
        }
        I[1].push(b, b + 1, b + 2, b, b + 2, b + 3);
      },
      geo() {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
        g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
        g.setIndex([...I[0], ...I[1]]);
        g.addGroup(0, I[0].length, 0);
        g.addGroup(I[0].length, I[1].length, 1);
        return g;
      }
    };
  };

  const V3 = (x, y, z) => new T.Vector3(x, y, z);

  const SP = {
    bang: {
      cb: .3, n1: 15, el: .35, N: 980, s: .118, env: t => Math.sqrt(Math.max(.05, 1 - (1.75 * t - .75) ** 2 * .95)),
      tr: .021, ru: .1
    },
    xoai: {
      cb: .2, n1: 16, el: .5, N: 1100, s: .115, env: t => Math.sqrt(Math.max(.04, 1 - (1.6 * t - .55) ** 2 * .92)), tr: .024,
      ru: .25
    },
    keo: {
      cb: .34, n1: 17, el: .75, N: 760, s: .118, env: t => .35 + .65 * Math.sin(Math.PI * Math.min(1, .18 + t * .8)) ** .8,
      tr: .016, ru: .45
    },
    phuong: {cb: .4, n1: 12, el: .28, N: 760, s: .15, env: t => .55 + .45 * Math.sin(Math.PI * (.12 + t * .6)), tr: .024, ru: .12}
  };

  const dungCay = (sp, seed, lod) => {
    dh.sd = seed;
    const K = khung(), q = SP[sp], Rk = .4, cen = V3(0, mix(q.cb, 1, .42), 0), tk = [], tr = [], nT = 7;
    let wx = 0, wz = 0;
    for (let i = 0; i <= nT; i++) {
      const f = i / nT * .93;
      tk.push(V3(wx, f, wz));
      tr.push(q.tr * (1 - .8 * i / nT) * (i ? 1 : 1.5));
      wx += ra(-.018, .018);
      wz += ra(-.018, .018);
    }
    K.tube(tk, tr, lod ? 5 : 9);
    const at = f => {
      const k = Math.min(nT - 1e-3, f / .93 * nT), i = k | 0;
      return tk[i].clone().lerp(tk[i + 1], k - i);
    },
      cs = [];
    for (let i = 0; i < q.n1; i++) {
      const t = (i + .4) / q.n1,
        f = mix(q.cb, .88, t ** 1.05),
        az = i * 2.4 + ra(-.4, .4),
        L = Rk * q.env(t) * ra(.8, 1.08),
        el = q.el + t * .75 + ra(-.15, .15),
        d = V3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)),
        b = at(f * .86),
        p = [b];
      for (let k = 1; k <= 4; k++)
        p.push(b.clone().addScaledVector(d, L * k / 4).add(V3(ra(-.012, .012), (sp == 'keo' ? -.05 : .02) * (k / 4) ** 2, ra(-.012, .012))));
      const r = q.tr * .5 * (1 - t * .55);
      if (!lod)
        K.tube(p, [r, r * .8, r * .6, r * .42, r * .22], 5);
      else if (i % 3 == 0)
        K.tube([p[0], p[2], p[4]], [r, r * .6, r * .2], 3);
      for (let j = 0; j < 5; j++) {
        const g = .3 + .7 * (j + .5) / 5,
          o = p[0].clone().lerp(p[4], g),
          a2 = az + (j & 1 ? -1 : 1) * ra(.5, 1.2),
          l2 = L * ra(.28, .5),
          e2 = el * .6 + ra(-.25, .4),
          e = o.clone().add(V3(Math.cos(a2) * Math.cos(e2) * l2, Math.sin(e2) * l2, Math.sin(a2) * Math.cos(e2) * l2));
        if (!lod)
          K.tube([o, o.clone().lerp(e, .5).add(V3(0, .008, 0)), e], [r * .35, r * .25, r * .1], 3);
        for (let m = 0; m < 3; m++)
          cs.push(o.clone().lerp(e, .35 + .33 * m));
      }
      cs.push(p[4], p[3]);
    }
    const n = lod ? Math.round(q.N * .24) : q.N, S = q.s * (lod ? 1.95 : 1), pt = [];
    for (let i = 0; i < n; i++) {
      let p;
      if (r0() < .6)
        p = cs[r0() * cs.length | 0].clone().add(V3(ra(-.035, .035), ra(-.03, .035), ra(-.035, .035)));
      else {
        const t = r0(),
          a = r0() * 6.283,
          r = Rk * q.env(t) * mix(.55, .98, Math.sqrt(r0())) * (.86 + .2 * Math.sin(a * 3 + seed) + .1 * Math.sin(a * 5 + t * 9));
        p = V3(Math.cos(a) * r, mix(q.cb, .95, t), Math.sin(a) * r);
      }
      pt.push(p);
    }
    for (const p of pt) {
      const t = sm(q.cb - .05, 1, p.y),
        e = Rk * q.env(Math.max(0, Math.min(1, (p.y - q.cb) / (1 - q.cb)))),
        rr = Math.hypot(p.x, p.z) / e,
        ao = mix(.46, 1.04, sm(.2, 1, Math.max(rr, t * .95))) * mix(.68, 1.06, t) * ra(.74, 1.2),
        o = p.clone().sub(cen).normalize(),
        up = o.clone().multiplyScalar(.75).add(V3(ra(-.6, .6), ra(-.2, .9) - q.ru * 1.6, ra(-.6, .6))).normalize(),
        nn = V3(ra(-1, 1), ra(.1, 1.1), ra(-1, 1)).addScaledVector(o, .5);
      nn.addScaledVector(up, -nn.dot(up)).normalize();
      K.card(p.addScaledVector(up, -S * .35), up, nn, S * ra(.8, 1.2), cen, ao);
    }
    return K.geo();
  };

  const dungBui = (seed, lod, o = {}) => {
    dh.sd = seed;
    const K = khung(), cen = V3(0, .25, 0), n = lod ? 22 : o.n || 85;
    K.tube([V3(0, 0, 0), V3(.02, .3, 0)], [.02, .008], 4);
    for (let i = 0; i < n; i++) {
      const a = r0() * 6.283,
        t = r0(),
        r = .4 * Math.sqrt(1 - (t * .95) ** 2) * mix(.35, 1, Math.sqrt(r0())) * (.85 + .25 * Math.sin(a * 3 + seed)),
        p = V3(Math.cos(a) * r, t * .86 + .02, Math.sin(a) * r),
        d = p.clone().sub(cen).normalize(),
        up = d.clone().add(V3(ra(-.5, .5), ra(.2, .9), ra(-.5, .5))).normalize(),
        nn = V3(ra(-1, 1), ra(0, 1), ra(-1, 1));
      nn.addScaledVector(up, -nn.dot(up)).normalize();
      K.card(p.addScaledVector(up, -.1), up, nn, (lod ? .52 : .3) * ra(.8, 1.2), cen, mix(.42, 1.04, sm(.1, .95, Math.max(t, r / .42))) * ra(.88, 1.1));
    }
    return K.geo();
  };

  const dungTre = (seed, lod) => {
    dh.sd = seed;
    const K = khung(), cen = V3(0, .6, 0), n = lod ? 7 : 18;
    for (let i = 0; i < n; i++) {
      const a = r0() * 6.283, k = ra(.08, .36), b = ra(0, .07), H = ra(.78, 1), p = [];
      for (let s = 0; s <= 5; s++) {
        const f = s / 5;
        p.push(V3(Math.cos(a) * (b + k * f ** 2.4), H * (f - .1 * f ** 5), Math.sin(a) * (b + k * f ** 2.4)));
      }
      K.tube(p, [.0065, .006, .0055, .0045, .003, .0012], lod ? 3 : 5);
      for (let j = 0; j < (lod ? 5 : 16); j++) {
        const f = ra(.32, 1) * 4.99,
          g = f | 0,
          o = p[g].clone().lerp(p[g + 1], f - g),
          d = V3(Math.cos(a + ra(-1.4, 1.4)), ra(-.5, .35), Math.sin(a + ra(-1.4, 1.4))).normalize(),
          nn = V3(ra(-1, 1), 1, ra(-1, 1));
        nn.addScaledVector(d, -nn.dot(d)).normalize();
        K.card(o, d, nn, (lod ? .36 : .2) * ra(.8, 1.2), cen, mix(.5, 1.05, f / 5) * ra(.85, 1.1));
      }
    }
    return K.geo();
  };

  // cỏ, lúa, mía
  const co = (n, f, H = 256, W = 512) => anh(
    W,
    (c, w, h) => {
      for (let i = 0; i < n; i++) {
        const bz = f[6] || 1,
          e0 = ra(-1, 1),
          x = w / 2 + e0 * (w / 2 - 16) * bz,
          l = h * f[0] * ra(.5, 1) * (bz < 1 ? 1 - .35 * e0 * e0 : 1),
          b = (bz < 1 ? e0 * w * .33 + ra(-.3, .3) * l * f[1] : ra(-1, 1) * l * f[1]),
          k = i / n,
          g = c.createLinearGradient(0, h, 0, h - l),
          hh = f[2] + ra(-9, 8),
          s = f[3] + ra(-8, 8),
          L = f[4] * mix(.72, 1.15, k);
        g.addColorStop(0, `hsl(${hh - 8},${s * .7}%,${L * .5}%)`);
        g.addColorStop(.45, `hsl(${hh},${s}%,${L}%)`);
        g.addColorStop(1, `hsl(${hh - 12},${s}%,${L * 1.35}%)`);
        c.fillStyle = g;
        const q = f[5] * ra(.7, 1.3);
        c.beginPath();
        c.moveTo(x - q, h);
        c.quadraticCurveTo(x - q * .7 + b * .15, h - l * .6, x + b, h - l * (1 - Math.abs(b) / l * .35));
        c.quadraticCurveTo(x + q * .9 + b * .15, h - l * .55, x + q, h);
        c.fill();
      }
    },
    H
  );

  const TG = co(120, [.97, .42, 76, 30, 34, 3, .42]);
  const TLu = co(190, [.98, .26, 80, 50, 34, 2.6]);

  const TM = anh(512, (c, w, h) => {
    for (let i = 0; i < 20; i++) {
      const x = ra(30, w - 30), l = h * ra(.6, .85);
      c.strokeStyle = `hsl(${ra(60, 80)},28%,${ra(28, 40)}%)`;
      c.lineWidth = ra(5, 8);
      c.beginPath();
      c.moveTo(x, h);
      c.lineTo(x + ra(-14, 14), h - l);
      c.stroke();
    }
    for (let i = 0; i < 150; i++) {
      const x = ra(20, w - 20), y = h * ra(.06, .75), b = ra(-1, 1);
      c.strokeStyle = `hsl(${ra(74, 94)},${ra(34, 48)}%,${ra(24, 44)}%)`;
      c.lineWidth = ra(3, 6.5);
      c.beginPath();
      c.moveTo(x, y + 90);
      c.bezierCurveTo(x + b * 10, y + 10, x + b * 50, y - 20, x + b * 95, y + ra(20, 80));
      c.stroke();
    }
  });

  const tam = (n, w = 2) => {
    const P = [], N = [], U = [], C = [], I = [];
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI / n + .3, x = Math.cos(a) * w / 2, z = Math.sin(a) * w / 2, b = P.length / 3, l = .12 * (i % 2 ? 1 : -1);
      P.push(-x, 0, -z, x, 0, z, x - z * l, 1, z + x * l, -x - z * l, 1, -z + x * l);
      for (let k = 0; k < 4; k++)
        N.push(z * .12, 1, -x * .12);
      U.push(0, 0, 1, 0, 1, 1, 0, 1);
      C.push(.62, .62, .6, .62, .62, .6, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05);
      I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    return g;
  };

  const LM = {};
  const lM = k => LM[k] ??= laM(TL[k]);
  const GG = {bang: 'tron', xoai: 'xoai', keo: 'dai', phuong: 'long'};
  const VAR = [];
  for (const k of['bang', 'xoai', 'keo', 'phuong'])
    for (let s = 0; s < 2; s++)
      VAR.push({k, hi: dungCay(k, k.length * 977 + s * 3331 + 11, 0), mid: dungCay(k, k.length * 977 + s * 3331 + 11, 1), m: [voM, lM(GG[k])]});

  const TY = {
    cay: {v: VAR, d: [52, 150, 2600]},
    bui: {v: [1, 2, 3].map(s => ({hi: dungBui(s * 771, 0), mid: dungBui(s * 771, 1), m: [voM, lM('bui')]})), d: [32, 150]},
    hoa: {v: [{hi: dungBui(5123, 0, {n: 170}), mid: dungBui(5123, 1), m: [voM, lM('giay')]}], d: [60, 300]},
    tre: {
      v: [1, 2].map(s => ({
        hi: dungTre(s * 917, 0),
        mid: dungTre(s * 917, 1),
        m: [new T.MeshStandardMaterial({color: '#8f9a52', roughness: .6, vertexColors: true}), lM('tre')]
      })),
      d: [60, 420]
    },
    co: {v: [{hi: tam(4), mid: tam(2, 2.3), m: laM(TG, {ty: 'co', tr: .4})}], d: [32, 140], ns: 1},
    lua: {v: [{hi: tam(4), mid: tam(2, 2.5), m: laM(TLu, {ty: 'co', tr: .5})}], d: [30, 190], ns: 1},
    mia: {v: [{hi: tam(4, 2.2), mid: tam(3, 2.4), m: laM(TM, {ty: 'co', tr: .45})}], d: [50, 260]}
  };

  Object.assign(dh, {vo, TG, lM, GG, VAR, TY});
}
