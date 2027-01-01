// Chụp trung tâm xã từ đúng chỗ đứng của một ảnh đường phố, để đặt cạnh ảnh thật mà so.
//   node tools/tests/view.mjs --out=THƯ_MỤC tên:vĩ,kinh,cao,hướng,ngẩng,góc ...
// vĩ, kinh, hướng, ngẩng, góc chép từ địa chỉ Google Maps; cao là mét trên mặt đường (xe chụp cao chừng 2,4 m).
// Thêm --online để chụp bản chơi chung (xã dựng sẵn).
// Kinh độ dạng s=... và vĩ độ dạng t=... thì hiểu là mét dọc và lệch ngang tính từ ngã tư trung tâm.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const ra = path.resolve(process.argv.find(a => a.startsWith('--out='))?.slice(6) || '.');
const cho = process.argv.slice(2).filter(a => !a.startsWith('--')).map(a => { const [ten, q] = a.split(':'); return [ten, q.split(',')]; });
fs.mkdirSync(ra, {recursive: true});
const CONG = 18000 + process.pid % 1000, mang = process.argv.includes('--online');
const mc = mang && spawn(process.execPath, [path.join(GOC, 'game/server/index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
if (mc)
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
const [RONG, CAO] = (process.argv.find(a => a.startsWith('--rong='))?.slice(7) || '1024x768').split('x').map(Number), b = await mo(RONG, CAO); // --rong=1920x1080
try {
  const p = await b.tab();
  await p.vao(mang ? `http://localhost:${CONG}/#xa=1` : pathToFileURL(path.join(GOC, 'game.html')).href + '#c=1');
  for (let i = 0; i < (mang ? 40 : 1); i++) { // bản chơi chung nạp dần từng khu
    await p.chay('chayKhung(6); 0');
    if (mang)
      await new Promise(r => setTimeout(r, 200));
  }
  await p.chay('G.treo = true; 0');
  for (const [ten, [a, c, cao, huong, ngang, goc]] of cho) {
    await p.chay(`(() => {
      const g = G.tran, {cam, HET, INS, R, sun, sky, DP} = g, D = window.DATA;
      let x, y;
      if (${JSON.stringify(a)}.startsWith('s=')) {
        const s = ${parseFloat(a.replace('s=', ''))}, t = ${parseFloat(c.replace('t=', ''))};
        const f = D.ih + s / 4, i = Math.floor(f), [e, k] = D.L[i], [u, v] = [D.L[i + 1][0] - e, D.L[i + 1][1] - k], l = Math.hypot(u, v);
        x = e + u * (f - i) + t * v / l;
        y = k + v * (f - i) - t * u / l;
      } else {
        x = (${parseFloat(c.replace('t=', ''))} - 105.52122614086257) * 111320 * Math.cos(20.3 * Math.PI / 180);
        y = (${parseFloat(a.replace('s=', ''))} - 20.302002631314956) * 110650;
      }
      g.ve(0);
      const h = ${huong} * Math.PI / 180, n = ${ngang} * Math.PI / 180, m = D.L.reduce((m, q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); return d < m[0] ? [d, i] : m; }, [1e9, 0])[1], z = D.h[m] + ${cao};
      cam.position.set(x, z, -y);
      cam.up.set(0, 1, 0);
      cam.lookAt(x + Math.sin(h) * Math.cos(n), z + Math.sin(n), -y - Math.cos(h) * Math.cos(n));
      cam.fov = ${goc};
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      sky.position.copy(cam.position);
      sun.target.position.set(x + Math.sin(h) * 15, z, -y - Math.cos(h) * 15);
      sun.position.copy(sun.target.position).addScaledVector(DP.SUN, 150);
      sun.target.updateMatrixWorld();
      for (const i of INS)
        if (i.userData.far)
          i.visible = i.boundingSphere.center.distanceTo(cam.position) - i.boundingSphere.radius < i.userData.far;
      for (const r of g.RC)
        r.o.g.visible = r.o.bong.visible = false;
      g.DGC?.cap(cam.position);
      R.shadowMap.needsUpdate = true;
      HET();
      document.querySelectorAll('body > :not(canvas)').forEach(e => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden'; });
      return 0;
    })()`);
    await p.anh(path.join(ra, ten + '.png'));
  }
  const loi = await p.chay('LOI');
  if (loi.length)
    console.log(loi.join('\n'));
} finally {
  await b.dong();
  mc && mc.kill();
}
