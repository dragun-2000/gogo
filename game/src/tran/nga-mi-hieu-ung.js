// Nga Mi: hình hiệu ứng chiêu
import * as T from 'three';


export function ngaMiHieuUng(game) {
  const {TAU, cl, lp, gop, scene, RC, me, P, NM, RA, hat, ra} = game;

  // ---- hiệu ứng
  const fxM = (o = {}) => new T.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, ...o});

  const luoiG = (V, C, n, m) => {
    const g = new T.BufferGeometry(), I = [];
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < m - 1; j++) {
        const a = i * m + j;
        I.push(a, a + 1, a + m + 1, a, a + m + 1, a + m);
      }
    g.setAttribute('position', new T.Float32BufferAttribute(V, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 4));
    g.setIndex(I);
    return g;
  };

  const mau4 = c => {
    const k = new T.Color(c);
    return [k.r, k.g, k.b];
  };

  const senHoa = (() => {
    const L = [];
    for (const [n, r0, r1, z1, c0, c1, ph] of[
      [12, .35, 1, .12, '#ffd070', '#f05a8c', 0], [10, .22, .74, .3, '#ffdc86', '#f98aae', .3],
      [8, .1, .46, .46, '#fff0b0', '#ffc4d6', .1]
    ])
      for (let k = 0; k < n; k++) {
        const a = TAU * k / n + ph, V = [], C = [], A = mau4(c0), E = mau4(c1);
        for (let i = 0; i < 9; i++) {
          const s = i / 8,
            wd = Math.sin(Math.PI * cl(s * .93 + .05, 0, 1)) ** .8 * (Math.PI * r1 / n) * .66,
            rr = lp(r0, r1, s),
            z = z1 * s ** 1.8 + .02;
          for (let j = 0; j < 5; j++) {
            const q = j / 2 - 1;
            V.push(Math.cos(a) * rr - Math.sin(a) * wd * q, z + .05 * Math.abs(q) * Math.sin(Math.PI * s), Math.sin(a) * rr + Math.cos(a) * wd * q);
            C.push(...A.map((x, h) => Math.min(1, lp(x, E[h], s) * (Math.abs(q) == 1 ? 1.2 : 1))), .62 + .3 * Math.abs(q));
          }
        }
        L.push(luoiG(V, C, 9, 5));
      }
    return new T.Mesh(gop(L), fxM());
  })();

  const trang = n => {
    const a = new Float32Array(n * 4).fill(1);
    return new T.BufferAttribute(a, 4);
  };

  const vongFX = [...Array(9)].map(() => {
    const g = new T.RingGeometry(.86, 1, 56).rotateX(-Math.PI / 2);
    g.setAttribute('color', trang(g.attributes.position.count));
    const e = new T.Mesh(g, fxM({blending: T.AdditiveBlending}));
    e.visible = false;
    e.renderOrder = 4;
    scene.add(e);
    return e;
  });

  const phiG = (() => {
    const g = new T.OctahedronGeometry(1);
    g.scale(.045, .045, .3);
    return g;
  })();

  const phiT = [...Array(6)].map(() => {
    const e = new T.Group();
    e.add(new T.Mesh(phiG, new T.MeshStandardMaterial({color: '#eef3f8', metalness: .7, roughness: .2, emissive: '#9fc4ff', emissiveIntensity: .5})));
    const v = new T.Mesh(
      new T.ConeGeometry(.06, 1.5, 8, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -.8),
      new T.MeshBasicMaterial({color: '#8fc4ff', transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false})
    );
    e.add(v);
    e.visible = false;
    scene.add(e);
    return e;
  });

  const luaM = new T.MeshStandardMaterial({
    vertexColors: true, side: T.DoubleSide, roughness: .55, emissive: '#7a0f2c', emissiveIntensity: .35,
    transparent: true
  });
  const NL = 56;
  const dai5 = n => {
    const V = new Float32Array(n * 9), C = [];
    for (let i = 0; i < n; i++)
      for (const c of['#ffb27a', '#d3244e', '#ffb27a'])
        C.push(...mau4(c), 1);
    return luoiG(V, C, n, 3);
  };
  const luaD = new T.Mesh(dai5(NL), luaM);

  const luaQ = [0, 1].map(() => new T.Mesh(
    (() => {
      const n = 130, g = dai5(n), p = g.attributes.position;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), a = u * 3.6 * TAU, r = .4 + .02 * Math.sin(a * 2.3), y = 1.22 - .6 * u;
        for (let j = 0; j < 3; j++)
          p.setXYZ(i * 3 + j, Math.cos(a) * r, y + (j - 1) * .05, Math.sin(a) * r);
      }
      g.computeVertexNormals();
      return g;
    })(),
    luaM
  ));

  for (const e of[senHoa, luaD, ...luaQ]) {
    e.visible = false;
    e.frustumCulled = false;
    scene.add(e);
  }
  senHoa.renderOrder = 5;
  const vA = new T.Vector3();
  const vB = new T.Vector3();
  const vC = new T.Vector3();
  const vD = new T.Vector3();

  const veChieu = () => {
    let nv = 0, np = 0, nq = 0;
    const vg = (p, r, c, o) => {
      const e = vongFX[nv++];
      if (!e)
        return;
      e.visible = true;
      e.position.copy(p);
      e.position.y += .05;
      e.scale.setScalar(r);
      e.material.color.set(c);
      e.material.opacity = o;
    };
    luaD.visible = senHoa.visible = false;
    for (const e of[...vongFX, ...phiT, ...luaQ])
      e.visible = false;
    if (game.pha == 'menu')
      return;
    for (const r of RC) {
      if (Math.abs(r.m - me.m) > 70 || r.xong)
        continue;
      if (r.troi > game.tDua) {
        if (r.kc != 'lua0')
          continue;
        const e = luaQ[nq++], k = cl((1.5 - (r.troi - game.tDua)) / .2, 0, 1);
        if (e) {
          e.visible = true;
          e.position.copy(P(r.m, r.t, r.h));
          e.rotation.y = game.tDua * 1.5;
          e.scale.set(lp(1.9, 1, k), 1, lp(1.9, 1, k));
        }
      } else if (r.cham > game.tDua) {
        const u = (game.tDua * 1.6) % 1;
        vg(P(r.m, r.t), .4 + .35 * u, '#6fc0ff', .9 * (1 - u));
      }
    }
    for (const d of game.DC) {
      const x = game.tDua - d.t0, k = cl(x / d.du, 0, 1);
      if (d.i == 0) {
        for (let i = 0; i < 3; i++) {
          const u = cl((x - i * .03) / d.du, 0, 1);
          if (u <= 0 || u >= 1)
            continue;
          const e = phiT[np++];
          if (!e)
            break;
          P(d.q.m, d.q.t, .5 + .2 * i).sub(d.p0);
          vA.copy(P(d.q.m, d.q.t, d.q.h * 0 + .5 + .2 * i));
          vB.lerpVectors(d.p0, vA, u);
          vB.y += .12 * Math.sin(Math.PI * u);
          e.visible = true;
          e.position.copy(vB);
          e.lookAt(vA);
        }
      } else if (!d.hut || x < d.du + .2) {
        NM.tay('RightHand').getWorldPosition(vA);
        vC.copy(P(d.q.m, d.q.t, 1.15));
        vB.lerpVectors(vA, vC, k);
        const L = vA.distanceTo(vC), p = luaD.geometry.attributes.position;
        if (L < 24 && (x < d.du + 1.35)) {
          vD.subVectors(vB, vA).setY(0).normalize();
          const sx = -vD.z, sz = vD.x, am = .3 * (1 - k) + .07;
          for (let i = 0; i < NL; i++) {
            const s = i / (NL - 1),
              w = Math.sin(Math.PI * s) ** .7,
              yy = lp(vA.y, vB.y, s) + am * Math.sin(s * 9 - x * 16) * w - .18 * k * Math.sin(Math.PI * s),
              z = am * .8 * Math.cos(s * 7 - x * 13) * w,
              xx = lp(vA.x, vB.x, s) + sx * z,
              zz = lp(vA.z, vB.z, s) + sz * z,
              c = Math.cos(s * 4 + x * 6) * .5;
            for (let j = 0; j < 3; j++) {
              const h = (j - 1) * .075;
              p.setXYZ(i * 3 + j, xx + sx * h * c, yy + h, zz + sz * h * c);
            }
          }
          p.needsUpdate = true;
          luaD.geometry.computeVertexNormals();
          luaD.visible = true;
        }
      }
    }
    if (me.ra && me.ra.i == 2 && !me.ra.ban) {
      const k = (game.tDua - me.ra.t0) / RA;
      vg(P(me.m, me.t), .3 + .6 * k, '#ffd27a', k);
    }
    if (game.SEN) {
      const x = game.tDua - game.SEN.t0,
        p = P(game.SEN.r.m, game.SEN.r.t),
        k = cl(x / .5, 0, 1),
        e = 1 - (1 - k) ** 3,
        f = 1 - cl((x - 1.8) / .55, 0, 1);
      senHoa.visible = true;
      senHoa.position.copy(p);
      senHoa.rotation.y = x * .7;
      senHoa.scale.set(.5 + 1.35 * e, .5 + 1.1 * e, .5 + 1.35 * e);
      senHoa.material.opacity = f;
      for (const z of[0, .35, .7]) {
        const u = (x - z) / .9;
        if (u > 0 && u < 1)
          vg(p, 11 * u, '#ffb63a', .95 * (1 - u));
      }
      if (Math.random() < .7)
        hat(P(game.SEN.r.m + ra(-1.5, 1.5), game.SEN.r.t + ra(-1.5, 1.5), .2), new T.Vector3(0, ra(.8, 1.8), 0), .1, .03, .7, '#ffd890', true);
    }
  };

  Object.assign(game, {veChieu});
}
