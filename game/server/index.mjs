// Máy chủ chơi chung: phát trang game và giữ một phòng 14 người.
//   node server/index.mjs            mở ở cổng 8090
//   CONG=9000 node server/index.mjs  mở ở cổng khác
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import zlib from 'node:zlib';
import {DT} from '../src/network/protocol.js';
import {Phong} from './room.js';
import {batTay} from './ws.mjs';

const CONG = +(process.env.CONG || process.env.PORT || 8090);
const TRANG = fileURLToPath(new URL('./public/index.html', import.meta.url));
const NOI_TOI_DA = 60; // cả người đang xem lẫn đang chơi
const TIN_MOI_GIAY = 120;

if (!fs.existsSync(TRANG)) {
  console.error('Chưa dựng trang chơi chung. Chạy: npm run build');
  process.exit(1);
}
const html = fs.readFileSync(TRANG);
const nen = {
  br: zlib.brotliCompressSync(html, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_LGWIN]: 24}}),
  gzip: zlib.gzipSync(html, {level: 9})
};
const etag = '"' + createHash('sha1').update(html).digest('base64url') + '"';

const phong = new Phong();
const noiDang = new Set();
const do_ = {ms: 0, nhip: 0, tre: 0};

const may = http.createServer((req, res) => {
  const duong = (req.url || '/').split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  if (duong === '/tinh-trang') {
    res.writeHead(200, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'});
    res.end(JSON.stringify({
      pha: phong.pha, dangNoi: noiDang.size, nguoi: phong.ghe.filter(g => g?.noi).length,
      msMoiNhip: +(do_.nhip ? do_.ms / do_.nhip : 0).toFixed(3), treNhatMs: Math.round(do_.tre), ramMB: Math.round(process.memoryUsage().rss / 1e6)
    }));
    return;
  }
  if (duong !== '/') { res.writeHead(404, {'content-type': 'text/plain; charset=utf-8'}).end('Không có trang này'); return; }
  const dau = {'content-type': 'text/html; charset=utf-8', etag, 'cache-control': 'no-cache', vary: 'accept-encoding', 'x-content-type-options': 'nosniff'};
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, dau).end(); return; }
  const nhan = String(req.headers['accept-encoding'] || ''), k = /\bbr\b/.test(nhan) ? 'br' : /\bgzip\b/.test(nhan) ? 'gzip' : '';
  const than = k ? nen[k] : html;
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
  let g = null, dem = 0, giay = 0;
  noi.khiTin = (d, nhi) => {
    const s = Math.floor(performance.now() / 1000);
    if (s !== giay) { giay = s; dem = 0; }
    if (++dem > TIN_MOI_GIAY) return noi.dong(1008);
    if (nhi) { if (g) phong.bam(g, d); return; }
    let x;
    try { x = JSON.parse(d.toString()); } catch { return noi.dong(1003); }
    if (!x || typeof x != 'object') return noi.dong(1003);
    if (x.k === 'vao') {
      if (g) return;
      g = phong.vao(noi, x);
      if (!g) noi.chu({k: 'day'});
    } else if (g) phong.lenh(g, x);
  };
  noi.khiDong = () => {
    noiDang.delete(noi);
    if (g) phong.ra(g, noi);
  };
});

setInterval(() => { for (const n of noiDang) n.hoi(); }, 10000);
setInterval(() => phong.canh(), 200);

// Vòng lặp trận: đồng hồ hệ thống không đều nên chạy bù cho đủ 50 nhịp mỗi giây
let ke = performance.now();
setInterval(() => {
  const nay = performance.now();
  if (phong.pha !== 'dua') { ke = nay; return; }
  do_.tre = Math.max(do_.tre * .999, nay - ke);
  if (nay - ke > 1000) ke = nay - 1000; // máy vừa ngủ dậy
  while (ke <= nay && phong.pha === 'dua') {
    const t = performance.now();
    phong.buoc();
    do_.ms += performance.now() - t;
    do_.nhip++;
    ke += DT * 1000;
  }
}, 5);

may.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Cổng ${CONG} đang có chương trình khác dùng. Chọn cổng khác: đặt biến CONG.` : e.message);
  process.exit(1);
});
may.listen(CONG, () => {
  const {port} = may.address();
  console.log(`Chơi chung đang mở:\n  Máy này:      http://localhost:${port}`);
  for (const L of Object.values(os.networkInterfaces()))
    for (const q of L) if (q.family === 'IPv4' && !q.internal) console.log(`  Cùng mạng:    http://${q.address}:${port}`);
});
