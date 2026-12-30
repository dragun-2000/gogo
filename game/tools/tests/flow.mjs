// Thử cả luồng tham gia với hai người thật trên hai trang: đăng ký, gặp nhau trong xã, vào phòng,
// chủ chọn bản đồ khác, cả hai được đưa sang bản đồ đó đua, rời trận về lại xã. Khoảng một phút.
//   node tools/tests/flow.mjs [--shots=THƯ_MỤC]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8);
const CONG = 14000 + process.pid % 2000;
const cho = ms => new Promise(r => setTimeout(r, ms));
const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
let b;
try {
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  b = await mo(800, 450);
  const url = `http://localhost:${CONG}/#xa=1`;
  const den = async (p, dk, giay, ten) => {
    for (let i = 0; i < giay * 10; i++) { if (await p.chay(dk).catch(() => false)) return true; await cho(100); }
    throw Error('chờ quá lâu: ' + ten);
  };
  const bam = (p, id) => p.chay(`document.getElementById('${id}').click()`);
  const anh = (p, ten) => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); return p.anh(path.join(ANH, ten + '.png')); } };
  const dongHo = p => p.chay(`{ let t = Date.now(); setInterval(() => { const n = Math.floor((Date.now() - t) * .06); t += n / .06; chayKhung(Math.min(n, 6)); }, 5); } 0`);
  const vao = async ten => {
    const p = await b.tab();
    await p.goi('Emulation.setFocusEmulationEnabled', {enabled: true}); // trang nền cũng chạy như đang mở
    await p.vao(url);
    await p.goi('HeapProfiler.collectGarbage'); // rác lúc dựng xã nặng cả GB, máy 16 GB không đủ cho hai trang
    await dongHo(p);
    await den(p, 'MANG.noi.dangNoi', 20, 'nối máy chủ');
    ok(await p.chay(`!document.getElementById('chao').hidden`), 'lần đầu vào phải thấy màn chào');
    await bam(p, 'chao-tao');
    await p.chay(`document.getElementById('nv-ten').value = '${ten}'`);
    await bam(p, 'nv-xong');
    return p;
  };
  const p = await vao('An'), q = await vao('Bình'); // lần lượt: hai trang cùng dựng xã một lúc thì máy 16 GB hết bộ nhớ
  await den(p, 'MANG.xa.dong === 2', 15, 'thấy hai người trong xã');
  // Bình đi tới thì An thấy Bình đi
  const cu = await q.chay('({...MANG.xa.vt})');
  await q.chay(`dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyW', bubbles: true}))`);
  await den(q, `MANG.xa.vt.di > ${cu.di} + 5`, 15, 'bấm W thì đi');
  await q.chay(`dispatchEvent(new KeyboardEvent('keyup', {code: 'KeyW', bubbles: true}))`);
  await cho(2500);
  const moi = await q.chay('({...MANG.xa.vt})');
  const thay = await p.chay(`(() => { let n = 9e9; G.tran.scene.traverse(o => { const e = o.matrixWorld.elements; if (o.isSkinnedMesh || o.isGroup) n = Math.min(n, Math.hypot(e[12] - ${moi.x}, e[14] - ${moi.z})); }); return n; })()`);
  ok(thay < 1, 'An không thấy Bình ở đúng chỗ, lệch ' + thay);
  await anh(p, '1-xa');
  // Bình ra chiêu liền nhau rồi cưỡi vật bay: không phải chờ hồi, đi nhanh hơn chạy, An cũng thấy
  const phim = (t, loai, ma) => t.chay(`dispatchEvent(new KeyboardEvent('key${loai}', {code: '${ma}', bubbles: true}))`);
  for (let i = 0; i < 3; i++)
    await phim(q, 'down', 'Digit1');
  await phim(q, 'down', 'Digit3');
  ok(await q.chay('MANG.xa.vt.soChieu') === 3, 'bấm chiêu 1 ba lần liền phải ra đủ ba lần');
  await phim(q, 'down', 'Space');
  await phim(q, 'down', 'KeyW');
  await den(q, 'MANG.xa.vt.bay > 15 && MANG.xa.vt.toc > 30', 20, 'bay cao và nhanh');
  await den(p, `[...MANG.xa.nguoi.values()].some(g => (g.chieu & 128) && (g.chieu & 63) === 3 && g.bay > 10)`, 15, 'An thấy Bình ra chiêu và đang bay');
  await anh(p, '1a-thay-bay');
  await phim(q, 'up', 'KeyW');
  await phim(q, 'down', 'Digit3');
  await den(q, '!MANG.xa.vt.cuoi && !MANG.xa.vt.dap && !MANG.xa.vt.bay', 20, 'đáp xuống đất');
  await den(p, `[...MANG.xa.nguoi.values()].every(g => !(g.chieu & 128))`, 15, 'An thấy Bình đã xuống');
  // Bình mở bản đồ lớn, tới thẳng Thác Mây; An vẫn biết Bình ở đâu
  await bam(q, 'xa-bd');
  ok(await q.chay(`document.getElementById('bdl-hinh').getBoundingClientRect().width > 300`), 'bản đồ lớn không hiện');
  await anh(q, '1b-ban-do');
  await q.chay(`[...document.querySelectorAll('#bdl-noi button')].find(b => b.textContent === 'Thác Mây').click()`);
  await bam(q, 'bdl-toi');
  ok(await q.chay(`document.getElementById('bdl').hidden && Math.hypot(MANG.xa.vt.x + 7665, MANG.xa.vt.z + 6990) < 400`), 'bản đồ lớn không đưa tới Thác Mây');
  await den(p, `[...MANG.xa.nguoi.values()].some(g => g.dx < -7000)`, 15, 'An thấy Bình đã sang Thác Mây');

  const vaoDua = async t => { await bam(t, 'xa-tran'); await bam(t, 'cd-dua'); };
  await vaoDua(p);
  await den(p, 'MANG.man.phong', 15, 'An vào phòng');
  await cho(300);
  await anh(q, '2-xa-co-phong');
  await vaoDua(q);
  await den(p, 'MANG.man.phong.ghe.filter(Boolean).length === 2', 15, 'Bình vào phòng');
  ok(await p.chay(`document.getElementById('pc').classList.contains('chu')`) && !await q.chay(`document.getElementById('pc').classList.contains('chu')`), 'An phải là chủ phòng, Bình thì không');
  // cả hai vào với cùng một anh hùng: Bình được đổi sang người khác, tướng của An mờ đi và bấm không ăn
  const tuong = t => t.chay(`localStorage.getItem('chaybay.nv')`), tuongAn = await tuong(p);
  await den(q, `document.querySelector('#anh [data-nv="${tuongAn}"]').disabled`, 5, 'tướng của An phải bị khóa ở máy Bình');
  ok(await tuong(q) !== tuongAn, 'hai người trùng anh hùng');
  await q.chay(`document.querySelector('#anh [data-nv="${tuongAn}"]').click()`);
  await q.chay(`document.querySelector('#anh [data-nv="hung-dao"]').click()`);
  await den(p, `document.querySelector('#anh [data-nv="hung-dao"]').disabled && document.querySelectorAll('#anh :disabled').length === 1`, 5, 'An thấy tướng Bình vừa đổi bị khóa, tướng cũ mở lại');
  await p.chay(`document.querySelector('[data-man="3"]').click(); document.querySelector('[data-may="1,1"]').click()`);
  await den(q, 'MANG.man.phong.man === 3', 15, 'Bình thấy bản đồ mới');
  ok(await p.chay(`document.getElementById('pc-san').disabled`), 'Bình chưa sẵn sàng mà An bấm được Bắt đầu');
  await anh(p, '3-phong-chu');
  await anh(q, '4-phong-khach');
  await bam(q, 'pc-san');
  await den(p, `!document.getElementById('pc-san').disabled`, 15, 'mở nút Bắt đầu');
  await bam(p, 'pc-san');
  // hai trang tự tải lại sang bản đồ 3
  await Promise.all([p, q].map(async t => {
    await den(t, `location.hash === '#m=3' && !!window.MANG`, 45, 'sang bản đồ khác');
    await dongHo(t);
    await den(t, 'MANG.dangDua', 30, 'vào trận');
  }));
  await den(p, `G.pha === 'chay' && G.tDua > 1`, 40, 'xuất phát');
  ok(await p.chay('G.RC.length') === 3, 'trận phải có 3 người chạy');
  await anh(p, '5-dua');
  const ten = await p.chay('JSON.stringify(G.RC.map(r => r.ten))');
  ok(ten.includes('An') || ten.includes('Bình'), 'mất tên người chơi: ' + ten);
  // Bình rời giữa trận: về xã; An vẫn đua
  await bam(q, 'tr-roi');
  await bam(q, 'tr-roi');
  await den(q, `!location.hash.includes('m=3') && !!window.MANG && MANG.noi.dangNoi && document.body.dataset.xa === 'di'`, 45, 'về xã sau khi rời trận');
  ok(await p.chay('MANG.dangDua'), 'Bình rời làm An văng khỏi trận');
  for (const t of [p, q]) loi.push(...await t.chay('LOI'));
} catch (e) {
  loi.push(e.message);
} finally {
  await b?.dong();
  mc.kill();
}
console.log(loi.length ? 'HỎNG: ' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
