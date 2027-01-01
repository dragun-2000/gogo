// Mở Edge/Chrome chạy ẩn, với đồng hồ và số ngẫu nhiên giả để lần nào chạy cũng ra kết quả y hệt.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const cho = ms => new Promise(r => setTimeout(r, ms));
const TRINH_DUYET = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);

// Chạy trong trang trước mọi mã khác.
const GIA_LAP = `(() => {
  let s = 1;
  Math.random = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.datHat = x => { s = x | 0; };
  // bộ nhớ riêng cho từng trang: game nhớ bộ bẫy của ván trước nên không được dùng chung
  const nho = {'chaybay.dohoa': 'vua', 'chaybay.huongdan': 'tat'}; // lời chỉ dẫn lần đầu chỉ bật trong guide.mjs
  // riêng mã người chơi thì giữ thật, vì đổi bản đồ là tải lại trang
  const that = {lay: Storage.prototype.getItem, dat: Storage.prototype.setItem}, giu = k => /^chaybay\.(ghe|ten|nv|dk)$/.test(k) && location.protocol === 'http:';
  let lanDau = true;
  Storage.prototype.getItem = k => {
    // three.js cũng lấy số ngẫu nhiên khi tạo vật thể, nên đặt lại hạt đúng lúc trận bắt đầu khởi tạo
    if (lanDau && k === 'chaybay.tat') { lanDau = false; s = 7; }
    return giu(k) ? that.lay.call(sessionStorage, k) : nho[k] ?? null;
  };
  Storage.prototype.setItem = (k, v) => { giu(k) ? that.dat.call(sessionStorage, k, v) : nho[k] = String(v); };
  window.GIO_VN = 12; // luôn là ban ngày, tới giờ tối chạy kiểm tra vẫn ra như nhau (concert/index.js)
  const that_ = performance.now.bind(performance);
  window.thoiGianThat = that_; // đồng hồ thật, cho các bài đo tốc độ
  let gio = 0, hang = [];
  performance.now = () => gio;
  window.requestAnimationFrame = f => hang.push(f);
  window.chayKhung = n => {
    while (n--) {
      gio += 1000 / 60;
      const h = hang;
      hang = [];
      for (const f of h) f(gio);
    }
  };
  window.LOI = [];
  addEventListener('error', e => LOI.push(String(e.message) + ' ' + (e.error?.stack || '').slice(0, 400)));
  addEventListener('unhandledrejection', e => LOI.push(String(e.reason)));
})();`;

export async function mo(rong = 960, cao = 540) {
  const tep = TRINH_DUYET.find(f => fs.existsSync(f));
  if (!tep) throw Error('Không tìm thấy Edge hoặc Chrome. Đặt biến BROWSER_PATH trỏ tới tệp chạy của trình duyệt.');
  const hoSo = fs.mkdtempSync(path.join(os.tmpdir(), 'kiem-tra-'));
  const tt = spawn(tep, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + hoSo,
    '--no-first-run', '--disable-sync', '--disable-extensions', '--disable-component-update', '--disable-features=msImplicitSignin,msEdgeIdentity', '--hide-scrollbars', '--mute-audio', 'about:blank'], {stdio: 'ignore'});
  const tepCong = path.join(hoSo, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(tepCong); i++) await cho(100);
  await cho(100);
  const cong = fs.readFileSync(tepCong, 'utf8').split('\n')[0];

  const tab = async () => {
    const t = await (await fetch(`http://127.0.0.1:${cong}/json/new?about:blank`, {method: 'PUT'})).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise(r => { ws.onopen = r; });
    let n = 0;
    const doi = {};
    ws.onmessage = e => {
      const q = JSON.parse(e.data);
      if (q.id) { doi[q.id](q); delete doi[q.id]; }
    };
    const goi = (method, params = {}) => new Promise((ok, hong) => {
      doi[++n] = q => q.error ? hong(Error(q.error.message)) : ok(q.result);
      ws.send(JSON.stringify({id: n, method, params}));
    });
    const chay = async ma => {
      const r = await goi('Runtime.evaluate', {expression: ma, awaitPromise: true, returnByValue: true});
      if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    await goi('Page.enable');
    await goi('Page.addScriptToEvaluateOnNewDocument', {source: GIA_LAP});
    await goi('Emulation.setDeviceMetricsOverride', {width: rong, height: cao, deviceScaleFactor: 1, mobile: false});
    return {
      goi, chay,
      // mở trang rồi chờ game khởi động xong
      async vao(url) {
        await goi('Page.navigate', {url});
        for (let i = 0; i < 600; i++) {
          await cho(200);
          const r = await chay('({g: !!window.G, l: window.LOI || []})').catch(() => ({l: []}));
          if (r.l.length) throw Error(r.l.join('\n'));
          if (r.g) return;
        }
        throw Error('Game không khởi động sau 2 phút');
      },
      async anh(f) {
        const {data} = await goi('Page.captureScreenshot', {format: 'png'});
        fs.writeFileSync(f, Buffer.from(data, 'base64'));
      },
      dong: () => goi('Page.close').catch(() => {}),
    };
  };
  const dong = async () => {
    const het = new Promise(r => tt.once('exit', r));
    tt.kill();
    await Promise.race([het, cho(3000)]);
    try { fs.rmSync(hoSo, {recursive: true, force: true, maxRetries: 5, retryDelay: 200}); } catch {}
  };
  return {tab, dong};
}
