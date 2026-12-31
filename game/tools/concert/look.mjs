// Xem nhanh sân khấu đêm hội mà không phải dựng cả game: đặt sân khấu vào một cảnh trống ban đêm rồi chụp.
//   node tools/concert/look.mjs --out=THƯ_MỤC [--phone] [--empty (bỏ khán giả)] tên:giây,x,y,z,nhìn_x,nhìn_y,nhìn_z,góc ...
// --run=TỆP.js: chạy đoạn mã trong trang, trả về {tên: ảnh dạng data URL} thì ghi ra tệp.
// giây tính từ đầu chương trình; toạ độ theo khung sân khấu (gốc ở tâm giao lộ, z về phía khán giả).
import {build} from 'esbuild';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from '../tests/browser.mjs';

const GOC = fileURLToPath(new URL('../../', import.meta.url)), ra = path.resolve(process.argv.find(a => a.startsWith('--out='))?.slice(6) || '.'), dt = process.argv.includes('--phone');
const cho = process.argv.slice(2).filter(a => !a.startsWith('--')).map(a => { const [t, q] = a.split(':'); return [t, q.split(',').map(Number)]; });
fs.mkdirSync(ra, {recursive: true});
const r = await build({entryPoints: [path.join(GOC, 'tools/concert/look-page.js')], bundle: true, write: false, outdir: '/', format: 'iife', loader: {'.model': 'file', '.webp': 'file'}, assetNames: '[name]-[hash]', publicPath: '/', logLevel: 'error'});
const tep = new Map(r.outputFiles.map(f => ['/' + path.basename(f.path), f.contents]));
const mc = http.createServer((q, s) => { const u = q.url.split('?')[0], f = tep.get(u); s.setHeader('Content-Type', u.endsWith('.js') ? 'text/javascript' : f ? 'application/octet-stream' : 'text/html; charset=utf-8'); s.end(f || '<!doctype html><body style="margin:0;background:#000"><script src="/look-page.js"></script>'); }).listen(0);
await new Promise(ok => mc.once('listening', ok));
const b = await mo(dt ? 390 : 1280, dt ? 780 : 720);
try {
  const p = await b.tab();
  await p.vao(`http://localhost:${mc.address().port}/${process.argv.includes('--empty') ? '#vang' : ''}`);
  const ma = process.argv.find(a => a.startsWith('--run='))?.slice(6);
  if (ma) for (const [ten, u] of Object.entries(await p.chay(fs.readFileSync(ma, 'utf8')))) fs.writeFileSync(path.join(ra, ten + (u.startsWith('data:image/jpeg') ? '.jpg' : '.png')), Buffer.from(u.split(',')[1], 'base64'));
  for (const [ten, q] of cho) { const x = await p.chay(`G.chup(${JSON.stringify(q)})`); await p.anh(path.join(ra, ten + '.png')); console.log(ten, x); }
  const l = await p.chay('LOI'); if (l.length) console.log(l.join('\n'));
} finally { await b.dong(); mc.close(); }
