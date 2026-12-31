// Nghệ sĩ chibi: khung xương của bốn nhân vật ném còn (nem-con/fighter.js), nhưng dáng tính từ một bảng 28 số nên trộn được động tác này sang động tác kia.
// Trong khung nhân vật: z tới trước, x sang trái, y lên. Tay chân đặt theo điểm (bàn tay, bàn chân ở đâu), khuỷu và gối tự gập.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), QT = () => new T.Quaternion();
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const kep = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, em = x => (x = kep(x), x * x * (3 - 2 * x));
const {sin, cos, PI, abs, max, min, floor} = Math, TAU = PI * 2;

/* Bảng dáng. Mét và radian; riêng tay tính bằng phần của chiều dài cánh tay, gốc ở vai: [ra ngoài, lên, tới trước].
   chân: [ra ngoài, lên, tới trước, xoay mũi ra] so với chỗ đứng nghỉ */
export const D = {hx: 0, hy: 1, hz: 2, hyaw: 3, hroll: 4, hpitch: 5, cyaw: 6, cpitch: 7, croll: 8, dyaw: 9, dpitch: 10, droll: 11, P: 12, T: 15, cP: 18, cT: 22, xoay: 26, nhay: 27};
export const dangMoi = () => new Float32Array(28);
const NGHI = [.22, -.9, .18];

const datTay = (q, i, a, b, c) => { q[i] = a; q[i + 1] = b; q[i + 2] = c; };
const nay = p => abs(sin(p * PI)); // nảy một lần mỗi phách
const buoc = p => { const u = p - floor(p); return floor(p) + em(u * 1.7); }; // tới nhanh rồi giữ, nhìn dứt khoát

