// Soi nhân vật vừa đóng gói bằng đúng mã của game. Tham số: ai=a,b  goc=truoc,sau,mat,ngang,dang  thu=<thư mục khác lấy .model>
import * as T from 'three';
import motions from '../../src/models/heroes/motions.json';
import {napNguoi, napNguoiNem, NguoiNem} from '../../src/nem-con/fighter.js';
import xanhNam from '../../src/models/nem-con/xanh-nam.model';
import xanhNu from '../../src/models/nem-con/xanh-nu.model';
import doNam from '../../src/models/nem-con/do-nam.model';
import doNu from '../../src/models/nem-con/do-nu.model';
import {setExposure} from '../../src/race/hero/hero-shading.js';
const gui = (t, b) => fetch('/' + t, {method: 'POST', body: b}), Q = new URLSearchParams(location.search);
addEventListener('error', e => gui('loi', e.message + ' ' + e.lineno));
addEventListener('unhandledrejection', e => gui('loi', '' + (e.reason?.stack || e.reason)));
(async () => {
  const W = 1700, H = 1000, R = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}), s = new T.Scene(), l = new T.DirectionalLight('#ffeccd', 3), cam = new T.PerspectiveCamera(24, W / H, .1, 50);
  R.setSize(W, H);
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = .95;
  setExposure(.95);
  R.shadowMap.enabled = true;
  s.background = new T.Color(Q.get('nen') ? '#' + Q.get('nen') : '#7f9fb4');
  s.add(new T.HemisphereLight('#cfe4ff', '#8a7a66', 1.6));
  l.position.set(2, 4, 3);
  l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048);
  l.shadow.normalBias = .02;
  Object.assign(l.shadow.camera, {left: -5, right: 5, top: 4, bottom: -4});
  s.add(l);
  const f = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({color: Q.get('nen') ? '#' + Q.get('nen') : '#8d8a80'}));
  f.rotation.x = -Math.PI / 2;
  f.receiveShadow = true;
  s.add(f);
  const chup = async ten => { R.render(s, cam); await gui('tep/' + ten + '.png', await new Promise(r => R.domElement.toBlob(r, 'image/png'))); };
  const kho = await napNguoiNem(motions);
  for (const [k, u] of Object.entries({'xanh-nam': xanhNam, 'xanh-nu': xanhNu, 'do-nam': doNam, 'do-nu': doNu})) kho[k] = await napNguoi(u, '#3d9bff');
  for (const k of (Q.get('duyet') || '').split(',').filter(k => k)) kho[k] = await napNguoi('/duyet/' + k + '.model', '#3d9bff'); // bản chờ duyệt nằm trong duyet/
  const ai = (Q.get('ai') || Object.keys(kho).filter(k => k.includes('-')).join()).split(','), goc = (Q.get('goc') || 'truoc,sau,mat,dang').split(',');
  let nguoiCuoi;
  const xep = (L, g, cach) => { const N = L.map(([a, o], i) => { const n = new NguoiNem(kho, a); if (Q.has('thua')) n.thua(true); n.root.position.x = (i - (L.length - 1) / 2) * cach; n.root.rotation.y = g; s.add(n.root); nguoiCuoi = n; if (a.startsWith('do')) n.qua.geometry = kho.qua.do.g, n.qua.material = kho.qua.do.m; n.mesh.castShadow = true; n.pha = i * kho.run.n / 7; for (let t = 0; t < 40; t++) { n.root.position.y = 0; n.dang({dt: .04, vx: 0, vz: 0, pitch: 0, h: 0, giat: 0, nap: -1, luc: 0, chet: -1, dan: 3, ...o}); } return n; }); return () => N.forEach(n => n.bo()); };
  const dat = (fov, x, y, z, a, b, c) => { cam.fov = fov; const K = 1.17; cam.position.set(x * K, y * K, z * K); cam.lookAt(a * K, b * K, c * K); cam.updateProjectionMatrix(); };
  const thap = true; // chibi thấp hơn: hạ máy ảnh
  const cach = Math.min(1.1, 2.6 / ai.length), xa = ai.length < 3 ? 4.6 : 5.6;
  for (const [t, g] of [['truoc', .3], ['sau', Math.PI + .35], ['ngang', Math.PI / 2]]) if (goc.includes(t)) { const bo = xep(ai.map(a => [a, {}]), g, cach); dat(24, 0, thap ? 1.0 : 1.2, xa, 0, thap ? .74 : .90, 0); await chup(t); bo(); }
  if (goc.includes('mat')) { const bo = xep(ai.map(a => [a, {}]), .32, .55); dat(ai.length < 3 ? 11 : 20, 0, 1.66, 3.4, 0, 1.58, 0); await chup('mat'); bo(); }
  if (goc.includes('gan')) for (const a of ai) { // soi gần từng phần
    const bo = (g, ten, ...c) => { const x = xep([[a, {}]], g, 1); dat(...c); return chup(ten).then(x); };
    {
      await bo(0, 'g1', 13, 0, 1.16, 3.6, 0, 1.12, 0);
      await bo(.75, 'g2', 13, 0, 1.2, 3.6, 0, 1.14, 0);
      await bo(.2, 'g3', 9, 0, .76, 3.6, 0, .66, 0);
      await bo(-.9, 'g4', 13, 0, 1.4, 3.6, 0, 1.14, 0);
      await bo(.7, 'g5', 9, 0, .6, 3.6, 0, .44, 0);
      await bo(.4, 'g6', 7, 0, .5, 3.6, 0, .12, 0);
      continue;
    }
    await bo(0, 'g1', 9, 0, 1.62, 3.6, 0, 1.60, 0);
    await bo(.9, 'g2', 9, 0, 1.62, 3.6, 0, 1.60, 0);
    await bo(.25, 'g3', 13, 0, 1.25, 3.6, 0, 1.22, 0);
    await bo(Math.PI + .3, 'g4', 13, 0, 1.45, 3.6, 0, 1.42, 0);
    await bo(.4, 'g5', 16, 0, .7, 3.6, 0, .55, 0);
    await bo(.5, 'g6', 7, 0, .5, 3.6, 0, .09, 0);
  }
  if (goc.includes('mau')) for (const a of ai) { // đứng yên đúng dáng lúc dựng, xếp như tờ mẫu để đặt cạnh nhau mà so
    for (const [i, g] of [0, -Math.PI / 2, Math.PI / 2, -.35, Math.PI].entries()) {
      const bo = xep([[a, {dan: 0}]], g, 1), n = nguoiCuoi;
      n.bones.forEach((b, j) => { b.quaternion.identity(); const p = n.d.parent[j]; b.position.copy(n.d.heads[j]); if (p >= 0) b.position.sub(n.d.heads[p]); });
      n.root.position.y = 0;
      dat(11, 0, .95, 8.1, 0, .757, 0); await chup('m' + i);
      if (i == 0) { dat(4.6, 0, 1.2, 8.1, 0, 1.19, 0); await chup('m5'); dat(4.6, 0, .95, 8.1, 0, .74, 0); await chup('m6'); }
      if (i == 3) { dat(4.2, 0, .7, 8.1, .02, .30, 0); await chup('m7'); }
      bo();
    }
  }
  if (goc.includes('chay')) for (const a of ai) for (const [t, g] of [['', 1.2], ['-sau', Math.PI + .4]]) { const bo = xep(Array.from({length: 7}, () => [a, {vz: 6}]), g, 1.0); dat(22, 0, 1.3, 10, 0, thap ? .74 : .90, 0); await chup('chay' + t); bo(); }
  const D = [{vz: 6}, {vz: 6, vx: 2}, {luc: 1}, {giat: .85}, {giat: .45}, {bat: 1}, {khien: 1}, {da: 'mua'}, {chet: 2}];
  if (goc.includes('dang')) for (const a of ai) for (const [t, g] of [['', .6], ['-sau', Math.PI + .5]]) { const bo = xep(D.map(o => [a, o]), g, 1.0); dat(25, 0, 1.4, 11.4, 0, thap ? .8 : .95, 0); await chup('dang-' + a + t); bo(); }
  await gui('xong', '');
})();
