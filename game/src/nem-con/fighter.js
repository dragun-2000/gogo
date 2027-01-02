// Người chơi của màn ném còn: nạp lưới có xương (models/nem-con/*.model, do tools/nem-con-people làm ra), tạo dáng chạy, tụ lực, ném, bắt, dựng khiên, ra chiêu, bị loại.
// Xương trùng tên với anh hùng nên dùng lại động tác chạy. Trong khung nhân vật: z tới trước, x sang trái, y lên.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {quaCon} from './ball.js';
import {sonHoatHinh} from './toon.js';
import {NV} from './rules.js';
import ty from '../models/zodiac/mouse.model';
import suu from '../models/zodiac/ox.model';
import dan from '../models/zodiac/tiger.model';
import mao from '../models/zodiac/rabbit.model';
import thin from '../models/zodiac/dragon.model';
import ti from '../models/zodiac/snake.model';
import ngo from '../models/zodiac/horse.model';
import mui from '../models/zodiac/goat.model';
import than from '../models/zodiac/monkey.model';
import dau from '../models/zodiac/rooster.model';
import tuat from '../models/zodiac/dog.model';
import hoi from '../models/zodiac/pig.model';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), QT = () => new T.Quaternion();
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, em = x => (x = cl(x), x * x * (3 - 2 * x));
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

const doc = async (url, nho, net) => { // nho: con vật nhỏ, trên điện thoại ảnh chỉ cần nửa cỡ; net: giữ nguyên cỡ ảnh
  const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(0, true), goc = 4 + n;
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const mang = (C, k) => new C(b.slice(goc + h.khoi[k][0], goc + h.khoi[k][0] + h.khoi[k][1]));
  const anh = async k => {
    const im = await createImageBitmap(new Blob([mang(Uint8Array, k)], {type: 'image/webp'}), {
      premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(SUC && !net && {resizeWidth: (k == 'huong' ? 256 : 512) >> nho, resizeHeight: (k == 'huong' ? 256 : 512) >> nho, resizeQuality: 'high'})
    });
    const t = new T.Texture(im);
    t.flipY = false;
    t.anisotropy = SUC ? 2 : 16;
    if (k == 'map') t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return {h, mang, anh};
};

// dáng dựng cao 1,48 m; vào game phóng lên 1,73 m cho vừa cửa nhà, ô tô
const CO = 1.17, CO_XE = .78; // CO_XE: ngồi ô tô thu nhỏ lại cho đầu khỏi chọc nóc

export const napNguoi = async (url, mau, nho = false, net = false) => {
  const {h, mang, anh} = await doc(url, nho, net), g = new T.BufferGeometry();
  const dat = (k, a, n, c) => g.setAttribute(k, new T.BufferAttribute(a, n, c));
  dat('position', Float32Array.from(mang(Int16Array, 'p'), x => x / 16000 * CO), 3);
  dat('normal', mang(Int8Array, 'n'), 4, true); // số thứ tư bỏ không, cho thẳng hàng 4 byte
  dat('loai', mang(Uint8Array, 'c'), 4, true);
  dat('uv', mang(Uint16Array, 'u'), 2, true);
  dat('skinIndex', mang(Uint8Array, 'j'), 4);
  dat('skinWeight', mang(Uint8Array, 'w'), 4, true);
  g.setIndex(new T.BufferAttribute(mang(Uint16Array, 'i'), 1));
  const thua = new T.BufferGeometry(); // lưới thưa: chung đỉnh, ít tam giác
  for (const k in g.attributes) thua.setAttribute(k, g.attributes[k]);
  thua.setIndex(new T.BufferAttribute(mang(Uint16Array, 'i2'), 1));
  const anhMau = await anh('map'), anhHuong = await anh('huong');
  const dungM = () => { const m = sonHoatHinh(anhMau, mau, anhHuong, h.motMat); if (h.motMat) m.side = T.FrontSide; return m; }; // hình toàn khối kín: vẽ cả mặt trong thì lúc vải uốn sẽ lộ vệt đen
  const m = dungM();
  const heads = h.heads.map(p => V(...p).multiplyScalar(CO));
  return {g, thua, m, dungM, mem: h.mem || 0, quaTo: h.quaTo * CO, cao: h.heads[0][1] * CO / .93, // cao: chân dài bằng mấy phần người thật
    tayK: h.tayK * CO, vai: h.vaiY * CO, banTo: h.banTo * CO, heads, parent: h.parent, bones: h.bones, sung: QT().setFromRotationMatrix(new T.Matrix4().fromArray(h.sung)), tay: QT().setFromRotationMatrix(new T.Matrix4().fromArray(h.tay)),
    inv: heads.map(p => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z))};
};

