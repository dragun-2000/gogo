// Nhân vật bắn súng: nạp lưới có xương và vũ khí (models/fighters/*.model), tạo dáng cầm súng, chạy, thay đạn, ném, ngã.
// Tệp .model do fighters/code/pack.js ở nhánh nguon-hinh làm ra. Xương trùng tên với anh hùng nên dùng lại động tác chạy.
// Trục của vũ khí: x tới nòng, y lên, z sang phải. Trong khung nhân vật: z tới trước, x sang trái.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import csURL from '../models/fighters/police.model';
import tromURL from '../models/fighters/thief.model';
import sungURL from '../models/fighters/weapons.model';
import {NAM, themSung} from './gun-models.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), QT = () => new T.Quaternion();
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, em = x => (x = cl(x), x * x * (3 - 2 * x));
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

// Chỗ nắm trên từng món: tay phải, tay trái, đầu nòng; chỗ đeo khi không cầm
export const MON = {
  'canh-sat': {
    dai: {p: [.252, -.105], t: [.522, -.040], nong: [.99, 0]},
    ngan: {p: [.022, -.078], t: [.045, -.118], nong: [.21, .004]},
    lung: {o: [-.17, 1.50, -.215], x: [.60, -.80, -.02], y: [.80, .60, 0]},
    dui: {o: [-.212, .875, .005]},
    hong: {o: [.182, .955, .060], x: [0, 0, 1], y: [.12, 1, 0]}
  },
  'ke-trom': {
    dai: {p: [.270, -.096], t: [.560, -.052], nong: [.99, 0]},
    ngan: {p: [.024, -.088], t: [.045, -.128], nong: [.28, .007]},
    lung: {o: [-.19, 1.52, -.205], x: [.60, -.80, -.02], y: [.80, .60, 0]},
    dui: {o: [-.205, .955, .010]},
    hong: {o: [.205, .935, -.03], x: [0, 0, 1], y: [1, .10, 0]}
  }
};

const doc = async url => {
  const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(0, true), goc = 4 + n;
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const mang = (C, k) => new C(b.slice(goc + h.khoi[k][0], goc + h.khoi[k][0] + h.khoi[k][1]));
  const anh = async (k, mau, lat) => {
    const im = await createImageBitmap(new Blob([mang(Uint8Array, k)], {type: 'image/webp'}), {
      premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: lat ? 'flipY' : 'none',
      ...(SUC && k != 'orm' && {resizeWidth: 512, resizeHeight: 512, resizeQuality: 'high'})
    });
    const t = new T.Texture(im);
    t.flipY = false;
    t.anisotropy = SUC ? 2 : 16;
    if (mau) t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return {h, mang, anh};
};

// viền sáng màu đội quanh người: nhận ra bạn và địch từ xa
const vien = (m, mau) => {
  const c = {value: new T.Color(mau)};
  m.onBeforeCompile = s => {
    s.uniforms.uVien = c;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uVien;')
      .replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight * 1.25 + diffuseColor.rgb * .45 + uVien * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6) * .34;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'vien';
  return m;
};

const napNguoi = async (url, mau) => {
  const {h, mang, anh} = await doc(url), g = new T.BufferGeometry();
  const dat = (k, a, n, c) => g.setAttribute(k, new T.BufferAttribute(a, n, c));
  dat('position', Float32Array.from(mang(Int16Array, 'p'), x => x / 16000), 3);
  dat('normal', mang(Int8Array, 'n'), 3, true);
  dat('uv', mang(Uint16Array, 'u'), 2, true);
  dat('skinIndex', mang(Uint8Array, 'j'), 4);
  dat('skinWeight', mang(Uint8Array, 'w'), 4, true);
  g.setIndex(new T.BufferAttribute(mang(Uint16Array, 'i'), 1));
  // điện thoại: bỏ ảnh nếp áo và độ nhám, chỉ giữ ảnh màu
  const [map, normalMap, orm] = await Promise.all([anh('map', 1), SUC ? null : anh('nor'), SUC ? null : anh('orm')]);
  const m = vien(new T.MeshStandardMaterial({map, normalMap, roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: orm ? 1 : .75, metalness: orm ? 1 : 0}), mau);
  const heads = h.heads.map(p => V(...p));
  return {g, m, heads, parent: h.parent, bones: h.bones, gc: h.gc, hx: h.hx, duoi: h.duoi,
    sung: QT().setFromRotationMatrix(new T.Matrix4().fromArray(h.sung)), tay: QT().setFromRotationMatrix(new T.Matrix4().fromArray(h.tay)),
    inv: heads.map(p => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z))};
};

