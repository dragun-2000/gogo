// Đo lượng tải, thời gian vào và sức vẽ của bản web. Chỉ đo, không chấm đạt hay hỏng.
//   node tools/tests/speed.mjs [--ho-so]     --ho-so: in thêm các hàm tốn thời gian nhất
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), HO_SO = process.argv.includes('--ho-so');
const CONG = 14000 + process.pid % 1000;
const mc = spawn(process.execPath, [path.join(GOC, 'server', 'index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise(r => mc.stdout.once('data', r));
process.on('exit', () => mc.kill());
await new Promise(r => setTimeout(r, 9000)); // chờ máy chủ nén brotli xong

const CAC = [['Tham quan', '#xa=1'], ['Đua', 'game.html#c=1'], ['Đấu súng', '#m=1&ban=1'], ['Ném còn', '#m=1&ban=1&con=1']];
for (const [ten, h] of CAC) {
  const b = await mo(1280, 720);
  try {
    const p = await b.tab(), t0 = Date.now();
    await p.vao(h[0] == '#' ? `http://localhost:${CONG}/${h}` : pathToFileURL(path.join(GOC, '..', h.split('#')[0])).href + '#' + h.split('#')[1]);
    const vao = (Date.now() - t0) / 1000;
    await p.chay('chayKhung(30)');
    await new Promise(r => setTimeout(r, 3000));
    const tep = await p.chay(`performance.getEntriesByType('resource').map(q => [q.name.split('/').pop(), q.encodedBodySize])`);
    const loai = {};
    for (const [t, n] of tep) {
      const k = /\.chunk/.test(t) ? 'xã' : /\.hero/.test(t) ? 'anh hùng' : /\.model/.test(t) ? 'hình riêng' : /\.js(\?|$)/.test(t) ? 'mã' : /\.json/.test(t) ? 'dữ liệu' : 'ảnh, khác';
      loai[k] = (loai[k] || 0) + n / 1e6;
    }
    if (HO_SO) { await p.goi('Profiler.enable'); await p.goi('Profiler.start'); }
    // đồng hồ trong trang là giả, nên đo bằng Date; readPixels bắt card đồ họa vẽ xong
    const [ms, het] = await p.chay(`(() => { const g = document.querySelector('canvas').getContext('webgl2'), px = new Uint8Array(4), xong = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
      chayKhung(20); xong(); let t = Date.now(); chayKhung(150); const a = (Date.now() - t) / 150; xong(); return [a, (Date.now() - t) / 150]; })()`);
    const R = await p.chay(`G.HET && {ve: G.HET.calls, tg: G.HET.tri}`);
    console.log(`${ten}: tải ${tep.reduce((s, q) => s + q[1], 0) / 1e6 | 0}.${String((tep.reduce((s, q) => s + q[1], 0) / 1e5 | 0) % 10)} MB, ${tep.length} tệp, vào ${vao.toFixed(1)} giây; mỗi khung: máy tính ${ms.toFixed(2)} ms, cả vẽ ${het.toFixed(2)} ms`, JSON.stringify(R));
    console.log('   ' + Object.entries(loai).sort((a, b) => b[1] - a[1]).map(q => `${q[0]} ${q[1].toFixed(2)}`).join(', '));
    if (HO_SO) {
      const {profile: q} = await p.goi('Profiler.stop'), dt = q.timeDeltas, cua = {}, n = {};
      for (const x of q.nodes) n[x.id] = x.callFrame;
      q.samples.forEach((s, i) => { const f = n[s], k = `${f.functionName || '(không tên)'}:${f.lineNumber}:${f.columnNumber}`; cua[k] = (cua[k] || 0) + dt[i] / 1000; });
      console.log(Object.entries(cua).sort((a, b) => b[1] - a[1]).slice(0, 16).map(q => `      ${(q[1] / 170).toFixed(3)} ms/khung  ${q[0]}`).join('\n'));
    }
  } finally { await b.dong(); }
}
process.exit(0);
