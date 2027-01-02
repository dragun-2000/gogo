// Thử công tắc mở, tắt trò chơi ở trang quản trị: quyền, chặn ở máy chủ, đưa người đang chơi ra, nhớ sau khi khởi động lại, trang chọn. Khoảng nửa phút.
//   node tools/tests/switches.mjs [--shots=THƯ_MỤC]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {moKho} from '../../server/account/store.mjs';
import {CongTac} from '../../server/switches.mjs';
import {mo} from './browser.mjs';
import {cho, goi, MK, moMay, noi, taoTk} from './server.mjs';

const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8), CONG = 29000 + process.pid % 1000;
const TEP = {ban: 'shooter', con: 'nem-con', dua: 'race', xo: 'tic-tac-toe', hoc: 'learn'};

// ---- kho hỏng thì báo lỗi và giữ nguyên
{
  const kho = await moKho({tep: null}), c = await new CongTac(kho).mo();
  ok(!c.tq && !c.tat.length, 'chưa chỉnh thì mọi trò phải mở');
  await Promise.all([c.dat('ban', false), c.dat('xo', false), c.dat('ban', true)]);
  ok(c.tat.join() === 'xo', 'bấm liền nhiều công tắc bị lẫn: ' + c.tat);
  kho.luuCai = async () => { throw Error('hỏng'); };
  ok(await c.dat('dua', false).then(() => 0, () => 1) && c.dangMo('dua'), 'kho hỏng mà vẫn báo đã tắt');
}

