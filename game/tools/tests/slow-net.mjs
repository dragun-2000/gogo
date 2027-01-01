// Đặt globalThis.CK = cookie của người sắp nối thì đường dây mở ra sau đó mang tài khoản của người ấy.
// Đường truyền chậm và rung cho các bài thử chơi mạng, giữ đúng thứ tự như thật. Thay WebSocket của Node; dem.ve: số byte đã nhận, DAY: mọi đường dây đã mở, theo thứ tự
globalThis.addEventListener ??= () => {}; // connection.js nghe lúc rời trang, hỏi trang có đang ẩn không
globalThis.document ??= {hidden: false};
export const DAY = [], dem = {ve: 0};
export function mangCham(TRE, RUNG) {
  const That = globalThis.WebSocket;
  globalThis.WebSocket = class {
    constructor(u) {
      DAY.push(this);
      const w = this.w = new That(u, globalThis.CK ? {headers: {cookie: globalThis.CK}} : undefined), hang = f => { let ke = 0; const doi = []; return x => { ke = Math.max(ke, performance.now() + TRE + Math.random() * RUNG); doi.push(x); setTimeout(() => f(doi.shift()), ke - performance.now()); }; }; // hẹn giờ có thể tới lộn, nên luôn lấy tin gửi trước
      w.binaryType = 'arraybuffer';
      this.di = hang(x => w.readyState == 1 && w.send(x));
      const ve = hang(e => this.onmessage?.(e));
      w.onopen = () => this.onopen?.();
      w.onmessage = e => { dem.ve += e.data.byteLength ?? Buffer.byteLength(e.data); ve(e); };
      w.onclose = e => this.onclose?.(e);
    }
    get readyState() { return this.w.readyState; }
    send(x) { this.di(x); }
    close() { this.w.close(); }
  };
}
