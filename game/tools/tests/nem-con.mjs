// Thử màn "Đại Chiến Ném Còn": từng đòn và từng chiêu, nút trên điện thoại, lái xe, bản web, trọn trận máy đấu máy. Chừng một phút.
//   node tools/tests/nem-con.mjs             chạy trên ../game.html và server/public đã dựng
//   node tools/tests/nem-con.mjs --tran=12   chỉ cho máy đấu máy nhiều trận ở cả ba mức, để xem hai đội có cân sức không
// Hỏng nếu: ném không trúng, tụ lực không mạnh hơn, bắt còn không ăn, chiêu không ra, nút bấm không ăn hoặc đè nhau, xe không chạy, trận không kết thúc.
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), CONG = 16000 + process.pid % 1000;
const doi = ten => process.argv.find(a => a.startsWith('--' + ten + '='))?.split('=').slice(1).join('=');
const GAME = pathToFileURL(doi('game') || path.join(GOC, '..', 'game.html')).href + '#c=1&ban=1&con=1';
const cho = ms => new Promise(r => setTimeout(r, ms)), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };

// Hai người đứng đối mặt giữa đường, cách nhau `cach` mét, không ai tự đi. vao: người chơi, dich: địch.
const DAT = `window.dat = (phe, cach = 15) => {
  const {van, khu, P} = G.ban, cho = (q, m, t, y) => { const a = P(m, t), o = khu.cho(a.x, a.z), b = P(m + 1, t); Object.assign(q, {x: o.x, z: o.z, xCu: o.x, zCu: o.z, y: khu.nen.cao(o.x, o.z), h: 0, vx: 0, vz: 0, yaw: Math.atan2(b.x - a.x, b.z - a.z) + y, batTu: 0, mau: 100, chet: -1, giap: 0}); };
  document.querySelector('#bs-phe [data-doi="' + phe + '"]').click(); G.ban.batDau(); van.dem = .01; van.nhip(1 / 60); van.bo.con = 1e6;
  const r = window.toi = van.toi, d = window.dich = van.ds.find(q => q.doi != r.doi);
  for (const q of van.ds) { q.may = false; q.di = [0, 0]; q.chieu.fill(0); if (q != r && q != d) cho(q, q.doi ? 1420 : 880, 0, 0); }
  cho(r, 1180, 0, Math.PI); cho(d, 1180 - cach, 0, 0); nham(r, d); nham(d, r);
};
window.nham = (r, d) => { const o = G.ban.van.mat(r); r.nham = {x: d.x, y: d.y + 1.1, z: d.z}; r.yaw = Math.atan2(d.x - r.x, d.z - r.z); r.pitch = Math.atan2(d.y + 1.1 - o.y, Math.hypot(d.x - r.x, d.z - r.z)); };
window.troi = (giay, f) => { for (let i = 0; i < giay * 60; i++) { f?.(); G.ban.van.nhip(1 / 60); } };
0`;

