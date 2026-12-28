// Đo bộ nhớ từng cảnh sau khi dọn rác. Hỏng nếu vượt mức: thường là do có hàm sống lâu còn giữ lưới dựng tạm.
//   node cong-cu/kiem-tra/bo-nho.mjs
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './trinh-duyet.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const mot = path.join(GOC, '..', 'game.html');
const CAC = [ // tên, trang, phần sau #, mức cho phép (MB)
  ['Chơi chung', path.join(GOC, 'may-chu', 'trang', 'index.html'), '', 170],
  ['Cảnh 1', mot, '#c=1', 280],
  ['Cảnh 2', mot, '#c=2', 230],
  ['Cảnh 3', mot, '#c=3', 130],
];
let hong = 0;
const do_ = async ([ten, tep, h, muc]) => {
  const b = await mo(960, 540);
  try {
    const p = await b.tab();
    await p.vao(pathToFileURL(tep).href + h);
    await p.chay('chayKhung(6)');
    await p.goi('HeapProfiler.enable');
    for (let i = 0; i < 2; i++) await p.goi('HeapProfiler.collectGarbage');
    const r = await p.goi('Runtime.getHeapUsage'), mb = Math.round((r.usedSize + (r.backingStorageSize || 0)) / 1048576);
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
