// Máy chủ của bản công khai an toàn, index.mjs mở khi có CHI_THAM_QUAN=1: chỉ phát trang tham quan xã một mình và trang thông tin (tour-page.mjs).
// Ở chế độ này không có trang quản trị, muốn mở lại trò chơi thì phải sửa .env trên máy chủ.
import http from 'node:http';
import {nhacLienHe, TRANG_THAI, trangThamQuan} from './tour-page.mjs';

const CONG = +(process.env.PORT || 8090), phat = trangThamQuan();
nhacLienHe();

const may = http.createServer((req, res) => {
  const duong = (req.url || '/').split('?')[0];
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  if (duong === '/status') {
    res.writeHead(200, {'content-type': 'application/json', 'cache-control': 'no-store'}).end(TRANG_THAI);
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
