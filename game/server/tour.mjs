// Máy chủ của bản công khai an toàn, index.mjs mở khi có CHI_THAM_QUAN=1: chỉ phát trang tham quan xã một mình và trang thông tin.
// Chỉ phát đúng những tệp bản tham quan dùng (public/tour.json), nên mã và hình của các trò chơi cũng không lấy được từ đây.
import fs from 'node:fs';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {khoTep} from './files.mjs';

const CONG = +(process.env.PORT || 8090), o = f => fileURLToPath(new URL(f, import.meta.url));
if (!fs.existsSync(o('./public/tour.html'))) {
  console.error('Chưa dựng trang tham quan. Chạy: npm run build');
  process.exit(1);
}
const sach = t => String(t || '').trim().replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ten = sach(process.env.LIEN_HE_TEN), thu = sach(process.env.LIEN_HE_EMAIL);
if (!ten || !thu)
  console.warn('CHÚ Ý: chưa điền LIEN_HE_TEN và LIEN_HE_EMAIL trong game/.env, trang Thông tin chưa có người chịu trách nhiệm. Điền rồi mới mở công khai.');
const thongTin = fs.readFileSync(o('./info.html'), 'utf8')
  .replaceAll('{{TEN}}', () => ten || 'Chưa điền')
  .replaceAll('{{THU}}', () => thu ? `<a href="mailto:${thu}">${thu}</a>` : 'Chưa điền');

const phat = khoTep(o('./public/tour.html'), {
  chi: JSON.parse(fs.readFileSync(o('./public/tour.json'), 'utf8')),
  trang: {'/thong-tin': thongTin},
  // trình duyệt tự chặn mọi kết nối ra trang khác: đúng như lời hứa ở trang Thông tin
  dauThem: {
    'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'",
    'referrer-policy': 'no-referrer'
  }
});

const may = http.createServer((req, res) => {
  const duong = (req.url || '/').split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  if (duong === '/status') {
    res.writeHead(200, {'content-type': 'application/json', 'cache-control': 'no-store'}).end('{"che":"tham-quan"}');
    return;
  }
  phat.tra(req, res, duong);
});
may.on('upgrade', (req, socket) => {
  socket.on('error', () => {});
  socket.end('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n');
});
may.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Cổng ${CONG} đang có chương trình khác dùng. Chọn cổng khác: đặt biến PORT.` : e.message);
  process.exit(1);
});
may.listen(CONG, () => {
  phat.nenDan();
  console.log(`Bản công khai: chỉ tham quan, không tài khoản, không chat, không trò chơi.\n  Máy này: http://localhost:${may.address().port}`);
});
