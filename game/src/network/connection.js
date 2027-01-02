// Đường dây tới máy chủ: tự nối lại khi rớt, đo độ trễ.
// Mã đóng: 4001 vừa mở ở thẻ khác, 4002 vừa đăng xuất, 4003 chỗ này phải đăng nhập, 4004 người quản trị vừa tắt trò này. Bốn mã này thì không tự nối lại.
export function ketNoi({nhi, chu, mat}) {
  let ws = null, lanHong = 0, hen = 0, thoi = false;
  const L = [];
  const o = {
    tre: 80, // mili giây đi và về, lấy số nhỏ nhất trong các lần đo gần đây
    chaoHoi: () => ({}),
    get dangNoi() { return ws?.readyState === 1; },
    gui(x) { if (ws?.readyState === 1) ws.send(JSON.stringify(x)); },
    nhi(b) { if (ws?.readyState === 1) ws.send(b); },
    thoi() { thoi = true; },
    mo() {
      clearTimeout(hen);
      if (!/^http/.test(location.protocol))
        return mat(); // mở thẳng từ tệp thì không có máy chủ nào để nối
      const w = ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/noi');
      w.binaryType = 'arraybuffer';
      w.onopen = () => {
        lanHong = 0;
        L.length = 0;
        o.gui({k: 'vao', ...o.chaoHoi()});
        do_();
      };
      w.onmessage = e => {
        if (ws !== w)
          return;
        if (typeof e.data != 'string')
          return nhi(e.data);
        const x = JSON.parse(e.data);
        if (x.k == 'pong') {
          L.push(performance.now() - x.t);
          if (L.length > 6)
            L.shift();
          o.tre = Math.min(...L);
          return;
        }
        chu(x);
      };
      w.onclose = e => {
        if (ws !== w)
          return;
        if (e.code == 4004)
          return window.TK?.mat();
        mat(e.code);
        if (thoi || e.code >= 4001 && e.code <= 4003)
          return;
        // cả trăm người cùng rớt thì đừng nối lại cùng một lúc
        hen = setTimeout(o.mo, Math.min(8000, 500 * 2 ** lanHong++) * (.7 + Math.random() * .6));
      };
    },
    // vừa đăng nhập hay đăng xuất: nối lại để máy chủ nhận đúng người
    lai() {
      const cu = ws;
      if (!cu)
        return;
      ws = null;
      cu.close();
      lanHong = 0;
      o.mo();
    }
  };
  // trình duyệt có thể giữ trang cũ trong bộ nhớ khi bấm sang trang khác: ngắt luôn kẻo người đã đi vẫn hiện online
  addEventListener('pagehide', () => ws?.close());
  const do_ = () => o.gui({k: 'ping', t: performance.now()});
  setInterval(() => { if (!document.hidden) do_(); }, 2000);
  return o;
}
