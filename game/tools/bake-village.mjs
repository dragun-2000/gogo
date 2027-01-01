// Dựng xã Thạch Quảng một lần trong trình duyệt chạy ẩn rồi ghi ra tệp, để người chơi chỉ việc nạp khu quanh mình.
//   npm run bake
// Chạy lại mỗi khi sửa cảnh. Quên thì game vẫn đúng, chỉ là trang tự dựng lấy xã như trước (chờ lâu, tốn bộ nhớ).
// Tệp nằm ở server/public/t/*.chunk, bảng kê ở tools/map/village-baked.json. Cách ghi: src/village/baked/.
import fs from 'node:fs';
import zlib from 'node:zlib';
import {promisify} from 'node:util';
import http from 'node:http';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BANG = path.join(GOC, 'tools', 'map', 'village-baked.json'), CONG_KHAI = path.join(GOC, 'server', 'public'), KHO = path.join(CONG_KHAI, 't');

// Những gì làm hình xã thay đổi. Sửa một trong các tệp này thì bản dựng sẵn coi như cũ.
const NGUON = ['src/scenes', 'src/graphics', 'src/data', 'src/village/ground-map.js', 'src/village/town-center.js', 'src/village/region/data.js', 'src/village/baked/coding.js', 'src/village/baked/export.js', 'src/race/world/ambush.js', 'src/race/world/cover-finder.js', 'src/shooter/roads.js', 'src/shooter/ground.js'];
const BO = /graphics.(quality|post-processing|device|sharpen|lean-ground)\.js$|data.heroes\.js$|scenes.enter-race\.js$/; // không đụng tới nhà cửa cây cối
export function chuKy() {
  const h = createHash('sha256'), di = p => {
    if (fs.statSync(p).isDirectory())
      for (const f of fs.readdirSync(p).sort()) di(path.join(p, f));
    else if (!BO.test(p))
      h.update(path.relative(GOC, p).replace(/\\/g, '/')).update(fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n'));
  };
  for (const n of NGUON) di(path.join(GOC, n));
  return h.digest('hex').slice(0, 16);
}

// Bảng tệp cho tools/build.mjs; bản dựng sẵn thiếu hoặc đã cũ thì trả về null
export function docXa() {
  if (process.argv.includes('--no-village')) return null;
  const b = fs.existsSync(BANG) && JSON.parse(fs.readFileSync(BANG, 'utf8'));
  if (b && b.ky === chuKy() && Object.values(b.tep).every(([u]) => fs.existsSync(path.join(CONG_KHAI, u)))) return b.tep;
  console.warn('CHÚ Ý: chưa có xã dựng sẵn hoặc nó đã cũ so với mã cảnh, trang web sẽ tự dựng xã (chờ lâu). Chạy: npm run bake');
  return null;
}

// Tệp nằm trên đĩa đã nén sẵn mức chặt nhất; server/index.mjs gửi nguyên, trình duyệt tự mở
const nen = b => promisify(zlib.brotliCompress)(b, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length}});

async function chay() {
  const {default: esbuild} = await import('esbuild'), {mo} = await import('./tests/browser.mjs');
  const node = (...q) => execFileSync(process.execPath, q, {cwd: GOC, stdio: 'inherit'});
  node('tools/build.mjs', '--online', '--no-village');
  const xuat = esbuild.buildSync({entryPoints: [path.join(GOC, 'src/village/baked/export.js')], bundle: true, format: 'iife', write: false}).outputFiles[0].text;
  const DA_NEN = /\.(js|json|hero|model)$/; // build.mjs nén sẵn
  const LOAI = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp'};
  const may = http.createServer((q, r) => {
    const f = path.join(CONG_KHAI, q.url === '/' ? 'index.html' : path.normalize(q.url.split('?')[0]));
    if (!f.startsWith(CONG_KHAI) || !fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, {'content-type': LOAI[path.extname(f)] || 'application/octet-stream', ...(DA_NEN.test(f) && {'content-encoding': 'br'})}).end(fs.readFileSync(f));
  });
  await new Promise(r => may.listen(0, '127.0.0.1', r));
  const b = await mo(320, 180);
  try {
    const p = await b.tab(), t0 = Date.now();
    await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: xuat});
    await p.goi('Page.navigate', {url: `http://127.0.0.1:${may.address().port}/`});
    for (let i = 0; ; i++) {
      await new Promise(r => setTimeout(r, 300));
      const r = await p.chay('({x: !!window.XUAT?.tep, l: window.LOI || []})').catch(() => ({l: []}));
      if (r.l.length) throw Error(r.l.join('\n'));
      if (r.x) break;
      if (i > 600) throw Error('Quá 3 phút chưa dựng xong xã');
    }
    const tep = {}, viec = [];
    let nang = 0;
    fs.mkdirSync(KHO, {recursive: true});
    const TEN = await p.chay('XUAT.tep');
    for (const t of TEN) {
      // lấy từng khúc: WebSocket của Node 20 treo khi nhận một gói vài MB
      const dai = await p.chay(`XUAT.lay(${JSON.stringify(t)}).then(s => (window.KHUC = s).length)`), KH = 1 << 18;
      let chu = '';
      for (let i = 0; i < dai; i += KH) chu += await p.chay(`KHUC.slice(${i}, ${i + KH})`);
      const tho = Buffer.from(chu, 'base64');
      viec.push(nen(tho));
    }
    for (const [i, t] of TEN.entries()) {
      const than = await viec[i];
      const f = `${t.replace(/[^a-z]/g, '')}-${createHash('sha256').update(than).digest('hex').slice(0, 10)}.chunk`;
      fs.writeFileSync(path.join(KHO, f), than);
      tep[t] = ['/t/' + f, than.length];
      nang += than.length;
    }
    const giu = new Set(Object.values(tep).map(q => path.basename(q[0])));
    for (const f of fs.readdirSync(KHO)) // bản dựng sẵn cũ
      if (/^[a-z]+-[0-9a-f]{10}\.chunk$/.test(f) && !giu.has(f)) fs.unlinkSync(path.join(KHO, f));
    fs.writeFileSync(BANG, JSON.stringify({ky: chuKy(), tep}, null, 1) + '\n');
    console.log(`Đã dựng sẵn xã: ${giu.size} tệp, ${(nang / 1e6).toFixed(2)} MB, ${Math.round((Date.now() - t0) / 1000)} giây`);
    const nhom = {};
    for (const t in tep) { const k = t.replace(/[^a-z]/g, ''); nhom[k] = (nhom[k] || 0) + tep[t][1]; }
    console.log(Object.entries(nhom).map(([k, v]) => `${k} ${(v / 1e6).toFixed(2)}`).join(', '), 'MB');
  } finally {
    await b.dong();
    may.close();
  }
  node('tools/build.mjs', '--online');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await chay();
