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
import {promisify} from 'node:util';
import zlib from 'node:zlib';
import esbuild from 'esbuild';
import {ANH_HUNG} from '../src/data/heroes.js';
import {docXa} from './bake-village.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nenChat = promisify(zlib.brotliCompress);
const src = (...p) => path.join(GOC, 'src', ...p);
const doc = (...p) => fs.readFileSync(src(...p), 'utf8');
// tệp của anh hùng đặt theo tên tiếng Anh, trong game thì tìm theo mã: [mã, tệp]
const TEP_ANH_HUNG = ANH_HUNG.map(q => [q.id, q.ten.toLowerCase() + '.json']).sort((a, b) => a[0] < b[0] ? -1 : 1);
const NEN_SAN = /\.(js|json|hero|model)$/; // máy chủ biết các đuôi này đã nén: server/index.mjs
const HINH_TRO = /^(shooter|nem-con|race|tic-tac-toe|classroom|tet)[-.]/; // ảnh bìa các trò trong màn tải chung: bản tham quan không phát
const co = ten => process.argv.includes('--' + ten);
const ra = path.resolve(process.argv.find(a => a.startsWith('--out='))?.slice(6) || (co('online') ? path.join(GOC, 'server', 'public', 'index.html') : path.join(GOC, '..', 'game.html')));

