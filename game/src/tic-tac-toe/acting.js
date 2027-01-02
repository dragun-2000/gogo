// Diễn xuất của hai người chơi Cờ X O, chồng lên dáng cơ bản của nem-con/fighter.js: chân bám đất, dồn trọng tâm, bước tới khi ném,
// mắt dõi theo ô cờ và quân đang bay, nghĩ, tung quân cờ chơi trong lúc chờ, vẫy chào, nhảy mừng, buồn. Tóc, tai, đuôi nảy theo quán tính.
// Khung nhân vật: z tới trước, x sang trái, y lên.
import * as T from 'three';
import {NguoiNem} from '../nem-con/fighter.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), QT = () => new T.Quaternion(), X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), em = k => (k = kep(k), k * k * (3 - 2 * k));
const q1 = QT(), q2 = QT(), v1 = V(), v2 = V();
const [HIP, SP, NE, HD, TAYP, DUIT, DUIP] = [0, 1, 2, 3, 11, 12, 15];

/* Mốc của một cú ném, tính bằng giây; rời tay ở NHA. Mỗi mốc:
   ha: hạ hông, toi: hông tới trước, ngang: hông sang trái, guc: gập thân tới trước, van: vặn hông (âm: kéo vai phải ra sau), nghieng: nghiêng sang trái,
   T, P: bàn chân trái, phải [tới trước, nhấc lên, kiễng gót] */
export const NHA = .56;
const NEM = [
  [0, {ha: 0, toi: 0, ngang: 0, guc: 0, van: 0, nghieng: 0, T: [0, 0, 0], P: [0, 0, 0]}],
  [.20, {ha: .075, toi: -.05, ngang: -.05, guc: .05, van: -.30, nghieng: -.05, T: [0, .015, .25], P: [-.02, 0, 0]}],
  [.38, {ha: .05, toi: -.10, ngang: -.08, guc: -.27, van: -.68, nghieng: -.13, T: [.08, .20, .15], P: [-.02, 0, 0]}],
  [.50, {ha: .085, toi: .05, ngang: -.01, guc: .02, van: -.12, nghieng: 0, T: [.25, .01, -.15], P: [-.02, 0, .35]}],
  [NHA + .05, {ha: .095, toi: .13, ngang: .03, guc: .30, van: .44, nghieng: .06, T: [.25, 0, 0], P: [-.02, .01, .8]}],
  [.78, {ha: .09, toi: .17, ngang: .05, guc: .44, van: .72, nghieng: .09, T: [.25, 0, 0], P: [.04, .10, 1.05]}],
  [1.02, {ha: .05, toi: .10, ngang: .02, guc: .14, van: .25, nghieng: .03, T: [.25, 0, 0], P: [.12, .05, .4]}],
  [1.25, {ha: .02, toi: .05, ngang: -.03, guc: .03, van: .05, nghieng: 0, T: [.12, .06, .1], P: [.02, 0, 0]}],
  [1.45, {ha: 0, toi: 0, ngang: 0, guc: 0, van: 0, nghieng: 0, T: [0, 0, 0], P: [0, 0, 0]}]
];
const SO = ['ha', 'toi', 'ngang', 'guc', 'van', 'nghieng'];
// nối các mốc bằng đường cong trơn (Catmull-Rom theo thời gian) cho thân không giật ở mỗi mốc
const tra = (L, t) => {
  let i = 0;
  while (i < L.length - 2 && t > L[i + 1][0]) i++;
  const [a, b] = [L[i], L[i + 1]], h = b[0] - a[0], u = kep((t - a[0]) / h), c = L[Math.max(0, i - 1)], d = L[Math.min(L.length - 1, i + 2)];
  const n = (f) => {
    const p = f(a[1]), q = f(b[1]), m0 = i ? (q - f(c[1])) / (b[0] - c[0]) * h : 0, m1 = i < L.length - 2 ? (f(d[1]) - p) / (d[0] - a[0]) * h : 0, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * q + (u3 - u2) * m1;
  }, r = {};
  for (const k of SO) r[k] = n(o => o[k]);
  for (const k of ['T', 'P']) r[k] = [0, 1, 2].map(j => n(o => o[k][j]));
  return r;
};

