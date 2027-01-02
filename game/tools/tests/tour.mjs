// Thử bản công khai chỉ tham quan (CHI_THAM_QUAN=1): máy chủ chặn hết phần online, trang không gọi ra ngoài, vào xã đi lại được. Khoảng nửa phút.
//   node tools/tests/tour.mjs [--shots=THƯ_MỤC]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';
import {cho, moMay} from './server.mjs';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8);
const CONG = 24000 + process.pid % 1000, GOC = `http://localhost:${CONG}/`;
const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
// RENDER, DATABASE_URL hỏng: bản này không được đụng tới kho tài khoản nên vẫn phải mở được
const {mc, kho} = await moMay(CONG, {env: {CHI_THAM_QUAN: '1', KHO: '', DATABASE_URL: 'postgres://khong-co@127.0.0.1:1/khong', LIEN_HE_TEN: 'Nguyễn <b>Thử</b>', LIEN_HE_EMAIL: 'thu@example.com'}});

// ---- máy chủ
const ma = async (d, x) => (await fetch(GOC + d, x)).status;
for (const d of ['tai-khoan', 'quan-tri', 'quan-tri/ds', 'noi'])
  ok(await ma(d) == 404, `/${d} phải là 404`);
for (const d of ['tai-khoan/dang-ki', 'tai-khoan/dang-nhap'])
  ok(await ma(d, {method: 'POST', headers: {'content-type': 'application/json'}, body: '{}'}) == 405, `POST /${d} phải bị chặn`);
ok(await new Promise(r => { const w = new WebSocket(GOC.replace('http', 'ws') + 'noi'); w.onopen = () => r(false); w.onerror = () => r(true); }), 'đường dây /noi vẫn mở được');
ok(!fs.readdirSync(kho).length, 'bản tham quan không được tạo tệp tài khoản');
const T = fileURLToPath(new URL('../../server/public/t', import.meta.url)), tro = fs.readdirSync(T).filter(f => /^(shooter|nem-con|race|tic-tac-toe|social|learn|village-festival|bake|classroom|pet-\w+|police|thief)-/.test(f) || /^village-b\w+\.js$/.test(f));
ok(tro.length > 20, 'bài thử không tìm thấy tệp trò chơi nào để đối chiếu');
for (const f of tro)
  ok(await ma('t/' + f) == 404, `vẫn phát tệp của trò chơi: ${f}`);
const vo = await fetch(GOC), html = await vo.text(), tin = await (await fetch(GOC + 'thong-tin')).text();
ok(!vo.headers.get('set-cookie'), 'trang đặt cookie');
ok(/default-src 'self'/.test(vo.headers.get('content-security-policy')), 'thiếu luật chặn gọi ra ngoài');
ok(!/id="(mn-chung|vao-ban|vao-dua|vao-con)"/.test(html), 'trang vỏ còn khung của trò chơi');
ok(/thu@example\.com/.test(tin) && /OpenStreetMap/.test(tin) && !/\{\{|<b>Thử/.test(tin), 'trang Thông tin thiếu liên hệ, nguồn bản đồ hoặc chưa làm sạch chữ');

// ---- trình duyệt
const b = await mo(), p = await b.tab();
const den = async (dk, giay, ten) => {
  for (let i = 0; i < giay * 10; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(100); }
  throw Error(`chờ quá lâu: ${ten} (${await p.chay(`(document.getElementById('tai-viec')?.textContent || '') + ' ' + LOI.join('; ')`).catch(e => e.message)})`);
};
const co = (width, height) => p.goi('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: width < 900});
const anh = async ten => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); await p.anh(path.join(ANH, ten + '.png')); } };
const moTrang = async h => { await p.goi('Page.navigate', {url: 'about:blank'}); await p.goi('Page.navigate', {url: GOC + h}); };
try {
  for (const [ten, w, h] of [['may-tinh', 1280, 720], ['dien-thoai-doc', 390, 844], ['dien-thoai-ngang', 844, 390]]) {
    await co(w, h);
    await moTrang('');
    await den(`!!document.getElementById('tq-vao')`, 15, 'trang đầu');
    await cho(300);
    ok(await p.chay(`(() => { const e = document.getElementById('tq-vao').getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && e.top >= 0 && e.bottom <= innerHeight; })()`), `${ten}: trang đầu tràn hoặc nút bị khuất`);
    await anh(ten + '-dau');
  }
  await co(960, 540);
  for (const h of ['#m=1&ban=1', '#m=1&ban=1&con=1', '#dua=1&m=1', '#xo=1', '#bai=lop3-do-dung', '#xa=1&tet=1']) {
    await moTrang(h);
    await den(`!!document.getElementById('tq-vao')`, 15, 'địa chỉ trò chơi ' + h + ' phải về trang đầu');
  }
  await p.chay(`document.getElementById('tq-vao').click(); 0`);
  await den('!!window.G && !!window.MANG', 90, 'vào xã');
  await p.chay('chayKhung(30); 0');
  await p.chay(`document.getElementById('xa-nhap').click(); chayKhung(30); 0`);
  const cho1 = await p.chay('(({x, z}) => [x, z])(MANG.xa.vt)');
  await p.chay(`dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyW', key: 'w'})); chayKhung(90); dispatchEvent(new KeyboardEvent('keyup', {code: 'KeyW', key: 'w'})); 0`);
  const cho2 = await p.chay('(({x, z}) => [x, z])(MANG.xa.vt)');
  ok(Math.hypot(cho1[0] - cho2[0], cho1[1] - cho2[1]) > 2, `bấm W không đi: ${cho1} → ${cho2}`);
  ok(await p.chay('MANG.xa.toi(-7665, -6990)'), 'không tới được Thác Mây');
  ok(await p.chay(`!document.querySelector('.xh') && !window.TK && document.getElementById('xa-dong').hidden && document.getElementById('xa-ten').hidden`), 'trong xã còn nút của tài khoản, chat hay danh sách online');
  ok(await p.chay(`!!document.querySelector('#tq-tin[href="/thong-tin"]')?.offsetWidth`), 'trong xã không có đường tới trang Thông tin');
  ok(!await p.chay('document.cookie'), 'có cookie');
  const la = await p.chay(`performance.getEntriesByType('resource').map(q => q.name).filter(u => !u.startsWith(location.origin + '/t/') && !/^(blob|data):/.test(u)).join(' ')`);
  ok(!la, 'trang gọi tới chỗ lạ: ' + la);
  await anh('trong-xa');
  loi.push(...await p.chay('LOI'));
  for (const h of ['tieu-hoc']) {
    await moTrang('#xa=1&noi=' + h);
    await den('!!window.G', 90, 'vào xã trước trường');
    await p.chay('chayKhung(20); 0');
    ok(await p.chay('document.body.dataset.xa') == 'di', 'tới thẳng một nơi phải nhập vai luôn');
  }
  loi.push(...await p.chay('LOI'));
} catch (e) { loi.push(e.message); }
await b.dong?.();
mc.kill();
console.log(loi.length ? 'HỎNG\n  ' + loi.join('\n  ') : 'Đạt: bản chỉ tham quan');
process.exit(loi.length ? 1 : 0);
