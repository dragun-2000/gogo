// Thử chơi chung trên điện thoại giả lập: thêm, bớt máy; chơi ngang; cần điều khiển; nhắc xoay máy. Khoảng nửa phút.
//   node tools/tests/mobile.mjs [--anh=THƯ_MỤC]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';

const ANH = process.argv.find(a => a.startsWith('--anh='))?.slice(6);
const CONG = 16000 + process.pid % 2000;
const cho = ms => new Promise(r => setTimeout(r, ms));
const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, CONG}, stdio: ['ignore', 'pipe', 'inherit']});
let b;
try {
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  b = await mo();
  const p = await b.tab();
  const co = (width, height) => p.goi('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: true});
  const anh = ten => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); return p.anh(path.join(ANH, ten + '.png')); } };
  const cham = (type, ...d) => p.goi('Input.dispatchTouchEvent', {type, touchPoints: d.map(([x, y, id = 0]) => ({x, y, id}))});
  const bam = async q => {
    const [x, y] = await p.chay(`(() => { const e = document.querySelector('${q}'); e.scrollIntoView({block: 'center'}); const o = e.getBoundingClientRect(); return [o.left + o.width / 2, o.top + o.height / 2]; })()`);
    await cham('touchStart', [x, y]);
    await cham('touchEnd');
    await cho(250);
  };
  const den = async (dk, giay, ten) => {
    for (let i = 0; i < giay * 10; i++) { if (await p.chay(dk)) return true; await cho(100); }
    loi.push('chờ quá lâu: ' + ten);
  };
  await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  await co(844, 390);
  await p.vao(`http://localhost:${CONG}/`);
  // đồng hồ giả của browser.mjs chạy theo giờ thật
  await p.chay(`{ let t = Date.now(); setInterval(() => { const n = Math.floor((Date.now() - t) * .06); t += n / .06; chayKhung(Math.min(n, 30)); }, 5); } 0`);
  await den(`MANG.noi.dangNoi && !document.getElementById('pc-san').disabled`, 20, 'vào phòng');
  const so = () => p.chay(`[0, 1].map(d => +document.getElementById('pc-m' + d).textContent).join()`);
  ok(await so() === '0,0', 'mặc định phải không có máy, đang là ' + await so());
  await anh('1-phong');
  await co(390, 844);
  await cho(300);
  await anh('0-phong-doc');
  const [rong, tran] = await p.chay(`[innerWidth, [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > 391).map(e => (e.id || e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().right)).slice(0, 8).join(', ')]`);
  ok(rong === 390, `trang bị tràn ngang, rộng ${rong}: ${tran}`);
  await co(844, 390);
  await bam('#pc-14');
  ok(await so() === '6,7', 'thêm đủ 14 ra ' + await so());
  await bam('#pc-0may');
  await bam('[data-may="1,1"]');
  await bam('[data-may="1,1"]');
  await bam('[data-may="1,1"]');
  await bam('[data-may="1,-1"]');
  await bam('[data-may="0,1"]');
  ok(await so() === '1,2', 'bấm + và − ra ' + await so());
  await anh('2-them-may');
  await bam('#pc-san');
  await den(`MANG.dangDua && G.pha === 'chay' && G.tDua > .5`, 15, 'vào trận');
  ok(await p.chay('G.RC.length') === 4, 'trận phải có 4 người');
  await anh('3-tran-ngang');

  // điện thoại không hiện chữ thông báo, thay vào đó mỗi loại tin một tiếng
  ok(await p.chay(`(() => { G.tran.bao('thử'); return document.getElementById('tb').children.length; })()`) === 0, 'vẫn hiện chữ thông báo');
  ok(await p.chay(`(() => {
    const cu = AudioContext.prototype.createOscillator; let n = 0;
    AudioContext.prototype.createOscillator = function () { n++; return cu.call(this); };
    const cam = ['nhay', 'lach', 'dinh', 'trung', 'chan', 'ne', 'ha', 'truot', 'khong', 'toc', 'khien', 'go', 'suong', 'ten', 'trong', 'coc', 'nom', 'canh']
      .filter(k => { const c = n; G.tran.hieu(k); return n === c; });
    AudioContext.prototype.createOscillator = cu;
    return cam.join();
  })()`) === '', 'có loại tin không ra tiếng');

  // không nút nào đè lên nhau hay lọt ra ngoài
  ok(await p.chay(`(() => {
    const O = [...document.querySelectorAll('#nhay, #chieu button, #cande')].map(e => e.getBoundingClientRect());
    return O.every((a, i) => a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight
      && O.every((c, j) => i === j || Math.hypot(a.left + a.width / 2 - c.left - c.width / 2, a.top + a.height / 2 - c.top - c.height / 2) >= (a.width + c.width) / 2));
  })()`), 'nút đè nhau hoặc ra ngoài màn hình');

  const phim = () => p.chay('({l: +!!G.phim.l, r: +!!G.phim.r, b: +!!G.phim.b, muc: G.phim.muc, t: G.me.t})');
  await cham('touchStart', [150, 270]);
  await cham('touchMove', [215, 270]);
  await cho(120);
  let q = await phim();
  ok(q.r && !q.l && q.muc === 1, 'đẩy phải: ' + JSON.stringify(q));
  await anh('4-day-phai');
  // ngón thứ hai bấm Nhảy trong khi vẫn giữ cần
  const [nx, ny] = await p.chay(`(() => { const o = document.getElementById('nhay').getBoundingClientRect(); return [o.left + o.width / 2, o.top + o.height / 2]; })()`);
  await den('G.me.st <= 0 && G.me.h <= 0', 5, 'đứng dậy');
  await cham('touchStart', [215, 270, 0], [nx, ny, 1]);
  await den('G.me.h > 0', 1, 'nhảy trong khi giữ cần');
  await cham('touchMove', [130, 270, 0], [nx, ny, 1]);
  q = await phim();
  ok(q.l && !q.r, 'đổi sang trái: ' + JSON.stringify(q));
  await cham('touchEnd');
  q = await phim();
  ok(!q.l && !q.r && !q.b, 'thả tay: ' + JSON.stringify(q));
  await cham('touchStart', [150, 260]);
  await cham('touchMove', [168, 260]);
  q = await phim();
  ok(q.r && q.muc < .6, 'đẩy nhẹ phải lách nhẹ: ' + JSON.stringify(q));
  await cham('touchMove', [152, 330]);
  q = await phim();
  ok(q.b, 'kéo xuống phải chạy chậm: ' + JSON.stringify(q));
  await cham('touchEnd');

  await co(390, 844);
  await cho(300);
  ok(await p.chay(`getComputedStyle(document.getElementById('xoay')).display`) === 'grid', 'cầm dọc mà không nhắc xoay');
  await anh('5-nhac-xoay');
  await bam('#xoayb');
  ok(await p.chay(`getComputedStyle(document.getElementById('xoay')).display`) === 'none', 'bấm Vẫn chơi dọc mà lời nhắc còn đó');
  await anh('6-choi-doc');
  loi.push(...await p.chay('LOI'));
} catch (e) {
  loi.push(e.message);
} finally {
  await b?.dong();
  mc.kill();
}
console.log(loi.length ? 'HỎNG: ' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
