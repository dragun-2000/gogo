// Thử PickGunny qua mạng: mở máy chủ thật, cho nhiều người máy nối vào bằng đúng mã mạng của trang chơi (src/shooter/net.js). Chừng một phút.
//   node tools/tests/shooter-online.mjs [trễ một chiều, ms = 60] [rung thêm, ms = 30] [giây đánh nhiều nhất = 50] [phần: phong, tran, web; bỏ trống là cả ba, chạy cùng lúc]
// Hỏng nếu: mã phòng, sẵn sàng, đội trưởng, ghép nhanh sai luật; nhân vật mình đi bị giật vì đoán lệch; bắn không trúng; lên xe, nối lại, bỏ trận, hết trận không đúng;
// bản đồ trên máy chủ khác bản đồ trên trang; các màn sảnh, phòng, trận trên trang thật bấm không ăn.
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import http from 'node:http';
import {batTay} from '../../server/ws.mjs';
import {SanhBan} from '../../server/shooter-lobby.js';
import {dungKhu} from '../../server/shooter-map.js';
import {nghi} from '../../src/shooter/bots.js';
import {tranDau} from '../../src/shooter/match.js';
import {MUC} from '../../src/shooter/rules.js';
import {TAM} from '../../src/shooter/zone.js';

const [TRE = 60, RUNG = 30, DANH = 50] = process.argv.slice(2, 5).map(Number), PHAN = process.argv[5], CONG = 20000 + process.pid % 2000;
if (!PHAN) { // các phần không dính nhau nên chạy riêng cùng lúc
  const ma = await Promise.all(['phong', 'tran', 'web'].map(p => new Promise(r => spawn(process.execPath, [fileURLToPath(import.meta.url), TRE, RUNG, DANH, p], {stdio: 'inherit'}).once('exit', r))));
  process.exit(ma.some(Boolean) ? 1 : 0);
}
const cho = ms => new Promise(r => setTimeout(r, ms)), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); return dk; };
const ban = dungKhu(), so = {ms: 0, nhip: 0};
let mc, sb;
if (PHAN != 'tran') {
  mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
  await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
} else { // sảnh thật chạy ngay ở đây, để bài thử đưa được hai đội tới gần nhau cho chóng chạm súng
  sb = new SanhBan({ban});
  const may = http.createServer();
  may.on('upgrade', (q, s, d) => {
    const noi = batTay(q, s, d);
    let g;
    noi.khiTin = (d, nhi) => { if (nhi) return sb.nhi(g, d); const x = JSON.parse(d); x.k == 'vao' ? g = sb.vao(noi, x) : g && sb.lenh(g, x); };
    noi.khiDong = () => g && sb.matMang(g, noi);
  });
  await new Promise(r => may.listen(CONG, r));
  setInterval(() => sb.canh(), 200);
  let ke = performance.now();
  setInterval(() => { for (; ke < performance.now(); ke += 20) { const t = performance.now(); sb.buoc(); if (sb.dangDanh) { so.ms += performance.now() - t; so.nhip++; } } }, 5);
}

// đường truyền chậm và rung, giữ đúng thứ tự như thật
let byteVe = 0;
const That = globalThis.WebSocket, DAY = []; // DAY: mọi đường dây đã mở, theo thứ tự
globalThis.WebSocket = class {
  constructor(u) {
    DAY.push(this);
    const w = this.w = new That(u), hang = f => { let ke = 0; const doi = []; return x => { ke = Math.max(ke, performance.now() + TRE + Math.random() * RUNG); doi.push(x); setTimeout(() => f(doi.shift()), ke - performance.now()); }; }; // hẹn giờ có thể tới lộn, nên luôn lấy tin gửi trước
    w.binaryType = 'arraybuffer';
    this.di = hang(x => w.readyState == 1 && w.send(x));
    const ve = hang(e => this.onmessage?.(e));
    w.onopen = () => this.onopen?.();
    w.onmessage = e => { byteVe += e.data.byteLength ?? Buffer.byteLength(e.data); ve(e); };
    w.onclose = e => this.onclose?.(e);
  }
  get readyState() { return this.w.readyState; }
  send(x) { this.di(x); }
  close() { this.w.close(); }
};
globalThis.location = {origin: `http://localhost:${CONG}`, protocol: 'http:', hash: ''};
const {noiMang} = await import('../../src/shooter/net.js');


