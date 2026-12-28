// Vẽ một khung hình: máy quay, nhân vật, bẫy, hiệu ứng
import * as T from 'three';


export function khungHinh(game) {
  const {P, nuoc, RC, me, huong, dang, tayChieu, cam, lp, sky, sun, DP, R, INS, MB, goiM, vong, goiV, NB, mTrong, E, cl, gChuy, xXoay, xTrau, W, gy, vO, tTrong, HD, vePhuc, luaI, buiI, HAT, fg, FG, FC, veChieu, HET, nhan, cuaPhe} = game;

  const vt = new T.Vector3();
  const mt = new T.Matrix4();
  const qt = new T.Quaternion();
  const e3 = new T.Euler();
  const sc3 = new T.Vector3();
  const cc = new T.Color();
  const dm = (e, p, ry, s = 1, rz = 0, rx = 0) => {
    e3.set(rx, ry, rz, 'YXZ');
    qt.setFromEuler(e3);
    if (e.count >= e.instanceMatrix.count)
      return;
    sc3.setScalar(s);
    mt.compose(p, qt, sc3);
    e.setMatrixAt(e.count++, mt);
  };
  game.dm = dm;
  game.cy0 = null;
  game.shk = '';
  const TB = (m, t, h, n) => {
    const v = new T.Vector3();
    for (let i = -n; i <= n; i++)
      v.add(P(m + i * 2.4, t, h));
    return v.multiplyScalar(1 / (2 * n + 1));
  };

  const ve = dt => {
    nuoc?.(game.tg);
    for (const r of RC) {
      const o = r.o, q = o.g;
      q.visible = game.pha != 'menu' && !(r.inv > 0 && r.st <= 0 && !r.xong && (game.tg * 11 | 0) % 3 == 0);
      o.bong.visible = game.pha != 'menu';
      if (game.pha == 'menu')
        continue;
      if (r.i && r.m < me.m - 1.7 && !me.xong) {
        q.visible = o.bong.visible = o.cot.visible = false;
        continue;
      }
      const p = P(r.m, r.t, r.h),
        h = huong(r.m) - Math.atan2(r.vt, Math.max(3, r.v)) * .8,
        d = Math.atan2(Math.sin(h - r.gH), Math.cos(h - r.gH));
      r.gH += d * Math.min(1, dt * 12);
      p.y += r.nangY || 0;
      q.position.copy(p);
      q.rotation.y = r.gH;
      dang(o, r);
      if (r.ra)
        tayChieu(o, r);
      o.bong.position.copy(P(r.m, r.t, .02));
      o.bong.scale.setScalar(1 / (1 + r.h * .8) * (r.st > 0 ? 1.25 : 1));
      o.kh.visible = !!r.kh;
      o.kh.material.opacity = .17 + .06 * Math.sin(game.tg * 5);
      r.cotT = Math.max(0, (r.cotT || 0) - dt * 1.3);
      o.cot.visible = r.cotT > 0 || r.st > 0;
      if (o.cot.visible) {
        o.cot.position.copy(o.bong.position);
        const k = r.st > 0 ? .18 + .16 * Math.sin(game.tg * 7) : r.cotT * .75;
        o.cot.material.opacity = Math.max(0, k);
      }
    }
    let e, l, f = 60;
    const hep = cam.aspect < .8;
    if (game.pha == 'menu') {
      const m = lp(game.M.a, game.M.b, .5 + .42 * Math.sin(game.tg * .035));
      e = TB(m - 6, 0, 3.1, 2);
      l = TB(m + 9, 0, 1.6, 2);
      f = 58;
    } else {
      const k = game.pha == 'xong' || me.xong ? 1 : 0, m = me.m, t = me.t;
      e = TB(m - (hep ? 6.2 : 5.4), t * .72, hep ? 3.3 : 2.75, 1);
      l = TB(m + 7, t * .55, .95, 2);
      f = 60 + (me.toc > 0 ? 9 : me.nhanh > game.tDua ? 6 : 0);
    }
    if (!game.cy0)
      game.cy0 = {e: e.clone(), l: l.clone(), f};
    const kk = game.pha == 'menu' ? 1 : 1 - Math.exp(-dt * 11);
    game.cy0.e.lerp(e, kk);
    game.cy0.l.lerp(l, kk);
    game.cy0.f = lp(game.cy0.f, f, 1 - Math.exp(-dt * 5));
    game.rung = Math.max(0, game.rung - dt);
    cam.position.copy(game.cy0.e);
    if (game.rung)
      cam.position.y += Math.sin(game.tg * 70) * game.rung * .12;
    cam.up.set(0, 1, 0);
    cam.lookAt(game.cy0.l);
    cam.fov = game.cy0.f * (hep ? 1.16 : 1);
    cam.updateProjectionMatrix();
    sky.position.copy(cam.position);
    sky.rotation.y = 1.1;
    const c0 = game.pha == 'menu' ? lp(game.M.a, game.M.b, .5 + .42 * Math.sin(game.tg * .035)) : me.m,
      tq = P(c0 + 32, 0),
      z = 24;
    sun.target.position.set(Math.round(tq.x / z) * z, tq.y, Math.round(tq.z / z) * z);
    sun.position.copy(sun.target.position).addScaledVector(DP.SUN, 150);
    sun.target.updateMatrixWorld();
    {
      const k = sun.target.position.x + ',' + sun.target.position.z;
      if (k != game.shk) {
        game.shk = k;
        R.shadowMap.needsUpdate = true;
      }
    }
    for (const i of INS)
      if (i.userData.far)
        i.visible = i.boundingSphere.center.distanceTo(cam.position) - i.boundingSphere.radius < i.userData.far;
    for (const k in MB)
      MB[k].count = 0;
    for (const k in goiM)
      goiM[k].count = 0;
    vong.count = 0;
    goiV.count = 0;
    for (const k in NB)
      NB[k].count = 0;
    const vg = (m, t, c, s) => {
      if (vong.count >= 158)
        return;
      cc.set(c);
      vong.setColorAt(vong.count, cc);
      dm(vong, P(m, t), 0, s);
    };
    for (const b of game.BAY) {
      const bm = b.k == 'trong' ? mTrong(b, game.tDua) : b.m, d = bm - c0;
      if (d < -14 || d > 150)
        continue;
      const h = huong(bm);
      switch (b.k) {
        case 'ho':
          if (b.mo) {
            const e = E(b), k = Math.min(cl(e / .18, 0, 1), cl((2.6 - e) / .25, 0, 1));
            dm(MB.ho, P(b.m, b.t), h, .2 + .8 * k);
          }
          break;
        case 'coc':
          if (b.mo) {
            const e = E(b), y = e < .1 ? lp(-.95, .08, e / .1) : e < 2.4 ? 0 : -1.05 * cl((e - 2.4) / .45, 0, 1);
            dm(MB.coc, P(b.m, 0, y), h);
          }
          break;
        case 'chuy':
          if (b.mo) {
            const e = E(b), u = (e < .12 ? (1 - e / .12) * 2 : 0) + (e > 3.4 ? (e - 3.4) * 14 : 0);
            dm(MB.chuy, P(b.m, 0, 4.75 + u), h, 1, -gChuy(b));
            dm(NB.dayD, P(b.m, 0, 4.75 + u), h);
          }
          break;
        case 'xoay':
          if (b.mo) {
            const e = E(b), y = .1 - 1 * (1 - cl(e / .12, 0, 1)) - 1 * cl((e - 3) / .3, 0, 1);
            dm(NB.xoay, P(b.m, xXoay(b), y), h, .72, -b.s * e * 22);
          }
          break;
        case 'da':
          dm(NB.da, P(b.m, b.t, .42), b.x, 1, b.x, b.x * 2);
          break;
        case 'trau':
          {
            const x = xTrau(b), p = P(b.m, x);
            if (Math.abs(x) > W)
              p.y = Math.max(p.y - .6, Math.min(p.y + 2, gy(p.x, -p.z)));
            const y = h + b.s * Math.PI / 2, q = game.tDua * 15;
            p.y += .07 * Math.abs(Math.sin(q));
            dm(NB.trau, p, y, 1, 0, .06 * Math.sin(q));
            const c = Math.cos(y), n = Math.sin(y);
            for (const [a, z, f] of[[.27, .7, 0], [-.27, .7, .6], [.27, -.65, 3.2], [-.27, -.65, 3.8]]) {
              vO.set(p.x + c * a + n * z, p.y + .82, p.z - n * a + c * z);
              dm(NB.chanTr, vO, y, 1, 0, .75 * Math.sin(q + f));
            }
            break;
          }
        case 'trong':
          if (b.di) {
            const p = P(bm, tTrong(b, game.tDua), .84), q = b.di ? (game.tDua - b.di) * b.v / .82 : 0;
            dm(MB.trong, p, h, 1, 0, -q);
            dm(MB.trongM, p, h, 1, 0, -q);
            break;
          }
        case 'rong':
          if (b.mo) {
            const e = E(b);
            dm(MB.rong, P(b.m, b.s * (W + 1.1), -2.3 * (1 - cl(e / .2, 0, 1)) - 2.3 * cl((e - 1.95) / .3, 0, 1)), h + b.s * Math.PI / 2);
          }
          break;
        case 'nom':
          if (b.mo) {
            const e = game.tDua - b.mo, y = e < .7 ? 6.6 * (1 - (e / .7) ** 2) : 0;
            dm(MB.nom, P(b.m, b.t, y), h, 1);
          }
          break;
        case 'ten':
          {
            const e = b.no - game.tDua;
            if (e < .75 && MB.ten.count < 138) {
              const y = Math.max(.42, e * 17);
              dm(MB.ten, P(b.m - Math.max(0, e) * 5, b.t, y), h + b.x, 1.15, 0, 1.32);
            }
            break;
          }
        case 'dat':
          {
            let m = b.m, y = 0;
            if (b.bay0) {
              const k = (game.tDua - b.bay0.t0) / .75;
              if (k < 1) {
                m = lp(b.bay0.m, b.m, k);
                y = 1.1 + (4 * k * (1 - k)) * 1.6 - 1.1 * k;
              } else
                b.bay0 = null;
            }
            const cua = cuaPhe(b, me), no = b.mo ? cl(E(b) / .12, 0, 1) * cl((HD - E(b)) / .2, 0, 1) : 0;
            if (y || cua || no > 0)
              dm(MB.sen, P(m, b.t, y - (y || cua ? 0 : .3 * (1 - no))), h + (y ? game.tg * 9 : 0), y || cua ? 1.12 : 1.12 * no);
            if (cua && vong.count < 158) {
              cc.set(b.ch.mau);
              vong.setColorAt(vong.count, cc);
              dm(vong, P(m, b.t, y), h, 1.02 + .06 * Math.sin(game.tg * 6));
            }
          }
      }
    }
    // chơi chung: vòng màu đội dưới chân
    if (game.pha != 'menu')
      for (const r of RC)
        if (r.doi && r.o.g.visible)
          vg(r.m, r.t, r.mau, r == me ? 1 : .8);
    for (const r of RC)
      if (r.st > 0 && game.pha != 'menu') {
        if (r.kieu == 'nom')
          dm(MB.nom, P(r.m, r.t), 0, 1);
        if (r.kieu == 'dat')
          dm(MB.senD, P(r.m, r.t), 0, 1);
      }
    vePhuc(c0);
    luaI.count = buiI.count = 0;
    for (let i = HAT.length; i--; ) {
      const q = HAT[i];
      q.t += dt;
      const k = q.t / q.tl;
      if (k >= 1) {
        HAT.splice(i, 1);
        continue;
      }
      q.p.addScaledVector(q.v, dt);
      if (!q.lua)
        q.v.multiplyScalar(1 - dt * 1.5);
      const E = q.lua ? luaI : buiI;
      if (E.count >= E.instanceMatrix.count)
        continue;
      sc3.setScalar(lp(q.s, q.s2, k) * (q.lua ? 1 : 1));
      mt.compose(q.p, cam.quaternion, sc3);
      cc.copy(q.c).multiplyScalar(q.lua ? 2.6 * (1 - k) : 1);
      E.setColorAt(E.count, cc);
      if (!q.lua)
        sc3.multiplyScalar(1 - k * k);
      mt.compose(q.p, cam.quaternion, sc3);
      E.setMatrixAt(E.count++, mt);
    }
    game.suong = Math.max(0, game.suong - dt);
    if (game.pha != 'chay')
      game.suong = 0;
    game.sg += ((game.suong > 1.5 ? 1 : 0) - game.sg) * Math.min(1, dt * 1.1);
    if (game.sg < .003)
      game.sg = 0;
    fg.near = lp(FG[0], 3, game.sg);
    fg.far = game.sg ? lp(Math.min(FG[1], 900), 46, Math.pow(game.sg, .35)) : FG[1];
    fg.color.copy(FG[2]).lerp(FC, game.sg);
    for (const g of game.GOI) {
      if (g.an > 0) {
        g.an -= dt;
        continue;
      }
      const d = g.m - c0;
      if (d < -8 || d > 130)
        continue;
      const E = goiM[g.k];
      if (E.count >= 24)
        continue;
      dm(E, P(g.m, g.t, .95 + .1 * Math.sin(game.tg * 2.6 + g.m)), game.tg * 1.5 + g.m, 1, 0, .0);
      dm(goiV, P(g.m, g.t, .02), 0, 1);
    }
    for (const E of[...Object.values(MB), ...Object.values(goiM), vong, goiV, luaI, buiI, ...Object.values(NB)]) {
      E.instanceMatrix.needsUpdate = true;
      if (E.instanceColor)
        E.instanceColor.needsUpdate = true;
    }
    veChieu();
    game.DGC?.cap(cam.position);
    HET();
    nhan.forEach((e, i) => {
      const r = RC[i + 1], d = r.m - me.m;
      let k = game.pha != 'menu' && d > -3 && d < (r.doi ? 35 : 60);
      if (k) {
        vt.copy(r.o.g.position);
        vt.y += 2.05;
        vt.project(cam);
        k = vt.z < 1 && Math.abs(vt.x) < 1.05;
      }
      e.hidden = !k;
      if (k) {
        e.textContent = r.st > 0 ? r.ten + ' ' + Math.ceil(r.st) : r.ra ? r.ra.c.ten : r.doi ? r.ten : r.ten + ' · ' + r.anh.ten;
        e.classList.toggle('ra', !!r.ra && r.st <= 0);
        e.classList.toggle('bi', r.st > 0);
        e.style.transform = `translate(-50%,-100%) translate(${(vt.x * .5 + .5) * innerWidth}px,${(-vt.y * .5 + .5) * innerHeight}px)`;
      }
    });
  };

  Object.assign(game, {ve});
}
