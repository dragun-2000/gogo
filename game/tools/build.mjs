// Dựng game thành một tệp duy nhất: ../game.html (mở là chơi, không cần mạng).
//   node tools/build.mjs              dựng một lần
//   node tools/build.mjs --theo-doi   tự dựng lại mỗi khi sửa tệp trong src
//   node tools/build.mjs --de-doc     không nén mã, để dò lỗi
//   node tools/build.mjs --ra=TỆP     ghi ra chỗ khác
//   node tools/build.mjs --mang       dựng bản chơi chung: server/public/index.html
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import esbuild from 'esbuild';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (...p) => path.join(GOC, 'src', ...p);
const doc = (...p) => fs.readFileSync(src(...p), 'utf8');
const co = ten => process.argv.includes('--' + ten);
const ra = path.resolve(process.argv.find(a => a.startsWith('--ra='))?.slice(5) || (co('mang') ? path.join(GOC, 'server', 'public', 'index.html') : path.join(GOC, '..', 'game.html')));

// "</script" nằm trong mã sẽ làm trình duyệt đóng thẻ sớm
const the = ma => `<script>${ma.replace(/<\/script/g, '<\\/script')}</script>`;

export function dung() {
  const t = performance.now(), mang = co('mang');
  const ma = esbuild.buildSync({
    entryPoints: [src(mang ? 'main-online.js' : 'main.js')],
    bundle: true,
    minify: !co('de-doc'),
    format: 'iife',
    target: 'es2022',
    write: false,
    loader: {'.webp': 'dataurl'},
    logLevel: 'warning',
  }).outputFiles[0].text;

  // bản chơi chung chỉ có một đường nên không mang theo dữ liệu hai cảnh kia
  const anhHung = fs.readdirSync(src('models', 'heroes')).filter(f => f.endsWith('.json'))
    .map(f => `${JSON.stringify(f.slice(0, -5))}:${doc('models', 'heroes', f)}`);
  const duLieu = `window.HEROES={${anhHung}};` + (mang ? `window.DATA=${doc('data', 'stage-1.json')}` : [
    `window.DATA=${doc('data', 'stage-1.json')}`,
    `window.DATA2=${doc('data', 'stage-2.json')}`,
    `window.DATA3=${doc('data', 'stage-3.json')}`,
  ].join(';'));

  const thay = (s, dau, moi) => {
    if (s.split(dau).length !== 2) throw Error(`page.html phải có đúng một chỗ ${dau}`);
    return s.replace(dau, () => moi);
  };
  let trang = doc('ui', 'page.html');
  trang = thay(trang, '/*KIEU*/', '\n' + doc('ui', 'style.css') + (mang ? doc('network', 'lobby.css') : ''));
  trang = thay(trang, '<!--MA-->', (mang ? doc('network', 'lobby.html') : '') + the(duLieu) + the(ma));
  fs.mkdirSync(path.dirname(ra), {recursive: true});
  fs.writeFileSync(ra, trang);
  console.log(`Đã dựng ${ra}: ${(Buffer.byteLength(trang) / 1e6).toFixed(2)} MB, ${Math.round(performance.now() - t)} ms`);
}

dung();

if (co('theo-doi')) {
  console.log('Đang theo dõi src. Bấm Ctrl+C để dừng.');
  let hen;
  fs.watch(src(), {recursive: true}, () => {
    clearTimeout(hen);
    hen = setTimeout(() => {
      try { dung(); } catch (e) { console.error(e.message); }
    }, 150);
  });
}
