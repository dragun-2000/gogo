// Đường dây tới máy chủ: tự nối lại khi rớt, đo độ trễ.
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
        mat(e.code);
        if (thoi || e.code === 4001)
          return; // phòng đã được mở ở thẻ khác
        hen = setTimeout(o.mo, Math.min(5000, 500 * 2 ** lanHong++));
      };
    }
  };
  const do_ = () => o.gui({k: 'ping', t: performance.now()});
  setInterval(do_, 2000);
  return o;
}
