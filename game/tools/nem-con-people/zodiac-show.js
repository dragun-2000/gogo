// Chụp mười hai con giáp đã đóng gói bằng đúng mã vẽ của game, và xuất tệp GLB có xương cho phần mềm khác.
//   node tools/nem-con-people/capture.mjs zodiac-show.js "viec=dang&ai=ty,suu" <thư mục ảnh>     mỗi con một ảnh tạo dáng kèm con vật, đồ cầm tay
//   viec=huong: trước, hông, lưng, chéo      viec=chay: bảy nhịp chạy      viec=glb: xuất GLB (tư thế đứng chữ A, đơn vị mét)
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import motions from '../../src/models/heroes/motions.json';
import {napNguoi, napNguoiNem, NguoiNem} from '../../src/nem-con/fighter.js';
import {setExposure} from '../../src/race/hero/hero-shading.js';
import {AI, TEP} from './zodiac.js';
import mouse from '../../src/models/zodiac/mouse.model'; import ox from '../../src/models/zodiac/ox.model'; import tiger from '../../src/models/zodiac/tiger.model'; import rabbit from '../../src/models/zodiac/rabbit.model';
import dragon from '../../src/models/zodiac/dragon.model'; import snake from '../../src/models/zodiac/snake.model'; import horse from '../../src/models/zodiac/horse.model'; import goat from '../../src/models/zodiac/goat.model';
import monkey from '../../src/models/zodiac/monkey.model'; import rooster from '../../src/models/zodiac/rooster.model'; import dog from '../../src/models/zodiac/dog.model'; import pig from '../../src/models/zodiac/pig.model';
import pRabbit from '../../src/models/zodiac/pet-rabbit.model'; import pSnake from '../../src/models/zodiac/pet-snake.model'; import pDragon from '../../src/models/zodiac/pet-dragon.model'; import pHorse from '../../src/models/zodiac/pet-horse.model';
import pGoat from '../../src/models/zodiac/pet-goat.model'; import pRooster from '../../src/models/zodiac/pet-rooster.model'; import pDog from '../../src/models/zodiac/pet-dog.model'; import pPig from '../../src/models/zodiac/pet-pig.model';
import ingot from '../../src/models/zodiac/prop-ingot.model'; import staff from '../../src/models/zodiac/prop-staff.model'; import bouquet from '../../src/models/zodiac/prop-bouquet.model';
const URL_ = {mouse, ox, tiger, rabbit, dragon, snake, horse, goat, monkey, rooster, dog, pig, 'pet-rabbit': pRabbit, 'pet-snake': pSnake, 'pet-dragon': pDragon, 'pet-horse': pHorse, 'pet-goat': pGoat, 'pet-rooster': pRooster, 'pet-dog': pDog, 'pet-pig': pPig, 'prop-ingot': ingot, 'prop-staff': staff, 'prop-bouquet': bouquet};
const Q = new URLSearchParams(location.search), gui = (t, b) => fetch('/' + t, {method: 'POST', body: b}), V = (...a) => new T.Vector3(...a), K = 1.17;
addEventListener('error', e => gui('loi', e.message + ' ' + e.lineno)); addEventListener('unhandledrejection', e => gui('loi', '' + (e.reason?.stack || e.reason)));
/* P, T: chỗ bàn tay phải, trái so với gốc ngực (mét, x sang trái nhân vật, y lên, z ra trước); pX, tX: hướng ngón; pY: trục nắm tay phải; tY: hướng mu tay trái
   xoay: quay cả người (độ); vat: [con vật, x, z, quay, cỡ, y]; do: đồ trên tay trái; gay: gậy trong tay phải */
