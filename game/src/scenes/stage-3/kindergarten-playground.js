// Trường mầm non: sân, bồn cây, khu vui chơi
import * as T from 'three';

export function sanChoi(canh, {gs, mang, MC}) {
  const {box, cyl, add, M, flagT} = canh;
  // sân: cột cờ, bồn cây, chậu, thùng rác xanh
  {
    const g = gs(13, 33);
    box(g, 2.6, .35, 2.6, '#c9beaa', 0, 0, 0);
    box(g, 1.8, .3, 1.8, '#d8cfbd', 0, .35, 0);
    cyl(g, .07, 9.5, '#d9dcde', 0, .6, 0, {r1: .045});
    const f = new T.PlaneGeometry(2.1, 1.4, 10, 2), p = f.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, Math.sin(p.getX(i) * 4) * .12);
    add(g, f, M('#fff', {side: T.DoubleSide, map: flagT}), 1.12, 9.1, 0);
  }

  const bon = (u, v, w, d) => {
    const g = gs(u, v);
    for (const z of[-d / 2, d / 2])
      box(g, w, .35, .18, '#e08a5a', 0, 0, z);
    for (const x of[-w / 2, w / 2])
      box(g, .18, .35, d, '#e08a5a', x, 0, 0);
    box(g, w - .2, .22, d - .2, '#6a5238', 0, 0, 0);
  };
  bon(-16, 33, 9, 6);
  bon(-16, 24.5, 9, 6);
  bon(14, 41.5, 12, 4);
  bon(20, 14.5, 6, 1.6);
  bon(28, 14.5, 5, 1.6);
  for (let i = 0; i < 12; i++) {
    const g = gs(-20.5 + (i < 6 ? i * 2.4 : 0) + (i >= 6 ? 24.4 + (i - 6) * 2.6 : 0), i < 6 ? 18.6 : 12.9);
    cyl(g, .26, .5, ['#c26a3a', '#8a8d8f'][i % 2], 0, 0, 0, {r1: .36});
  }
  for (const [u, v] of[[5.4, 13], [-7, 14], [24, 20]])
    cyl(gs(u, v), .32, 1, '#2f7fc4', 0, 0, 0, {r1: .36});
  // khu vui chơi
  const VC2 = gs(-38, 24, .25);

  {
    const g = VC2;
    mang([[-45, 18], [-31, 16], [-29, 30], [-44, 32]], M('#3f7fc4', {roughness: .7}), .05);
    const b = (w, h, d, c, x, y, z, o) => box(g, w, h, d, c, x, y, z, o);
    // cầu trượt liên hoàn
    for (const x of[-1, 1])
      for (const z of[-1, 1])
        cyl(g, .07, 3, '#f0c230', x, 0, z);
    b(2.2, .12, 2.2, '#d8432f', 0, 1.5, 0);
    for (const s of[-1, 1])
      b(.06, .75, 2.1, s > 0 ? '#3f8fd0' : '#7ac943', s * 1.05, 1.62, 0);
    add(g, new T.ConeGeometry(1.75, 1.1, 4), '#d8432f', 0, 3.55, 0, {r: [0, Math.PI / 4, 0]});
    add(g, new T.BoxGeometry(.75, .08, 3.3), '#f0c230', 0, .86, 2.5, {r: [.48, 0, 0]});
    for (const s of[-.4, .4])
      add(g, new T.BoxGeometry(.06, .3, 3.3), '#e8772e', s, 1, 2.5, {r: [.48, 0, 0]});
    for (let i = 0; i < 5; i++)
      b(.8, .07, .25, '#3f8fd0', 0, .28 + i * .29, -2.1 + i * .23);
    // xích đu
    {
      const e = new T.Group();
      e.position.set(7, 0, 1);
      g.add(e);
      for (const x of[-2.2, 2.2])
        for (const s of[-1, 1])
          add(e, new T.CylinderGeometry(.05, .05, 2.8, 8), '#7ac943', x, 1.3, s * .6, {r: [s * -.44, 0, 0]});
      add(e, new T.CylinderGeometry(.05, .05, 4.6, 8), '#d8432f', 0, 2.55, 0, {r: [0, 0, Math.PI / 2]});
      for (const x of[-1.1, 1.1]) {
        for (const s of[-.25, .25])
          box(e, .02, 1.9, .02, '#555', x + s, .6, 0);
        box(e, .6, .06, .3, '#f0c230', x, .55, 0);
      }
    }
    {
      const e = new T.Group();
      e.position.set(-6, 0, 5);
      g.add(e);
      box(e, .3, .5, .3, '#3f8fd0', 0, 0, 0);
      add(e, new T.BoxGeometry(3.2, .09, .32), '#e8772e', 0, .6, 0, {r: [0, 0, .16]});
    }
    {
      const e = new T.Group();
      e.position.set(5, 0, 9);
      g.add(e);
      cyl(e, 1.25, .12, '#d85a9a', 0, .35, 0, {n: 20});
      cyl(e, .08, .9, '#777', 0, 0, 0);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257;
        box(e, .3, .4, .3, MC[i], Math.cos(a) * .85, .45, Math.sin(a) * .85);
      }
    }
    for (let i = 0; i < 7; i++)
      add(g, new T.TorusGeometry(.32, .12, 8, 16), MC[i % 5], -8 + i * .9, .32, 10, {r: [0, Math.PI / 2, 0]});
  }
}
