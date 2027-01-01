// Thử chơi trọn màn hình trên điện thoại giả lập: khai báo app, chạm thì mở toàn màn hình, lời nhắc cài. Khoảng nửa phút.
//   node tools/tests/app-mode.mjs [--shots=THƯ_MỤC]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8);
const CONG = 18000 + process.pid % 2000, GOC = `http://localhost:${CONG}`;
const cho = ms => new Promise(r => setTimeout(r, ms));
const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
let b;
try {
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  b = await mo();
  const p = await b.tab();
  const co = (width, height) => p.goi('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: true});
  const anh = ten => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); return p.anh(path.join(ANH, ten + '.png')); } };
  const den = async (dk, giay, ten) => {
    for (let i = 0; i < giay * 10; i++) { if (await p.chay(dk).catch(() => false)) return true; await cho(100); }
    loi.push('chờ quá lâu: ' + ten);
  };
  const cham = async (x, y) => {
    await p.goi('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
    await p.goi('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    await cho(400);
  };
  const bam = async q => cham(...await p.chay(`(() => { const e = document.querySelector('${q}'); e.scrollIntoView({block: 'center'}); const o = e.getBoundingClientRect(); return [o.left + o.width / 2, o.top + o.height / 2]; })()`));
  const rong = () => p.chay('!!document.fullscreenElement');
  // vừa rời toàn màn hình xong thì trình duyệt có thể từ chối một lần, người chơi chạm tiếp là được
  const chamToi = async (x, y) => { for (let i = 0; i < 4 && !await rong(); i++) await cham(x, y); };
  // ghi lại mọi lần xin xoay ngang; máy bàn không cho khóa hướng thật
  await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: 'window.XOAY = 0; ScreenOrientation.prototype.lock = async () => { XOAY++; };'});
  await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  await co(390, 844);
  await p.goi('Page.bringToFront'); // thẻ chưa được đưa lên trước thì trình duyệt từ chối toàn màn hình
  await p.goi('Page.navigate', {url: GOC + '/status'});
  await den(`location.pathname == '/status'`, 10, 'máy chủ trả lời');
  // người mới mở thẳng đường dẫn phòng đua: ô tên hiện ra và phải nhận được cú chạm thật
  await p.goi('Page.navigate', {url: GOC + '/#dua=1&m=1'});
  await den(`document.querySelector('#cd form:not([hidden]) button')`, 20, 'ô tên của người mới');
  await cho(300);
  await bam('#cd form button');
  await den(`sessionStorage['chaybay.ten'] && !document.getElementById('cd')`, 20, 'chạm Vào phòng thì vào được phòng đua');
  await p.goi('Page.navigate', {url: GOC + '/status'});
  await den(`location.pathname == '/status'`, 10, 'máy chủ trả lời');
  await p.chay(`sessionStorage['chaybay.ten'] = 'Minh'; sessionStorage['chaybay.dk'] = 1; 0`); // có tên thì mới vào thẳng phòng đua
  await p.goi('Page.navigate', {url: 'about:blank'});
  await p.goi('Page.navigate', {url: GOC + '/'});
  await den(`document.getElementById('cd-app')`, 20, 'lời nhắc cài ở màn chọn chế độ');

  // khai báo app: trình duyệt đọc được, hình tải được đúng cỡ
  const {errors, data} = await p.goi('Page.getAppManifest');
  ok(data && !errors.length, 'khai báo app hỏng: ' + JSON.stringify(errors));
  const thieu = await p.goi('Page.getInstallabilityErrors');
  ok(!thieu.installabilityErrors.length, 'trình duyệt không cho cài: ' + JSON.stringify(thieu.installabilityErrors));
  ok(JSON.parse(data || '{}').display === 'fullscreen', 'khai báo app không mở toàn màn hình');
  for (const {src, sizes} of [...JSON.parse(data || '{"icons":[]}').icons, {src: await p.chay(`document.querySelector('[rel=apple-touch-icon]').getAttribute('href')`), sizes: '180x180'}])
    ok(await p.chay(`(async () => { const i = new Image(); i.src = '${src}'; await i.decode(); return i.naturalWidth + 'x' + i.naturalHeight; })()`) === sizes, 'hình app sai cỡ ' + src);

  await anh('1-chon-doc');
  ok(await p.chay('document.documentElement.scrollWidth <= innerWidth'), 'lời nhắc làm trang tràn ngang');
  await co(844, 390);
  await cho(200);
  await anh('2-chon-ngang');
  await chamToi(420, 8);
  ok(await rong(), 'chạm màn chọn chế độ mà không mở toàn màn hình');
  ok(await p.chay('XOAY') === 0, 'màn chọn chế độ không được ép xoay ngang');
  await bam('#cd-khoi');
  ok(await p.chay(`!document.getElementById('cd-app')`), 'bấm Đã hiểu mà lời nhắc còn');

  // đổi chế độ là tải lại trang: phải tự mở lại ở lần chạm kế, kể cả khi còn đang tải
  for (const [h, ten, xoay] of [['xa=1', 'trong xã', false], ['m=1&ban=1', 'đấu súng', true], ['dua=1&m=1', 'phòng đua', true]]) {
    await p.goi('Page.navigate', {url: 'about:blank'});
    await p.goi('Page.navigate', {url: `${GOC}/#${h}`});
    await den('document.readyState == "complete"', 20, 'mở ' + ten);
    ok(!await rong(), ten + ': chưa chạm mà đã toàn màn hình, bài thử không còn đúng');
    await chamToi(420, 120);
    ok(await rong(), ten + ': chạm mà không mở toàn màn hình');
    if (h.includes('ban')) { // khung vẽ bị sai cỡ (Safari báo cỡ nửa chừng) thì phải tự về đúng
      await p.chay('setInterval(() => chayKhung(1), 50); 0');
      await den(`document.querySelector('body>canvas')?.style.width`, 40, 'khung vẽ đấu súng');
      await p.chay(`{ const c = document.querySelector('body>canvas'); c.style.width = '334px'; c.style.height = '200px'; } 0`);
      await den(`(c => c.style.width == innerWidth + 'px' && c.style.height == innerHeight + 'px')(document.querySelector('body>canvas'))`, 5, 'khung vẽ tự về đúng cỡ màn hình');
    }
    ok(await p.chay('XOAY > 0') === xoay, ten + ': xoay ngang ' + (xoay ? 'không được xin' : 'bị ép'));
  }
  // bấm Thu nhỏ lại thì thôi, không tự mở nữa
  await p.chay(`{ const n = document.createElement('button'); n.className = 'tmh'; n.id = 'thu'; n.textContent = 'Thu nhỏ lại'; n.style.cssText = 'position:fixed;left:300px;top:100px;z-index:99;width:120px;height:60px'; n.onclick = () => document.exitFullscreen(); document.body.append(n); } 0`);
  await bam('#thu');
  ok(!await rong(), 'Thu nhỏ lại không có tác dụng');
  await cham(420, 300);
  ok(!await rong(), 'đã bấm Thu nhỏ lại mà chạm lại tự mở');
  const L = await p.chay('window.LOI');
  ok(!L.length, L.join('\n'));
} catch (e) {
  loi.push(e.stack);
} finally {
  await b?.dong();
  mc.kill();
}
console.log(loi.length ? 'HỎNG\n' + loi.join('\n') : 'Đạt: khai báo app, toàn màn hình khi chạm ở mọi chế độ, lời nhắc cài');
process.exit(loi.length ? 1 : 0);
