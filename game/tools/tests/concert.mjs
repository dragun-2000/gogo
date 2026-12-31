// Thử đêm hội Tết trên bản web: tự tối lúc 18 giờ và tự sáng lúc 6 giờ, ban ngày trả lại đúng từng số, vào xem, đổi máy,
// hai người cùng xem thấy nhau, gửi lời chúc, rời ra lại đi được. Khoảng hai phút.
//   node tools/tests/concert.mjs [--shots=THƯ_MỤC] [--phone]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8), DT = process.argv.includes('--phone');
const CONG = 17000 + process.pid % 2000, cho = ms => new Promise(r => setTimeout(r, ms)), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
let b, n = 0;
const t0 = Date.now(), moc = t => console.log(`${((Date.now() - t0) / 1000).toFixed(0)} giây: ${t}`);
try {
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  b = await mo(DT ? 390 : 1280, DT ? 844 : 720);
  const p = await b.tab();
  if (DT) { await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5}); await p.goi('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}]}); }
  const anh = async ten => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); await p.anh(path.join(ANH, `${DT ? 'dt' : 'mt'}-${++n}-${ten}.png`)); } };
  const den = async (dk, giay, ten) => { for (let i = 0; i < giay * 5; i++) { if (await p.chay(`chayKhung(1);!!(${dk})`)) return; await cho(200); } throw Error('chờ quá lâu: ' + ten); };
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
  const C = JSON.parse(await p.chay(`(() => { const d = G.tran.tet, c = d.cho, x = MANG.xa, t = (a, b) => { const w = c.W(a, 0, b); return x.nen.chan(w.x, w.z); }; return JSON.stringify([t(0, -12), t(0, 0), t(4, 20), c.soCat, G.tran.HET.tri, G.tran.R.info.render.calls]); })()`));
  ok(C[0] && C[1], 'đi xuyên qua sân khấu');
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
  ok(nhan.some(x => x.loi?.join() == 'An,Năm mới bình an'), 'người kia chưa nhận được lời chúc');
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
  await p.chay(`chayKhung(5); document.getElementById('xa-dem').click(); chayKhung(500); 0`);
  ok(await p.chay('!G.tran.tet.dem'), 'nút ban ngày');
  const L = await p.chay('LOI');
  ok(!L.length, L.join('\n'));
} catch (e) { loi.push(String(e.stack || e)); } finally { await b?.dong(); mc.kill(); }
console.log(loi.length ? 'HỎNG\n' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