// Mã của bản web, mỗi chế độ một gói: [khóa trong window.BANG.ma, tên tệp ra, điểm bắt đầu trong src]. ui/loading/online.js chọn đúng gói
const GOI_MA = [
  ['xa', 'village', 'main-village.js'],
  ['tet', 'village-festival', 'main-village-festival.js'],
  ['dua', 'race', 'main-race.js'],
  ['ban', 'shooter', 'main-shooter.js'],
  ['con', 'nem-con', 'main-nem-con.js'],
  ['hoc', 'learn', 'main-learn.js'],
  ['xo', 'tic-tac-toe', 'main-tic-tac-toe.js'],
  ['xh', 'social', 'social', 'index.js'], // đăng nhập, danh sách online, chat: mọi trang đều tải, sau cùng
  ['bake', 'bake', 'main-bake.js'] // chỉ tools/bake-village.mjs mở
];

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
async function dungMang() {
  const t = performance.now(), goc = path.dirname(ra), kho = path.join(goc, 't'), dung_ = new Set(), dangNen = [];
  fs.mkdirSync(kho, {recursive: true});
  // Tệp nặng nén sẵn mức chặt nhất ngay lúc dựng, như tệp xã: máy chủ miễn phí yếu, vừa thức dậy không phải nén lại.
  // Tên mang mã của nội dung chưa nén nên chỉ nén lại khi nội dung đổi. Chữ b trong tên: tệp trên đĩa đã nén
  const luu = (f, b) => {
    const q = path.join(kho, f);
    if (fs.existsSync(q))
      return;
    if (!NEN_SAN.test(f))
      return fs.writeFileSync(q, b);
    // nén nhiều tệp cùng lúc; ghi tên tạm rồi mới đổi tên để lỡ dừng giữa chừng không còn tệp dở
    dangNen.push(nenChat(b, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 22, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length}}).then(n => {
      fs.writeFileSync(q + '.tam', n);
      fs.renameSync(q + '.tam', q);
    }));
  };
  const ghi = (ten, duoi, b) => {
    b = Buffer.from(b);
    const f = `${ten}-${NEN_SAN.test('.' + duoi) ? 'b' : ''}${createHash('sha256').update(b).digest('hex').slice(0, NEN_SAN.test('.' + duoi) ? 9 : 10)}.${duoi}`;
    luu(f, b);
    dung_.add(f);
    return ['/t/' + f, b.length];
  };
  let hinh = []; // hình đi kèm gói vừa dựng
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
    hinh = outputFiles.filter(f => /\.(webp|model)$/.test(f.path)).map(f => path.basename(f.path));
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
  const xa = docXa(); // xã dựng sẵn
  // Không dùng `splitting` để tách phần chung:
  // nó buộc mã chạy kiểu module (nghiêm ngặt), chỗ gán vào thuộc tính chỉ đọc đang bị bỏ qua sẽ thành lỗi, Shoot không mở được
  const ma = {};
  for (const [k, ten, ...tep] of GOI_MA)
    ma[k] = ghi(ten, 'js', goi(...tep))[0];

  let trang = doc('ui', 'page.html');
  trang = thay(trang, '/*KIEU*/', '\n' + doc('ui', 'style.css'));
  trang = thay(trang, '<!--MA-->', ''); // khung riêng của từng chế độ nằm trong gói mã của nó
  trang = thay(trang, '<!--BAN-->', 'mang');
  trang = thay(trang, '<!--APP-->', khaiBaoApp(ghi));
  trang = thay(trang, '<!--TAI-->', the(`window.TAT=/*TAT*/[];window.BANG=${JSON.stringify({ma, data, hero, ...(xa && {xa})})};` + goi('ui', 'loading', 'online.js')));

  // Bản công khai chỉ tham quan (server/tour.mjs): trang vỏ riêng không có khung của trò chơi, và danh sách tệp được phép phát
  const maXa = ghi('tour', 'js', goi('main-tour.js'))[0], dungTq = new Set(hinh);
  const voTq = goi('tour', 'boot.js');
  for (const f of hinh)
    if (!HINH_TRO.test(f))
      dungTq.add(f);
  let tq = doc('ui', 'page.html');
  const dauMenu = tq.indexOf('<div id="menu">'), cuoiMenu = tq.indexOf('<div id="dg"');
  if (dauMenu < 0 || cuoiMenu < dauMenu) throw Error('page.html đã đổi, không tìm thấy khung #menu để bỏ khỏi bản tham quan');
  tq = tq.slice(0, dauMenu) + '<div id="menu" hidden><div id="mtc"></div><div id="anh"></div></div>\n' + tq.slice(cuoiMenu); // xã mượn hai khung này
  tq = thay(tq, '<title>Lạc Hồng</title>', '<title>Xã Thạch Quảng 3D</title><meta name="description" content="Mô hình 3D để dạo ngắm xã Thạch Quảng.">');
  tq = thay(tq, '/*KIEU*/', '\n' + doc('ui', 'style.css'));
  tq = thay(tq, '<!--MA-->', '');
  tq = thay(tq, '<!--BAN-->', 'mang');
  tq = thay(tq, '<!--APP-->', `<link rel="icon" type="image/png" href="${ghi('icon-192', 'png', fs.readFileSync(src('ui', 'app', 'icon-192.png')))[0]}">`);
  tq = thay(tq, '<!--TAI-->', the(`window.BANG=${JSON.stringify({tq: 1, ma: {xa: maXa}, data, hero, ...(xa && {xa})})};` + voTq));
  for (const u of tq.matchAll(/\/t\/([\w.-]+)/g))
    if (!HINH_TRO.test(u[1]))
      dungTq.add(u[1]);
  await Promise.all(dangNen);
  // bản dựng cũ: chỉ dọn tệp đúng kiểu tên của mình
  for (const q of Object.values(xa || {}))
    dung_.add(path.basename(q[0]));
  for (const f of fs.readdirSync(kho))
    if (!dung_.has(f) && /^[\w-]+-[0-9a-zA-Z]{8,10}\.(js|json|hero|webp|png|webmanifest|model|mp3|ogg|m4a)$/.test(f))
      fs.unlinkSync(path.join(kho, f));
  fs.writeFileSync(ra, trang);
  fs.writeFileSync(path.join(goc, 'tour.html'), tq);
  fs.writeFileSync(path.join(goc, 'tour.json'), JSON.stringify([...dungTq].sort()));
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

await dung();

if (co('watch')) {
  console.log('Đang theo dõi src. Bấm Ctrl+C để dừng.');
  let hen;
  fs.watch(src(), {recursive: true}, () => {
    clearTimeout(hen);
    hen = setTimeout(() => {
      Promise.resolve().then(dung).catch(e => console.error(e.message));
    }, 150);
  });
}
