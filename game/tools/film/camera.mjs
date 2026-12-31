// Máy quay phim: mở bản chơi chung chạy ẩn, đặt máy quay ở bất cứ đâu trong xã, vẽ từng khung hình theo đồng hồ riêng nên phim luôn mượt.
// Toạ độ: x đông, y bắc (mét, như village/region/places.js), h là mét trên mặt đất tại chỗ đó.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {mo} from '../tests/browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ngu = ms => new Promise(r => setTimeout(r, ms));

// chạy trong trang
const TRONG_TRANG = () => {
  const g = G.tran, {cam, scene, sky, sun, DP, R, INS, HET} = g, T0 = sun.color.clone(), F0 = scene.fog.color.clone();
  G.treo = true;
  document.querySelectorAll('body > :not(canvas)').forEach(e => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden'; });
  // PHIM.xa: cảnh nằm ngoài khu dựng tay, lấy đất và cây của cả xã (village/region)
  const X = g.xa?.vung, VX = X?.V, dat = (x, y) => window.PHIM.xa && VX && !VX.trongHL(x, y) && VX.trongVung(x, y) ? VX.cao(x, y) : g.gy(x, y);
  const V = cam.position.constructor;
  let mau = null;
  window.PHIM = {
    dat,
    // khung cảnh: nắng [đông, bắc, cao], màu nắng, sương
    sang(o) {
      mau = o;
      DP.SUN.set(o.nang[0], o.nang[2], -o.nang[1]).normalize();
      sun.color.set(o.mau || '#ffeccd');
      sun.intensity = o.manh ?? 3.5;
      scene.fog.color.set(o.suong || '#bccbd8');
      R.toneMappingExposure = o.sangToi ?? .92;
      scene.environmentIntensity = o.nen ?? 1.02;
      const m = sky.material, g = m.userData.goc ??= m.fragmentShader, [a, b, c] = o.troi || ['vec3(.60,.75,.92)', 'vec3(.10,.29,.68)', 'vec3(.80,.86,.90)'];
      m.fragmentShader = g.replace('vec3(.60,.75,.92)', a).replace('vec3(.10,.29,.68)', b).replace('vec3(.80,.86,.90)', c)
        .replace('if(E>.5)', `${o.may ? `c=mix(c, ${a}+c*${o.may.toFixed(2)}, .8);` : ''}if(E>.5)`);
      m.needsUpdate = true;
    },
    dung(e, l, fov) {
      cam.position.set(e[0], dat(e[0], e[1]) * (e[3] ? 0 : 1) + e[2], -e[1]);
      cam.up.set(0, 1, 0);
      cam.lookAt(new V(l[0], dat(l[0], l[1]) * (l[3] ? 0 : 1) + l[2], -l[1]));
      cam.fov = fov;
      cam.near = .2;
      cam.far = 16000;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
    },
    ve(t, tam, rong = 95) {
      const s = sun.shadow.camera;
      if (s.right != rong) { s.left = s.bottom = -rong; s.right = s.top = rong; s.updateProjectionMatrix(); }
      const z = rong / 4, x = Math.round(tam[0] / z) * z, y = Math.round(tam[1] / z) * z;
      sun.target.position.set(x, dat(x, y), -y);
      sun.position.copy(sun.target.position).addScaledVector(DP.SUN, 150);
      sun.target.updateMatrixWorld();
      const c = cam.position, cao = Math.max(0, c.y - dat(c.x, -c.z));
      scene.fog.near = (mau?.gan ?? 120) + cao * 1.5;
      scene.fog.far = (mau?.xa ?? 5200) + cao * 3;
      sky.position.copy(c);
      sky.rotation.y = 1.1 + t * .0016;
      X?.nuoc?.(t);
      g.nuoc?.(t);
      if (window.PHIM.xa) X?.capNhat(c.x, -c.z, cao, false);
      for (const i of INS) if (i.userData.far) i.visible = i.boundingSphere.center.distanceTo(c) - i.boundingSphere.radius < i.userData.far * 1.6;
      if (g.DGC) { g.DGC.he = 2; g.DGC.cap(c); }
      g.nhinXa?.(c.x, c.z, cao);
      R.shadowMap.needsUpdate = true;
      window.PHIM.them?.(t);
      HET.nhe = false;
      HET();
      return (g.DGC?.con ?? 0) + (window.PHIM.xa ? X?.nap || 0 : 0);
    }
  };
  for (const r of g.RC || []) r.o.g.visible = r.o.bong.visible = false;
  return Object.keys(g).join(' ');
};

export async function moMay(rong = 1920, cao = 1080) {
  const cong = 21000 + process.pid % 4000;
  const mc = spawn(process.execPath, [path.join(GOC, 'server/index.mjs')], {env: {...process.env, PORT: cong}, stdio: ['ignore', 'pipe', 'inherit']});
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  const b = await mo(rong, cao);
  const dong = async () => { await b.dong(); mc.kill(); };
  try {
    const p = await b.tab();
    await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: "localStorage.setItem('chaybay.dohoa', 'dep')"});
    await p.goi('Emulation.setFocusEmulationEnabled', {enabled: true});
    await p.vao(`http://localhost:${cong}/#xa=1`);
    for (let i = 0; i < 12; i++) { await p.chay('chayKhung(4); 0'); await ngu(80); }
    const co = await p.chay(`(${TRONG_TRANG})()`);
    const {outputFiles: [phim]} = await build({stdin: {contents: `import './stage.js'; import './shots.js';`, resolveDir: path.join(GOC, 'tools/film')}, bundle: true, write: false, format: 'iife', target: 'es2022', loader: {'.webp': 'dataurl', '.model': 'dataurl'}, legalComments: 'none'});
    await p.chay(phim.text + ';0');
    await p.chay(`window.DONG_TAC = ${fs.readFileSync(path.join(GOC, 'src/models/heroes/motions.json'), 'utf8')}; PHIMTRUONG.nap().then(() => 0)`);
    // chờ mọi thứ quanh máy quay nạp xong
    const cho = async (e, l, fov, tam, t = 0) => {
      let im = 0;
      for (let i = 0; i < 900 && im < 5; i++) {
        const con = await p.chay(`PHIM.dung(${JSON.stringify(e)}, ${JSON.stringify(l)}, ${fov}); PHIM.ve(${t}, ${JSON.stringify(tam)})`);
        im = con ? 0 : im + 1;
        await ngu(con ? 30 : 60);
      }
      if (im < 5) console.warn('chưa nạp hết quanh', e);
    };
    return {p, co, cho, dong};
  } catch (e) {
    await dong();
    throw e;
  }
}
