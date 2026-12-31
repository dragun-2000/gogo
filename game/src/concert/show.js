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
const BONG = ['cuc', 'lieu', 'doi', 'sen', 'no', 'sao', 'cuc', 'co', 'vong', 'mai', 'doi', 'tim', 'lieu', 'no', 'co', 'sao'], SAC = [['#ff3b2e', '#ffd257'], ['#ffb31a', '#fff0b8'], ['#ff5fae', '#ffd9ec'], ['#b45cff', '#ff9ad8'], ['#35c6ff', '#e6fbff'], ['#ffd257', '#ff7a1a'], ['#39e08a', '#f4ffd0'], ['#ff4f7e', '#ffc2d2'], ['#5a7bff', '#ffd257'], ['#ff7a1a', '#7dffcf']];
const nn = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const TOI_DA = [46, 26, 14][SUC], THUA = [1, 1.7, 2.8][SUC], DAI_PHAO = 3.6; // máy yếu bắn thưa hơn
// các bậc: cách nhau mấy giây một quả. Lúc nghỉ và đoạn nhẹ vẫn lác đác, cao trào thì dồn, giao thừa thì kín trời
export function lichPhao(o) {
  const L = [], gt = o.bai.id == 'giaothua' && o.doan, day = gt && (o.k == 'no' || o.k == 'cao' || o.k == 'ket'), dinh = o.luc > .85 && o.doan;
  const chuSo = gt && o.k == 'no' && o.t - o.bai.dem < 7, bac = day ? 0 : gt || dinh ? 1 : 2, g = [.11, .26, 1.1][bac] * THUA;
  if (chuSo) L.push({kieu: 'so', x: 0, y: 43, z: -62, r: 23, c1: '#ffd257', c2: '#ff8a2a', t: o.t - o.bai.dem - .5, dai: 6});
  // quạt pháo sau sân khấu, đúng đầu mỗi bốn ô nhịp của cao trào
  if (bac < 2 && o.doan) {
    const t = (o.p - o.doan.p0) % (day ? 8 : 16) * 60 / (o.bai.nhip || 120), i = Math.floor((o.p - o.doan.p0) / 8);
    if (t < 2.1) for (const s of [-1, 1]) L.push({kieu: 'quat', x: s * 16, y: 10, z: -27, r: 30, c1: SAC[i % SAC.length][0], c2: '#ffe6a0', t: Math.max(.001, t), dai: 2.1, xoay: 0, im: s > 0});
  }
  const no = (i, t) => {
    const [c1, c2] = SAC[nn(i, 2) * SAC.length | 0], b = nn(i, 3) < .5 ? -1 : 1, noi = nn(i, 9), to = nn(i, 8);
    const q = {kieu: BONG[nn(i, 4) * BONG.length | 0], y: 36 + 34 * nn(i, 6), r: 16 + 17 * to * to + (bac < 1 ? 3 : 0), xoay: b * -.3, c1, c2, t, dai: DAI_PHAO, im: i % (bac < 1 ? 3 : 2) > 0};
    // phần lớn sau sân khấu, còn lại dọc hai bên phố và phía sau lưng khán giả để đứng đâu cũng thấy
    if (noi < .68) Object.assign(q, {x: b * ((chuSo ? 36 : 5) + (chuSo ? 26 : 62) * nn(i, 5)), z: -50 - 40 * nn(i, 7)});
    else if (noi < .9) Object.assign(q, {x: b * (48 + 30 * nn(i, 5)), z: -20 + 80 * nn(i, 7), xoay: b * 1.2});
    else Object.assign(q, {x: -50 + 100 * nn(i, 5), z: 105 + 30 * nn(i, 7)});
    return q;
  };
  for (let i = Math.floor(o.s / g) + Math.ceil(1.3 / g); L.length < TOI_DA; i--) { const t = o.s - (i + nn(i, 1) * .5) * g; if (t > DAI_PHAO) break; if (t > -1.15) L.push(no(i, t)); }
  return L;
}
// trời chớp sáng theo pháo: 0 đến 1
export const chopPhao = L => { let k = 0; for (const q of L) if (q.t > 0 && q.t < .5 && q.kieu != 'quat') k += (1 - q.t / .5) ** 2 * q.r / 30; return Math.min(1, k * .3); };

export async function dungDem({cha, scene, R, cam, trong, cao, khach}) {
  const L = await Promise.all([xanhNam, xanhNu, doNam, doNu].map(u => napNguoi(u, '#fff'))), kho = {'xanh-nam': L[0], 'xanh-nu': L[1], 'do-nam': L[2], 'do-nu': L[3]};
  if (SUC) for (const q of L) q.g = q.thua; // điện thoại: nghệ sĩ dùng lưới thưa
  const san = dungSanKhau(cha), {U} = san;
  bayTet(cha, SAN.cao - .05, 6.7, -16.4 + 5.6);
  cayHoa(cha, -6.6, SAN.cao - .05, -9.2, 3, '#ff86b0', SUC ? 500 : 1100);
  cayHoa(cha, 6.6, SAN.cao - .05, -9.2, 3, '#ffd23a', SUC ? 500 : 1100);
  const dan = danDienVien(cha, kho);
  const den = dungDen(cha), kg = new T.Group(), phaoG = new T.Group(), dong = await dungKhanGia(kg, kho, choDung({buoc: [1.1, 1.26, 1.5][SUC], trong, cao, ...khach}), {gan: !SUC}), phao = dungPhaoHoa(phaoG), giay = dungGiay(cha), troi = dungDenTroi(cha), phun = dungPhun(cha, [...[-6.4, -4.6, -2.8, 2.8, 4.6, 6.4].map(x => [x, SAN.cao, SAN.z1 - .15]), ...[-2.2, -1.1, 1.1, 2.2].map(a => [Math.sin(a) * 2.35, SAN.cao, Math.cos(a) * 2.35])]);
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
    den.ve(o, dt); dong.ve(o); const P = lichPhao(o); phao.ve(show.thua ? P.filter((q, i) => q.kieu == 'so' || q.kieu == 'quat' || i % 2) : P); show.chop = chopPhao(P);
    phun.ve(o.s, cao_ ? kep(1.2 - (o.p - o.doan.p0) % 16 / 9) : 0);
    giay.ve(o.s, B == 'dao' ? .5 : B == 'ngo' ? .35 : B == 'giaothua' && o.doan || cao_ ? 1 : Math.min(1, bat.giay * 1.5), B == 'dao' || B == 'ngo' ? 1 : 0, o.bai.mau[0], o.bai.mau[1]);
    troi.ve(o.s, B == 'dao' && o.doan ? 1 : B == 'giaothua' ? .8 : .35 + .65 * Math.min(1, bat.troi * 2));
  };
  dong.nhom = kg;
  cha.add(kg, phaoG);
  const show = {phao: phaoG, ve, dan, san, kho, den, dong, bat, chop: 0, thua: false}; // thua: máy yếu bắn một nửa số pháo
  return show;
}
