// Đo độ nặng của đêm hội Tết. Dựng game trước (npm run build). Máy rảnh mới đo đúng.
//   node tools/concert/measure.mjs toc            mấy ms một hình, số lệnh vẽ, số tam giác ở sáu chỗ đứng
//   node tools/concert/measure.mjs dem            món nào bao nhiêu tam giác, bao nhiêu lệnh vẽ (kể cả lượt soi của sàn gương)
//   node tools/concert/measure.mjs xa             những món nặng nhất của riêng cảnh xã, kèm cách máy quay bao xa
//   node tools/concert/measure.mjs tat            tắt thử từng món xem bớt mấy ms
//   node tools/concert/measure.mjs anh THƯ_MỤC    chụp sáu góc, dùng để so trước và sau
//   node tools/concert/measure.mjs tai            máy chủ chịu được bao nhiêu người (200 người giả lập, ai cũng đi lại liên tục)
// Thêm --muc=1 hay --muc=2: đo mức vừa, mức mượt (không ghi thì mức đẹp).
// Thêm --net=.7: độ nét như bậc Mượt thật (graphics/quality.js, bậc 4 là .7, bậc 5 là .55).
// Thêm --phone: cỡ màn hình điện thoại, cảm ứng (SUC = 1). Mỗi lệnh khoảng một phút.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {mo} from '../tests/browser.mjs';

const [viec = 'toc', thuMuc = 'do-anh'] = process.argv.slice(2).filter(x => !x.startsWith('--')), PHONE = process.argv.includes('--phone'), MUC = +(process.argv.find(x => x.startsWith('--muc='))?.slice(6) || 0);
const CONG = 19000 + process.pid % 900, cho = ms => new Promise(r => setTimeout(r, ms));
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise(r => mc.stdout.once('data', r));

// ---- máy chủ: người giả lập đi lại, mỗi người gửi chỗ đứng 10 lần mỗi giây
async function tai() {
  const N = [];
  let nhan = 0;
  await cho(14000); // chờ máy chủ nén tệp xong
  for (const so of [20, 100, 200]) {
    while (N.length < so) {
      const i = N.length, w = new WebSocket(`ws://localhost:${CONG}/noi`);
      w.binaryType = 'arraybuffer';
      w.onopen = () => { w.send(JSON.stringify({k: 'vao', ten: 'T' + i, anh: 'x', canh: 1})); w.send(JSON.stringify({k: 'tet', v: 1})); };
      w.onmessage = e => { nhan += e.data.byteLength ?? e.data.length; };
      w.onerror = () => {};
      N.push(w);
    }
    await cho(1500);
    const g = setInterval(() => N.forEach((w, i) => {
      if (w.readyState !== 1) return;
      const b = new DataView(new ArrayBuffer(16));
      b.setUint8(0, 3); b.setUint8(1, i); b.setUint8(2, 5);
      b.setFloat32(4, i + Math.random()); b.setFloat32(12, i);
      w.send(b.buffer);
    }), 100);
    await cho(1000);
    const t = Date.now();
    nhan = 0;
    await cho(5000);
    const s = (Date.now() - t) / 1e3, noi = N.filter(w => w.readyState === 1).length;
    const d = await (await fetch(`http://localhost:${CONG}/status`)).json();
    clearInterval(g);
    console.log(`RAM ${d.ramMB} MB, CPU ${d.cpu ?? '?'}% | ${so} người, vào được ${noi}: mỗi người nhận ${(nhan / s / noi / 1024).toFixed(1)} KB/s, máy chủ gửi ${(nhan / s / 1048576).toFixed(2)} MB/s`);
  }
}

// ---- máy người chơi
const VAO = `window.TOI=(a,b,nx,nz,xa=5.2,pi=.12)=>{const t=G.tran.tet,x=MANG.xa,w=t.cho.W(a,0,b),e=t.cho.W(nx,0,nz);Object.assign(x.vt,{x:w.x,z:w.z,y:x.nen.cao(w.x,w.z),toc:0});x.quay.yaw=x.vt.huong=Math.atan2(e.x-w.x,e.z-w.z);x.quay.xa=x.quay.xaThat=xa;x.quay.pitch=pi;x.veLai()};
window.DO=(n=9)=>{const gl=G.tran.R.getContext(),b=new Uint8Array(4),L=[];for(let i=0;i<n;i++){const t=Date.now();chayKhung(1);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);L.push(Date.now()-t)}L.sort((a,b)=>a-b);return L[n>>1]};
window.DEM=()=>{const i=G.tran.R.info;i.autoReset=false;i.reset();chayKhung(1);const r=i.render.calls+' lệnh vẽ, '+(i.render.triangles/1e6).toFixed(2)+' triệu tam giác';i.autoReset=true;return r};
window.GOC=()=>{let r=G.tran.tet.show.nhom;while(r.parent)r=r.parent;return r};0`;
// chỗ đứng: [tên, giây của chương trình, lệnh]
const GOC = [['truoc-san-khau', 360, 'TOI(0,17,0,-9)'], ['sat-san-khau', 110, 'TOI(0,6,0,-9)'], ['giua-pho', 345, 'TOI(0,46,0,0)'], ['pho-nam', 20, 'TOI(0,70,0,140)'], ['nua-dam-dong', 110, 'TOI(3,20,0,-9)']];

