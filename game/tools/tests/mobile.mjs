// Thử chơi chung trên điện thoại giả lập: thêm, bớt máy; chơi ngang; cần điều khiển; nhắc xoay máy. Khoảng nửa phút.
//   node tools/tests/mobile.mjs [--shots=THƯ_MỤC]
import fs from 'node:fs';
import path from 'node:path';
import {mo} from './browser.mjs';
import {dangKi, moMay} from './server.mjs';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8);
const CONG = 16000 + process.pid % 2000;
const cho = ms => new Promise(r => setTimeout(r, ms));
const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const {mc} = await moMay(CONG);
let b;
try {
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
  await p.vao(`http://localhost:${CONG}/#xa=1`);
  // đồng hồ giả của browser.mjs chạy theo giờ thật
  const DONG_HO = `{ let t = Date.now(); setInterval(() => { const n = Math.floor((Date.now() - t) * .06); t += n / .06; chayKhung(Math.min(n, document.body.dataset.p === 'xa' ? 6 : 30)); }, 5); } 0`;
  await p.chay(DONG_HO);
  const thay = q => p.chay(`(() => { const o = document.querySelector('${q}').getBoundingClientRect(); return o.width > 0 && o.left >= 0 && o.top >= 0 && o.right <= innerWidth && o.bottom <= innerHeight; })()`);
  await den('MANG.noi.dangNoi', 20, 'nối máy chủ');
  await den(`!document.getElementById('tai')`, 20, 'màn tải mở ra');
  await den(`document.body.dataset.xa === 'cao'`, 5, 'khách nhìn từ trên cao');
  await anh('a-khach');
  await cho(1500);
  // khách kéo một ngón để ngắm chỗ khác
  const nhin = () => p.chay('G.tran.cam.position.toArray().map(Math.round).join()');
  const n0 = await nhin();
  await cham('touchStart', [500, 200]);
  // kéo từng bước như người: kéo tức thì thì trình duyệt coi là vuốt mạnh và nuốt mất cú chạm kế tiếp
  for (let i = 1; i <= 12; i++) { await cham('touchMove', [500 - i * 17, 200 - i * 7]); await cho(16); }
  await cham('touchEnd');
  await den(`G.tran.cam.position.toArray().map(Math.round).join() !== '${n0}'`, 5, 'khách kéo thì cảnh đi theo');
  ok(await p.chay(`document.querySelector('#xh-on>button').getBoundingClientRect().right <= document.getElementById('xa-bd').getBoundingClientRect().left`), 'nút online đè nút Bản đồ');
  await anh('b-khach');
  // chat: mặc định chỉ là nút nhỏ, khách bấm vào thì đọc được, muốn gửi thì phải đăng nhập
  await den(`document.querySelector('#xh-chat>button')?.offsetParent`, 10, 'nút trò chuyện');
  ok(await p.chay(`document.querySelector('#xh-chat>div').hidden`), 'bảng chat mở sẵn, che mất cảnh');
  await bam('#xh-chat>button');
  await bam('#xh-chat .hoi');
  await den(`document.getElementById('xh-bang')`, 5, 'bảng đăng kí');
  await anh('c-tao');
  await bam('#xh-bang [data-o=dk] .chinh');
  await den(`document.querySelector('#xh-bang [data-o=dk] .loi').textContent`, 5, 'nhắc điền đủ các ô');
  await dangKi(p, bam);
  await den(`document.body.dataset.xa === 'di' && !document.getElementById('xh-bang')`, 8, 'đăng kí xong thì vào xã');
  await p.chay(`const i_ = document.querySelector('#xh-chat input'); i_.value = 'Chào cả xã'; i_.form.requestSubmit(); 0`);
  await den(`document.querySelector('#xh-chat ol')?.textContent.includes('Chào cả xã')`, 5, 'câu vừa gửi hiện trong bảng chat');
  await anh('c2-chat');
  await bam('#xh-chat h2 button');
  ok(await p.chay(`document.querySelector('#xh-chat>div').hidden`), 'bấm thu mà bảng chat còn mở');
  for (const q of ['#xa-can', '#xa-nhay', '#xa-bay', '#xa-che', '#xh-chat>button', '#xh-on>button', '#xa-nho', '#xa-ten']) ok(await thay(q), 'trong xã không thấy hết ' + q);
  // tiếng: chạm rồi thì loa phải mở, kho tiếng đủ, và có sóng âm thật chạy ra loa
  const nghe = () => p.chay(`(async () => {
    if (!TIENG.loa) return -1;
    const a = TIENG.loa.context, n = window.doTieng ??= a.createAnalyser(), b = new Float32Array(n.fftSize);
    TIENG.loa.connect(n);
    let to = 0;
    for (let i = 0; i < 25; i++) { await new Promise(r => setTimeout(r, 30)); n.getFloatTimeDomainData(b); for (const x of b) to = Math.max(to, Math.abs(x)); }
    return a.state === 'running' ? +to.toFixed(4) : -2;
  })()`);
  await den('Object.keys(TIENG.kho).length === 17', 20, 'kho tiếng đủ 17 tiếng');
  await cho(1500);
  const toXa = await nghe();
  ok(toXa > .01, 'trong xã không có tiếng: ' + toXa);
  const d0 = await p.chay('MANG.xa.vt.di');
  await cham('touchStart', [90, 296]);
  await cham('touchMove', [90, 236]);
  await den(`MANG.xa.vt.di > ${d0} + 4`, 10, 'đẩy cần thì đi');
  await anh('d-di');
  await cham('touchEnd');
  // chạm nút bay thì cưỡi, chạm lần nữa thì xuống
  await bam('#xa-bay');
  await bam('#xa-nhay');
  await den('MANG.xa.vt.cuoi && MANG.xa.vt.bay > 15', 10, 'chạm Bay rồi Bay cao thì lên cao');
  await anh('d2-bay');
  await bam('#xa-bay');
  await den('!MANG.xa.vt.cuoi && !MANG.xa.vt.dap && !MANG.xa.vt.bay', 10, 'chạm Xuống thì đáp đất');
  await co(390, 844);
  await cho(300);
  for (const q of ['#xa-can', '#xa-nhay', '#xa-bay', '#xa-che', '#xh-chat>button', '#xh-on>button']) ok(await thay(q), 'cầm dọc trong xã không thấy hết ' + q);
  await anh('e-di-doc');
  await co(844, 390);
  // bảng âm thanh: không còn nhạc nền, chỉ còn tiếng chim gió
  await bam('#xa-am');
  await den(`!document.getElementById('at').hidden && BANG_AM.nen && BANG_AM.to > .1`, 8, 'tiếng chim gió khi tham quan');
  ok(!await p.chay(`document.querySelector('[data-nhac]') || 'nhac' in TIENG.kho`), 'vẫn còn nhạc nền');
  await bam('[data-nen="0"]');
  await den('BANG_AM.to < .01', 5, 'tắt tiếng nền');
  await anh('e-am-thanh');
  await bam('#at-dong');
  // sang phòng đua: trang riêng, tự nhớ tài khoản
  loi.push(...await p.chay('LOI'));
  await p.vao(`http://localhost:${CONG}/#dua=1&m=1`);
  await p.chay(DONG_HO);
  await den(`window.MANG?.man.phong && !document.getElementById('pc-san').disabled && !document.getElementById('tai')`, 20, 'vào phòng');
  const so = () => p.chay(`[0, 1].map(d => +document.getElementById('pc-m' + d).textContent).join()`);
  ok(await so() === '0,0', 'mặc định phải không có máy, đang là ' + await so());
  await anh('1-phong');
  await co(390, 844);
  await cho(300);
  await anh('0-phong-doc');
  const [rong, tran] = await p.chay(`[innerWidth, [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > 391).map(e => (e.id || e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().right)).slice(0, 8).join(', ')]`);
  ok(rong === 390, `trang bị tràn ngang, rộng ${rong}: ${tran}`);
  await co(844, 390);
  await bam('#pc-du');
  await den(`[0, 1].map(d => +document.getElementById('pc-m' + d).textContent).join() === '3,4'`, 5, 'thêm đủ 8');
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
  await cho(1200);
  ok(await p.chay(`[...document.querySelectorAll('.xh')].every(e => !e.offsetWidth)`), 'đang đua mà nút online, trò chuyện còn hiện');
  const toTran = await nghe();
  ok(toTran > .05 && await p.chay(`'lang' in TIENG.vong`), 'trong trận không có tiếng: ' + toTran);
  await bam('#am');
  await cho(900);
  const toTat = await nghe();
  ok(toTat < .002, 'tắt tiếng mà vẫn kêu: ' + toTat);
  await bam('#am');
  console.log(`Tiếng to nhất: xã ${toXa}, trận ${toTran}, lúc tắt ${toTat}`);

  // điện thoại không hiện chữ thông báo, thay vào đó mỗi loại tin một tiếng
  ok(await p.chay(`(() => { G.tran.bao('thử'); return document.getElementById('tb').children.length; })()`) === 0, 'vẫn hiện chữ thông báo');
  ok(await p.chay(`(() => {
    const cu = AudioContext.prototype.createOscillator; let n = 0;
    AudioContext.prototype.createOscillator = function () { n++; return cu.call(this); };
    const cam = ['nham', 'lach', 'dinh', 'trung', 'chan', 'ha', 'khong', 'toc', 'khien', 'go', 'suong', 'ten', 'trong', 'coc', 'nom', 'canh']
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
  // hàng nút góc phải: loa và Rời trận, kể cả lúc chữ dài "Bấm lần nữa để rời"
  const gocPhai = () => p.chay(`(() => {
    const [a, b, c] = ['am', 'tr-roi', 'bang'].map(i => document.getElementById(i).getBoundingClientRect());
    return a.width > 0 && b.width > 0 && a.left >= c.right && a.right <= b.left && b.right <= innerWidth && b.top >= 0 && document.getElementById('tr-roi').scrollWidth <= Math.ceil(b.width);
  })()`);
  for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
    await co(w, h);
    await cho(200);
    ok(await gocPhai(), `nút Rời trận bị lẹm hoặc đè, màn ${w}×${h}`);
    await bam('#tr-roi');
    ok(await p.chay(`document.getElementById('tr-roi').classList.contains('chac')`) && await gocPhai(), `nút Bấm lần nữa để rời bị lẹm hoặc đè, màn ${w}×${h}`);
    await anh('3b-roi-' + w);
    await den(`!document.getElementById('tr-roi').classList.contains('chac')`, 6, 'nút Rời trận trở lại như cũ');
  }
  await co(844, 390);
  await cho(200);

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
  // ghi độ cao ở từng khung hình: máy bận thì nhiều khung chạy dồn một lượt, hẹn giờ sẽ lỡ mất cú nhảy
  await p.chay('window.caoNhat = 0; { const f = () => { caoNhat = Math.max(caoNhat, G.me.h); requestAnimationFrame(f); }; f(); } 0');
  await cham('touchStart', [215, 270, 0], [nx, ny, 1]);
  await den('caoNhat > .3', 4, 'nhảy trong khi giữ cần');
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
  ok(await p.chay(`getComputedStyle(document.getElementById('xoay')).display`) === 'none', 'bấm Chơi dọc mà lời nhắc còn đó');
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