// HEROES.motions là gói động tác chung của các anh hùng
// cac: chỉ nạp mấy con giáp này (Cờ X O, tic-tac-toe/); bỏ trống là cả mười hai. Ít người thì ảnh giữ nguyên cỡ trên mọi máy
export async function napNguoiNem(motions, cac) {
  const L = Object.fromEntries(await Promise.all(Object.entries({ty, suu, dan, mao, thin, ti, ngo, mui, than, dau, tuat, hoi}).filter(([k]) => !cac || cac.includes(k)).map(async ([k, url]) => [k, await napNguoi(url, '#3d9bff', false, !!cac)])));
  const c = motions.clip.run, b = Uint8Array.from(atob(c.q), k => k.charCodeAt(0));
  const run = {n: c.n, y: c.y, q: Float32Array.from(new Int16Array(b.buffer), x => x / 32767)};
  return {...L, qua: {xanh: quaCon('xanh'), do: quaCon('do')}, run, thuTu: motions.bones};
}
// Hình theo con giáp của nhân vật. Áo không có màu đội nên viền sáng quanh người tô màu đội (toMau), dưới chân có vòng màu đội (index.js)
export const dangNguoi = r => NV[r.nv].giap;
const VIEN = {xanh: '#3d9bff', do: '#ff6a26'};

const HIP = 0, SP = 1, NE = 2, HD = 3, CHAN = [12, 13, 14, 15, 16, 17];
const q0 = QT(), q1 = QT(), q2 = QT(), qh = QT(), v0 = V(), v1 = V(), v2 = V(), v3 = V(), m0 = new T.Matrix4();
// dáng tay ghi theo người cao như thật; người hoạt hình tay ngắn hơn nên thu lại quanh vai
const VAI = V(.205, 1.432, -.005);
const NEN = QT().setFromRotationMatrix(new T.Matrix4().makeBasis(Z, Y, V(-1, 0, 0))); // bàn tay duỗi thẳng tới trước

/* Dáng tay, trong khung ngực: chỗ bàn tay [x, y, z], ngẩng (0: cẳng tay chỉ tới trước, 1.57: chỉ lên trời), xoay vào trong.
   P: tay phải (cầm còn), T: tay trái */
