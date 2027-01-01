// Thử trang chọn: ba thể loại, bốn trường, nút Quay lại, và mỗi lựa chọn chỉ tải phần của mình. Khoảng một phút.
//   node tools/tests/home.mjs [--shots=THƯ_MỤC]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';
import {TRUONG} from '../../src/village/region/schools.js';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8);
const CONG = 23000 + process.pid % 1000, GOC = `http://localhost:${CONG}/`;
const cho = ms => new Promise(r => setTimeout(r, ms));
const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
const den = async (p, dk, giay, ten) => {
  for (let i = 0; i < giay * 10; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(100); }
  throw Error(`chờ quá lâu: ${ten} (${await p.chay(`location.hash + ' ' + (document.getElementById('tai-viec')?.textContent || '') + ' ' + LOI.join('; ')`).catch(e => e.message)})`);
};
const daTai = p => p.chay(`performance.getEntriesByType('resource').map(q => q.name.split('/').pop()).join(' ')`);
const anh = async (p, ten) => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); await p.anh(path.join(ANH, ten + '.png')); } };
const buoc = p => p.chay(`[...document.querySelectorAll('#cd section:not([hidden]) .the')].map(e => e.id).join()`);
const bam = async (p, id) => { // bấm thật bằng chuột, nút bị che hay nằm ngoài màn hình thì hỏng
  const [x, y] = await p.chay(`(() => { const e = document.getElementById('${id}'); e.scrollIntoView({block: 'center'}); const o = e.getBoundingClientRect(); return [o.left + o.width / 2, o.top + o.height / 2]; })()`);
  for (const type of ['mousePressed', 'mouseReleased'])
    await p.goi('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1});
  await cho(150);
};
const moTrang = async (p, h = '') => {
  await p.goi('Page.navigate', {url: 'about:blank'});
  await p.goi('Page.navigate', {url: GOC + h});
  await den(p, `!!document.querySelector('#cd .the')`, 15, 'trang chọn');
};

const trangChon = async b => {
  const p = await b.tab();
  const co = (width, height) => p.goi('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: width < 900});
  await moTrang(p);
  await cho(600);
  ok(await buoc(p) == 'cd-xa,cd-hoc,cd-choi', 'bước một phải có đúng ba thể loại: ' + await buoc(p));
  ok(!/stage-|village|\.chunk|\.hero|\.js\b/.test(await daTai(p)), 'chưa chọn mà đã tải bản đồ hoặc mã 3D: ' + await daTai(p));
  for (const [ten, w, h] of [['ngang', 1280, 720], ['dien-thoai-doc', 390, 844], ['dien-thoai-ngang', 844, 390]]) {
    await co(w, h);
    for (const [id, cac] of [['', ''], ['cd-hoc', TRUONG.map(t => 'cd-' + t.ma).join()], ['cd-choi', 'cd-con,cd-ban,cd-dua']]) {
      if (id) {
        await bam(p, id);
        ok(await buoc(p) == cac, `${ten}: bấm ${id} ra ${await buoc(p)}`);
      }
      await cho(250);
      ok(await p.chay('document.documentElement.scrollWidth <= innerWidth && document.getElementById("cd").scrollWidth <= innerWidth'), `${ten} ${id}: tràn ngang`);
      await anh(p, `${ten}-${id || 'dau'}`);
      if (id) {
        await bam(p, 'cd-lui');
        await den(p, `!document.querySelector('[data-buoc=""]').hidden`, 3, 'Quay lại về bước một');
      }
    }
  }
  await co(960, 540);
  // mở thẳng #hoc; nút Quay lại của trình duyệt sau khi đã vào xã thì về đúng chỗ chọn trường
  await moTrang(p, '#hoc');
  ok(await buoc(p) == TRUONG.map(t => 'cd-' + t.ma).join(), 'mở thẳng #hoc không ra bốn trường');
  await bam(p, 'cd-lui');
  ok(await buoc(p) == 'cd-xa,cd-hoc,cd-choi', 'mở thẳng #hoc rồi Quay lại không về bước một');
  await bam(p, 'cd-hoc');
  await bam(p, 'cd-thcs');
  await den(p, '!!window.G', 60, 'vào xã từ trường THCS');
  await p.chay('history.back(); 0').catch(() => {});
  await den(p, `!window.G && document.getElementById('cd-thcs')?.offsetParent != null`, 15, 'lùi về chỗ chọn trường');
  loi.push(...await p.chay('LOI'));
};

const truong = async (b, L) => {
  const p = await b.tab();
  for (const t of L) {
    await moTrang(p, '#hoc');
    await bam(p, 'cd-' + t.ma);
    if (t.ma == 'tieu-hoc') { // trường đã có bài: hỏi thêm vào lớp hay ra thăm
      ok(await buoc(p) == 'cd-bai-lop3-do-dung,cd-tham-tieu-hoc', 'Tiểu học ra ' + await buoc(p));
      await anh(p, 'chon-tieu-hoc');
      await bam(p, 'cd-tham-tieu-hoc');
    }
    await den(p, `document.getElementById('tai-ten')?.textContent == ${JSON.stringify(t.n)}`, 10, 'màn tải ghi tên ' + t.n);
    await den(p, '!!window.G?.tran.xa', 60, 'tới ' + t.n);
    for (let i = 0; i < 12; i++) { await p.chay('chayKhung(5); 0'); await cho(100); }
    const [x, y, kieu, ket] = await p.chay('(() => { const {vt, kieu} = G.tran.xa; return [vt.x, -vt.z, kieu, !!document.querySelector("#chao:not([hidden])")?.offsetParent]; })()');
    ok(Math.hypot(x - t.dungO[0], y - t.dungO[1]) < 1, `${t.n}: đứng ở ${x.toFixed(0)}, ${y.toFixed(0)}, không phải chỗ đã chọn`);
    ok(kieu == 'di' && !ket, `${t.n}: chưa đi lại được ngay (${kieu})`);
    ok(!/(^| )(shooter|nem-con)-[^ ]*\.js/.test(await daTai(p)), t.n + ': tải cả mã của trò chơi');
    await anh(p, 'truong-' + t.ma);
  }
  loi.push(...await p.chay('LOI'));
};

const bs = [];
try {
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  // mỗi phần một trình duyệt riêng: thẻ nằm sau bị trình duyệt làm chậm lại
  bs.push(await mo(), await mo());
  await Promise.all([trangChon(bs[0]), truong(bs[1], TRUONG)]);
} catch (e) { loi.push(e.message); } finally {
  for (const b of bs) await b.dong();
  mc.kill();
}
console.log(loi.length ? 'HỎNG:\n- ' + loi.join('\n- ') : 'ĐẠT: trang chọn');
process.exit(loi.length ? 1 : 0);
