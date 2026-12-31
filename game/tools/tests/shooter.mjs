// Thử màn chọn chế độ và chế độ đấu súng. Chừng một phút.
//   node tools/tests/shooter.mjs
// Hỏng nếu: nút Dừng, Bỏ trận bấm không ăn, chế độ tải nhầm dữ liệu cả xã, ống ngắm không báo trúng, điện thoại không tự bắn, xe không chạy, xe đâm vào vật rồi mắc luôn, khe hẹp không lọt, trận tự hết giờ, đường mở thêm không nối được, trận máy đấu máy không kết thúc.
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), CONG = 15000 + process.pid % 1000;
const cho = ms => new Promise(r => setTimeout(r, ms)), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const mc = spawn(process.execPath, [path.join(GOC, 'server', 'index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
const WEB = `http://localhost:${CONG}/`;
const den = async (p, dk, giay, ten) => {
  for (let i = 0; i < giay * 5; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(200); }
  throw Error('chờ quá lâu: ' + ten);
};
const daTai = p => p.chay(`performance.getEntriesByType('resource').map(q => q.name.split('/').pop()).join(' ')`);
const nang = p => p.chay(`performance.getEntriesByType('resource').reduce((s, q) => s + q.encodedBodySize, 0) / 1e6`);

// ---- bản web: mỗi chế độ chỉ tải phần của mình
const web = async b => {
  const p = await b.tab(), moMan = async () => { await p.goi('Page.navigate', {url: 'about:blank'}); await p.goi('Page.navigate', {url: WEB}); await den(p, `!!document.getElementById('cd-ban')`, 10, 'màn chọn chế độ'); };
  await moMan();
  await cho(800);
  ok(!/stage-|village|\.chunk|\.hero/.test(await daTai(p)), 'chưa chọn chế độ mà đã tải bản đồ');
  await p.chay(`document.getElementById('cd-ban').click()`);
  await den(p, '!!window.G?.ban', 40, 'vào đấu súng');
  const t = await daTai(p);
  ok(/khudau-/.test(t), 'đấu súng không dùng bản đồ chung dựng sẵn');
  ok(!/village-|stage-[23]|\.hero|(^| )dat-/.test(t), 'đấu súng tải cả dữ liệu tham quan: ' + t);
  console.log(`Đấu súng tải ${(await nang(p)).toFixed(1)} MB`);
  loi.push(...await p.chay('LOI'));
  await moMan();
  await p.chay(`{document.getElementById('cd-dua').click(); document.querySelector('#cd input').value = 'Thử'; document.querySelector('#cd form').requestSubmit(); 0}`);
  await den(p, `location.hash.includes('dua=1') && !!window.MANG`, 40, 'vào chạy đua');
  await p.chay('{ setInterval(() => chayKhung(2), 30); 0 }');
  await den(p, `MANG.man.phong && !document.getElementById('pc').hidden && !document.getElementById('tai')`, 20, 'vào thẳng phòng đua');
  ok(!/village-|(^| )dat-/.test(await daTai(p)), 'chạy đua tải cả dữ liệu tham quan');
  console.log(`Chạy đua tải ${(await nang(p)).toFixed(1)} MB`);
  loi.push(...await p.chay('LOI'));
  await p.chay(`document.getElementById('pc-roi').click()`);
  await den(p, `!!document.getElementById('cd-xa')`, 15, 'rời phòng thì về màn chọn chế độ');
};

// ---- ngắm, bắn, đủ một trận
const DAT = `(() => {
  const {van, khu, P} = G.ban, dat = (q, m, t, y) => { const a = P(m, t), o = khu.cho(a.x, a.z), b = P(m + 1, t); Object.assign(q, {x: o.x, z: o.z, xCu: o.x, zCu: o.z, y: khu.nen.cao(o.x, o.z), yaw: Math.atan2(b.x - a.x, b.z - a.z) + y, batTu: 0, mau: 100}); };
  G.ban.batDau(); van.dem = .01;
  for (const r of van.ds) { r.may = false; r.di = [0, 0]; }
  van.bo.con = 1e6; // giữ vòng bo đứng yên
  const r = van.toi, d = van.ds.find(q => q.doi != r.doi);
  chayKhung(5);
  dat(r, 1180, 0, Math.PI); dat(d, 1160, 0, 0);
  for (const q of van.ds) if (q != r && q != d) dat(q, q.doi ? 1420 : 880, 0, 0);
  const o = van.mat(r);
  window.nham = () => { r.yaw = Math.atan2(d.x - r.x, d.z - r.z); r.pitch = Math.atan2(d.y + 1.1 - o.y, Math.hypot(d.x - r.x, d.z - r.z)); };
  nham(); window.dich = d;
})()`;
const dau = async (b, dt) => {
  const p = await b.tab();
  if (dt) {
    await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
    await p.goi('Emulation.setDeviceMetricsOverride', {width: 844, height: 390, deviceScaleFactor: 1, mobile: true});
  }
  await p.vao(pathToFileURL(path.join(GOC, '..', 'game.html')).href + '#c=1&ban=1');
  // bấm thật vào giữa nút: vào trận, dừng, bỏ trận thì về menu
  ok(await p.chay(`(() => { const L = [...document.querySelectorAll('[id]')].map(e => e.id); return L.length == new Set(L).size; })()`), 'hai phần tử trùng id');
  await p.chay('chayKhung(8); G.ban.batDau(); G.ban.van.dem = .01; chayKhung(5); 0');
  for (const [nut, man] of [['bs-dung', 'nghi'], ['bs-thoat', 'menu']]) {
    const {x, y} = await p.chay(`(() => { const r = document.getElementById('${nut}').getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; })()`);
    if (dt) {
      await p.goi('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
      await p.goi('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    } else for (const type of ['mousePressed', 'mouseReleased']) await p.goi('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1});
    await cho(100);
    ok(await p.chay(`G.ban.man == '${man}'`), `${dt ? 'điện thoại' : 'máy tính'}: bấm ${nut} không ăn`);
  }
  await p.chay('Element.prototype.setPointerCapture = () => {}; ' + DAT + '; 0');
  if (dt) {
    // nút phải nằm gọn trong màn hình, không đè nhau
    ok(await p.chay(`(() => { const L = [...document.querySelectorAll('#bs-tay [data-n], #bs-can, #bs-dung')].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect());
      return L.every(a => a.width >= 40 && a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight) && !L.some((a, i) => L.some((b, j) => j > i && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6)); })()`), 'nút trên điện thoại đè nhau hoặc lòi ra ngoài');
    await p.chay('nham(); chayKhung(60); 0');
    ok(await p.chay('dich.mau < 100 || dich.chet >= 0'), 'điện thoại: tâm chỉ đúng địch mà súng không tự bắn');
  }
  await p.chay((dt ? `document.querySelector('[data-n=ngam]').dispatchEvent(new PointerEvent('pointerdown', {pointerId: 3, bubbles: true}))` : `document.querySelector('body>canvas').dispatchEvent(new MouseEvent('mousedown', {button: 2}))`) + '; dich.mau = 1e6; dich.chet = -1; chayKhung(25); nham(); chayKhung(2); 0');
  ok(await p.chay(`!document.getElementById('bs-ong').hidden && G.ban.cam.fov < 25`), 'bấm ngắm mà không hiện ống ngắm');
  ok(await p.chay(`G.ban.tren === dich && document.getElementById('bs-ong').classList.contains('dich') && /, \\d+ m/.test(document.getElementById('bs-ai').textContent)`), 'tâm chỉ đúng địch mà ống ngắm không báo');
  // lên xe, lái, đổi ghế, xuống; đứng ngoài bo thì chết và không sống lại
  await p.chay((dt ? `document.querySelector('[data-n=ngam]').dispatchEvent(new PointerEvent('pointerdown', {pointerId: 4, bubbles: true}))` : `document.querySelector('body>canvas').dispatchEvent(new MouseEvent('mouseup', {button: 2}))`) + `; dich.may = false; { const v = G.ban.van, r = v.toi, c = v.xe.find(c => c.k == 'bao'); r.x = c.x + 1.5 * Math.cos(c.yaw); r.z = c.z - 1.5 * Math.sin(c.yaw); r.y = c.y; chayKhung(2); window.xe = c; } 0`);
  ok(await p.chay(`!document.getElementById('bs-xe').hidden`), 'đứng cạnh xe mà không hiện nút lên xe');
  await p.chay(`document.getElementById('bs-xe').click(); window.x0 = xe.x; window.z0 = xe.z; for (let i = 0; i < 40; i++) { G.ban.van.toi.di = [0, 1]; G.ban.van.nhip(1 / 60); } chayKhung(2); 0`);
  ok(await p.chay(`G.ban.van.toi.xe === xe && Math.hypot(xe.x - x0, xe.z - z0) > 1.5 && !document.getElementById('bs-cho').hidden`), 'lên xe đạp ga mà xe không chạy');
  if (dt) ok(await p.chay(`(() => { const L = [...document.querySelectorAll('#bs-tay [data-n], #bs-can, #bs-dung, #bs-xe, #bs-map, #bs-doi button, #bs-cho, #bs-mau')].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect());
    return L.every(a => a.left >= 0 && a.right <= innerWidth && a.bottom <= innerHeight) && !L.some((a, i) => L.some((b, j) => j > i && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6)); })()`), 'điện thoại: ngồi xe thì nút và bảng đè nhau');
  ok(await p.chay(`(() => { const v = G.ban.van, r = v.toi; v.doiGhe(r); const g = r.ghe; xe.v = 0; v.lenXuong(r); return g == 1 && !r.xe; })()`), 'đổi ghế hoặc xuống xe hỏng');
  ok(await p.chay(`(() => { const v = G.ban.van, r = v.toi; r.giap = 100; v.bo.r = 1; v.bo.st = 60; for (let i = 0; i < 200; i++) v.nhip(1 / 60); return r.chet >= 0 && r.giap == 100; })()`), 'đứng ngoài vòng bo mà không chết');
  if (!dt) ok(await p.chay(`(() => { const {khu} = G.ban, S = []; for (const d of khu.duong) { const a = d.q[0], z = d.q[d.q.length - 1]; for (let i = 0; i + 5 < d.q.length; i += 5) { khu.nhip(); const u = d.q[i], v = d.q[i + 5], k = khu.dan(u.x, u.z, v.x, v.z); if (!k || k[2] > 60) S.push(d.k + i); } } return S; })()`).then(S => (S.length && console.log('Đường đứt: ' + S), !S.length)), 'có đường đi bộ không thông');
  if (!dt) { // đâm xe vào vật chắn rồi phải gỡ ra được; khe hẹp phải lách qua và bắn qua được
    const k = await p.chay(`(() => {
      const {van, khu} = G.ban, {nen} = khu, N = khu.luoi, F = 1 / 60;
      G.ban.batDau(); van.dem = .01; van.nhip(F); van.bo.con = 1e6;
      for (const q of van.ds) { q.may = false; q.di = [0, 0]; if (q != van.toi) q.x = 1e4; }
      const r = van.toi, c = van.xe.find(q => q.k == 'bantai'), D = khu.duong.flatMap(d => d.q.slice(2, -4).map((q, i) => [q, d.q[i + 4]]));
      van.xe.length = 0;
      // khe rộng một ô, hai đầu trống
      let khe = 0, lot = 0, ban = 0;
      for (let x = N.X0 + 3.25; x < N.X0 + N.N * 2 - 3; x += .5) for (let z = N.Z0 + 3.25; z < N.Z0 + N.N * 2 - 3; z += .5)
        for (const [a, b] of [[1, 0], [0, 1]]) {
          if (nen.chan(x, z) || !nen.chan(x - a * .5, z - b * .5) || !nen.chan(x + a * .5, z + b * .5)) continue;
          if (![-2, -1.5, 1.5, 2].every(s => [-.8, -.4, 0, .4, .8].every(t => !nen.chan(x + b * s + a * t, z + a * s + b * t))) || ![-1, -.5, .5, 1].every(s => !nen.chan(x + b * s, z + a * s))) continue;
          const e = (khe++ % 3 - 1) * .2, X = x - b * 1.7 + a * e, Z = z - a * 1.7 + b * e;
          Object.assign(r, {x: X, z: Z, y: nen.cao(X, Z), h: 0, vx: 0, vz: 0, chet: -1, mau: 100, yaw: Math.atan2(b, a), di: [0, 1]});
          for (let i = 0; i < 90; i++) van.nhip(F);
          lot += (r.x - x) * b + (r.z - z) * a > 1;
          ban += khu.tia(X, nen.cao(X, Z) + 1.52, Z, b, 0, a, 3.4, .25) > 3.3;
        }
      van.xe.push(c); van.lamXe.len(r, c, 0);
      let dam = 0, ket = 0, toi = 0;
      for (let i = 0; i < D.length; i += 9) {
        const [q, t] = D[i];
        Object.assign(c, {x: q.x, z: q.z, y: nen.cao(q.x, q.z) ?? 0, yaw: Math.atan2(t.x - q.x, t.z - q.z), v: 0, be: 0, mau: 1e9, chet: -1, moc: null});
        let dung = 0;
        for (let k = 0; k < 420 && dung < 20; k++) { r.di = [(i % 5 - 2) * .4, 1]; van.lamXe.nhip(F); dung = Math.abs(c.v) < .8 && k > 30 ? dung + 1 : 0; }
        if (dung < 20) continue;
        dam++;
        const g = {x: c.x, z: c.z, yaw: c.yaw, y: c.y}, thu = (ga, be) => { Object.assign(c, g, {v: 0, be: 0, moc: null}); let xa = 0; for (let k = 0; k < 200; k++) { r.di = [be, ga]; van.lamXe.nhip(F); xa = Math.max(xa, Math.hypot(c.x - g.x, c.z - g.z)); } return xa > 1; };
        const T = [thu(1, 1), thu(1, -1), thu(-1, 1), thu(-1, -1), thu(-1, 0)];
        ket += !T.some(Boolean);
        toi += T.filter(Boolean).length;
      }
      return {khe, lot, ban, dam, ket, toi: toi / dam / 5};
    })()`);
    console.log('Xe và khe hẹp: ' + JSON.stringify(k));
    ok(k.khe > 10 && k.lot >= k.khe * .85, 'khe hẹp đi bộ không lọt');
    ok(k.ban >= k.khe * .9, 'khe hẹp bắn không lọt');
    ok(k.dam > 15 && !k.ket && k.toi > .85, 'xe đâm vào vật rồi không gỡ ra được');
    ok(await p.chay(`(() => { const v = G.ban.van, r = v.toi; G.ban.batDau(); v.dem = .01; for (const q of v.ds) { q.may = false; q.di = [0, 0]; } for (let i = 0; i < 9; i++) v.nhip(1 / 60);
      const P = v.ds.map(q => ({x: q.x, z: q.z})); for (const q of v.ds) { q.x = 43.7 + q.id * 3; q.z = 2445.8; } for (let i = 0; i < 1800; i++) v.nhip(1 / 3); return v.pha == 'choi' && v.bo.con == Infinity && v.bo.r > 100 && v.ds.every(q => q.chet < 0); })()`), 'trận tự kết thúc theo giờ dù hai đội còn đủ người');
  }
  if (!dt) { // máy đấu máy trọn một trận
    await p.chay(`{ const v = G.ban.van; G.ban.batDau(); v.toi.may = true; 0 }`);
    let xong = 0;
    for (let i = 0; i < 150 && !xong; i++)
      xong = await p.chay(`(() => { const v = G.ban.van; for (let i = 0; i < 300 && v.pha != 'xong'; i++) v.nhip(1 / 60); return v.pha == 'xong' && v.ha[0] + v.ha[1] || 0; })()`);
    console.log('Máy đấu máy: ' + await p.chay('Math.round(G.ban.van.t)') + ' giây, hạ ' + xong);
    ok(xong > 3, 'trận máy đấu máy không kết thúc, hoặc không ai bắn trúng ai');
  }
  loi.push(...await p.chay('LOI'));
};
const viec = async f => { const b = await mo(960, 540); try { await f(b); } catch (e) { loi.push(e.message); } finally { await b.dong(); } };
await Promise.all([viec(web), viec(async b => { await dau(b, false); await dau(b, true); })]);
mc.kill();
console.log(loi.length ? 'HỎNG: ' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
