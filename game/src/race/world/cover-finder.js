// Tìm chỗ nấp cho quân phục kích: dò các mặt tường nhà thật đứng gần đường
import * as T from 'three';

export function timChoNap(game, {choNap, duong}) {
  const {scene, rN, D, P, W} = game;
  // gom các mặt tường đứng gần đường rồi dò tia ngang từ mép đường ra
  const TUONG = choNap ? null : (() => {
    const B = new Map(),
      a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3(),
      n = new T.Vector3(),
      u = new T.Vector3();
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.geometry.index && !o.geometry.attributes.position)
        return;
      const g = o.geometry, p = g.attributes.position, ix = g.index, N = ix ? ix.count : p.count;
      for (let i = 0; i < N; i += 3) {
        const k = j => ix ? ix.getX(i + j) : i + j;
        a.fromBufferAttribute(p, k(0));
        b.fromBufferAttribute(p, k(1));
        c.fromBufferAttribute(p, k(2));
        n.subVectors(b, a).cross(u.subVectors(c, a));
        const L = n.length();
        if (L < .9 || Math.abs(n.y) > L * .25)
          continue;
        a.applyMatrix4(o.matrixWorld);
        b.applyMatrix4(o.matrixWorld);
        c.applyMatrix4(o.matrixWorld);
        const x = (a.x + b.x + c.x) / 3, z = (a.z + b.z + c.z) / 3, q = rN(x, -z, 24);
        if (!q)
          continue;
        const ms = [a, b, c].map(v => {
          const r = rN(v.x, -v.z, 40);
          return r ? (r.f - D.S) * 4 : null;
        }).filter(v => v != null);
        if (!ms.length)
          continue;
        const m0 = Math.min(...ms), m1 = Math.max(...ms);
        if (m1 - m0 > 90)
          continue;
        const t = {a: a.clone(), b: b.clone(), c: c.clone()};
        for (let k = Math.floor(m0 / 6); k <= Math.floor(m1 / 6); k++) {
          B.has(k) || B.set(k, []);
          B.get(k).push(t);
        }
      }
    });
    return B;
  })();

  const ray = new T.Ray();
  const hp = new T.Vector3();

  const doT = choNap?.doT ?? ((m, s, h, xa = 17) => {
    const L = TUONG.get(Math.floor(m / 6));
    if (!L)
      return null;
    const o = P(m, s * (W + .35), h), e = P(m, s * (W + 1.35), h);
    ray.set(o, e.sub(o).normalize());
    let d = xa, t = null;
    for (const q of L) {
      const r = ray.intersectTriangle(q.a, q.b, q.c, false, hp);
      if (r) {
        const k = r.distanceTo(ray.origin);
        if (k < d) {
          d = k;
          t = q;
        }
      }
    }
    if (!t)
      return null;
    const n = new T.Vector3().subVectors(t.b, t.a).cross(new T.Vector3().subVectors(t.c, t.a)).normalize();
    if (n.dot(ray.direction) > 0)
      n.negate();
    return {d, p: ray.origin.clone().addScaledVector(ray.direction, d), n, vg: -n.dot(ray.direction)};
  });

  const CHO = choNap?.CHO ?? (() => {
    const L = [],
      M2 = duong,
      a = Math.min(...M2.map(q => q.a)),
      b = Math.max(...M2.map(q => q.b));
    for (const s of[-1, 1]) {
      let cu = -99, cl2 = -99, ct = -99;
      for (let m = a + 18; m < b + 6; m += 1.5) {
        const g = doT(m, s, 1.55, 14);
        if (g && g.vg > .82 && g.d > .8 && m - cu > 7) {
          const k = [doT(m - .75, s, 1, 14), doT(m + .75, s, 1, 14), doT(m - .75, s, 2.15, 14), doT(m + .75, s, 2.15, 14)];
          if (k.every(q => q && Math.abs(q.d - g.d) < .22)) {
            L.push({k: 'cua', m, s, d: g.d + W + .35, p: g.p, n: g.n});
            cu = m;
          }
        }
        const l = doT(m, s, 4.5, 15);
        if (l && l.vg > .82 && m - cl2 > 8) {
          const k = [doT(m - .75, s, 3.95, 15), doT(m + .75, s, 3.95, 15), doT(m - .75, s, 5.05, 15), doT(m + .75, s, 5.05, 15)];
          if (k.every(q => q && Math.abs(q.d - l.d) < .22)) {
            L.push({k: 'lau', m, s, d: l.d + W + .35, p: l.p, n: l.n});
            cl2 = m;
          }
        }
        if (m - ct > 9) {
          const w = doT(m, s, .6, 7);
          if (w && !doT(m, s, 1.75, w.d + 2.4)) {
            const q = P(m, s * (W + .35 + w.d + .55), 0);
            L.push({k: 'tuong', m, s, d: W + .9 + w.d, p: q, n: new T.Vector3().subVectors(P(m, 0), q).setY(0).normalize()});
            ct = m;
          }
        }
      }
    }
    return L.sort((a, b) => a.m - b.m);
  })();
  return {CHO, doT};
}