// dáng tay riêng: [x, y, z, ngẩng, xoay vào trong] như DANG ở fighter.js
const TAY = {
  nghi: {P: [-.33, 1.10, .27, .45, .05], T: [.30, .86, .06, -1.30, -.12], than: -.08},
  suy: {P: [-.33, 1.10, .27, .45, .05], T: [.37, 1.02, .05, -.2, -1.1], than: .06, nhanh: 6}, // một tay chống nạnh, nghiêng đầu, nhịp mũi chân
  tung: {P: [-.31, 1.08, .40, .2, .1], T: [.30, .90, .08, -1.20, -.12], than: -.10, nhanh: 12},
  chao: {P: [-.25, 1.06, .22, .4, .2], T: [.43, 1.80, .16, 1.5, 0], than: .10, nhanh: 9},
  buon: {P: [-.235, .86, .09, -1.25, .05], T: [.235, .86, .09, -1.25, -.05], than: 0, nhanh: 4},
  hong: {P: [-.36, 1.02, .05, -.2, 1.1], T: [.36, 1.02, .05, -.2, -1.1], than: .05, nhanh: 8}, // chống nạnh
  tu: {P: [-.42, 1.66, -.16, 1.85, 0], T: [.15, 1.42, .47, .55, -.2], than: -.62, nhanh: 15}, // đưa quân ra sau đầu
  vung: {P: [-.20, 1.62, .42, .75, .1], T: [.33, 1.18, .05, .1, 0], than: .30, nhanh: 34},
  nem: {P: [.04, 1.16, .47, -.75, .5], T: [.36, 1.12, -.10, 0, 0], than: .52, nhanh: 22},
  lay: {P: [-.33, 1.30, .10, .9, 0], T: [.33, 1.30, .10, .9, 0], than: 0, nhanh: 16}, // nhún lấy đà nhảy
  cao: {P: [-.37, 1.88, .05, 1.6, 0], T: [.37, 1.88, .05, 1.6, 0], than: 0, nhanh: 20}
};
const NAM = V(-.062, -.012, .036), CAM = .165; // NAM: từ cổ tay tới lòng nắm tay (như fighter.js); CAM: từ nắm tay tới tâm quân
export const CO_TAY = .3; // cỡ quân lúc cầm trên tay
const NHIP_NHAY = 1.05; // một vòng nhảy mừng, giây

