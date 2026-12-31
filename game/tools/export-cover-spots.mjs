// Đo nhà cửa hai bên đường của mọi bản đồ chơi chung rồi ghi ra server/cover-spots.json cho máy chủ dùng.
// Chạy lại khi sửa cảnh hoặc đổi danh sách bản đồ:  npm run export-cover
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {MAN_PHONG} from '../src/network/protocol.js';
import {mo} from './tests/browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONG = 17000 + process.pid % 1000; // phải qua máy chủ: trang mở thẳng từ tệp không tải được cảnh
const mc = spawn(process.execPath, [path.join(GOC, 'server/index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
let b;
try {
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  b = await mo(320, 180);
  const ra = {};
  const lam = async man => {
    const p = await b.tab();
    await p.vao(`http://localhost:${CONG}/#m=${man}`);
    ra[man] = await p.chay(`(() => {
      const {doT, datY, P, CHO, W, M, chiMan} = G.tran, a = Math.floor(M.a) - 5, b = Math.ceil(M.b) + 30, t = x => Math.round(x * 100) / 100;
      if (chiMan !== ${man}) throw Error('dựng nhầm bản đồ ' + chiMan);
      const day = f => [-1, 1].map(s => Array.from({length: b - a + 1}, (_, i) => f(a + i, s)));
      return {
        a,
        xa: [1, 1.5].map(h => day((m, s) => { const q = doT(m, s, h); return q && t(q.d); })),
        cao: day((m, s) => t(datY(m, s * (W + 2.2)).y - P(m, 0).y)),
        CHO: CHO.map(q => ({k: q.k, m: q.m, s: q.s, d: Math.round(q.d * 1000) / 1000}))
      };
    })()`);
    await p.dong();
  };
  // mỗi lúc hai trang, để không quá sức máy
  const con = [...MAN_PHONG];
  await Promise.all([0, 1].map(async () => { while (con.length) await lam(con.shift()); }));
  fs.writeFileSync(path.join(GOC, 'server/cover-spots.json'), JSON.stringify(ra));
  for (const m in ra) console.log(`Bản đồ ${m}: ${ra[m].CHO.length} chỗ nấp, ${ra[m].cao[0].length} m đường`);
} finally {
  await b?.dong();
  mc.kill();
}
