// Soi nhanh mười hai con giáp khi đang nặn: dựng lưới thô, tô màu theo đỉnh, chụp bốn hướng. Không đóng gói.
//   node tools/nem-con-people/capture.mjs zodiac-look.js "ai=ty,suu" <thư mục ảnh>      thêm &min=.7 cho lưới mịn hơn, &gan=1 để chụp cận
import * as T from 'three';
import {conGiap, AI, VAT} from './zodiac.js';
import {mesh} from './sdf.js';
const Q = new URLSearchParams(location.search), gui = (t, b) => fetch('/' + t, {method: 'POST', body: b});
addEventListener('error', e => gui('loi', e.message + ' ' + e.lineno + ':' + e.colno));
addEventListener('unhandledrejection', e => gui('loi', '' + (e.reason?.stack || e.reason)));
(async () => {
  const W = 1900, H = 860, R = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}), cam = new T.PerspectiveCamera(13, W / H, .1, 50);
  R.setSize(W, H); R.shadowMap.enabled = true;
  for (const ai of (Q.get('ai') || [...AI, ...VAT].join()).split(',')) {
    const t0 = performance.now(), {parts} = await conGiap(ai), s = new T.Scene(), g0 = new T.Group(), K = +Q.get('min') || 1;
    let tg = 0;
    for (const p of parts) {
      const g = mesh(p.f, p.lo, p.hi, p.h * K), P = g.attributes.position.array, c = new Float32Array(P.length), goc = new T.Color(p.mau).toArray();
      if (!g.index?.count) { await gui('log', ai + ' RỖNG ' + p.ten); continue; }
      tg += g.index.count / 3;
      for (let i = 0; i < P.length; i += 3) { const m = p.son?.(P[i], P[i + 1], P[i + 2], [0, 0, 0]) || goc; c[i] = m[0]; c[i + 1] = m[1]; c[i + 2] = m[2]; }
      g.setAttribute('color', new T.BufferAttribute(c, 3));
      const m = new T.Mesh(g, new T.MeshStandardMaterial({vertexColors: true, roughness: p.loai == 3 ? .35 : .75, metalness: p.loai == 3 ? .35 : 0, side: T.DoubleSide}));
      m.castShadow = m.receiveShadow = true; g0.add(m);
    }
    s.background = new T.Color('#8b93ad');
    s.add(new T.HemisphereLight('#ffffff', '#9a90a8', 2.1));
    const l = new T.DirectionalLight('#fff2dd', 2.2); l.position.set(2, 4, 4); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.normalBias = .01; Object.assign(l.shadow.camera, {left: -3, right: 3, top: 3, bottom: -2}); s.add(l);
    const gan = Q.has('gan');
    [0, -Math.PI / 2, Math.PI, .6].forEach((a, i) => { const g = g0.clone(); g.position.x = (i - 1.5) * (gan ? .8 : 1.0); g.rotation.y = a; s.add(g); });
    cam.fov = gan ? 9 : 13; cam.position.set(0, gan ? 1.25 : 1.0, 7.6); cam.lookAt(0, gan ? 1.22 : .84, 0); cam.updateProjectionMatrix(); R.render(s, cam);
    await gui('tep/' + ai + (gan ? '-gan' : '') + '.png', await new Promise(r => R.domElement.toBlob(r, 'image/png')));
    await gui('log', `${ai}: ${Math.round(tg / 1000)} nghìn tam giác thô, ${Math.round((performance.now() - t0) / 1000)} giây`);
  }
  await gui('xong', '');
})();
