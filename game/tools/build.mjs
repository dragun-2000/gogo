// Dựng game thành một tệp duy nhất: ../game.html (mở là chơi, không cần mạng).
//   node tools/build.mjs              dựng một lần
//   node tools/build.mjs --watch   tự dựng lại mỗi khi sửa tệp trong src
//   node tools/build.mjs --readable     không nén mã, để dò lỗi
//   node tools/build.mjs --out=TỆP     ghi ra chỗ khác
//   node tools/build.mjs --online       dựng bản chơi chung: server/public/index.html và các tệp nhỏ trong server/public/t
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import zlib from 'node:zlib';
import esbuild from 'esbuild';
import {ANH_HUNG} from '../src/data/heroes.js';
import {docXa} from './bake-village.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (...p) => path.join(GOC, 'src', ...p);
const doc = (...p) => fs.readFileSync(src(...p), 'utf8');
// tệp của anh hùng đặt theo tên tiếng Anh, trong game thì tìm theo mã: [mã, tệp]
const TEP_ANH_HUNG = ANH_HUNG.map(q => [q.id, q.ten.toLowerCase() + '.json']).sort((a, b) => a[0] < b[0] ? -1 : 1);
const NEN_SAN = /\.(js|json|hero|model)$/; // máy chủ biết các đuôi này đã nén: server/index.mjs
const co = ten => process.argv.includes('--' + ten);
const ra = path.resolve(process.argv.find(a => a.startsWith('--out='))?.slice(6) || (co('online') ? path.join(GOC, 'server', 'public', 'index.html') : path.join(GOC, '..', 'game.html')));

// "</script" nằm trong mã sẽ làm trình duyệt đóng thẻ sớm
const the = ma => `<script>${ma.replace(/<\/script/g, '<\\/script')}</script>`;

const thay = (s, dau, moi) => {
  if (s.split(dau).length !== 2) throw Error(`page.html phải có đúng một chỗ ${dau}`);
  return s.replace(dau, () => moi);
};

function dungMot() {
  const t = performance.now();
  const goi = tep => esbuild.buildSync({
    entryPoints: [src(...tep)],
    bundle: true,
    minify: !co('readable'),
    format: 'iife',
    target: 'es2022',
    write: false,
    loader: {'.webp': 'dataurl', '.model': 'dataurl'},
    logLevel: 'warning',
  }).outputFiles[0].text;
  const ma = goi(['main.js']);

  const anhHung = [...TEP_ANH_HUNG, ['motions', 'motions.json']].sort((a, b) => a[0] < b[0] ? -1 : 1)
    .map(([id, f]) => `HEROES[${JSON.stringify(id)}]=${doc('models', 'heroes', f)}`);
  // mỗi khối dữ liệu một thẻ, giữa các thẻ có mốc báo cho màn tải biết đã về được bao nhiêu
  const khoi = ['window.HEROES={}', ...anhHung,
    `window.DATA=${doc('data', 'stage-1.json')}`,
    `window.DATA2=${doc('data', 'stage-2.json')}`,
    `window.DATA3=${doc('data', 'stage-3.json')}`,
    ma
  ], nang = khoi.map(k => zlib.gzipSync(k, {level: 1}).length), tong = nang.reduce((a, b) => a + b);
  let da = 0;
  const cacThe = khoi.map((k, i) => {
    da += nang[i];
    return the(i == khoi.length - 1 ? 'TAI.tep(1);' + k : k) + (i < khoi.length - 1 ? the(`TAI.tep(${(da / tong).toFixed(3)})`) : '');
  }).join('');

  let trang = doc('ui', 'page.html');
  trang = thay(trang, '/*KIEU*/', '\n' + doc('ui', 'style.css') + doc('ui', 'home', 'style.css'));
  trang = thay(trang, '<!--MA-->', cacThe);
  trang = thay(trang, '<!--BAN-->', 'mot');
  trang = thay(trang, '<!--APP-->', '');
  trang = thay(trang, '<!--TAI-->', the(goi(['ui', 'loading', 'index.js'])));
  fs.mkdirSync(path.dirname(ra), {recursive: true});
  fs.writeFileSync(ra, trang);
  console.log(`Đã dựng ${ra}: ${(Buffer.byteLength(trang) / 1e6).toFixed(2)} MB, ${Math.round(performance.now() - t)} ms`);
}

