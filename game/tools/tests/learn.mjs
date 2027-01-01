// Chơi trọn bài học mẫu như một em nhỏ: có lúc đúng, có lúc sai, ở ba cỡ màn hình. Khoảng một phút.
//   node tools/tests/learn.mjs [--shots=THƯ_MỤC]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';
import {DO_DUNG as B} from '../../src/learn/lessons/school-things.js';
import {cauCua, docCau, goiTen, henOn, khoi, NGAY, toiHan} from '../../src/learn/rules.js';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8);
const CONG = 24000 + process.pid % 1000, GOC = `http://localhost:${CONG}/`;
const cho = ms => new Promise(r => setTimeout(r, ms));
const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };

// ---- luật
const luat = () => {
  ok(goiTen(B, 'butDo') == 'red pen' && goiTen(B, 'ruler') == 'ruler', 'gọi tên: ' + goiTen(B, 'butDo'));
  ok(docCau(cauCua(['book', 'in', 'schoolbag'], B)).cho == 'in', 'câu đúng mà không đọc được');
  ok(docCau([khoi(B, 'book'), khoi(B, 'Put')]).loi == 0 && docCau(['Put', 'book', 'desk'].map(x => khoi(B, x))).loi == 2, 'chỉ sai chỗ trong câu');
  const nay = +new Date(2027, 0, 1, 9), ngay = q => Math.round((q.hen - +new Date(2027, 0, 1)) / NGAY);
  let q = henOn(undefined, true, nay);
  ok(ngay(q) == 1, 'từ mới phải hẹn ngày mai');
  ok(henOn(q, true, nay) == q, 'học lại trong ngày không được đẩy hẹn ra xa');
  q = henOn(q, true, q.hen + 1);
  ok(ngay(q) == 4, 'ôn đúng lần đầu phải cách 3 ngày: ' + ngay(q));
  ok(henOn(q, false, q.hen).bac == 0, 'quên thì về đầu');
  ok(toiHan({a: {hen: 5}, b: {hen: 50}}, 10).join() == 'a', 'từ tới hạn ôn');
  const co = new Set([...Object.keys(B.do), 'in', 'on', 'under']);
  for (const x of [...B.kham, ...B.nhat, ...B.tuDo, ...B.ghep.flatMap(m => [...m.can, ...m.them]), B.lan.dua, B.lan.muon]) ok(co.has(x), 'bài nhắc tới món không có: ' + x);
  for (const t in B.tu) ok(B.nhat.some(id => B.do[id].k == t), 'từ không được hỏi lần nào: ' + t);
};

// giọng đọc giả: nói xong ngay, ghi lại từng câu
const GIA = `window.HOC_NHANH = .25; window.DANOI = [];
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
Object.defineProperty(window, 'speechSynthesis', {value: {getVoices: () => [{lang: 'en-US', name: 'thu'}], addEventListener() {}, cancel() {}, speak(u) { DANOI.push(u.text); setTimeout(() => u.onend(), 30); }}});
window.NGA = 0; // dừng hình đúng lúc Bi ngã để kịp nhìn
setInterval(() => { for (let i = 0; i < 3 && !window.DUNG; i++) { window.chayKhung?.(1); if (!NGA && window.HOC?.C.bi.sao.visible) NGA = window.DUNG = 1; } }, 16);`;

