// Trang chụp thử của look.mjs: cảnh đêm trống, chỉ có sân khấu.
import * as T from 'three';
import {setExposure} from '../../src/race/hero/hero-shading.js';
import {dungDem} from '../../src/concert/show.js';
import {NgheSi} from '../../src/concert/dancer.js';
import * as TRI from '../../src/concert/decor.js';
import {dungLoa} from '../../src/concert/bloom.js';
import * as PHAO from '../../src/concert/fire.js';
import {dungPho} from '../../src/concert/street.js';
import {dangO} from '../../src/concert/songs.js';

(async () => {
  const R = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}), scene = new T.Scene(), cam = new T.PerspectiveCamera(50, innerWidth / innerHeight, .1, 900);
  R.setSize(innerWidth, innerHeight);
  document.body.append(R.domElement);
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = .95;
  setExposure(.95);
  scene.background = new T.Color('#070b1a');
  scene.fog = new T.Fog('#1b2b4d', 26, 800);
  const s = new T.DirectionalLight('#a9c4ff', 1.1);
  s.position.set(.3, .6, .55);
  scene.add(s, new T.HemisphereLight('#6f88c0', '#22202a', .25));
  const g = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({color: '#26272c', roughness: .9}));
  scene.add(g);
  const cha = new T.Group();
  scene.add(cha);
  const dem = await dungDem({cha, scene, R, cam, ...(location.hash == '#vang' && {trong: () => false})});
  const loa = dungLoa(R);
  await new Promise(ok => setTimeout(ok, 1500)); // chờ rồng về
  await R.compileAsync(scene, cam);
  // chụp riêng một món trên nền trong suốt. ai: hàm trả về Object3D; bên: góc xoay máy quay
  const roi = (e, goc = .25, w = 700, h = 900, cui = .06, rong = 1.08) => {
    const hien = [], cho = new Set(); e.traverse(x => cho.add(x)); for (let q = e; q; q = q.parent) cho.add(q);
    scene.traverse(x => { if ((x.isMesh || x.isPoints) && !cho.has(x) && x.visible) { x.visible = false; hien.push(x); } });
    const nen = scene.background, B = new T.Box3().setFromObject(e, true), c = B.getCenter(new T.Vector3()), s = B.getSize(new T.Vector3());
    scene.background = null; R.setClearColor(0, 0); R.setSize(w, h);
    const d = 14, t = Math.max(s.y, Math.hypot(s.x, s.z) * h / w) * rong / 2 / d, k = new T.PerspectiveCamera(Math.atan(t) * 360 / Math.PI, w / h, .1, 100);
    const y = e.getWorldQuaternion(new T.Quaternion()), f = new T.Vector3(Math.sin(goc) * Math.cos(cui), Math.sin(cui), Math.cos(goc) * Math.cos(cui)).applyQuaternion(y);
    k.position.copy(c).addScaledVector(f, d); k.lookAt(c); k.updateMatrixWorld();
    R.render(scene, k);
    const u = R.domElement.toDataURL('image/png');
    scene.background = nen; hien.forEach(x => { x.visible = true; }); R.setSize(innerWidth, innerHeight);
    return u;
  };
  window.G = {roi, PHAO, dungPho, loa, NgheSi, TRI, dangO, T, scene, R, cha, dem, chup([t, x, y, z, a, b, c, f]) {
    dem.ve(dangO(t - 3), 1);
    cam.fov = f || 50; cam.position.set(x, y, z); cam.lookAt(a, b, c); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    for (let i = 0; i < 90; i++) dem.ve(dangO(t - 3 + (i + 1) / 30), 1 / 30);
    R.info.autoReset = false; R.info.reset();
    loa.ve(scene, cam);
    return `${R.info.render.calls} lượt vẽ, ${R.info.render.triangles} tam giác`;
  }};
})().catch(e => { window.LOI.push(String(e.stack || e)); });
const cu = console.error; console.error = (...a) => { window.LOI.push(a.join(' ').slice(0, 1500)); cu(...a); };
