// Thử Loạn 12 Linh Thú qua mạng: mở máy chủ thật, cho nhiều người máy nối vào bằng đúng mã mạng của trang chơi (src/nem-con/net.js). Chừng một phút.
//   node tools/tests/nem-con-online.mjs [trễ một chiều, ms = 60] [rung thêm, ms = 30] [giây đánh nhiều nhất = 50] [phần: phong, tran, web; bỏ trống là cả ba, chạy cùng lúc]
// Hỏng nếu: hai người trùng con giáp, mã phòng hay vào nhanh sai; đi lại bị giật vì đoán lệch; ném, chiêu, linh thú, ngồi trốn không tới máy khác; chuộc về, nối lại, bỏ trận không đúng; màn hình trên trang thật bấm không ăn.
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import http from 'node:http';
import {DAY, dem, mangCham} from './slow-net.mjs';
import {batTay} from '../../server/ws.mjs';
import {SanhBan} from '../../server/shooter-lobby.js';
import {dungKhu} from '../../server/shooter-map.js';
import {PhongThu} from '../../server/spirit-room.js';
import {nghi} from '../../src/nem-con/bots.js';
import {tranDau} from '../../src/nem-con/match.js';
import {KNV, MUC, NV} from '../../src/nem-con/rules.js';
import {MA_PHONG, PB_CON, SO_GHE} from '../../src/nem-con/net-protocol.js';
import {TAM} from '../../src/shooter/zone.js';
import {moMay, taoTk, taoTrongTrang} from './server.mjs';

