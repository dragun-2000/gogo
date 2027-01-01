// Thử trang quản trị: ai được vào, số lượt và lịch sử truy cập, đổi tên, đặt mật khẩu, khóa, xóa, và trang thật trong trình duyệt.
//   node tools/tests/admin.mjs [--shots=THƯ_MỤC]
import path from 'node:path';
import fs from 'node:fs';
import {TaiKhoan} from '../../server/account/account.mjs';
import {moKho} from '../../server/account/store.mjs';
import {mo} from './browser.mjs';
import {cho, goi, MK, moMay, noi, taoTk} from './server.mjs';

const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const ANH = process.argv.find(a => a.startsWith('--shots='))?.slice(8), CONG = 28000 + process.pid % 1000;

// ---- đếm lượt: tải lại trang không thành lượt mới, vắng quá nửa giờ mới tính
{
  let gio = 1e12;
  const T = await new TaiKhoan(await moKho({tep: null}), {gio: () => gio, rong: true}).mo(), q = await T.dangKi({dn: 'an01', mk: MK, ten: 'An'});
  T.cham(q, 'chon'); gio += 6e4; T.cham(q, 'xa'); gio += 20 * 6e4; T.cham(q, 'xa');
  ok(q.luot === 1 && q.ls.length === 1 && q.ls[0][2] === 'chon,xa' && q.ls[0][1] - q.ls[0][0] === 21 * 6e4, 'một lượt: ' + JSON.stringify(q.ls));
  for (let i = 0; i < 40; i++) { gio += 31 * 6e4; T.cham(q, 'ban'); }
  ok(q.luot === 41 && q.ls.length === 30, `41 lượt, giữ 30: ${q.luot} ${q.ls.length}`);
  T.luuLuot();
  ok((await T.kho.taiHet()).tk[0].luot === 41, 'chưa lưu số lượt');
}