const choi = async (b, ten, w, h) => {
  const p = await b.tab(), di = ten == 'may-tinh' ? 0 : 1;
  await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: GIA});
  await p.goi('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: !!di});
  const den = async (dk, t, giay = 20) => {
    for (let i = 0; i < giay * 20; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(50); }
    if (ANH) await p.anh(path.join(ANH, ten + '-HONG.png'));
    throw Error(`${ten}: chờ quá lâu: ${t} (${await p.chay(`[document.querySelector('#hb-loi b')?.textContent, document.querySelector('#hb-viec')?.textContent, JSON.stringify(window.HOC?.cham), LOI.join('; ')].join(' | ')`).catch(e => e.message)})`);
  };
  const nhan = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await p.goi('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1}); };
  const nut = async (chu, o = '#hb') => { // bấm nút theo chữ trên nút; bị che hay ngoài màn hình thì hỏng
    const tim = `[...document.querySelectorAll('${o} button')].find(e => e.textContent.trim() == ${JSON.stringify(chu)} && e.offsetParent && !e.disabled)`;
    await den('!!' + tim, `nút "${chu}"`);
    const [x, y, thay] = await p.chay(`(() => { const e = ${tim}, o = e.getBoundingClientRect(), x = o.left + o.width / 2, y = o.top + o.height / 2; return [x, y, e.contains(document.elementFromPoint(x, y))]; })()`);
    ok(thay, `${ten}: nút "${chu}" bị che hoặc nằm ngoài màn hình (${x | 0}, ${y | 0})`);
    await nhan(x, y);
  };
  const mon = async id => {
    await den(`HOC.cham?.includes('${id}')`, 'tới lượt chạm ' + id);
    const [x, y, q] = await p.chay(`(() => { DUNG = 1; const C = HOC.C, [x, y] = C.manHinh(C.vat['${id}'], C.vat['${id}'].userData.co[1] / 2); return [x, y, document.elementFromPoint(x, y)?.tagName]; })()`);
    ok(q == 'CANVAS', `${ten}: ${id} bị khung chữ che (${x | 0}, ${y | 0}: ${q})`);
    await nhan(x, y);
    await p.chay('DUNG = 0');
  };
  const chu = () => p.chay(`document.querySelector('#hb-loi b').textContent`);
  const anh = async t => {
    await p.chay('DUNG = 1');
    const tran = await p.chay(`[...document.querySelectorAll('#hb button')].filter(e => e.offsetParent).filter(e => { const o = e.getBoundingClientRect(); return o.left < 0 || o.right > innerWidth || o.top < 0 || o.bottom > innerHeight; }).map(e => e.textContent).join()`);
    ok(!tran || await p.chay(`!document.querySelector('#hb-to').hidden`), `${ten} ${t}: nút tràn màn hình: ${tran}`);
    if (ANH) await p.anh(path.join(ANH, `${ten}-${t}.png`));
    await p.chay('DUNG = 0');
  };
  const cau = async L => { for (const q of cauCua(L, B)) await nut(q.t, '#hb-kho'); };

  // vào từ trang chọn như người thật
  await p.goi('Page.navigate', {url: GOC + '#hoc-tieu-hoc'});
  await den(`document.getElementById('cd-bai-${B.ma}')?.offsetParent != null`, 'thẻ bài học');
  await p.chay(`document.getElementById('cd-bai-${B.ma}').click(); 0`);
  await den('!!window.HOC', 'mở lớp', 30);
  await cho(700);
  await anh('0-bia');
  const tai = await p.chay(`performance.getEntriesByType('resource').map(q => [q.name.split('/').pop(), q.transferSize])`);
  ok(!/motions|stage-|village|\.chunk|\.hero|\.model|main-|shooter/.test(tai.join(' ')), ten + ': lớp học tải nhầm thứ của xã: ' + tai.map(q => q[0]).join(' '));
  const kb = Math.round(tai.reduce((a, q) => a + q[1], 0) / 1024);
  ok(kb < 3072, `${ten}: tải ${kb} KB, quá 3 MB`);

  await nut('Vào lớp');
  await cho(350);
  await anh('1-gio');
  await nut('Bắt đầu học');
  for (const [i, id] of B.kham.entries()) {
    await mon(id);
    if (i == 1) { await cho(120); await anh('2-kham'); }
    await den(`DANOI.some(t => /^an? ${B.do[id].k}$/.test(t))`, 'nghe tên ' + id);
  }
  // nhặt: lượt đầu cố ý sai hai lần
  for (const [i, id] of B.nhat.entries()) {
    const t = `Pick up the ${goiTen(B, id)}, please.`;
    await den(`DANOI.includes(${JSON.stringify(t)})`, t);
    if (!i) {
      await den(`HOC.cham`, 'lượt nhặt');
      ok(await chu() == 'Nghe nhé...', ten + ': lần đầu phải giấu chữ để tập nghe, đang hiện ' + await chu());
      await mon('butXanh');
      await den(`DANOI.includes("That's a blue pen. The red pen, please.")`, 'cô nhắc khi nhặt nhầm');
      await den(`HOC.cham && document.querySelector('#hb-loi b').textContent == ${JSON.stringify(t)}`, 'sai một lần thì hiện chữ');
      await mon('chiDo');
      await den(`HOC.cham && HOC.C.vat.book.scale.x < .6`, 'sai hai lần thì thu nhỏ món khác');
      await cho(100);
      await anh('3-nhat');
    }
    await mon(id);
    await den(`DANOI.some(t => /^Yes! An? ${goiTen(B, id)}!$/.test(t))`, 'khen sau khi nhặt ' + id);
  }
  // bảo Bi
  for (const [i, m] of B.ghep.entries()) {
    if (!i) { // sai trật tự, rồi câu đúng ngữ pháp nhưng sai chỗ
      await nut('the book', '#hb-kho'); await nut('Put', '#hb-kho'); await cho(400); await anh('4-o'); await nut('in', '#hb-kho'); await nut('the schoolbag', '#hb-kho');
      await nut('Bảo Bi!');
      await den(`DANOI.includes('Hmm? Start with "Put".')`, 'Bi không hiểu câu sai trật tự');
      await cho(300);
      await cau(['book', 'on', 'schoolbag']);
      await nut('Bảo Bi!');
      await den(`DANOI.includes('Look! The book is on the schoolbag.')`, 'Bi làm đúng theo câu sai chỗ');
      await anh('4-tren-cap');
      await den(`document.querySelector('#hb-kho .nhac')`, 'gợi ý khối tiếp theo');
    }
    await cau(m.can);
    await anh('4-ghep' + i);
    await nut('Bảo Bi!');
    await den(`DANOI.includes(${JSON.stringify(`Great! The ${goiTen(B, m.can[0])} is ${m.can[1]} the ${goiTen(B, m.can[2])}.`)})`, 'khen câu ' + i);
    await anh('4-xong' + i);
  }
  await den(`DANOI.includes('Now you are the boss! Try funny sentences.')`, 'phần thử thoải mái');
  await cau(['desk', 'on', 'book']);
  await nut('Bảo Bi!');
  await den('NGA', 'Bi ngã vì bàn nặng');
  await anh('4-nang');
  await den(`DANOI.some(t => /Poor Bi/.test(t))`, 'cô cười Bi');
  await cau(['ruler', 'in', 'chair']);
  await nut('Bảo Bi!');
  await den(`DANOI.some(t => /You can't put it in the chair/.test(t))`, 'ghế không bỏ vào được');
  await cau(['book', 'under', 'schoolbag']);
  await nut('Bảo Bi!');
  await den(`DANOI.some(t => /is under the schoolbag/.test(t))`, 'sách dưới cặp');
  await anh('4-duoi-cap');
  await nut('Học tiếp');
  // bạn Lan
  await nut("I'm eight years old.");
  await den(`DANOI.includes(${JSON.stringify(B.lan.sai)})`, 'Lan không hiểu');
  await anh('5-lan');
  await nut('Yes, here you are.');
  for (const t of ['Can', 'I', 'borrow', 'your', 'pencil?']) await nut(t, '#hb-kho');
  await nut('Hỏi bạn');
  await den(`DANOI.includes('My pencil? Or my eraser?')`, 'Lan hỏi lại');
  await nut('eraser?', '#hb-kho');
  await anh('5-hoi');
  await nut('Hỏi bạn');
  await nut('Thank you!');
  // đóng dấu
  await den(`document.querySelector('#hb-tu')`, 'đóng dấu');
  await cho(500);
  await anh('6-dau');
  const so = await p.chay(`JSON.parse(localStorage.getItem('chaybay.hoc'))`);
  ok(so.bai[B.ma]?.lan == 1 && Object.keys(so.tu).length == 6, ten + ': sổ học tập ghi sai: ' + JSON.stringify(so));
  ok(await p.chay('HOC.sai.pen') == 2 && await p.chay('HOC.sai.eraser') == 1 && !await p.chay('HOC.sai.book'), ten + ': đếm từ sai: ' + await p.chay('JSON.stringify(HOC.sai)'));
  const ve = await p.chay('HOC.C.R.info.render.calls + " lần vẽ, " + HOC.C.R.info.render.triangles + " tam giác"');
  await nut('Xong');
  await den(`!window.HOC && document.getElementById('cd-bai-${B.ma}')?.offsetParent != null`, 'về trang chọn');
  loi.push(...(await p.chay('LOI')).map(t => ten + ': ' + t));
  console.log(`${ten}: tải ${kb} KB, ${ve}`);
};

const bs = [], mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
try {
  if (ANH) fs.mkdirSync(ANH, {recursive: true});
  luat();
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  const CO = [['may-tinh', 1280, 720], ['dung', 390, 844], ['ngang', 740, 360]];
  for (const _ of CO) bs.push(await mo());
  for (const q of await Promise.allSettled(CO.map((c, i) => choi(bs[i], ...c)))) if (q.reason) loi.push(q.reason.message);
} catch (e) { loi.push(e.message); } finally {
  for (const b of bs) await b.dong();
  mc.kill();
}
console.log(loi.length ? 'HỎNG:\n- ' + loi.join('\n- ') : 'ĐẠT: bài học mẫu');
process.exit(loi.length ? 1 : 0);