// ---- động tác. p: phách, i: người thứ mấy, q: bảng dáng (đã về 0). Chu kỳ 4 hoặc 8 phách
const chanNhun = (q, p, k = 1) => { // nhún chân tại chỗ
  q[D.hy] = -.035 * k - .035 * k * cos(p * TAU);
  q[D.hx] = .05 * k * sin(p * PI);
  q[D.hroll] = -.06 * k * sin(p * PI);
  q[D.cP] = q[D.cT] = .03;
};
export const DONG = {
  dung(q, p) { // đứng thở
    q[D.hy] = -.012 + .006 * sin(p * PI * .5);
    datTay(q, D.P, ...NGHI); datTay(q, D.T, ...NGHI);
    q[D.droll] = .04 * sin(p * PI * .25);
  },
  nhun(q, p) {
    chanNhun(q, p);
    const s = sin(p * PI);
    datTay(q, D.P, .35, -.45 + .18 * s, .5); datTay(q, D.T, .35, -.45 - .18 * s, .5);
    q[D.cyaw] = .16 * s; q[D.droll] = -.12 * s; q[D.dpitch] = .06 * cos(p * TAU);
  },
  buocngang(q, p) { // hai bước sang mỗi bên, vỗ tay ở phách chẵn
    const u = p % 4, s = u < 2 ? em(u / 1.6) : 1 - em((u - 2) / 1.6), v = max(0, cos((p % 2 - 1) * PI)) ** 4;
    q[D.hx] = (s - .5) * .34; q[D.hy] = -.05 + .05 * nay(p);
    const c = u % 2, len = .1 * sin(kep(c / .8) * PI);
    q[D.cT] = (s - .5) * .34 + (u < 1 ? .1 : 0); q[D.cP] = -(s - .5) * .34 + (u >= 2 && u < 3 ? .1 : 0);
    q[u % 2 < 1 == u < 2 ? D.cT + 1 : D.cP + 1] = len;
    datTay(q, D.P, .5 - .62 * v, -.15 + .2 * v, .55); datTay(q, D.T, .5 - .62 * v, -.15 + .2 * v, .55);
    q[D.hroll] = .06 * (s - .5) * 2; q[D.droll] = -.1 * (s - .5) * 2;
  },
  vaytay(q, p) { // hai tay trên cao đưa qua đưa lại
    chanNhun(q, p, .8);
    const s = sin(p * PI * .5);
    datTay(q, D.P, .5 - .3 * s, .82, .15); datTay(q, D.T, .5 + .3 * s, .82, .15);
    q[D.croll] = -.14 * s; q[D.droll] = -.14 * s; q[D.hx] = .09 * s;
  },
  chitroi(q, p) { // chống hông, tay chỉ chéo lên rồi xuống
    chanNhun(q, p);
    const u = p % 8, b = u >= 4, k = p % 2 < 1 ? em(p % 1 * 3) : 1 - em(p % 1 * 3), a = [.45 + .3 * k, -.45 + 1.3 * k, .35 - .1 * k], c = [.42, -.55, .12];
    datTay(q, b ? D.T : D.P, ...a); datTay(q, b ? D.P : D.T, ...c);
    q[D.cyaw] = (b ? 1 : -1) * (.12 + .15 * k); q[D.dyaw] = (b ? 1 : -1) * .3 * k; q[D.dpitch] = -.15 * k;
  },
  xoaytay(q, p) { // cuộn tay trước ngực
    chanNhun(q, p);
    const a = p * TAU;
    datTay(q, D.P, -.1, -.1 + .2 * sin(a), .52 + .16 * cos(a)); datTay(q, D.T, -.1, -.1 - .2 * sin(a), .52 - .16 * cos(a));
    q[D.hx] = .11 * sin(p * PI * .5); q[D.croll] = .1 * sin(p * PI * .5);
  },
  nhaycao(q, p) { // bật nhảy, hai tay giơ
    const u = p % 1, h = max(0, sin((u - .18) / .72 * PI)) * (u > .18 && u < .9 ? 1 : 0);
    q[D.nhay] = .3 * h; q[D.hy] = -.12 * (1 - em(abs(u - .06) * 6)) - .02;
    q[D.cP + 1] = q[D.cT + 1] = .07 * h; q[D.cP + 2] = q[D.cT + 2] = -.1 * h; q[D.cP] = q[D.cT] = .05;
    datTay(q, D.P, .5, .45 + .4 * h, .3); datTay(q, D.T, .5, .45 + .4 * h, .3);
    q[D.dpitch] = -.1 * h;
  },
  dachan(q, p) { // đá chân luân phiên, tay vung ngược
    const b = floor(p) % 2, k = max(0, sin(p % 1 * PI)), n = b ? D.cT : D.cP;
    q[D.hy] = -.04 + .03 * k; q[D.hx] = (b ? -1 : 1) * -.05;
    q[n + 1] = .2 * k; q[n + 2] = .34 * k; q[n] = .04;
    datTay(q, D.P, .45, b ? .1 + .5 * k : -.5, b ? .5 : -.2 * k); datTay(q, D.T, .45, b ? -.5 : .1 + .5 * k, b ? -.2 * k : .5);
    q[D.cyaw] = (b ? 1 : -1) * .2 * k; q[D.cpitch] = -.06 * k;
  },
  xoaynguoi(q, p) { // xoay một vòng trong 4 phách rồi tạo dáng
    const u = p % 8, k = em(u / 3.4);
    q[D.xoay] = k * TAU; q[D.hy] = -.02 - .05 * nay(p) * (u < 4 ? 1 : .5);
    const m = u < 3.6 ? 1 : 0, len = .07 * abs(sin(p * TAU));
    if (m) q[(p * 2 | 0) % 2 ? D.cP + 1 : D.cT + 1] = len;
    const mo = em((u - 3.4) * 2);
    datTay(q, D.P, .75 - .1 * mo, .05 + .75 * mo, .2); datTay(q, D.T, .75, .05 - .15 * mo, .2 + .1 * mo);
    q[D.droll] = .12 * mo; q[D.dpitch] = -.08 * mo;
  },
  mualua(q, p) { // múa nón, múa quạt: tay lượn chậm, thân mềm
    const a = p * PI * .25, s = sin(a), c = cos(a);
    datTay(q, D.P, .55 + .2 * c, .25 + .5 * s, .45 - .2 * s); datTay(q, D.T, .55 - .2 * c, .2 - .5 * s, .45 + .2 * s);
    q[D.hx] = .1 * s; q[D.hy] = -.05 - .03 * cos(a * 2); q[D.croll] = -.13 * s; q[D.cyaw] = .2 * c; q[D.droll] = -.16 * s; q[D.dyaw] = .2 * s; q[D.dpitch] = .05;
    q[D.cP + 2] = .08 * c; q[D.cT + 2] = -.08 * c; q[D.cP + 3] = q[D.cT + 3] = .25;
  },
  nangnon(q, p) { // hai tay nâng nón quá đầu rồi hạ, hơi cúi
    const a = p * PI * .25, k = .5 - .5 * cos(a);
    datTay(q, D.P, .1 + .25 * k, -.05 + .8 * k, .62 - .3 * k); datTay(q, D.T, .1 + .25 * k, -.05 + .8 * k, .62 - .3 * k);
    q[D.hy] = -.07 * (1 - k) - .01; q[D.cpitch] = .16 * (1 - k); q[D.dpitch] = .14 * (1 - k) - .12 * k; q[D.cyaw] = .22 * sin(a * .5); q[D.hx] = .06 * sin(a * .5);
  },
  gotrong(q, p, i) { // đánh trống: hai tay thay nhau, phách mạnh thì vung cao
    const h = r => { const u = ((p * 2 + r) % 2) / 2; return u < .7 ? em(u / .7) : 1 - em((u - .7) / .22); }, a = h(0), b = h(1), to = .55 + .45 * (floor(p) % 4 == 3);
    datTay(q, D.P, .16, -.32 + (.95 * a + .1) * to, .62 - .25 * a); datTay(q, D.T, .16, -.32 + (.95 * b + .1) * to, .62 - .25 * b);
    q[D.hy] = -.09 - .03 * nay(p); q[D.cP] = q[D.cT] = .09; q[D.cP + 3] = q[D.cT + 3] = .3; q[D.cyaw] = .12 * (a - b); q[D.dpitch] = .1 - .14 * max(a, b); q[D.droll] = .08 * (a - b);
  },
  hat(q, p) { // cầm micro tay phải, tay trái diễn tả
    const a = p * PI * .25;
    q[D.hy] = -.02 - .018 * cos(p * TAU); q[D.hx] = .045 * sin(p * PI * .5); q[D.hroll] = -.03 * sin(p * PI * .5);
    datTay(q, D.P, -.16, .16, .55); datTay(q, D.T, .55 + .15 * sin(a), -.1 + .4 * sin(a * .5) ** 2, .42);
    q[D.cyaw] = .12 * sin(a); q[D.dyaw] = .16 * sin(a * .5); q[D.droll] = .07 * sin(p * PI * .5); q[D.dpitch] = -.06 + .04 * sin(a);
  },
  hatcao(q, p) { // cao trào: tay trái mở rộng, ngửa mặt, nhún mạnh
    q[D.hy] = -.03 - .035 * cos(p * TAU); q[D.hx] = .08 * sin(p * PI * .5); q[D.hroll] = -.06 * sin(p * PI * .5);
    const u = em((p % 8) / 1.2) * (1 - em((p % 8 - 6.6) / 1.2)), s = sin(p * PI * .5);
    datTay(q, D.P, -.16, .2, .55); datTay(q, D.T, .55 + .15 * s * u, -.2 + 1 * u, .3);
    q[D.cpitch] = -.07 * u; q[D.dpitch] = -.14 * u; q[D.droll] = .1 * s; q[D.cyaw] = .18 * s; q[D.cP] = q[D.cT] = .06;
  },
  chao(q, p) { // cúi chào
    const k = sin(kep((p % 8) / 7) * PI) ** .6;
    q[D.cpitch] = .75 * k; q[D.hpitch] = .22 * k; q[D.hz] = -.1 * k; q[D.dpitch] = .3 * k; q[D.hy] = -.02;
    datTay(q, D.P, -.05, -.62, .5 * k + .1); datTay(q, D.T, -.05, -.62, .5 * k + .1);
  },
  // ---- khán giả: chu kỳ đúng 4 phách để ghi sẵn thành bảng
  xemyen(q, p) { chanNhun(q, p * .5, .8); datTay(q, D.P, .22, .1 + .06 * sin(p * PI), .6); datTay(q, D.T, .3, -.6, .35); q[D.droll] = .06 * sin(p * PI * .5); q[D.dpitch] = -.1; },
  xemvay(q, p) { const s = sin(p * PI * .5); q[D.hx] = .08 * s; q[D.hroll] = -.05 * s; q[D.hy] = -.02; datTay(q, D.P, .45 - .4 * s, .84, .1); datTay(q, D.T, .3, -.55, .4); q[D.croll] = -.1 * s; q[D.droll] = -.12 * s; q[D.dpitch] = -.12; },
  xemnhay(q, p) { DONG.nhaycao(q, p); q[D.nhay] *= .8; q[D.dpitch] -= .1; },
  xemgio(q, p) { chanNhun(q, p, 1.1); const k = nay(p + .5); datTay(q, D.P, .3, .45 + .4 * k, .3 - .15 * k); datTay(q, D.T, .35, -.2 + .15 * k, .55); q[D.dpitch] = -.16 + .06 * k; },
  xemvo(q, p) { chanNhun(q, p, .8); const k = max(0, cos((p % 1) * TAU)) ** 3; datTay(q, D.P, .5 - .6 * k, .55, .5); datTay(q, D.T, .5 - .6 * k, .55, .5); q[D.dpitch] = -.12; }
};
export const XEM = ['xemyen', 'xemvay', 'xemnhay', 'xemgio', 'xemvo'];

