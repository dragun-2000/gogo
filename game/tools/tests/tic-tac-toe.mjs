// Thử Cờ X O: luật và máy bằng mã, rồi chơi thật trên bản web ở ba cỡ màn hình cùng lúc. Chạy sau npm run build, khoảng một phút.
//   node tools/tests/tic-tac-toe.mjs [--shots=THƯ_MỤC]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';
import {cho, moMay} from './server.mjs';
import {banMoi, cua, dat, ketQua, ketTran, khoa, LE, mayDi, moKhoa} from '../../src/tic-tac-toe/rules.js';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };

// ---- luật
const choiNuoc = L => { const b = banMoi(); for (const o of L) dat(b, ...o); return b; };
const luat = () => {
  for (const [ten, dx, dz] of [['ngang', 1, 0], ['dọc', 0, 1], ['chéo xuống', 1, 1], ['chéo lên', 1, -1]]) {
    const L = [];
    for (let i = 0; i < 4; i++) L.push([dx * i - 30, dz * i + 50], [i * 2, -40]); // ở xa gốc, tọa độ âm
    const b = choiNuoc(L);
    ok(!ketQua(b), ten + ': bốn quân chưa được thắng');
    dat(b, dx * 4 - 30, dz * 4 + 50);
    ok(ketQua(b)?.ai == 0 && ketQua(b).hang.length == 5, ten + ': năm quân phải thắng');
  }
  const b = banMoi();
  ok(!dat(b, 0, 0) && b.khung.join() == '-4,-4,4,4', 'quân ở giữa không được làm bàn nới ra');
  ok(dat(b, 4, -2) && b.khung.join() == `-4,${-2 - LE},${4 + LE},4`, 'bàn phải nới về phía vừa đánh: ' + b.khung);
  let nem = 0;
  try { dat(b, 4, -2); } catch { nem = 1; }
  ok(nem && b.luot == 0, 'đặt vào ô đã có quân phải báo lỗi và không mất lượt');
  for (let i = 1; i <= 200; i++) dat(b, i * 4 + 4, -i * 4); // không có giới hạn
  ok(cua(b, 804, -800) >= 0 && b.khung[2] == 804 + LE, 'bàn phải nới mãi được');
  for (const o of [[-7, 9], [12345, -54321], [0, 0]]) ok(moKhoa(khoa(...o)).join() == o.join(), 'khóa ô sai: ' + o);
  ok(ketTran([2, 0]) == 0 && ketTran([1, 1]) == null && ketTran([1, 2]) == 1, 'tính thắng trận sai');
  // máy phải chớp lấy nước thắng và phải chặn
  const thang = choiNuoc([[0, 0], [0, 3], [1, 0], [1, 3], [2, 0], [2, 3], [3, 0], [9, 9]]), chan = choiNuoc([[0, 0], [-1, 0], [1, 0], [5, 5], [2, 0], [7, 2], [3, 0]]);
  for (const m of ['vua', 'kho']) {
    ok(['-1,0', '4,0'].includes(mayDi(thang, m, () => .5).join()), `máy ${m} bỏ lỡ nước thắng`);
    ok(mayDi(chan, m, () => .5).join() == '4,0', `máy ${m} không chặn bốn quân`);
  }
};
// ba mức phải khác nhau rõ. Mỗi cặp một tiến trình riêng nên chạy cùng lúc
const dau = (m0, m1, n, han) => { // han: cho nghĩ tối đa bao lâu; để trống như lúc chơi thật
  let s = 7, lau = 0;
  const rnd = () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }, r = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const b = banMoi(i % 2);
    let k = null;
    while (!k && b.cac.length < 160) { const t = performance.now(), o = mayDi(b, [m0, m1][b.luot], rnd, han); lau = Math.max(lau, performance.now() - t); dat(b, ...o); k = ketQua(b); }
    r[k ? k.ai : 2]++;
  }
  return {r, lau: Math.round(lau)};
};
if (process.argv[2] == '--dau') { console.log(JSON.stringify(dau(...process.argv.slice(3, 5), +process.argv[5], 1e9))); process.exit(0); }
const may = async () => {
  const CAP = [['kho', 'vua', 20], ['vua', 'de', 20]];
  await Promise.all(CAP.map(async ([a, c, n]) => {
    const t = spawn(process.execPath, [fileURLToPath(import.meta.url), '--dau', a, c, n]);
    let ra = '', hong = '';
    t.stdout.on('data', d => { ra += d; });
    t.stderr.on('data', d => { hong += d; });
    await new Promise(r => t.on('close', r));
    if (!ra) return loi.push(`máy ${a} gặp ${c}: ${hong}`);
    const {r} = JSON.parse(ra);
    ok(r[0] >= n * .7, `máy ${a} không hơn rõ máy ${c}: ${r}`);
    console.log(`máy ${a} gặp ${c}: thắng ${r[0]}, thua ${r[1]}, chưa xong ${r[2]}`);
  }));
};

