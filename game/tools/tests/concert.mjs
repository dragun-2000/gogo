// Thử đêm hội Tết trên bản web, hai phần chạy cùng lúc, mỗi phần một trình duyệt:
//   1  tự tối lúc 18 giờ và tự sáng lúc 6 giờ, ban ngày trả lại đúng từng số, màn xem theo góc máy, hai người cùng xem thấy nhau
//   2  khách mở ra là đứng giữa phố: đi lại, nhảy lên sân khấu, hưởng ứng, chào bà con, xin lì xì, đánh trống, nhìn từ trên cao, thấy người khác nhảy
//   node tools/tests/concert.mjs [--phan=1|2] [--shots=THƯ_MỤC] [--phone]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';

if (!process.argv.some(a => a.startsWith('--phan='))) {
  const chay = n => new Promise(r => spawn(process.execPath, [fileURLToPath(import.meta.url), '--phan=' + n, ...process.argv.slice(2)], {stdio: 'inherit'}).once('exit', r));
  process.exit(Math.max(...await Promise.all([chay(1), chay(2)])));
}
const PHAN = +process.argv.find(a => a.startsWith('--phan=')).slice(7);
const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8), DT = process.argv.includes('--phone');
const CONG = 17000 + process.pid % 1000 + PHAN * 1000, cho = ms => new Promise(r => setTimeout(r, ms)), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
let b, n = 0;
const t0 = Date.now(), moc = t => console.log(`[${PHAN}] ${((Date.now() - t0) / 1000).toFixed(0)} giây: ${t}`);
try {
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  b = await mo(DT ? 390 : 1280, DT ? 844 : 720);
  const p = await b.tab();
  if (DT) { await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5}); await p.goi('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}]}); }
  const anh = async ten => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); await p.anh(path.join(ANH, `${DT ? 'dt' : 'mt'}-${++n}-${ten}.png`)); } };
  const den = async (dk, giay, ten) => { for (let i = 0; i < giay * 5; i++) { if (await p.chay(`chayKhung(1);!!(${dk})`)) return; await cho(200); } throw Error('chờ quá lâu: ' + ten); };
  if (PHAN == 2) await trongXa(p, {anh, den}); else {
  await p.vao(`http://localhost:${CONG}/#xa=1`);
  moc('đã vào xã');
  await p.chay('chayKhung(6)');
  await den('MANG.noi.dangNoi', 20, 'nối máy chủ');
  await p.chay(`document.getElementById('chao-tao').click();document.getElementById('nv-ten').value='An';document.getElementById('nv-xong').click();chayKhung(30);0`);
  const SO = `(() => { const g = G.tran, m = []; g.scene.traverse(e => { if (e.isHemisphereLight) m.push(e.intensity); }); return JSON.stringify([g.sun.intensity, g.sun.color.getHex(), g.DP.SUN.toArray(), g.scene.fog.near, g.scene.fog.far, g.scene.fog.color.getHex(), g.R.toneMappingExposure, g.scene.environmentIntensity, m, g.sky.material.uniforms.K.value, !!g.HET.loa]); })()`;
  const ngay = await p.chay(SO);
  ok(await p.chay('!G.tran.tet.dem && !G.tran.tet.cho'), 'ban ngày không được dựng gì của đêm hội');
  await anh('ngay');
  // 18 giờ: tự tối
  await p.chay('window.GIO_VN = 17.99; chayKhung(3)');
  ok(!await p.chay('G.tran.tet.dem'), 'trước 18 giờ còn là ban ngày');
  await p.chay('window.GIO_VN = 18; G.tran.tet.giaGio = 347; 0');
  await den('G.tran.tet.cho?.cha.visible', 90, 'lên đèn');
  moc('đã lên đèn');
  await p.chay('chayKhung(170)');
  await anh('dang-toi');
  await p.chay('chayKhung(300)');
  ok(await p.chay('G.tran.tet.k === 1'), 'đêm chưa tối hẳn');
  await p.chay('G.tran.tet.dao(); chayKhung(40); 0');
  await den('G.tran.tet.show?.nhom.visible && !G.tran.DGC.con', 60, 'dựng sân khấu và khu quanh Ngã Ba');
  await p.chay('chayKhung(20)');
  await anh('di-dao');
  const C = JSON.parse(await p.chay(`(() => { const d = G.tran.tet, c = d.cho, x = MANG.xa, t = (a, b) => { const w = c.W(a, 0, b); return x.nen.chan(w.x, w.z); }; return JSON.stringify([t(0, -17), t(0, 0), t(4, 20), c.soCat, G.tran.HET.tri, G.tran.R.info.render.calls]); })()`));
  ok(C[0], 'đi xuyên qua màn hình, trống');
  ok(!C[1], 'sàn tròn phải đứng được');
  ok(!C[2], 'chỗ khán giả phải đi được');
  console.log('vật liệu bị cắt', C[3]);
  // vào xem
  await p.chay('G.tran.tet.moCua(); chayKhung(2)');
  await anh('cong');
  const [vx, vy] = await p.chay(`(() => { const r = document.querySelector('.tt-vao').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
  for (const type of ['mousePressed', 'mouseReleased']) await p.goi('Input.dispatchMouseEvent', {type, x: vx, y: vy, button: 'left', clickCount: 1}); // bấm thật thì trình duyệt mới cho mở loa
  await den(`G.tran.tet.hud.man === 'xem'`, 60, 'mở màn xem');
  moc('đã vào màn xem');
  const xem = async (gio, may, ten) => { await p.chay(`G.tran.tet.giaGio = ${gio - 1}; chayKhung(8); G.tran.tet.giaGio = ${gio}; G.tran.tet.may.chon(${may}); chayKhung(24); 0`); await anh(ten); };
  await xem(347, -1, 'xem-tu-dong');
  ok(await p.chay(`document.querySelectorAll('.tt-may [data-may].phat').length === 1`), 'chưa báo máy đang phát');
  await den('G.tran.tet.nhac.phat.i === 4', 60, 'phát nhạc Giao Thừa');
  moc('đã có nhạc');
  await xem(110, 1, 'can-ca-si');
  ok(await p.chay(`!document.querySelector('.tt-loi').hidden && document.querySelector('.tt-cau').textContent.length > 8`), 'chưa hiện chữ hát');
  if (ANH && !DT) for (const [g, m] of [[30, 2], [60, 3], [410, 4], [190, 5], [290, 6], [300, 7], [140, 8]]) await xem(g, m, 'may' + (m + 1));
  if (DT) { await p.chay(`document.querySelector('.tt-nutmay').click(); chayKhung(2)`); await cho(500); await anh('chon-may'); await p.chay(`document.querySelector('.tt-dongtam').click()`); }
  // người thứ hai, nối thẳng vào máy chủ
  const ws = new WebSocket(`ws://localhost:${CONG}/noi`), nhan = [];
  await new Promise(r => { ws.onopen = r; });
  ws.onmessage = e => { if (typeof e.data == 'string') nhan.push(JSON.parse(e.data)); };
  const gui = x => ws.send(JSON.stringify(x));
  gui({k: 'vao', ten: 'Bình', anh: 'x', canh: 1}); gui({k: 'tet', v: 1});
  await cho(500);
  ok(nhan.some(x => x.k == 'tet' && Math.abs(x.gio - Date.now()) < 5000), 'máy chủ chưa báo giờ chung');
  gui({k: 'tetloi', t: 'Chúc  cả nhà <b>vui</b>'}); gui({k: 'tetloi', t: 'gửi dồn'}); gui({k: 'tetcam', i: 1});
  await cho(700);
  await p.chay('chayKhung(4)');
  ok(await p.chay(`document.querySelector('.tt-xem span').textContent === '2 người đang xem'`), 'số người xem chưa đúng: ' + await p.chay(`document.querySelector('.tt-xem span').textContent`));
  ok(await p.chay(`[...document.querySelectorAll('.tt-chuc li')].map(e => e.textContent).join('|') === 'Bình Chúc cả nhà <b>vui</b>'`), 'lời chúc chưa đúng');
  ok(nhan.some(x => x.cham), 'gửi dồn phải bị nhắc');
  await cho(3000);
  gui({k: 'tetloi', t: 'vào www.abc.com nhé'});
  await p.chay(`document.querySelector('.tt-chuc input').value = 'Năm mới bình an'; document.querySelector('.tt-chuc form').requestSubmit(); document.querySelector('[data-cam="2"]').click(); 0`);
  await cho(700);
  ok(nhan.some(x => x.loi?.join() == 'An,Năm mới bình an,' + x.loi?.[2]), 'người kia chưa nhận được lời chúc');
  ok(!nhan.some(x => /abc/.test(x.loi?.[1])), 'lời có địa chỉ web phải bị bỏ');
  ok(nhan.some(x => x.d?.[2] == 1), 'người kia chưa thấy giấy màu');
  await xem(377, -1, 'co-loi-chuc');
  ws.close();
  moc('xong phần xem chung');
  // rời ra, rồi 6 giờ sáng
  await p.chay(`document.querySelector('.tt-ra').click(); chayKhung(10); 0`);
  ok(await p.chay(`document.getElementById('tet').hidden && !document.body.dataset.tet && MANG.xa.dung`), 'rời đêm hội chưa về lại xã');
  await anh('ve-lai-xa');
  await p.chay('window.GIO_VN = 6; chayKhung(560)');
  ok(await p.chay('!G.tran.tet.dem && !G.tran.tet.cho.cha.visible && !G.tran.HET.loa'), '6 giờ sáng chưa tắt đèn');
  const sau = await p.chay(SO);
  ok(sau === ngay, `ban ngày không trả lại như cũ:\n${ngay}\n${sau}`);
  await anh('sang-lai');
  // nút đổi tay
  await p.chay(`document.getElementById('xa-dem').click(); 0`);
  await den('G.tran.tet.dem', 30, 'nút ban đêm');
  await p.chay(`chayKhung(5); document.getElementById('xa-dem').click(); 0`);
  await den('!G.tran.tet.dem', 30, 'nút ban ngày');
  }
  const L = await p.chay('LOI');
  ok(!L.length, L.join('\n'));
} catch (e) { loi.push(String(e.stack || e)); } finally { await b?.dong(); mc.kill(); }
console.log(loi.length ? 'HỎNG\n' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);

