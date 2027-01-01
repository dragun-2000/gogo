// Dùng chung cho các bài thử chơi online: mở máy chủ thật với kho tài khoản riêng, đăng kí người thử, nối đường dây có đăng nhập.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const MK = 'matkhau-thu';
export const cho = ms => new Promise(r => setTimeout(r, ms));
export async function moMay(cong, {env = {}, kho} = {}) {
  const tam = kho || fs.mkdtempSync(path.join(os.tmpdir(), 'lac-hong-thu-'));
  const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, KHO: 'tep', TK_RONG: '1', DATA_DIR: tam, PORT: cong, ...env}, stdio: ['ignore', 'pipe', 'inherit']});
  await new Promise((ok, hong) => { mc.stdout.once('data', ok); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
  const don = () => { if (!kho) fs.rmSync(tam, {recursive: true, force: true}); };
  process.once('exit', () => { mc.kill(); try { don(); } catch {} });
  return {goc: `http://localhost:${cong}`, mc, kho: tam, async tat() { const x = new Promise(r => mc.once('exit', r)); mc.kill(); await x; }};
}
// gọi địa chỉ tài khoản, trả {ma, x, ck}
export async function goi(goc, viec, than, ck = '', dau = {}) {
  const r = await fetch(goc + '/tai-khoan' + (viec && '/' + viec), viec ? {method: 'POST', headers: {'content-type': 'application/json', cookie: ck, ...dau}, body: JSON.stringify(than ?? {})} : {headers: {cookie: ck, ...dau}});
  return {ma: r.status, x: await r.json(), ck: r.headers.get('set-cookie')?.split(';')[0] || '', ckDu: r.headers.get('set-cookie')};
}
export async function taoTk(goc, dn, ten, anh) {
  const r = await goi(goc, 'dang-ki', {dn, mk: MK, ten, anh});
  if (r.ma !== 200) throw Error(`không đăng kí được ${dn}: ${r.x.loi}`);
  return {...r.x, ck: r.ck};
}
// Trong trang web đang mở: tạo tài khoản ngay trên trang, cookie tự vào trình duyệt
export const taoTrongTrang = (p, dn, ten, anh) => p.chay(`fetch('/tai-khoan/dang-ki', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(${JSON.stringify({dn, mk: MK, ten, anh})})}).then(r => r.json()).then(x => { if (!x.co) throw Error(x.loi); return x; })`);
export function noi(goc, ck, vao, khi = () => {}) {
  const w = new WebSocket(goc.replace('http', 'ws') + '/noi', ck ? {headers: {cookie: ck}} : undefined), o = {w, L: [], nhi: [], gui: x => w.send(x instanceof ArrayBuffer ? x : JSON.stringify(x)), tim: f => o.L.findLast(f)};
  w.binaryType = 'arraybuffer';
  o.san = new Promise(r => { w.onopen = () => { o.gui({k: 'vao', ...vao}); r(); }; });
  o.dong = new Promise(r => { w.onclose = e => r(o.ma = e.code); });
  w.onerror = () => {};
  w.onmessage = e => { if (typeof e.data != 'string') { o.nhi.push(e.data); return khi(e.data); } const x = JSON.parse(e.data); o.L.push(x); khi(x); };
  return o;
}
// Gõ và bấm trên bảng đăng kí như người thật. bam(chọn CSS): bấm vào đúng chỗ nút đó
export async function dangKi(p, bam, {ten = 'Minh', dn = 'minh01'} = {}) {
  if (await p.chay(`document.querySelector('#xh-bang [data-o=dk]').hidden`))
    await bam('#xh-bang [data-the=dk]');
  for (const [o, v] of [['ten', ten], ['dn', dn], ['mk', MK]]) {
    await p.chay(`document.querySelector('#xh-bang [data-o=dk] [name=${o}]').focus(); 0`);
    await p.goi('Input.insertText', {text: v});
  }
  await bam('#xh-bang [data-o=dk] .chinh');
}
