// Thử tài khoản, danh sách online, chat chung, lời mời, nhân vật vắng mặt trên máy chủ thật. Khoảng 15 giây.
//   node tools/tests/account.mjs
import fs from 'node:fs';
import {moXa, goiCho} from '../../src/network/protocol.js';
import {TaiKhoan} from '../../server/account/account.mjs';
import {moKho} from '../../server/account/store.mjs';
import {SanhDua} from '../../server/race-lobby.js';
import {SanhBan} from '../../server/shooter-lobby.js';
import {cho, goi, MK, moMay, noi, taoTk} from './server.mjs';

const CONG = 24000 + process.pid % 900, loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const cung = (a, b, t) => ok(a === b, `${t}: ${JSON.stringify(a)}, phải là ${JSON.stringify(b)}`);
let may = await moMay(CONG);
const {goc} = may;

// ---- đăng kí, đăng nhập
ok((await goi(goc, '')).x.co === false, 'chưa đăng nhập mà máy chủ bảo có');
for (const [than, vi] of [[{dn: 'ab', mk: MK, ten: 'A'}, 'tên ngắn'], [{dn: 'có dấu', mk: MK, ten: 'A'}, 'tên có dấu'], [{dn: 'lan01', mk: 'ngan', ten: 'A'}, 'mật khẩu ngắn'], [{dn: 'lan01', mk: MK, ten: ' '}, 'thiếu tên nhân vật'], [{dn: 'lan01', mk: MK, ten: 'vcl'}, 'tên tục'], [{dn: 'lan01000', mk: 'lan01000', ten: 'A'}, 'mật khẩu trùng tên']])
  cung((await goi(goc, 'dang-ki', than)).ma, 400, 'nhận đăng kí sai (' + vi + ')');
const dk = await goi(goc, 'dang-ki', {dn: 'Lan01', mk: MK, ten: 'Lan', anh: 'trung-trac'});
cung(dk.ma, 200, 'đăng kí');
ok(/HttpOnly/.test(dk.ckDu) && /SameSite=Lax/.test(dk.ckDu), 'cookie thiếu HttpOnly hoặc SameSite');
ok(!JSON.stringify(dk.x).match(/muoi|"mk"/), 'trả lời lộ mật khẩu đã băm');
const lan = {...dk.x, ck: dk.ck};
cung((await goi(goc, '', null, lan.ck)).x.ten, 'Lan', 'hỏi lại mình là ai');
cung((await goi(goc, 'dang-ki', {dn: 'lan01', mk: MK, ten: 'Lan khác'})).ma, 400, 'trùng tên đăng nhập');
cung((await goi(goc, 'dang-ki', {dn: 'lan02', mk: MK, ten: 'LAN'})).ma, 400, 'trùng tên nhân vật');
const dua = await Promise.all([1, 2, 3].map(() => goi(goc, 'dang-ki', {dn: 'cungluc', mk: MK, ten: 'Cùng lúc'})));
cung(dua.filter(r => r.ma === 200).length, 1, 'ba người đăng kí cùng một tên cùng lúc, số người được');
cung((await goi(goc, 'dang-nhap', {dn: 'lan01', mk: 'sai-mat-khau'})).ma, 400, 'đăng nhập sai mật khẩu');
cung((await goi(goc, 'dang-nhap', {dn: 'khongco', mk: MK})).x.loi, (await goi(goc, 'dang-nhap', {dn: 'lan01', mk: 'sai-mat-khau'})).x.loi, 'lời báo cho biết tên nào có thật');
cung((await goi(goc, 'dang-nhap', {dn: ' LAN01 ', mk: MK})).ma, 200, 'đăng nhập viết hoa');
cung((await goi(goc, 'dang-ki', {dn: 'tranglam', mk: MK, ten: 'Trang lạ'}, '', {origin: 'https://trang-la.example'})).ma, 403, 'trang khác gửi lệnh');
cung((await fetch(goc + '/tai-khoan/dang-nhap')).status, 404, 'GET vào địa chỉ đăng nhập');
cung((await fetch(goc + '/tai-khoan/dang-ki', {method: 'POST', headers: {'content-type': 'text/plain'}, body: '{}'})).status, 403, 'thân không phải JSON');
await cho(700);
ok(!fs.readFileSync(may.kho + '/accounts.json', 'utf8').includes(MK), 'kho ghi mật khẩu thật');

