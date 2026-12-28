// Đo nhà cửa hai bên đường chơi chung rồi ghi ra server/cover-spots.json cho máy chủ dùng.
// Chạy lại khi sửa cảnh 1 hoặc đổi đường chơi chung:  npm run export-cover
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './tests/browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await mo(320, 180);
try {
  const p = await b.tab();
  await p.vao(pathToFileURL(path.join(GOC, 'server/public/index.html')).href);
  const d = await p.chay(`(() => {
    const {doT, datY, P, CHO, W, M, chiMan} = G.tran, a = Math.floor(M.a) - 5, b = Math.ceil(M.b) + 30, t = x => Math.round(x * 100) / 100;
    const day = f => [-1, 1].map(s => Array.from({length: b - a + 1}, (_, i) => f(a + i, s)));
    return {
      man: chiMan, a,
      xa: [1, 1.5].map(h => day((m, s) => { const q = doT(m, s, h); return q && t(q.d); })),
      cao: day((m, s) => t(datY(m, s * (W + 2.2)).y - P(m, 0).y)),
      CHO: CHO.map(q => ({k: q.k, m: q.m, s: q.s, d: Math.round(q.d * 1000) / 1000}))
    };
  })()`);
  fs.writeFileSync(path.join(GOC, 'server/cover-spots.json'), JSON.stringify(d));
  console.log(`Đã ghi server/cover-spots.json: ${d.CHO.length} chỗ nấp, ${d.cao[0].length} m đường`);
} finally {
  await b.dong();
}