const [TRE = 60, RUNG = 30, DANH = 50] = process.argv.slice(2, 5).map(Number), PHAN = process.argv[5], CONG = 23000 + process.pid % 2000;
if (!PHAN) { // các phần không dính nhau nên chạy riêng cùng lúc
  const ma = await Promise.all(['phong', 'tran', 'web'].map(p => new Promise(r => spawn(process.execPath, [fileURLToPath(import.meta.url), TRE, RUNG, DANH, p], {stdio: 'inherit'}).once('exit', r))));
  process.exit(ma.some(Boolean) ? 1 : 0);
}
const cho = ms => new Promise(r => setTimeout(r, ms)), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); return dk; };
const ban = dungKhu(), so = {ms: 0, nhip: 0};
let mc, sb;
if (PHAN != 'tran') {
  ({mc} = await moMay(CONG));
} else { // sảnh thật chạy ngay ở đây, để bài thử đưa được hai đội tới gần nhau cho chóng chạm súng
  sb = new SanhBan({ban, Phong: PhongThu, cacMa: MA_PHONG, pb: PB_CON});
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

mangCham(TRE, RUNG);
globalThis.location = {origin: `http://localhost:${CONG}`, protocol: 'http:', hash: ''};
const {noiMang} = await import('../../src/nem-con/net.js');


class Nguoi {
  constructor(ten, ck = '') {
    this.ck = globalThis.CK = ck;
    this.dem = {};
    this.tin = [];
    const khu = Object.create(ban.khu, {vuong: {value: null, writable: true}});
    const bao = e => { if (!van.im) { this.dem[e.k] = (this.dem[e.k] || 0) + 1; if (e.k == 'trung' && e.ai == van.toi) this.trung = (this.trung || 0) + 1; } };
    const van = this.van = tranDau({khu, P: ban.P, soMoiDoi: 6, bao});
    const net = this.net = noiMang({van, khu, bao, nho: {get: () => ten}, nghe: x => { this.tin.push(x); if (x.k == 'loi') this.loi = x.t; }, khiVao: () => { this.vao = (this.vao || 0) + 1; }});
    // dùng trí khôn của máy đấu, nhưng mọi việc phải đi qua nút bấm như người
    const nut = k => () => net.lam(k), don = Object.create(van.don, {lay: {value: nut('nap')}, dungDo: {value: nut('do')}, raChieu: {value: (r, i) => { if (!van.don.duoc(r, i)) return false; this.giuChieu = [i, 12]; return true; }}});
    this.nao = Object.create(van, {muc: {value: MUC.kho}, nhay: {value: nut('nhay')}, don: {value: don}, lamXe: {value: Object.create(van.lamXe, {len: {value() {}}, xuong: {value() {}}})}});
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
      if (this.giuChieu) { const [i, n] = this.giuChieu; r.giu = n > 0 ? i : -1; this.giuChieu = n > 0 ? [i, n - 1] : null; } // bấm giữ nút chiêu một nhoáng rồi thả
     
    }
    net.nhip(dt);
    // đi bộ thì một khung hình không thể nhảy xa hơn bước chạy; xa hơn là bị giật
    if (r.chet < 0 && !r.xe && !r.cuoi && !this.truoc?.cuoi && this.truoc?.song && this.truoc.r == r && !this.truoc.xe && van.pha == 'choi') {
      const d = Math.hypot(r.x - this.truoc.x, r.z - this.truoc.z);
      if (d > 9 * dt + .15 + Math.hypot(r.vx, r.vz) * dt) {
        this.giat = (this.giat || 0) + 1;
        (this.vetGiat ??= []).push(`${d.toFixed(2)} m trong ${(dt * 1000).toFixed(0)} ms ở giây ${van.t.toFixed(1)}`);
      }
      this.khungHinh = (this.khungHinh || 0) + 1;
    }
    this.truoc = {r, x: r.x, z: r.z, xe: r.xe, cuoi: r.cuoi, song: r.chet < 0};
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
    await p.goi('Page.navigate', {url: `http://localhost:${CONG}/status`});
    await khi(`location.pathname == '/status'`, 5, 'máy chủ trả lời');
    await taoTrongTrang(p, 'ti0001', 'Tí', 'son-tinh');
    await p.goi('Page.navigate', {url: `http://localhost:${CONG}/#m=1&ban=1&con=1&phong=LT02`});
    await khi('!!window.G?.ban', 40, 'mở game');
    await p.chay('{ setInterval(() => chayKhung(2), 33); 0 }');
    // đã đăng nhập: đường dẫn mời đưa thẳng vào phòng; rời phòng thì về sảnh
    await khi(`!document.getElementById('bs-phong').hidden && document.getElementById('bs-moi').innerText.includes('LT02')`, 10, 'đường dẫn mời đưa vào phòng');
    await bam('#bs-roi');
    await khi(`!document.getElementById('bs-sanh').hidden && document.getElementById('bs-ds').innerText.includes('LT04')`, 10, 'rời phòng thì về sảnh');
    ok((await p.chay(`document.getElementById('bs-toi').innerText`)).includes('Tí'), 'sảnh không ghi tên tài khoản');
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
    await p.chay(`document.querySelector('#bs-nhapma input').value = 'LT02'; 0`);
    await bam('#bs-nhapma button');
    await khi(`!document.getElementById('bs-phong').hidden`, 5, 'vào phòng bằng mã');
    ok((await p.chay(`document.getElementById('bs-moi').innerText`)).includes('1/12'), 'phòng không ghi số người');
    const q = new Nguoi('Bạn Tèo', (await taoTk(`http://localhost:${CONG}`, 'teo001', 'Bạn Tèo', 'trung-trac')).ck);
    q.tuLai = r => { r.di[1] = 1; };
    await den(() => q.net.noi, 3, 'người thứ hai nối vào');
    q.gui({k: 'vaophong', ma: 'LT02'});
    await khi(`document.getElementById('bs-moi').innerText.includes('2/12')`, 3, 'thấy người thứ hai');
    ok(await p.chay(`document.getElementById('bs-batdau').disabled`), 'chưa ai sẵn sàng mà nút Bắt đầu đã sáng');
    q.gui({k: 'san', v: true});
    await bam('#bs-san');
    await khi(`!document.getElementById('bs-batdau').disabled`, 3, 'nút Bắt đầu sáng');
    await chup('phong');
    const ghe = `JSON.stringify(G.ban.net.phong.ghe.filter(Boolean).map(g => g.nv))`, hai = JSON.parse(await p.chay(ghe));
    ok(hai[0] != hai[1], 'hai người cùng một con giáp');
    ok(await p.chay(`document.querySelector('#nc-chon [data-giap=' + G.ban.net.phong.ghe.find(g => g && g.id != G.ban.net.id).nv + ']').disabled`), 'con giáp đã có người mà vẫn chọn được');
    await bam('#bs-san'); // bỏ sẵn sàng rồi đổi con
    const moi = KNV.find(k => !hai.includes(k));
    await bam(`#nc-chon [data-giap=${moi}]`);
    await khi(`G.ban.net.phong.ghe.find(g => g?.id == G.ban.net.id).nv == '${moi}'`, 3, 'đổi con giáp');
    await bam('#bs-san');
    await khi(`!document.getElementById('bs-batdau').disabled`, 3, 'sẵn sàng lại sau khi đổi con');
    await dienThoai('phong-dt', ['#bs-chep', '#bs-san', '#bs-batdau', '#bs-sang', '#bs-roi', '#nc-chon button:last-child']);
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
    ok(await p.chay(`G.ban.van.toi.nv == '${moi}'`), 'vào trận sai con giáp đã chọn');
    // ngồi trốn: bấm C, người kia phải thấy mình ngồi
    for (const type of ['keyDown', 'keyUp']) await p.goi('Input.dispatchKeyEvent', {type, code: 'KeyC', key: 'c'});
    await den(() => kia.cui > .8, 2, 'người kia thấy mình ngồi');
    // giữ chuột rồi thả: còn bay ở cả hai máy
    const nem0 = q.dem.nem || 0;
    await p.chay(`document.querySelector('body>canvas').dispatchEvent(new MouseEvent('mousedown', {button: 0})); 0`);
    await cho(700);
    await p.chay(`dispatchEvent(new MouseEvent('mouseup', {button: 0})); 0`);
    await den(() => (q.dem.nem || 0) > nem0, 2, 'người kia thấy mình ném');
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
    await khi(`G.ban.man == 'choi' && G.ban.van.ds.length == 12 && G.ban.van.pha == 'choi'`, 8, 'đấu với máy sau khi chơi mạng');
    loi.push(...await p.chay('LOI'));
  } finally { b.dong(); }
};