export class NguoiCo extends NguoiNem {
  constructor(...a) {
    super(...a);
    this.thua(0); // cả màn chỉ có hai người: máy nào cũng vẽ lưới đầy đủ
    const H = this.d.heads;
    this.vt = H.map(() => V()); // chỗ từng khớp trong khung nhân vật
    this.c = {ha: 0, toi: 0, ngang: 0, guc: 0, van: 0, nghieng: 0, T: [0, 0, 0], P: [0, 0, 0]};
    this.dau = {y: 0, x: 0, z: 0}; // đầu quay theo chỗ đang nhìn
    this.tNem = this.tChao = 9;
    this.tg = Math.random() * 20;
    this.tMung = this.tCho = 0;
    this.nhay = this.xoayTron = this.tungCao = 0;
    this.vDau = V();
    this.truocDau = null;
  }
  nem() { this.tNem = 0; }
  chao() { this.tChao = 0; }
  // vị trí mọi khớp từ hướng xương
  khop() {
    const {vt, w, d: {heads: H, parent: P}} = this;
    vt[0].copy(this.bones[HIP].position);
    for (let i = 1; i < H.length; i++) vt[i].subVectors(H[i], H[P[i]]).applyQuaternion(w[P[i]]).add(vt[P[i]]);
  }
  /* s như NguoiNem.dang, thêm: vai: 'nghi' đang nghĩ nước đi, 'cho' chờ người kia, '' còn lại; nhin: điểm đang nhìn (tọa độ thế giới) hoặc null */
  dang(s) {
    const dt = Math.min(.05, s.dt), {w, vt, d, bones} = this, H = d.heads, c = this.c, tg = this.tg += dt;
    this.tNem += dt;
    this.tChao += dt;
    const nem = this.tNem < 1.45, chao = this.tChao < 1.9, buon = s.cui > .3;
    this.tMung = s.mung ? this.tMung + dt : 0;
    this.tCho = nem || s.vai != this.vaiCu ? 0 : this.tCho + dt;
    this.vaiCu = s.vai;
    // ---- chọn việc đang làm
    let tay = TAY.nghi, D = null;
    this.nhay = this.xoayTron = 0;
    let tung = 0, lat = 0;
    if (nem) { D = tra(NEM, this.tNem); tay = this.tNem < NHA - .09 ? TAY.tu : this.tNem < NHA + .10 ? TAY.vung : this.tNem < NHA + .42 ? TAY.nem : TAY.nghi; }
    else {
      // đứng chơi: thở, dồn trọng tâm từ chân này sang chân kia, thỉnh thoảng nhấc gót
      const doi = Math.sin(tg * .55) + .3 * Math.sin(tg * 1.27 + 1), l = Math.tanh(doi * 2.4), tho = Math.sin(tg * 2.1);
      D = {ha: .012 + .006 * tho + .012 * l * l, toi: .006 * Math.sin(tg * .8), ngang: l * .034, guc: .012 * tho, van: l * .05, nghieng: -l * .045, T: [0, 0, kep(-l - .5) * .22], P: [0, 0, kep(l - .5) * .22]};
      if (s.mung) {
        const vong = Math.floor(this.tMung / NHIP_NHAY), t = this.tMung / NHIP_NHAY % 1;
        if (vong % 4 == 3) { // nghỉ một nhịp, chống nạnh lắc hông
          tay = TAY.hong;
          const k = Math.sin(t * Math.PI), la = Math.sin(t * 12.566);
          Object.assign(D, {ngang: la * .05 * k, nghieng: -la * .09 * k, ha: .03 * k + Math.abs(la) * .015, van: la * .14 * k});
        } else { // nhún, bật, co chân, tiếp đất
          const bat = .30, dap = .74, u = (t - bat) / (dap - bat), bay = u > 0 && u < 1, nen = t < bat ? Math.sin(t / bat * Math.PI * .85) : t > dap ? Math.sin((t - dap) / (1 - dap) * Math.PI) * .8 : 0;
          tay = t < bat * .8 ? TAY.lay : TAY.cao;
          this.nhay = bay ? 4 * u * (1 - u) * .42 : 0;
          if (vong % 4 == 2) this.xoayTron = em(u) * 6.2832;
          Object.assign(D, {ha: nen * .13, guc: nen * .22 - (bay ? .10 : 0), toi: -nen * .03, ngang: 0, nghieng: 0, van: 0});
          const co = bay ? Math.sin(u * Math.PI) : 0;
          D.T = [.02 * co, .10 * co, .7 * co]; D.P = [-.10 * co, .16 * co, .9 * co];
        }
      } else if (buon) { // rũ vai, đá đá mũi chân
        tay = TAY.buon;
        const k = tg % 3.4, da = k < .9 ? Math.sin(k / .9 * Math.PI * 2) * Math.sin(k / .9 * Math.PI) : 0;
        Object.assign(D, {ha: .035 + .008 * tho, guc: .17 + .02 * tho, ngang: .035, nghieng: -.05, van: .04});
        D.P = [da * .10, Math.abs(da) * .03, .25 + da * .2]; D.T = [0, 0, 0];
      } else if (chao) tay = TAY.chao;
      else if (s.vai == 'nghi' && this.tCho > 1.6 && (this.tCho - 1.6) % 9 < 5.5) { tay = TAY.suy; D.guc += .05; D.nghieng = -.05; D.ngang = -.04; D.T = [.07, 0, -.10 - .28 * Math.max(0, Math.sin(tg * 7))]; }
      else if (s.vai == 'cho' && this.tCho > .8) { // tung quân cờ lên rồi đón lấy
        const t = (this.tCho - .8) % 2.3;
        tay = TAY.tung;
        if (t < .28) { const k = Math.sin(t / .28 * Math.PI); D.ha += k * .035; tay = {...tay, P: [-.31, 1.08 - k * .10, .40, .2, .1]}; }
        else if (t < .98) { const u = (t - .28) / .7; tung = 4 * u * (1 - u) * .46; lat = u * 6.2832; tay = {...tay, P: [-.31, 1.08 + .09 * (1 - u) ** 2, .40, .2, .1]}; }
        else if (t < 1.25) { const k = Math.sin((t - .98) / .27 * Math.PI); D.ha += k * .03; tay = {...tay, P: [-.31, 1.08 - k * .08, .40, .2, .1]}; }
      }
    }
    if (chao) tay = {...tay, T: [.43 + Math.sin(this.tChao * 11) * .07, 1.80, .16, 1.5, -Math.sin(this.tChao * 11) * .5]};
    const mem = 1 - Math.exp(-dt * (nem ? 40 : s.mung ? 30 : 7));
    for (const k of SO) c[k] += (D[k] - c[k]) * mem;
    for (const k of ['T', 'P']) for (let j = 0; j < 3; j++) c[k][j] += (D[k][j] - c[k][j]) * mem;
    super.dang({...s, h: 0, mung: false, cui: 0, luc: 0, giat: 0, rieng: tay});
    this.khop();
    const hTay = QT().copy(w[TAYP]);
    // ---- hông và thân
    const hong = bones[HIP].position, cao = this.d.cao;
    hong.x += c.ngang;
    hong.y -= c.ha * cao;
    hong.z += c.toi;
    w[HIP].premultiply(q1.setFromAxisAngle(Y, c.van * .7)).premultiply(q1.setFromAxisAngle(Z, c.nghieng * .8));
    const thanQ = QT().setFromAxisAngle(X, c.guc).premultiply(q1.setFromAxisAngle(Y, c.van * .45)).premultiply(q1.setFromAxisAngle(Z, -c.nghieng * .7));
    for (let i = 1; i < H.length; i++) if (i < DUIT || d.parent[i] >= 0 && i > 17 && this.treo(i) == HD) w[i].premultiply(thanQ);
    // ---- đầu: giữ thăng bằng khi thân gập, quay về phía đang nhìn; cổ xoay một phần
    let yy = 0, xx = buon ? .30 : tay == TAY.suy ? .06 : 0;
    const root = this.root;
    if (s.nhin && !buon) {
      root.updateMatrixWorld();
      this.khop();
      v1.copy(s.nhin);
      root.worldToLocal(v1).sub(vt[HD]);
      yy = kep(Math.atan2(v1.x, v1.z), -1.05, 1.05);
      xx = kep(-Math.atan2(v1.y - .15, Math.hypot(v1.x, v1.z)), -.5, .55);
    }
    const md = 1 - Math.exp(-dt * 8), q = this.dau;
    q.y += (yy - q.y) * md;
    q.x += (xx - q.x) * md;
    q.z += ((tay == TAY.suy ? .13 : buon ? -.07 : Math.sin(tg * .7) * .025 - c.nghieng * .6) - q.z) * md;
    const xoayDau = (i, k) => w[i].premultiply(q1.setFromAxisAngle(X, (s.nhin ? q.x : q.x - c.guc * .5) * k)).premultiply(q1.setFromAxisAngle(Y, q.y * k)).premultiply(q1.setFromAxisAngle(Z, q.z * k));
    if (s.nhin) for (const i of [NE, HD]) w[i].slerp(q2.identity(), .6); // đầu theo hướng nhìn, bỏ bớt độ nghiêng của thân
    xoayDau(NE, .45);
    xoayDau(HD, 1);
    for (let i = 18; i < H.length; i++) if (this.treo(i) == HD) xoayDau(i, 1);
    this.khop();
    // ---- chân: bàn chân đứng yên một chỗ, đầu gối tự gập theo hông
    for (const [n, k, ben] of [[DUIT, 'T', 1], [DUIP, 'P', -1]]) {
      const [z, y, kieng] = c[k], co = H[n + 2], g = kieng, dai = .085 * cao;
      v2.set(co.x * 1.12 + ben * .012, co.y + y + Math.max(0, Math.sin(Math.max(0, g))) * dai - .006, co.z + z + (ben > 0 ? .035 : -.045) + (1 - Math.cos(g)) * .05);
      const ban = QT().setFromAxisAngle(X, g).premultiply(q1.setFromAxisAngle(Y, ben > 0 ? .16 : -.38));
      this.gap(n, vt[n].clone(), v2.clone(), ban, V(ben * .22, 0, 1));
      w[n + 2].copy(ban);
    }
    // ---- tóc, tai, đuôi, đai: trễ theo gia tốc của đầu và hông
    v1.copy(vt[HD]).applyAxisAngle(Y, root.rotation.y).add(root.position);
    if (this.truocDau && dt > 0) {
      v2.subVectors(v1, this.truocDau).divideScalar(dt);
      const a = v2.clone().sub(this.vDau).applyAxisAngle(Y, -root.rotation.y);
      this.vDau.copy(v2);
      if (a.length() < 6) for (const L of this.lac) { L[1] = kep(L[1] + a.z * 1.5 + a.y * 1.1, -7, 7); L[3] = kep(L[3] - a.x * 1.9, -7, 7); }
    }
    (this.truocDau ??= V()).copy(v1);
    for (let i = 0; i < H.length; i++) {
      const p = d.parent[i];
      p < 0 ? bones[i].quaternion.copy(w[i]) : bones[i].quaternion.copy(w[p]).invert().multiply(w[i]);
    }
    // ---- quân cờ trong tay: mép quân nằm gọn trong nắm tay, mặt quân ngó ra trước; tung lên thì lật một vòng
    this.khop();
    const Q = this.qua;
    Q.quaternion.copy(w[TAYP]).multiply(hTay.invert()).multiply(this.qP);
    Q.position.copy(NAM).multiplyScalar(-d.banTo).applyQuaternion(Q.quaternion).add(vt[TAYP]).add(v1.set(0, CAM, 0).applyQuaternion(Q.quaternion));
    Q.position.y += tung;
    Q.position.z += tung * .6;
    Q.quaternion.multiply(q1.setFromAxisAngle(Y, Math.PI / 2)).multiply(q1.setFromAxisAngle(X, lat)); // xoay cho mặt quân ngó ra trước
    this.nong.copy(Q.position);
  }
  // xương mềm thứ i treo vào đầu hay hông
  treo(i) { while (i > 17) i = this.d.parent[i]; return i; }
}