// ---- giới hạn số lần dò mật khẩu (kho riêng trong bộ nhớ)
{
  let gio = 1e12;
  const TK = await new TaiKhoan(await moKho({tep: null}), {gio: () => gio, rong: false}).mo();
  await TK.dangKi({dn: 'minh', mk: MK, ten: 'Minh'}, 'a');
  const sai = [];
  for (let i = 0; i < 12; i++) await TK.dangNhap({dn: 'minh', mk: 'sai' + i}, 'mang' + i).catch(e => sai.push(e.message));
  ok(/Sai nhiều lần/.test(sai.at(-1)), 'dò mật khẩu không bị chặn');
  ok(await TK.dangNhap({dn: 'minh', mk: MK}, 'b').then(() => 0, () => 1), 'đang bị chặn vẫn vào được');
  gio += 6 * 6e4;
  ok(await TK.dangNhap({dn: 'minh', mk: MK}, 'b').then(() => 1, () => 0), 'hết giờ chặn vẫn không vào được');
  const ma = TK.moPhien(TK.theoDn.get('minh'));
  ok(TK.cua(ma)?.dn === 'minh' && !TK.cua(ma + 'x'), 'mã phiên sai');
  gio += 91 * 864e5;
  ok(!TK.cua(ma), 'phiên quá 90 ngày vẫn dùng được');
}

// ---- hai máy chủ chạy chồng nhau lúc lên bản mới, dò mật khẩu cùng lúc, mở nhiều thẻ, được mời sang phòng khác
{
  const S = {tk: new Map(), phien: new Map()};
  const khoChung = () => ({
    taiHet: async () => ({tk: [...S.tk.values()].map(q => ({...q})), phien: [...S.phien].map(([ma, p]) => ({ma, ...p}))}),
    luuTk: async q => { S.tk.set(q.id, {...q}); }, xoaTk: async id => { S.tk.delete(id); },
    luuPhien: async (ma, tk, het) => { S.phien.set(ma, {tk, het}); }, xoaPhien: async ma => { S.phien.delete(ma); }
  });
  const moTk = () => new TaiKhoan(khoChung(), {rong: false}).mo(), cu = await moTk(), moi = await moTk();
  const anna = await cu.dangKi({dn: 'anna', mk: MK, ten: 'Anna'}), ma = cu.moPhien(anna), binh = await moi.dangKi({dn: 'binh', mk: MK, ten: 'Bình'});
  cung(S.tk.size, 2, 'hai máy chủ chồng nhau ghi đè mất tài khoản');
  await moi.docLai();
  cung(moi.cua(ma)?.dn, 'anna', 'máy mới không nhận người vừa đăng kí ở máy cũ');
  const L = await Promise.all(Array.from({length: 40}, (_, i) => moi.dangNhap({dn: 'binh', mk: 'sai-roi' + i}, 'm').catch(e => e.message)));
  cung(L.filter(t => /^Sai tên/.test(t)).length, 10, 'dò mật khẩu cùng lúc, số lần được thử');
  const xoa = moi.xoa(binh, MK);
  await xoa;
  moi.luu(binh);
  await moi.docLai();
  ok(!S.tk.has(binh.id) && !moi.tk.has(binh.id), 'tài khoản đã xóa sống lại');

  const dang = new Set(), day = () => { const n = {mo: true, L: [], chu(x) { this.L.push(x); }, khiDong() { dang.delete(n); }, dong() { if (this.mo) { this.mo = false; this.khiDong(); } }}; dang.add(n); return n; };
  const sd = new SanhDua({TK: moi}), sb = new SanhBan({ban: {}});
  for (let i = 0; i < 5; i++) sd.vao(day(), {}, anna);
  cung(dang.size, 1, 'mở năm thẻ, số đường dây còn giữ');
  const d1 = day(), g = sb.vao(d1, {}, anna);
  sb.lenh(g, {k: 'vaophong', ma: 'TK01'});
  sb.matMang(g, d1);
  sb.lenh(sb.vao(day(), {}, anna), {k: 'vaophong', ma: 'TK02'});
  cung(g.phong?.ma, 'TK02', 'đang ngồi phòng cũ mà nhận lời mời sang phòng khác');
  cung(sb.phong[0].nguoi.length, 0, 'phòng cũ còn giữ ghế');
}

