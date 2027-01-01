// Thử màn "Loạn 12 Linh Thú": từng đòn và từng chiêu, nút trên điện thoại, lái xe, bản web, trọn trận máy đấu máy. Chừng một phút.
//   node tools/tests/nem-con.mjs             chạy trên ../game.html và server/public đã dựng
//   node tools/tests/nem-con.mjs --tran=12   chỉ cho máy đấu máy nhiều trận ở cả ba mức, để xem hai đội và mười hai nhân vật có cân sức không
// Hỏng nếu: ném sai chỗ, nổ không trúng cả vùng, một trong 24 chiêu không ăn, gió, cây còn, chuộc bạn, đồ nghề hỏng, nút bấm không ăn hoặc đè nhau, xe không chạy, trận không kết thúc.
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {mo} from './browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), CONG = 16000 + process.pid % 1000;
const doi = ten => process.argv.find(a => a.startsWith('--' + ten + '='))?.split('=').slice(1).join('=');
const GAME = pathToFileURL(doi('game') || path.join(GOC, '..', 'game.html')).href + '#c=1&ban=1&con=1';
const cho = ms => new Promise(r => setTimeout(r, ms)), loi = [], ok = (dk, t) => { if (!dk) loi.push(t); };

// Hai người đứng đối mặt giữa đường, cách nhau `cach` mét, không ai tự đi. vao: người chơi, dich: địch.
const DAT = `window.dat = (phe, cach = 15, nv = 'ot', nvDich = 'ot') => {
  const {van, khu, P} = G.ban, cho = (q, m, t, y) => { const a = P(m, t), o = khu.cho(a.x, a.z), b = P(m + 1, t); Object.assign(q, {x: o.x, z: o.z, xCu: o.x, zCu: o.z, y: khu.nen.cao(o.x, o.z), h: 0, vx: 0, vz: 0, yaw: Math.atan2(b.x - a.x, b.z - a.z) + y, batTu: 0, chet: -1, giap: 0}); q.mau = q.mauToi; };
  document.querySelector('#bs-phe [data-doi="' + phe + '"]').click(); G.ban.batDau(); van.dem = .01; van.nhip(1 / 60); van.bo.con = 1e6; Object.assign(van.gio, {x: 0, z: 0, cap: 0, con: 1e6, doi: null}); van.xe.forEach(c => { c.x += 900; }); van.thung.length = 0;
  const vai = (q, k) => { q.nv = k; q.mauToi = 100; q.dan = 5; };
  const r = window.toi = van.toi, d = window.dich = van.ds.find(q => q.doi != r.doi);
  vai(r, nv); vai(d, nvDich);
  for (const q of van.ds) { q.may = false; q.cau = false; q.di = [0, 0]; q.chieu.fill(0); q.hung = 0; if (q != r && q != d) cho(q, q.doi ? 1420 : 880, 0, 0); }
  cho(r, 1180, 0, Math.PI); cho(d, 1180 - cach, 0, 0); nham(r, d); nham(d, r);
};
window.nham = (r, d) => { const o = G.ban.van.mat(r); r.nham = {x: d.x, y: d.y + 1.1, z: d.z}; r.yaw = Math.atan2(d.x - r.x, d.z - r.z); r.pitch = Math.atan2(d.y + 1.1 - o.y, Math.hypot(d.x - r.x, d.z - r.z)); };
window.troi = (giay, f) => { for (let i = 0; i < giay * 60; i++) { f?.(); G.ban.van.nhip(1 / 60); } };
0`;