const mayNguoiChoi = async () => {
  const b = await mo(PHONE ? 390 : 1280, PHONE ? 844 : 720);
  const het = setTimeout(() => { console.log('Quá 110 giây, dừng'); mc.kill(); b.dong().then(() => process.exit(1)); }, 110000);
  try {
    const p = await b.tab(), chay = s => p.chay(s);
    if (PHONE) {
      await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
      await p.goi('Emulation.setEmulatedMedia', {features: [{name: 'pointer', value: 'coarse'}]});
      await p.goi('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
    }
    await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: 'window.MO_HOI=true;setTimeout(()=>{window.GIO_VN=20},0)'});
    await p.vao(`http://localhost:${CONG}/#xa=1&tet=1`);
    await chay(`window.GIO_VN=20;window.MUC_HOI=${MUC};chayKhung(2)`);
    for (const t = Date.now(); !await chay('chayKhung(1);!!(G.tran.tet?.pho && G.tran.tet.show.nhom.visible)');) {
      if (Date.now() - t > 70000) throw Error('Không vào được đêm hội');
      await cho(150);
    }
    await chay(VAO);
    const dung = async ([, gio, lenh]) => { await chay(`G.tran.tet.giaGio=${gio};${lenh};chayKhung(12);0`); };
    if (viec === 'anh') {
      fs.mkdirSync(thuMuc, {recursive: true});
      for (const g of GOC) { await dung(g); await p.anh(`${thuMuc}/${g[0]}.png`); }
      await chay('G.tran.tet.giaGio=345;document.getElementById("xa-cao").click();chayKhung(4);G.tran.tet.dao();chayKhung(40);0');
      await p.anh(`${thuMuc}/tu-tren-cao.png`);
      console.log('Đã chụp vào ' + thuMuc);
      return;
    }
    await chay(`G.tran.R.setPixelRatio(${process.argv.find(x => x.startsWith('--net='))?.slice(6) || 1});0`);
    if (viec === 'toc') {
      const in_ = async ten => console.log(ten.padEnd(24), String(await chay('DO()')).padStart(4) + ' ms |', await chay('DEM()'));
      for (const g of GOC) { await dung(g); await in_('đêm ' + g[0]); }
      await chay('window.GIO_VN=12;TOI(0,17,0,-9);chayKhung(600);0');
      await in_('ngày truoc-san-khau');
      return;
    }
    await dung(GOC[0]);
    if (viec === 'xa') {
      console.log(await chay(`(()=>{const R=G.tran.R,r=R.renderBufferDirect,L=[],cam=G.tran.cam,V=cam.position.clone();window.GIO_VN=12;chayKhung(600);
R.renderBufferDirect=function(c,s,g,m,o,q){const i=R.info.render,a=i.triangles;r.call(R,c,s,g,m,o,q);if(c!==cam)return;g.boundingSphere||g.computeBoundingSphere();const k=o.boundingSphere||g.boundingSphere;V.copy(k.center);o.isInstancedMesh||V.applyMatrix4(o.matrixWorld);L.push([i.triangles-a,Math.round(V.distanceTo(cam.position)),Math.round(k.radius),o.isInstancedMesh?o.count:0,Object.keys(o.userData).join()+' '+(o.name||''),(m.name||m.color?.getHexString()||'')+(m.map?' ảnh':'')+(m.transparent?' trong':'')])};
R.info.autoReset=false;chayKhung(1);R.info.autoReset=true;R.renderBufferDirect=r;L.sort((a,b)=>b[0]-a[0]);
const xa=[0,0,0,0,0],lv=[0,0,0,0,0];L.forEach(q=>{const k=[40,80,150,300,1e9].findIndex(d=>Math.max(0,q[1]-q[2])<d);xa[k]+=q[0];lv[k]++});
return 'mép gần cách <40, <80, <150, <300, xa hơn: '+xa.map((x,i)=>Math.round(x/1e3)+'k/'+lv[i]).join('  ')+'\\n'+L.slice(0,45).map(q=>q.join(' | ')).join('\\n')})()`));
      return;
    }
    if (viec === 'dem') {
      console.log(await chay(`(()=>{const R=G.tran.R,r=R.renderBufferDirect,L=new Map(),t=G.tran.tet,K=t.show.nhom,P=t.pho.nhom,D=t.show.dong.nhom;
const nhom=o=>{let e=o,d=[];while(e){if(e===P)return 'bà con';if(e===D)return 'khán giả';if(e===K)return 'sân khấu con thứ '+K.children.indexOf(d[d.length-1]||o);if(e===t.cho.cha)return 'đèn phố';d.push(e);e=e.parent}return 'xã'};
const chinh=G.tran.cam;R.renderBufferDirect=function(c,s,g,m,o,q){const k=(c===chinh?'chính':m.isMeshDepthMaterial?'bóng ':c.isOrthographicCamera?'hậu kỳ':'gương')+' | '+nhom(o)+' | '+m.type,i=R.info.render,a=i.triangles;r.call(R,c,s,g,m,o,q);const e=L.get(k)||[0,0];e[0]++;e[1]+=i.triangles-a;L.set(k,e)};
R.info.autoReset=false;chayKhung(1);R.info.autoReset=true;R.renderBufferDirect=r;
return [...L].sort((a,b)=>b[1][1]-a[1][1]).slice(0,45).map(([k,v])=>k.padEnd(56)+v[0]+' lệnh, '+Math.round(v[1]/1000)+' nghìn tam giác').join('\\n')})()`));
      return;
    }
    // tắt thử
    await chay('window.t=G.tran.tet;window.K=t.show.nhom;window.H=G.tran.HET;window.LO=H.loa;window.S=GOC();0');
    const an = (ten, ds) => [ten, `window.L=(${ds}).filter(e=>e&&e.visible);L.forEach(e=>e.traverse(q=>{q.__m=q.layers.mask;q.layers.mask=0}))`, 'L.forEach(e=>e.traverse(q=>{q.layers.mask=q.__m}))'];
    const M = [['gốc', '0', '0'], an('bỏ khán giả', '[t.show.dong.nhom]'), an('bỏ pháo hoa', '[t.show.phao]'), an('bỏ bà con, đoàn lân', '[t.pho?.nhom]'), an('bỏ cả sân khấu', '[K]'),
      an('bỏ đèn phố, cửa sáng', 't.cho.cha.children.filter(e=>e!==K&&!e.children.some(q=>q.isLight))'), an('bỏ xã', 'S.children.filter(e=>{let c=0;e.traverse(q=>{if(q===K||q.isLight)c=1});return !c})'),
      ['bỏ lóa', 'H.loa=H.loa&&((s,c)=>{G.tran.R.setRenderTarget(null);G.tran.R.render(s,c)})', 'H.loa=LO'],
      ['bỏ gương', 'window.SO=[];K.traverse(e=>{if(e.isReflector)SO.push(e)});SO.forEach(e=>e.visible=false)', 'SO.forEach(e=>e.visible=true)'],
      ['bỏ bốn đèn điểm', 'window.D4=[];S.traverse(e=>{if(e.isPointLight)D4.push(e)});D4.forEach(e=>e.visible=false);chayKhung(3)', 'D4.forEach(e=>e.visible=true);chayKhung(3)'],
      ['độ nét còn một nửa', 'G.tran.R.setPixelRatio(.5);chayKhung(2)', 'G.tran.R.setPixelRatio(1);chayKhung(2)'], ['màn 1920x1080', 'G.tran.R.setPixelRatio(1.5);chayKhung(2)', 'G.tran.R.setPixelRatio(1);chayKhung(2)'], ['gốc lại', '0', '0']];
    for (const [ten, tat, bat] of M) {
      await chay(`{${tat}};0`);
      console.log(ten.padEnd(24), await chay('DO()') + ' ms');
      await chay(`{${bat}};0`);
    }
  } finally { clearTimeout(het); await b.dong(); }
};

let ma = 0;
try { await (viec === 'tai' ? tai() : mayNguoiChoi()); } catch (e) { console.log(String(e.stack || e)); ma = 1; } finally { mc.kill(); }
process.exit(ma);
