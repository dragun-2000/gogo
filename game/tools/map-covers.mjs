// Chụp ảnh nền màn tải và thẻ chọn chế độ, 1920x1080, không chữ không nút. Chạy sau npm run build; đổi ra webp bằng tools/map-covers.py
//   node tools/map-covers.mjs THƯ_MỤC [1,nem-con,shooter,0,2,3,4]
// 1, nem-con, shooter: Ngã Ba nhìn từ phía nam, góc đẹp nhất. Các số khác: đầu đường đua cùng số (data/tracks.js).
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {MAN} from '../src/data/tracks.js';
import {mo} from './tests/browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [RA, CAC = '1,nem-con,shooter,0,2,3,4'] = process.argv.slice(2), CONG = 17000 + process.pid % 1000;
fs.mkdirSync(RA, {recursive: true});
const mc = spawn(process.execPath, [path.join(GOC, 'server/index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise(r => mc.stdout.once('data', r));
process.on('exit', () => mc.kill());
const cho = ms => new Promise(r => setTimeout(r, ms));
const AN = `document.querySelectorAll('body *').forEach(e => { if (e !== CV && !e.contains(CV)) e.style.setProperty('visibility', 'hidden', 'important'); });`;
// Ngã Ba (43.7, -2445.8), lùi `lui` mét, nhìn theo hướng la bàn `huong`, cao `cao` mét
const NGA_BA = (lui, huong, cao, ngang, goc) => `{ const h = ${huong} * Math.PI / 180, n = ${ngang} * Math.PI / 180, x = 43.7 - Math.sin(h) * ${lui}, y = -2445.8 - Math.cos(h) * ${lui}; cam.position.set(x, san + ${cao}, -y); cam.up.set(0, 1, 0); cam.lookAt(x + Math.sin(h) * Math.cos(n), san + ${cao} + Math.sin(n), -y - Math.cos(h) * Math.cos(n)); cam.fov = ${goc}; }`;
const chup = async k => {
  const b = await mo(1920, 1080);
  try {
    const p = await b.tab(), dau = k == 'nem-con' || k == 'shooter';
    await p.vao(k == '1' ? `http://localhost:${CONG}/#xa=1` : dau ? `http://localhost:${CONG}/#m=1&ban=1${k == 'nem-con' ? '&con=1' : ''}` : pathToFileURL(path.join(GOC, '..', 'game.html')).href + `#c=${MAN[k].c}`);
    for (let i = 0; i < 40; i++) { await p.chay('chayKhung(4); 0'); await cho(120); }
    if (dau) await p.chay(`(() => { // hai đội chạm trán ngay Ngã Ba; linh thú và còn đang bay
      const {van, khu, R, cam} = G.ban, CV = R.domElement, r = van.toi || null;
      G.ban.batDau(); van.dem = .01; chayKhung(3);
      const toi = van.toi, san = khu.nen.cao(43.7, 2445.8), h = 4 * Math.PI / 180;
      const dat = (q, t, n) => { const x = 43.7 + Math.sin(h) * t + Math.cos(h) * n, y = -2445.8 + Math.cos(h) * t - Math.sin(h) * n, c = khu.cho(x, -y); Object.assign(q, {x: c.x, z: c.z, y: khu.nen.cao(c.x, c.z), may: false, batTu: 0, di: [0, 0], mau: 999, mauToi: 999}); };
      const A = van.ds.filter(q => q.doi == toi.doi), B = van.ds.filter(q => q.doi != toi.doi), NA = [[-11.5, -1], [-10, 3], [-7.5, -3.8], [-5, 1.2], [-5, 5], [-3, -6]], NB = [[9, .6], [6.5, -3], [7.5, 3.6], [13, -1.8], [14, 2.6], [17, .4]];
      A.forEach((q, i) => dat(q, ...NA[i])); B.forEach((q, i) => dat(q, ...NB[i]));
      for (const q of van.ds) { const d = (q.doi == toi.doi ? B : A)[q.id % A.length]; q.yaw = Math.atan2(d.x - q.x, d.z - q.z); q.nham = {x: d.x, y: d.y + 1, z: d.z}; }
      if (van.thu) {
        for (const q of [B[0], A[3], B[2]]) { q.hung = 100; van.don.raChieu(q, 2); }
        for (const q of [A[0], A[2], B[1]]) { const d = q.doi == toi.doi ? B[1] : A[2]; van.don.nem(q, .6, null); }
      }
      for (let i = 0; i < 26; i++) van.nhip(1 / 60);
      chayKhung(1); ${AN}
      const ve = cam.updateMatrixWorld.bind(cam); // máy quay của game đặt xong thì dời về góc chụp
      const g = R.render; R.render = function (c, m) { if (m === cam) { ${NGA_BA(16.5, 4, 2.7, -5, 50)} cam.updateProjectionMatrix(); ve(); } return g.apply(this, arguments); };
      chayKhung(2);
      return 0;
    })()`);
    else await p.chay(`(() => {
      if (${k} != 1) { G.batdau(${k}); G.ve(.2); }
      const g = G.tran || G, {cam, R, sun, sky, DP, INS} = g, D = window.DATA, CV = R.domElement; G.treo = true; g.ve(0);
      let san;
      if (${k} == 1) { const m = D.L.reduce((m, q, i) => { const d = Math.hypot(q[0] - 43.7, q[1] + 2445.8); return d < m[0] ? [d, i] : m; }, [1e9, 0])[1]; san = D.h[m]; ${NGA_BA(34, 4, 9, -9, 58)} }
      else { const a = g.P(${MAN[+k]?.a + 24}, 0).clone(), b = g.P(${MAN[+k]?.a + 40}, 0), l = Math.hypot(b.x - a.x, b.z - a.z); san = a.y; cam.position.set(a.x, san + 3, a.z); cam.up.set(0, 1, 0); cam.lookAt(a.x + (b.x - a.x) / l, san + 2.96, a.z + (b.z - a.z) / l); cam.fov = 58; }
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const t = new cam.position.constructor(); cam.getWorldDirection(t);
      sky.position.copy(cam.position); sun.target.position.copy(cam.position).addScaledVector(t, 32); sun.target.position.y = san; sun.position.copy(sun.target.position).addScaledVector(DP.SUN, 150); sun.target.updateMatrixWorld();
      for (const i of INS) if (i.userData.far) i.visible = i.boundingSphere.center.distanceTo(cam.position) - i.boundingSphere.radius < i.userData.far * 1.6;
      for (const r of g.RC) r.o.g.visible = r.o.bong.visible = false;
      g.DGC?.cap(cam.position); R.shadowMap.needsUpdate = true; ${AN} g.HET(); return 0;
    })()`);
    await p.anh(path.join(RA, k + '.png'));
    const loi = await p.chay('LOI');
    if (loi.length) console.log(k, loi.join('\n'));
  } catch (e) { console.log(k, e.message); } finally { await b.dong(); }
};
const L = CAC.split(',');
for (let i = 0; i < L.length; i += 3) await Promise.all(L.slice(i, i + 3).map(chup));
process.exit(0);
