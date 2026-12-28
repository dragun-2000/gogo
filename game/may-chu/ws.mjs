// WebSocket tối giản theo RFC 6455, đủ cho trò chơi này: không nén, không chia mảnh khi gửi.
import {createHash} from 'node:crypto';

const MUOI = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const TOI_DA = 4096; // người chơi chỉ gửi gói bé, lớn hơn là bất thường
const TAC = 256 * 1024; // hàng chờ gửi quá chừng này thì bỏ bớt gói vị trí
const CHET = 2 * 1024 * 1024;

export function batTay(req, socket, dau) {
  const khoa = req.headers['sec-websocket-key'];
  if (req.method !== 'GET' || (req.headers.upgrade || '').toLowerCase() !== 'websocket' || !khoa || req.headers['sec-websocket-version'] !== '13') {
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    return null;
  }
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '
    + createHash('sha1').update(khoa + MUOI).digest('base64') + '\r\n\r\n');
  socket.setNoDelay(true);
  socket.setTimeout(0);
  return new Noi(socket, dau);
}

const khung = (loai, d) => {
  const n = d.length, k = n < 126 ? 2 : n < 65536 ? 4 : 10, b = Buffer.allocUnsafe(k + n);
  b[0] = 0x80 | loai;
  if (k === 2) b[1] = n;
  else if (k === 4) { b[1] = 126; b.writeUInt16BE(n, 2); }
  else { b[1] = 127; b.writeBigUInt64BE(BigInt(n), 2); }
  b.set(d, k);
  return b;
};

class Noi {
  constructor(socket, dau) {
    this.s = socket;
    this.dem = dau?.length ? Buffer.from(dau) : Buffer.alloc(0);
    this.manh = null; // tin nhắn bị chia mảnh
    this.song = true;
    this.mo = true;
    this.khiTin = this.khiDong = () => {};
    socket.on('data', d => {
      this.dem = this.dem.length ? Buffer.concat([this.dem, d]) : d;
      try { this.doc(); } catch { this.dong(1002); }
    });
    socket.on('error', () => this.het());
    socket.on('close', () => this.het());
    socket.on('end', () => this.het());
    if (this.dem.length) setImmediate(() => { try { this.doc(); } catch { this.dong(1002); } });
  }

  doc() {
    while (this.mo && this.dem.length >= 2) {
      const b = this.dem, loai = b[0] & 15, cuoi = b[0] & 0x80;
      let n = b[1] & 127, k = 2;
      if (b[0] & 0x70 || !(b[1] & 0x80)) return this.dong(1002);
      if (n === 126) {
        if (b.length < 4) return;
        n = b.readUInt16BE(2);
        k = 4;
      } else if (n === 127) return this.dong(1009);
      if (n > TOI_DA || loai > 7 && (n > 125 || !cuoi)) return this.dong(1009);
      if (b.length < k + 4 + n) return;
      const d = Buffer.allocUnsafe(n);
      for (let i = 0; i < n; i++) d[i] = b[k + 4 + i] ^ b[k + (i & 3)];
      this.dem = b.subarray(k + 4 + n);
      this.song = true;
      if (loai === 8) return this.dong(1000);
      if (loai === 9) this.ghi(khung(10, d));
      else if (loai === 1 || loai === 2) {
        if (this.manh) return this.dong(1002);
        if (cuoi) this.khiTin(d, loai === 2);
        else this.manh = {loai, d};
      } else if (loai === 0) {
        if (!this.manh || this.manh.d.length + n > TOI_DA) return this.dong(1009);
        this.manh.d = Buffer.concat([this.manh.d, d]);
        if (cuoi) {
          const m = this.manh;
          this.manh = null;
          this.khiTin(m.d, m.loai === 2);
        }
      } else if (loai !== 10) return this.dong(1002);
    }
  }

  ghi(b) {
    if (!this.mo) return;
    if (this.s.writableLength > CHET) return this.het();
    this.s.write(b);
  }
  chu(x) { this.ghi(khung(1, Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)))); }
  // gói vị trí: mạng đang tắc thì bỏ, gói sau sẽ thay
  nhi(b) { if (this.s.writableLength < TAC) this.ghi(khung(2, b)); }
  hoi() {
    if (!this.song) return this.het();
    this.song = false;
    this.ghi(khung(9, Buffer.alloc(0)));
  }
  dong(ma) {
    if (!this.mo) return;
    const b = Buffer.alloc(2);
    b.writeUInt16BE(ma);
    this.ghi(khung(8, b));
    this.s.end();
    this.het();
  }
  het() {
    if (!this.mo) return;
    this.mo = false;
    this.s.destroySoon?.();
    this.khiDong();
  }
}
