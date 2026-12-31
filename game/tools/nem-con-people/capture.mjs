// Dựng hình rồi cất ra tệp, dùng Edge hoặc Chrome chạy ẩn.
//   node capture.mjs <trang.js> "<tham số>" <thư mục cất>
//   Nhân vật vào game: node tools/nem-con-people/capture.mjs pack.js "mau=1536&ai=xanh-nu" src/models/nem-con      (trong thư mục game)
//   Soi lại:               node tools/nem-con-people/capture.mjs look.js "" <thư mục ảnh>
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const O = dirname(fileURLToPath(import.meta.url)), [trang, thamSo = '', cat = '.'] = process.argv.slice(2), ra = resolve(cat);
mkdirSync(ra, {recursive: true});
const js = (await build({entryPoints: [join(O, trang)], bundle: true, write: false, format: 'iife', logLevel: 'error', charset: 'utf8', loader: {'.model': 'dataurl', '.webp': 'dataurl', '.json': 'json'}})).outputFiles[0].text;
const T = mkdtempSync(join(tmpdir(), 'chup-'));
let p;
const het = c => { p.kill(); s.close(); setTimeout(() => { try { rmSync(T, {recursive: true, force: true}); } catch {} process.exit(c); }, 800); };
const s = createServer((q, r) => {
  if (q.method == 'POST') {
    const b = [];
    q.on('data', d => b.push(d));
    q.on('end', () => {
      const d = Buffer.concat(b), [loai, ten] = q.url.slice(1).split('/');
      r.end();
      if (loai == 'tep') { writeFileSync(join(ra, ten.replace(/[^\w.-]/g, '')), d); console.log(ten, Math.round(d.length / 1024) + ' KB'); }
      else if (loai == 'xong') het(0);
      else { console.log(d.toString()); if (loai == 'loi') het(1); }
    });
  } else if (q.url == '/t.js') { r.setHeader('content-type', 'text/javascript;charset=utf-8'); r.end(js); }
  else if (q.url.startsWith('/duyet/')) r.end(readFileSync(join(O, 'duyet', q.url.slice(7).replace(/[^\w.-]/g, '')))); // mẫu chờ duyệt, chưa nằm trong game
  else { r.setHeader('content-type', 'text/html;charset=utf-8'); r.end('<!doctype html><body><script src=/t.js></script>'); }
}).listen(0, '127.0.0.1', () => {
  const E = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(existsSync);
  p = spawn(E, ['--headless=new', '--user-data-dir=' + T, '--no-first-run', '--enable-gpu', '--ignore-gpu-blocklist', `http://127.0.0.1:${s.address().port}/?${thamSo}`], {stdio: 'ignore'});
});
setTimeout(() => { console.log('quá giờ'); het(1); }, 560000);