try {
  if (PHAN == 'web') { await web(); throw 0; }
  const CK = PHAN == 'phong' ? await Promise.all(Array.from({length: SO_GHE}, (_, i) => taoTk(`http://localhost:${CONG}`, 'nguoi' + String(i).padStart(3, '0'), 'Người ' + (i + 1), 'son-tinh'))) : [];
  const N = Array.from({length: SO_GHE}, (_, i) => new Nguoi('Người ' + (i + 1), CK[i]?.ck)), [a, b, c, d] = N;
  await den(() => N.every(p => p.net.ds && p.net.noi), 5, 'mười hai người vào sảnh');
  ok(a.net.ds.d.map(p => p.ma).join() == MA_PHONG.join(), 'không có sẵn đủ bốn phòng');

  // ---- phòng chờ
  if (PHAN == 'phong') {
  a.gui({k: 'tao'});
  await den(() => a.net.phong, 2, 'tạo phòng');
  const ma = a.net.phong.ma;
  ok(a.net.phong.chu == a.net.id, 'người tạo phòng không làm đội trưởng');
  b.gui({k: 'vaophong', ma: 'LT09'});
  await den(() => b.loi, 2, 'báo mã sai');
  b.gui({k: 'vaophong', ma: ' lt ' + +ma.slice(2)});
  c.gui({k: 'vaophong', ma});
  await den(() => a.net.phong.ghe.filter(Boolean).length == 3, 2, 'ba người trong phòng');
  await den(() => d.net.ds.d.find(p => p.ma == ma).so == 3, 2, 'sảnh thấy phòng có ba người');
  const nvc = () => a.net.phong.ghe.filter(Boolean).map(g => g.nv);
  ok(new Set(nvc()).size == 3, 'ba người trong phòng trùng con giáp: ' + nvc());
  b.loi = '';
  b.gui({k: 'nv', nv: a.net.phong.ghe[a.ghe].nv});
  await den(() => b.loi, 2, 'báo con giáp đã có người');
  const trong = KNV.find(k => !nvc().includes(k));
  b.gui({k: 'nv', nv: trong});
  await den(() => a.net.phong.ghe[b.ghe]?.nv == trong, 2, 'đổi sang con giáp còn trống');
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
    if (v.xeGan(r) && !(performance.now() - b.bamXe < 600)) { b.bamXe = performance.now(); b.net.lam('xe'); } // bấm một cái rồi chờ: bấm dồn thì lên rồi lại xuống
  };
  b.gui({k: 'batdau'});
  await den(() => a.net.dang && b.net.dang, 3, 'đội trưởng bắt đầu trận');
  await den(() => b.van.toi?.xe, 12, 'lên xe');
  let x0 = b.van.toi.x, z0 = b.van.toi.z, xaXe = 0; // quãng đường đã chạy: lái bừa có lúc va tường rồi lùi
  for (let i = 0; i < 80 && xaXe <= 12; i++) { await cho(100); const q = b.van.toi; if (q.xe) xaXe += Math.hypot(q.x - x0, q.z - z0); x0 = q.x; z0 = q.z; }
  const xe = b.van.toi.xe, xeA = a.van.xe.find(c => c.id == xe?.id);
  ok(xaXe > 12, 'lên xe mà không chạy được');
  ok(xeA && Math.hypot(xeA.x - xe.x, xeA.z - xe.z) < 9, 'hai máy thấy ô tô ở hai chỗ khác nhau');
  console.log(`Một người đi bộ, một người lái: phải sửa chỗ đứng ${a.net.soLech || 0} và ${b.net.soLech || 0} lần, xa nhất ${(a.net.lechNhat || 0).toFixed(2)} m và ${(b.net.lechNhat || 0).toFixed(2)} m`);
  ok((a.net.lechNhat || 0) < .5, 'đi bộ mà máy đoán lệch xa');
  ok(!a.giat, `đi bộ bị giật: ${a.vetGiat}`);
  // ---- rớt mạng rồi nối lại: phải về đúng nhân vật đang chơi
  const ve = a.tin.find(x => x.k == 'chao').ve, cu = a.van.toi, idCu = cu.id;
  globalThis.sessionStorage = {getItem: () => ve, setItem() {}};
  globalThis.CK = a.ck;
  DAY[0].close();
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

  // ---- vào nhanh, rồi đủ mười hai người đấu
  if (PHAN == 'tran') {
  for (const p of N) { p.gui({k: 'tim'}); await cho(30); }
  if (!await den(() => N.every(p => p.net.phong), 4, 'vào phòng nhanh')) throw 0;
  ok(new Set(N.map(p => p.net.phong.ma)).size == 1, 'vào nhanh mà không gom về một phòng');
  await den(() => a.net.phong.ghe.every(Boolean), 2, 'phòng đủ mười hai người');
  ok(new Set(a.net.phong.ghe.map(g => g.nv)).size == 12, 'mười hai người trùng con giáp');
  N.forEach(p => p.gui({k: 'san', v: true}));
  const truong = N.find(p => p.net.phong.chu == p.net.id);
  await den(() => truong.net.phong.vuong === '', 3, 'mọi người sẵn sàng');
  truong.gui({k: 'batdau'});
  if (!await den(() => N.every(p => p.net.dang), 4, 'vào trận')) throw 0;
  ok(a.van.ds.filter(r => r.doi == 0).length == 6 && new Set(a.van.ds.map(r => r.nv)).size == 12, 'đội hình trong trận sai');
  await den(() => N.every(p => p.van.pha == 'choi'), 5, 'đếm ngược xong');
  const that = sb.phong.find(p => p.van).van, cua = d => N.find(p => p.van.toi.id == d.id), dung = r => { r.di[0] = r.di[1] = 0; r.bop = false; r.giu = -1; };
  N.forEach(p => { p.tuLai = dung; });
  await cho(500);
  const d = that.ds[0], e = that.ds.find(q => q.doi != d.doi), dat = (q, x, z) => Object.assign(q, ban.khu.cho(TAM.x + x, TAM.z + z), {y: ban.khu.nen.cao(TAM.x, TAM.z), h: 0, batTu: 0});
  const ca = async (f, giay, ten) => { const o = await den(() => N.every(f), giay, ten); return o; };
  { // từng chuyện một, mọi máy đều phải thấy
    dat(d, 0, 14); dat(e, 0, 0);
    await cho(500);
    const p = cua(d), huong = r => { r.yaw = Math.atan2(e.x - r.x, e.z - r.z); r.pitch = 0; };
    p.tuLai = r => { dung(r); r.cuiMuon = true; };
    await ca(q => q.van.ds[d.id].cui > .8, 2, 'mọi máy thấy ngồi trốn');
    // còn thường: bấm một cái, một quả bay thẳng
    const nem0 = N.map(q => q.dem.nem || 0), bung0 = N.map(q => q.dem.cham || 0), mau0 = e.mau + e.giap;
    let xongNem = false;
    p.tuLai = r => { dung(r); r.cuiMuon = false; huong(r); r.nham = {x: e.x, y: e.y + 1, z: e.z}; if (r.dan < NV[r.nv].con.tui) xongNem = true; r.bop = !xongNem; };
    await ca((q, i) => (q.dem.nem || 0) > nem0[i], 4, 'mọi máy thấy ném còn');
    await ca((q, i) => (q.dem.cham || 0) > bung0[i], 4, 'mọi máy thấy còn trúng');
    await den(() => e.mau + e.giap < mau0, 1, 'ném trúng mà địch không mất máu');
    await ca(q => Math.abs(q.van.ds[e.id].mau - e.mau) < 3, 2, 'mọi máy thấy đúng máu của người bị trúng');
    ok(p.dem.nem == (nem0[N.indexOf(p)] || 0) + 1, 'ném một quả mà máy mình báo ' + p.dem.nem + ' lần');
    // cả mười hai linh thú: máy nào cũng thấy
    N.forEach(q => { q.tuLai = dung; });
    await cho(300);
    const coThu = N.map(() => new Set()), hen = setInterval(() => N.forEach((q, i) => q.van.thu.forEach(o => coThu[i].add(o.r.nv))), 30);
    for (const r of that.ds) Object.assign(r, {hung: 100, mau: 900, mauToi: 900, batTu: 0, da: null, hoi: 0, khien: 0, choang: 0, nap: -1});
    await cho(400);
    for (const r of that.ds) dat(r, (r.i - 2.5) * 3, r.doi ? -13 : 13); // chỗ trống quanh ngã tư: quay mặt vào tường thì linh thú phóng thẳng tan ngay, máy khác không kịp thấy
    await cho(400);
    N.forEach(q => { let n = 0; q.tuLai = r => { dung(r); r.nham = {x: TAM.x, y: r.y, z: TAM.z}; r.giu = n++ < 15 ? 2 : -1; }; });
    await den(() => coThu.every(s => s.size == 12), 5, 'mọi máy thấy đủ mười hai linh thú');
    clearInterval(hen);
    if (coThu.some(s => s.size < 12)) console.log('  linh thú thấy được:', coThu.map(s => s.size).join(' '), 'thiếu', KNV.filter(k => !coThu.every(s => s.has(k))).join());
    await den(() => !that.thu.length, 10, 'linh thú tan hết');
    await ca(q => !q.van.thu.length, 1, 'máy người chơi còn giữ linh thú đã tan');
    // chết rồi được chuộc về
    N.forEach(q => { q.tuLai = dung; });
    const g = that.ds.find(q => q.doi == d.doi && q != d);
    for (const r of that.ds) Object.assign(r, {mau: NV[r.nv].mau, mauToi: NV[r.nv].mau, hung: 0, chieu: [0, 0, 0]});
    g.batTu = 0;
    that.dau(g, 999, e, {sung: 'Còn'});
    await ca(q => q.van.ds[g.id].chet >= 0, 2, 'mọi máy thấy người bị loại');
    await cho(1200);
    that.chuoc(g, that.cot[1]);
    await ca(q => q.van.ds[g.id].chet < 0, 2, 'mọi máy thấy người được chuộc về');
    const s = cua(g);
    await cho(600);
    const x0 = s.van.toi.x, z0 = s.van.toi.z;
    s.tuLai = r => { dung(r); r.di[1] = 1; r.yaw = Math.atan2(TAM.x - r.x, TAM.z - r.z); };
    await den(() => Math.hypot(s.van.toi.x - x0, s.van.toi.z - z0) > 1, 3, 'được chuộc về mà không đi được');
  }
  for (const r of that.ds) dat(r, (r.i - 2.5) * 4, r.doi ? -34 : 34);
  for (const p of N) p.tuLai = null;
  await cho(500);
  for (const p of N) Object.assign(p, {giat: 0, khungHinh: 0, vetGiat: null, dem: {}, trung: 0}), p.net.lechNhat = p.net.soLech = 0;
  dem.ve = so.ms = so.nhip = 0;
  const t0 = performance.now(), song = p => p.van.ds.map(r => r.chet < 0 ? 1 : 0).join('');
  while (performance.now() - t0 < DANH * 1000 && !N[0].tin.some(x => x.k == 'kq')) await cho(100);
  const giay = (performance.now() - t0) / 1000, tong = k => N.reduce((s, p) => s + (p.dem[k] || 0), 0), giat = N.reduce((s, p) => s + p.giat, 0), khung = N.reduce((s, p) => s + p.khungHinh, 0);
  console.log(`Mười hai người, trễ ${TRE}+${RUNG} ms một chiều, ${giay | 0} giây: máy chủ ${(so.ms / so.nhip).toFixed(3)} ms mỗi nhịp; mỗi người tải ${(dem.ve / 12 / giay / 1000).toFixed(1)} KB/giây`);
  console.log(`  ném ${a.dem.nem || 0}, chiêu ${a.dem.chieu || 0}, linh thú cắn ${a.dem.can || 0}, hạ ${a.dem.ha || 0} (nghe ở một máy); giật ${giat}/${khung} khung; đoán lệch xa nhất ${N.map(p => (p.net.lechNhat || 0).toFixed(1)).join(' ')} m, ${N.map(p => p.net.soLech || 0).join(' ')} lần; lệch ở ${[...new Set(N.map(p => p.net.khac))].join()}`);
  ok(N.some(p => p.trung), 'không ai ném trúng ai');
  ok(a.dem.chieu > 3, 'không ai ra chiêu');
  ok(giat < khung * .005, `đi lại bị giật ${giat} trên ${khung} khung hình: ` + N.flatMap(p => p.vetGiat || []).slice(0, 12).join('; '));
  ok(so.ms / so.nhip < 5, 'máy chủ chạy quá chậm');
  await cho(600);
  ok(new Set(N.map(song)).size <= 2, 'các máy thấy người sống khác nhau: ' + N.map(song).join(' '));
  N.filter(p => p.net.dang && p.van.toi.doi == 0).forEach(p => p.gui({k: 'roi'}));
  await den(() => N.every(p => !p.net.dang), 4, 'một đội bỏ hết thì trận xong');
  await cho(300);
  ok(N.some(p => p.tin.some(x => x.k == 'kq')), 'không có bảng kết quả');
  }
} catch (e) { if (e) loi.push(e.stack); }
mc?.kill();
console.log(`[${PHAN}]`, loi.length ? 'HỎNG\n- ' + loi.join('\n- ') : 'Loạn 12 Linh Thú qua mạng chạy đúng.');
process.exit(loi.length ? 1 : 0);