// ---- phòng chơi phải đăng nhập
for (const k of ['ban', 'con', 'dua']) { const n = noi(goc, '', {[k]: 1}); cung(await Promise.race([n.dong, cho(2000)]), 4003, 'khách vào phòng ' + k); }

// ---- kênh chung
const minh = await taoTk(goc, 'minh01', 'Minh', 'son-tinh'), A = noi(goc, lan.ck, {xh: 1, o: 'chon'}), B = noi(goc, minh.ck, {xh: 1, o: 'xa'}), K = noi(goc, '', {xh: 1, o: 'chon'});
await Promise.all([A.san, B.san, K.san]);
await cho(1300);
const thay = n => { const m = new Map(); for (const x of n.L) if (x.k === 'xh') for (const q of x.on) m.set(q[0], q); else if (x.k === 'on') { x.them.forEach(q => m.set(q[0], q)); x.bot.forEach(i => m.delete(i)); } return m; };
cung([...thay(K).values()].map(q => q[1]).sort().join(), 'Lan,Minh', 'khách thấy ai online');
cung(thay(A).get(minh.id)?.[3], 'xa', 'nơi Minh đang ở');
A.gui({k: 'noi', t: '  Chào cả xã!  '});
K.gui({k: 'noi', t: 'khách nói'});
await cho(200);
cung(B.tim(x => x.k === 'noi')?.t, 'Chào cả xã!', 'chat chung');
cung(K.tim(x => x.k === 'noi')?.ten, 'Lan', 'khách đọc chat');
ok(K.tim(x => x.k === 'loi')?.can && !A.L.some(x => x.t === 'khách nói'), 'khách chưa đăng nhập vẫn gửi được');
A.gui({k: 'noi', t: 'nhanh quá'});
B.gui({k: 'noi', t: 'vào trang-la.com nhé'});
await cho(200);
ok(A.tim(x => x.k === 'loi') && B.tim(x => x.k === 'loi') && !K.L.some(x => /nhanh quá|trang-la/.test(x.t)), 'chat nhanh quá hoặc có đường dẫn vẫn lọt');
const M = noi(goc, '', {xh: 1});
await cho(300);
cung(M.tim(x => x.k === 'xh')?.chat.length, 1, 'người mới vào thấy lời cũ');

// ---- lời mời
for (const [choi, mau] of [['ban', /^TK0\d$/], ['con', /^LT0\d$/], ['dua', /^CD0\d$/]]) {
  A.L.length = B.L.length = 0;
  await cho(2100);
  A.gui({k: 'moi', id: minh.id, choi});
  await cho(200);
  const m = B.tim(x => x.k === 'moi'), d = A.tim(x => x.k === 'damoi');
  ok(m && d && m.phong === d.phong && mau.test(m.phong) && m.ten === 'Lan', `mời ${choi}: ${JSON.stringify(A.tim(x => x.k === 'loi') || m)}`);
  B.gui({k: 'tl', tu: lan.id, v: choi !== 'con'});
  await cho(200);
  cung(A.tim(x => x.k === 'tl')?.v, choi !== 'con', 'trả lời lời mời ' + choi);
}
B.gui({k: 'o', o: 'ban', dau: 1});
await cho(2100);
A.L.length = 0;
A.gui({k: 'moi', id: minh.id, choi: 'ban'});
A.gui({k: 'moi', id: lan.id, choi: 'ban'});
await cho(200);
ok(A.L.filter(x => x.k === 'loi').length === 2 && !A.tim(x => x.k === 'damoi'), 'mời được người đang đánh trận hoặc mời chính mình');

