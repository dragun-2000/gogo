// Kiểm tra game sau khi sửa. Chạy ẩn Edge hoặc Chrome, mất chừng một phút.
//   node cong-cu/kiem-tra/kiem-tra.mjs
//   thêm --tep=TỆP để kiểm một game.html khác, --anh=THƯ_MỤC để lưu ảnh chụp
//
// Mỗi đường: vào trận, để máy tự chạy tới đích (hai đường dài chỉ chạy 200 giây đầu).
// Hỏng nếu trang báo lỗi, trận không kết thúc, hoặc có người bị lỗi toạ độ.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './trinh-duyet.mjs';

const DAY = path.dirname(fileURLToPath(import.meta.url));
const thamSo = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const TEP = path.resolve(thamSo('tep') || path.join(DAY, '../../../game.html'));
const ANH = thamSo('anh');

// Chạy trong trang: đua trọn đường thứ `man`, trả về diễn biến.
const DUA = man => `(() => {
  datHat(${man} + 1);
  G.BAN.chonAnhHung(G.BAN.ANH_HUNG[${man} % G.BAN.ANH_HUNG.length].id);
  G.batdau(${man});
  const dai = G.MAN[${man}].dai, het = dai ? 10000 : 30000;
  const tron = x => Math.round(x * 100) / 100;
  let n = 0;
  while (G.pha !== 'xong' && n < het) {
    datHat(${man} * 100003 + n);
    G.tick(.02);
    if (n % 250 === 0) {
      G.ve(.2);
      G.veHud(1);
      if (G.RC.some(r => !Number.isFinite(r.m + r.t + r.h))) throw Error('toạ độ hỏng ở nhịp ' + n);
    }
    n++;
  }
  G.ve(.2);
  return {xong: dai || G.pha === 'xong', pha: G.pha, giay: tron(G.tDua), hang: G.me.hg, nhip: n};
})()`;

const so = [];
let hong = 0;
const b = await mo();
try {
  await Promise.all([1, 2, 3].map(async canh => {
    const p = await b.tab();
    await p.vao(`${pathToFileURL(TEP).href}#c=${canh}`);
    await p.chay('chayKhung(6)');
    const co = await p.chay(`G.MAN.map((q, i) => q.c === ${canh} ? i : -1).filter(i => i >= 0)`);
    const {vao, ra, bd, vat, khoi, vl} = await p.chay('DGC.bao');
    so.push({ten: `cảnh ${canh}`, tamGiac: ra, vatThe: vat, khoiVe: khoi, vatLieu: vl});
    await p.chay(`G.treo = true; G.auto = true; 0`);
    for (const man of co) {
      const {xong, ...r} = await p.chay(DUA(man));
      if (!xong) { hong++; console.log(`HỎNG đường ${man}: chưa xong sau ${r.nhip} nhịp`); }
      so.push({ten: `đường ${man}`, ...r});
      if (ANH) { fs.mkdirSync(ANH, {recursive: true}); await p.anh(path.join(ANH, `duong-${man}.png`)); }
    }
    const loi = await p.chay('LOI');
    if (loi.length) { hong++; console.log(`HỎNG cảnh ${canh}:\n${loi.join('\n')}`); }
  }));
} catch (e) {
  hong++;
  console.log('HỎNG', e.message);
} finally {
  await b.dong();
}

so.sort((x, y) => x.ten.localeCompare(y.ten));
for (const {ten, ...q} of so) console.log(ten, JSON.stringify(q));
console.log(hong ? `\n${hong} chỗ hỏng` : '\nĐạt cả');
process.exitCode = hong ? 1 : 0;
