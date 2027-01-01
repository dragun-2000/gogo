// Đo sức vẽ của đấu súng lúc đông người: máy tính mất bao lâu, card đồ họa mất bao lâu, mấy lệnh vẽ, có khung nào khựng không. Chỉ đo, không chấm đạt hay hỏng.
//   node tools/tests/shooter-speed.mjs [--anh=THƯ_MỤC] [--dt] [--rong=1280x720]     --dt: giả điện thoại; --con: đo ném còn, cứ hai giây bốn linh thú ra một lượt; --cham=4: CPU chậm đi bốn lần, cỡ điện thoại tầm trung; --anh: chụp từng chỗ đứng; --soi: hàm nào ngốn nhất
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), co = k => process.argv.find(a => a.startsWith('--' + k))?.split('=')[1];
const DT = process.argv.includes('--dt'), ANH = co('anh'), [W, H] = (co('rong') || (DT ? '844x390' : '1280x720')).split('x').map(Number), CONG = 16000 + process.pid % 1000;
if (ANH) fs.mkdirSync(ANH, {recursive: true});
const mc = spawn(process.execPath, [path.join(GOC, 'server', 'index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise(r => mc.stdout.once('data', r));
process.on('exit', () => mc.kill());
const b = await mo(W, H);
try {
  const p = await b.tab();
  if (DT) {
    await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
    await p.goi('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 2, mobile: true});
  }
  if (co('cham')) await p.goi('Emulation.setCPUThrottlingRate', {rate: +co('cham')});
  await p.vao(`http://localhost:${CONG}/#m=1&ban=1${process.argv.includes('--con') ? '&con=1' : ''}`);
  await p.chay('chayKhung(30); 0');
  console.log(await p.chay(`(() => { const g = G.ban.R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL) + ', ' + G.ban.R.domElement.width + 'x' + G.ban.R.domElement.height; })()`));
  if (ANH) await p.anh(path.join(ANH, 'menu.png'));
  // cả hai đội đứng gần nhau, trong tầm nhìn, cùng nổ súng: lúc nặng nhất
  const dat = (m, t) => `(() => {
    const {van, khu, P} = G.ban;
    G.ban.batDau(); van.dem = .01; chayKhung(3);
    van.bo.con = 1e6;
    const r = van.toi, a = P(${m}, ${t}), h = P(${m} + 10, ${t});
    van.ds.forEach((q, i) => {
      const o = q == r ? khu.cho(a.x, a.z) : (() => { const c = P(${m} + 9 + (i * 7 % 23), ${t} + (i % 5 - 2) * 2.1); return khu.cho(c.x, c.z); })();
      Object.assign(q, {x: o.x, z: o.z, y: khu.nen.cao(o.x, o.z) ?? 0, may: false, di: [0, 0], batTu: 0, mau: 1e9, yaw: Math.atan2(h.x - a.x, h.z - a.z) + (q == r ? 0 : Math.PI + i), bop: q != r});
    });
    window.giu = () => { for (const q of van.ds) { q.dan = 30; q.mau = 1e9; if (q != r) q.yaw += .02; } if (van.thu && (window.dem_ = (window.dem_ || 0) + 1) % 120 == 1) { const L = [...van.ds].sort(() => Math.random() - .5).slice(0, 4); for (const q of L) { const d = van.ds.find(e => e.doi != q.doi); q.hung = 100; q.choang = 0; q.nham = {x: d.x, y: d.y + 1, z: d.z}; van.don.raChieu(q, 2); } } if (van.thu && window.dem_ % 20 == 5) { const q = van.ds[window.dem_ / 20 % van.ds.length | 0]; van.don.no({x: q.x, y: q.y + .5, z: q.z}, 1 - q.doi, van.ds.find(e => e.doi != q.doi), {st: 1, r: 6}, ''); } };
  })()`;
  if (process.argv.includes('--soi')) { // hàm nào ngốn thời gian nhất, gộp theo tên
    await p.chay(dat(1180, 0) + '; 0');
    for (let i = 0; i < 25; i++) { await p.chay('giu(); chayKhung(4); 0'); await new Promise(r => setTimeout(r, 120)); }
    await p.goi('Profiler.enable'); await p.goi('Profiler.setSamplingInterval', {interval: 200}); await p.goi('Profiler.start');
    await p.chay('for (let i = 0; i < 400; i++) { giu(); chayKhung(1); } 0');
    const {profile: f} = await p.goi('Profiler.stop'), M = new Map(f.nodes.map(n => [n.id, n])), K = {}, T = {};
    f.samples.forEach((id, i) => { const n = M.get(id), g = (n.callFrame.functionName || '?') + ':' + n.callFrame.lineNumber + ':' + n.callFrame.columnNumber; K[g] = (K[g] || 0) + f.timeDeltas[i]; });
    const cong = n => { n.tong = (n.hitCount || 0) + (n.children || []).reduce((a, c) => a + cong(M.get(c)), 0); return n.tong; }; cong(f.nodes[0]);
    for (const n of f.nodes) { const g = (n.callFrame.functionName || '?') + ':' + n.callFrame.columnNumber; T[g] = (T[g] || 0) + n.tong; }
    const ms = f.samples.length / 400 * .2 / f.samples.length;
    console.log('Riêng:\n' + Object.entries(K).sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, v]) => `  ${(v / 4e5).toFixed(2)} ms  ${k}`).join('\n'));
    console.log('Cả phần gọi tiếp:\n' + Object.entries(T).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => `  ${(v * ms).toFixed(2)} ms  ${k}`).join('\n'));
    await b.dong(); process.exit(0);
  }
  for (const [ten, m, t] of [['nga-ba', 1180, 0], ['pho-bac', 1330, 1], ['pho-nam', 980, -1], ['nha-trom', 760, 0]]) {
    await p.chay(dat(m, t) + '; 0');
    for (let i = 0; i < 25; i++) { await p.chay('giu(); chayKhung(4); 0'); await new Promise(r => setTimeout(r, 120)); } // chờ khu này nạp xong
    if (ANH) await p.anh(path.join(ANH, ten + '.png'));
    const k = await p.chay(`(() => {
      const g = G.ban.R.getContext(), px = new Uint8Array(4), xong = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px), I = G.ban.R.info;
      const L = [], May = [];
      for (let i = 0; i < 120; i++) { giu(); const t = Date.now() + 0, a = performance.timeOrigin; const s = window.thoiGianThat(); chayKhung(1); const c = window.thoiGianThat(); xong(); const e = window.thoiGianThat(); May.push(c - s); L.push(e - s); }
      const tb = A => A.reduce((s, x) => s + x, 0) / A.length, S = [...L].sort((a, b) => a - b);
      return {may: tb(May), ca: tb(L), p95: S[113], max: S[119], ve: G.ban.HET.calls, tri: G.ban.HET.tri, bac: G.ban.CL.ten, anh: I.memory.textures, luoi: I.memory.geometries};
    })()`);
    console.log(`${ten.padEnd(9)} máy tính ${k.may.toFixed(1)} ms, cả vẽ ${k.ca.toFixed(1)} ms (${Math.round(1000 / k.ca)} hình/giây), chậm nhất ${k.max.toFixed(1)}; ${k.ve} lệnh vẽ, ${(k.tri / 1e6).toFixed(2)} triệu tam giác, mức ${k.bac}, ${k.anh} ảnh, ${k.luoi} lưới`);
  }
  // đi dọc phố: khung nào nạp thêm nhà thì có khựng không
  await p.chay(dat(700, 0) + '; 0');
  const S = [];
  for (let i = 0; i < 200; i++) {
    S.push(...await p.chay(`(() => { const {van, P, khu} = G.ban, r = van.toi, g = G.ban.R.getContext(), px = new Uint8Array(4), L = []; for (let i = 0; i < 3; i++) { const a = P(700 + (${i} * 3 + i) * 1.2, 0); r.x = a.x; r.z = a.z; r.y = khu.nen.cao(a.x, a.z) ?? r.y; giu(); const s = thoiGianThat(); chayKhung(1); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); L.push(thoiGianThat() - s); } return L; })()`));
    await new Promise(r => setTimeout(r, 12));
  }
  const A = [...S].sort((a, b) => a - b);
  console.log(`Đi dọc phố: giữa ${A[A.length >> 1].toFixed(1)} ms, 1% chậm nhất ${A[A.length * .99 | 0].toFixed(1)} ms, tệ nhất ${A.at(-1).toFixed(1)} ms, ${A.filter(x => x > 33).length}/${A.length} khung quá 33 ms`);
  const L = await p.chay('LOI');
  if (L.length) console.log('LỖI', L.join('\n'));
} finally { await b.dong(); }
process.exit(0);
