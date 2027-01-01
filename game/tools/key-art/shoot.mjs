// Chụp vật liệu cho áp phích của ba trò, thẳng từ game: phố không người (nen), và riêng nhân vật trên nền đen, nền trắng (den, trang)
// để tách lớp sạch tới từng sợi tóc. Ghép thành áp phích bằng compose.py. Chạy sau npm run build, khoảng một phút.
//   node tools/key-art/shoot.mjs THƯ_MỤC [shooter,nem-con,race]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from '../tests/browser.mjs';
import {cho, moMay} from '../tests/server.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [RA, CAC = 'shooter,nem-con,race'] = process.argv.slice(2);
fs.mkdirSync(RA, {recursive: true});
const may = await moMay(18000 + process.pid % 1000);
const CO = {ngang: [2560, 1440], doc: [1440, 2160]};

// Mỗi người: [đội, sâu (mét tính từ máy quay), lệch phải, ngắm tới chỗ lệch phải, nhân vật]. Máy quay thấp ngang hông nên ai cũng lừng lững.
const DAN = {
  shooter: {
    ngang: {cao: .95, ngua: 5, goc: 38, nguoi: [[1, 3.3, -1.15, .8], [0, 3.3, 1.2, -.7], [1, 5, -2.5, 1.2], [0, 5.1, 2.6, -1.2], [1, 7.4, -1.5, 1.5], [0, 7.6, 1.5, -1.5]]},
    doc: {cao: .9, ngua: 3, goc: 44, nguoi: [[1, 4.2, -.52, .5], [0, 5, .62, -.5], [1, 7.4, -1.35, 1], [0, 8, 1.5, -1]]}
  },
  'nem-con': {
    ngang: {cao: .8, ngua: 4, goc: 38, nguoi: [[1, 3.3, -1.1, .3, 'ot'], [0, 3.35, 1.15, -.3, 'co'], [1, 4.9, -2.35, 1, 'meo'], [0, 4.9, 2.4, -1, 'trau'], [1, 7.4, -1.15, 1, 'ngua'], [0, 7.6, 1.1, -1, 'rai']]},
    doc: {cao: .75, ngua: 3, goc: 44, nguoi: [[1, 3.7, -.42, .3, 'ot'], [0, 4.7, .62, -.3, 'co'], [1, 6.4, -1.25, 1, 'meo'], [0, 7, 1.4, -1, 'trau']]}
  },
  race: {
    ngang: {cao: 1, ngua: 3, goc: 36, nguoi: [[0, 3.1, -.05], [0, 3.7, -1.3], [0, 3.8, 1.4], [0, 6.4, -2.9], [0, 6.6, 2.95], [0, 8.6, 1]]},
    doc: {cao: 1, ngua: 3, goc: 44, nguoi: [[0, 3.6, .1], [0, 5, -.82], [0, 5.3, 1.02], [0, 8.4, .1]]}
  }
};
// chạy trong trang: thay máy quay và lọc lớp ngay trước lúc vẽ
const MAY_QUAY = `
  window.LOP = 'nen';
  const g_ = R.render;
  R.render = function (c, m) {
    if (m !== cam) return g_.apply(this, arguments);
    cam.position.set(...O); cam.up.set(0, 1, 0);
    cam.lookAt(O[0] + F[0], O[1] + Math.tan(D.ngua * Math.PI / 180), O[2] + F[2]);
    cam.fov = D.goc; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const nguoi = ROOT(), nen = c.background, suong = c.fog;
    for (const r of nguoi) { r.visible = LOP != 'nen'; r.traverse(e => e.layers.enable(5)); }
    if (LOP != 'nen') { c.traverse(e => { if (e.isLight) e.layers.enable(5); }); cam.layers.set(5); c.background = null; c.fog = null; R.setClearColor(LOP == 'den' ? 0 : 0xffffff, 1); }
    const k = g_.apply(this, arguments);
    cam.layers.set(0); c.background = nen; c.fog = suong;
    return k;
  };`;
