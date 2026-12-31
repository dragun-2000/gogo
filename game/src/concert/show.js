// Ghép cả đêm hội: sân khấu, trang trí, dàn nghệ sĩ, khán giả, ánh sáng, pháo hoa. Mỗi khung hình nhận chỗ đang diễn rồi tự dựng cảnh.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {napNguoi} from '../nem-con/fighter.js';
import {dungSanKhau, SAN} from './stage.js';
import {bayTet, cayHoa} from './decor.js';
import {danDienVien} from './cast.js';
import {dungDen} from './lights.js';
import {choDung, dungKhanGia} from './crowd.js';
import {dungDenTroi, dungGiay, dungPhaoHoa, dungPhun} from './fire.js';
import {kep} from './dancer.js';
import xanhNam from '../models/nem-con/xanh-nam.model';
import xanhNu from '../models/nem-con/xanh-nu.model';
import doNam from '../models/nem-con/do-nam.model';
import doNu from '../models/nem-con/do-nu.model';

const CANH = {trong: [1, 1], ngo: [2, 2], dao: [3, 3], banh: [4, 4], giaothua: [5, 5]}; // hình trên màn LED theo bài: lúc nhẹ, lúc cao trào

// Pháo hoa bắn ở đâu, lúc nào: suy từ giờ của chương trình nên mọi máy cùng thấy một quả ở một chỗ
const BONG = ['cuc', 'lieu', 'sen', 'cuc', 'vong', 'mai', 'cuc', 'tim', 'lieu', 'sen'], SAC = [['#ff3b2e', '#ffd257'], ['#ffb31a', '#fff0b8'], ['#ff5fae', '#ffd9ec'], ['#b45cff', '#ff9ad8'], ['#35c6ff', '#e6fbff'], ['#ffd257', '#ff7a1a'], ['#39e08a', '#f4ffd0'], ['#ff4f7e', '#ffc2d2']];
const nn = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export function lichPhao(o) {
  const L = [], gt = o.bai.id == 'giaothua' && o.doan, day = gt && (o.k == 'no' || o.k == 'cao' || o.k == 'ket'), g = day ? .26 : gt ? .55 : o.luc > .85 && o.doan ? 1.5 : 0;
  if (gt && o.k == 'no' && o.t - o.bai.dem < 7) L.push({kieu: 'so', x: 0, y: 43, z: -62, r: 23, c1: '#ffd257', c2: '#ff8a2a', t: o.t - o.bai.dem - .5, dai: 6});
  if (g) for (let i = Math.floor(o.s / g), j = 0; j < 14; i--, j++) { const t = o.s - (i + nn(i, 1) * .5) * g; if (t > 3.4) break; const chuSo = L.length && L[0].kieu == 'so'; const [c1, c2] = SAC[nn(i, 2) * SAC.length | 0], b = nn(i, 3) < .5 ? -1 : 1; L.push({kieu: BONG[nn(i, 4) * BONG.length | 0], x: b * ((chuSo ? 34 : 9) + (chuSo ? 26 : 42) * nn(i, 5)), y: 25 + 26 * nn(i, 6), z: -48 - 34 * nn(i, 7), r: 9 + 9 * nn(i, 8), xoay: b * -.3, c1, c2, t, dai: 3.4}); }
  return L;
}

export async function dungDem({cha, scene, R, cam, trong, cao, khach}) {
  const L = await Promise.all([xanhNam, xanhNu, doNam, doNu].map(u => napNguoi(u, '#fff'))), kho = {'xanh-nam': L[0], 'xanh-nu': L[1], 'do-nam': L[2], 'do-nu': L[3]};
  if (SUC) for (const q of L) q.g = q.thua; // điện thoại: nghệ sĩ dùng lưới thưa
  const san = dungSanKhau(cha), {U} = san;
  bayTet(cha, SAN.cao - .05, 6.7, -16.4 + 5.6);
  cayHoa(cha, -6.6, SAN.cao - .05, -9.2, 3, '#ff86b0', SUC ? 500 : 1100);
  cayHoa(cha, 6.6, SAN.cao - .05, -9.2, 3, '#ffd23a', SUC ? 500 : 1100);
  const dan = danDienVien(cha, kho);
  const den = dungDen(cha), dong = await dungKhanGia(cha, kho, choDung({buoc: [.98, 1.22, 1.5][SUC], trong, cao, ...khach}), {gan: !SUC}), phao = dungPhaoHoa(cha), giay = dungGiay(cha), troi = dungDenTroi(cha), phun = dungPhun(cha, [...[-6.4, -4.6, -2.8, 2.8, 4.6, 6.4].map(x => [x, SAN.cao, SAN.z1 - .15]), ...[-2.2, -1.1, 1.1, 2.2].map(a => [Math.sin(a) * 2.35, SAN.cao, Math.cos(a) * 2.35])]);
  // bật tay của người xem: giấy màu, đèn trời rộ lên một lúc
  const bat = {giay: 0, troi: 0}, SAC_ = SUC > 1 ? [1.25, 1.12, 1.05] : [1, 1, 1];
  const ve = (o, dt) => {
    bat.giay = Math.max(0, bat.giay - dt / 6); bat.troi = Math.max(0, bat.troi - dt / 14);
    U.p.value = o.p; U.t.value = o.s;
    ['a', 'b', 'c'].forEach((k, i) => U[k].value.set(o.bai.mau[i]));
    U.k.value = CANH[o.bai.id][o.luc > .85 ? 1 : 0]; U.tr.value = 1;
    san.vietChu(o.k == 'nghi' ? {tren: 'Tiết mục ' + (o.i + 1), lon: o.bai.n, nho: o.bai.ai} : o.k == 'dem' ? {so: 1, lon: String(Math.ceil(o.dem))} : o.bai.id == 'giaothua' && o.doan && (o.k == 'no' || o.k == 'cao' || o.k == 'ket') ? {doi: 1, lon: 'Chúc Mừng', nho: 'Năm Mới 2027'} : null);
    dan.ve(o, dt, SAC_);
    const cao_ = o.luc > .85 && o.doan, dap = o.doan ? (1 - o.p % 1) ** 3 : 0, B = o.bai.id;
    U.nen.value.set(dap * o.luc, .4 + .6 * o.luc);
    den.ve(o, dt); dong.ve(o); phao.ve(lichPhao(o));
    phun.ve(o.s, cao_ ? kep(1.2 - (o.p - o.doan.p0) % 16 / 9) : 0);
    giay.ve(o.s, B == 'dao' ? .5 : B == 'ngo' ? .35 : B == 'giaothua' && o.doan || cao_ ? 1 : Math.min(1, bat.giay * 1.5), B == 'dao' || B == 'ngo' ? 1 : 0, o.bai.mau[0], o.bai.mau[1]);
    troi.ve(o.s, B == 'dao' && o.doan ? 1 : B == 'giaothua' ? .8 : .35 + .65 * Math.min(1, bat.troi * 2));
  };
  return {ve, dan, san, kho, den, dong, bat};
}
