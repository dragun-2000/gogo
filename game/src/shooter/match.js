// Trận bắn súng: người, đạn, bom, hồi sinh, giành điểm. Không đụng tới màn hình; phần hình nghe qua `bao(sự kiện)`.
import {BAT_TU, BOM, CHO_HOI, DIEM, DOI, G, GIAY, HOI, HOI_SINH, MAU, R_DIEM, SO_BOM, SUNG, TOC, TOC_NGAM, TOC_NHANH, VJ, nhipGianh, noiSinh, vanMoi} from './rules.js';
import {T_NGUOI} from './arena.js';
import {KHU_DAU} from '../data/tracks.js';
import {nghi} from './bots.js';

const TEN = [['Tám Sẹo', 'Cò Lửa', 'Ba Vuốt', 'Sói Xám', 'Út Liều'], ['Đại Bàng', 'Bão Đêm', 'Lá Chắn', 'Hải Âu', 'Mũi Tên']];
const kep = (x, a, b) => x < a ? a : x > b ? b : x;

export function tranDau({khu, soMoiDoi, bao}) {
  const {nen, dung, tia, doi: raDuong} = khu, ds = [];
  const van = {ds, v: vanMoi(), t: 0, pha: 'cho', bom: [], muc: null, toi: null};

  const sinh = r => {
    const m = noiSinh(van.v, r.doi) + (Math.random() - .5) * 10, p = khu.cho(m, (r.i % 4 - 1.5) * 2.6);
    Object.assign(r, {
      x: p.x, z: p.z, y: nen.cao(p.x, p.z) ?? 0, h: 0, vy: 0, vx: 0, vz: 0, mau: MAU, chet: -1, batTu: BAT_TU, cui: 0, cuiMuon: false,
      yaw: khu.huong(m) + (DOI[r.doi].huong < 0 ? Math.PI : 0), pitch: 0, cam: 'dai', nap: -1, hoi: 0, giat: 0, tan: 0, bom: SO_BOM, nem: -1, mu: 0,
      yen: 99, dan: {dai: SUNG[r.loai].dai.bang, ngan: SUNG[r.loai].ngan.bang}, di: [0, 0], nhanh: false, ngam: false, bop: false, nao: {}
    });
    bao({k: 'sinh', r});
  };
  van.moi = (doi, muc) => {
    ds.length = 0;
    van.bom.length = 0;
    Object.assign(van, {v: vanMoi(), t: 0, pha: 'dem', dem: 3, muc});
    van.v.con = GIAY;
    let i = 0;
    for (let k = 0; k < soMoiDoi; k++)
      for (const d of [doi, 1 - doi]) {
        const toi = !i;
        ds.push({i: k, id: i++, doi: d, loai: DOI[d].k, may: !toi, ten: toi ? 'Bạn' : TEN[d][d == doi ? k - 1 : k], ha: 0, mang: 0});
      }
    van.toi = ds[0];
    ds.forEach(sinh);
    bao({k: 'moi'});
  };

  // ---- bắn
  const mat = r => ({x: r.x, y: r.y + r.h + 1.52 - r.cui * .36, z: r.z});
  van.mat = mat;
  // tia chạm người nào: thân là hình trụ, đầu là hình cầu
  const trungAi = (o, a, b, c, xa, bo) => {
    let ra = null;
    for (const r of ds) {
      if (r == bo || r.chet >= 0 || r.doi == bo.doi)
        continue;
      const fx = r.x - o.x, fz = r.z - o.z, y0 = r.y + r.h, cao = 1.50 - r.cui * .36, hy = y0 + cao + .16;
      const s = fx * a + (hy - o.y) * b + fz * c;
      if (s > 0 && s < xa) { // đầu
        const d2 = (o.x + a * s - r.x) ** 2 + (o.y + b * s - hy) ** 2 + (o.z + c * s - r.z) ** 2;
        if (d2 < .19 * .19) {
          xa = s;
          ra = {r, s, dau: true};
          continue;
        }
      }
      const n = a * a + c * c, p = (fx * a + fz * c) / n, d2 = (a * p - fx) ** 2 + (c * p - fz) ** 2;
      if (d2 < .34 * .34) {
        const q = Math.max(0, p - Math.sqrt((.34 * .34 - d2) / n)), y = o.y + b * q - y0;
        if (q < xa && y > 0 && y < cao) {
          xa = q;
          ra = {r, s: q, dau: false};
        }
      }
    }
    return ra;
  };
  van.trungAi = trungAi;
  const dau = (r, st, ai, o = {}) => { // trúng đòn
    if (r.chet >= 0 || r.batTu > 0 || van.pha != 'choi')
      return;
    r.mau -= st;
    r.yen = 0;
    if (ai) r.tu = {x: ai.x, z: ai.z};
    bao({k: 'trung', r, ai, ...o});
    if (r.mau > 0)
      return;
    r.mau = 0;
    r.chet = 0;
    r.mang++;
    r.bop = false;
    if (ai && ai != r) {
      ai.ha++;
      van.v.ha[ai.doi]++;
    }
    bao({k: 'ha', r, ai, ...o});
  };
  const napDan = r => {
    const s = SUNG[r.loai][r.cam];
    if (r.nap < 0 && r.nem < 0 && r.dan[r.cam] < s.bang && r.chet < 0) {
      r.nap = 0;
      bao({k: 'nap', r});
    }
  };
  const doiSung = (r, k) => {
    if (r.cam != k && r.nem < 0 && r.chet < 0) {
      r.cam = k;
      r.nap = -1;
      r.hoi = .35;
      bao({k: 'doi', r});
    }
  };
  const nemBom = r => {
    if (r.bom > 0 && r.nem < 0 && r.chet < 0 && van.pha == 'choi') {
      r.bom--;
      r.nem = 0;
      r.nap = -1;
      r.daNem = false;
    }
  };
  Object.assign(van, {napDan, doiSung, nemBom});

  // độ tản hiện giờ: đứng yên ngắm kỹ thì nhỏ, chạy nhảy thì to
  van.tan = r => {
    const s = SUNG[r.loai][r.cam], v = Math.hypot(r.vx, r.vz);
    return s.tan * (r.ngam ? .35 : 1) * (r.cui > .5 ? .7 : 1) * (1 + v / TOC * .9 + (r.h > .05 ? 2 : 0)) + r.tan * (r.ngam ? .55 : 1);
  };
  const ban = r => {
    const s = SUNG[r.loai][r.cam];
    if (r.hoi > 0 || r.nap >= 0 || r.nem >= 0)
      return;
    if (r.dan[r.cam] <= 0) {
      bao({k: 'can', r});
      r.hoi = .25;
      return napDan(r);
    }
    r.dan[r.cam]--;
    r.hoi = s.nhip;
    r.giat = 1;
    r.batTu = 0;
    const o = mat(r), tan = van.tan(r), g = Math.random() * 6.283, k = tan * Math.sqrt(Math.random());
    // người chơi: r.nham là điểm tâm ngắm đang chỉ; máy: theo góc quay
    let yaw = r.yaw, pitch = r.pitch;
    if (r.nham) {
      const x = r.nham.x - o.x, y = r.nham.y - o.y, z = r.nham.z - o.z;
      yaw = Math.atan2(x, z);
      pitch = Math.atan2(y, Math.hypot(x, z));
    }
    yaw += Math.cos(g) * k;
    pitch += Math.sin(g) * k;
    const a = Math.sin(yaw) * Math.cos(pitch), b = Math.sin(pitch), c = Math.cos(yaw) * Math.cos(pitch);
    const xa = tia(o.x, o.y, o.z, a, b, c, 160, .25), n = trungAi(o, a, b, c, xa, r), l = n ? n.s : xa;
    r.tan = Math.min(.05, r.tan + s.giat * .55);
    bao({k: 'ban', r, den: {x: o.x + a * l, y: o.y + b * l, z: o.z + c * l}, nguoi: !!n, trong: !n && xa >= 160});
    if (n) {
      let st = s.st * (n.dau ? 2 : 1) * (l > s.xa * .5 ? Math.max(.55, 1 - (l - s.xa * .5) / s.xa) : 1);
      if (r.may && !n.r.may)
        st *= van.muc.st; // máy bắn người chơi thì nhẹ tay theo độ khó
      dau(n.r, st, r, {dau: n.dau, sung: s.n});
    }
  };

  const no = q => {
    const b = BOM[q.r.loai], choang = b.mu > 0;
    bao({k: 'no', q, choang});
    for (const r of ds) {
      if (r.chet >= 0 || r.doi == q.r.doi && r != q.r)
        continue;
      const o = mat(r), d = Math.hypot(o.x - q.x, o.y - q.y, o.z - q.z);
      if (d > b.r || !khu.thay({x: q.x, y: q.y + .3, z: q.z}, o))
        continue;
      if (choang) {
        // quay lưng lại thì chỉ lóa một phần
        const nhin = (Math.sin(r.yaw) * (q.x - o.x) + Math.cos(r.yaw) * (q.z - o.z)) / Math.max(.1, d);
        r.mu = Math.max(r.mu, b.mu * (1 - .55 * d / b.r) * (nhin > .2 ? 1 : .4) * (r == q.r ? .5 : 1));
        bao({k: 'loa', r});
      }
      if (d < b.rST)
        dau(r, b.st * (1 - .75 * (d / b.rST) ** 1.5) * (r == q.r ? .5 : 1) * (q.r.may && !r.may ? Math.max(.5, van.muc.st) : 1), q.r, {sung: b.n});
    }
  };
  const bayBom = dt => {
    for (let i = van.bom.length; i--;) {
      const q = van.bom[i];
      q.t -= dt;
      if (q.t <= 0) {
        van.bom.splice(i, 1);
        no(q);
        continue;
      }
      q.vy -= G * dt;
      const nx = q.x + q.vx * dt, nz = q.z + q.vz * dt, l = Math.hypot(q.vx, q.vz) * dt;
      if (l > 1e-4 && tia(q.x, q.y + .1, q.z, q.vx * dt / l, 0, q.vz * dt / l, l + .15) < l + .15) {
        q.vx *= -.35;
        q.vz *= -.35;
        bao({k: 'cham', q});
      } else {
        q.x = nx;
        q.z = nz;
      }
      q.y += q.vy * dt;
      const g = (nen.cao(q.x, q.z) ?? q.y - 1) + .06;
      if (q.y < g) {
        q.y = g;
        if (q.vy < -1.5)
          bao({k: 'cham', q});
        q.vy = q.vy < -1.5 ? -q.vy * .35 : 0;
        q.vx *= .6;
        q.vz *= .6;
      }
    }
  };

  // ---- đi lại
  const buoc = (r, dt) => {
    let [ngang, toi] = r.di; // ngang: sang phải; toi: tới trước
    const l = Math.hypot(ngang, toi);
    if (l > 1) { ngang /= l; toi /= l; }
    const toc = (r.ngam || r.cui > .5 ? TOC_NGAM : r.nhanh && toi > .5 && !r.bop && r.nap < 0 ? TOC_NHANH : TOC) * (r.mu > 1 && r.may ? .4 : 1);
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), mx = (s * toi - c * ngang) * toc, mz = (c * toi + s * ngang) * toc, k = 1 - Math.exp(-dt * (r.h > .02 ? 3 : 12));
    r.vx += (mx - r.vx) * k;
    r.vz += (mz - r.vz) * k;
    // chia nhỏ để không xuyên qua vật mỏng khi máy giật
    const n = Math.ceil(Math.hypot(r.vx, r.vz) * dt / .2) || 1;
    const vao = (x, z) => {
      const g = nen.cao(x, z);
      return g != null && g - r.y - r.h < .6 && dung(x, z);
    };
    const ket = !dung(r.x, r.z);
    for (let i = 0; i < n; i++) {
      const x = r.x + r.vx * dt / n, z = r.z + r.vz * dt / n;
      if (vao(x, z) || ket) { r.x = x; r.z = z; }
      else if (vao(x, r.z)) { r.x = x; r.vz *= .5; }
      else if (vao(r.x, z)) { r.z = z; r.vx *= .5; }
      else { r.vx = r.vz = 0; break; }
    }
    const q = raDuong(r.x, r.z, r.m);
    r.m = q.m;
    r.t = q.t;
    const m = kep(q.m, KHU_DAU[0] + 22, KHU_DAU[1] - 14), t = kep(q.t, -T_NGUOI, T_NGUOI);
    if (m != q.m || t != q.t) { // ra khỏi khu đấu: đẩy lại
      const g = khu.huong(q.m);
      r.x += Math.sin(g) * (m - q.m);
      r.z += Math.cos(g) * (m - q.m);
      if (t != q.t) { r.x = r.xCu; r.z = r.zCu; }
      r.m = m;
    }
    r.xCu = r.x;
    r.zCu = r.z;
    const g = nen.cao(r.x, r.z) ?? r.y, cu = r.y + r.h;
    if (r.h > 0 || r.vy > 0) {
      r.vy -= G * dt;
      const y = cu + r.vy * dt;
      r.y = g;
      r.h = Math.max(0, y - g);
      if (r.h == 0)
        r.vy = 0;
    } else r.y += (g - r.y) * Math.min(1, dt * 16);
    r.cui += ((r.cuiMuon && r.h < .05 ? 1 : 0) - r.cui) * Math.min(1, dt * 10);
  };
  van.nhay = r => {
    if (r.h <= 0 && r.vy <= 0 && r.chet < 0) {
      r.cuiMuon = false;
      r.vy = VJ;
      r.h = .001;
    }
  };

  van.nhip = dt => {
    if (van.pha == 'cho' || van.pha == 'xong')
      return;
    if (van.pha == 'dem') {
      const cu = Math.ceil(van.dem);
      van.dem -= dt;
      if (Math.ceil(van.dem) != cu)
        bao({k: 'dem', n: Math.max(0, Math.ceil(van.dem))});
      if (van.dem > 0)
        return;
      van.pha = 'choi';
    }
    van.t += dt;
    for (const r of ds) {
      if (r.chet >= 0) {
        r.chet += dt;
        if (r.chet > HOI_SINH)
          sinh(r);
        continue;
      }
      if (r.may)
        nghi(van, khu, r, dt);
      r.batTu = Math.max(0, r.batTu - dt);
      r.mu = Math.max(0, r.mu - dt);
      r.yen += dt;
      if (r.yen > CHO_HOI)
        r.mau = Math.min(MAU, r.mau + HOI * dt);
      r.hoi -= dt;
      r.giat = Math.max(0, r.giat - dt * 9);
      r.tan = Math.max(0, r.tan - dt * (r.bop ? .02 : .09));
      if (r.nap >= 0) {
        const s = SUNG[r.loai][r.cam];
        r.nap += dt / s.nap;
        if (r.nap >= 1) {
          r.nap = -1;
          r.dan[r.cam] = s.bang;
          bao({k: 'napxong', r});
        }
      }
      if (r.nem >= 0) {
        r.nem += dt / .75;
        if (r.nem > .62 && !r.daNem) {
          r.daNem = true;
          const o = mat(r), p = r.pitch + .20, v = 15;
          van.bom.push({r, x: o.x - Math.cos(r.yaw) * .25, y: o.y + .25, z: o.z + Math.sin(r.yaw) * .25, vx: Math.sin(r.yaw) * Math.cos(p) * v + r.vx * .5, vy: Math.sin(p) * v, vz: Math.cos(r.yaw) * Math.cos(p) * v + r.vz * .5, t: BOM[r.loai].cho});
          bao({k: 'nem', r});
        }
        if (r.nem >= 1)
          r.nem = -1;
      }
      buoc(r, dt);
      if (r.bop && (r.h < .05 || !r.may)) {
        ban(r);
        if (r.cam == 'ngan' && !r.may)
          r.bop = false; // súng lục: mỗi lần bấm một viên
      }
    }
    bayBom(dt);
    const co = i => [0, 1].map(d => ds.filter(r => r.doi == d && r.chet < 0 && Math.abs(r.m - DIEM[i].m) < R_DIEM && Math.hypot(r.m - DIEM[i].m, r.t) < R_DIEM).length);
    for (const e of nhipGianh(van.v, dt, co)) {
      if (e.k == 'xong')
        van.pha = 'xong';
      bao(e);
    }
  };
  return van;
}
