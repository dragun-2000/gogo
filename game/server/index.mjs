// Máy chủ chơi chung: phát trang game, giữ xã chung, phòng đua (world.js) bốn phòng Shoot và bốn phòng Loạn 12 Linh Thú (shooter-lobby.js).
//   node server/index.mjs            mở ở cổng 8090
//   PORT=9000 node server/index.mjs  mở ở cổng khác
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {Readable, pipeline} from 'node:stream';
import zlib from 'node:zlib';
import {DT} from '../src/network/protocol.js';
import {TheGioi} from './world.js';
import {dungKhu} from './shooter-map.js';
import {SanhBan} from './shooter-lobby.js';
import {PhongThu} from './spirit-room.js';
import {MA_PHONG as MA_THU, PB_CON} from '../src/nem-con/net-protocol.js';
import {batTay} from './ws.mjs';

const CONG = +(process.env.PORT || 8090);
const TRANG = fileURLToPath(new URL('./public/index.html', import.meta.url));
const NOI_TOI_DA = 240; // cả người đang xem lẫn đang chơi
const TIN_MOI_GIAY = 120;

if (!fs.existsSync(TRANG)) {
  console.error('Chưa dựng trang chơi chung. Chạy: npm run build');
  process.exit(1);
}
// Trang vỏ luôn hỏi lại máy chủ. Tệp trong t/ có mã nội dung trong tên nên trình duyệt giữ mãi, khỏi hỏi.
// Đọc hết vào bộ nhớ lúc mở: dựng lại game giữa chừng thì người đang chơi vẫn lấy được tệp của bản họ đang chạy.
const LOAI = {html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', hero: 'application/octet-stream', model: 'application/octet-stream', webp: 'image/webp', png: 'image/png', webmanifest: 'application/manifest+json', chunk: 'application/octet-stream', mp3: 'audio/mpeg', ogg: 'audio/ogg', m4a: 'audio/mp4'};
const doc = tep => {
  const than = fs.readFileSync(tep), duoi = path.extname(tep).slice(1);
  return {than, loai: LOAI[duoi], etag: '"' + createHash('sha1').update(than).digest('base64url') + '"', nen: duoi != 'webp' && duoi != 'png', br: /^(chunk|js|json|hero|model)$/.test(duoi) ? than : null}; // nén sẵn lúc dựng: tools/build.mjs
};
const TEP = new Map([['/', doc(TRANG)]]), KHO = path.join(path.dirname(TRANG), 't');
for (const f of fs.existsSync(KHO) ? fs.readdirSync(KHO) : [])
  if (LOAI[path.extname(f).slice(1)])
    TEP.set('/t/' + f, doc(path.join(KHO, f)));

// Nén chặt từng tệp ở luồng phụ sau khi đã mở cổng. Tệp nào chưa xong mà có người hỏi thì tạm phát bản gzip.
const nenBr = promisify(zlib.brotliCompress);
const nenDan = async () => {
  for (const tep of TEP.values())
    if (tep.nen && !tep.br)
      tep.br = await nenBr(tep.than, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_LGWIN]: 22}});
};

const tg = new TheGioi();
const khuBan = dungKhu(), sb = khuBan && new SanhBan({ban: khuBan}), st = khuBan && new SanhBan({ban: khuBan, Phong: PhongThu, cacMa: MA_THU, pb: PB_CON});
if (!sb) console.warn('Trang này không có xã dựng sẵn nên không mở phòng bắn súng. Chạy: npm run bake');
const noiDang = new Set();
const do_ = {ms: 0, nhip: 0, tre: 0}, doBan = {ms: 0, nhip: 0, tre: 0}, doThu = {ms: 0, nhip: 0, tre: 0};

// phần trăm một nhân máy đã dùng kể từ lần hỏi trước
let cpuCu = process.cpuUsage(), cpuLuc = performance.now();
const phanTram = () => {
  const d = process.cpuUsage(cpuCu), nay = performance.now(), k = (d.user + d.system) / 10 / (nay - cpuLuc);
  cpuCu = process.cpuUsage();
  cpuLuc = nay;
  return k;
};

const tinhTrang = (s, d) => s && {tim: s.tim.length, phong: s.phong.map(p => ({ma: p.ma, so: p.nguoi.length, pha: p.pha})), msMoiNhip: +(d.nhip ? d.ms / d.nhip : 0).toFixed(3), treNhatMs: Math.round(d.tre)};

