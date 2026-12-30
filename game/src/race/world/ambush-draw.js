// Vẽ quân phục kích và đạn mỗi hình
import * as T from 'three';

export function veQuan(game, {CHO, NB, TD, datY, viD}) {
  const {cl, P, lp, gy, MB} = game;
  const vO = new T.Vector3();

  const vePhuc = (c0) => {
    for (const x of CHO) {
      if (x.k == 'tuong' || x.m < c0 - 14 || x.m > c0 + 95 || NB.khungC.count >= 68)
        continue;
      const l = game.LINH.find(l => l.x == x),
        e = l ? game.tDua - l.t0 : 0,
        h = l ? TD() + l.n * l.gian + .7 - e : 0,
        mo = l ? Math.min(cl(e / .13, 0, 1), cl(h / .2, 0, 1)) : 0,
        y = Math.atan2(x.n.x, x.n.z);
      vO.copy(x.p).addScaledVector(x.n, .03);
      game.dm(NB.khungC, vO, y);
      const px = Math.cos(y), pz = -Math.sin(y);
      for (const s of[-1, 1]) {
        vO.copy(x.p).addScaledVector(x.n, .09);
        vO.x -= s * px * .58;
        vO.z -= s * pz * .58;
        game.dm(NB.canhC, vO, y + (s < 0 ? Math.PI : 0) + (s > 0 ? -1 : 1) * mo * 2.3);
      }
    }
    for (const l of game.LINH) {
      const x = l.x,
        e = game.tDua - l.t0,
        h = TD() + l.n * l.gian + .7 - e,
        k = Math.min(cl((e - .05) / .16, 0, 1), cl(h / .22, 0, 1)),
        cua = x.k == 'cua' || x.k == 'lau',
        tq = l.r.o.g.position,
        B = l.kieu == 'cung' ? NB.cungB : l.ban >= l.n ? NB.tayB : NB.nemB;
      if (cua)
        vO.copy(x.p).addScaledVector(x.n, -.55 + .72 * k).setY(x.p.y - .6);
      else {
        vO.copy(x.p);
        vO.y += .9 - 1.75 * (1 - k);
      }
      const y = Math.atan2(tq.x - vO.x, tq.z - vO.z),
        yn = Math.atan2(x.n.x, x.n.z),
        dy = cua ? cl(Math.atan2(Math.sin(y - yn), Math.cos(y - yn)), -1.05, 1.05) : 0,
        yy = cua ? yn + dy : y;
      game.dm(B, vO, yy, 1.06, 0, l.ban && e < TD() + .4 ? .12 : 0);
      if (!cua)
        game.dm(NB.chanB, vO, yy, 1.06);
    }
    for (const c of game.CB) {
      const e = game.tDua - c.t0, p = datY(c.m, c.s * c.d), q = P(c.m, 0), y = Math.atan2(q.x - p.x, q.z - p.z);
      game.dm(NB.mayDa, p, y);
      const u = ((e - .75) % .8 + .8) % .8,
        g = e < .75 ? -1.15 : c.ban >= c.n && e > .75 + (c.n - 1) * .8 + .15 ? .7 : lp(.7, -1.15, cl((u - .15) / .6, 0, 1));
      vO.copy(p);
      vO.y += 2.2;
      vO.x += Math.sin(y) * .1;
      vO.z += Math.cos(y) * .1;
      game.dm(NB.canDa, vO, y, 1, 0, g);
      for (const s of[-1, 1]) {
        vO.copy(p);
        vO.x += Math.cos(y) * s * 1.5;
        vO.z -= Math.sin(y) * s * 1.5;
        vO.y = gy(vO.x, -vO.z) + .9;
        game.dm(NB.tayB, vO, y, 1.06);
        game.dm(NB.chanB, vO, y, 1.06);
      }
    }
    for (const q of game.DAN) {
      const t = q.dinh || game.tDua, [m, l, h] = viD(q, t);
      if (Math.abs(m - c0) > 110)
        continue;
      if (q.k == 'cung') {
        const A = P(m, l, h), [m2, l2, h2] = viD(q, t + .02), B = P(m2, l2, h2).sub(A);
        if (MB.ten.count < 138)
          game.dm(MB.ten, A, Math.atan2(B.x, B.z), 1.25, 0, -Math.atan2(B.y, Math.hypot(B.x, B.z)));
      } else { game.dm(NB[q.k], P(m, l, h), t * 5, 1, t * 4, t * 7); }
    }
  };
  return {vO, vePhuc};
}
