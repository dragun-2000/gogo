// Thử luật PickGunny bằng mã, không cần trình duyệt, chừng mười giây: máu không tự hồi, bơm máu, gục và cứu, đổi và nhặt súng, khói, máu trừ chậm, gói mạng, máy đấu máy.
//   node tools/tests/shooter-rules.mjs [số trận máy đấu máy = 4]
import {dungKhu} from '../../server/shooter-map.js';
import {tranDau} from '../../src/shooter/match.js';
import {BOM_MAU, GUC, KHAU, MAU, MUC, SUNG, sungCua} from '../../src/shooter/rules.js';

const ban = dungKhu(), loi = [], ok = (dk, t) => dk || loi.push(t), gan = (a, b, e = .5) => Math.abs(a - b) < e;
const mo = (so = 2) => {
  const su = [], van = tranDau({khu: Object.create(ban.khu, {vuong: {value: null, writable: true}}), P: ban.P, soMoiDoi: so, bao: e => su.push(e)});
  van.moi(1, MUC.vua);
  return {van, su, chay: (giay, moiNhip) => { for (let t = 0; t < giay; t += .02) { moiNhip?.(); van.nhip(.02); } }};
};
const yen = (so = 2) => { // trận không có máy, mọi người đứng yên, không có đồ dưới đất
  const m = mo(so), {van} = m;
  for (const r of van.ds) r.may = false;
  van.dem = .01;
  m.chay(.1);
  van.bo.con = 1e6;
  van.thung.length = 0;
  for (const r of van.ds) Object.assign(r, {batTu: 0, di: [0, 0]});
  m.toi = van.toi;
  m.ban = van.ds.find(r => r != van.toi && r.doi == van.toi.doi);
  m.dich = van.ds.filter(r => r.doi != van.toi.doi);
  return m;
};

