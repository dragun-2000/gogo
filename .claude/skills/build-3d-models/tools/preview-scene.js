import * as T from 'three';
import {HINH} from './race/skills/effects/index.js';
import {KHI, dangChay} from './race/skills/effects/aura.js';
import {ANH_HUNG} from './data/heroes.js';
const R = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
document.body.style.margin = 0; document.body.append(R.domElement);
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.04; R.shadowMap.enabled = true;
const sc = new T.Scene(); sc.background = new T.Color('#a9c4d8'); sc.fog = new T.Fog('#c9d7dd', 60, 400);
sc.add(new T.HemisphereLight('#dfeaf5', '#8a7a5c', 1.6)); const s = new T.DirectionalLight('#fff0d8', 3); s.position.set(6, 12, 8); s.castShadow = true; s.shadow.mapSize.set(1024,1024); sc.add(s);
const san = new T.Mesh(new T.PlaneGeometry(200, 8).rotateX(-Math.PI/2), new T.MeshStandardMaterial({color: '#77736c', roughness: .95})); san.receiveShadow = true; sc.add(san);
const co = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI/2), new T.MeshStandardMaterial({color: '#6d8a45', roughness: 1})); co.position.y = -.05; sc.add(co);
const ng = new T.Group(), da = new T.MeshStandardMaterial({color: '#b8794e'}), ao = new T.MeshStandardMaterial({color: '#fff'});
const mm = (g, m, x, y, z) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); e.castShadow = true; ng.add(e); return e; };
mm(new T.CapsuleGeometry(.17, .42, 6, 14), ao, 0, 1.18, 0); mm(new T.SphereGeometry(.12, 16, 12), da, .02, 1.66, 0);
const cg = [-1, 1].map(z => mm(new T.CapsuleGeometry(.07, .7, 4, 10), ao, 0, .5, z * .1));
sc.add(ng);
const cam = new T.PerspectiveCamera(50, 1, .1, 900), H = {};
const GOC = {dauRong: [[3.2, 2.9, 2.2], [1.2, 2.3, 0]], dau: [[2.2, 1.7, 1.6], [.9, 1.3, 0]], gan: [[-1.6, 2, 3.4], [0, 1.35, 0]], gansau: [[-3.4, 2.6, .8], [0, 1.3, 0]], sau: [[-5.6, 2.9, 0], [2, 1.3, 0]], cheo: [[-4.2, 2.6, 3.6], [.2, 1, 0]], ben: [[.2, 1.8, 6], [.2, 1, 0]], truoc: [[4.4, 2, 3], [0, 1.1, 0]]};
window.CHIEU = ANH_HUNG.map(a => a.chieu.find(c => c.loai == 'nhanh').id);
window.chup = (i, x, goc, w = 480, h = 360, phu = true) => {
  const a = ANH_HUNG[i], id = CHIEU[i];
  if (!H[i]) { const t0 = Date.now(), q = HINH[id].chay(); H[i] = [q, dangChay(KHI[a.id]), Date.now() - t0]; sc.add(q.G, H[i][1]); }
  for (const k in H) { H[k][0].G.visible = k == i; H[k][1].visible = k == i && !!phu; }
  H[i][0].ve(x, 1); H[i][1].userData.ve(x, 1);
  ao.color.set(a.mau); ng.position.y = HINH[id].nhac(x, 1); const cuoi = HINH[id].dang == 'cuoi'; cg.forEach((e, k) => { e.rotation.set((k ? -1 : 1) * (cuoi ? .7 : 0), 0, cuoi ? .5 : 0); e.position.z = (k ? 1 : -1) * (cuoi ? .28 : .1); e.position.y = cuoi ? .62 : .5; });
  R.setSize(w, h); cam.aspect = w / h; const [p, d] = GOC[goc]; cam.position.set(...p); cam.lookAt(...d); cam.updateProjectionMatrix(); R.render(sc, cam);
  return {ms: H[i][2], tam: R.info.render.triangles, ve: R.info.render.calls};
};
window.G = 1;
