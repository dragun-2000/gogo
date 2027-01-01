// Thử kho Firebase với một Firestore giả ngay trong máy: không cần mạng, không đụng dữ liệu thật. Vài giây.
//   node tools/tests/firestore.mjs
//   node tools/tests/firestore.mjs --that   ghi rồi xóa một tài khoản thử ở bộ riêng trên Firebase thật (cần khóa trong .env)
import {createPublicKey, createVerify, generateKeyPairSync} from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import {khoFirestore} from '../../server/account/firestore.mjs';
import {TaiKhoan} from '../../server/account/account.mjs';
import {MK, cho} from './server.mjs';

const loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };
const that = process.argv.includes('--that');
let khoa, tuy, may, hongToi = 0, soGhi = 0, soTai = 0;
const tl = new Map();
if (that) {
  process.loadEnvFile(new URL('../../.env', import.meta.url));
  khoa = JSON.parse(process.env.FIREBASE_KEY_FILE ? fs.readFileSync(process.env.FIREBASE_KEY_FILE, 'utf8') : process.env.FIREBASE_SERVICE_ACCOUNT);
  tuy = {bo: 'lac_hong_bai_thu'};
} else {
  const k = generateKeyPairSync('rsa', {modulusLength: 2048, privateKeyEncoding: {type: 'pkcs8', format: 'pem'}, publicKeyEncoding: {type: 'spki', format: 'pem'}});
  may = http.createServer(async (q, r) => {
    let b = '';
    for await (const c of q) b += c;
    const tra = (ma, x) => r.writeHead(ma, {'content-type': 'application/json'}).end(JSON.stringify(x));
    if (q.url === '/token') {
      const [a, c, ky] = new URLSearchParams(b).get('assertion').split('.');
      return createVerify('RSA-SHA256').update(a + '.' + c).verify(createPublicKey(k.publicKey), ky, 'base64url') ? tra(200, {access_token: 've', expires_in: 3600}) : tra(400, {error: 'invalid_grant'});
    }
    if (q.headers.authorization !== 'Bearer ve') return tra(401, {error: {message: 've'}});
    if (Date.now() < hongToi) return tra(503, {error: {message: 'bận'}});
    const x = JSON.parse(b);
    if (q.url.endsWith(':batchGet')) { soTai += x.documents.length; return tra(200, x.documents.map(n => tl.has(n) ? {found: {name: n, fields: structuredClone(tl.get(n))}} : {missing: n})); }
    if (x.writes.length !== new Set(x.writes.map(w => w.update.name)).size) return tra(400, {error: {message: 'trùng tài liệu'}});
    for (const w of x.writes) {
      soGhi++;
      const d = tl.get(w.update.name) || {};
      tl.set(w.update.name, d);
      for (const f of w.updateMask.fieldPaths) {
        const [, n, o] = /^(\w+)\.`([^`]+)`$/.exec(f), v = w.update.fields[n]?.mapValue.fields[o];
        d[n] ??= {mapValue: {fields: {}}};
        v ? d[n].mapValue.fields[o] = v : delete d[n].mapValue.fields[o];
      }
    }
    tra(200, {});
  });
  await new Promise(r => may.listen(0, '127.0.0.1', r));
  const goc = `http://127.0.0.1:${may.address().port}`;
  khoa = {project_id: 'thu', client_email: 'a@b', private_key: k.privateKey, token_uri: goc + '/token'};
  tuy = {goc, gom: 20, lai: [60]};
}
const mo = async () => new TaiKhoan(await khoFirestore(khoa, tuy), {rong: true}).mo();
const nghi = that ? 2500 : 200, a = await mo(), dn = that ? 'thu' + Date.now().toString(36) : 'minh01';
const q = await a.dangKi({dn, mk: MK, ten: that ? dn : 'Minh', anh: 'son-tinh'}, 'm'), ma = a.moPhien(a.theoDn.get(dn));
ok(q, 'không đăng kí được');
if (!that) await Promise.all(Array.from({length: 130}, (_, i) => a.dangKi({dn: 'nguoi' + i, mk: MK, ten: 'Người ' + i}, 'm' + i)));
Object.assign(a.theoDn.get(dn), {cho: {x: 1.5, y: 2, z: -3, huong: 9}});
a.luu(a.theoDn.get(dn));
await cho(nghi);
const b = await mo();
ok(b.theoDn.get(dn)?.cho?.x === 1.5 && b.cua(ma)?.dn === dn, 'mở lại mất tài khoản, chỗ đứng hoặc phiên');
ok(that || b.tk.size === 131 && soTai === 128, `mở lại có ${b.tk.size} tài khoản, đọc ${soTai} tài liệu`);
if (!that) {
  const loiCu = console.error;
  console.error = () => {};
  hongToi = Date.now() + 150; // kho hỏng một lúc: đăng kí bị từ chối hẳn, việc ghi khác thì gửi lại
  ok(await a.dangKi({dn: 'lucloi', mk: MK, ten: 'Lúc lỗi'}, 'x').then(() => 0, () => 1), 'kho hỏng mà vẫn báo đăng kí được');
  hongToi = Date.now() + 150;
  a.theoDn.get(dn).cho.x = 7;
  a.luu(a.theoDn.get(dn));
  await cho(600);
  console.error = loiCu;
  const c = await mo();
  ok(c.theoDn.get(dn).cho.x === 7, 'kho sống lại mà không ghi bù');
  ok(!c.theoDn.has('lucloi'), 'tài khoản báo hỏng vẫn nằm trong kho');
  ok(!JSON.stringify([...tl]).includes(MK), 'kho giữ mật khẩu thật');
}
a.thoat?.(ma);
await a.xoa(a.theoDn.get(dn), MK).catch(e => loi.push('không xóa được: ' + e.message));
await cho(nghi);
ok(!(await mo()).theoDn.has(dn), 'xóa rồi vẫn còn');
may?.close();
console.log(loi.length ? 'HỎNG\n' + loi.join('\n') : `Đạt: kho Firebase ${that ? 'thật' : `giả, ${soGhi} lượt ghi`}`);
process.exit(loi.length ? 1 : 0);