class Nguoi {
  constructor(ten) {
    this.dem = {};
    this.tin = [];
    const khu = Object.create(ban.khu, {vuong: {value: null, writable: true}});
    const bao = e => { if (!van.im) { this.dem[e.k] = (this.dem[e.k] || 0) + 1; if (e.k == 'trung' && e.ai == van.toi) this.trung = (this.trung || 0) + 1; } };
    const van = this.van = tranDau({khu, P: ban.P, soMoiDoi: 4, bao});
    const net = this.net = noiMang({van, khu, bao, nho: {get: () => ten}, nghe: x => { this.tin.push(x); if (x.k == 'loi') this.loi = x.t; }, khiVao: () => { this.vao = (this.vao || 0) + 1; }});
    // dùng trí khôn của máy đấu, nhưng mọi việc phải đi qua nút bấm như người
    let bam = 0;
    const nut = k => () => { if (k != 'xe' || performance.now() - bam > 700) { net.lam(k); bam = performance.now(); } }, lamXe = Object.create(van.lamXe, {len: {value: nut('xe')}, xuong: {value: nut('xe')}});
    this.nao = Object.create(van, {muc: {value: MUC.kho}, nhay: {value: nut('nhay')}, napDan: {value: nut('nap')}, nemBom: {value: (r, khoi) => net.lam(khoi ? 'khoi' : 'bom')}, tiem: {value: nut('tiem')}, doiSung: {value: nut('doi')}, doiGhe: {value: nut('ghe')}, lamXe: {value: lamXe}});
    this.khu = khu;
    net.mo();
    this.cu = performance.now();
    this.hen = setInterval(() => this.khung(), 1000 / 60);
  }
  khung() {
    const nay = performance.now(), dt = Math.min(.1, (nay - this.cu) / 1000), {van, net} = this, r = van.toi;
    this.cu = nay;
    if (!net.dang || !r) return;
    if (r.chet < 0 && van.pha == 'choi') {
      const x = r.x, z = r.z, xe = r.xe;
      if (PHAN == 'tran') r.lucXe = van.t; // đánh bộ
      this.khu.nhip();
      if (!r.nao.dich) Object.assign(r.nao, {den: {...TAM, gap: true}, han: 99}); // kéo cả hai đội về ngã tư cho chóng gặp nhau
      this.tuLai ? this.tuLai(r) : nghi(this.nao, this.khu, r, dt);
      if (!xe) { r.x = x; r.z = z; }
      r.nham = null;
    }
    net.nhip(dt);
    // đi bộ thì một khung hình không thể nhảy xa hơn bước chạy; xa hơn là bị giật
    if (r.chet < 0 && !r.xe && this.truoc?.r == r && !this.truoc.xe && van.pha == 'choi') {
      const d = Math.hypot(r.x - this.truoc.x, r.z - this.truoc.z);
      if (d > 7.2 * dt + .12) {
        this.giat = (this.giat || 0) + 1;
        (this.vetGiat ??= []).push(`${d.toFixed(2)} m trong ${(dt * 1000).toFixed(0)} ms ở giây ${van.t.toFixed(1)}`);
      }
      this.khungHinh = (this.khungHinh || 0) + 1;
    }
    this.truoc = {r, x: r.x, z: r.z, xe: r.xe};
  }
  gui(x) { this.net.gui(x); }
  get ghe() { return this.net.phong?.ghe.findIndex(g => g?.id == this.net.id); }
}
const den = async (f, giay, ten) => { for (let i = 0; i < giay * 20; i++) { if (f()) return true; await cho(50); } loi.push('chờ quá lâu: ' + ten); return false; };