let m = await moMay(CONG);
const sep = await taoTk(m.goc, 'sep01', 'Sếp'), minh = await taoTk(m.goc, 'minh01', 'Minh'), lan = await taoTk(m.goc, 'lan01', 'Lan');
ok((await goi(m.goc, '', 0, sep.ck)).x.co, 'sếp chưa đăng nhập');
// mở lại máy chủ với QUAN_TRI
const kho = m.kho;
await cho(600);
m.tat = m.tat.bind(m);
fs.cpSync(kho, kho + '-2', {recursive: true});
await m.tat();
m = await moMay(CONG, {kho: kho + '-2', env: {QUAN_TRI: 'sep01, ke-khac'}});
const qt = async (viec, ck, than) => { const r = await fetch(`${m.goc}/quan-tri/${viec}`, than ? {method: 'POST', headers: {'content-type': 'application/json', cookie: ck}, body: JSON.stringify(than)} : {headers: {cookie: ck}}); return {ma: r.status, x: await r.json()}; };
try {
  ok((await qt('ds', '')).ma === 401, 'khách xem được danh sách');
  ok((await qt('ds', minh.ck)).ma === 403, 'người thường xem được danh sách');
  ok((await qt('xoa', minh.ck, {id: lan.id})).ma === 403, 'người thường xóa được tài khoản');
  const la = await fetch(`${m.goc}/quan-tri/khoa`, {method: 'POST', headers: {'content-type': 'application/json', cookie: sep.ck, origin: 'https://trang-khac.test'}, body: JSON.stringify({id: lan.id, khoa: true})});
  ok(la.status === 401, 'trang khác mượn được quyền quản trị');
  ok((await goi(m.goc, 'dang-ki', {dn: 'ke-khac', mk: MK, ten: 'Kẻ Khác'})).ma === 400, 'đăng kí được tên quản trị');

  const d = noi(m.goc, minh.ck, {xh: 1, o: 'xa'});
  await d.san;
  await cho(1300);
  let ds = await qt('ds', sep.ck);
  const M = () => ds.x.d.find(q => q.id === minh.id);
  ok(ds.ma === 200 && ds.x.d.length === 3, 'danh sách: ' + JSON.stringify(ds).slice(0, 200));
  ok(M().on === 'xa' && M().luot === 1, 'Minh đang online, một lượt: ' + JSON.stringify(M()));
  ok(!/"(mk|muoi)"/.test(JSON.stringify(ds.x)), 'lộ mật khẩu đã băm');
  ok((await qt('ten', sep.ck, {id: minh.id, ten: 'Lan'})).ma === 400, 'đổi sang tên đã có người');
  ok((await qt('ten', sep.ck, {id: minh.id, ten: 'Minh Anh'})).x.ten === 'Minh Anh', 'không đổi được tên');
  ok((await qt('khoa', sep.ck, {id: minh.id, khoa: true})).x.khoa, 'không khóa được');
  ok(await Promise.race([d.dong, cho(3000)]) === 4002, 'khóa rồi vẫn còn nối');
  ok((await goi(m.goc, 'dang-nhap', {dn: 'minh01', mk: MK})).ma === 400, 'bị khóa vẫn đăng nhập được');
  await qt('khoa', sep.ck, {id: minh.id, khoa: false});
  ok((await qt('mk', sep.ck, {id: minh.id, mk: 'ngan'})).ma === 400, 'nhận mật khẩu ngắn');
  await qt('mk', sep.ck, {id: minh.id, mk: MK + '-moi'});
  ok((await goi(m.goc, 'dang-nhap', {dn: 'minh01', mk: MK})).ma === 400 && (await goi(m.goc, 'dang-nhap', {dn: 'minh01', mk: MK + '-moi'})).ma === 200, 'đặt lại mật khẩu không đúng');
  ok((await qt('xoa', sep.ck, {id: sep.id})).ma === 400, 'xóa được chính người quản trị');

  const b = await mo(1280, 720);
  try {
    const p = await b.tab(), anh = async t => { if (ANH) { fs.mkdirSync(ANH, {recursive: true}); await p.anh(path.join(ANH, t + '.png')); } };
    const den = async (dk, t) => { for (let i = 0; i < 50; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(100); } ok(false, 'trang: ' + t); };
    await p.goi('Page.navigate', {url: m.goc + '/quan-tri'});
    await den(`!document.querySelector('#vao').hidden`, 'không hiện chỗ đăng nhập');
    await anh('1-dang-nhap');
    const vao = (dn, mk) => p.chay(`(() => { const f = document.querySelector('#vao'); f.dn.value = '${dn}'; f.mk.value = '${mk}'; f.querySelector('button').click(); })()`);
    await vao('lan01', MK);
    await den(`/không có quyền/.test(document.querySelector('#vao .loi').textContent)`, 'người thường không được báo');
    await vao('sep01', MK);
    await den(`document.querySelectorAll('#bang tbody tr').length == 3`, 'không hiện ba tài khoản');
    await anh('2-danh-sach');
    await p.chay(`[...document.querySelectorAll('#bang .ten')].find(e => e.textContent == 'Minh Anh').click()`);
    await den(`document.querySelector('#ho').open && document.querySelectorAll('#ls tbody tr').length == 1`, 'không mở được hồ sơ');
    await anh('3-ho-so');
    await p.chay(`window.confirm = () => true; document.querySelector('#xoa').click()`);
    await den(`!document.querySelector('#ho').open && document.querySelectorAll('#bang tbody tr').length == 2`, 'không xóa được trên trang');
    await p.goi('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
    await cho(300);
    ok(await p.chay('document.documentElement.scrollWidth <= innerWidth'), 'điện thoại: tràn ngang');
    await anh('4-dien-thoai');
    const l = await p.chay('LOI.join("; ")');
    ok(!l, 'lỗi trên trang: ' + l);
  } finally { await b.dong(); }
  ds = await qt('ds', sep.ck);
  ok(!M(), 'xóa rồi còn trong danh sách');
} finally { await m.tat(); fs.rmSync(kho + '-2', {recursive: true, force: true}); }
console.log(loi.length ? `Hỏng ${loi.length} chỗ:\n` + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