// phần 2: khách chưa tạo nhân vật vào thẳng đêm hội
async function trongXa(p, {anh, den}) {
  await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: 'setTimeout(() => { window.GIO_VN = 20; }, 0)'});
  await p.vao(`http://localhost:${CONG}/#xa=1&tet=1`);
  await p.chay('window.GIO_VN = 20; chayKhung(3)');
  await den('G.tran.tet?.pho && G.tran.tet.show.nhom.visible && MANG.noi.dangNoi', 90, 'dựng đêm hội');
  await p.chay(`G.tran.tet.giaGio = 110; window.X = MANG.xa; window.O = G.tran.tet; window.L = () => O.cho.L(X.vt.x, 0, X.vt.z);
    window.toi = (a, b, nx, nz) => { const w = O.cho.W(a, 0, b), e = O.cho.W(nx, 0, nz); Object.assign(X.vt, {x: w.x, z: w.z, y: X.nen.cao(w.x, w.z), toc: 0, h: 0, vh: 0}); X.quay.yaw = X.vt.huong = Math.atan2(e.x - w.x, e.z - w.z); X.veLai(); };
    window.phim = (code, type = 'keydown') => window.dispatchEvent(new KeyboardEvent(type, {code, bubbles: true})); chayKhung(12); 0`);
  moc('khách đã đứng trong phố');
  ok(await p.chay(`X.kieu === 'di' && !!document.body.dataset.hoi && document.getElementById('chao').hidden && !document.body.dataset.tet`), 'khách phải đứng ngay trong xã, không qua màn chào hay màn xem');
  ok(await p.chay('(p => Math.abs(p.x) < 2 && p.z > 8 && p.z < 24)(L())'), 'chưa đứng trước sân khấu');
  await anh('khach-vao');
  // đi bộ về phía sân khấu, đám đông né ra
  const z0 = await p.chay('L().z');
  await p.chay(`phim('KeyW'); chayKhung(30); phim('KeyW', 'keyup'); chayKhung(4); 0`);
  ok(await p.chay('L().z') < z0 - 1.5, 'bấm W mà không đi về phía sân khấu');
  ok(await p.chay('O.show.dong.U.toi.value.some(v => Math.hypot(v.x - L().x, v.y - L().z) < .5 && v.z > 1)'), 'đám đông chưa né người chơi');
  // nhảy lên sàn tròn rồi nhảy múa ở đó
  await p.chay('toi(0, 3.1, 0, -9); chayKhung(12); 0');
  ok(await p.chay(`O.live.viec`) === 'Nhảy lên sân khấu', 'chưa có nút lên sân khấu');
  await p.chay(`phim('KeyF'); chayKhung(50); 0`);
  ok(await p.chay('X.vt.y - O.cho.cha.position.y') > 1.1, 'chưa lên được sân khấu');
  await p.chay(`phim('Digit8'); chayKhung(20); 0`);
  ok(await p.chay('X.vt.tet?.i === 4 && O.show.dong.U.vui.value.z > 5'), 'nhân vật chưa nhảy, hay khán giả chưa hưởng ứng');
  await anh('tren-san');
  await p.chay(`phim('KeyW'); chayKhung(40); phim('KeyW', 'keyup'); 0`);
  ok(await p.chay('!X.vt.tet'), 'bước đi mà vẫn nhảy');
  // bà con, Ông Địa, trống, lân
  await p.chay(`{ const r = O.pho.dan[0]; for (const e of O.pho.dan) if (e != r) { e.x = 0; e.z = 70; } r.tt = 'dung'; r.hen = 99; toi(r.x + .5, r.z + 1, r.x, r.z); chayKhung(10); } 0`);
  ok(await p.chay('O.live.viec') === 'Chào hỏi', 'đứng cạnh bà con chưa có nút chào');
  await p.chay(`O.live.bamF(); chayKhung(10); 0`);
  ok(await p.chay(`document.querySelectorAll('#hoi-noi p:not([hidden])').length > 0`), 'chào rồi mà bà con không nói gì');
  await anh('chao-ba-con');
  await p.chay(`O.live.bamF(); chayKhung(3); { const r = O.pho.dan[0]; window.D0 = Math.hypot(r.x, r.z - 40); toi(0, 40, 0, 0); } chayKhung(50); 0`);
  ok(await p.chay(`(r => r.tt === 'theo' && (D0 < 3 || Math.hypot(r.x, r.z - 40) < D0))(O.pho.dan[0])`), 'rủ rồi mà bà con không đi theo');
  await p.chay(`{ const r = O.pho.dia; window.LX0 = +document.getElementById('hoi-dem').textContent.match(/(\\d+) lì/)?.[1] || 0; const l = O.pho.lan[0], d = Math.hypot(r.x - l.x, r.z - l.z); toi(r.x + (r.x - l.x) / d, r.z + (r.z - l.z) / d, r.x, r.z); chayKhung(9); } 0`);
  ok(await p.chay('O.live.viec') === 'Xin lì xì Ông Địa', 'đứng cạnh Ông Địa chưa xin lì xì được');
  await p.chay('O.live.bamF(); chayKhung(2); 0');
  ok(await p.chay(`+document.getElementById('hoi-dem').textContent.match(/(\\d+) lì/)?.[1] >= LX0 + 5`), 'Ông Địa chưa lì xì');
  // đoàn có lúc dừng múa tại chỗ: lân đứng nguyên nhưng Ông Địa vẫn lắc lư
  const lan0 = await p.chay('JSON.stringify([O.pho.lan[0].x, O.pho.lan[0].z, O.pho.dia.x, O.pho.dia.z])');
  await p.chay(`{ const t = O.pho.trong[1]; toi(t.x + 1.1, t.z + .4, t.x, t.z); chayKhung(9); } 0`);
  ok(await p.chay('O.live.viec') === 'Đánh trống hội', 'đứng cạnh trống chưa đánh được');
  await p.chay('O.live.bamF(); chayKhung(2); 0');
  ok(await p.chay('O.pho.trong[1].k > 0'), 'trống chưa rung');
  await p.chay(`{ const q = O.pho.lixi.find(q => !(q.an > 0) && q.z > 4); toi(q.x, q.z, 0, 0); window.Q = q; chayKhung(3); } 0`);
  ok(await p.chay('Q.an > 0'), 'chạm vào lì xì mà không nhặt');
  // người khác đứng cạnh nhảy và chúc
  const ws = new WebSocket(`ws://localhost:${CONG}/noi`), nhan = [];
  await new Promise(r => { ws.onopen = r; });
  ws.onmessage = e => { if (typeof e.data == 'string') nhan.push(JSON.parse(e.data)); };
  const gui = x => ws.send(JSON.stringify(x));
  gui({k: 'vao', ten: 'Bình', anh: 'x', canh: 1}); gui({k: 'tet', v: 1});
  await p.chay('toi(0, 17, 0, 0); chayKhung(2); 0');
  const v = JSON.parse(await p.chay('(w => JSON.stringify([w.x, X.nen.cao(w.x, w.z), w.z]))(O.cho.W(1.2, 0, 14.5))')), b2 = new ArrayBuffer(16), dv = new DataView(b2);
  dv.setUint8(0, 3); v.forEach((q, i) => dv.setFloat32(4 + i * 4, q)); ws.send(b2);
  await cho(700);
  await p.chay('chayKhung(3); 0');
  gui({k: 'tetcam', i: 4}); gui({k: 'tetloi', t: 'Vui quá cả nhà ơi'});
  await cho(600);
  await p.chay('chayKhung(16); 0');
  ok(await p.chay(`[...X.nguoi.values()].some(q => q.ten === 'Bình' && q.tet?.i === 4)`), 'chưa thấy người kia nhảy');
  ok(await p.chay(`[...document.querySelectorAll('#hoi-noi p')].some(e => /Vui quá/.test(e.textContent))`), 'lời chúc chưa hiện trên đầu người kia');
  await anh('hai-nguoi');
  await p.chay(`phim('Digit5'); chayKhung(3); 0`);
  await cho(500);
  ok(nhan.some(x => x.ai?.some(q => q[1] == 1)), 'người kia chưa nhận được thả tim');
  ws.close();
  ok(await p.chay('JSON.stringify([O.pho.lan[0].x, O.pho.lan[0].z, O.pho.dia.x, O.pho.dia.z])') !== lan0, 'đoàn lân không đi');
  // nhìn từ trên cao rồi về lại
  await p.chay(`document.getElementById('xa-cao').click(); chayKhung(4); O.dao(); chayKhung(14); 0`);
  ok(await p.chay(`X.kieu === 'cao' && !!document.body.dataset.hoi && G.tran.cam.position.y - O.cho.cha.position.y > 15`), 'chưa nhìn được từ trên cao');
  await anh('tu-tren-cao');
  await p.chay(`document.getElementById('xa-cao').click(); chayKhung(6); 0`);
  ok(await p.chay(`X.kieu === 'di'`), 'từ trên cao chưa về lại nhân vật');
  // sáng ra: hết hội, nút trả về chỗ cũ
  await p.chay('window.GIO_VN = 7; chayKhung(2); 0');
  await p.chay('for (let i = 0; i < 8; i++) chayKhung(55); 0');
  ok(await p.chay(`!O.dem && !document.body.dataset.hoi && document.getElementById('xa-tran').parentNode.id === 'xa-duoi'`), 'sáng rồi mà nút đêm hội còn');
}
