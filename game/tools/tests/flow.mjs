// Thử cả luồng tham gia với hai người thật trên hai trình duyệt: đăng kí, gặp nhau trong xã, trò chuyện, mời nhau vào phòng đua,
// chủ chọn bản đồ khác, cả hai được đưa sang bản đồ đó đua, rời trận về trang chọn. Khoảng một phút.
//   node tools/tests/flow.mjs [--shots=THƯ_MỤC]
import fs from 'node:fs';
import path from 'node:path';
import {mo} from './browser.mjs';
import {dangKi, moMay} from './server.mjs';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8);
const CONG = 14000 + process.pid % 2000;
const cho = ms => new Promise(r => setTimeout(r, ms));
const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const {mc} = await moMay(CONG);
const bs = [];
try {
  const url = `http://localhost:${CONG}/#xa=1`;
  const den = async (p, dk, giay, ten) => {
    for (let i = 0; i < giay * 10; i++) { if (await p.chay(dk).catch(() => false)) return true; await cho(100); }
    throw Error('chờ quá lâu: ' + ten);
  };
  const bam = (p, id) => p.chay(`document.getElementById('${id}').click()`);
  const anh = (p, ten) => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); return p.anh(path.join(ANH, ten + '.png')); } };
  const dongHo = p => p.chay(`{ let t = Date.now(); setInterval(() => { const n = Math.floor((Date.now() - t) * .06); t += n / .06; chayKhung(Math.min(n, 6)); }, 5); } 0`);
  const vao = async (ten, dn) => {
    const b = await mo(800, 450);
    bs.push(b);
    const p = await b.tab();
    await p.goi('Emulation.setFocusEmulationEnabled', {enabled: true}); // trang nền cũng chạy như đang mở
    await p.vao(url);
    await p.goi('HeapProfiler.collectGarbage'); // rác lúc dựng xã nặng, máy 16 GB dễ hết bộ nhớ
    await dongHo(p);
    await den(p, `MANG.noi.dangNoi && document.body.dataset.xa === 'cao'`, 20, 'khách nối máy chủ, nhìn từ trên cao');
    await den(p, `document.querySelector('#xh-toi>button')`, 10, 'nút đăng nhập góc trái');
    // khách thử nhập vai: đi được một mình
    await bam(p, 'xa-nhap');
    await den(p, `document.body.dataset.xa === 'di'`, 5, 'khách nhập vai');
    await p.chay(`window.TK.goi().then(x => x.moBang()); 0`);
    await den(p, `document.getElementById('xh-bang')`, 5, 'bảng đăng kí');
    await dangKi(p, q => p.chay(`document.querySelector(${JSON.stringify(q)}).click(); 0`), {ten, dn});
    await den(p, `TK.q?.ten === '${ten}' && !document.getElementById('xa-ten').hidden`, 8, 'đăng kí xong');
    return p;
  };
  let p = await vao('An', 'an0001'), q = await vao('Bình', 'binh01');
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
  // Bình cưỡi vật bay: đi nhanh hơn chạy, An cũng thấy
  const phim = (t, loai, ma) => t.chay(`dispatchEvent(new KeyboardEvent('key${loai}', {code: '${ma}', bubbles: true}))`);
  await phim(q, 'down', 'Digit3');
  await phim(q, 'down', 'Space');
  await phim(q, 'down', 'KeyW');
  await den(q, 'MANG.xa.vt.bay > 15 && MANG.xa.vt.toc > 30', 20, 'bay cao và nhanh');
  await den(p, `[...MANG.xa.nguoi.values()].some(g => (g.chieu & 128) && g.bay > 10)`, 15, 'An thấy Bình đang bay');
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

  // trò chuyện chung: Bình nói, An thấy ở chat và trên đầu Bình (Bình quay lại cạnh An trước)
  await q.chay(`Object.assign(MANG.xa.vt, {x: ${cu.x}, z: ${cu.z}}); 0`);
  await den(p, `[...MANG.xa.nguoi.values()].some(g => g.dx > -500)`, 15, 'Bình quay lại');
  await q.chay(`{ const i = document.querySelector('#xh-chat input'); i.value = 'Đi đua không An ơi?'; i.form.requestSubmit(); } 0`);
  await den(p, `document.querySelector('#xh-chat>ul').textContent.includes('Đi đua không')`, 8, 'câu của Bình hiện thoáng ở chat của An');
  await den(p, `[...document.querySelectorAll('.bong')].some(e => e.textContent.includes('Đi đua không'))`, 8, 'câu của Bình hiện trên đầu nhân vật');
  await anh(p, '2-tro-chuyen');
  // An mời Bình từ danh sách online, Bình bấm Vào chơi: cả hai cùng sang một phòng đua
  await p.chay(`if (document.querySelector('#xh-on>div').hidden) document.querySelector('#xh-on>button').click(); 0`);
  await den(p, `document.querySelector('#xh-on li button[aria-label="Mời Bình chơi cùng"]')`, 8, 'tên Bình trong danh sách online');
  await p.chay(`document.querySelector('#xh-on li button[aria-label="Mời Bình chơi cùng"]').click(); 0`);
  await den(p, `document.querySelector('#xh-bang [data-tro=dua]')`, 5, 'bảng chọn trò để mời');
  await anh(p, '2b-moi');
  await p.chay(`document.querySelector('#xh-bang [data-tro=dua]').click(); 0`);
  await den(q, `document.querySelector('#xh-moi article .chinh')`, 8, 'Bình nhận lời mời');
  await anh(q, '2c-duoc-moi');
  await q.chay(`document.querySelector('#xh-moi article .chinh').click(); 0`);
  await Promise.all([p, q].map(async t => {
    await den(t, `location.hash.startsWith('#dua=1') && !!window.MANG?.man`, 45, 'sang phòng đua theo lời mời');
    await dongHo(t);
  }));
  await den(p, 'MANG.man.phong?.ghe.filter(Boolean).length === 2', 20, 'hai người chung một phòng');
  await den(q, 'MANG.man.phong?.ghe.filter(Boolean).length === 2', 10, 'Bình thấy An');
  // ai tới trước làm chủ phòng; từ đây gọi chủ là p, khách là q
  await cho(300);
  const laChu = t => t.chay(`document.getElementById('pc').classList.contains('chu')`), chuP = await laChu(p);
  ok(chuP !== await laChu(q), 'phòng phải có đúng một chủ');
  if (!chuP) [p, q] = [q, p];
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
    await den(t, `location.hash.startsWith('#dua=1&m=3') && !!window.MANG`, 45, 'sang bản đồ khác');
    await dongHo(t);
    await den(t, 'MANG.dangDua', 30, 'vào trận');
  }));
  await den(p, `G.pha === 'chay' && G.tDua > 1`, 40, 'xuất phát');
  ok(await p.chay('G.RC.length') === 3, 'trận phải có 3 người chạy');
  await anh(p, '5-dua');
  const ten = await p.chay('JSON.stringify(G.RC.map(r => r.ten))');
  ok(ten.includes('An') || ten.includes('Bình'), 'mất tên người chơi: ' + ten);
  // Bình rời giữa trận: về trang chọn trò; An vẫn đua
  await bam(q, 'tr-roi');
  await bam(q, 'tr-roi');
  await den(q, `!!document.getElementById('cd-dua')?.offsetParent`, 30, 'về trang chọn sau khi rời trận');
  ok(await p.chay('MANG.dangDua'), 'Bình rời làm An văng khỏi trận');
  for (const t of [p, q]) loi.push(...await t.chay('window.LOI || []'));
} catch (e) {
  loi.push(e.message);
} finally {
  for (const b of bs) await b.dong();
  mc.kill();
}
console.log(loi.length ? 'HỎNG: ' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
