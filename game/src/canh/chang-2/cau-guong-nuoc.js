// Cầu tre, guồng nước, máng nước
import * as T from 'three';


export function cauGuongNuoc(canh) {
  const {z0, LC, grp, W3, thanh, rr, mat, cyl, add, tre, Q, LG, ptS, zp, scene} = canh;

  // ---- cầu tre ở đúng điểm bạn chọn (bờ tây điểm, bắc sang bãi đất phía đông)
  const CA = [-1.6, .2];
  const CB = [9.6, -1.2];
  const zc = z0 + .55;
  const cau = (x, y) => {
    const X = x - LC[0],
      Y = y - LC[1],
      dx = CB[0] - CA[0],
      dy = CB[1] - CA[1],
      l = Math.hypot(dx, dy),
      s = ((X - CA[0]) * dx + (Y - CA[1]) * dy) / l,
      t = ((X - CA[0]) * dy - (Y - CA[1]) * dx) / l;
    return s > -.4 && s < l + .4 && Math.abs(t) < 1.25 ? zc + .16 : -1e9;
  };

  {
    const l = Math.hypot(CB[0] - CA[0], CB[1] - CA[1]),
      g = grp(W3(LC[0] + (CA[0] + CB[0]) / 2, LC[1] + (CA[1] + CB[1]) / 2, zc), Math.atan2(CB[1] - CA[1], CB[0] - CA[0]));
    for (let i = 0; i < 15; i++) {
      const z = -1.12 + i * .16;
      thanh(g, [-l / 2 - .3 + rr(-.2, .2), 0, z], [l / 2 + .3 + rr(-.2, .2), rr(-.02, .04), z], .075, mat(['#5a4130', '#6a4d38', '#4c382b', '#75573f'][i % 4]));
    }
    for (let k = 0; k < 5; k++)
      thanh(g, [-l / 2 + .8 + k * (l - 1.6) / 4, .1, -1.2], [-l / 2 + .8 + k * (l - 1.6) / 4, .1, 1.2], .035, '#8a6a48');
    for (const x of[-l / 2 + .5, 0, l / 2 - .5])
      for (const z of[-1.35, 1.35]) {
        cyl(g, .1, 3.2, '#5d5548', x, -2.1, z, {r1: .09});
        add(g, new T.TorusGeometry(.09, .02, 6, 12), '#3a342b', x, 1.1, z, {r: [Math.PI / 2, 0, 0]});
      }
    for (const z of[-1.35, 1.35]) {
      for (let i = 0; i < 14; i++)
        thanh(g, [-l / 2 + .3 + i * (l - .6) / 14, .95, z], [-l / 2 + .3 + (i + 1) * (l - .6) / 14, .95, z], .05, i % 2 ? '#d9c04a' : '#1f8577');
      thanh(g, [-l / 2 + .3, .4, z], [l / 2 - .3, .46, z], .05, tre);
    }
    for (let i = 0; i < 3; i++)
      thanh(g, [-l / 2 + 2 + i * 3, .9, -1.35], [-l / 2 + 2 + i * 3, .3, -1.35], .012, '#4a4a46');
  }

  const lancan = (q, h = .95) => {
    for (let i = 1; i < q.length; i++) {
      const a = Q(...q[i - 1]), b = Q(...q[i]);
      for (const y of[h, .45])
        thanh(LG, [a.x, a.y + y, a.z], [b.x, b.y + y, b.z], .05, y == h ? '#c08a4c' : '#a77a45');
    }
    q.forEach(p => {
      const v = Q(...p);
      cyl(LG, .09, 1.5, '#5d5548', v.x, v.y - .35, v.z);
    });
  };
  lancan([[-1.7, 1.7], [-2.4, 4.6], [-3, 8]]);
  lancan([[-1.8, -1.2], [-2.6, -4], [-2.8, -7.5]]);
  // ---- guồng nước
  const guong = new T.Group();

  {
    const v = ptS(13.5), x = 9.4, y = 10.6;
    guong.position.copy(W3(LC[0] + x, LC[1] + y, zp(12) + 1.75));
    guong.rotation.y = Math.PI / 2 + .28;
    const w = new T.Group();
    guong.add(w);
    guong.w = w;
    for (const z of[-.45, .45]) {
      for (const r of[2, 1.45])
        add(w, new T.TorusGeometry(r, .045, 6, 36), '#5b3b2a', 0, 0, z);
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * 6.283;
        thanh(w, [0, 0, z], [Math.cos(a) * 2.05, Math.sin(a) * 2.05, z], .03, '#6e4a34');
      }
    }
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * 6.283;
      add(w, new T.BoxGeometry(.42, .05, 1), '#4f3527', Math.cos(a) * 1.86, Math.sin(a) * 1.86, 0, {r: [0, 0, a]});
    }
    thanh(w, [0, 0, -1.1], [0, 0, 1.1], .09, '#4a3426');
    for (const z of[-1, 1])
      for (const s of[-1, 1])
        thanh(guong, [0, .1, z], [s * .9, -2.4, z * 1.15], .07, '#6b5a42');
    thanh(guong, [-.4, -2, 1.3], [-.4, 4, 1.3], .04, '#8a7752');
    thanh(guong, [.7, -2, -1.3], [.7, 3, -1.3], .04, '#8a7752');
    scene.add(guong);
  }

  // máng nước bằng thân cây và ghế gỗ
  {
    const a = Q(12.6, 5.2, 1.15), b = Q(9.9, 4.6, .85);
    thanh(LG, [a.x, a.y, a.z], [b.x, b.y, b.z], .12, '#6d4c36');
    const g = grp(Q(13.4, 3.2), .35);
    thanh(g, [-1.6, .62, 0], [1.6, .75, 0], .2, '#5b4333');
    cyl(g, .16, .7, '#5b4333', -1.1, -.1, 0);
    cyl(g, .16, .75, '#5b4333', 1.1, -.1, 0);
    const e = add(
      LG, new T.PlaneGeometry(.35, 1),
      new T.MeshStandardMaterial({color: '#f2f6f6', transparent: true, opacity: .75, side: T.DoubleSide}), b.x,
      b.y - .5, b.z
    );
  }

  Object.assign(canh, {cau, lancan, guong});
}