const q1 = QT(), q2 = QT(), q3 = QT(), v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), v6 = V(), dau = V();
const xoay3 = (r, y, x, z) => r.setFromAxisAngle(Y, y).multiply(q3.setFromAxisAngle(X, x)).multiply(q3.setFromAxisAngle(Z, z));

export class NgheSi {
  // d: hình đã nạp (napNguoi), m: vật liệu riêng nếu đổi màu áo
  constructor(d, m = d.m) {
    this.d = d;
    this.root = new T.Group();
    this.than = new T.Group(); // xoay, nhảy theo động tác
    this.root.add(this.than);
    this.bones = d.heads.map((h, i) => {
      const b = new T.Bone(), p = d.parent[i];
      b.position.copy(h);
      if (p >= 0) b.position.sub(d.heads[p]);
      return b;
    });
    this.bones.forEach((b, i) => (d.parent[i] < 0 ? this.than : this.bones[d.parent[i]]).add(b));
    this.mesh = new T.SkinnedMesh(d.g, m);
    this.mesh.frustumCulled = false;
    this.than.add(this.mesh);
    this.mesh.bind(new T.Skeleton(this.bones, d.inv), new T.Matrix4());
    this.w = d.heads.map(QT);
    this.q = dangMoi();
    this.dich = dangMoi();
    this.lac = Array.from({length: d.mem}, () => [0, 0, 0, 0]);
    const H = d.heads;
    this.dai = [9, 5, 15, 12].map(n => [H[n].distanceTo(H[n + 1]), H[n + 1].distanceTo(H[n + 2]), V().subVectors(H[n + 1], H[n]).normalize()]);
  }
  // muc: 0 lưới đầy đủ, 1 lưới thưa, 2 lưới của khán giả (khoảng 1.500 tam giác, crowd.js dựng)
  thua(muc) {
    const g = muc > 1 && this.d.xa || (muc ? this.d.thua : this.d.g);
    if (this.mesh.geometry != g) this.mesh.geometry = g;
  }
  // gắn một món vào xương; toạ độ trong g tính theo người đứng nghỉ, gốc ở mặt đất
  gan(n, g) {
    const h = this.d.heads[n], o = new T.Group();
    o.position.copy(h).negate();
    o.add(g);
    this.bones[n].add(o);
    return g;
  }
  // ten: động tác; muot: giây để chuyển từ dáng đang có sang; di: đang đi nhanh bao nhiêu m/s thì chân tự bước
  mua(ten, p, i, dt, {muot = .09, di = 0, sua} = {}) {
    const m = this.dich.fill(0);
    DONG[ten](m, p, i);
    if (di > .15) { // đang đổi đội hình: chân bước theo nhịp, thân vẫn giữ động tác
      const k = kep(di / 1.2), a = p * TAU;
      for (const [n, s] of [[D.cP, 1], [D.cT, -1]]) { m[n] *= 1 - k; m[n + 1] = m[n + 1] * (1 - k) + k * .11 * max(0, sin(a * .5 * 2 + (s > 0 ? 0 : PI))); m[n + 2] = m[n + 2] * (1 - k) + k * .16 * -cos(a + (s > 0 ? 0 : PI)); }
    }
    sua?.(m);
    const q = this.q, k = dt > .5 ? 1 : 1 - Math.exp(-dt / muot);
    if (q[D.xoay] - m[D.xoay] > PI) q[D.xoay] -= TAU;
    for (let j = 0; j < 28; j++) q[j] += (m[j] - q[j]) * k;
    this.dat(dt);
  }
  dat(dt) {
    const {q, w, bones, d} = this, H = d.heads, cao = d.cao;
    this.than.position.y = q[D.nhay] * 1.1;
    this.than.rotation.y = q[D.xoay];
    const hong = bones[0].position.set(H[0].x + q[D.hx], H[0].y + q[D.hy] * cao * 1.2, H[0].z + q[D.hz]);
    xoay3(w[0], q[D.hyaw], q[D.hpitch], q[D.hroll]);
    w[1].copy(w[0]).multiply(xoay3(q1, q[D.cyaw], q[D.cpitch], q[D.croll]));
    w[2].copy(w[1]).slerp(q2.identity(), .35);
    xoay3(w[3], q[D.dyaw] + q[D.cyaw] * .4, q[D.dpitch] + (q[D.cpitch] + q[D.hpitch]) * .55, q[D.droll] + q[D.croll] * .3);
    w[4].copy(w[1]);
    w[8].copy(w[1]);
    const pSp = v0.subVectors(H[1], H[0]).applyQuaternion(w[0]).add(hong), oNguc = (n, r) => r.subVectors(H[n], H[1]).applyQuaternion(w[1]).add(pSp);
    dau.subVectors(H[3], H[1]).applyQuaternion(w[1]).add(pSp).addScaledVector(Y, .3);
    for (const [k, n, i, s] of [[0, 9, D.P, -1], [1, 5, D.T, 1]]) {
      const [l1, l2, A] = this.dai[k], vai = oNguc(n, v1), L = l1 + l2;
      const e = v2.set(s * q[i], q[i + 1], q[i + 2]).multiplyScalar(L);
      if (e.length() > L * .985) e.setLength(L * .985);
      e.applyQuaternion(w[1]).add(vai);
      v3.subVectors(e, dau); // đầu to: tay không được chui vào đầu
      if (v3.length() < .37) { v3.z += .05; v3.x += s * .04; e.copy(dau).addScaledVector(v3.normalize(), .37); if (v4.subVectors(e, vai).length() > L * .985) e.copy(vai).addScaledVector(v4.normalize(), L * .985); }
      const cao_ = kep((e.y - vai.y) / L + .4);
      this.gap(n, vai, e, v5.set(s * (.35 + .5 * cao_), -.85, -.5).applyQuaternion(w[1]), l1, l2, A);
      w[n + 2].copy(w[n + 1]);
    }
    for (const [k, n, i, s] of [[2, 15, D.cP, -1], [3, 12, D.cT, 1]]) {
      const [l1, l2, A] = this.dai[k], g = v1.subVectors(H[n], H[0]).applyQuaternion(w[0]).add(hong), e = v2.set(H[n + 2].x + s * q[i], H[n + 2].y + q[i + 1], H[n + 2].z + q[i + 2]), yaw = s * q[i + 3];
      this.gap(n, g, e, v5.set(sin(yaw) + s * .12, .1, 1), l1, l2, A);
      w[n + 2].setFromAxisAngle(Y, yaw).multiply(q1.setFromAxisAngle(X, kep(q[i + 1] * 2.2 - q[i + 2] * .5, -.5, .8)));
    }
    // tóc, dải đai: lò xo, trễ theo thân
    for (let i = 0; i < d.mem; i++) {
      const L = this.lac[i], n = 18 + i, cha = d.parent[n], b = Math.min(dt, .05) / 2, mx = kep(-(q[D.nhay] - (this.nhayCu ?? 0)) * 9 - q[D.hy] * 1.5, -.5, .5), mz = kep(-q[D.hx] * 2.2 - q[D.croll] * .8, -.45, .45);
      for (let j = 0; j < 2; j++) { L[1] += ((mx - L[0]) * 90 - L[1] * 9) * b; L[0] += L[1] * b; L[3] += ((mz - L[2]) * 90 - L[3] * 9) * b; L[2] += L[3] * b; }
      w[n].setFromAxisAngle(X, L[0]).multiply(q1.setFromAxisAngle(Z, L[2])).multiply(w[cha]);
    }
    this.nhayCu = q[D.nhay];
    for (let i = 0; i < H.length; i++) {
      const p = d.parent[i];
      p < 0 ? bones[i].quaternion.copy(w[i]) : bones[i].quaternion.copy(w[p]).invert().multiply(w[i]);
    }
  }
  // gập hai khúc: gốc → điểm đặt, khớp giữa ngả về phía `cuc`
  gap(n, goc, toi, cuc, l1, l2, A) {
    const u = v3.subVectors(toi, goc), L = kep(u.length(), abs(l1 - l2) + .02, (l1 + l2) * .998);
    u.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / 2 / L, h = Math.sqrt(max(0, l1 * l1 - x * x));
    cuc.addScaledVector(u, -cuc.dot(u)).normalize();
    const kh = v4.copy(goc).addScaledVector(u, x).addScaledVector(cuc, h), {w, d} = this;
    w[n].setFromUnitVectors(A, v6.subVectors(kh, goc).normalize());
    const B = v6.subVectors(d.heads[n + 2], d.heads[n + 1]).normalize().applyQuaternion(w[n]);
    w[n + 1].setFromUnitVectors(B, v5.copy(goc).addScaledVector(u, L).sub(kh).normalize()).multiply(w[n]);
  }
  bo() {
    this.root.removeFromParent();
    this.mesh.skeleton.dispose();
  }
}

// Ghi sẵn các dáng của khán giả thành một tấm ảnh số: mỗi hàng một khung, mỗi xương ba điểm ảnh (ma trận 3x4)
export const KHUNG = 32; // khung mỗi 4 phách
export function ghiDang(d) {
  const n = d.heads.length, A = new Float32Array(n * 3 * 4 * KHUNG * XEM.length), ng = new NgheSi(d), m = new T.Matrix4();
  XEM.forEach((ten, c) => {
    for (let vong = 0; vong < 2; vong++) // vòng đầu cho tóc vào nhịp
      for (let f = 0; f < KHUNG; f++) {
        ng.mua(ten, f / KHUNG * 4, 0, vong || f ? .06 : 1, {muot: .001});
        ng.root.updateMatrixWorld(true);
        ng.bones.forEach((b, i) => {
          const e = m.multiplyMatrices(b.matrixWorld, d.inv[i]).elements, o = ((c * KHUNG + f) * n + i) * 12;
          for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) A[o + r * 4 + k] = e[k * 4 + r];
        });
      }
  });
  const t = new T.DataTexture(A, n * 3, KHUNG * XEM.length, T.RGBAFormat, T.FloatType);
  t.needsUpdate = true;
  ng.bo();
  return t;
}
