// Cổng xuất phát, cổng đích
import * as T from 'three';


export function congDich(game) {
  const {cv, W, gop, pc, cy, vm, scene} = game;


  // ---- cổng xuất phát, đích
  const cong = (chu, c1, m) => {
    const g = new T.Group(),
      t = cv(1024, 160, (c, w, h) => {
        c.fillStyle = c1;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 64; i++)
          for (let j = 0; j < 2; j++) {
            c.fillStyle = (i + j) % 2 ? '#fff' : '#16191b';
            c.fillRect(i * 16, j * 12, 16, 12);
            c.fillRect(i * 16, h - 24 + j * 12, 16, 12);
          }
        c.fillStyle = '#fff';
        c.font = '700 92px "Segoe UI",Arial';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(chu, w / 2, h / 2 + 4);
      }),
      w = W * 2 + 1.6,
      bn = new T.MeshStandardMaterial({map: t, roughness: .8}),
      b = new T.Mesh(new T.BoxGeometry(w, 1, .12), [vtr, vtr, vtr, vtr, bn, bn]);
    b.position.y = 4.1;
    g.add(b);
    for (const s of[-1, 1]) {
      const e = new T.Mesh(gop([pc(cy(.1, .13, 4.7, 14), '#d8d5cb', 0, 2.3, 0), pc(cy(.34, .42, .3, 16), '#8f8b80', 0, .15, 0)]), vm);
      e.position.x = s * w / 2;
      g.add(e);
    }
    const ke = new T.Mesh(new T.PlaneGeometry(W * 2, 1.1).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({
      roughness: .9,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      map: cv(256, 32, (c) => {
        for (let i = 0; i < 16; i++)
          for (let j = 0; j < 2; j++) {
            c.fillStyle = (i + j) % 2 ? '#f2f2ee' : '#202325';
            c.fillRect(i * 16, j * 16, 16, 16);
          }
      })
    }));
    ke.position.y = .03;
    ke.receiveShadow = true;
    g.add(ke);
    scene.add(g);
    return g;
  };

  const vtr = new T.MeshStandardMaterial({color: '#e8e6de'});
  const cX = cong('XUẤT PHÁT', '#1c6b3c');
  const cD = cong('ĐÍCH', '#b3312b');
  Object.assign(game, {cX, cD});
}