const chieu = async b => { // từng đòn, tính thẳng trên luật
  const p = await b.tab();
  await p.vao(GAME);
  await p.chay(DAT);
  const k = await p.chay(`(() => {
    const {van} = G.ban, K = {}, don = van.don; datHat(1); // số ngẫu nhiên từ một chỗ cố định, để cảnh thêm bớt đồ thì quả còn vẫn trúng như cũ
    dat(1); don.nem(toi); troi(1); K.nem = 100 - dich.mau;
    dat(1); toi.ngam = true; troi(1); K.luc = toi.luc; don.nem(toi); troi(1); K.tuluc = 100 - dich.mau;
    dat(1); don.nem(dich); troi(.12); don.batCon(toi); toi.dan = 1; troi(.6); K.bat = [toi.mau, toi.dan, toi.lua]; nham(toi, dich); don.nem(toi); troi(1); K.trale = 100 - dich.mau;
    dat(1); don.raChieu(toi, 0); troi(1.5); K.gio = 100 - dich.mau;
    dat(1); don.raChieu(toi, 1); troi(.2); don.nem(dich); troi(1.2); K.sen = [toi.mau, 100 - dich.mau];
    dat(1); toi.mau = 50; toi.yen = 0; const thayTruoc = van.thay(dich, toi); don.raChieu(toi, 2); troi(1); K.suong = [thayTruoc, van.thay(dich, toi), van.thay(toi, dich), Math.round(toi.mau)];
    dat(0); don.raChieu(toi, 0); troi(2); K.phao = Math.round(100 - dich.mau);
    dat(0); don.raChieu(toi, 1); troi(2); K.doi = Math.round(100 - dich.mau);
    dat(0); don.raChieu(toi, 2); troi(.9); K.bao = [van.mua.length, dich.mau]; let it = 100; troi(3.6, () => { it = Math.min(it, dich.mau); }); for (let i = 0; i < 2 && it > 85; i++) { dat(0); don.raChieu(toi, 2); troi(4.5, () => { it = Math.min(it, dich.mau); }); } K.mua = Math.round(100 - Math.min(it, dich.mau)); // còn rơi ngẫu nhiên, khoảng 7% số lần không quả nào trúng nên thử tối đa ba lần
    dat(0); toi.dan = 1; don.nem(toi); troi(2); K.nap = toi.dan;
    dat(0); don.day(toi); don.raChieu(toi, 0); K.hoi = [don.raChieu(toi, 0), toi.chieu[0] > 5];
    return K;
  })()`);
  console.log('Đòn đánh: ' + JSON.stringify(k));
  ok(k.nem == 21, 'ném thường không trúng đúng sức');
  ok(k.luc == 1 && k.tuluc > k.nem * 1.6, 'tụ lực không mạnh hơn');
  ok(k.bat[0] == 100 && k.bat[1] == 7 && k.bat[2] && k.trale > k.nem * 1.5, 'bắt còn hay Còn Trả Lễ hỏng');
  ok(k.gio >= 40, 'Còn Gió không trúng');
  ok(k.sen[0] == 100 && k.sen[1] > 0, 'Khiên Sen không hất trả');
  ok(k.suong[0] && !k.suong[1] && k.suong[2] && k.suong[3] > 52, 'Màn Sương không che hoặc không hồi máu');
  ok(k.phao > 15, 'Pháo Hoa không trúng');
  ok(k.doi >= 28, 'Còn Dội không trúng');
  ok(k.bao[0] == 1 && k.bao[1] == 100 && k.mua > 15, 'Mưa Còn không báo trước hoặc không trúng');
  ok(k.nap == 6, 'hết còn mà không lấy thêm');
  ok(!k.hoi[0] && k.hoi[1], 'chiêu chưa hồi mà vẫn ra được');
  loi.push(...await p.chay('LOI'));
};