// Bản web: trang vỏ nhỏ để màn tải hiện ngay, mọi thứ khác là tệp riêng trong t/, tên có mã nội dung.
// Trang nào chỉ tải thứ trang đó cần, xem src/ui/loading/assets.js.
function dungMang() {
  const t = performance.now(), goc = path.dirname(ra), kho = path.join(goc, 't'), dung_ = new Set();
  fs.mkdirSync(kho, {recursive: true});
  // Tệp nặng nén sẵn mức chặt nhất ngay lúc dựng, như tệp xã: máy chủ miễn phí yếu, vừa thức dậy không phải nén lại.
  // Tên mang mã của nội dung chưa nén nên chỉ nén lại khi nội dung đổi. Chữ b trong tên: tệp trên đĩa đã nén
  const luu = (f, b) => {
    if (!fs.existsSync(path.join(kho, f)))
      fs.writeFileSync(path.join(kho, f), NEN_SAN.test(f) ? zlib.brotliCompressSync(b, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 22, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length}}) : b);
  };
  const ghi = (ten, duoi, b) => {
    b = Buffer.from(b);
    const f = `${ten}-${NEN_SAN.test('.' + duoi) ? 'b' : ''}${createHash('sha256').update(b).digest('hex').slice(0, NEN_SAN.test('.' + duoi) ? 9 : 10)}.${duoi}`;
    luu(f, b);
    dung_.add(f);
    return ['/t/' + f, b.length];
  };
  const goi = (...tep) => {
    const {outputFiles} = esbuild.buildSync({
      entryPoints: [src(...tep)],
      bundle: true,
      minify: !co('readable'),
      format: 'iife',
      target: 'es2022',
      write: false,
      outdir: goc,
      loader: {'.webp': 'file', '.model': 'file'},
      assetNames: 't/[name]-b[hash]',
      publicPath: '/',
      logLevel: 'warning',
    });
    for (const f of outputFiles)
      if (/\.(webp|model)$/.test(f.path)) {
        dung_.add(path.basename(f.path));
        luu(path.basename(f.path), f.contents);
      }
    return outputFiles.find(f => f.path.endsWith('.js')).text;
  };
  const gon = f => JSON.stringify(JSON.parse(f)); // bỏ khoảng trắng thừa nếu có
  const data = {motions: ghi('motions', 'json', gon(doc('models', 'heroes', 'motions.json')))}, hero = {};
  for (const k of ['stage-1', 'stage-2', 'stage-3', 'village'])
    data[k] = ghi(k, 'json', gon(doc('data', k + '.json')));
  for (const [id, f] of TEP_ANH_HUNG)
    hero[id] = ghi(f.slice(0, -5), 'hero', dongHero(JSON.parse(doc('models', 'heroes', f))));
  const [ma] = ghi('main', 'js', goi('main-online.js')), xa = docXa(); // xã dựng sẵn

  // tệp nhạc được phép dùng, nếu có: tên tệp là tên bài (src/village/music)
  const nhac = !fs.existsSync(src('music')) ? [] : fs.readdirSync(src('music')).filter(f => /\.(mp3|ogg|m4a)$/i.test(f))
    .map(f => [path.parse(f).name, ghi('nhac', path.extname(f).slice(1).toLowerCase(), fs.readFileSync(src('music', f)))[0]]);

  let trang = doc('ui', 'page.html');
  trang = thay(trang, '/*KIEU*/', '\n' + doc('ui', 'style.css') + doc('network', 'lobby.css'));
  trang = thay(trang, '<!--MA-->', doc('network', 'lobby.html') + `<script defer src="${ma}" onerror="TAI.hong(Error('Không tải được mã game'))"></script>`);
  trang = thay(trang, '<!--BAN-->', 'mang');
  trang = thay(trang, '<!--APP-->', khaiBaoApp(ghi));
  trang = thay(trang, '<!--TAI-->', the(`window.BANG=${JSON.stringify({data, hero, ...(xa && {xa}), ...(nhac.length && {nhac})})};` + goi('ui', 'loading', 'online.js')));
  // bản dựng cũ: chỉ dọn tệp đúng kiểu tên của mình
  for (const q of Object.values(xa || {}))
    dung_.add(path.basename(q[0]));
  for (const f of fs.readdirSync(kho))
    if (!dung_.has(f) && /^[\w-]+-[0-9a-zA-Z]{8,10}\.(js|json|hero|webp|png|webmanifest|model|mp3|ogg|m4a)$/.test(f))
      fs.unlinkSync(path.join(kho, f));
  fs.writeFileSync(ra, trang);
  const nang = [...dung_].reduce((s, f) => s + fs.statSync(path.join(kho, f)).size, 0);
  console.log(`Đã dựng ${ra}: ${(Buffer.byteLength(trang) / 1e3).toFixed(0)} KB và ${dung_.size} tệp (${(nang / 1e6).toFixed(2)} MB), ${Math.round(performance.now() - t)} ms`);
}