// ---- trang thật trong trình duyệt, đấu với một người máy
const web = async () => {
  const {mo} = await import('./browser.mjs'), b = await mo(960, 540), anh = process.env.ANH; // ANH=thư mục: lưu hình các màn
  try {
    const p = await b.tab(), chup = async ten => { if (anh) fs.writeFileSync(`${anh}/${ten}.png`, Buffer.from((await p.goi('Page.captureScreenshot')).data, 'base64')); };
    const khi = async (dk, giay, ten) => { for (let i = 0; i < giay * 10; i++) { if (await p.chay(dk).catch(() => 0)) return; await cho(100); } throw Error('trang: chờ quá lâu: ' + ten); };
    const bam = async q => { // bấm đúng chỗ như chuột thật
      const [x, y] = await p.chay(`{const e = document.querySelector(${JSON.stringify(q)}); e.scrollIntoView({block: 'nearest'}); const o = e.getBoundingClientRect(); [o.x + o.width / 2, o.y + o.height / 2]}`);
      for (const type of ['mousePressed', 'mouseReleased']) await p.goi('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1});
    };
    await p.goi('Page.navigate', {url: `http://localhost:${CONG}/#m=1&ban=1&phong=TK02`});
    await khi('!!window.G?.ban', 40, 'mở PickGunny');
    await p.chay('{ setInterval(() => chayKhung(2), 33); 0 }');
    await khi(`!document.getElementById('bs-sanh').hidden && document.getElementById('bs-ds').innerText.includes('TK04')`, 10, 'đường dẫn mời mở sảnh');
    // bản đồ hai bên phải là một
    const may = await p.chay(`JSON.stringify([G.ban.choChan.map(q => [q.k, q.x, q.z]), [900, 1200, 1500].map(m => { const q = G.ban.P(m, 2); return [q.x, q.y, q.z]; }), [0, 60, 200].map(d => G.ban.khu.nen.cao(43.7 + d, 2445.8 + d))])`);
    const day = JSON.stringify([ban.chan.map(q => [q.k, q.x, q.z]), [900, 1200, 1500].map(m => { const q = ban.P(m, 2); return [q.x, q.y, q.z]; }), [0, 60, 200].map(d => ban.khu.nen.cao(43.7 + d, 2445.8 + d))]);
    // trình duyệt và máy chủ tính sin, cos lệch nhau ở chữ số cuối, nên so tới phần triệu mét
    const tron = s => JSON.stringify(JSON.parse(s), (k, v) => typeof v == 'number' ? +v.toFixed(6) : v);
    if (!ok(tron(may) == tron(day), 'bản đồ, vật chắn trên máy chủ khác trên trang')) {
      const [m, n] = [may, day].map(JSON.parse), i = m[0].findIndex((q, i) => q + '' != n[0][i]);
      console.log(m[0].length, n[0].length, 'vật thứ', i, m[0][i], n[0][i], m.slice(1), n.slice(1));
    }
    await p.chay(`{document.getElementById('bs-tenmang').value = 'Tí'; 0}`);
    await chup('sanh');
    const dienThoai = async (ten, nut) => { // điện thoại cầm ngang: nút nào cũng phải cuộn tới bấm được
      await p.goi('Emulation.setDeviceMetricsOverride', {width: 740, height: 340, deviceScaleFactor: 1, mobile: true});
      await cho(300);
      await chup(ten);
      for (const q of nut) ok(await p.chay(`{const e = document.querySelector('${q}'); e.scrollIntoView({block: 'center'}); const o = e.getBoundingClientRect(), t = document.elementFromPoint(o.x + o.width / 2, o.y + o.height / 2); !!t && e.contains(t)}`), `điện thoại không bấm được ${q}`);
      await p.goi('Emulation.setDeviceMetricsOverride', {width: 960, height: 540, deviceScaleFactor: 1, mobile: false});
      await cho(300);
    };
    await dienThoai('sanh-dt', ['#bs-tim', '#bs-tao', '#bs-ds button', '#bs-nhapma button', '#bs-sanhra']);
    await bam('#bs-nhapma button');
    await khi(`!document.getElementById('bs-phong').hidden`, 5, 'vào phòng bằng mã');
    ok((await p.chay(`document.getElementById('bs-moi').innerText`)).includes('1/8'), 'phòng không ghi số người');
    const q = new Nguoi('Bạn Tèo');
    q.tuLai = r => { r.di[1] = 1; };
    await den(() => q.net.noi, 3, 'người thứ hai nối vào');
    q.gui({k: 'vaophong', ma: 'TK02'});
    await khi(`document.getElementById('bs-moi').innerText.includes('2/8')`, 3, 'thấy người thứ hai');
    ok(await p.chay(`document.getElementById('bs-batdau').disabled`), 'chưa ai sẵn sàng mà nút Bắt đầu đã sáng');
    q.gui({k: 'san', v: true});
    await bam('#bs-san');
    await khi(`!document.getElementById('bs-batdau').disabled`, 3, 'nút Bắt đầu sáng');
    await chup('phong');
    await dienThoai('phong-dt', ['#bs-chep', '#bs-san', '#bs-batdau', '#bs-sang', '#bs-roi']);
    await bam('#bs-batdau');
    await khi(`G.ban.man == 'choi' && G.ban.van.pha == 'choi'`, 10, 'trận bắt đầu');
    const cho0 = await p.chay(`[G.ban.van.toi.x, G.ban.van.toi.z]`);
    await p.goi('Input.dispatchKeyEvent', {type: 'keyDown', code: 'KeyW', key: 'w'});
    await cho(2500);
    await p.goi('Input.dispatchKeyEvent', {type: 'keyUp', code: 'KeyW', key: 'w'});
    const cho1 = await p.chay(`[G.ban.van.toi.x, G.ban.van.toi.z, G.ban.van.toi.id]`), kia = q.van.ds[cho1[2]];
    ok(Math.hypot(cho1[0] - cho0[0], cho1[1] - cho0[1]) > 4, 'giữ W mà không đi');
    await cho(700);
    const cho2 = await p.chay(`[G.ban.van.toi.x, G.ban.van.toi.z]`);
    ok(Math.hypot(kia.x - cho2[0], kia.z - cho2[1]) < .5, 'người kia thấy mình đứng chỗ khác');
    await chup('tran');
    await p.chay(`{G.ban.mo('nghi'); 0}`);
    const t0 = await p.chay('G.ban.van.t');
    await cho(500);
    ok(await p.chay('G.ban.van.t') > t0 + .2, 'mở màn dừng mà trận qua mạng cũng dừng');
    await bam('#bs-thoat');
    await khi(`!document.getElementById('bs-sanh').hidden`, 3, 'bỏ trận thì về sảnh');
    await den(() => q.tin.some(x => x.k == 'kq'), 5, 'mình bỏ thì người kia thắng');
    // vẫn đấu với máy được như cũ
    await bam('#bs-sanhra');
    await bam('#bs-vao');
    await khi(`G.ban.man == 'choi' && G.ban.van.ds.length > 7 && G.ban.van.pha == 'choi'`, 8, 'đấu với máy sau khi chơi mạng');
    loi.push(...await p.chay('LOI'));
  } finally { b.dong(); }
};

try {
  if (PHAN == 'web') { await web(); throw 0; }
  const N = Array.from({length: 8}, (_, i) => new Nguoi('Người ' + (i + 1))), [a, b, c, d] = N;
  await den(() => N.every(p => p.net.ds && p.net.noi), 5, 'tám người vào sảnh');
  ok(a.net.ds.d.map(p => p.ma).join() == 'TK01,TK02,TK03,TK04', 'không có sẵn đủ bốn phòng');

  // ---- phòng chờ
  if (PHAN == 'phong') {
  a.gui({k: 'tao'});
  await den(() => a.net.phong, 2, 'tạo phòng');
  const ma = a.net.phong.ma;
  ok(a.net.phong.chu == a.net.id, 'người tạo phòng không làm đội trưởng');
  b.gui({k: 'vaophong', ma: 'TK09'});
  await den(() => b.loi, 2, 'báo mã sai');
  b.gui({k: 'vaophong', ma: ' tk ' + +ma.slice(2)});
  c.gui({k: 'vaophong', ma});
  await den(() => a.net.phong.ghe.filter(Boolean).length == 3, 2, 'ba người trong phòng');
  await den(() => d.net.ds.d.find(p => p.ma == ma).so == 3, 2, 'sảnh thấy phòng có ba người');
  a.loi = '';
  a.gui({k: 'san', v: true});
  b.gui({k: 'san', v: true});
  a.gui({k: 'batdau'});
  await den(() => a.loi, 2, 'báo còn người chưa sẵn sàng');
  ok(!a.net.dang, 'còn người chưa sẵn sàng mà trận đã bắt đầu');
  c.gui({k: 'san', v: true});
  await den(() => a.net.phong.vuong === '', 2, 'đủ điều kiện bắt đầu');
  b.gui({k: 'batdau'});
  await cho(400);
  ok(!a.net.dang, 'người thường bấm bắt đầu cũng được');
  const gheCu = c.ghe;
  c.gui({k: 'doi'});
  await den(() => c.ghe != gheCu && !c.net.phong.ghe[c.ghe].san, 2, 'đổi đội');
  a.gui({k: 'duoi', id: c.net.id});
  await den(() => !c.net.phong, 2, 'đội trưởng mời ra');
  a.gui({k: 'roi'});
  await den(() => b.net.phong.chu == b.net.id, 2, 'đội trưởng rời thì người kế tiếp lên thay');

  // ---- trận hai người: đi bộ, lái xe, nối lại
  a.gui({k: 'vaophong', ma});
  await den(() => a.net.phong, 2, 'vào lại phòng');
  a.gui({k: 'san', v: true});
  await den(() => b.net.phong.vuong === '', 2, 'hai người sẵn sàng');
  a.tuLai = r => { r.di[0] = Math.sin(performance.now() / 700); r.di[1] = 1; r.nhanh = true; r.yaw += .01; };
  b.tuLai = r => {
    const v = b.van;
    if (r.xe) { // lái bừa, mắc thì lùi ra
      const t = performance.now();
      if (Math.abs(r.xe.v) > 1.5 || !b.ket) b.ket = t;
      if (t - b.ket > 600) b.lui = b.ket = t + 900;
      r.di[1] = t < b.lui ? -1 : 1;
      r.di[0] = Math.sin(t / 900) * .5;
      return;
    }
    const x = v.xe.filter(c => c.chet < 0).sort((p, q) => Math.hypot(p.x - r.x, p.z - r.z) - Math.hypot(q.x - r.x, q.z - r.z))[0];
    r.yaw = Math.atan2(x.x - r.x, x.z - r.z);
    r.di[0] = 0;
    r.di[1] = 1;
    if (v.xeGan(r)) b.net.lam('xe');
  };
  b.gui({k: 'batdau'});
  await den(() => a.net.dang && b.net.dang, 3, 'đội trưởng bắt đầu trận');
  await den(() => b.van.toi?.xe, 12, 'lên xe');
  const x0 = b.van.toi.x, z0 = b.van.toi.z;
  let xaXe = 0;
  for (let i = 0; i < 80 && xaXe <= 12; i++) { await cho(100); xaXe = Math.max(xaXe, Math.hypot(b.van.toi.x - x0, b.van.toi.z - z0)); }
  const xe = b.van.toi.xe, xeA = a.van.xe.find(c => c.id == xe?.id);
  ok(xaXe > 12, 'lên xe mà không chạy được');
  ok(xeA && Math.hypot(xeA.x - xe.x, xeA.z - xe.z) < 9, 'hai máy thấy ô tô ở hai chỗ khác nhau');
  console.log(`Một người đi bộ, một người lái: phải sửa chỗ đứng ${a.net.soLech || 0} và ${b.net.soLech || 0} lần, xa nhất ${(a.net.lechNhat || 0).toFixed(2)} m và ${(b.net.lechNhat || 0).toFixed(2)} m`);
  ok((a.net.lechNhat || 0) < .5, 'đi bộ mà máy đoán lệch xa');
  ok(!a.giat, `đi bộ bị giật: ${a.vetGiat}`);
  // ---- rớt mạng rồi nối lại: phải về đúng nhân vật đang chơi
  const ve = a.tin.find(x => x.k == 'chao').ve, cu = a.van.toi, idCu = cu.id;
  globalThis.sessionStorage = {getItem: () => ve, setItem() {}};
  DAY.find((w, i) => i == 0).close();
  await den(() => a.van.toi != cu && a.net.noi && a.van.pha == 'choi', 5, 'nối lại vào trận');
  ok(a.van.toi.id == idCu, 'nối lại mà thành người khác');
  await cho(700);
  const x1 = a.van.toi.x, z1 = a.van.toi.z;
  let xa1 = 0;
  for (let i = 0; i < 40 && xa1 <= 1; i++) { await cho(100); xa1 = Math.max(xa1, Math.hypot(a.van.toi.x - x1, a.van.toi.z - z1)); }
  ok(xa1 > 1, 'nối lại xong không đi được');
  // ---- bỏ trận
  a.gui({k: 'roi'});
  await den(() => b.tin.some(x => x.k == 'kq'), 4, 'bỏ trận thì đội kia thắng');
  ok(b.van.xong == b.van.toi.doi, 'người ở lại phải thắng');
  await den(() => b.net.phong.pha == 'cho' && b.net.phong.ghe.filter(Boolean).length == 1, 2, 'hết trận về lại phòng chờ');
  b.gui({k: 'roi'});
  await den(() => !b.net.phong, 2, 'rời phòng');
  }

  // ---- ghép trận nhanh
  if (PHAN == 'tran') {
  for (const p of N) p.giat = p.khungHinh = 0;
  N.slice(0, 7).forEach(p => p.gui({k: 'tim'}));
  await den(() => a.net.ds.tim == 7, 2, 'bảy người đang tìm');
  await cho(500);
  ok(N.every(p => !p.net.dang), 'mới bảy người mà đã vào trận');
  N[7].gui({k: 'tim'});
  if (!await den(() => N.every(p => p.net.dang), 3, 'đủ tám người thì vào trận')) throw 0;
  ok(new Set(N.map(p => p.net.phong.ma)).size == 1, 'tám người không cùng một phòng');
  ok(a.van.ds.filter(r => r.doi == 0).length == 4, 'hai đội không đều người');
  await den(() => N.every(p => p.van.pha == 'choi'), 5, 'đếm ngược xong');
  // ai cũng phải thấy đúng đồ dưới đất và đúng súng của nhau như máy chủ
  const thay = V => V.thung.map(q => `${q.k} ${q.s || ''}`).sort().join(), that = sb.phong.find(p => p.van).van;
  {
    await cho(400);
    ok(that.thung.length > 20 && N.some(p => thay(p.van) == thay(that)), 'đồ nhặt trên máy người chơi khác máy chủ');
    const d = that.ds[0];
    {
      Object.assign(d, {mau: 50, kim: 2, tiem: -1, nem: -1, batTu: 99});
      that.thung.push({k: 'sung', s: 'mat-ung', dan: 4, x: d.x, y: d.y, z: d.z, cao: 0});
      const p = N.find(p => p.van.toi.id == d.id);
      p.tuLai = r => { r.di[0] = r.di[1] = 0; r.bop = false; };
      await cho(500);
      Object.assign(that.thung.at(-1), {x: d.x, z: d.z});
      p.net.lam('xe');
      await den(() => N.every(q => q.van.ds[d.id].sung == 'mat-ung'), 2, 'mọi máy thấy người ta nhặt Mắt Ưng');
      // Hỏa Tiễn qua mạng: mọi máy thấy quả đạn bay và nghe nổ
      await cho(500);
      Object.assign(d, {sung: 'hoa-tien', cam: 'dai', dan: 1, nap: -1, hoi: 0});
      await den(() => p.van.toi.sung == 'hoa-tien', 2, 'máy mình cầm Hỏa Tiễn');
      const noCu = N.map(q => q.dem.no || 0);
      let bay = 0;
      p.tuLai = r => { r.di[0] = r.di[1] = 0; r.pitch = .5; r.bop = true; };
      await den(() => { bay = Math.max(bay, N.filter(q => q.van.bom.some(e => e.hoa)).length); return bay == N.length; }, 3, 'mọi máy thấy tên lửa bay');
      p.tuLai = r => { r.di[0] = r.di[1] = 0; r.bop = false; };
      await den(() => N.every((q, i) => (q.dem.no || 0) > noCu[i]), 5, 'mọi máy thấy tên lửa nổ');
      p.net.lam('tiem');
      await den(() => p.van.toi.kim == 1 && p.van.toi.mau > 90 && p.dem.tiemxong, 5, 'bơm máu qua mạng');
      p.net.lam('khoi');
      await den(() => N.every(q => q.van.khoi.length), 5, 'mọi máy thấy khói');
      p.net.lam('doi');
      await den(() => N.every(q => q.van.ds[d.id].cam == 'ngan'), 2, 'mọi máy thấy đổi súng lục');
      p.net.lam('doi');
      p.tuLai = null;
      d.batTu = 0;
    }
  }
  for (const r of sb.phong.find(p => p.van).van.ds) Object.assign(r, ban.khu.cho(TAM.x + (r.i - 1.5) * 5, TAM.z + (r.doi ? -38 : 38)), {lucXe: 99}); // đứng hai bên ngã tư
  await cho(500);
  for (const p of N) p.net.lechNhat = p.net.soLech = p.giat = p.khungHinh = 0;
  for (const p of N) p.vetGiat = null;
  byteVe = 0;
  const t0 = performance.now(), song = p => p.van.ds.map(r => r.chet < 0 ? 1 : 0).join('');
  while (performance.now() - t0 < DANH * 1000 && !N[0].tin.some(x => x.k == 'kq')) await cho(100);
  const giay = (performance.now() - t0) / 1000;
  const tong = k => N.reduce((s, p) => s + (p.dem[k] || 0), 0);
  const giat = N.reduce((s, p) => s + p.giat, 0), khung = N.reduce((s, p) => s + p.khungHinh, 0);
  console.log(`Tám người, trễ ${TRE}+${RUNG} ms một chiều, ${giay | 0} giây: máy chủ ${(so.ms / so.nhip).toFixed(3)} ms mỗi nhịp; mỗi người tải ${(byteVe / 8 / giay / 1000).toFixed(1)} KB/giây`);
  console.log(`  bắn ${a.dem.ban || 0} tiếng nghe ở một máy, trúng ${tong('trung') / 8 | 0}, hạ ${a.dem.ha || 0}; giật ${giat}/${khung} khung; đoán lệch xa nhất ${N.map(p => (p.net.lechNhat || 0).toFixed(1)).join(' ')} m, ${N.map(p => p.net.soLech || 0).join(' ')} lần`);
  ok(N.some(p => p.trung), 'không ai bắn trúng ai');
  ok(giat < khung * .005, `đi lại bị giật ${giat} trên ${khung} khung hình: ` + N.flatMap(p => p.vetGiat || []).slice(0, 20).join('; '));
  ok(so.ms / so.nhip < 4, 'máy chủ chạy quá chậm');
  await cho(600);
  ok(new Set(N.map(song)).size <= 2, 'các máy thấy người sống khác nhau: ' + N.map(song).join(' '));

  // ---- chưa xong thì cho đội trộm bỏ hết: trận phải xong
  N.filter(p => p.net.dang && p.van.toi.doi == 0).forEach(p => p.gui({k: 'roi'}));
  await den(() => N.every(p => !p.net.dang), 4, 'một đội bỏ hết thì trận xong');
  await cho(300);
  ok(N.some(p => p.tin.some(x => x.k == 'kq')), 'không có bảng kết quả');
  }
} catch (e) { if (e) loi.push(e.stack); }
mc?.kill();
console.log(`[${PHAN}]`, loi.length ? 'HỎNG\n- ' + loi.join('\n- ') : 'PickGunny qua mạng chạy đúng.');
process.exit(loi.length ? 1 : 0);