const DANG = {
  nghi: {P: [-.25, 1.12, .25, .45, .15], T: [.285, .845, .05, -1.38, -.12], than: -.12},
  tu: {P: [-.40, 1.70, -.14, 1.85, 0], T: [.15, 1.42, .47, .55, -.2], than: -.62},
  vung: {P: [-.20, 1.62, .40, .75, .1], T: [.33, 1.18, .05, .1, 0], than: .30},
  nem: {P: [.04, 1.16, .47, -.75, .5], T: [.36, 1.12, -.10, 0, 0], than: .52},
  khien: {P: [-.10, 1.30, .42, 1.15, .3], T: [.11, 1.42, .46, 1.25, -.3], than: -.05},
  gio: {P: [-.46, 1.55, -.22, 1.5, -.2], T: [.12, 1.44, .48, .5, -.2], than: -.8},
  phao: {P: [-.36, 1.78, -.12, 1.8, 0], T: [.20, 1.50, .42, .9, -.2], than: -.6},
  doi: {P: [-.48, 1.22, -.10, .4, -.3], T: [.18, 1.34, .44, .4, -.2], than: -.75},
  sen: {P: [-.12, 1.12, .36, .9, .4], T: [.12, 1.12, .36, .9, -.4], than: 0},
  // chiêu không có dáng riêng thì mượn dáng gần giống (THAY)
  mua: {P: [-.24, 1.92, .04, 1.65, 0], T: [.24, 1.92, .04, 1.65, 0], than: 0},
  lay: {P: [-.23, .97, .10, -.7, .1], T: [.22, 1.20, .30, .6, -.3], than: -.05},
  mung: {P: [-.36, 1.86, .06, 1.6, 0], T: [.36, 1.84, .06, 1.6, 0], than: 0}
};
const THAY = {trong: 'mua', sao: 'mua', long: 'sen', dup: 'sen', phi: 'sen', sua: 'sen', giu: 'sen', mam: 'sen', song: 'phao', lua: 'phao', chum: 'doi', keo: 'doi', vo: 'doi', ...Object.fromEntries(Object.values(NV).map(v => [v.chieu[2].k, 'mua']))}; // gọi linh thú: giơ hai tay
// nhìn từ trong mắt: tay đưa lên cao và ra trước hơn cho lọt vào khung hình
const DANG_MAT = {
  nghi: {P: [-.25, 1.30, .50, .75, .25], T: [.27, 1.30, .46, .55, -.35], than: 0},
  tu: {P: [-.30, 1.53, .30, 1.35, .05], T: [.17, 1.42, .50, .75, -.3], than: -.12},
  vung: {P: [-.16, 1.58, .50, .75, .2], T: [.30, 1.22, .30, .3, 0], than: .05},
  nem: {P: [.03, 1.36, .54, -.2, .5], T: [.32, 1.16, .20, 0, 0], than: .1},
  khien: {P: [-.16, 1.38, .44, 1.1, .3], T: [.16, 1.40, .46, 1.1, -.3], than: 0},
  lay: {P: [-.24, 1.10, .28, -.3, .1], T: [.26, 1.30, .40, .6, -.3], than: 0}
};