const choi = async (b, goc, ten, w, h) => {
  const p = await b.tab(), dt = ten != 'may-tinh';
  await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: `setInterval(() => { if (!window.DUNG) window.chayKhung?.(4); }, 20);`});
  await p.goi('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: dt});
  const den = async (dk, t, giay = 25) => {
    for (let i = 0; i < giay * 20; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(50); }
    if (ANH) await p.anh(path.join(ANH, ten + '-HONG.png'));
    throw Error(`${ten}: chờ quá lâu: ${t} (${await p.chay(`[location.hash, document.getElementById('xo-bao')?.textContent, LOI.join('; ')].join(' | ')`).catch(e => e.message)})`);
  };
  const chuot = (type, x, y, them) => p.goi('Input.dispatchMouseEvent', {type, x, y, button: 'left', buttons: type == 'mouseReleased' ? 0 : 1, clickCount: 1, ...them});
  const nhan = async (x, y) => { await chuot('mousePressed', x, y); await chuot('mouseReleased', x, y); };
  const nut = async q => { // nút bị che hay ngoài màn hình thì hỏng
    const [x, y, thay] = await p.chay(`(() => { const e = document.querySelector(${JSON.stringify(q)}), o = e.getBoundingClientRect(), x = o.left + o.width / 2, y = o.top + o.height / 2; return [x, y, e.contains(document.elementFromPoint(x, y))]; })()`);
    ok(thay, `${ten}: nút ${q} bị che hoặc nằm ngoài màn hình`);
    await nhan(x, y);
  };
  const choO = (x, z) => p.chay(`(() => { DUNG = 1; const [x, y] = XO.oManHinh(${x}, ${z}); return [x, y, document.elementFromPoint(x, y)?.tagName]; })()`);
  const o = async (x, z) => {
    const [a, c, the] = await choO(x, z);
    ok(the == 'CANVAS', `${ten}: ô ${x}, ${z} bị khung chữ che hoặc ra ngoài (${a | 0}, ${c | 0}: ${the})`);
    await nhan(a, c);
    await p.chay('DUNG = 0');
  };
  const anh = async t => {
    await p.chay('DUNG = 1');
    const tran = await p.chay(`[...document.querySelectorAll('#xo button')].filter(e => e.offsetParent).filter(e => { const o = e.getBoundingClientRect(); return o.left < 0 || o.right > innerWidth || o.top < 0 || o.bottom > innerHeight; }).map(e => e.id || e.textContent).join()`);
    ok(!tran, `${ten} ${t}: nút tràn màn hình: ${tran}`);
    if (ANH) await p.anh(path.join(ANH, `${ten}-${t}.png`));
    await p.chay('DUNG = 0');
  };
  const luot = k => den(`XO.cho && XO.b.luot == ${k}`, 'tới lượt bên ' + k);
  const so = () => p.chay('XO.b.cac.length');
  const di = async L => { for (const [x, z] of L) { const n = await so(); await den('XO.cho', 'tới lượt'); await o(x, z); await den(`XO.b.cac.length == ${n + 1}`, `đặt quân ở ${x}, ${z}`, 8); } };

  // vào từ trang chọn như người thật
  await p.goi('Page.navigate', {url: goc + '/#choi'});
  await den(`document.getElementById('cd-xo')?.offsetParent != null`, 'thẻ Cờ X O');
  await p.chay(`document.getElementById('cd-xo').scrollIntoView({block: 'center'}); 0`);
  await cho(300);
  if (ANH) await p.anh(path.join(ANH, ten + '-0-trang-chon.png'));
  await nut('#cd-xo');
  await den('!!window.G?.xo', 'mở sân cờ', 40);
  const tai = await p.chay(`performance.getEntriesByType('resource').map(q => [q.name.split('/').pop(), q.transferSize])`);
  ok(!/stage-|village|\.chunk|\.hero|shooter-b|race-b\w+\.js/.test(tai.map(q => q[0]).join(' ')), ten + ': tải nhầm thứ của xã: ' + tai.map(q => q[0]).join(' '));
  await cho(900);
  await anh('1-chuan-bi');

  // hai người một máy, nhìn từ trên cao: bên X thắng hai ván liền
  await nut('[data-v=hai]');
  await nut('[data-g=mao]');
  ok(await p.chay('XO.chon.ai[0]') == 'mao', ten + ': chọn Mão không ăn');
  await nut('#xo-vao');
  await luot(0);
  if (await p.chay('XO.chon.nhin') == 'vai') { await nut('#xo-nhin'); await cho(500); }
  for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) ok((await choO(x, z))[2] == 'CANVAS', `${ten}: lúc đầu không thấy hết bàn, khuất ô ${x}, ${z}`);
  await p.chay('DUNG = 0');
  await o(0, 0);
  await luot(1);
  await o(0, 0); // ô đã có quân: không được tính
  await cho(200);
  ok(await so() == 1, ten + ': đặt được vào ô đã có quân');
  await di([[2, -2], [1, 0], [3, -3]]);
  ok(await p.chay('XO.b.khung.join()') == '-4,-7,7,4', ten + ': bàn không nới ra: ' + await p.chay('XO.b.khung.join()'));
  await den('XO.san.k.join() == "-4.5,-7.5,7.5,4.5"', 'viền bàn trượt tới chỗ mới', 8);
  await luot(0);
  // kéo để dời bàn: không được đặt quân
  const x0 = await p.chay('XO.tam.x');
  await p.chay('DUNG = 1');
  await chuot('mousePressed', w * .6, h * .55);
  for (let i = 1; i < 6; i++) await chuot('mouseMoved', w * .6 - i * 14, h * .55);
  await chuot('mouseReleased', w * .6 - 70, h * .55);
  await p.chay('DUNG = 0');
  ok(await p.chay('XO.tam.x') > x0 + .3 && await so() == 4, ten + ': kéo bàn không ăn hoặc bị tính là đặt quân');
  const xa0 = await p.chay('XO.tam.xa');
  await chuot('mouseWheel', w / 2, h / 2, {button: 'none', buttons: 0, deltaX: 0, deltaY: 240});
  await cho(300);
  ok(await p.chay('XO.tam.xa') > xa0 * 1.1, ten + ': lăn chuột không thu nhỏ bàn');
  if (!dt) { // bàn phím: mũi tên rồi Enter
    await p.chay('XO.tam.x = XO.tam.z = 0; XO.tam.xa = 1; 0');
    for (const code of ['ArrowDown', 'Enter']) await p.goi('Input.dispatchKeyEvent', {type: 'keyDown', code, key: code});
    await den('XO.b.cac.length == 5 && XO.b.cac[4].join() == "3,-2"', 'đặt quân bằng bàn phím', 6);
  } else { // thu nhỏ hết cỡ thì phải chạm hai lần
    await p.chay('XO.tam.x = XO.tam.z = 0; XO.tam.xa = 3; 0');
    await cho(600);
    const cham = async (x, y) => { await p.goi('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]}); await p.goi('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); };
    const [a, c] = await choO(3, -2);
    await cham(a, c);
    await p.chay('DUNG = 0');
    await cho(300);
    ok(await so() == 4, ten + ': ô nhỏ mà chạm một lần đã đặt quân');
    await cham(a, c);
    await den('XO.b.cac.length == 5', 'chạm lần hai để đặt quân', 6);
    ok(await p.chay('XO.b.cac[4].join()') == '3,-2', ten + ': chạm lệch ô: ' + await p.chay('XO.b.cac[4].join()'));
  }
  await p.chay('XO.tam.x = XO.tam.z = 0; XO.tam.xa = 1; 0');
  await luot(1);
  await cho(500);
  await anh('2-dang-danh');
  await di([[2, -3], [2, 0], [0, -3], [3, 0], [1, -3], [4, 0]]);
  await den('XO.diem[0] == 1', 'X thắng ván đầu');
  await den(`document.getElementById('xo-lon').textContent.includes('thắng') && !document.getElementById('xo-lon').hidden`, 'báo thắng ván');
  await cho(300);
  await anh('3-thang-van');
  await den('XO.cho && XO.b.cac.length == 0', 'ván hai');
  ok(await p.chay('XO.b.luot == 1 && XO.san.k.join() == "-4.5,-4.5,4.5,4.5"'), ten + ': ván hai phải do O đi trước, bàn thu về như đầu');
  await di([[2, 2], [0, 0], [3, -1], [-1, -1], [-2, 2], [1, 1], [0, 2], [-2, -2], [2, 0], [-3, -3]]);
  await den(`!document.getElementById('xo-het').hidden`, 'bảng hết trận');
  ok(await p.chay('XO.diem.join()') == '2,0', ten + ': tỉ số sai ' + await p.chay('XO.diem.join()'));
  await cho(250);
  await anh('4-het-tran');

  // đấu với máy, nhìn sau lưng, bàn nới thật rộng
  await nut('#xo-doi');
  await den('XO.K.moBang', 'về màn chuẩn bị');
  await cho(300);
  await nut('[data-v=may]');
  await nut('[data-v=de]');
  await nut('#xo-vao');
  await luot(0);
  await nut('#xo-nhin');
  await cho(400);
  for (let n = 0; n < 9; n++) { // đi chéo ra xa dần, lần nào cũng đánh sát mép bàn
    await den('XO.cho || XO.van', 'máy đi');
    if (await p.chay('XO.van')) break;
    const [x, z] = await p.chay(`(() => { const k = XO.b.khung, x = ${n % 2} ? k[2] : k[0], z = k[1] + 3; XO.tam.x = x; XO.tam.z = z; return [x, z]; })()`);
    if (await p.chay(`XO.b.cac.some(c => c.join() == '${x},${z}')`)) continue;
    await cho(450);
    await di([[x, z]]);
  }
  ok(await p.chay('XO.b.khung[2] - XO.b.khung[0]') > 24, ten + ': đánh ra mép mà bàn không rộng thêm: ' + await p.chay('XO.b.khung.join()'));
  await p.chay('XO.tam.x = XO.tam.z = 0; XO.tam.xa = 3; 0');
  await cho(700);
  await anh('5-ban-rong');
  // đo tốc độ vẽ lúc bàn rộng; lấy khung tốn nhất vì lâu lâu mới có khung vẽ lại bóng hồ
  const [ms, ve] = await p.chay(`(() => { DUNG = 1; const g = XO.R.getContext(), px = new Uint8Array(4), t = thoiGianThat(); let ve = 0; for (let i = 0; i < 40; i++) { chayKhung(1); ve = Math.max(ve, XO.R.info.render.calls); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } const r = (thoiGianThat() - t) / 40; DUNG = 0; return [r, ve]; })()`);
  ok(ve < 160, `${ten}: bàn rộng mà tốn ${ve} lệnh vẽ`);
  await nut('#xo-ve');
  await den('XO.K.moBang', 'nút Quay lại về màn chuẩn bị');
  await nut('#xo-ve');
  await den(`!window.G && document.getElementById('cd-xo')?.offsetParent != null`, 'về chỗ chọn trò');
  loi.push(...(await p.chay('LOI')).map(t => ten + ': ' + t));
  console.log(`${ten}: tải ${(tai.reduce((a, q) => a + q[1], 0) / 1048576).toFixed(1)} MB, ${ms.toFixed(1)} ms mỗi khung, ${ve} lệnh vẽ (ba màn hình chạy cùng lúc)`);
};

luat();
// đo giờ nghĩ trước khi mở trình duyệt: chạy chung thì máy tranh nhau, số đo không đúng
const {lau} = dau('kho', 'vua', 4);
console.log(`máy kho nghĩ lâu nhất ${lau} ms`);
ok(lau < 200, `máy kho có nước nghĩ tới ${lau} ms, màn hình sẽ khựng`);
const bs = [], {goc, mc} = await moMay(26000 + process.pid % 1000);
try {
  if (ANH) fs.mkdirSync(ANH, {recursive: true});
  const CO = [['may-tinh', 1280, 720], ['dung', 390, 844], ['ngang', 740, 360]];
  for (const _ of CO) bs.push(await mo());
  for (const q of await Promise.allSettled([may(), ...CO.map((c, i) => choi(bs[i], goc, ...c))])) if (q.reason) loi.push(q.reason.message);
} catch (e) { loi.push(e.message); } finally {
  await Promise.all(bs.map(b => b.dong()));
  mc.kill();
}
console.log(loi.length ? 'HỎNG:\n- ' + loi.join('\n- ') : 'ĐẠT: Cờ X O');
process.exit(loi.length ? 1 : 0);
