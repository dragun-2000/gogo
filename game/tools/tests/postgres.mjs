// Thử kho Postgres. Khoảng nửa phút.
//   node tools/tests/postgres.mjs          tự mở một Postgres tạm ở cổng riêng rồi xóa; cần cài sẵn Postgres (ở chỗ lạ thì đặt PG_BIN)
//   node tools/tests/postgres.mjs --that   thử kho khai trong DATABASE_URL (.env), dùng bảng ở chỗ riêng rồi xóa, không đụng tài khoản thật
//   thêm --dong                            đo thời gian với 50.000 tài khoản
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import {TaiKhoan} from '../../server/account/account.mjs';
import {khoPostgres} from '../../server/account/postgres.mjs';
import {CongTac} from '../../server/switches.mjs';
import {MK, cho, goi, moMay} from './server.mjs';

const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const that = process.argv.includes('--that'), CHO = 'lac_hong_bai_thu';
const timBin = () => {
  const duoi = process.platform === 'win32' ? '.exe' : '', goc = process.platform === 'win32' ? 'C:/Program Files/PostgreSQL' : '/usr/lib/postgresql';
  const L = [process.env.PG_BIN, ...(fs.existsSync(goc) ? fs.readdirSync(goc).sort((a, b) => b - a).map(v => path.join(goc, v, 'bin')) : [])];
  return L.find(b => b && fs.existsSync(path.join(b, 'initdb' + duoi)));
};
let url, tam, tatPg = () => {}, moPg;
if (that) {
  try { process.loadEnvFile(new URL('../../.env', import.meta.url)); } catch {}
  url = process.env.DATABASE_URL;
  if (!url) { console.error('Chưa khai DATABASE_URL trong game/.env'); process.exit(1); }
} else {
  const bin = timBin();
  if (!bin) { console.error('Máy này chưa cài Postgres. Cài rồi chạy lại, hoặc đặt PG_BIN trỏ tới thư mục bin.'); process.exit(1); }
  const cong = 25000 + process.pid % 900, chay = (ten, ...o) => execFileSync(path.join(bin, ten), o, {stdio: 'ignore'});
  tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lac-hong-pg-'));
  const kho = path.join(tam, 'kho');
  chay('initdb', '-D', kho, '-U', 'thu', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync');
  const o = `-p ${cong} -c listen_addresses=127.0.0.1` + (process.platform === 'win32' ? '' : ` -k ${tam}`);
  moPg = () => chay('pg_ctl', '-D', kho, '-l', path.join(tam, 'nhat-ky'), '-o', o, '-w', 'start');
  tatPg = () => { try { chay('pg_ctl', '-D', kho, '-m', 'immediate', '-w', 'stop'); } catch {} };
  process.once('exit', () => { tatPg(); fs.rmSync(tam, {recursive: true, force: true, maxRetries: 5, retryDelay: 200}); });
  moPg();
  url = `postgres://thu@127.0.0.1:${cong}/postgres`;
  // giống máy chủ thật: database của ứng dụng khác, đăng nhập bằng mật khẩu có dấu đặc biệt, để riêng trong PGPASSWORD
  const MKPG = 'a@b:c/d#%1', k = new pg.Client({connectionString: url});
  await k.connect();
  await k.query(`alter user thu password '${MKPG}'`);
  await k.query('create database app_khac');
  await k.end();
  fs.writeFileSync(path.join(kho, 'pg_hba.conf'), 'host all all 127.0.0.1/32 scram-sha-256\n');
  chay('pg_ctl', '-D', kho, 'reload');
  process.env.PGPASSWORD = MKPG;
  url = `postgres://thu@127.0.0.1:${cong}/app_khac`;
}
const q1 = new pg.Pool({connectionString: url, max: 1});
q1.on('error', () => {});
await q1.query(`drop schema if exists ${CHO} cascade`);
if (!that) await q1.query('create table public.phien (cua_app_khac text); create table public.tai_khoan (cua_app_khac text); insert into public.phien values (1); insert into public.tai_khoan values (1)'); // trùng tên bảng với ứng dụng khác
const KHO = [], moK = async () => { const k = await khoPostgres(url, {gom: 20, lai: [100, 300], luocDo: CHO}); KHO.push(k); return k; };
const mo = async () => new TaiKhoan(await moK(), {rong: true}).mo();

// ---- hai máy chủ mở cùng lúc trên kho trống, đăng kí, mở lại
const [a, a2] = await Promise.all([mo(), mo()]);
const goc = await a.dangKi({dn: 'minh01', mk: MK, ten: "Minh 'Đá' \\ \"x\"", anh: 'son-tinh'}), ma = a.moPhien(goc);
await Promise.all(Array.from({length: 130}, (_, i) => a.dangKi({dn: 'nguoi' + i, mk: MK, ten: 'Người ' + i})));
Object.assign(goc, {cho: {x: 1.5, y: 2, z: -3, huong: 9}, khoa: true});
a.cham(goc, 'xa');
a.luuLuot();
await cho(300);
const b = await mo();
ok(b.tk.size === 131, `mở lại có ${b.tk.size} tài khoản, phải là 131`);
const xep = q => JSON.stringify(Object.entries(q).sort());
ok(xep(b.theoDn.get('minh01') || {}) === xep(goc), 'mở lại tài khoản khác lúc lưu');
ok([...b.phien.values()].some(p => p.tk === goc.id), 'mở lại mất phiên');
b.datKhoa(b.theoDn.get('minh01'), false);
goc.khoa = false;
ok(b.cua(ma)?.dn === 'minh01', 'mở khóa rồi mà phiên đã lưu không dùng được');
const ma2 = a.moPhien(goc);

// ---- công tắc của người quản trị (server/switches.mjs)
const ct = await new CongTac(a.kho).mo();
ok(!ct.tq && !ct.tat.length, 'kho trống thì mọi trò phải mở');
await Promise.all([ct.dat('ban', false), ct.dat('tq', true), ct.dat('xo', false)]);
const ctB = await new CongTac(b.kho).mo();
ok(ctB.tq && ctB.tat.join() === 'ban,xo', 'mở lại thì quên công tắc: ' + JSON.stringify(ctB.xem()));

// ---- hai máy chủ chạy chồng nhau
const loiCu = console.error, im = async viec => { const L = []; console.error = (...x) => L.push(x.join(' ')); try { await viec(); } finally { console.error = loiCu; } return L; };
await im(async () => ok(await a2.dangKi({dn: 'minh01', mk: MK, ten: 'Kẻ trùng'}).then(() => 0, () => 1), 'máy chủ thứ hai nhận trùng tên đăng nhập'));
const nam = a.theoDn.get('nguoi5'), namB = b.theoDn.get('nguoi5');
await b.xoaHan(namB);
a.luu(nam);
a.moPhien(nam);
await cho(300);
const c = await mo();
ok(!c.theoDn.has('nguoi5'), 'máy chủ cũ ghi muộn làm tài khoản đã xóa sống lại');
ok(c.cua(ma2)?.dn === 'minh01', 'trùng tên hoặc ghi muộn làm mất tài khoản người khác');

// ---- một dòng hỏng (kí tự rỗng, Postgres không nhận) không chặn dòng khác
await im(async () => {
  a.luu(Object.assign(a.theoDn.get('nguoi6'), {ten: 'x\0y'}));
  a.luu(Object.assign(a.theoDn.get('nguoi7'), {luot: 77}));
  await cho(400);
});
ok((await mo()).theoDn.get('nguoi7').luot === 77, 'một dòng hỏng làm mất dòng khác');

// ---- kho tắt ngang rồi mở lại: đăng kí bị từ chối, việc ghi khác thì ghi bù
if (!that) {
  const nk = await im(async () => {
    tatPg();
    ok(await a.dangKi({dn: 'lucloi', mk: MK, ten: 'Lúc lỗi'}).then(() => 0, () => 1), 'kho tắt mà vẫn báo đăng kí được');
    a.luu(Object.assign(goc, {cho: {x: 7, y: 2, z: -3, huong: 9}}));
    await a.xoaHan(a.theoDn.get('nguoi8'));
    const som = mo(); // máy chủ mở trước Postgres thì phải chờ
    som.catch(() => {});
    await cho(50);
    moPg();
    ok(await som.then(t => t.tk.size > 100, () => false), 'máy chủ mở trước Postgres thì không chạy');
    await cho(1000);
  });
  ok(nk.length, 'kho hỏng mà không báo ra nhật ký');
  const d = await mo();
  ok(d.theoDn.get('minh01')?.cho.x === 7, 'kho sống lại mà không ghi bù');
  ok(!d.theoDn.has('lucloi') && !d.theoDn.has('nguoi8'), 'tài khoản báo hỏng hoặc đã xóa vẫn nằm trong kho');
}
ok(!JSON.stringify((await q1.query(`select * from ${CHO}.tai_khoan`)).rows).includes(MK), 'kho giữ mật khẩu thật');

// ---- đóng máy chủ thì ghi nốt phần đang chờ; xóa tài khoản thì phiên mất theo
a.luu(Object.assign(goc, {luot: 123}));
await a.kho.dong();
KHO.splice(KHO.indexOf(a.kho), 1);
const e = await mo();
ok(e.theoDn.get('minh01').luot === 123, 'đóng máy chủ mà mất lần ghi cuối');
await e.xoa(e.theoDn.get('minh01'), MK);
ok(!(await q1.query(`select 1 from ${CHO}.phien where tk = $1`, [goc.id])).rowCount && !(await mo()).theoDn.has('minh01'), 'xóa rồi vẫn còn');

// ---- máy chủ thật chạy bằng DATABASE_URL: tắt ngang, mở lại vẫn đăng nhập
if (!that) {
  const env = {KHO: '', DATABASE_URL: url}, CONG = 26000 + process.pid % 900;
  let m = await moMay(CONG, {env});
  const r = await goi(m.goc, 'dang-ki', {dn: 'maythat', mk: MK, ten: 'Chạy thật'});
  ok(r.ma === 200, 'máy chủ thật không đăng kí được: ' + r.x.loi);
  await cho(900);
  await m.tat();
  m = await moMay(CONG, {env});
  ok((await goi(m.goc, '', null, r.ck)).x.dn === 'maythat', 'máy chủ thật mở lại thì mất đăng nhập');
  await m.tat();
  ok((await q1.query('select count(*)::int n from lac_hong.tai_khoan')).rows[0].n === 1, 'máy chủ thật không ghi vào lược đồ lac_hong');
  const {rows: [x]} = await q1.query('select (select string_agg(cua_app_khac, $1) from public.tai_khoan) a, (select string_agg(cua_app_khac, $1) from public.phien) b', [',']);
  ok(x.a === '1' && x.b === '1', 'đụng vào bảng của ứng dụng khác trong cùng database');
}

if (process.argv.includes('--dong')) {
  const N = 50000, ls = JSON.stringify({anh: 'son-tinh', cho: {x: 1, y: 2, z: 3, huong: 4}, luot: 30, ls: Array(30).fill([Date.now(), Date.now(), 'xa,dua,ban'])});
  await q1.query(`truncate ${CHO}.tai_khoan cascade`);
  await q1.query(`insert into ${CHO}.tai_khoan select i, 'dn' || i, 'Tên ' || i, repeat('m', 22), repeat('k', 43), false, now(), now(), $1::jsonb from generate_series(1, ${N}) i`, [ls]);
  const k = await moK(), t0 = performance.now(), {tk} = await k.taiHet(), t1 = performance.now();
  for (const q of tk.slice(0, 350)) k.luuTk(q);
  const t2 = performance.now();
  await k.xoaTk(0); // đợi cả hàng ghi xong
  console.log(`${N} tài khoản: mở kho ${Math.round(t1 - t0)} ms; ghi gộp 350 người: máy chủ bận ${(t2 - t1).toFixed(1)} ms, xong sau ${Math.round(performance.now() - t2)} ms`);
}
for (const k of KHO) await k.dong();
await q1.query(`drop schema ${CHO} cascade`);
await q1.end();
console.log(loi.length ? 'HỎNG\n' + loi.join('\n') : `Đạt: kho Postgres ${that ? 'thật' : 'tạm'}`);
process.exit(loi.length ? 1 : 0);
