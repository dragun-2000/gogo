// Đo bộ nhớ từng cảnh sau khi dọn rác. Hỏng nếu vượt mức: thường là do có hàm sống lâu còn giữ lưới dựng tạm.
//   node tools/tests/memory.mjs
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const mot = path.join(GOC, '..', 'game.html');
// bản web chia thành nhiều gói nên phải mở qua máy chủ
const CONG = 13000 + process.pid % 1000;
const mc = spawn(process.execPath, [path.join(GOC, 'server', 'index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
process.on('exit', () => mc.kill());
const CAC = [ // tên, trang, phần sau #, mức cho phép (MB), chờ tới khi nào mới đo
  ['Tham quan', `http://localhost:${CONG}/`, '#xa=1', 220],
  ['Xã ban đêm', `http://localhost:${CONG}/`, '#xa=1', 225, '(window.GIO_VN = 20, window.DEM_XA?.muc === 1)'],
  ['Đấu súng', `http://localhost:${CONG}/`, '#m=1&ban=1', 130],
  ['Ném còn', `http://localhost:${CONG}/`, '#m=1&ban=1&con=1', 130],
  ['Cảnh 1', mot, '#c=1', 280],
  ['Cảnh 2', mot, '#c=2', 230],
  ['Cảnh 3', mot, '#c=3', 180], // trang một tệp ôm luôn 12 con giáp và linh thú (21 MB) dù cảnh này không dùng; bản web không có phần đó
];
let hong = 0;
const do_ = async ([ten, tep, h, muc, cho]) => {
  const b = await mo(960, 540);
  try {
    const p = await b.tab();
    await p.vao((tep.startsWith('http') ? tep : pathToFileURL(tep).href) + h);
    await p.chay('chayKhung(6)');
    for (let i = 0; cho && i < 150 && !await p.chay(`chayKhung(1); !!(${cho})`); i++) await new Promise(r => setTimeout(r, 300));
    await p.goi('HeapProfiler.enable');
    // lưới gốc đã thả thì trình duyệt mất vài giây mới dọn hết: đo lại tới khi hết giảm
    let mb = 1e9;
    for (let i = 0; i < 12; i++) {
      for (let k = 0; k < 8; k++) { await p.chay('chayKhung(5)'); await new Promise(r => setTimeout(r, 40)); } // đủ hình để nạp xong nhà cửa quanh chỗ đứng
      await p.goi('HeapProfiler.collectGarbage');
      const r = await p.goi('Runtime.getHeapUsage');
      mb = Math.min(mb, Math.round((r.usedSize + (r.backingStorageSize || 0)) / 1048576));
      if (mb <= muc) break;
      await new Promise(r => setTimeout(r, 1000));
    }
    if (mb > muc) hong++;
    console.log(`${ten}: ${mb} MB (được phép ${muc})${mb > muc ? '  HỎNG' : ''}`);
  } finally {
    await b.dong();
  }
};
// hai trình duyệt một lúc cho nhanh mà không quá sức máy
for (let i = 0; i < CAC.length; i += 2) await Promise.all(CAC.slice(i, i + 2).map(do_));
console.log(hong ? 'HỎNG' : 'Đạt');
process.exit(hong ? 1 : 0);