const kho = fs.mkdtempSync(path.join(os.tmpdir(), 'lac-hong-thu-'));
let m = await moMay(CONG, {kho});
const sep = await taoTk(m.goc, 'sep01', 'Sếp'), minh = await taoTk(m.goc, 'minh01', 'Minh');
await cho(600);
await m.tat();
const moLai = async () => { m = await moMay(CONG, {kho, env: {QUAN_TRI: 'sep01', LIEN_HE_TEN: 'Thử', LIEN_HE_EMAIL: 'thu@example.com'}}); };
await moLai();
const gat = async (k, bat, ck = sep.ck) => (await fetch(m.goc + '/quan-tri/cong-tac', {method: 'POST', headers: {'content-type': 'application/json', cookie: ck}, body: JSON.stringify({k, mo: bat})})).status;
const ma = async d => (await fetch(m.goc + d)).status;
const T = fs.readdirSync(new URL('../../server/public/t', import.meta.url));
const tep = k => '/t/' + T.find(f => new RegExp(`^${TEP[k]}-[\\w-]{8,12}\\.js$`).test(f));
const vaoThu = async vao => { const d = noi(m.goc, minh.ck, vao); return Promise.race([d.dong, cho(700).then(() => { d.w.close(); return 'vào được'; })]); };
const b = await mo(1280, 720);
try {
  ok(await gat('ban', false, '') === 401 && await gat('ban', false, minh.ck) === 403, 'người thường bấm được công tắc');
  ok(await gat('la', false) === 400 && await gat('ban', 'x') === 400, 'nhận công tắc lạ');
  ok(/^private/.test((await fetch(m.goc + tep('ban'))).headers.get('cache-control')), 'máy trung gian còn được giữ mã trò chơi');

  // ---- tắt từng trò, có người đang ở trong
  const d = noi(m.goc, minh.ck, {ban: 1}), x = noi(m.goc, minh.ck, {xh: 1, o: 'ban'}), dua = noi(m.goc, minh.ck, {dua: 1});
  await Promise.all([d.san, x.san, dua.san]);
  await cho(300);
  ok(await gat('ban', false) === 200, 'không tắt được Shoot');
  ok(await Promise.race([d.dong, cho(2000)]) === 4004, 'tắt rồi người đang ở Shoot vẫn nối');
  ok(x.L.some(q => q.k === 'tat' && q.d.join() === 'ban'), 'không báo cho trang đang mở');
  ok(dua.w.readyState === 1, 'tắt Shoot mà người đang đua bị đưa ra');
  dua.w.close(); x.w.close();
  ok(await vaoThu({ban: 1}) === 4004 && await vaoThu({con: 1}) === 'vào được', 'chặn sai phòng');
  for (const k of Object.keys(TEP)) ok(await ma(tep(k)) === (k === 'ban' ? 404 : 200), `mã ${k} khi chỉ tắt Shoot`);

  // ---- trang quản trị thật, bấm thật
  const p = await b.tab(), anh = async t => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); await p.anh(path.join(ANH, t + '.png')); } };
  const den = async (dk, t, giay = 8) => { for (let i = 0; i < giay * 10; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(100); } ok(false, 'trang: ' + t); };
  const moTrang = async h => { await p.goi('Page.navigate', {url: 'about:blank'}); await p.goi('Page.navigate', {url: m.goc + h}); };
  const cac = `[...document.querySelectorAll('#cd section:not([hidden]) .the')].map(e => e.id).join()`;
  const bam = async s => {
    const [X, Y] = await p.chay(`(() => { const e = document.querySelector('${s}'); e.scrollIntoView({block: 'center'}); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) await p.goi('Input.dispatchMouseEvent', {type, x: X, y: Y, button: 'left', clickCount: 1});
  };
  const vaoQt = async () => {
    await p.goi('Network.clearBrowserCookies');
    await moTrang('/quan-tri');
    await den(`!document.querySelector('#vao').hidden`, 'không hiện chỗ đăng nhập');
    await p.chay(`(() => { const f = document.querySelector('#vao'); f.dn.value = 'sep01'; f.mk.value = '${MK}'; f.querySelector('button').click(); })()`);
    await den(`document.querySelectorAll('#tro .gat').length == 6`, 'không hiện sáu công tắc');
  };
  const la = k => `document.querySelector('#tro [data-k=${k}]').getAttribute('aria-checked')`;
  await vaoQt();
  ok(await p.chay(la('ban')) === 'false' && await p.chay(la('con')) === 'true' && await p.chay(la('tq')) === 'false', 'công tắc hiện sai lúc mở trang');
  await bam('#tro [data-k=hoc]');
  await den(la('hoc') + ` == 'false'`, 'bấm Bài học không đổi');
  ok(await ma(tep('hoc')) === 404, 'bấm tắt trên trang mà máy chủ vẫn mở');
  await anh('1-quan-tri');
  await p.goi('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
  await cho(200);
  ok(await p.chay('document.documentElement.scrollWidth <= innerWidth'), 'quản trị trên điện thoại: tràn ngang');
  await p.chay(`document.querySelector('#tro').scrollIntoView(); 0`);
  await anh('2-quan-tri-dien-thoai');
  await p.goi('Emulation.setDeviceMetricsOverride', {width: 1280, height: 720, deviceScaleFactor: 1, mobile: false});

  // ---- trang chọn
  await moTrang('/#choi');
  await den(cac + ` == 'cd-con,cd-dua,cd-xo'`, 'Giải trí còn hiện Shoot');
  await anh('3-giai-tri');
  await moTrang('/#m=1&ban=1');
  await den(`/tạm đóng/.test(document.querySelector('#cd p')?.textContent) && !window.G`, 'địa chỉ của trò đang tắt không về trang chọn');
  await moTrang('/#bai=lop3-do-dung');
  await den(`/tạm đóng/.test(document.querySelector('#cd p')?.textContent)`, 'bài học đang tắt vẫn vào được');
  await moTrang('/#hoc-tieu-hoc');
  await den(cac + `.split(',').length == 4`, 'tắt bài học thì phải còn chỗ chọn trường');
  // đang chơi với máy, không nối phòng nào: tắt thì vẫn bị đưa về trang chọn
  await moTrang('/#xo=1');
  await den(`!!document.querySelector('#xh-chat') && !document.getElementById('cd')`, 'không vào được Cờ X O', 25);
  await cho(800);
  await gat('xo', false);
  await den(`!!document.getElementById('cd') && !location.hash`, 'đang chơi Cờ X O mà tắt thì không về trang chọn');
  await den(`!!document.querySelector('#xh-chat')`, 'phần trò chuyện chưa nối');
  await cho(800);
  for (const k of ['con', 'dua']) await gat(k, false);
  await den(cac + ` == 'cd-xa,cd-hoc'`, 'tắt hết trò mà trang chọn đang mở còn Giải trí');
  await moTrang('/#choi');
  await den(cac + ` == 'cd-xa,cd-hoc'`, 'tắt hết trò mà #choi ra trang trống');
  for (const k of ['con', 'dua', 'xo']) await gat(k, true);

  // ---- khởi động lại vẫn nhớ
  await m.tat();
  await moLai();
  ok(await ma(tep('ban')) === 404 && await ma(tep('con')) === 200, 'khởi động lại thì quên công tắc');

  // ---- chỉ tham quan
  const y = noi(m.goc, minh.ck, {xh: 1}), z = noi(m.goc, '', {});
  await Promise.all([y.san, z.san]);
  await vaoQt();
  await p.chay('window.confirm = () => true; 0');
  await bam('#tro [data-k=tq]');
  await den(la('tq') + ` == 'true' && document.querySelector('#tro [data-k=con]').disabled`, 'không bật được Chỉ cho tham quan');
  await anh('4-chi-tham-quan');
  ok(await Promise.race([y.dong, cho(2000)]) === 4004 && await Promise.race([z.dong, cho(2000)]) === 4004, 'chỉ tham quan mà còn người nối');
  ok(await vaoThu({}) === 1006, 'chỉ tham quan mà /noi vẫn mở');
  ok(/"tham-quan"/.test(await (await fetch(m.goc + '/status')).text()), '/status');
  for (const k of Object.keys(TEP)) ok(await ma(tep(k)) === 404, `chỉ tham quan mà còn phát mã ${k}`);
  ok(await ma('/thong-tin') === 200, 'thiếu trang Thông tin');
  ok((await goi(m.goc, 'dang-ki', {dn: 'moi01', mk: MK, ten: 'Mới'})).ma === 404 && (await goi(m.goc, '', 0)).ma === 404, 'chỉ tham quan mà còn đăng kí được');
  const thuong = await goi(m.goc, 'dang-nhap', {dn: 'minh01', mk: MK}), qt = await goi(m.goc, 'dang-nhap', {dn: 'sep01', mk: MK});
  ok(thuong.ma === 400 && !thuong.ckDu, 'chỉ tham quan mà người thường đăng nhập được');
  ok(qt.ma === 200, 'chỉ tham quan mà người quản trị không đăng nhập được để mở lại');
  await moTrang('/#m=1&ban=1&con=1');
  await den(`!!document.getElementById('tq-vao')`, 'khách không thấy trang tham quan');
  await vaoQt();
  await m.tat();
  await moLai();
  ok(await ma(tep('con')) === 404, 'khởi động lại thì quên Chỉ cho tham quan');
  ok(await gat('tq', true) === 200 && await gat('tq', false) === 200, 'không mở lại được');
  ok(await ma(tep('con')) === 200 && await ma(tep('ban')) === 404 && await vaoThu({con: 1}) === 'vào được', 'mở lại không đúng các trò đang bật');
  await moTrang('/#choi');
  await den(cac + ` == 'cd-con,cd-dua,cd-xo'`, 'mở lại mà trang chọn chưa về như cũ');
  const l = await p.chay('LOI.join("; ")');
  ok(!l, 'lỗi trên trang: ' + l);
} catch (e) { loi.push(e.stack); } finally {
  await b.dong();
  await m.tat();
  fs.rmSync(kho, {recursive: true, force: true});
}
console.log(loi.length ? `Hỏng ${loi.length} chỗ:\n` + loi.join('\n') : 'Đạt: công tắc mở, tắt trò chơi');
process.exit(loi.length ? 1 : 0);