// ---- xã: thấy nhau, rời đi thì đứng yên đúng chỗ
const xa = (ck) => noi(goc, ck, {canh: 1}), a = xa(lan.ck), b = xa(minh.ck), k = xa('');
await Promise.all([a.san, b.san, k.san]);
await cho(200);
cung(a.tim(x => x.k === 'chao')?.id, lan.id, 'mã trong xã phải là mã tài khoản');
const gui = (n, x, z) => n.gui(goiCho(x, 2, z, 1, 0));
gui(a, 10, 20); gui(b, 14, 20); gui(k, 12, 20);
await cho(800);
const tenXa = n => { const m = new Map(); for (const x of n.L) if (x.k === 'xa') { if (x.d) { m.clear(); x.d.forEach(q => m.set(q[0], q[1])); } else { x.them.forEach(q => m.set(q[0], q[1])); x.bot.forEach(i => m.delete(i)); } } return [...m.values()].sort().join(); };
cung(tenXa(k), 'Lan,Minh', 'khách thấy ai trong xã');
cung(tenXa(a), 'Lan,Minh', 'khách hiện ra trong xã');
ok(k.nhi.some(d => moXa(d).some(q => q.id === minh.id && Math.abs(q.x - 14) < .02)), 'chỗ đứng của Minh không tới nơi');
b.w.close();
await cho(3600);
cung(tenXa(a), 'Lan', 'Minh rời đi vẫn còn trong danh sách');
const v = a.tim(x => x.k === 'vang')?.d?.[0];
ok(v && v[0] === minh.id && v[1] === 'Minh' && Math.abs(v[3] - 14) < .02, 'Minh vắng mặt không đứng ở chỗ cũ: ' + JSON.stringify(v));
ok(k.tim(x => x.k === 'vang')?.d.length === 1, 'khách không thấy người vắng mặt');
a.gui({k: 'nv', ten: 'Minh', anh: 'son-tinh'});
await cho(200);
ok(a.tim(x => x.k === 'ten')?.loi && a.tim(x => x.k === 'ten').ten === 'Lan', 'lấy được tên người khác');
a.gui({k: 'nv', ten: 'Lan Anh', anh: 'son-tinh'});
await cho(1300);
cung(tenXa(k), 'Lan Anh', 'đổi tên trong xã');
cung(thay(K).get(lan.id)?.[1], 'Lan Anh', 'đổi tên ở danh sách online');
// mở thẻ thứ hai: thẻ cũ nhường chỗ
const a2 = xa(lan.ck);
cung(await Promise.race([a.dong, cho(2000)]), 4001, 'mở thẻ thứ hai');
ok(await a2.san.then(() => cho(200)).then(() => Math.abs(a2.tim(x => x.k === 'chao')?.cho?.x - 10) < .02), 'vào lại không biết chỗ đứng cũ');

// ---- đăng xuất, xóa, mở lại máy chủ
await goi(goc, 'dang-xuat', {}, lan.ck);
cung(await Promise.race([a2.dong, cho(2000)]), 4002, 'đăng xuất mà đường dây còn mở');
cung((await goi(goc, '', null, lan.ck)).x.co, false, 'đăng xuất rồi cookie cũ vẫn dùng được');
await cho(600);
const {kho} = may;
await may.tat();
may = await moMay(CONG, {kho});
cung((await goi(goc, '', null, minh.ck)).x.ten, 'Minh', 'mở lại máy chủ thì mất phiên đăng nhập');
const lai = await goi(goc, 'dang-nhap', {dn: 'lan01', mk: MK});
cung(lai.x.ten, 'Lan Anh', 'mở lại máy chủ thì mất tài khoản');
cung((await goi(goc, 'xoa', {mk: 'sai-mat-khau'}, lai.ck)).ma, 400, 'xóa tài khoản sai mật khẩu');
cung((await goi(goc, 'xoa', {mk: MK}, lai.ck)).ma, 200, 'xóa tài khoản');
cung((await goi(goc, 'dang-nhap', {dn: 'lan01', mk: MK})).ma, 400, 'xóa rồi vẫn đăng nhập được');
await may.tat();
fs.rmSync(kho, {recursive: true, force: true});
console.log(loi.length ? 'HỎNG:\n' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
