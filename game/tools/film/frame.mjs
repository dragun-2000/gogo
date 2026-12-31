// Lấy một khung hình của cảnh phim cùng độ sâu của nó, để vẽ lại thành tranh nét như ảnh (picture.py cho tranh chuyển động).
//   node tools/film/frame.mjs THƯ_MỤC_RA [--doc] cảnh=giây [cảnh=giây ...]
// Ra: <cảnh>.png và <cảnh>-sau.png (độ sâu: đỏ * 256 + lục, theo log2 của mét, 1..32768 m).
import fs from 'node:fs';
import path from 'node:path';
import {moMay} from './camera.mjs';
import {SANG} from './light.mjs';

const doc = process.argv.includes('--doc'), ra = path.resolve(process.argv[2]), m = await moMay(...(doc ? [768, 1344] : [1536, 640])), {p} = m;
fs.mkdirSync(ra, {recursive: true});
try {
  if (doc) await p.chay('QUAY.doc = 1');
  for (const [ten, giay] of process.argv.slice(3).filter(a => a.includes('=')).map(a => a.split('='))) {
    await p.chay(`QUAY.mo('${ten}', ${JSON.stringify(SANG)}); PHIM.khongSuong = 1`);
    for (let i = 0, im = 0; i < 400 && im < 4; i++) { im = await p.chay(`QUAY.ve(${giay})`) ? 0 : im + 1; await new Promise(r => setTimeout(r, 25)); }
    const chup = async duoi => fs.writeFileSync(path.join(ra, ten + duoi + '.png'), Buffer.from((await p.goi('Page.captureScreenshot', {format: 'png'})).data, 'base64'));
    await chup('');
    await p.chay(`(() => {
      const {scene, cam, R, sky} = G.tran, {T} = PHIMTRUONG, giau = [sky, PHIMTRUONG.nhom], cu = scene.background;
      const M = window.VL_SAU ??= new T.ShaderMaterial({side: T.DoubleSide, toneMapped: false,
        vertexShader: '#include <common>\\nvarying float s;void main(){\\n#include <begin_vertex>\\n#include <project_vertex>\\ns=-mvPosition.z;}',
        fragmentShader: 'varying float s;void main(){float v=clamp(log2(max(s,1.))/15.,0.,1.)*65535.;gl_FragColor=vec4(floor(v/256.)/255.,mod(floor(v),256.)/255.,0.,1.);}'});
      giau.forEach(o => o.visible = false);
      scene.overrideMaterial = M; scene.background = new T.Color(1, 1, 1);
      R.setRenderTarget(null); R.render(scene, cam);
      scene.overrideMaterial = null; scene.background = cu; giau.forEach(o => o.visible = true);
      return 0;
    })()`);
    await chup('-sau');
    console.log(ten, giay);
  }
} finally {
  await m.dong();
}
process.exit(0);
