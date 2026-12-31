// Thác Mây: đá, dòng nước
import * as T from 'three';


export function thac(canh) {
  const {ghep, LC, W3, gy, tx, noise, rr, rnd, ss, z0, scene, SU, zp, wd, dens, muot, lerp, M, rep, C, add, INS} = canh;

  // ===== Thác Mây: dựng tay theo ảnh 360° 5/2022, 8/2020 và ảnh từ trên cao =====
  const LG = new T.Group();
  canh.sc = LG;
  const Q = (X, Y, z = 0) => {
    const x = LC[0] + X, y = LC[1] + Y;
    return W3(x, y, gy(x, y) + z);
  };
  canh.Q = Q;
  const dirY = (dx, dy) => Math.atan2(dx, -dy);

  const daM = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: .75,
    side: T.DoubleSide,
    map: tx(
      512, 512,
      (c, w, h) => {
        c.fillStyle = '#d9c8a2';
        c.fillRect(0, 0, w, h);
        noise(c, w, h, 16000, .36, ['#a5834f', '#f6e6c0', '#7d6238', '#cdb27c'], 6);
        for (let i = 0; i < 260; i++) { // mạch đá rủ
          const x = rnd() * w, y = rnd() * h, l = rr(30, 120);
          c.strokeStyle = i % 3 ? 'rgba(92,68,36,.2)' : 'rgba(255,240,205,.26)';
          c.lineWidth = rr(1.5, 6);
          for (const e of [0, -h]) {
            c.beginPath();
            c.moveTo(x, y + e);
            c.quadraticCurveTo(x + rr(-6, 6), y + e + l / 2, x + rr(-8, 8), y + e + l);
            c.stroke();
          }
        }
        c.strokeStyle = 'rgba(110,84,48,.16)';
        for (let i = 0; i < 70; i++) {
          c.lineWidth = rr(1, 4);
          c.beginPath();
          let x = rnd() * w, y = rnd() * h;
          c.moveTo(x, y);
          for (let k = 0; k < 6; k++)
            c.lineTo(x += rr(-30, 30), y += rr(-14, 14));
          c.stroke();
        }
      },
      [1, 1]
    )
  });

  const botT = tx(
    256, 512,
    (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.07)';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 760; i++) {
        const x = rnd() * w, y = rnd() * h, l = rr(24, 130), a = rr(.08, .6);
        c.strokeStyle = `rgba(255,255,255,${a})`;
        c.lineWidth = rr(.6, 2.4);
        for (const e of[0, h, -h]) {
          c.beginPath();
          c.moveTo(x, y + e);
          c.quadraticCurveTo(x + rr(-3, 3), y + e + l / 2, x + rr(-3, 3), y + e + l);
          c.stroke();
        }
      }
    },
    [1, 1]
  );

  const nuM = new T.MeshStandardMaterial({vertexColors: true, transparent: true, roughness: .07, metalness: 0, envMapIntensity: .85, depthWrite: false, side: T.DoubleSide});
  const boM = new T.MeshStandardMaterial({
    color: '#f4f8f8', vertexColors: true, transparent: true, map: botT, roughness: .9, emissive: '#9fb0b6',
    emissiveIntensity: .22, depthWrite: false, side: T.DoubleSide
  });
  const nb = (x, y) => Math.sin(x * 1.7 + y * .6) * Math.sin(y * 1.3 - x * .4) * .5 + Math.sin(x * .61 - y * .83 + 1.3) * .5;
  const CU = [];

  // cù lao rêu
  for (const [d, t, r] of[
    [15, -1.5, 1.6], [17.5, 2.6, 1.3], [22, -4.6, 1.8], [24, 3.6, 2], [29, -1, 1.9], [30.5, 6.6, 1.6], [34, -6.4, 2],
    [36, 2.2, 1.5], [41, -3, 1.8], [42.5, 7, 2.1], [47, 1, 1.7], [50, -8, 2.2], [54, 5, 1.9], [58, -3.4, 2],
    [63, 8.4, 2.2], [66, .6, 1.8], [72, -7, 2.4], [76, 5, 2], [-3.5, -5, 2], [-12, 3.6, 1.6], [-21, -3, 1.3],
    [-31, 2.6, 1.2]
  ])
    CU.push([d, t, r]);

  const suoi = (pt, n, dA, dB, sd, zf, wf, nu, o = {}) => {
    const nd = Math.round((dB - dA) / sd),
      nt = o.nt || 26,
      v = [],
      u = [],
      c = [],
      id = [],
      w1 = [],
      c1 = [],
      c2 = [],
      u2 = [],
      col = new T.Color();
    for (let j = 0; j <= nd; j++) {
      const d = dA + j * sd, {x, y, nx, ny} = pt(d), w = wf(d);
      for (let i = 0; i <= nt; i++) {
        const s = i / nt * 2 - 1, t = s * (w + 1.9), X = x + nx * t, Y = y + ny * t, a = Math.abs(t), mat = zf(d, t);
        let da = mat - .18 + nb(X, Y) * .13, isl = 0;
        for (const [e, g, r] of o.cu || []) {
          const q = Math.hypot(d - e, t - g) / r * (1 + .3 * nb(X * 1.1 + e, Y * 1.1));
          if (q < 1.4)
            isl = Math.max(isl, ss(1.25, .5, q));
        }
        // vách (doc), chân vách (chan) và dòng nước (dong): nước trắng chỉ ở vách và chân vách, giữa các dòng lộ đá
        const doc = Math.min(1, Math.abs(zf(d + .2, t) - zf(d - .2, t)) / .4 * .75);
        let chan = 0;
        for (let k = 1; k < 7; k++) {
          const e = d + k * .3;
          chan = Math.max(chan, Math.min(1, Math.abs(zf(e + .2, t) - zf(e - .2, t)) / .4 * .75) * (1 - k / 7));
        }
        const dong = ss(-.28, .42, .6 * Math.sin(t * .8 + d * .06) + .45 * Math.sin(t * 2.1 - d * .11 + 1) + .5 * nb(X * .6, Y * .6)),
          ho = (1 - doc) * (1 - chan * .6) * ss(w, w - 2.6, a);
        da -= ho * .5;
        da += isl * .8 * (1 - doc * .6) + ss(w - 1.4, w + 1.3, a) * (o.bo ?? .75) * (1 + .3 * nb(X * .7, Y * .7));
        const p = W3(LC[0] + X, LC[1] + Y, da);
        v.push(p.x, p.y, p.z);
        u.push(X / 4.5 + mat * .2, Y / 4.5 + mat * .55);
        const re = Math.max(isl * .9, ss(w - 1.1, w + 1.2, a) * 1.1) * (.65 + .5 * nb(X * 2, Y * 2));
        // rêu bám mép bậc và những chỗ nước không chảy qua
        const reu = Math.max(re, (doc * .9 + chan * .35) * (1 - dong) * ss(-.25, .55, nb(X * 1.4 + 5, Y * 1.4)) * 1.1);
        col.set('#b8975f').lerp(new T.Color('#d9c08c'), Math.max(0, nb(X * .8, Y * .8 + 4)) * .8);
        col.lerp(new T.Color('#4c5f28'), Math.max(0, Math.min(.95, reu)));
        col.lerp(new T.Color('#6f5530'), Math.min(.7, doc * (.3 + .6 * Math.abs(nb(X * 2.2, Y * 2.2 + mat * 2)))) * (1 - .6 * Math.min(1, reu)));
        c.push(col.r, col.g, col.b);
        w1.push(p.x, Math.max(LC.zz ?? -1e9, p.y - da) + mat + .03 + Math.max(0, nb(X * 1.6, Y * 1.6)) * .05, p.z);
        const ed = ss(w + .7, w - .6, a),
          f = Math.min(1, doc * (.05 + 1.25 * dong) + chan * (.16 + 1.05 * dong) + (nu.call ? nu(d) : nu) * (.3 + dong * .7) + (isl > .05 && isl < .6 ? .14 : 0) + Math.max(0, nb(X * .9 + 3, Y * .9) - .35) * .3 * (1 - ho * .5));
        // hồ sâu xanh rêu, chỗ nông ngả vàng theo màu đá
        col.set(o.mau || '#8f8a50').lerp(new T.Color('#1f6f5a'), ho * .92).lerp(new T.Color('#dfe9e4'), chan * .3);
        c1.push(col.r, col.g, col.b, ed * (.4 + .54 * ho + .16 * chan) * (1 - .75 * doc));
        c2.push(1, 1, 1, ed * Math.min(1, f * 1.5) * (1 - .72 * ho));
        u2.push(t / 3.6, -(d + (z0 - mat) * -1.1) / 6);
        if (j < nd && i < nt) {
          const k = j * (nt + 1) + i;
          id.push(k, k + nt + 1, k + 1, k + 1, k + nt + 1, k + nt + 2);
        }
      }
    }
    const mk = (pos, uv, cl, n, m, ord) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(cl, n));
      g.setIndex(id);
      g.computeVertexNormals();
      const e = new T.Mesh(g, m);
      e.receiveShadow = true;
      e.renderOrder = ord;
      g.computeBoundingSphere();
      e.boundingSphere = g.boundingSphere;
      e.userData.far = 900;
      INS.push(e);
      scene.add(e);
      return e;
    };
    mk(v, u, c, 3, daM, 0);
    mk(w1, u2, c1, 4, nuM, 1);
    const f = mk(w1, u2, c2, 4, boM, 2);
    f.position.y = .03;
  };

  const poly = (p, ds) => d => {
    let i = 1;
    while (i < p.length - 1 && d > ds[i])
      i++;
    const a = p[i - 1],
      b = p[i],
      f = (d - ds[i - 1]) / (ds[i] - ds[i - 1]),
      q = p[Math.max(0, i - 3)],
      r = p[Math.min(p.length - 1, i + 2)],
      l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return {x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, nx: (r[1] - q[1]) / l, ny: -(r[0] - q[0]) / l};
  };

  const ptS = poly(SU.p, SU.d);
  suoi(ptS, 0, ghep ? -262 : -66, 146, .3, (d, t) => zp(d, t), wd, d => d < 13 ? .16 : .08, {cu: CU, nt: 50});

  // nhánh cạn phía tây, nước chảy mỏng trên đá vàng
  {
    const p = dens(muot([[1.2, 11], [-2.6, 8], [-5, 2.5], [-6.4, -5], [-5.6, -12], [-2, -19], [1.4, -26]]), .8),
      ds = [0];
    for (let i = 1; i < p.length; i++)
      ds.push(ds[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = ds[ds.length - 1], pt = poly(p, ds), za = [];
    for (let d = 0; d <= L + 1; d++) {
      const e = pt(Math.min(L, d));
      za.push(gy(LC[0] + e.x, LC[1] + e.y) + .12);
    }
    za[0] = Math.max(za[0], zp(9) + .1);
    for (let k = 0; k < 3; k++)
      for (let i = 1; i < za.length - 1; i++)
        za[i] = (za[i - 1] + za[i] + za[i + 1]) / 3;
    for (let i = 1; i < za.length; i++)
      za[i] = Math.min(za[i], za[i - 1]);
    suoi(
      pt, 0, 0, L, .5,
      (d, t) => {
        const i = Math.max(0, Math.min(za.length - 1.01, d)), k = i | 0;
        return lerp(za[k], za[k + 1], i - k) + .05 - 1.7 * ss(6, 0, d) - 1.7 * ss(L - 5, L, d);
      },
      d => 1.5 + .5 * Math.sin(d * .6), .12, {nt: 14, mau: '#b59a62', bo: .16}
    );
  }

  // ---- vật liệu
  const tre = '#b88748';
  const ton = k => M('#fff', {side: T.DoubleSide, map: rep(C[k], 1, 1), roughness: .7});

  const tranh = M('#fff', {
    side: T.DoubleSide,
    roughness: 1,
    map: tx(
      256, 256,
      (c, w, h) => {
        c.fillStyle = '#94765a';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 2600; i++) {
          const x = rnd() * w, y = rnd() * h, l = rr(14, 50);
          c.strokeStyle = `hsla(${rr(18, 32)},${rr(18, 34)}%,${rr(28, 60)}%,.6)`;
          c.lineWidth = rr(1, 2.5);
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + rr(-5, 5), y + l);
          c.stroke();
        }
      },
      [1, 1]
    )
  });

  const thanh = (p, a, b, r, m) => {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      d = B.clone().sub(A),
      e = add(p, new T.CylinderGeometry(r, r * 1.12, d.length(), 8), m, 0, 0, 0);
    e.position.copy(A).addScaledVector(d, .5);
    e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return e;
  };

  Object.assign(canh, {LG, dirY, botT, nb, CU, ptS, tre, ton, tranh, thanh});
}