const NGUA = [0, -1, .15], DANG = {
  ty: {P: [-.42, .22, .16], pX: [-.9, -.1, .4], T: [.40, .34, .20], tX: [.5, .35, .7], tY: NGUA, do: 'vang', xoay: 12},
  suu: {P: [-.36, .10, .26], pX: [-.1, .5, .8], T: [.36, .36, .24], tX: [-.2, .9, .3], tY: [.9, .2, -.3], xoay: -14},
  dan: {P: [-.38, .10, .18], pX: [-.7, .1, .6], T: [.34, .52, .26], tX: [.1, .9, .2], tY: [0, -.2, -1], xoay: 10},
  mao: {P: [-.42, .22, .14], pX: [-.9, 0, .4], T: [.24, .06, .32], tX: [-.7, .1, .6], tY: [.6, .2, .7], vat: ['tho', .17, .27, -6, .62, .60], xoay: 6},
  thin: {P: [-.34, .02, .18], pX: [-.1, -.6, .7], T: [.44, .20, .20], tX: [.85, .1, .5], tY: NGUA, vat: ['rong', 0, 0, 0, 1, 0], xoay: 4},
  ti: {P: [-.42, .12, .18], pX: [-.9, -.1, .4], T: [.40, .24, .22], tX: [.7, .15, .6], tY: NGUA, do: 'ran', co: .62, xoay: 8},
  ngo: {P: [-.28, .36, .28], pX: [.1, .9, .3], T: [.26, .04, .24], tX: [-.4, -.1, .9], tY: [.5, .8, .2], vat: ['ngua', .62, -.22, 34, 1, 0], xoay: -8},
  mui: {P: [-.28, .08, .24], pX: [-.1, .2, .9], T: [.26, .18, .30], tX: [-.5, .3, .8], tY: [.7, .1, .5], do: 'hoa', vat: ['de', .52, .06, -24, 1, 0], xoay: -6},
  than: {P: [-.34, .46, .14], pX: [-.2, .2, 1], pY: [.14, .98, .05], T: [.30, .02, .12], tX: [-.6, -.2, .6], tY: [.5, .6, -.4], gay: 1, xoay: 10},
  dau: {P: [-.30, .04, .20], pX: [-.1, -.3, .9], T: [.27, .05, .24], tX: [-.3, 0, .9], tY: [.6, .7, .1], vat: ['ga', .56, .04, 18, 1, 0], xoay: -12},
  tuat: {P: [-.42, .06, .06], pX: [-.9, -.3, .1], T: [.36, .02, .14], tX: [.5, -.5, .6], tY: [.5, .7, -.2], vat: ['cho', .54, .10, -4, 1, 0], xoay: 6},
  hoi: {P: [-.15, .18, .31], pX: [.3, .6, .6], T: [.38, .30, .24], tX: [.5, .3, .7], tY: NGUA, do: 'vang', vat: ['lon', -.58, .14, 14, 1, 0], xoay: -4}
};
(async () => {
  const viec = Q.get('viec') || 'dang', ais = (Q.get('ai') || AI.join()).split(','), nho = {}, nap = async k => nho[k] ??= await napNguoi(URL_[TEP[k]], '#ffffff');
  const W = +Q.get('w') || (viec == 'dang' ? 900 : 1800), H = +Q.get('h') || 860, R = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}), cam = new T.PerspectiveCamera(16, W / H, .1, 60);
  R.setSize(W, H); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95; setExposure(.95); R.shadowMap.enabled = true;
  const canh = () => { const s = new T.Scene(), l = new T.DirectionalLight('#ffeccd', 3); s.background = new T.Color('#aebbe0'); s.add(new T.HemisphereLight('#dfeaff', '#9a8f86', 1.6)); l.position.set(2, 5, 4); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.normalBias = .02; Object.assign(l.shadow.camera, {left: -5, right: 5, top: 4, bottom: -4}); s.add(l); const f = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({color: '#aab4d4'})); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f); return s; };
  const chup = async (s, ten) => { R.render(s, cam); await gui('tep/' + ten + '.png', await new Promise(r => R.domElement.toBlob(r, 'image/png'))); };
  const goc = viec == 'glb' ? {} : await napNguoiNem(motions), rong = {g: new T.BufferGeometry(), m: new T.MeshBasicMaterial()};
  const kho = {...goc, qua: new Proxy({}, {get: () => rong})};
  const vat = async k => { const d = await nap(k), m = new T.Mesh(d.g, d.m); m.castShadow = true; return m; };
  const YEN = {dt: 0, vx: 0, vz: 0, pitch: 0, h: 0, giat: 0, nap: -1, luc: 0, chet: -1, dan: 0};
  const coSo = (x, y) => { const X = V(...x).normalize(), Y = V(...y); Y.addScaledVector(X, -Y.dot(X)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, X.clone().cross(Y))); };
  for (const ai of ais) {
    kho[ai] = await nap(ai); const s = canh();
    if (viec == 'glb') {
      const d = kho[ai], g = new T.BufferGeometry(), A = d.g.attributes, n = A.position.count, F = (k, c) => { const o = new Float32Array(n * c); for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) o[i * c + j] = A[k].getComponent(i, j); return new T.BufferAttribute(o, c); };
      g.setAttribute('position', F('position', 3)); g.setAttribute('uv', F('uv', 2)); const N = F('normal', 3); g.setAttribute('normal', N); g.normalizeNormals(); g.setIndex(d.g.index);
      const map = d.m.map || Object.values(d.m.uniforms || {}).map(u => u.value).find(v => v?.isTexture), m = new T.MeshStandardMaterial({map, roughness: .75, metalness: 0}); map.userData.mimeType = 'image/jpeg';
      let o; if (d.mem || AI.includes(ai)) {
        g.setAttribute('skinIndex', A.skinIndex); const w = F('skinWeight', 4); for (let i = 0; i < n; i++) { let t = 0; for (let j = 0; j < 4; j++) t += w.getComponent(i, j); for (let j = 0; j < 4; j++) w.setComponent(i, j, w.getComponent(i, j) / t); } g.setAttribute('skinWeight', w);
        const B = d.heads.map((h, i) => { const b = new T.Bone(), p = d.parent[i]; b.name = d.bones[i] || ['Hair1', 'Hair2', 'Sash', 'Tail'][i - 18]; b.position.copy(h); if (p >= 0) b.position.sub(d.heads[p]); return b; }); o = new T.Group(); B.forEach((b, i) => (d.parent[i] < 0 ? o : B[d.parent[i]]).add(b)); const k = new T.SkinnedMesh(g, m); k.name = TEP[ai]; o.add(k); o.updateMatrixWorld(true); k.bind(new T.Skeleton(B, d.inv), new T.Matrix4());
      } else { o = new T.Mesh(g, m); } o.name = TEP[ai];
      await gui('tep/' + TEP[ai] + '.glb', new Blob([await new GLTFExporter().parseAsync(o, {binary: true})])); continue;
    }
    if (viec == 'dang') {
      const n = new NguoiNem(kho, ai), D = DANG[ai], nhom = new T.Group(); nhom.add(n.root); nhom.rotation.y = D.xoay * Math.PI / 180; s.add(nhom); n.mesh.castShadow = n.mesh.receiveShadow = true; n.than = 0; n.do = 0;
      const xa = (p, dau) => V(...p).multiplyScalar(K * .88).add(V(0, .02, 0)); n.tP.copy(xa(D.P)); n.tT.copy(xa(D.T)); n.qP.copy(coSo(D.pX, D.pY || [0, 1, .1])); n.qT.copy(coSo(D.tX, D.tY)); n.dang(YEN);
      n.root.updateMatrixWorld(true);
      if (D.do) { const m = await vat(D.do); m.scale.setScalar(D.co || 1);  const o = n.root.worldToLocal(n.bones[7].getWorldPosition(V())).addScaledVector(V(...D.tX).normalize(), .085); m.position.copy(o).add(D.do == 'hoa' ? V(-.02, -.07, .05) : V(0, D.do == 'ran' ? .035 : .085, 0)); n.root.add(m); }
      if (D.gay) { const m = await vat('gay'), o = n.root.worldToLocal(n.bones[11].getWorldPosition(V())).addScaledVector(V(...D.pX).normalize(), .105); m.position.copy(o); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...D.pY).normalize()); m.position.addScaledVector(V(...D.pY).normalize(), -.20); n.root.add(m); }
      if (D.vat) { const [k, x, z, g, c, y] = D.vat, m = await vat(k); m.position.set(x * K, y * K * (y ? 1 : 0), z * K); m.rotation.y = g * Math.PI / 180; m.scale.setScalar(c); nhom.add(m); }
      cam.fov = 16; cam.position.set(0, 1.35, 8.4); cam.lookAt(0, 1.02, 0); cam.updateProjectionMatrix(); await chup(s, 'dang-' + ai);
    } else if (viec == 'huong') {
      [0, -Math.PI / 2, Math.PI, .6].forEach((a, i) => { const n = new NguoiNem(kho, ai); n.root.position.x = (i - 1.5) * 1.12; n.root.rotation.y = a; n.mesh.castShadow = n.mesh.receiveShadow = true; s.add(n.root); n.qua.visible = false; });
      cam.fov = 13.2; cam.position.set(0, 1.25, 10.2); cam.lookAt(0, 1.0, 0); cam.updateProjectionMatrix(); await chup(s, 'huong-' + ai);
    } else {
      for (let i = 0; i < 7; i++) { const n = new NguoiNem(kho, ai); n.pha = i * kho.run.n / 7; n.root.position.x = (i % 4 - 1.5) * 1.15 + (i > 3 ? .58 : 0); n.root.position.z = i > 3 ? 0 : -1.4; n.root.rotation.y = i > 3 ? Math.PI + .6 : .8; s.add(n.root); n.mesh.castShadow = true; for (let t = 0; t < 40; t++) n.dang({...YEN, dt: .04, vz: 6}); }
      cam.fov = 14; cam.position.set(0, 2.6, 11); cam.lookAt(0, .95, -.6); cam.updateProjectionMatrix(); await chup(s, 'chay-' + ai);
    }
  }
  await gui('xong', '');
})();