const choi = async (b, dt) => { // bấm nút thật như người chơi
  const p = await b.tab(), ten = dt ? 'điện thoại' : 'máy tính';
  if (dt) {
    await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
    await p.goi('Emulation.setDeviceMetricsOverride', {width: 844, height: 390, deviceScaleFactor: 1, mobile: true});
  }
  await p.vao(GAME);
  ok(await p.chay(`(() => { const L = [...document.querySelectorAll('[id]')].map(e => e.id); return L.length == new Set(L).size; })()`), 'hai phần tử trùng id');
  await p.chay('Element.prototype.setPointerCapture = () => {}; ' + DAT + '; chayKhung(8); G.ban.batDau(); G.ban.van.dem = .01; chayKhung(5); 0');
  for (const [nut, man] of [['bs-dung', 'nghi'], ['bs-thoat', 'menu']]) {
    const {x, y} = await p.chay(`(() => { const r = document.getElementById('${nut}').getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; })()`);
    if (dt) {
      await p.goi('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
      await p.goi('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    } else for (const type of ['mousePressed', 'mouseReleased']) await p.goi('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1});
    await cho(100);
    ok(await p.chay(`G.ban.man == '${man}'`), `${ten}: bấm ${nut} không ăn`);
  }
  const cham = (n, id) => `document.querySelector('[data-n=${n}]').dispatchEvent(new PointerEvent('pointerdown', {pointerId: ${id}, bubbles: true})); document.querySelector('[data-n=${n}]').dispatchEvent(new PointerEvent('pointerup', {pointerId: ${id}, bubbles: true}));`;
  const phim = c => `dispatchEvent(new KeyboardEvent('keydown', {code: '${c}'})); dispatchEvent(new KeyboardEvent('keyup', {code: '${c}'}));`;
  const DE = q => `(() => { const L = [...document.querySelectorAll('${q}')].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect());
    return L.every(a => a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight) && !L.some((a, i) => L.some((b, j) => j > i && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6)); })()`;
  await p.chay('dat(1); chayKhung(3); 0');
  ok(await p.chay(DE(dt ? '#bs-tay [data-n], #bs-can, #bs-dung, #nc-con, #bs-mau, #bs-map' : '#nc-chieu, #nc-con, #bs-mau, #bs-map, #bs-dung')), ten + ': nút hay bảng đè nhau hoặc lòi ra ngoài');
  if (dt) {
    await p.chay('chayKhung(90); 0');
    ok(await p.chay('dich.mau < 100'), 'điện thoại: tâm chỉ đúng địch mà không tự ném');
  } else {
    await p.chay(`document.querySelector('body>canvas').dispatchEvent(new MouseEvent('mousedown', {button: 0})); chayKhung(40); dispatchEvent(new MouseEvent('mouseup', {button: 0})); 0`);
    ok(await p.chay('dich.mau < 100'), 'máy tính: bấm chuột mà không ném trúng');
  }
  await p.chay(`dat(1); ${dt ? cham('c0', 5) : phim('Digit1')} chayKhung(3); 0`);
  ok(await p.chay('toi.chieu[0] > 5'), ten + ': bấm chiêu không ra');
  await p.chay(`dat(1); toi.hoiBat = 0; ${dt ? cham('bat', 6) : phim('KeyE')} chayKhung(1); 0`);
  ok(await p.chay('toi.hoiBat > 0'), ten + ': bấm bắt còn không ăn');
  if (dt) await p.chay(cham('ngam', 7) + 'G.ban.van.toi.bop = false; 0');
  else await p.chay(`document.querySelector('body>canvas').dispatchEvent(new MouseEvent('mousedown', {button: 2})); 0`);
  await p.chay('dich.x += 1e3; chayKhung(75); 0');
  ok(await p.chay('toi.luc == 1'), ten + ': giữ tụ lực mà không đầy');
  // lên xe, lái, đổi ghế, xuống
  await p.chay((dt ? cham('ngam', 8) : `dispatchEvent(new MouseEvent('mouseup', {button: 2}));`) + ` { const v = G.ban.van, r = v.toi, c = window.xe = v.xe.find(c => c.k == 'bao'); r.x = c.x + 1.5 * Math.cos(c.yaw); r.z = c.z - 1.5 * Math.sin(c.yaw); r.y = c.y; chayKhung(2); } 0`);
  ok(await p.chay(`!document.getElementById('bs-xe').hidden`), ten + ': đứng cạnh xe mà không hiện nút lên xe');
  await p.chay(`document.getElementById('bs-xe').click(); window.x0 = xe.x; window.z0 = xe.z; for (let i = 0; i < 40; i++) { toi.di = [0, 1]; G.ban.van.nhip(1 / 60); } chayKhung(2); 0`);
  ok(await p.chay(`toi.xe === xe && Math.hypot(xe.x - x0, xe.z - z0) > 1.5`), ten + ': lên xe đạp ga mà xe không chạy');
  if (dt) ok(await p.chay(DE('#bs-tay [data-n], #bs-can, #bs-dung, #bs-xe, #bs-map, #bs-cho, #bs-mau, #nc-con')), 'điện thoại: ngồi xe thì nút và bảng đè nhau');
  ok(await p.chay(`(() => { const v = G.ban.van; v.doiGhe(toi); const g = toi.ghe, m = toi.dan; toi.hoi = 0; toi.nap = -1; toi.da = null; toi.dan = 5; v.don.nem(toi); const nem = toi.dan == 4; xe.v = 0; v.lenXuong(toi); return g == 1 && nem && !toi.xe; })()`), ten + ': đổi ghế, ném từ ghế khách hoặc xuống xe hỏng');
  ok(await p.chay(`(() => { const v = G.ban.van; v.bo.r = 1; v.bo.st = 60; for (let i = 0; i < 200; i++) v.nhip(1 / 60); chayKhung(3); return toi.chet >= 0; })()`), ten + ': đứng ngoài vòng bo mà không bị loại');
  loi.push(...await p.chay('LOI'));
};

const web = async b => { // bản web: từ màn chọn chế độ bấm vào, chỉ tải phần của khu đấu
  const mc = spawn(process.execPath, [path.join(GOC, 'server', 'index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
  try {
    await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
    const p = await b.tab(), den = async (dk, giay, ten) => { for (let i = 0; i < giay * 5; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(200); } throw Error('chờ quá lâu: ' + ten); };
    await p.goi('Page.navigate', {url: `http://localhost:${CONG}/`});
    await den(`!!document.getElementById('cd-con')`, 10, 'nút Ném còn ở màn chọn chế độ');
    await p.chay(`document.getElementById('cd-con').click()`);
    await den('!!window.G?.ban', 40, 'vào ném còn');
    ok(await p.chay(`document.querySelector('#bs-menu h1').textContent == 'Đại Chiến Ném Còn'`), 'bấm Ném còn mà vào nhầm màn');
    const t = await p.chay(`performance.getEntriesByType('resource').map(q => q.name.split('/').pop()).join(' ')`);
    ok(/khudau-/.test(t) && !/village-|stage-[23]|\.hero|(^| )dat-/.test(t), 'ném còn tải cả dữ liệu tham quan: ' + t);
    console.log(`Bản web tải ${(await p.chay(`performance.getEntriesByType('resource').reduce((s, q) => s + q.encodedBodySize, 0) / 1e6`)).toFixed(1)} MB`);
    await p.chay('G.ban.batDau(); G.ban.van.dem = .01; chayKhung(20); 0');
    loi.push(...await p.chay('LOI'));
  } finally { mc.kill(); }
};

const tran = async (b, muc, n, hat = 1) => { // máy đấu máy
  const p = await b.tab(), K = {muc, thang: [0, 0, 0], giay: [], ha: [0, 0]};
  await p.vao(GAME);
  await p.chay(`document.querySelector('#bs-muc [data-muc=${muc}]').click(); 0`);
  for (let i = 0; i < n; i++) {
    await p.chay(`{ const v = G.ban.van; datHat(${i * 7919 + hat}); G.ban.batDau(); v.toi.may = true; v.dem = .01; 0 }`);
    let x = null;
    for (let j = 0; j < 200 && !x; j++)
      x = await p.chay(`(() => { const v = G.ban.van; for (let i = 0; i < 600 && v.pha != 'xong'; i++) v.nhip(1 / 60); return v.pha == 'xong' ? {t: v.t, x: v.xong, h: [...v.ha]} : null; })()`);
    if (!x) { ok(false, `trận máy đấu máy mức ${muc} không kết thúc`); break; }
    K.thang[x.x]++;
    K.giay.push(Math.round(x.t));
    K.ha[0] += x.h[0];
    K.ha[1] += x.h[1];
  }
  loi.push(...await p.chay('LOI'));
  console.log(`Máy đấu máy, mức ${muc}: Đỏ thắng ${K.thang[0]}, Xanh thắng ${K.thang[1]}, hòa ${K.thang[2]}; giây mỗi trận ${K.giay.join(' ')}; hạ ${K.ha.join(' và ')}`);
  ok(K.ha[0] + K.ha[1] > 3 * n, 'máy đấu máy mà không ai ném trúng ai');
};

const viec = async f => { const b = await mo(1280, 720); try { await f(b); } catch (e) { loi.push(e.message); } finally { await b.dong(); } };
const N = +doi('tran') || 0;
if (N) await Promise.all(['de', 'vua', 'kho'].map(m => viec(b => tran(b, m, N))));
else await Promise.all([viec(async b => { await chieu(b); await tran(b, 'vua', 3); }), viec(async b => { await choi(b, false); await choi(b, true); }), ...(doi('game') ? [] : [viec(web)])]);
console.log(loi.length ? 'HỎNG: ' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
