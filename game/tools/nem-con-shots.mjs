// Chụp màn ném còn để duyệt hình chiêu: màn chọn nhân vật, rồi từng chiêu lúc đang bay và lúc nổ. Cần dựng game trước.
//   node tools/nem-con-shots.mjs <thư mục ảnh> [chon | <nhân vật>:<chiêu 0..2>,...] [--dt]     --dt: khung điện thoại nằm ngang
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './tests/browser.mjs';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [ra, viec = 'chon'] = process.argv.slice(2), dt = process.argv.includes('--dt');
const b = await mo(1280, 720), p = await b.tab();
if (dt) { await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5}); await p.goi('Emulation.setDeviceMetricsOverride', {width: 844, height: 390, deviceScaleFactor: 1, mobile: true}); }
await p.vao(pathToFileURL(path.join(GOC, '..', 'game.html')).href + '#c=1&ban=1&con=1');
fs.mkdirSync(ra, {recursive: true});
const chup = async ten => { const {data} = await p.goi('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(ra, ten + (dt ? '-dt' : '') + '.png'), Buffer.from(data, 'base64')); console.log(ten); };
await p.chay('chayKhung(12); 0');
await new Promise(r => setTimeout(r, 1500)); // chờ màn tải mờ hẳn
for (const v of viec.split(',')) {
  if (v == 'chon') { await chup('chon'); continue; }
  const [nv, i] = v.split(':');
  // người chơi đứng nhìn, địch cách 17 m ra chiêu về phía mình
  await p.chay(`(() => { const {van, khu, P} = G.ban; const CAP = {ot: 'co', co: 'ot', ga: 'chuot', chuot: 'ga', nai: 'heo', heo: 'nai', trau: 'cho', cho: 'trau', rai: 'meo', meo: 'rai', soc: 'ngua', ngua: 'soc'}; document.querySelector('[data-nv=' + CAP['${nv}'] + ']').click(); for (let k = 0; k < 30; k++) { G.ban.batDau(); if (van.ds.some(q => q.doi != van.toi.doi && q.nv == '${nv}')) break; } van.dem = .01; van.nhip(1 / 60); van.bo.con = 1e6; van.xe.forEach(c => c.x += 900); van.thung.length = 0;
    const r = window.toi = van.toi, d = window.dich = van.ds.find(q => q.doi != r.doi && q.nv == '${nv}') || van.ds.find(q => q.doi != r.doi), dat = (q, m, t) => { const a = P(m, t); Object.assign(q, {x: a.x, z: a.z, xCu: a.x, zCu: a.z, y: khu.nen.cao(a.x, a.z), h: 0, vx: 0, vz: 0}); };
    for (const q of van.ds) { q.may = false; q.boNem = true; q.di = [0, 0]; if (q != r && q != d) dat(q, q.doi == r.doi ? 1420 : 880, 0); }
    dat(r, 1180, 0); dat(d, 1163, 1);  r.mau = r.mauToi = 900; r.batTu = 0; r.yaw = Math.atan2(d.x - r.x, d.z - r.z); r.pitch = -.03; d.yaw = r.yaw + Math.PI; d.hung = 100; d.chieu.fill(0);
    d.nham = {x: r.x + (d.x - r.x) * .35, y: r.y + .2, z: r.z + (d.z - r.z) * .35}; chayKhung(3); window.RA = van.don.raChieu(d, ${i}); chayKhung(16); return 0; })()`);
  await chup(`${nv}-${i}-a`);
  await p.chay('chayKhung(30); 0'); await chup(`${nv}-${i}-b`);
  await p.chay('{ let n = 0; while (G.ban.van.qua.length && n++ < 200) chayKhung(1); chayKhung(14); } 0'); await chup(`${nv}-${i}-c`);
}
console.log(await p.chay('JSON.stringify(LOI)'));
await b.dong();
process.exit(0);