const NGA_BA = `const h = 4 * Math.PI / 180, F = [Math.sin(h), 0, Math.cos(h) * -1], P0 = [Math.cos(h), 0, Math.sin(h)], X0 = 43.7 - Math.sin(h) * 17, Z0 = 2445.8 + Math.cos(h) * 17;`;
const bayTran = D => `(() => {
  const D = ${JSON.stringify(D)}, {van, khu, R, cam, hinh} = G.ban;
  document.querySelector('[data-nv=heo]')?.click(); // người chơi không lên ảnh, nhường chỗ cho mấy con giáp chính
  G.ban.nhapVai = false; G.ban.batDau(); van.dem = .01; chayKhung(3);
  ${NGA_BA}
  const san = khu.nen.cao(X0, Z0), O = [X0, san + D.cao, Z0], cho_ = (s, n) => [X0 + F[0] * s + P0[0] * n, Z0 + F[2] * s + P0[2] * n];
  const con_ = van.ds.filter(q => q != van.toi), L = D.nguoi.map(([doi, , , , nv]) => { // nv: con giáp muốn có; không có thì lấy ai còn lại cùng đội
    const i = Math.max(0, con_.findIndex(q => nv ? q.nv == nv : q.doi == doi));
    return con_.splice(i, 1)[0];
  });
  van.nhip = (n => dt => { const k = van.pha; n(dt); van.pha = k; })(van.nhip); // một đội có người bị đặt ra xa: đừng để trận tự kết thúc
  const ROOT = () => L.map(q => hinh.get(q)?.root).filter(Boolean);
  window.DAT = () => {
    for (const q of van.ds) if (!L.includes(q)) Object.assign(q, {x: 900 + q.id * 3, z: -900, may: false});
    { const [x, z] = cho_(-3, 0); Object.assign(van.toi, {x, z, y: khu.nen.cao(x, z), mau: 999, yaw: Math.atan2(F[0], F[2]), pitch: 0}); } // người chơi đứng sau máy quay: game chỉ vẽ kỹ ai ở gần người này
    L.forEach((q, i) => {
      const [, s, n, t] = D.nguoi[i], [x, z] = cho_(s, n), [a, b] = cho_(.4, t), y = khu.nen.cao(x, z);
      Object.assign(q, {x, z, y, vx: 0, vz: 0, vy: 0, may: false, di: [0, 0], mau: 999, mauToi: 999, batTu: 0, yaw: Math.atan2(a - x, b - z), pitch: 0, ngam: true, nham: {x: a, y: y + 1.35, z: b}});
    });
  };
  DAT();
  chayKhung(2);
  // dáng đánh: vung tay, lấy đà, ném giữa lúc nhảy (fighter.js, dang)
  if (van.don) L.forEach((q, i) => { const e = hinh.get(q), d = e.dang, them = [{giat: .8}, {luc: 1}, {giat: .8, h: 1}, {giat: .4}, {luc: 1, h: 1}, {giat: .8}][i]; e.dang = s => d.call(e, {...s, ...them}); });
  for (let i = 0; i < 30; i++) {
    DAT();
    chayKhung(1);
  }
  ${MAY_QUAY}
  const CV = R.domElement;
  document.querySelectorAll('body *').forEach(e => { if (e !== CV && !e.contains(CV)) e.style.setProperty('visibility', 'hidden', 'important'); });
  return [L.length, ROOT().length, L.map(q => q.nv || '').join()];
})()`;
const bayDua = D => `(() => {
  const D = ${JSON.stringify(D)}, g = G.tran, {R, cam, RC} = g;
  G.batdau(1);
  for (let i = 0; i < 400 && g.pha != 'chay'; i++) chayKhung(1);
  const M0 = g.P ? RC[0].m + 60 : 0, a = g.P(M0, 0).clone(), b = g.P(M0 - 10, 0), l = Math.hypot(b.x - a.x, b.z - a.z);
  const F = [(b.x - a.x) / l, 0, (b.z - a.z) / l], O = [a.x, a.y + D.cao, a.z];
  const L = D.nguoi.map((_, i) => RC[i]), ROOT = () => L.map(r => r.o.g);
  window.DAT = () => RC.forEach((r, i) => { const q = D.nguoi[i]; Object.assign(r, q ? {m: M0 - q[1], t: -q[2], st: 0, inv: 0} : {m: 5, t: 0}); });
  for (let i = 0; i < 24 + 7; i++) { DAT(); chayKhung(1); }
  ${MAY_QUAY}
  const CV = R.domElement;
  document.querySelectorAll('body *').forEach(e => { if (e !== CV && !e.contains(CV)) e.style.setProperty('visibility', 'hidden', 'important'); });
  return [L.length, g.pha];
})()`;

const chup = async (k, co) => {
  const b = await mo(...CO[co]);
  try {
    const p = await b.tab(), D = DAN[k][co];
    await p.vao(k == 'race' ? pathToFileURL(path.join(GOC, '..', 'game.html')).href + '#c=1' : `${may.goc}/#m=1&ban=1${k == 'nem-con' ? '&con=1' : ''}`);
    for (let i = 0; i < 24; i++) { await p.chay('chayKhung(4); 0'); await cho(100); }
    console.log(k, co, await p.chay(k == 'race' ? bayDua(D) : bayTran(D)));
    for (const lop of ['nen', 'den', 'trang']) {
      await p.chay(`LOP = '${lop}'; DAT(); { const n = performance.now; G.tran ? G.ve?.(0) : 0; } chayKhung(1); 0`);
      await p.anh(path.join(RA, `${k}-${co}-${lop}.png`));
    }
    const loi = await p.chay('LOI');
    if (loi.length) console.log(k, loi.slice(0, 3).join('\n'));
  } catch (e) { console.log(k, co, 'HỎNG', e.message.slice(0, 600)); } finally { await b.dong(); }
};
const viec = CAC.split(',').flatMap(k => Object.keys(CO).map(co => [k, co]));
await Promise.all([0, 1, 2].map(async () => { while (viec.length) await chup(...viec.shift()); }));
process.exit(0);
