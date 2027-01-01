// Đo sức vẽ của đường đua lúc nặng nhất: cả đoàn chạy sát nhau và cùng ra chiêu liên tục. Chỉ đo, không chấm đạt hay hỏng. Khoảng nửa phút.
//   node tools/tests/race-speed.mjs [--file=game.html khác] [--man=1] [--anh=THƯ_MỤC] [--dt]     --dt: giả điện thoại
// Bản cũ còn nút đồ họa thì đo ở mức Nhẹ. Phải để máy rảnh: việc khác chiếm card thì số tăng gấp mấy lần.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..'), co = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const MAN = +(co('man') ?? 1), ANH = co('anh'), DT = process.argv.includes('--dt'), [W, H] = DT ? [844, 390] : [1280, 720];
if (ANH) fs.mkdirSync(ANH, {recursive: true});
const b = await mo(W, H);
try {
  const p = await b.tab();
  if (DT) {
    await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
    await p.goi('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 2, mobile: true});
  }
  await p.vao(pathToFileURL(path.resolve(co('file') || path.join(GOC, 'game.html'))).href + '#c=' + [3, 1, 1, 2, 2, 1, 2][MAN]);
  await p.chay(`document.querySelector('[data-dh=nhe]')?.click(); chayKhung(20); G.batdau(${MAN}); chayKhung(5); 0`);
  for (let i = 0; i < 16; i++) { await p.chay('chayKhung(20); 0'); await new Promise(r => setTimeout(r, 60)); } // đếm ngược, hình chiêu dựng sẵn
  const k = await p.chay(`(() => {
    const g = document.querySelector('body>canvas').getContext('webgl2'), px = new Uint8Array(4), L = [], M = [];
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); // dọn hết việc còn dồn trước khi bấm giờ
    for (let i = 0; i < 480; i++) {
      for (const r of G.RC) { // không ai ngã, ai cũng hết hồi chiêu, chạy thành cụm quanh mình
        r.st = 0; r.kh = 0; r.inv = 9;
        if (r != G.me && Math.abs(r.m - G.me.m) > 16) r.m = G.me.m + 3 + r.i * 2.2;
        if (i % 45 == r.i * 7) { r.cd = [0, 0, 0]; G.BAN.tung(r, (i / 45 + r.i | 0) % 3); }
      }
      const s = thoiGianThat(); chayKhung(1); const m = thoiGianThat();
      g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
      L.push(thoiGianThat() - s); M.push(m - s);
    }
    const S = [...L].sort((a, b) => a - b), N = [...M].sort((a, b) => a - b), d = DBG.HET;
    return {giua: S[240], p95: S[456], max: S[479], may: N[240], cham: L.filter(x => x > 33).length, lenh: d.calls, tri: d.tri, co: g.canvas.width + 'x' + g.canvas.height, loi: LOI};
  })()`);
  console.log(`Đường ${MAN}, ${k.co}: giữa ${k.giua.toFixed(1)} ms, 5% chậm nhất ${k.p95.toFixed(1)}, tệ nhất ${k.max.toFixed(1)}, quá 33 ms ${k.cham}/480 khung; máy tính ${k.may.toFixed(1)} ms; ${k.lenh} lệnh vẽ, ${(k.tri / 1e6).toFixed(2)} triệu tam giác`, k.loi);
  if (ANH)
    for (let i = 0; i < 6; i++) {
      await p.chay(`for (let j = 0; j < 42; j++) { for (const r of G.RC) { r.st = 0; r.inv = 9; if (j == 2 + r.i * 3) { r.cd = [0, 0, 0]; G.BAN.tung(r, (${i} + r.i) % 3); } } chayKhung(1); } 0`);
      await p.anh(path.join(ANH, 'chieu-' + i + '.png'));
    }
} finally {
  await b.dong();
}
