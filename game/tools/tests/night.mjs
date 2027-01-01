// Xã tự tối lúc 18 giờ, tự sáng lúc 6 giờ, không nút đổi tay; Đêm hội Tết đang tạm ẩn. So luôn thời gian vẽ ngày và đêm. Chừng một phút.
//   node tools/tests/night.mjs [--shots=THƯ_MỤC]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from './browser.mjs';

const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8), CONG = 21000 + process.pid % 1000;
const cho = ms => new Promise(r => setTimeout(r, ms)), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
let b;
try {
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  b = await mo(1280, 720);
  const p = await b.tab(), anh = ten => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); return p.anh(path.join(ANH, `dem-${ten}.png`)); } };
  const den = async (dk, giay, ten) => { for (let i = 0; i < giay * 5; i++) { if (await p.chay(`chayKhung(2);!!(${dk})`)) return; await cho(200); } throw Error('chờ quá lâu: ' + ten); };
  await p.vao(`http://localhost:${CONG}/#xa=1&tet=1`); // địa chỉ đêm hội cũ thì vào xã như thường
  await den('window.DEM_XA && MANG.noi.dangNoi && !G.tran.DGC.con', 60, 'vào xã');
  // đứng giữa phố nhìn về Ngã Ba, ngày và đêm cùng một chỗ
  await p.chay(`(() => { const x = MANG.xa; x.vt && x.kieu === 'di' || document.getElementById('chao-tao')?.click(); })(); 0`);
  await p.chay(`if (document.getElementById('nv-ten')) { document.getElementById('nv-ten').value = 'An'; document.getElementById('nv-xong').click(); } chayKhung(40); 0`);
  const SO = `(() => { const g = G.tran, m = []; g.scene.traverse(e => { if (e.isHemisphereLight) m.push(e.intensity); }); return JSON.stringify([g.sun.intensity, g.sun.color.getHex(), g.DP.SUN.toArray(), g.scene.fog.near, g.scene.fog.far, g.scene.fog.color.getHex(), g.R.toneMappingExposure, g.scene.environmentIntensity, m, g.sky.material.uniforms.K.value]); })()`;
  // thời gian thật của một hình: vẽ xong thì đọc một điểm ảnh để card làm hết việc
  const doVe = () => p.chay(`(() => { const gl = G.tran.R.getContext(), q = new Uint8Array(4), L = []; for (let i = 0; i < 60; i++) { const t = thoiGianThat(); chayKhung(1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); L.push(thoiGianThat() - t); } L.sort((a, b) => a - b); return [L[30], L[57], G.tran.HET.calls]; })()`);
  const ngay = await p.chay(SO);
  ok(!await p.chay(`G.tran.tet || document.body.dataset.dem || DEM_XA.cha`), 'ban ngày mà đã dựng phần đêm, hoặc đêm hội chưa ẩn');
  ok(!await p.chay(`document.querySelector('#xa-dem, #xa-tet, #cd-tet')`), 'còn nút ngày đêm hoặc nút đêm hội');
  await doVe();
  const vNgay = await doVe();
  await anh('ngay');
  await p.chay('window.GIO_VN = 17.99; chayKhung(3)');
  ok(!await p.chay('document.body.dataset.dem'), 'trước 18 giờ còn là ban ngày');
  await p.chay('window.GIO_VN = 18; 0');
  await den('DEM_XA.cha?.visible', 60, 'lên đèn');
  await p.chay('chayKhung(440); 0'); // trời tối dần trong bảy giây
  await den('DEM_XA.muc === 1', 10, 'tối hẳn');
  await doVe();
  const vDem = await doVe(), quet = await p.chay('(() => { const t = thoiGianThat(); DEM_XA.tim(); return thoiGianThat() - t; })()');
  await anh('dem');
  ok(await p.chay('!G.tran.HET.loa'), 'ban đêm không được bật hiệu ứng lóa');
  console.log(`Một hình: ngày ${vNgay[0].toFixed(1)} ms (chậm ${vNgay[1].toFixed(1)}), đêm ${vDem[0].toFixed(1)} ms (chậm ${vDem[1].toFixed(1)}); lượt vẽ ${vNgay[2]} và ${vDem[2]}; quét nhà ${quet.toFixed(1)} ms`);
  ok(vDem[0] < vNgay[0] * 1.35 + 2, 'ban đêm vẽ chậm hơn ban ngày quá nhiều');
  await p.chay('window.GIO_VN = 6; chayKhung(560)');
  ok(!await p.chay('document.body.dataset.dem || DEM_XA.cha.visible'), '6 giờ sáng chưa tắt đèn');
  ok(await p.chay(SO) == ngay, 'sáng ra không đúng số ban ngày');
  loi.push(...await p.chay('LOI'));
} catch (e) { loi.push(e.message); } finally { await b?.dong(); mc.kill(); }
console.log(loi.length ? 'HỎNG: ' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
