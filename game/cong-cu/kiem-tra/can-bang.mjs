// Đo độ khó: cho máy chơi thay người nhiều ván rồi đếm thứ hạng.
//   node cong-cu/kiem-tra/can-bang.mjs [số ván mỗi mức = 20] [đường = 0]
// Người chơi giả định có tay nghề 0,82 và 0,6 (xác suất né được một cái bẫy đã thấy), mỗi loại nửa số ván.
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './trinh-duyet.mjs';

const [van = 20, man = 0] = process.argv.slice(2).map(Number);
const TEP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../game.html');
const CANH = [3, 1, 1, 2, 2, 1, 2][man];
const b = await mo(480, 270);
try {
  await Promise.all(['de', 'vua', 'kho'].map(async kho => {
    const p = await b.tab();
    await p.vao(`${pathToFileURL(TEP).href}#c=${CANH}`);
    const {hang, anh} = await p.chay(`(() => {
      chayKhung(6);
      G.treo = true; G.auto = true;
      document.querySelector('[data-kho=${kho}]').click();
      const hang = [], anh = {}, A = G.BAN.ANH_HUNG;
      for (let v = 0; v < ${van}; v++) {
        datHat(v * 7919 + 1);
        G.BAN.chonAnhHung(A[(v >> 1) % A.length].id);
        G.batdau(${man});
        G.me.kn = v % 2 ? .6 : .82;
        for (let n = 0; G.pha !== 'xong' && n < 60000; n++) G.tick(.02);
        hang.push(G.me.hg);
        for (const r of G.RC) {
          const a = anh[r.anh.ten] ??= [0, 0];
          a[0] += r.hg === 1;
          a[1]++;
        }
      }
      return {hang, anh};
    })()`);
    const dem = k => hang.filter(h => h <= k).length;
    console.log(`${{de: 'Dễ ', vua: 'Vừa', kho: 'Khó'}[kho]}: nhất ${dem(1)}/${van}, ba hạng đầu ${dem(3)}/${van}, hạng trung bình ${(hang.reduce((a, x) => a + x, 0) / van).toFixed(2)}\n     về nhất theo anh hùng: ${Object.entries(anh).map(([k, [a, n]]) => `${k} ${Math.round(a / n * 100)}%`).join(', ')}`);
  }));
} finally {
  await b.dong();
}
