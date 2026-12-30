// Hình quân phục kích: lính, cửa sổ, máy bắn đá, trâu, đao xoay
import * as T from 'three';

export function hinhPhucKich(game) {
  const {pc, cy, sp, box3, cap, TRE, non, SAT, gop, GO, GO2, DONG, day, TAU, IMG, vm} = game;
  // ---- hình: lính, cửa sổ, máy bắn đá, trâu, đao xoay
  const linh = (kieu) => {
    const S = '#c08a62',
      A = kieu == 'nem' ? '#5d3b22' : '#3f4a3a',
      L = [
        pc(
          new T.LatheGeometry([[.001, -.04], [.17, -.04], [.165, .1], [.185, .3], [.2, .4], [.17, .5], [.06, .55], [.001, .55]].map(p => new T.Vector2(...p)), 16),
          A, 0, 0, 0, 0, 0, 0, 1.05, 1, .7
        ),
        pc(new T.LatheGeometry([[.195, .08], [.2, .3], [.205, .42]].map(p => new T.Vector2(...p)), 16), '#7a4a24', 0, 0, 0, 0, 0, 0, 1.06, 1, .74),
        pc(cy(.2, .2, .07, 16), '#a02a20', 0, .02, 0, 0, 0, 0, 1.04, 1, .76), pc(cy(.055, .06, .1), S, 0, .58, 0),
        pc(sp(.11, 16, 12), S, 0, .71, .01, 0, 0, 0, .92, 1.12, 1), pc(sp(.014, 6, 5), '#120e0b', -.04, .72, .11),
        pc(sp(.014, 6, 5), '#120e0b', .04, .72, .11), box3(.07, .012, .012, '#1a1411', 0, .665, .112),
        pc(new T.ConeGeometry(.21, .17, 18), '#8a6a36', 0, .86, 0),
        pc(new T.TorusGeometry(.2, .014, 5, 20), '#a02a20', 0, .785, 0, Math.PI / 2),
        pc(sp(.035, 8, 6), '#c8372c', 0, .96, 0)
      ];
    for (let i = 0; i < 8; i++)
      L.push(box3(.09, .09, .02, i % 2 ? '#8d5a2c' : '#6e4320', -.12 + .08 * (i % 4), .18 + .13 * (i >> 2), .155, .05));
    const ong = (x0, y0, z0, x1, y1, z1, r, c) => {
      const a = new T.Vector3(x0, y0, z0),
        b = new T.Vector3(x1, y1, z1),
        d = b.clone().sub(a),
        e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
      return pc(cap(r, d.length()), c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, e.x, e.y, e.z);
    };
    if (kieu == 'cung') {
      L.push(ong(.2, .43, 0, .16, .42, .3, .052, A), ong(.16, .42, .3, .05, .44, .62, .04, S), ong(-.2, .43, 0, -.3, .4, .2, .052, A), ong(-.3, .4, .2, -.07, .47, .2, .04, S));
      L.push(pc(new T.TorusGeometry(.5, .022, 6, 20, 2.3), '#7a4a24', .05, .45, .2, 0, -Math.PI / 2, -1.15));
      for (const s of[-1, 1])
        L.push(ong(.05, .45 + s * .455, .405, -.04, .46, .16, .005, '#efe6cf'));
      L.push(ong(0, .46, .12, .03, .455, .86, .011, TRE));
      L.push(non(.03, .1, 5, SAT, .032, .455, .92, Math.PI / 2));
    } else {
      for (const s of[-1, 1])
        L.push(ong(s * .2, .45, 0, s * .25, .72, .06, .052, A), ong(s * .25, .72, .06, s * .12, .98, .1, .04, S));
      if (kieu == 'nem') {
        L.push(pc(sp(.17, 14, 12), '#7d4a2e', 0, 1.12, .1, 0, 0, 0, 1, .95, 1), pc(cy(.09, .11, .08, 12), '#5c3420', 0, 1.29, .1), pc(sp(.06, 8, 6), '#ff9a2a', 0, 1.36, .1));
      }
    }
    return L;
  };

  const chanL = () => {
    const L = [];
    for (const s of[-1, 1])
      L.push(pc(cy(.085, .065, .8, 10), '#2e2a24', s * .1, -.42, 0), box3(.1, .08, .24, '#1c1814', s * .1, -.85, .04));
    L.push(pc(cy(.17, .23, .26, 14), '#5a3c22', 0, -.12, 0, 0, 0, 0, 1, 1, .75));
    return L;
  };
  const laDeo = () => Array.from({length: 26}, (_, i) => {
    const a = i * 2.4, y = -.3 + i * .05;
    return pc(new T.CircleGeometry(.13, 5), ['#4f6b2a', '#5f7f35', '#3f5a24'][i % 3], Math.cos(a) * (.26 - y * .05), y, -.05 + Math.sin(a) * (.22 - y * .05), .4 * Math.sin(i), a, i, 1.3, .7, 1);
  });
  const khungC = gop([
    box3(1.3, .09, .12, GO, 0, .6, .03), box3(1.4, .1, .2, GO, 0, -.6, .06), box3(.09, 1.25, .12, GO, -.61, 0, .03),
    box3(.09, 1.25, .12, GO, .61, 0, .03), box3(1.18, 1.15, .03, '#0b0908', 0, 0, .015)
  ]);
  const canhC = (() => {
    const L = [box3(.58, 1.13, .035, '#5b3f28', .29, 0, 0)];
    for (let i = 0; i < 7; i++)
      L.push(box3(.44, .09, .03, '#6e4e33', .29, -.45 + i * .15, .022, .5));
    L.push(box3(.05, 1.13, .05, '#4a3220', .03, 0, .01), box3(.05, 1.13, .05, '#4a3220', .55, 0, .01));
    return gop(L);
  })();

  const mayDaG = (() => {
    const L = [];
    for (const s of[-1, 1]) {
      L.push(box3(.16, .16, 2.8, GO, s * .7, .35, 0), box3(.14, 2.1, .14, GO2, s * .7, 1.2, .1), box3(.12, 1.7, .12, GO2, s * .7, 1, .75, -.6), box3(.12, 1.7, .12, GO2, s * .7, 1, -.55, .6));
      for (const z of[-1.1, 1.1])
        L.push(pc(cy(.36, .36, .13, 16), '#5a3a20', s * .88, .36, z, 0, 0, Math.PI / 2), pc(cy(.09, .09, .17, 8), SAT, s * .88, .36, z, 0, 0, Math.PI / 2));
    }
    L.push(pc(cy(.09, .09, 1.6, 10), '#3f4346', 0, 2.2, .1, 0, 0, Math.PI / 2));
    return gop(L);
  })();

  const canDa = gop([
    box3(.16, 3.6, .16, GO, 0, .75, 0), pc(sp(.4, 12, 8), '#4d3826', 0, 2.55, 0, 0, 0, 0, 1, .5, 1),
    box3(.7, .75, .6, '#6b6d66', 0, -1.05, 0)
  ]);

  const daG = (() => {
    const g = new T.IcosahedronGeometry(.6, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        k = 1 + .13 * Math.sin(x * 7 + 1) * Math.cos(y * 6) + .08 * Math.sin(z * 11);
      p.setXYZ(i, x * k, y * k, z * k);
    }
    g.computeVertexNormals();
    return pc(g, '#8a877b');
  })();

  const trauG = (() => {
    const c = '#3d3a3c',
      L = [
        pc(sp(.62, 20, 16), c, 0, 1.12, 0, 0, 0, 0, .8, .88, 1.65), pc(sp(.5, 16, 12), c, 0, 1.3, .65, 0, 0, 0, .85, .95, 1),
        pc(sp(.3, 16, 12), c, 0, 1.2, 1.35, .5, 0, 0, .85, .95, 1.35),
        pc(sp(.17, 12, 10), '#5a5456', 0, 1.02, 1.7, 0, 0, 0, 1.1, .8, .8), pc(cy(.02, .03, .8, 5), c, 0, .95, -1.1, -.25)
      ];
    for (const s of[-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const a = i / 6;
        L.push(pc(cy(.075 - .009 * i, .085 - .009 * i, .21, 8), '#7b756a', s * (.2 + .62 * Math.sin(a * 1.5)), 1.42 + .12 * a - .05 * Math.cos(a * 3), 1.22 - .75 * a * a, 0, s * .9 * a, s * (-1.45 + a * .75)));
      }
      L.push(pc(sp(.03, 6, 5), '#d5331f', s * .21, 1.3, 1.5), pc(sp(.12, 8, 6), c, s * .34, 1.28, 1.12, 0, 0, s * -.5, 1.4, .45, .8));
    }
    return gop(L);
  })();

  const chanTr = gop([pc(cy(.13, .09, .75, 8), '#353234', 0, -.36, 0), pc(cy(.1, .11, .12, 8), '#1d1a1a', 0, -.76, 0)]);

  const xoayG = (() => {
    const L = [
      pc(cy(.78, .78, .03, 36), '#c9d1d4', 0, 0, 0, Math.PI / 2), pc(cy(.3, .3, .09, 20), DONG, 0, 0, 0, Math.PI / 2),
      pc(cy(.1, .1, .16, 12), '#8f2a20', 0, 0, 0, Math.PI / 2)
    ];
    day(L, 14, i => {
      const a = i / 14 * TAU;
      return pc(new T.ConeGeometry(.13, .34, 4), '#f2f6f7', Math.cos(a) * .88, Math.sin(a) * .88, 0, 0, 0, a - Math.PI / 2 - .55, 1, 1, .18);
    });
    return gop(L);
  })();

  const NB = {
    cungB: IMG(gop(linh('cung')), vm, 24),
    nemB: IMG(gop(linh('nem')), vm, 24),
    tayB: IMG(gop(linh('tay')), vm, 24),
    chanB: IMG(gop([...chanL(), ...laDeo()]), vm, 40),
    khungC: IMG(khungC, vm, 70),
    canhC: IMG(canhC, vm, 140),
    mayDa: IMG(mayDaG, vm, 8),
    canDa: IMG(canDa, vm, 8),
    da: IMG(daG, vm, 24),
    trau: IMG(trauG, vm, 10),
    chanTr: IMG(chanTr, vm, 40),
    xoay: IMG(xoayG, vm, 20),
    noi: IMG(gop([
      pc(sp(.17, 14, 12), '#7d4a2e'), pc(cy(.09, .11, .08, 12), '#5c3420', 0, .17, 0),
      pc(sp(.07, 8, 6), '#ffb03a', 0, .24, 0)
    ]), vm, 24),
    dayD: IMG(pc(cy(.03, .03, 14, 6), '#8d7a4c', 0, 7, 0), vm, 12)
  };
  return {NB};
}