const napSung = async () => {
  const {h, mang, anh} = await doc(sungURL), map = await anh('map', 1, 1), ra = {};
  const m = new T.MeshStandardMaterial({map, vertexColors: true, roughness: 1, metalness: 1, alphaTest: .35, side: T.DoubleSide});
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec4 rm;varying vec3 vRm;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRm=rm.xyz;');
    s.fragmentShader = 'varying vec3 vRm;\n' + s.fragmentShader
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor.rgb*vColor.rgb;') // màu đỉnh lưu dạng căn bậc hai
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRm.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRm.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vRm.z*1.6;');
  };
  m.customProgramCacheKey = () => 'sung';
  for (const k in h.mon) {
    const g = new T.BufferGeometry(), dat = (t, C, d, n, c) => g.setAttribute(t, new T.BufferAttribute(mang(C, k + '.' + d), n, c));
    g.setAttribute('position', new T.BufferAttribute(Float32Array.from(mang(Int16Array, k + '.p'), x => x / 30000), 3));
    dat('normal', Int8Array, 'n', 4, true);
    dat('uv', Uint16Array, 'u', 2, true);
    dat('color', Uint8Array, 'c', 4, true);
    dat('rm', Uint8Array, 'r', 4, true);
    g.setIndex(new T.BufferAttribute(mang(Uint16Array, k + '.i'), 1));
    ra[k] = g;
  }
  themSung(ra);
  return {g: ra, m};
};

// HEROES.motions là gói động tác chung của các anh hùng
export async function napDauSi(motions) {
  const [cs, trom, sung] = await Promise.all([napNguoi(csURL, '#3d7bff'), napNguoi(tromURL, '#ff5a26'), napSung()]);
  const c = motions.clip.run, b = Uint8Array.from(atob(c.q), k => k.charCodeAt(0));
  const run = {n: c.n, y: c.y, q: Float32Array.from(new Int16Array(b.buffer), x => x / 32767)};
  return {'canh-sat': cs, 'ke-trom': trom, sung, run, thuTu: motions.bones};
}

const HIP = 0, SP = 1, NE = 2, HD = 3, CHAN = [12, 13, 14, 15, 16, 17];
const q0 = QT(), q1 = QT(), q2 = QT(), qh = QT(), v0 = V(), v1 = V(), v2 = V(), v3 = V(), m0 = new T.Matrix4(), g1 = V();
const truc = (x, y, q) => { // góc xoay từ hai trục x, y
  v0.copy(x).normalize();
  v1.copy(y).addScaledVector(v0, -y.dot(v0)).normalize();
  v2.crossVectors(v0, v1);
  return q.setFromRotationMatrix(m0.makeBasis(v0, v1, v2));
};