export class NguoiNem {
  constructor(kho, ai, doi) { // ai: con giáp; cả trận mỗi con một người nên vật liệu tô thẳng màu đội
    const d = kho[ai];
    if (doi) d.m.userData.vien.value.set(VIEN[doi]);
    Object.assign(this, {kho, d, ai, root: new T.Group(), pha: Math.random() * 9, di: 0, xoayChan: 0, than: -.12, tP: V(-.27, 1.19, .27), tT: V(.25, 1.12, .25), qP: QT(), qT: QT(), quay: 0, xuong: 0});
    this.bones = d.heads.map((h, i) => {
      const b = new T.Bone(), p = d.parent[i];
      b.position.copy(h);
      if (p >= 0) b.position.sub(d.heads[p]);
      return b;
    });
    this.bones.forEach((b, i) => (d.parent[i] < 0 ? this.root : this.bones[d.parent[i]]).add(b));
    const mesh = this.mesh = new T.SkinnedMesh(d.g, d.m);
    mesh.frustumCulled = false;
    this.root.add(mesh);
    mesh.bind(new T.Skeleton(this.bones, d.inv), new T.Matrix4());
    this.thua(SUC);
    this.lac = Array.from({length: d.mem}, () => [0, 0, 0, 0]); // xương mềm: góc trước sau, vận tốc, góc ngang, vận tốc
    this.w = d.heads.map(QT);
    const c = kho.qua[doi || 'xanh'];
    this.qua = new T.Mesh(c.g, c.m); // quả còn trên tay
    this.qua.frustumCulled = false;
    this.root.add(this.qua);
    this.nong = V(); // chỗ quả còn, trong khung nhân vật
  }
  // đứng xa thì vẽ lưới thưa
  thua(co) {
    const g = co ? this.d.thua : this.d.g;
    if (this.mesh.geometry != g) this.mesh.geometry = g;
  }
  /* s: {dt, vx, vz: vận tốc trong khung nhân vật (z tới trước), pitch, h: cao khỏi đất, luc 0..1 đang tụ, giat 1 vừa ném .. 0 xong, nap 0..1 hoặc -1 đang lấy còn,
     khien > 0 đang dựng khiên, da: tên chiêu đang lấy đà hoặc null, chet: số giây từ lúc bị loại hoặc -1, dan: số còn, cui 0..1, mung: ăn mừng,
     mat: nhìn từ trong mắt, ngoi: đang ngồi xe (số: góc duỗi ống chân), xoay: hướng xe so với hướng nhìn, lai: [cao, trước] của vô lăng nếu đang lái} */
  dang(s) {
    const {d, w, bones, kho: {run, thuTu}} = this, H = d.heads, dt = Math.min(.1, s.dt), k = 1 - Math.exp(-dt * 12), cui = s.cui || 0;
    const v = Math.hypot(s.vx, s.vz), chay = this.di += ((v > .3 ? cl(v / 3.2) : 0) - this.di) * k;
    // tay đang làm gì
    const BO = s.mat ? DANG_MAT : DANG, L = n => BO[n] || BO[THAY[n]] || BO.tu;
    let D = L('nghi'), nhanh = 13;
    if (s.rieng) { D = s.rieng; nhanh = D.nhanh || 13; } // dáng do nơi gọi đưa vào (tic-tac-toe/acting.js)
    else if (s.mung) D = DANG.mung;
    else if (s.giat > .62) { D = L('vung'); nhanh = 45; }
    else if (s.giat > .12) { D = L('nem'); nhanh = 26; }
    else if (s.khien > 0) { D = L('khien'); nhanh = 20; }
    else if (s.da) { D = L(s.da); nhanh = 22; }
    else if (s.nap >= 0 && s.nap < .7) D = L('lay');
    else if (s.luc > 0) { D = L('tu'); nhanh = 16; }
    const kt = 1 - Math.exp(-dt * nhanh);
    this.than += (((s.lai ? 0 : D.than) - this.than)) * kt;
    const than = this.than;
    // chân quay theo hướng đi; đi lùi thì chạy ngược động tác
    let a = v > .3 ? Math.atan2(s.vx, s.vz) : 0, lui = 1;
    if (Math.abs(a) > 1.9) {
      a -= Math.sign(a) * Math.PI;
      lui = -1;
    }
    this.xoayChan += (a - this.xoayChan) * k;
    this.pha += lui * v * dt / (3.3 * Math.sqrt(d.cao)) * run.n;
    const f = ((this.pha % run.n) + run.n) % run.n, i0 = Math.floor(f), i1 = (i0 + 1) % run.n, u = f - i0;
    const lay = (n, ra) => {
      const i = thuTu.indexOf(d.bones[n]);
      return ra.fromArray(run.q, (i0 * 18 + i) * 4).slerp(q1.fromArray(run.q, (i1 * 18 + i) * 4), u);
    };
    const quay = q0.setFromAxisAngle(Y, this.xoayChan).clone();
    for (const n of [HIP, ...CHAN]) {
      const trai = n < 15, dung = q2;
      if (n == HIP) dung.setFromAxisAngle(Y, than * .45);
      else {
        const doan = n % 3; // 0 đùi, 1 ống, 2 bàn
        const goc = doan == 0 ? (trai ? -.26 : .08) - cui * .75 : doan == 1 ? (trai ? .16 : .26) + cui * .85 : 0;
        dung.setFromAxisAngle(X, goc).premultiply(q1.setFromAxisAngle(Z, trai ? .09 : -.11)).premultiply(q1.setFromAxisAngle(Y, trai ? .05 : -.55));
      }
      lay(n, qh).premultiply(quay);
      w[n].copy(dung).slerp(qh, chay);
      if (s.h > .03 && n != HIP) { // đang nhảy: co chân
        const doan = n % 3;
        w[n].slerp(q1.setFromAxisAngle(X, doan == 0 ? (trai ? -.9 : -.2) : doan == 1 ? (trai ? .7 : 1.0) : .4), .75);
      }
    }
    if (s.ngoi)
      for (const n of CHAN) { // ngồi ghế: đùi nằm ngang, ống chân thả xuống
        const doan = n % 3, trai = n < 15;
        w[n].setFromAxisAngle(X, doan == 0 ? -1.42 : doan == 1 ? s.ngoi === true ? -.12 : s.ngoi : 0).premultiply(q1.setFromAxisAngle(Y, (trai ? .12 : -.12) + (s.xoay || 0)));
      }
    w[HIP].slerp(q1.setFromAxisAngle(Y, than * .5 + this.xoayChan * .4), .55);
    const y = run.y[i0] * (1 - u) + run.y[i1] * u, hong = bones[HIP].position.copy(H[HIP]);
    hong.y += (chay * y * .8 - (1 - chay) * (.026 + cui * .20) - chay * .01) * d.cao - (s.ngoi ? H[HIP].y - .46 / CO_XE : 0);
    this.root.scale.setScalar(s.ngoi ? CO_XE : 1);
    // thân, đầu: tụ lực thì ngả ra sau, ném thì đổ người tới trước
    const tho = Math.sin((this.tho = (this.tho || this.pha) + dt * 1.8)) * .012;
    this.do = (this.do || 0) + ((s.giat > .12 ? .24 : s.luc > 0 || s.da ? -.12 * Math.max(s.luc || 0, s.da ? 1 : 0) : 0) - (this.do || 0)) * kt;
    q2.setFromAxisAngle(X, -s.pitch * .55 + .06 + .10 * chay + tho + (s.mat ? 0 : this.do));
    w[SP].setFromAxisAngle(Y, than).premultiply(q2);
    w[NE].setFromAxisAngle(X, -s.pitch * .75 + .04);
    w[HD].setFromAxisAngle(X, -s.pitch * .92 + .02).multiply(q1.setFromAxisAngle(Z, Math.sin(this.tho * .5) * .03));
    const pSp = v3.copy(H[SP]).sub(H[HIP]).applyQuaternion(w[HIP]).add(hong).clone();
    // hai tay: chỗ bàn tay theo hướng nhìn (không vặn theo ngực), trượt dần sang dáng mới
    const nhip = Math.sin(f / run.n * 6.283) * chay * (D == BO.nghi ? 1 : .2) * (s.mat ? .02 : .13);
    const dat = (t, q, P, dau) => {
      const S_ = H[dau > 0 ? 9 : 5], e = v1.set((P[0] + dau * VAI.x) * d.tayK + S_.x, (P[1] - VAI.y) * d.tayK + S_.y - H[SP].y, P[2] * d.tayK + dau * nhip).applyAxisAngle(X, -s.pitch * .8);
      for (let k = 0; k < 5; k++) { // đầu to, tay ngắn: đưa tay ra ngoài đầu mà vẫn trong tầm với
        v2.set(0, H[HD].y + .26 * CO - H[SP].y, 0);
        const xa = v3.subVectors(e, v2).length(), n = dau > 0 ? 9 : 5, voi = H[n].distanceTo(H[n + 1]) + H[n + 1].distanceTo(H[n + 2]);
        if (xa < .40 * CO) e.copy(v2).addScaledVector(v3.set(v3.x - dau * .14, v3.y, v3.z + .12).normalize(), .40 * CO);
        v2.set(S_.x, S_.y - H[SP].y, S_.z);
        if (v3.subVectors(e, v2).length() > voi) e.copy(v2).addScaledVector(v3.normalize(), voi);
      }
      t.lerp(e, kt);
      q.slerp(q2.setFromAxisAngle(Y, P[4]).multiply(q1.setFromAxisAngle(X, -P[3] - s.pitch * .8)).multiply(NEN), kt);
    };
    dat(this.tP, this.qP, D.P, 1);
    dat(this.tT, this.qT, D.T, -1);
    const pP = this.tP.clone().add(pSp), pT = this.tT.clone().add(pSp);
    const coP = v2.set(-.062, -.012, .036).multiplyScalar(d.banTo).applyQuaternion(this.qP).add(pP).clone(), coT = v2.set(-.075, .006, 0).multiplyScalar(d.banTo).applyQuaternion(this.qT).add(pT).clone();
    const xP = QT().copy(this.qP).multiply(q1.copy(d.sung).invert()), xT = QT().copy(this.qT).multiply(q1.copy(d.tay).invert());
    if (s.lai) { // hai tay đặt lên vô lăng
      coP.set(-.16, s.lai[0], s.lai[1]).divideScalar(CO_XE);
      coT.set(.16, s.lai[0], s.lai[1]).divideScalar(CO_XE);
      xP.setFromAxisAngle(X, -.35).multiply(NEN).multiply(q1.copy(d.sung).invert());
      xT.setFromAxisAngle(X, -.35).multiply(NEN).multiply(q1.copy(d.tay).invert());
    }
    const vaiCao = pSp.y + H[9].y - H[SP].y, xoe = p => .32 + .5 * cl((p.y - vaiCao + .42) / .4);
    const o = p => p.sub(H[SP]).applyQuaternion(w[SP]).add(pSp);
    this.gap(9, o(V().copy(H[9])), coP, xP, V(-xoe(pP), -.8, -.45)); // tay thấp thì khép khuỷu, giơ cao mới xòe
    this.gap(5, o(V().copy(H[5])), coT, xT, V(xoe(pT), -.8, -.45));
    w[4].copy(w[SP]);
    w[8].copy(w[SP]);
    // quả còn: đứng yên thì nằm trên nắm tay; tụ lực thì cầm cuống quay tròn, càng đầy càng nhanh
    const Q = this.qua, tu = s.luc > 0 && s.giat <= .12;
    Q.visible = !s.lai && !(s.khien > 0) && s.dan > 0 && s.giat <= .12 && !(s.nap >= 0 && s.nap < .7) && s.chet < 0 && !s.mung && THAY[s.da] != 'sen' && s.da != 'sen' && THAY[s.da] != 'mua';
    Q.scale.setScalar((s.mat ? .72 : 1) * d.quaTo); // sát mắt thì quả còn thu nhỏ cho khỏi che đường
    this.quay += dt * (tu ? 9 + 13 * s.luc : 0);
    this.xuong += ((tu ? 1 : 0) - this.xuong) * kt;
    const r_ = .30 * d.quaTo * this.xuong * (s.mat ? .55 : 1);
    v1.set(0, (s.mat ? .078 : .098) * d.quaTo, 0).applyQuaternion(this.qP).multiplyScalar(1 - this.xuong);
    v0.set(s.mat ? .25 : -.12, Math.cos(this.quay), Math.sin(this.quay)).normalize();
    Q.position.copy(pP).add(v1).addScaledVector(v0, r_);
    Q.quaternion.copy(this.qP).slerp(q1.setFromUnitVectors(Y, v0), this.xuong);
    this.nong.copy(Q.position);
    // bị loại: khuỵu xuống rồi nằm nghiêng, chiếc đèn trời bay lên do effects.js vẽ
    const r = this.root;
    r.rotation.order = 'YXZ';
    if (s.chet >= 0) {
      const e = em(s.chet / .7);
      r.rotation.x = -1.50 * e;
      r.position.y += .13 * e;
      for (const [n, g] of [[12, -.35], [13, .5], [15, -.75], [16, 1.1]]) w[n].slerp(q1.setFromAxisAngle(X, g), e);
      w[9].slerp(q1.setFromAxisAngle(Z, -.5), e);
      w[10].slerp(q1.setFromAxisAngle(Z, -.3), e);
      w[5].slerp(q1.setFromAxisAngle(Z, .6), e);
      w[6].slerp(q1.setFromAxisAngle(Z, .2), e);
    } else r.rotation.x = 0;
    // tóc đuôi ngựa và dải đai: đung đưa trễ theo bước chạy
    for (let i = 0; i < d.mem; i++) {
      const L = this.lac[i], n = 18 + i, dai = d.parent[n] == HIP, sau = dai ? 0 : i, nhun_ = Math.sin(f / run.n * 12.566 - sau * .9) * chay, dung = s.chet >= 0 ? 0 : 1;
      const mx = dai ? -.30 * chay + nhun_ * .22 : (cl(s.vz * .085, -.03, .6) + nhun_ * .13 + (s.h > .05 ? -.5 : 0)) * (.5 + sau * .35), mz = cl(-s.vx * .07 + Math.sin(f / run.n * 6.283 - sau * .7) * chay * .16 + Math.sin(this.tho * .8 - sau) * .03, -.5, .5) * (dai ? .8 : .5 + sau * .4);
      for (let j = 0, e = dt / 3; j < 3; j++) {
        L[1] += ((mx * dung - L[0]) * 90 - L[1] * 11) * e;
        L[0] += L[1] * e;
        L[3] += ((mz * dung - L[2]) * 90 - L[3] * 11) * e;
        L[2] += L[3] * e;
      }
      w[n].setFromAxisAngle(X, L[0]).multiply(q1.setFromAxisAngle(Z, L[2])).multiply(w[dai ? HIP : HD]);
    }
    for (let i = 0; i < d.heads.length; i++) {
      const p = d.parent[i];
      p < 0 ? bones[i].quaternion.copy(w[i]) : bones[i].quaternion.copy(w[p]).invert().multiply(w[i]);
    }
  }
  // gập tay: vai -> cổ tay, khuỷu ngả về phía `cuc`; n là xương bắp tay
  gap(n, vai, co, qBan, cuc) {
    const {d, w} = this, H = d.heads, l1 = H[n].distanceTo(H[n + 1]), l2 = H[n + 1].distanceTo(H[n + 2]);
    const u = V().subVectors(co, vai), L = cl(u.length(), .08, (l1 + l2) * .998);
    u.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / 2 / L, h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    cuc.addScaledVector(u, -cuc.dot(u)).normalize();
    const kh = V().copy(vai).addScaledVector(u, x).addScaledVector(cuc, h), dich = V().copy(vai).addScaledVector(u, L);
    const A = V().subVectors(H[n + 1], H[n]).normalize();
    w[n].setFromUnitVectors(A, v3.subVectors(kh, vai).normalize());
    // cẳng tay: xoay nửa vòng theo bàn tay cho cổ tay không bị vặn
    const s = w[n + 1].copy(w[n]);
    s.premultiply(q1.setFromUnitVectors(v0.copy(A).applyQuaternion(w[n]), v3.subVectors(dich, kh).normalize()));
    qh.copy(s).invert().multiply(qBan);
    const t = qh.x * A.x + qh.y * A.y + qh.z * A.z, xoan = 2 * Math.atan2(t, qh.w);
    s.multiply(q1.setFromAxisAngle(A, Math.atan2(Math.sin(xoan), Math.cos(xoan)) * .55));
    w[n + 2].copy(qBan);
  }
  bo() {
    this.root.removeFromParent();
    this.mesh.skeleton.dispose();
  }
}
