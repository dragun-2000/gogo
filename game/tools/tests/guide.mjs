// Thử lời chỉ dẫn lần đầu ở từng màn: tự hiện, chỉ đúng nút, nằm gọn trong màn hình, bấm Tiếp và Bỏ qua được, lần sau không hiện lại, nút "?" mở lại.
//   node tools/tests/guide.mjs [--shots=THƯ_MỤC] [--may=may-tinh|doc|ngang] [--man=xem,dao]
import fs from 'node:fs';
import path from 'node:path';
import {mo} from './browser.mjs';
import {cho, moMay, taoTrongTrang} from './server.mjs';

const so = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const ANH = so('shots'), CONG = 27000 + process.pid % 1000;
const loi = [], ok = (dk, t) => { if (!dk) { loi.push(t); console.log('HỎNG', t); } };
const {goc} = await moMay(CONG);
const MAY = {'may-tinh': [1280, 720], doc: [390, 844], ngang: [844, 390]};
// [địa chỉ, mã màn chờ hiện, việc cần làm trước, có đang đánh trận không]
const DUONG = [
  ['', 'chon'], ['#m=1', 'dao'], ['#m=1', 'xem', `document.getElementById('xa-cao').click()`],
  ['#m=1', 'nhan-vat', `document.getElementById('xa-ten').click()`],
  ['#dua=1&m=1', 'phong-dua'], ['#dua=1&m=1', 'dua-tran', `document.getElementById('pc-san').click()`, 1], ['#m=1&ban=1', 'ban'], ['#m=1&ban=1&con=1', 'con'],
  ['#m=1&ban=1', 'ban-tran', `document.getElementById('bs-vao').click()`, 1],
  ['#m=1&ban=1&con=1', 'con-tran', `document.getElementById('bs-vao').click()`, 1],
  ['#m=1&ban=1', 'sanh', `document.getElementById('bs-mang').click()`],
  ['#m=1&ban=1&phong=TK01', 'phong'], ['#m=1&ban=1&con=1&phong=LT01', 'phong'],
  ['#bai=lop3-do-dung', 'bai-hoc', `document.querySelector('#hb-to button').click()`], ['#xo=1', 'xo']
];
if (ANH) fs.mkdirSync(ANH, {recursive: true});
const b = await mo(1280, 720);
try {
  for (const [may, [width, height]] of Object.entries(MAY).filter(([k]) => !so('may') || k == so('may'))) {
    const t0 = await b.tab(), han = (q, t) => Promise.race([q, cho(20000).then(() => { throw Error('kẹt: ' + String(t).slice(0, 150)); })]);
    const p = {...t0, goi: (m, x) => han(t0.goi(m, x), m + JSON.stringify(x)), chay: m => han(t0.chay(m), m), anh: f => han(t0.anh(f), 'chụp ' + f)}, cham = may != 'may-tinh';
    await p.goi('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: cham});
    await p.goi('Emulation.setTouchEmulationEnabled', {enabled: cham, maxTouchPoints: cham ? 5 : 1});
    await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: `localStorage.setItem('chaybay.huongdan', ''); window.chayMai = setInterval(() => window.chayKhung?.(1), 30);`});
    await p.goi('Page.navigate', {url: goc});
    await cho(1500);
    await p.chay(`fetch('/tai-khoan').then(r => r.json()).then(x => x.co)`) || await taoTrongTrang(p, 'thu01', 'Minh');
    const den = async (dk, giay) => { for (let i = 0; i < giay * 5; i++) { if (await p.chay(dk).catch(() => false)) return true; await cho(200); } return false; };
    const bam = async s => {
      const o = await p.chay(`(() => { const e = document.querySelector('${s}'), r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return {x, y, tren: e.contains(document.elementFromPoint(x, y))}; })()`);
      ok(o.tren, `${may}: nút ${s} bị che`);
      for (const type of ['mousePressed', 'mouseReleased'])
        await p.goi('Input.dispatchMouseEvent', {type, x: o.x, y: o.y, button: 'left', clickCount: 1});
    };
    for (const [h, ma, lam, tran] of DUONG.filter(q => !(may == 'doc' && /^(ban|con)(-tran)?$/.test(q[1]))).filter(q => // dựng dọc thì hai trò này chỉ nhắc xoay máy
      !so('man') || so('man').split(',').includes(q[1]))) {
      const ten = `${may} ${ma}${/con=1/.test(h) ? ' (con)' : ''}`;
      await p.goi('Page.navigate', {url: 'about:blank'});
      await p.goi('Page.navigate', {url: goc + '/' + h});
      const xem = `(localStorage.getItem('chaybay.huongdan') || '').split(',').includes('${ma}') && !!document.getElementById('hd')`;
      if (lam) {
        if (ma == 'bai-hoc') await den(`!!document.querySelector('#hb-to button')`, 45);
        else if (!await den(`document.getElementById('hd') && document.getElementById('hd').getBoundingClientRect().width > 0 || !document.getElementById('tai') && !!document.getElementById('bs-menu')`, 45)) { ok(false, `${ten}: màn trước không hiện chỉ dẫn`); continue; }
        await p.chay(`${lam}; 0`);
      }
      if (!await den(xem, 45)) {
        ok(false, `${ten}: không hiện chỉ dẫn. ${await p.chay(`LOI.join('; ') + localStorage.getItem('chaybay.huongdan') + ' ' + (document.getElementById('tai-viec')?.textContent || '')`)}`);
        if (ANH) await p.anh(path.join(ANH, ten + '-hong.png'));
        continue;
      }
      let n = 0;
      for (let truoc = ''; n < 9; n++) {
        await cho(450);
        const o = await p.chay(`(() => { const e = document.getElementById('hd'); if (!e) return null; const r = e.getBoundingClientRect(), v = document.getElementById('hd-vien'), q = v.getBoundingClientRect();
          return {t: e.querySelector('p').textContent, p: e.dataset.p, gon: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, de: !v.hidden && e.dataset.p != 'giua' && r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom, trong: v.hidden || q.right > 0 && q.bottom > 0 && q.left < innerWidth && q.top < innerHeight}; })()`);
        if (!o) break;
        ok(o.gon && !o.de && o.trong, `${ten}: câu "${o.t}" ${!o.gon ? 'tràn màn hình' : o.de ? 'đè lên nút' : 'chỉ ra ngoài màn hình'}`);
        ok(o.t != truoc, `${ten}: bấm Tiếp không sang câu sau`);
        truoc = o.t;
        console.log(`${ten} ${n + 1}. [${o.p}] ${o.t}`);
        if (ANH) { await p.anh(path.join(ANH, `${ten}-${n + 1}.png`)); }
        if (tran && !cham) await den(`document.querySelector('#hd p')?.textContent != ${JSON.stringify(o.t)}`, 9); // tự sang
        else await bam('#hd button:last-child');
      }
      ok(n > 0 && n < 9, `${ten}: ${n} câu`);
      await cho(1600);
      ok(!await p.chay(`!!document.getElementById('hd')`), `${ten}: xem xong còn hiện lại`);
      const co = await p.chay(`!!document.querySelector('.hd-lai')`);
      if (co && !tran) {
        await bam('.hd-lai');
        await cho(200);
        ok(await p.chay(`!!document.getElementById('hd')`), `${ten}: nút ? không mở lại`);
        if (await p.chay(`document.querySelectorAll('#hd button').length`) > 1) {
          await bam('#hd button');
          ok(!await p.chay(`!!document.getElementById('hd')`), `${ten}: Bỏ qua không đóng`);
        }
      }
      const l = await p.chay('LOI.join("; ")');
      ok(!l, `${ten}: ${l}`);
    }
    await p.dong();
  }
} finally { await b.dong(); }
console.log(loi.length ? `Hỏng ${loi.length} chỗ:\n` + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