export class DauSi {
  constructor(kho, loai, {lod = 0} = {}) {
    const d = kho[loai];
    Object.assign(this, {kho, d, loai, mon: MON[loai], root: new T.Group(), pha: Math.random() * 9, di: 0, huongDi: 0, xoayChan: 0});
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
    this.w = d.heads.map(QT);
    this.vk = {};
    for (const k of ['dai', 'ngan', 'bom']) {
      const s = this.vk[k] = new T.Mesh(kho.sung.g[loai + '-' + k], kho.sung.m);
      s.frustumCulled = false;
      this.root.add(s);
    }
    this.nong = V(); // đầu nòng, toạ độ trong khung nhân vật
    this.cam = '';
    this.dai = 0; // 0 cầm súng lục, 1 cầm súng dài (đổi dần)
  }
  // đeo món k vào xương b tại chỗ q
  deo(k, b, q) {
    const s = this.vk[k];
    this.bones[b].add(s);
    s.position.set(...q.o).sub(this.d.heads[b]);
    truc(v3.set(...(q.x || [0, -1, 0])), g1.set(...(q.y || [0, 0, 1])), s.quaternion);
  }
  sungDai(s) { // đang mang khẩu dài nào: súng của đội, hoặc khẩu nhặt được
    if (this.khau == s) return;
    this.khau = s;
    this.vk.dai.geometry = this.kho.sung.g[s + '-dai'];
    this.mon = {...MON[this.loai], dai: NAM[s] || MON[s].dai};
  }
  chon(k) { // cầm món nào: dai, ngan
    if (this.cam == k) return;
    this.cam = k;
    this.deo('dai', SP, this.mon.lung);
    this.deo('ngan', 15, this.mon.dui);
    if (!this.tayBom) this.deo('bom', HIP, this.mon.hong);
    this.root.add(this.vk[k]);
  }
  /* s: {dt, vx, vz: vận tốc trong khung nhân vật (z tới trước), pitch, h: đang ở trên không, giat 0..1, nap 0..1 hoặc -1,
     nem 0..1 hoặc -1, chet: số giây từ lúc ngã hoặc -1, bom: còn bom đeo không, cui 0..1,
     ngoi: đang ngồi trên xe (số: góc duỗi ống chân, cho xe sàn thấp), xoay: hướng xe so với hướng nhìn (chân ở yên theo xe, chỉ thân quay), lai: [cao, trước] của vô lăng nếu đang lái} */
  dang(s) {
    const {d, w, bones, kho: {run, thuTu}, mon} = this, H = d.heads, dt = Math.min(.1, s.dt), k = 1 - Math.exp(-dt * 12);
    const v = Math.hypot(s.vx, s.vz), chay = this.di += ((v > .3 ? cl(v / 3.2) : 0) - this.di) * k;
    this.dai += ((this.cam == 'dai' ? 1 : 0) - this.dai) * k;
    // chân quay theo hướng đi; đi lùi thì chạy ngược động tác
    let a = v > .3 ? Math.atan2(s.vx, s.vz) : 0, lui = 1;
    if (Math.abs(a) > 1.9) {
      a -= Math.sign(a) * Math.PI;
      lui = -1;
    }
    this.xoayChan += (a - this.xoayChan) * k;
    this.pha += lui * v * dt / 3.6 * run.n;
    const f = ((this.pha % run.n) + run.n) % run.n, i0 = Math.floor(f), i1 = (i0 + 1) % run.n, u = f - i0;
    const lay = (n, ra) => {
      const i = thuTu.indexOf(d.bones[n]);
      return ra.fromArray(run.q, (i0 * 18 + i) * 4).slerp(q1.fromArray(run.q, (i1 * 18 + i) * 4), u);
    };
    const quay = q0.setFromAxisAngle(Y, this.xoayChan).clone(), dai = this.dai, cui = s.cui || 0;
    // chân
    const than = s.lai ? 0 : -.30 - .32 * dai; // xoay vai trái tới trước cho với tới ốp súng
    for (const n of [HIP, ...CHAN]) {
      const trai = n < 15, dung = q2;
      if (n == HIP) dung.setFromAxisAngle(Y, than * .55);
      else {
        const doan = n % 3; // 0 đùi, 1 ống, 2 bàn
        const goc = doan == 0 ? (trai ? -.30 : .06) - cui * .75 : doan == 1 ? (trai ? .16 : .30) + cui * .85 : 0;
        dung.setFromAxisAngle(X, goc).premultiply(q1.setFromAxisAngle(Z, trai ? .10 : -.12)).premultiply(q1.setFromAxisAngle(Y, trai ? .05 : -.6));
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
    hong.y += chay * y * .9 - (1 - chay) * (.030 + cui * .23) - chay * .01 - (s.ngoi ? .39 : 0);
    // thân, đầu
    const tho = Math.sin((this.tho = (this.tho || this.pha) + dt * 1.8)) * .010;
    q2.setFromAxisAngle(X, -s.pitch * .62 + .10 + .09 * chay + tho - s.giat * .05);
    w[SP].setFromAxisAngle(Y, than).premultiply(q2);
    w[NE].setFromAxisAngle(X, -s.pitch * .75 + .06).multiply(q1.setFromAxisAngle(Y, -.06 * dai));
    w[HD].setFromAxisAngle(X, -s.pitch * .92 + .05).multiply(q1.setFromAxisAngle(Y, -.05 * dai)).multiply(q1.setFromAxisAngle(Z, -.10 * dai));
    // vị trí xương sống, vai trong khung nhân vật
    const pSp = v3.copy(H[SP]).sub(H[HIP]).applyQuaternion(w[HIP]).add(hong).clone();
    const o = p => p.sub(H[SP]).applyQuaternion(w[SP]).add(pSp);
    const nap = s.nap >= 0 ? Math.sin(cl(s.nap) * Math.PI) : 0, nem = s.nem >= 0 ? s.nem : -1;
    // súng: hướng ngắm, gốc ở hõm vai phải (súng dài) hoặc trước mặt (súng lục)
    const cp = Math.cos(s.pitch), sp = Math.sin(s.pitch), q = mon[this.cam], S = this.vk[this.cam];
    const ngam = V(.0, sp, cp), len = V(0, cp, -sp);
    const goc = o(V(-.118, 1.392, .118)).lerp(V(-.045, 1.46 + sp * .28 - cui * .23 + (hong.y - H[HIP].y + .03) * .7, .40 * cp).addScaledVector(ngam, 0), 1 - dai);
    goc.addScaledVector(ngam, -s.giat * (.030 + .02 * (1 - dai)));
    if (nap) {
      len.applyAxisAngle(ngam, .55 * nap);
      ngam.y += .22 * nap;
      goc.y -= .035 * nap;
    }
    if (s.giat) ngam.y += s.giat * .035 * (2 - dai);
    truc(ngam, len, S.quaternion);
    S.position.copy(goc);
    this.nong.set(q.nong[0], q.nong[1], 0).applyQuaternion(S.quaternion).add(goc);
    // tay: đặt cổ tay đúng chỗ nắm rồi gập khuỷu
    const qs = S.quaternion, chon = (px, py) => v3.set(px, py, 0).applyQuaternion(qs).add(goc).clone();
    const coP = chon(q.p[0], q.p[1]).add(v3.set(-.062, -.012, .036).applyQuaternion(qs));
    const qP = QT().copy(qs).multiply(q1.copy(d.sung).invert());
    const qT = QT().copy(qs), coT = chon(q.t[0], q.t[1]);
    if (this.cam == 'ngan') qT.multiply(q1.setFromAxisAngle(Y, .5));
    coT.add(v3.set(-.035, -.052, -.045).applyQuaternion(qT));
    qT.multiply(q1.copy(d.tay).invert());
    if (nap) coT.lerp(o(V(.10, 1.10, .20)), em(nap * 1.2) * .9);
    if (nem >= 0) { // vung tay ném qua đầu
      const e = em(nem / .45), r = em((nem - .45) / .3), h = em((nem - .75) / .25);
      const sau = o(V(-.36, 1.68, -.20)), toi = o(V(-.20, 1.62, .46));
      sau.lerp(toi, r);
      coP.lerp(sau, e * (1 - h));
      qP.slerp(q2.setFromAxisAngle(X, -1.9 + 1.7 * r).multiply(q1.setFromAxisAngle(Z, .7)), e * (1 - h));
      S.position.lerp(o(V(-.10, 1.25, .16)), e * (1 - h));
    }
    if (s.lai) { // hai tay đặt lên vô lăng, súng cất đi
      coP.set(-.16, s.lai[0], s.lai[1]);
      coT.set(.16, s.lai[0], s.lai[1]);
      qP.setFromAxisAngle(X, -.5).multiply(q1.copy(d.tay).invert());
      qT.copy(qP);
    }
    S.visible = !s.lai;
    this.gap(9, o(V().copy(H[9])), coP, qP, V(-.75, -1, -.25));
    this.gap(5, o(V().copy(H[5])), coT, qT, V(.55, -1, -.10));
    w[4].copy(w[SP]);
    w[8].copy(w[SP]);
    // bom trên tay lúc ném
    const cam = nem >= 0 && nem < .62;
    if (cam != !!this.tayBom) {
      this.tayBom = cam;
      if (cam) this.root.add(this.vk.bom);
      else this.deo('bom', HIP, mon.hong);
    }
    if (cam) {
      this.vk.bom.position.copy(coP).add(v3.set(0, .10, .02));
      this.vk.bom.quaternion.copy(qP);
    }
    this.vk.bom.visible = cam || s.bom;
    // ngã
    const r = this.root;
    r.rotation.order = 'YXZ';
    if (s.chet >= 0) {
      const e = 1 - (1 - cl(s.chet / .55)) ** 2;
      r.rotation.x = -1.50 * e;
      r.position.y += .13 * e;
      for (const [n, g] of [[12, -.35], [13, .5], [15, -.75], [16, 1.1]]) w[n].slerp(q1.setFromAxisAngle(X, g), e);
      w[9].slerp(q1.setFromAxisAngle(Z, -.5), e);
      w[10].slerp(q1.setFromAxisAngle(Z, -.3), e);
      w[5].slerp(q1.setFromAxisAngle(Z, .6), e);
      w[6].slerp(q1.setFromAxisAngle(Z, .2), e);
      S.position.lerp(V(-.34, .95, .02), e);
      S.quaternion.slerp(truc(V(.1, -1, 0), V(0, 0, 1), QT()), e);
    } else r.rotation.x = 0;
    for (let i = 0; i < 18; i++) {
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