// Khai báo để điện thoại thêm game vào màn hình chính và mở ra như app, không có thanh địa chỉ.
// `id` là tên của app đối với máy người chơi: đổi thì máy coi là app khác.
function khaiBaoApp(ghi) {
  const hinh = c => ghi('icon-' + c, 'png', fs.readFileSync(src('ui', 'app', `icon-${c}.png`)))[0], mau = '#1b110c';
  const [bao] = ghi('app', 'webmanifest', JSON.stringify({
    id: '/', name: 'Lạc Hồng', short_name: 'Lạc Hồng', lang: 'vi', start_url: '/', scope: '/',
    display: 'fullscreen', orientation: 'any', background_color: mau, theme_color: mau,
    icons: [192, 512].flatMap(c => ['any', 'maskable'].map(purpose => ({src: hinh(c), sizes: `${c}x${c}`, type: 'image/png', purpose})))
  }));
  // các thẻ sau dành cho iPhone; black-translucent cho hình tràn lên dưới thanh giờ
  return `<link rel="manifest" href="${bao}"><link rel="icon" type="image/png" href="${hinh(192)}"><link rel="apple-touch-icon" href="${hinh(180)}"><meta name="theme-color" content="${mau}">`
    + '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Lạc Hồng"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">';
}

// Mảng số và ảnh trong tệp anh hùng là chữ base64; gửi qua mạng thì đóng thẳng thành nhị phân:
// [4 byte: dài phần đầu][4 byte trống][phần đầu JSON][các khối]. Mở ở src/ui/loading/assets.js.
function dongHero(d) {
  const khoi = [];
  let n = 0;
  const xep = b => {
    khoi.push(b);
    n += b.length;
    return [n - b.length, b.length];
  };
  const dau = Buffer.from(JSON.stringify(d, (_, v) => {
    if (typeof v != 'string' || v.length < 64)
      return v;
    const anh = /^data:([\w/+]+);base64,/.exec(v);
    if (anh)
      return {$i: [...xep(Buffer.from(v.slice(anh[0].length), 'base64')), anh[1]]};
    return /^[A-Za-z0-9+/]+=*$/.test(v) ? {$b: xep(Buffer.from(v, 'base64'))} : v;
  }));
  const so = Buffer.alloc(8);
  so.writeUInt32LE(dau.length);
  return Buffer.concat([so, dau, ...khoi]);
}

export const dung = () => co('online') ? dungMang() : dungMot();

dung();

if (co('watch')) {
  console.log('Đang theo dõi src. Bấm Ctrl+C để dừng.');
  let hen;
  fs.watch(src(), {recursive: true}, () => {
    clearTimeout(hen);
    hen = setTimeout(() => {
      try { dung(); } catch (e) { console.error(e.message); }
    }, 150);
  });
}
