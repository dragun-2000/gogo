// Thử 100 người (đổi bằng --so=200) cùng đi lại quanh Ngã Ba: ai cũng hiện ra, và máy người chơi chậm đi bao nhiêu. Khoảng một phút.
//   node tools/tests/crowd.mjs [--so=100] [--phone] [--shots=THƯ_MỤC]
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {ANH_HUNG} from '../../src/data/heroes.js';
import {goiCho} from '../../src/network/protocol.js';
import {mo} from './browser.mjs';

const lay = (k, d) => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1] ?? d, SO = +lay('so', 100), ANH = lay('shots'), PHONE = process.argv.includes('--phone');
const CONG = 21000 + process.pid % 900, cho = ms => new Promise(r => setTimeout(r, ms)), loi = [];
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise(r => mc.stdout.once('data', r));
const b = await mo(PHONE ? 844 : 1280, PHONE ? 390 : 720);
const het = setTimeout(() => { console.log('Quá 110 giây, dừng'); mc.kill(); b.dong().then(() => process.exit(1)); }, 110000);
try {
  const p = await b.tab();
  if (PHONE) {
    await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
    await p.goi('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}]});
    await p.goi('Emulation.setDeviceMetricsOverride', {width: 844, height: 390, deviceScaleFactor: 1, mobile: true});
  }
  await p.vao(`http://localhost:${CONG}/#xa=1`);
  for (const t = Date.now(); !await p.chay(`chayKhung(1);!!(window.G&&MANG.noi.dangNoi&&!document.getElementById('tai'))`);) {
    if (Date.now() - t > 60000) throw Error('Không vào được xã');
    await cho(200);
  }
  await p.chay(`document.getElementById('chao-tao').click();0`);
  for (let i = 0; i < 20 && !await p.chay(`chayKhung(4);!document.getElementById('nv').hidden`); i++) await cho(150);
  await p.chay(`document.getElementById('nv-ten').value='Thử';document.getElementById('nv-xong').click();chayKhung(4);0`);
  for (let i = 0; i < 30 && !await p.chay(`chayKhung(4);MANG.xa.kieu=='di'`); i++) await cho(150);
  await p.chay(`window.DO=(n=11)=>{const gl=G.tran.R.getContext(),b=new Uint8Array(4),L=[];for(let i=0;i<n;i++){const t=(window.thoiGianThat || Date.now)();chayKhung(1);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);L.push((window.thoiGianThat || Date.now)()-t)}L.sort((a,b)=>a-b);return +L[n>>1].toFixed(1)};0`);
  const o = await p.chay('({x:MANG.xa.vt.x,y:MANG.xa.vt.y,z:MANG.xa.vt.z,h:MANG.xa.vt.huong})');
  await p.chay('MANG.xa.quay.xa=MANG.xa.quay.xaThat=7;chayKhung(40);0');
  const mot = await p.chay('DO()');
  const N = [];
  let nhan = 0;
  for (let i = 0; i < SO; i++) {
    const w = new WebSocket(`ws://localhost:${CONG}/noi`), a = i * 2.39996, r = 3 + Math.sqrt(i / SO) * 34;
    w.binaryType = 'arraybuffer';
    w.onopen = () => w.send(JSON.stringify({k: 'vao', ten: 'Bạn ' + i, anh: ANH_HUNG[i % 8].id, canh: 1}));
    w.onmessage = e => { nhan += e.data.byteLength ?? e.data.length; };
    w.onerror = () => {};
    N.push({w, a, r, dung: i % 3 == 0});
  }
  await cho(1500);
  const t0 = Date.now(), di = setInterval(() => N.forEach((q, i) => {
    if (q.w.readyState !== 1 || q.dung && q.da) return;
    q.da = 1;
    const a = q.a + (q.dung ? 0 : (Date.now() - t0) / 1000 * 1.6 / q.r), v = q.dung ? 0 : 1.6;
    q.w.send(goiCho(o.x + Math.sin(a) * q.r, o.y, o.z + Math.cos(a) * q.r, a + Math.PI / 2, v, 0));
  }), 100);
  await cho(1000);
  nhan = 0;
  const t1 = Date.now();
  for (let i = 0; i < 12; i++) { await p.chay('chayKhung(6);0'); await cho(250); }
  const kb = nhan / SO / 1024 / ((Date.now() - t1) / 1000), {co, ve} = await p.chay('({co:MANG.xa.nguoi.size,ve:MANG.xa.soXa()})'), dong = await p.chay('DO()');
  if (ANH) { fs.mkdirSync(ANH, {recursive: true}); await p.anh(`${ANH}/${SO}-nguoi.png`); await p.chay(`document.getElementById('xa-dh').open=true;0`); await p.anh(`${ANH}/${SO}-nguoi-nut.png`); }
  clearInterval(di);
  console.log(`${SO} người: thấy ${co}, vẽ đơn giản ${ve}; một hình ${mot} ms khi đứng một mình, ${dong} ms khi đông; mỗi người nhận ${kb.toFixed(1)} KB/s`);
  if (co < SO) loi.push(`chỉ thấy ${co} trên ${SO} người`);
  if (ve < SO - 20) loi.push('người ở xa không được vẽ');
  const sh = await p.chay(`G.tran.R.info.programs.filter(q=>q.diagnostics&&!q.diagnostics.runnable).map(q=>q.name+' '+(q.diagnostics.vertexShader.log||q.diagnostics.fragmentShader.log).slice(0,300))`);
  loi.push(...sh);
  const L = await p.chay('LOI');
  loi.push(...L);
} catch (e) { loi.push(String(e.stack || e)); } finally { clearTimeout(het); await b.dong(); mc.kill(); }
console.log(loi.length ? loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