const may = http.createServer((req, res) => {
  const duong = (req.url || '/').split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  if (duong === '/status' || duong === '/tinh-trang') {
    res.writeHead(200, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*'}); // game.html mở từ máy cũng đọc được số người
    res.end(JSON.stringify({
      dangNoi: noiDang.size, trongXa: tg.trongXa.length, xemTet: tg.tet.ng.size, pha: tg.phong.pha, trongPhong: tg.phong.nguoi.length, man: tg.phong.man,
      msMoiNhip: +(do_.nhip ? do_.ms / do_.nhip : 0).toFixed(3), treNhatMs: Math.round(do_.tre), ramMB: Math.round(process.memoryUsage().rss / 1e6), cpu: +phanTram().toFixed(1),
      ban: tinhTrang(sb, doBan), thu: tinhTrang(st, doThu)
    }));
    return;
  }
  const tep = TEP.get(duong);
  if (!tep) { res.writeHead(404, {'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store'}).end('Không có trang này'); return; }
  const dau = {
    'content-type': tep.loai, etag: tep.etag, vary: 'accept-encoding', 'x-content-type-options': 'nosniff',
    'cache-control': duong === '/' ? 'no-cache' : 'public, max-age=31536000, immutable'
  };
  if (req.headers['if-none-match'] === tep.etag) { res.writeHead(304, dau).end(); return; }
  const nhan = String(req.headers['accept-encoding'] || ''), k = !tep.nen ? '' : tep.br && /\bbr\b/.test(nhan) ? 'br' : /\bgzip\b/.test(nhan) ? 'gzip' : '';
  if (tep.br === tep.than && k !== 'br') { // tệp nằm sẵn dạng brotli; máy hiếm hoi không mở được thì đổi dần dần, không giữ lại
    res.writeHead(200, {...dau, ...(k && {'content-encoding': k})});
    if (req.method === 'HEAD') { res.end(); return; }
    pipeline(k ? [Readable.from([tep.than]), zlib.createBrotliDecompress(), zlib.createGzip({level: 6}), res] : [Readable.from([tep.than]), zlib.createBrotliDecompress(), res], () => {});
    return;
  }
  if (k === 'gzip')
    tep.gzip ??= zlib.gzipSync(tep.than, {level: 6});
  const than = k ? tep[k] : tep.than;
  res.writeHead(200, {...dau, ...(k && {'content-encoding': k}), 'content-length': than.length});
  res.end(req.method === 'HEAD' ? undefined : than);
});

may.on('upgrade', (req, socket, dau) => {
  socket.on('error', () => {});
  if ((req.url || '').split('?')[0] !== '/noi' || noiDang.size >= NOI_TOI_DA) {
    socket.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');
    return;
  }
  const noi = batTay(req, socket, dau);
  if (!noi) return;
  noiDang.add(noi);
  let g = null, nha = tg, dem = 0, giay = 0; // nha: xã và phòng đua, hay sảnh bắn súng, tùy lời chào
  noi.khiTin = (d, nhi) => {
    const s = Math.floor(performance.now() / 1000);
    if (s !== giay) { giay = s; dem = 0; }
    if (++dem > TIN_MOI_GIAY) return noi.dong(1008);
    if (nhi) { if (g) nha.nhi(g, d); return; }
    let x;
    try { x = JSON.parse(d.toString()); } catch { return noi.dong(1003); }
    if (!x || typeof x != 'object') return noi.dong(1003);
    if (x.k === 'vao') {
      if (g) return;
      if (x.ban || x.con) {
        if (!sb) return noi.dong(1011);
        nha = x.con ? st : sb;
      }
      g = nha.vao(noi, x);
    } else if (g) nha.lenh(g, x);
  };
  noi.khiDong = () => {
    noiDang.delete(noi);
    if (g) nha.matMang(g, noi);
  };
});

setInterval(() => { for (const n of noiDang) n.hoi(); }, 10000);
setInterval(() => { tg.canh(); sb?.canh(); st?.canh(); }, 200);
setInterval(() => tg.guiCho(), 100);

// Vòng lặp trận: đồng hồ hệ thống không đều nên chạy bù cho đủ 50 nhịp mỗi giây
const chayTran = (dang, buoc, so) => {
  let ke = performance.now();
  setInterval(() => {
    const nay = performance.now();
    if (!dang()) { ke = nay; return; }
    so.tre = Math.max(so.tre * .999, nay - ke);
    if (nay - ke > 1000) ke = nay - 1000; // máy vừa ngủ dậy
    while (ke <= nay && dang()) {
      const t = performance.now();
      buoc();
      so.ms += performance.now() - t;
      so.nhip++;
      ke += DT * 1000;
    }
  }, 5);
};
chayTran(() => tg.phong.pha === 'dua', () => tg.phong.buoc(), do_);
if (sb) chayTran(() => sb.dangDanh, () => sb.buoc(), doBan);
if (st) chayTran(() => st.dangDanh, () => st.buoc(), doThu);

may.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Cổng ${CONG} đang có chương trình khác dùng. Chọn cổng khác: đặt biến CONG.` : e.message);
  process.exit(1);
});
may.listen(CONG, () => {
  nenDan();
  const {port} = may.address();
  console.log(`Chơi chung đang mở:\n  Máy này:      http://localhost:${port}`);
  for (const L of Object.values(os.networkInterfaces()))
    for (const q of L) if (q.family === 'IPv4' && !q.internal) console.log(`  Cùng mạng:    http://${q.address}:${port}`);
});
