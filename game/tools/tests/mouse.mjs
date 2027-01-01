// Chuột của PickGunny trên máy tính, bấm và rê bằng chuột thật của trình duyệt: khoá con trỏ, tâm đi đúng theo tay, khoá lại sau khi bấm Esc.
//   node tools/tests/mouse.mjs [--con] [--anh=THƯ_MỤC]     --con: thử ném còn
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), CONG = 17000 + process.pid % 1000, ANH = process.argv.find(a => a.startsWith('--anh='))?.slice(6);
const mc = spawn(process.execPath, [path.join(GOC, 'server', 'index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise(r => mc.stdout.once('data', r));
process.on('exit', () => mc.kill());
const b = await mo(1280, 720), cho = ms => new Promise(r => setTimeout(r, ms));
let hong = 0;
const ok = (x, t) => { if (!x) { hong++; console.log('HỎNG: ' + t); } };
try {
  const p = await b.tab();
  await p.goi('Page.bringToFront'); // trang không đứng trước thì trình duyệt không cho khoá chuột
  await p.vao(`http://localhost:${CONG}/#m=1&ban=1${process.argv.includes('--con') ? '&con=1' : ''}`);
  await p.chay('chayKhung(30); 0');
  if (ANH) await p.anh(path.join(ANH, 'menu.png'));
  let x = 640, y = 360;
  const chuot = (type, them = {}) => p.goi('Input.dispatchMouseEvent', {type, x, y, ...them});
  const re = async (a, c = 0) => { x += a; y += c; await chuot('mouseMoved'); };
  const bam = async id => {
    [x, y] = await p.chay(`(() => { const r = document.getElementById('${id}').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    for (const t of ['mousePressed', 'mouseReleased']) await chuot(t, {button: 'left', clickCount: 1});
  };
  const khoa = () => p.chay('document.pointerLockElement == G.ban.R.domElement'), doiKhoa = async co => { for (let i = 0; i < 40 && await khoa() != co; i++) { await p.chay('chayKhung(1); 0'); await cho(100); } return await khoa() == co; };
  const goc = () => p.chay('(() => { const r = G.ban.van.toi; return [r.yaw, r.pitch, G.ban.dk.tiLe]; })()');
  await bam('bs-vao');
  ok(await doiKhoa(true), 'bấm Đấu với máy mà không khoá được chuột');
  await p.chay('{ const v = G.ban.van; v.dem = .01; chayKhung(3); v.ds.forEach(q => { if (q != v.toi) { q.may = false; q.di = [0, 0]; q.batTu = 99; } }); v.toi.batTu = 99; chayKhung(30); } 0');
  ok(await p.chay('document.querySelector(".bs-khoa").hidden'), 'đã khoá mà còn nhắc bấm chuột');

  // tay đi bao nhiêu thì tâm đi bấy nhiêu: nhích từng chút, rê vừa, vẩy mạnh một cái đều cùng một tỉ lệ
  await p.chay('G.ban.van.toi.pitch = 0; 0');
  for (const d of [1, 7, -40, 300, -900]) {
    const a = await goc();
    await re(d);
    const c = await goc(), k = Math.atan2(Math.sin(a[0] - c[0]), Math.cos(a[0] - c[0])) / d / c[2];
    ok(Math.abs(k - .0012) < 1e-6, `rê ${d} nấc mà tâm quay ${(k / .0012 * 100).toFixed(0)}% mức đúng`);
  }
  { const a = await goc(); await re(0, 50); const c = await goc(); ok(Math.abs((a[1] - c[1]) / 50 / c[2] - .0012) < 1e-6, 'lên xuống không cùng tỉ lệ với ngang'); await re(0, -50); }
  // chạy nhanh: góc nhìn mở rộng nhưng độ nhạy giữ nguyên
  const dung = (await goc())[2];
  await p.goi('Input.dispatchKeyEvent', {type: 'keyDown', code: 'KeyW', key: 'w'});
  await p.chay('chayKhung(40); 0');
  ok(Math.abs((await goc())[2] - dung) < 1e-9, 'chạy nhanh làm đổi độ nhạy chuột');
  await p.goi('Input.dispatchKeyEvent', {type: 'keyUp', code: 'KeyW', key: 'w'});
  // không rê thì tâm đứng yên
  { const a = await goc(); await p.chay('chayKhung(60); 0'); const c = await goc(); ok(a[0] == c[0] && a[1] == c[1], 'không đụng chuột mà tâm tự trôi'); }
  if (ANH) await p.anh(path.join(ANH, 'tran.png'));

  // Esc rồi bấm Chơi tiếp ngay: trình duyệt chưa cho khoá lại liền, game phải tự thử tới khi được
  await p.chay('document.exitPointerLock(); 0');
  ok(await doiKhoa(false) && await p.chay('G.ban.man') == 'nghi', 'nhả chuột mà trận không tạm dừng');
  await bam('bs-tiep');
  ok(await doiKhoa(true), 'bấm Chơi tiếp mà không khoá lại được chuột');

  // điều khiển máy từ xa: số đo thẳng của chuột toàn 0 thì game phải tự khoá lại kiểu thường
  await p.chay('{ const g = HTMLCanvasElement.prototype.requestPointerLock; window.kieuKhoa = []; HTMLCanvasElement.prototype.requestPointerLock = function (o) { kieuKhoa.push(!!o); return g.call(this, o); }; for (let i = 0; i < 9; i++) dispatchEvent(new MouseEvent("mousemove", {movementX: 0, movementY: 0})); } 0');
  ok((await p.chay('kieuKhoa.join()')).endsWith('false'), 'chuột qua điều khiển từ xa không ra số đo mà game không đổi cách khoá');
  await cho(300);
  ok(await khoa(), 'đổi cách khoá xong thì mất khoá chuột');

  // trình duyệt không cho khoá: có lời nhắc, không cần giữ nút vẫn xoay được, tới mép thì quay tiếp
  await p.chay('{ HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new DOMException("", "SecurityError")); document.exitPointerLock(); } 0');
  await doiKhoa(false);
  await bam('bs-tiep');
  x = 640; y = 360;
  await chuot('mouseMoved');
  await p.chay('chayKhung(2); 0');
  ok(!await p.chay('document.querySelector(".bs-khoa").hidden'), 'chưa khoá chuột mà không nhắc');
  if (ANH) await p.anh(path.join(ANH, 'chua-khoa.png'));
  { const a = await goc(); await re(50); ok(Math.abs((await goc())[0] - a[0]) > .04, 'chưa khoá chuột thì rê không xoay'); }
  x = 1278; await chuot('mouseMoved');
  { const a = await goc(); await p.chay('chayKhung(30); 0'); ok(a[0] - (await goc())[0] > .5, 'chuột tới mép màn hình mà không quay tiếp'); }
  const L = await p.chay('LOI');
  ok(!L.length, L.join('\n'));
} finally { await b.dong(); }
console.log(hong ? `${hong} chỗ hỏng` : 'Chuột đạt');
process.exit(hong ? 1 : 0);