{ // máu không tự hồi, bơm mới đầy
  const {van, toi, chay, su} = yen();
  toi.mau = 30;
  chay(12);
  ok(toi.mau == 30, `đứng yên 12 giây mà máu tự lên ${toi.mau}`);
  van.tiem(toi);
  ok(toi.tiem < 0, 'không có ống máu mà vẫn bơm được');
  van.thung.push({k: 'kim', x: toi.x, y: toi.y, z: toi.z, cao: 0});
  chay(.1);
  ok(toi.kim == 1 && toi.mau == 30 && !van.thung.length, 'nhặt túi cứu thương thì được một ống, máu chưa lên');
  van.tiem(toi);
  chay(1);
  ok(toi.mau == 30, 'chưa bơm xong mà máu đã lên');
  const dan = toi.dan;
  toi.bop = true;
  chay(.2);
  toi.bop = false;
  ok(toi.dan == dan, 'đang bơm mà vẫn bắn được');
  chay(BOM_MAU.giay);
  ok(toi.mau == 30 + BOM_MAU.mau && toi.kim == 0 && su.some(e => e.k == 'tiemxong'), `bơm xong máu là ${toi.mau}`);
  toi.kim = 1;
  van.tiem(toi);
  chay(.3);
  van.tiem(toi);
  chay(3);
  ok(toi.kim == 1 && toi.mau == 30 + BOM_MAU.mau, 'thôi bơm mà vẫn mất ống');
  for (let i = 0; i < 5; i++) van.thung.push({k: 'kim', x: toi.x, y: toi.y, z: toi.z, cao: 0});
  chay(.3);
  ok(toi.kim == BOM_MAU.toiDa, `mang được ${toi.kim} ống`);
}
{ // gục, đồng đội cứu dậy
  const {van, toi, ban: b, chay} = yen();
  van.dau(toi, 500, null, {sung: 'thử'});
  ok(toi.chet < 0 && toi.guc > 0 && toi.mau == GUC.mau, 'hết máu mà còn đồng đội thì phải gục chứ chưa chết');
  Object.assign(b, {x: toi.x + 1, z: toi.z});
  chay(GUC.cuu + .2);
  ok(toi.guc < 0 && gan(toi.mau, GUC.day), `đồng đội đứng cạnh mà chưa dậy, máu ${toi.mau}`);
  toi.batTu = 0;
  b.x += 60;
  van.dau(toi, 500, null, {});
  chay(GUC.giay + .5);
  ok(toi.chet >= 0, 'không ai cứu mà không chết');
  ok(van.thung.some(q => q.k == 'sung') && van.thung.some(q => q.k == 'kim'), 'người chết không để lại súng và túi cứu thương');
}
{ // gục bị bắn tiếp thì chết; người cuối cùng thì chết luôn; vòng bo thì chết luôn
  const {van, toi, ban: b, dich: [d], chay} = yen();
  van.dau(toi, 500, d, {});
  van.dau(toi, 500, d, {});
  ok(toi.chet >= 0 && d.ha == 1, 'bắn người đang gục mà không hạ được');
  van.dau(b, 500, d, {});
  chay(.1);
  ok(b.chet >= 0 && van.pha == 'xong' && van.xong == d.doi, 'người cuối cùng hết máu thì trận phải xong');
  const m = yen();
  m.van.dau(m.toi, 500, null, {bo: true});
  ok(m.toi.chet >= 0, 'chết vì vòng bo mà vẫn gục');
}
{ // cả đội cùng gục thì thua, không treo trận
  const {van, toi, ban: b, chay} = yen();
  van.dau(toi, 500, null, {});
  b.guc = 10;
  chay(.1);
  ok(van.pha == 'xong', 'cả đội gục mà trận chưa xong');
}
{ // đổi súng, nhặt súng
  const {van, toi, chay} = yen();
  toi.dan = 7;
  van.doiSung(toi);
  ok(toi.cam == 'ngan' && sungCua(toi) == SUNG.luc && toi.dan == SUNG.luc.bang, 'đổi sang súng lục sai');
  van.thung.push({k: 'sung', s: 'mat-ung', dan: 3, x: toi.x, y: toi.y, z: toi.z, cao: 0});
  ok(van.sungGan(toi)?.s == 'mat-ung', 'không thấy súng dưới chân');
  van.lenXuong(toi);
  ok(toi.sung == 'mat-ung' && toi.cam == 'dai' && toi.dan == 3 && toi.danKhac == SUNG.luc.bang, 'nhặt súng sai');
  ok(van.thung.length == 1 && van.thung[0].s == toi.loai && van.thung[0].dan == 7, 'súng cũ không nằm lại với số đạn cũ');
  chay(.1);
  ok(toi.sung == 'mat-ung', 'đứng yên mà súng tự đổi');
}
{ // khói che mắt, rồi tan
  const {van, toi, dich: [d], chay} = yen(), a = ban.P(1180, 0), b = ban.P(1204, 0);
  Object.assign(toi, {x: a.x, z: a.z, y: ban.khu.nen.cao(a.x, a.z)});
  Object.assign(d, {x: b.x, z: b.z, y: ban.khu.nen.cao(b.x, b.z)});
  const o = van.mat(toi), p = van.mat(d);
  ok(!van.khuat(o, p), 'chưa có khói mà đã khuất');
  toi.yaw = Math.atan2(d.x - toi.x, d.z - toi.z);
  toi.pitch = .1;
  van.nemBom(toi, true);
  chay(3.5);
  ok(toi.khoi == 0 && van.khoi.length == 1, 'ném khói mà không có khói');
  const k = van.khoi[0], giua = k && {x: k.x, y: k.y + 1.4, z: k.z};
  ok(k && van.khuat(o, {...giua, x: giua.x + (giua.x - o.x), z: giua.z + (giua.z - o.z)}), 'khói không che');
  chay(14);
  ok(!van.khoi.length, 'khói không tan');
}
// trúng thân liên tục thì bao lâu mới hạ: mỗi khẩu, tầm hợp với nó
console.log('Hạ người đầy máu, trúng thân hết: ' + KHAU.map(k => { const s = SUNG[k], n = Math.ceil(MAU / (s.st * (s.vien || 1))); return `${s.n} ${((n - 1) * s.nhip).toFixed(2)} giây (${n} phát)`; }).join(', '));
for (const k of KHAU) { const s = SUNG[k]; ok((Math.ceil(MAU / (s.st * (s.vien || 1))) - 1) * s.nhip > .7, `${s.n} hạ người quá nhanh`); }

const N = +process.argv[2] || 4, L = [];
for (let i = 0; i < N; i++) { // máy đấu máy: phải xong, có bơm máu
  const {van, su} = mo(5), dem = k => su.filter(e => e.k == k).length;
  van.toi.may = true;
  while (van.pha != 'xong' && van.t < 600) van.nhip(.02);
  ok(van.pha == 'xong', 'máy đấu máy mười phút chưa xong');
  L.push([van.t | 0, dem('guc'), dem('cuu'), dem('tiemxong'), dem('khoi')]);
}
ok(L.some(q => q[3]), 'máy không biết bơm máu');
console.log('Máy đấu máy [giây, gục, cứu dậy, bơm máu, khói]: ' + L.map(q => q.join(' ')).join(' | '));
console.log(loi.length ? 'HỎNG\n- ' + loi.join('\n- ') : 'Luật PickGunny đúng.');
process.exit(loi.length ? 1 : 0);