const chieu = async b => { // từng đòn, tính thẳng trên luật
  const p = await b.tab();
  await p.vao(GAME);
  await p.chay(DAT);
  const k = await p.chay(`(() => {
    const {van, khu} = G.ban, K = {}, don = van.don, mat = q => Math.round(q.mauToi - q.mau); datHat(1); // số ngẫu nhiên từ một chỗ cố định
    const cho = (q, m, t = 0) => { const a = G.ban.P(m, t); Object.assign(q, {x: a.x, z: a.z, y: khu.nen.cao(a.x, a.z), h: 0, vx: 0, vz: 0, chet: -1, batTu: 0, giap: 0}); q.mau = q.mauToi = 100; };
    const ban = d => van.ds.filter(q => q.doi == d && q != toi && q != dich);
    // giữ nút tới đúng lực rồi thả, như tay người
    const giuTha = (l, i = 0) => { toi.giu = i; let n = 0; while ((toi.cam < 0 || toi.luc < l) && n++ < 180) van.nhip(1 / 60); toi.giu = -1; n = 0; while (!van.qua.length && n++ < 60) van.nhip(1 / 60); }; // chiêu vung tay một nhịp rồi còn mới bay
    const luc = () => { toi.pitch = 0; return don.lucToi(toi, {x: dich.x, y: dich.y + .5, z: dich.z}, 0); };
    { // ném thường: bay thẳng, chỉ người trúng đau, xa thì nhẹ hơn, quá tầm thì rơi, gió không đẩy, giữ nút thì ném liên tục
      const nem1 = (cach, f) => { dat(1, cach); f?.(); nham(toi, dich); const y0 = dich.y; don.nem(toi); const vy = Math.abs(van.qua[0].vy / Math.hypot(van.qua[0].vx, van.qua[0].vz)); troi(2); return [mat(dich), +vy.toFixed(3)]; };
      let b; K.thang = {gan: nem1(12), xa: nem1(40), qua: nem1(75), gio: nem1(30, () => Object.assign(van.gio, {x: 2.75 * Math.cos(toi.yaw), z: -2.75 * Math.sin(toi.yaw), cap: 5})), ben: nem1(20, () => { b = ban(dich.doi)[0]; cho(b, 1180 - 20, 1.6); })};
      K.thang.ben.push(mat(b));
      dat(1, 20); nham(toi, dich); toi.bop = true; let n = 0, cu = toi.dan; troi(1.5, () => { if (toi.dan < cu) n++; cu = toi.dan; }); toi.bop = false; K.thang.lien = n;
      // trái tim: yếu thì nhặt được, đầy máu thì không
      dat(1, 30); const tim = () => van.thung.push({k: 'tim', x: toi.x, z: toi.z, y: toi.y, cao: 0}); tim(); troi(.1); K.tim = [van.thung.length]; toi.mau = 40; troi(.1); K.tim.push(Math.round(toi.mau), van.thung.length);
      dat(1, 30); G.ban.batDau(); K.tim.push(van.thung.filter(q => q.k == 'tim').length);
    }
    dat(1, 20); giuTha(luc()); K.cau = Math.max(...van.qua.map(q => q.vy)); troi(2.5); K.nem = mat(dich);
    { // càng gần tâm nổ càng đau
      K.gan = [0, 1, 2.5, 4, 9].map(x => { dat(1, 20); don.no({x: dich.x + x, y: dich.y + 1, z: dich.z}, toi.doi, toi, {st: 50, r: 5}, ''); return mat(dich); });
      // cùng lực, chuột cao thấp khác nhau thì rơi khác chỗ; cùng góc, lực khác nhau cũng vậy
      const xa = (pitch, l) => { dat(1, 20); Object.assign(toi, {pitch}); giuTha(l); const q = van.qua[0].den; return Math.round(Math.hypot(q.x - toi.x, q.z - toi.z)); };
      K.xa = [xa(-.4, .5), xa(-.2, .5), xa(0, .5), xa(0, .3), xa(0, .7)];
    }
    dat(1, 20); { const l = luc() * .5; giuTha(l); troi(2.5); K.yeu = mat(dich); }
    dat(1, 20); { const b = ban(dich.doi)[0]; cho(b, 1180 - 20, 1.6); giuTha(luc()); troi(2.5); K.caVung = [mat(dich), mat(b)]; }
    dat(1, 20); toi.ngam = true; { const l = luc(); giuTha(l); troi(.1); K.bong = [van.qua[0].vy, 0]; troi(3.5); K.bong[1] = mat(dich); }
    dat(1, 20); Object.assign(van.gio, {x: 2.75 * Math.cos(toi.yaw), z: -2.75 * Math.sin(toi.yaw), cap: 5}); { const o = {x: dich.x, z: dich.z}; giuTha(luc()); K.gioLech = Math.hypot(van.qua[0].den.x - o.x, van.qua[0].den.z - o.z); }
{ // câu xa bằng quả thường: giữ lấy lực, thả mới bay, cầu vồng, nổ trúng hai người đứng gần
      dat(1, 50); toi.cau = true; const b = ban(dich.doi)[0]; cho(b, 1180 - 50, 1.6); toi.pitch = 0; const l = don.lucToi(toi, {x: dich.x, y: dich.y + .5, z: dich.z});
      toi.bop = true; let n = 0; while ((toi.cam < 0 || toi.luc < l) && n++ < 180) van.nhip(1 / 60); const chua = van.qua.length; toi.bop = false; van.nhip(1 / 60);
      K.cauXa = [chua, van.qua.length, +van.qua[0]?.vy.toFixed(1)]; troi(4); K.cauXa.push(mat(dich), mat(b)); toi.cau = false;
    }
    // từng chiêu của mười hai nhân vật: cách địch 16 m, địch đứng yên
    K.chieu = {};
    for (const nv of ['ot', 'co', 'ga', 'rai', 'meo', 'nai', 'trau', 'soc', 'chuot', 'ngua', 'cho', 'heo']) for (const i of [0, 1, 2]) {
      dat(1, 16, nv); const b = ban(toi.doi)[0], x = dich.x, z = dich.z, x0 = toi.x, z0 = toi.z, c = don.chieu(toi, i); cho(b, 1180 - 4, 1.5); b.mau = toi.mau = 30; toi.yen = b.yen = 0;
      toi.nham = c.thang ? {x, y: dich.y + 1, z} : {x, y: dich.y + .3, z};
      if (c.ai == 'mau') toi.nham = {x: b.x, y: b.y + .3, z: b.z};
      if (i == 2) { toi.hung = 99; K.chieu[nv + 'Chua'] = don.raChieu(toi, 2); toi.hung = 100; }
      const ra = don.raChieu(toi, i); let choang = 0, cham = 0, xa = 0, thay = 1, hang = false;
      troi(c.k == 'nang' ? 3 : c.thu ? 7 : 4.8, () => { hang ||= toi.hang > 0; choang = Math.max(choang, dich.choang); cham = Math.max(cham, dich.cham); xa = Math.max(xa, Math.hypot(dich.x - x, dich.z - z)); if (!van.thay(dich, toi)) thay = 0; });
      K.chieu[c.k] = {ra, st: mat(dich), choang: +choang.toFixed(1), cham: +cham.toFixed(1), day: +xa.toFixed(1), ban: Math.round(b.mau), di: Math.round(Math.hypot(toi.x - x0, toi.z - z0)), hang: toi.hang > 0 || hang, giap: Math.round(b.giap), khoa: +dich.chieu[0].toFixed(1), dup: toi.dup > 0, thay, hoi: toi.chieu[i] > 0};
    }
    dat(1, 5, 'cho'); { const x = dich.x, z = dich.z; don.raChieu(toi, 0); troi(1.5); K.sua = [mat(dich), Math.hypot(dich.x - x, dich.z - z)]; }
    // linh thú: bị còn nổ trúng thì tan sớm, gặp Lọng Che thì tan, tự đuổi được địch nấp sau tường
    dat(1, 20, 'trau'); toi.hung = 100; toi.nham = {x: dich.x, y: dich.y, z: dich.z}; don.raChieu(toi, 2); troi(.6); { const o = van.thu[0]; don.no({x: o.x, y: o.y + .5, z: o.z}, dich.doi, dich, {st: 250, r: 5}, ''); troi(.1); K.thuTan = [!!o, van.thu.length, mat(dich)]; }
    dat(1, 20, 'cho'); don.datVung(dich, dich.x, dich.z, {k: 'long', r: 4, giay: 9}, {n: ''}); toi.hung = 100; toi.nham = {x: dich.x, y: dich.y, z: dich.z}; don.raChieu(toi, 2); troi(5); K.thuLong = [mat(dich), van.thu.length];
    const danhToi = () => { nham(dich, toi); don.nem(dich); };
    dat(1, 16, 'trau'); don.raChieu(toi, 0); troi(.4); danhToi(); troi(3); K.sen = [mat(toi), mat(dich)];
    dat(1, 16, 'trau'); don.raChieu(toi, 1); troi(.4); danhToi(); troi(2.5); K.long = [mat(toi), van.qua.length];
    dat(1, 16, 'rai'); dich.cham = 9; { don.nem(toi); troi(2.5); K.noi = mat(dich); } dat(1, 16, 'rai'); don.nem(toi); troi(2.5); K.khongNoi = mat(dich);
    // cây còn: chuộc một người về, chỉ một lần
    dat(1, 16); { const c = van.cot[1], b = ban(toi.doi)[0], g = Math.atan2(toi.x - c.x, toi.z - c.z); van.t = 30; c.hoi = 0;
      const nemVong = () => { const p = khu.cho(c.x + Math.sin(g) * 14, c.z + Math.cos(g) * 14); Object.assign(toi, {x: p.x, z: p.z, y: khu.nen.cao(p.x, p.z), ngam: true, pitch: 0, dan: 5, hoi: 0, nap: -1, da: null}); toi.yaw = Math.atan2(c.x - toi.x, c.z - toi.z); toi.nham = {x: c.x, y: c.y, z: c.z}; don.nem(toi); troi(2); };
      cho(b, 1400); van.dau(b, 999, dich); troi(1.2); toi.mau = 40; K.vong = [b.chet >= 0]; nemVong(); K.vong.push(b.chet < 0, b.mau, Math.round(toi.mau), toi.hung >= 40, c.hoi > 30);
      b.batTu = 0; van.dau(b, 999, dich); troi(1.2); c.hoi = 0; nemVong(); K.vong.push(b.chet >= 0); }
    // đồ nghề
    dat(1, 20); toi.do = 'ba'; don.dungDo(toi); don.nem(toi); K.ba = van.qua.length;
    dat(1, 20); toi.mau = 30; toi.do = 'banh'; don.dungDo(toi); K.banh = toi.mau;
    dat(1, 20); { const x = toi.x, z = toi.z; toi.do = 'dieu'; toi.nham = {x: dich.x, y: dich.y, z: dich.z}; don.dungDo(toi); troi(3); K.dieu = Math.hypot(toi.x - x, toi.z - z); }
    dat(1, 20); toi.dan = 1; don.nem(toi); troi(2.5); K.nap = toi.dan;
    return K;
  })()`);
  const C = k.chieu;
  console.log('Đòn đánh: ' + JSON.stringify({...k, chieu: undefined}));
  for (const q in C) if (C[q]?.ra != null) console.log(`  ${q}: ` + JSON.stringify(C[q]));
  const {gan, xa, qua, gio, ben, lien} = k.thang;
  ok(gan[1] < .1 && xa[1] < .12, 'ném thường không bay thẳng: ' + JSON.stringify(k.thang));
  ok(gan[0] >= 8 && gan[0] <= 13 && xa[0] > 3 && xa[0] < gan[0] && qua[0] == 0 && gio[0] > 0, 'ném thường sai sát thương hoặc sai tầm: ' + JSON.stringify(k.thang));
  ok(ben[0] > 0 && ben[2] == 0, 'ném thường mà người đứng cạnh cũng đau: ' + ben);
  ok(lien >= 3, 'giữ nút mà không ném liên tục: ' + lien);
  ok(k.tim[0] == 1 && k.tim[1] == 75 && k.tim[2] == 0 && k.tim[3] >= 10, 'trái tim hồi máu hỏng: ' + k.tim);
  ok(k.cau > 4 && k.nem >= 25, 'ném đủ lực mà không trúng hoặc không bay cầu vồng');
  ok(k.gan[0] == k.gan[1] && k.gan[1] > k.gan[2] && k.gan[2] > k.gan[3] && k.gan[0] > k.gan[3] * 2 && k.gan[4] == 0, 'gần tâm nổ mà không đau hơn: ' + k.gan);
  ok(k.xa[0] < k.xa[1] && k.xa[1] < k.xa[2] && k.xa[3] < k.xa[2] && k.xa[2] < k.xa[4], 'góc và lực không đổi chỗ rơi: ' + k.xa);
  ok(k.yeu < k.nem * .4, 'ném non lực mà vẫn đau như đủ lực');
  ok(k.caVung[0] > 0 && k.caVung[1] > 0, 'nổ không trúng cả vùng');
  ok(k.bong[0] > k.cau && k.bong[1] > 0, 'ném bổng không cao hơn hoặc không trúng');
  ok(k.gioLech > 1.2, 'gió không đẩy còn');
  ok(k.cauXa[0] == 0 && k.cauXa[1] == 1 && k.cauXa[2] > 8 && k.cauXa[3] > 10 && k.cauXa[3] < 35 && k.cauXa[4] > 0, 'câu xa bằng quả thường hỏng: ' + k.cauXa);
  for (const q in C) if (/Chua$/.test(q)) ok(!C[q], q + ': chưa đủ hứng mà vẫn ra chiêu lớn'); else ok(C[q].ra, q + ': chiêu không ra');
  for (const [q, it] of Object.entries({phao: 30, lua: 25, gio: 30, sao: 35, chum: 20, doi: 12, bun: 10, song: 18, trong: 15, vang: 30, nang: 15, vo: 10, ho: 50, rong: 40, ga: 50, ran: 50, tho: 40, de: 50, trau: 40, khi: 50, chuot: 50, ngua: 40, cho: 50, heo: 35})) ok(C[q].st >= it, `${q}: gây ${C[q].st}, cần ít nhất ${it}`);
  ok(C.trong.choang > .8 && C.trau.choang > .6 && C.ran.choang > .6 && C.tho.choang > .5, 'chiêu choáng không choáng');
  ok(C.phi.hang && C.giu.giap >= 26 && C.nang.khoa > 2 && C.vang.choang > .4, 'Phi Nước Đại, Giữ Nhà, Nẫng Chiêu hay Thỏi Vàng không ăn');
  ok(C.mam.ban >= 58 && C.keo.ban > 32, 'Mâm Cỗ hay Kẹo Lạc không hồi máu');
  ok(k.sua[0] > 10 && k.sua[1] > 1, 'Gầm Vang không đau hoặc không đẩy');
  ok(k.thuTan[0] && k.thuTan[1] == 0 && k.thuTan[2] == 0, 'linh thú trúng còn mà không tan: ' + k.thuTan);
  ok(k.thuLong[0] == 0 && k.thuLong[1] == 0, 'Lọng Che không chặn linh thú: ' + k.thuLong);
  ok(C.bun.cham > 0, 'Vũng Bùn không làm chậm');
  ok(C.song.day > 1.5 && C.gio.day > 1, 'Sóng Đẩy hay Còn Gió không hất');
  ok(C.thuoc.ban >= 60 && C.hoa.ban >= 50 && C.de.ban >= 60, 'chiêu hồi máu không hồi');
  ok(C.cuoi.di > 12, 'bay theo còn mà không tới nơi');
  ok(C.dup.dup, 'Ném Đúp không ăn');
  ok(C.min.st >= 35, 'Còn Mai Phục không nổ');
  ok(k.sen[0] == 0 && k.sen[1] > 0, 'Khiên Sen không hất trả');
  ok(k.long[0] == 0, 'Lọng Che không chặn');
  ok(k.noi > k.khongNoi * 1.15, 'đòn nối không đau hơn');
  ok(k.vong[0] && k.vong[1] && k.vong[3] >= 65 && k.vong[4] && k.vong[5] && k.vong[6], 'cây còn không chuộc, không hồi máu, hoặc chuộc quá một lần: ' + k.vong);
  ok(k.ba == 3 && k.banh == 80 && k.dieu > 14, 'đồ nghề hỏng');
  ok(k.nap == 8, 'hết còn mà không lấy thêm');
  loi.push(...await p.chay('LOI'));
};

const choi = async (b, dt) => { // bấm nút thật như người chơi
  const p = await b.tab(), ten = dt ? 'điện thoại' : 'máy tính';
  if (dt) {
    await p.goi('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
    await p.goi('Emulation.setDeviceMetricsOverride', {width: 844, height: 390, deviceScaleFactor: 1, mobile: true});
  }
  const DE = q => `(() => { const L = [...document.querySelectorAll('${q}')].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect());
    return L.every(a => a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight) && !L.some((a, i) => L.some((b, j) => j > i && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6)); })()`;
  await p.vao(GAME);
  ok(await p.chay(`(() => { const L = [...document.querySelectorAll('[id]')].map(e => e.id); return L.length == new Set(L).size; })()`), 'hai phần tử trùng id');
  await p.chay('Element.prototype.setPointerCapture = () => {}; ' + DAT + '; chayKhung(8); 0');
  ok(await p.chay(DE('#nc-the, #nc-nv button, #bs-vao, #bs-muc, #bs-ra, #bs-phe .bs-the')), ten + ': màn vào chơi có thứ đè nhau hoặc lòi ra ngoài');
  await p.chay(`document.querySelector('[data-nv=soc]').click(); 0`);
  ok(await p.chay(`document.querySelector('#nc-the h2').textContent.startsWith('Thân')`), ten + ': chọn nhân vật mà thẻ không đổi');
  await p.chay('G.ban.batDau(); G.ban.van.dem = .01; chayKhung(5); 0');
  ok(await p.chay(`G.ban.van.toi.nv == 'soc' && [0, 1].every(d => { const L = G.ban.van.ds.filter(q => q.doi == d).map(q => q.nv); return L.length == 6; }) && new Set(G.ban.van.ds.map(q => q.nv)).size == 12`), ten + ': vào trận sai nhân vật, thiếu người hoặc trùng nhân vật');
  for (const [nut, man] of [['bs-dung', 'nghi'], ['bs-thoat', 'menu']]) {
    const {x, y} = await p.chay(`(() => { const r = document.getElementById('${nut}').getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; })()`);
    if (dt) {
      await p.goi('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
      await p.goi('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    } else for (const type of ['mousePressed', 'mouseReleased']) await p.goi('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1});
    await cho(100);
    ok(await p.chay(`G.ban.man == '${man}'`), `${ten}: bấm ${nut} không ăn`);
  }
  const cham = (n, id) => `document.querySelector('[data-n=${n}]').dispatchEvent(new PointerEvent('pointerdown', {pointerId: ${id}, bubbles: true})); chayKhung(2); document.querySelector('[data-n=${n}]').dispatchEvent(new PointerEvent('pointerup', {pointerId: ${id}, bubbles: true}));`;
  const phim = c => `dispatchEvent(new KeyboardEvent('keydown', {code: '${c}'})); chayKhung(2); dispatchEvent(new KeyboardEvent('keyup', {code: '${c}'}));`;
  await p.chay('dat(1); chayKhung(3); 0');
  ok(await p.chay(DE(dt ? '#bs-tay [data-n], #bs-can, #bs-dung, #nc-mat, #nc-con, #bs-mau, #bs-map' : '#nc-chieu, #nc-con, #nc-kieu, #bs-mau, #bs-map, #bs-dung, #nc-gio')), ten + ': nút hay bảng đè nhau hoặc lòi ra ngoài');
  if (dt) {
    await p.chay('chayKhung(150); 0');
    ok(await p.chay('dich.mau < 100'), 'điện thoại: tâm chỉ đúng địch mà không tự ném trúng');
  } else {
    await p.chay(`document.querySelector('body>canvas').dispatchEvent(new MouseEvent('mousedown', {button: 0})); chayKhung(20); dispatchEvent(new MouseEvent('mouseup', {button: 0})); chayKhung(110); 0`);
    ok(await p.chay('dich.mau < 100'), 'máy tính: giữ chuột mà không ném trúng');
  }
  await p.chay(`dat(1); ${dt ? cham('c0', 5) : phim('Digit1')} chayKhung(20); 0`);
  ok(await p.chay('toi.chieu[0] > 5'), ten + ': bấm chiêu không ra');
  // nút đổi kiểu ném: câu xa thì giữ lấy lực, không ném liền; đổi lại thì ném thẳng liền
  await p.chay(`dat(1); dich.x += 1e3; chayKhung(2); ${dt ? cham('kieu', 12) : phim('KeyE')} chayKhung(2); 0`);
  const giuBan = b => dt ? `document.querySelector('[data-n=ban]').dispatchEvent(new PointerEvent('pointer${b ? 'down' : 'up'}', {pointerId: 13, bubbles: true}));` : b ? `document.querySelector('body>canvas').dispatchEvent(new MouseEvent('mousedown', {button: 0}));` : `dispatchEvent(new MouseEvent('mouseup', {button: 0}));`;
  await p.chay(giuBan(1) + ' chayKhung(105); 0');
  ok(await p.chay(`toi.cau && toi.luc == 1 && !G.ban.van.qua.length && /Câu xa/.test(document.querySelector('${dt ? '[data-n=kieu]' : '#nc-kieu'}').textContent)`), ten + ': đổi sang câu xa mà không lấy lực');
  await p.chay(giuBan(0) + ' chayKhung(3); 0');
  ok(await p.chay(`G.ban.van.qua.length == 1 && G.ban.van.qua[0].loai == 'cau'`), ten + ': thả tay mà không câu');
  await p.chay(`${dt ? cham('kieu', 12) : phim('KeyE')} dat(1); dich.x += 1e3; chayKhung(2); ${giuBan(1)} chayKhung(3); window.quaDau = G.ban.van.qua[0]?.loai; ${giuBan(0)} chayKhung(2); 0`);
  ok(await p.chay(`quaDau == 'thuong' && !toi.cau`), ten + ': đổi lại ném thẳng không ăn');
  // nút ngồi trốn, nút đổi nhập vai và sau vai
  await p.chay(`dat(1); ${dt ? cham('cui', 6) : phim('KeyC')} chayKhung(30); 0`);
  ok(await p.chay('toi.cui > .8'), ten + ': bấm Ngồi mà không ngồi');
  await p.chay(`${dt ? cham('cui', 6) : phim('KeyC')} chayKhung(30); window.lui0 = Math.hypot(G.ban.cam.position.x - toi.x, G.ban.cam.position.z - toi.z); ${dt ? "document.getElementById('nc-mat').click();" : phim('KeyV')} chayKhung(40); 0`);
  ok(await p.chay('toi.cui < .2'), ten + ': bấm Ngồi lần nữa mà không đứng dậy');
  ok(await p.chay('lui0 < .3 && Math.hypot(G.ban.cam.position.x - toi.x, G.ban.cam.position.z - toi.z) > 1'), ten + ': lúc đầu không phải nhập vai, hoặc đổi góc nhìn không ăn');
  await p.chay(`document.getElementById('nc-mat').click(); dat(1); dich.x += 1e3; 0`);
  await p.chay(dt ? `document.querySelector('[data-n=c0]').dispatchEvent(new PointerEvent('pointerdown', {pointerId: 9, bubbles: true})); 0` : `document.querySelector('body>canvas').dispatchEvent(new MouseEvent('mousedown', {button: 2})); dispatchEvent(new KeyboardEvent('keydown', {code: 'Digit1'})); 0`);
  await p.chay('chayKhung(105); 0');
  ok(await p.chay(`toi.luc == 1 && ${dt || 'toi.ngam'} && G.ban.van.qua.length == 0`), ten + ': giữ nút mà lực không đầy, hoặc không ném bổng');
  await p.chay(dt ? `document.querySelector('[data-n=c0]').dispatchEvent(new PointerEvent('pointerup', {pointerId: 9, bubbles: true})); chayKhung(30); 0` : `dispatchEvent(new KeyboardEvent('keyup', {code: 'Digit1'})); chayKhung(30); 0`);
  ok(await p.chay('G.ban.van.qua.length == 1'), ten + ': thả tay mà không ném');
  await p.chay(`dat(1); toi.do = 'banh'; toi.mau = 30; chayKhung(2); ${dt ? cham('do', 10) : phim('KeyG')} chayKhung(1); 0`);
  ok(await p.chay('toi.mau >= 80 && toi.mau < 84 && !toi.do'), ten + ': bấm đồ nghề không ăn');
  // lên xe, lái, đổi ghế, xuống
  await p.chay((dt ? '' : `dispatchEvent(new MouseEvent('mouseup', {button: 2}));`) + ` { const v = G.ban.van, r = v.toi, c = window.xe = v.xe.find(c => c.k == 'bao'); c.x -= 900; r.x = c.x + 1.5 * Math.cos(c.yaw); r.z = c.z - 1.5 * Math.sin(c.yaw); r.y = c.y; chayKhung(2); } 0`);
  ok(await p.chay(`!document.getElementById('bs-xe').hidden`), ten + ': đứng cạnh xe mà không hiện nút lên xe');
  await p.chay(`document.getElementById('bs-xe').click(); window.x0 = xe.x; window.z0 = xe.z; for (let i = 0; i < 40; i++) { toi.di = [0, 1]; G.ban.van.nhip(1 / 60); } chayKhung(2); 0`);
  ok(await p.chay(`toi.xe === xe && Math.hypot(xe.x - x0, xe.z - z0) > 1.5`), ten + ': lên xe đạp ga mà xe không chạy');
  if (dt) ok(await p.chay(DE('#bs-tay [data-n], #bs-can, #bs-dung, #bs-xe, #bs-map, #bs-cho, #bs-mau, #nc-con')), 'điện thoại: ngồi xe thì nút và bảng đè nhau');
  ok(await p.chay(`(() => { const v = G.ban.van; v.doiGhe(toi); const g = toi.ghe, m = toi.dan; toi.hoi = 0; toi.nap = -1; toi.da = null; toi.dan = 5; v.don.nem(toi); const nem = toi.dan == 4; xe.v = 0; v.lenXuong(toi); return g == 1 && nem && !toi.xe; })()`), ten + ': đổi ghế, ném từ ghế khách hoặc xuống xe hỏng');
  ok(await p.chay(`(() => { const v = G.ban.van; v.bo.r = 1; v.bo.st = 60; for (let i = 0; i < 200; i++) v.nhip(1 / 60); chayKhung(3); return toi.chet >= 0; })()`), ten + ': đứng ngoài vòng bo mà không bị loại');
  loi.push(...await p.chay('LOI'));
};

const web = async b => { // bản web: từ màn chọn chế độ bấm vào, chỉ tải phần của khu đấu
  const mc = spawn(process.execPath, [path.join(GOC, 'server', 'index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
  try {
    await new Promise((r, hong) => { mc.stdout.once('data', r); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });
    const p = await b.tab(), den = async (dk, giay, ten) => { for (let i = 0; i < giay * 5; i++) { if (await p.chay(dk).catch(() => false)) return; await cho(200); } throw Error('chờ quá lâu: ' + ten); };
    await p.goi('Page.navigate', {url: `http://localhost:${CONG}/`});
    await den(`!!document.getElementById('cd-con')`, 10, 'nút Ném còn ở màn chọn chế độ');
    await p.chay(`document.getElementById('cd-con').click()`);
    await den('!!window.G?.ban', 40, 'vào ném còn');
    ok(await p.chay(`document.querySelector('#bs-menu h1').textContent == 'Loạn 12 Linh Thú'`), 'bấm Ném còn mà vào nhầm màn');
    const t = await p.chay(`performance.getEntriesByType('resource').map(q => q.name.split('/').pop()).join(' ')`);
    ok(/khudau-/.test(t) && !/village-|stage-[23]|\.hero|(^| )dat-/.test(t), 'ném còn tải cả dữ liệu tham quan: ' + t);
    console.log(`Bản web tải ${(await p.chay(`performance.getEntriesByType('resource').reduce((s, q) => s + q.encodedBodySize, 0) / 1e6`)).toFixed(1)} MB`);
    await p.chay('G.ban.batDau(); G.ban.van.dem = .01; chayKhung(20); 0');
    loi.push(...await p.chay('LOI'));
  } finally { mc.kill(); }
};

const tran = async (b, muc, n, hat = 1) => { // máy đấu máy
  const p = await b.tab(), K = {muc, thang: [0, 0, 0], giay: [], ha: [0, 0], nv: {}, chuoc: 0};
  await p.vao(GAME);
  await p.chay(`document.querySelector('#bs-muc [data-muc=${muc}]').click(); 0`);
  for (let i = 0; i < n; i++) {
    await p.chay(`{ const v = G.ban.van; document.querySelector('#bs-phe [data-doi="${i % 2}"]').click(); document.querySelectorAll('#nc-nv button')[${(i >> 1) % 12}].click(); datHat(${i * 7919 + hat}); G.ban.batDau(); v.toi.may = true; v.dem = .01; 0 }`);
    let x = null;
    for (let j = 0; j < 200 && !x; j++)
      x = await p.chay(`(() => { const v = G.ban.van; for (let i = 0; i < 600 && v.pha != 'xong'; i++) v.nhip(1 / 60); return v.pha == 'xong' ? {t: v.t, x: v.xong, h: [...v.ha], ds: v.ds.map(q => [q.nv, q.doi == v.xong ? 1 : 0, q.ha, q.st, q.daChuoc ? 1 : 0])} : null; })()`);
    if (!x) { ok(false, `trận máy đấu máy mức ${muc} không kết thúc`); break; }
    K.thang[x.x]++;
    K.giay.push(Math.round(x.t));
    K.ha[0] += x.h[0];
    K.ha[1] += x.h[1];
    for (const [k, t, h, s, c] of x.ds) { const e = K.nv[k] ??= [0, 0, 0, 0]; e[0]++; e[1] += t; e[2] += h; e[3] += s; K.chuoc += c; }
  }
  loi.push(...await p.chay('LOI'));
  console.log(`Máy đấu máy, mức ${muc}: Đỏ thắng ${K.thang[0]}, Xanh thắng ${K.thang[1]}, hòa ${K.thang[2]}; giây mỗi trận ${K.giay.join(' ')}; hạ ${K.ha.join(' và ')}; chuộc ${K.chuoc}`);
  TONG.push(K.nv);
  ok(K.ha[0] + K.ha[1] > 3 * n, 'máy đấu máy mà không ai ném trúng ai');
};

const viec = async f => { const b = await mo(1280, 720); try { await f(b); } catch (e) { loi.push(e.message); } finally { await b.dong(); } };
const TONG = [];
const N = +doi('tran') || 0;
if (N) await Promise.all(['de', 'vua', 'kho'].map((m, i) => viec(b => tran(b, m, N, (+doi('hat') || 1) + i * 1e6))));
else await Promise.all([viec(async b => { await chieu(b); await tran(b, 'vua', 3); }), viec(async b => { await choi(b, false); await choi(b, true); }), ...(doi('game') ? [] : [viec(web)])]);
if (N) { // từng nhân vật: phần trăm trận thắng, số hạ và sát thương mỗi trận
  const K = {};
  for (const t of TONG) for (const k in t) t[k].forEach((v, i) => { (K[k] ??= [0, 0, 0, 0])[i] += v; });
  for (const [k, [n, t, h, s]] of Object.entries(K).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0])) console.log(`  ${k.padEnd(5)} ${n} lượt, thắng ${(t / n * 100).toFixed(0)}%, hạ ${(h / n).toFixed(2)}, sát thương ${(s / n).toFixed(0)}`);
}
console.log(loi.length ? 'HỎNG: ' + loi.join('\n') : 'Đạt');
process.exit(loi.length ? 1 : 0);
