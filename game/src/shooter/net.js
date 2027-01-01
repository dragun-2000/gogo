// PickGunny qua mạng, phía người chơi. Máy chủ là trọng tài, ở đây lo cho mượt:
//   mình       bấm là chạy ngay (tự tính trước bằng đúng luật của máy chủ), máy chủ báo lệch thì tính lại từ chỗ đúng rồi trượt êm về đó
//   người khác vẽ chậm hơn máy chủ chừng 0,1 giây để lúc nào cũng có hai hình mà nối ở giữa
// Ghi kết quả thẳng vào `van` nên phần hình, tiếng, bảng tin ở index.js dùng y như khi đấu với máy.
import {ketNoi} from '../network/connection.js';
import {XE} from './car-size.js';
import {BO, KHAU, LOAI_DO, O_TO, SUNG} from './rules.js';
import {boMoi} from './zone.js';
import {apLenh, DT, goiLenh, moTran, PB_BAN, tronGoc} from './net-protocol.js';

const NGUOI = ['x', 'z', 'y', 'h', 'vx', 'vz', 'vy', 'cui'], OTO = ['x', 'z', 'y', 'yaw', 'v', 'be', 'vuong', 'ngua', 'nghieng', 'lan', 'va'];
const lerp = (a, b, t) => a + (b - a) * t, goc = a => Math.atan2(Math.sin(a), Math.cos(a)), lerpGoc = (a, b, t) => a + goc(b - a) * t;
const chep = (o, K) => { const r = {}; for (const k of K) r[k] = o[k]; return r; };

// nghe(tin): sảnh và phòng chờ đổi; khiVao(), khiHet(): bắt đầu, kết thúc một trận
export function noiMang({van, khu, bao, nho, nghe, khiVao}) {
  const net = {id: 0, ten: '', noi: false, phong: null, ds: null, tim: false, dang: false};
  const ve = v => { try { return v === undefined ? sessionStorage.getItem('chaybay.ban') : sessionStorage.setItem('chaybay.ban', v); } catch { return null; } };
  let goi = [], sk = [], lechGio = null, tre = .11, xem = 0; // hình trận đã nhận, sự kiện chờ tới giờ, đồng hồ máy chủ trừ đồng hồ mình
  let so = 0, cho = [], gom = [], tich = 0, lam = {}; // lệnh đã gửi mà máy chủ chưa trả lời
  let giuaTran = false; // vừa nối lại giữa trận: chờ máy chủ báo chỗ đứng rồi mới cho đi
  let moc = null; // lệnh mới nhất máy chủ đã làm xong, và chỗ đứng mình đoán sau lệnh đó
  let that = null, truoc = null, lech = {x: 0, y: 0, z: 0, yaw: 0}, mauXe = new Map();
  const bay = () => performance.now() / 1000, minh = () => van.toi, laiXe = r => r.xe && !r.ghe ? r.xe : null;

  // ---- mình: chỗ đứng thật (`that`) khác chỗ vẽ (đã nối giữa hai nhịp và trượt êm)
  const giu = r => { const c = laiXe(r); return {n: chep(r, NGUOI), c: c && chep(c, OTO)}; };
  const tra = r => {
    if (!that) return;
    Object.assign(r, that.n);
    const c = laiXe(r);
    if (c && that.c) Object.assign(c, that.c);
    else if (r.xe) van.lamXe.dat(r); // khách: ngồi đâu theo xe đó
  };
  const hien = r => {
    if (!that) return;
    if (r.xe && r.ghe) return van.lamXe.dat(r);
    const k = tich / DT, c = laiXe(r), a = c ? truoc.c || that.c : truoc.n, b = c ? that.c : that.n, o = c || r;
    if (!b) return;
    for (const q of ['x', 'y', 'z']) o[q] = lerp(a[q], b[q], k) + lech[q];
    if (c) {
      c.yaw = lerpGoc(a.yaw, b.yaw, k) + lech.yaw;
      van.lamXe.dat(r);
    } else r.h = lerp(a.h, b.h, k);
  };
  const nhin = (r, f) => { // chạy một nhịp với góc nhìn đã làm tròn như máy chủ thấy, rồi trả góc nhìn thật, cộng thêm độ giật súng hay độ xoay của xe
    const y = r.yaw, p = r.pitch;
    f();
    r.yaw = y + goc(r.yaw - tronGoc(y));
    r.pitch = p + r.pitch - tronGoc(p);
  };
  const motLenh = r => {
    const h = {
      so: ++so, a: Math.round(r.di[0] * 127), b: Math.round(r.di[1] * 127), yaw: r.yaw, pitch: r.pitch, by: r.yaw, bp: r.pitch,
      nhanh: r.nhanh, ngam: r.ngam, bop: r.bop, phanh: r.phanh, cui: r.cuiMuon, ...lam
    };
    lam = {};
    if (h.bop && r.nham) {
      const o = van.mat(r), x = r.nham.x - o.x, z = r.nham.z - o.z;
      h.by = Math.atan2(x, z);
      h.bp = Math.atan2(r.nham.y - o.y, Math.hypot(x, z));
    }
    nhin(r, () => {
      apLenh(r, h);
      if (h.nhay) van.nhay(r);
      if (h.nap) van.napDan(r);
      if (h.bom) van.nemBom(r);
      if (h.khoi) van.nemBom(r, true);
      if (h.tiem) van.tiem(r);
      if (h.doi) van.doiSung(r);
      van.motNhip(r, DT);
    });
    Object.assign(h, {sau: giu(r), nap_: r.nap, dan_: r.dan, bom_: r.bom, khoi_: r.khoi, danKhac_: r.danKhac, cam_: r.cam, sung_: r.sung, tiem_: r.tiem});
    cho.push(h);
    gom.push(h);
    if (cho.length > 150) cho.shift();
  };
  const guiGom = () => {
    if (gom.length) noi.nhi(goiLenh(gom[0].so, xem, gom));
    gom = [];
  };

  // Máy chủ báo: sau khi làm lệnh số `nhan` thì mình ở đâu. Khớp thì thôi, lệch thì tính lại từ đó
  const doiChieu = g => {
    const r = minh(), o = g.rieng, me = g.nguoi[r.id];
    r.mau = me.mau;
    r.giap = me.giap;
    r.kim = me.kim;
    r.cuu = me.cuu;
    if (r.guc >= 0 != me.guc >= 0) Object.assign(r, {bop: false, nap: -1, nem: -1, tiem: -1});
    r.guc = me.guc;
    if (!o) return;
    const veCu = laiXe(r) ? chep(r.xe, ['x', 'y', 'z', 'yaw']) : {x: r.x, y: r.y, z: r.z, yaw: 0};
    tra(r);
    while (cho.length && cho[0].so < o.nhan) cho.shift();
    if (cho[0]?.so == o.nhan) moc = cho.shift();
    const e = moc?.so == o.nhan ? moc : null;
    if (Math.abs(o.mu - r.mu) > .3) r.mu = o.mu;
    if (e) {
      // nhặt súng là do máy chủ cho phép; đổi súng thì đã đoán trước, sai mới sửa
      const khac = e.sung_ != me.sung || e.cam_ != me.cam;
      for (const q of [r, e, ...cho]) {
        const k = q == r ? '' : '_';
        if (khac) Object.assign(q, {['sung' + k]: me.sung, ['cam' + k]: me.cam});
      }
      for (const m of ['dan', 'danKhac', 'bom', 'khoi']) {
        const d = me[m] - e[m + '_'];
        for (const q of [r, e, ...cho]) {
          const k = q == r ? m : m + '_';
          q[k] = khac && m.startsWith('dan') ? me[m] : Math.max(0, q[k] + d);
        }
      }
      if (e.tiem_ < 0 != me.tiem < 0) r.tiem = me.tiem;
      if (e.nap_ < 0 != o.nap < 0) r.nap = o.nap;
    } else Object.assign(r, {dan: me.dan, danKhac: me.danKhac, bom: me.bom, khoi: me.khoi, sung: me.sung, cam: me.cam, tiem: me.tiem, nap: o.nap});
    // lên, xuống, đổi ghế là do máy chủ cho phép
    const xe = me.xe < 0 ? null : layXe(me.xe, g), xeCu = r.xe, doi = xe != r.xe || xe && me.ghe != r.ghe;
    if (doi) {
      if (xeCu) xeCu.ghe[r.ghe] = null;
      Object.assign(r, {xe, ghe: xe ? me.ghe : 0, bop: false, lucXe: van.t});
      if (xe) { xe.ghe[r.ghe] = r; r.cuiMuon = false; }
      bao({k: xe ? 'len' : 'xuong', r, c: xe || xeCu});
    }
    if (!doi && r.xe && r.ghe) return hien(r);
    let sai = doi || !e || !that;
    if (!sai) {
      const a = o.lai || o, b = o.lai ? e.sau.c : e.sau.n;
      sai = !b || Math.hypot(a.x - b.x, a.z - b.z) > .02 || (o.lai ? Math.abs(goc(a.yaw - b.yaw)) > .01 || Math.abs(a.v - b.v) > .2 : Math.abs(a.y + a.h - b.y - b.h) > .12);
    }
    if (!sai) return hien(r);
    Object.assign(r, chep(o, NGUOI));
    if (o.lai) Object.assign(r.xe, o.lai);
    truoc = giu(r);
    if (e) e.sau = truoc;
    const napCu = r.nap, dem = [r.bop, r.nhanh, r.ngam, r.phanh, r.cuiMuon, r.di[0], r.di[1], r.yaw, r.pitch];
    van.im = true;
    for (const h of cho) {
      truoc = giu(r);
      apLenh(r, h);
      r.nap = h.nap_;
      if (h.nhay) van.nhay(r);
      van.diLai(r, DT);
      h.sau = giu(r);
    }
    van.im = false;
    r.nap = napCu;
    [r.bop, r.nhanh, r.ngam, r.phanh, r.cuiMuon, r.di[0], r.di[1], r.yaw, r.pitch] = dem;
    that = giu(r);
    lech = {x: 0, y: 0, z: 0, yaw: 0};
    hien(r);
    if (doi) return;
    const v = laiXe(r) || r, d = {x: veCu.x - v.x, y: veCu.y - v.y, z: veCu.z - v.z, yaw: laiXe(r) ? goc(veCu.yaw - v.yaw) : 0};
    net.lechNhat = Math.max(net.lechNhat || 0, Math.hypot(d.x, d.z));
    net.soLech = (net.soLech || 0) + 1;
    if (Math.hypot(d.x, d.z) < 3) lech = d;
    hien(r);
  };

  // ---- ô tô: máy chủ gọi bằng số bãi đậu; xe nổ rồi có xe mới thì phải là vật mới để hình dựng lại
  const layXe = (id, g) => {
    const i = van.xe.findIndex(c => c.id == id), s = g.xe.get(id);
    if (i >= 0 && !(van.xe[i].chet >= 0 && s?.chet < 0)) return van.xe[i];
    const c = {...mauXe.get(id), ghe: mauXe.get(id).ghe.map(() => null)};
    if (s) Object.assign(c, {x: s.x, y: s.y, z: s.z, yaw: s.yaw});
    i >= 0 ? van.xe.splice(i, 1, c) : van.xe.push(c);
    return c;
  };
  const veXe = (a, b, u, dt) => {
    const r = minh(), moi = goi.at(-1);
    for (let i = van.xe.length; i--;)
      if (!(b.con >> van.xe[i].id & 1) && van.xe[i] != r.xe) van.xe.splice(i, 1);
    for (const [id, B] of b.xe) {
      if (!(b.con >> id & 1)) continue;
      const c = layXe(id, b), A = a.xe.get(id) || B, cua = c == laiXe(r) && r.chet < 0, q = O_TO[c.k], S = cua || c == r.xe ? moi.xe.get(id) || B : B;
      c.mau = S.mau * q.mau;
      c.chay = c.mau < q.mau * .35 ? c.mau < q.mau * .15 ? 2 : 1 : 0;
      if (S.chet >= 0) c.chet = c.chet < 0 ? S.chet : c.chet + dt;
      if (cua) continue;
      const gan = Math.hypot(A.x - B.x, A.z - B.z) < 8 && A.chet < 0 == B.chet < 0, k = gan ? u : 1, yaw = lerpGoc(A.yaw, B.yaw, k);
      if (c == r.xe) r.yaw += goc(yaw - c.yaw); // khách xoay theo xe
      Object.assign(c, {x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k), yaw, v: lerp(A.v, B.v, k), ngua: lerp(A.ngua, B.ngua, k), nghieng: lerp(A.nghieng, B.nghieng, k)});
      c.goc = B.be * q.be / (1 + (c.v / 16) ** 2);
      c.lan += c.v * dt / XE[c.k].banh[3];
      c.duong = khu.tren(c.x, c.z);
    }
  };
  const veNguoi = (a, b, u, dt) => {
    const toi = minh();
    for (const c of van.xe) c.ghe.fill(null);
    van.ds.forEach((r, i) => {
      const A = a.nguoi[i], B = b.nguoi[i];
      r.rot = B.rot;
      if (A.chet && r.chet < 0) Object.assign(r, {chet: 0, bop: false, xe: null, vx: 0, vz: 0});
      if (r.chet >= 0) r.chet += dt;
      if (r == toi && r.chet < 0) return;
      const gan = Math.hypot(A.x - B.x, A.z - B.z) < 4 && A.xe == B.xe, k = gan ? u : 0;
      r.xe = r.chet >= 0 || A.xe < 0 ? null : van.xe.find(c => c.id == A.xe) || null;
      r.ghe = A.ghe;
      if (r.xe) {
        r.xe.ghe[r.ghe] = r;
        van.lamXe.dat(r);
      } else Object.assign(r, {x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k), h: lerp(A.h, B.h, k), vx: A.vx, vz: A.vz});
      Object.assign(r, {cui: lerp(A.cui, B.cui, u), pitch: lerp(A.pitch, B.pitch, u), mau: A.mau, giap: A.giap, dan: A.dan, bom: A.bom, nap: A.nap, nem: A.nem, sung: A.sung, cam: A.cam, danKhac: A.danKhac, khoi: A.khoi, kim: A.kim, tiem: A.tiem, guc: A.guc, cuu: A.cuu, nemKhoi: A.nemKhoi, ngam: A.ngam, nhanh: A.nhanh, batTu: A.batTu ? 1 : 0});
      if (r != toi) r.yaw = lerpGoc(A.yaw, B.yaw, u);
      r.giat = Math.max(0, r.giat - dt * 9);
    });
    if (toi.xe) {
      toi.xe.ghe[toi.ghe] = toi;
      van.lamXe.dat(toi);
    }
  };
  // Người khác, xe, bom, vòng bo ở đúng thời điểm đang xem
  const noiSuy = dt => {
    if (!goi.length) return;
    const cuoi = goi.at(-1);
    let t = bay() + lechGio - tre;
    if (t > cuoi.t) { // mạng chập chờn: xem chậm thêm một chút cho khỏi khựng
      tre = Math.min(.3, tre + dt * .4);
      t = cuoi.t;
    } else tre = Math.max(.1, tre - dt * .008);
    xem = Math.max(xem, t);
    while (goi.length > 2 && goi[1].t <= xem) goi.shift();
    const a = goi[0], b = goi[1] && xem >= a.t ? goi[1] : a, u = b.t > a.t ? Math.min(1, (xem - a.t) / (b.t - a.t)) : 0;
    van.t = xem;
    veXe(a, b, u, dt);
    veNguoi(a, b, u, dt);
    van.bom.length = 0;
    for (const q of a.bom) {
      const p = b.bom.find(p => p.id == q.id) || q;
      van.bom.push({id: q.id, hoa: q.hoa, r: van.ds[q.r], x: lerp(q.x, p.x, u), y: lerp(q.y, p.y, u), z: lerp(q.z, p.z, u), t: xem + q.id});
    }
    Object.assign(van.bo, {i: a.bo.i, thu: a.bo.thu, con: a.bo.con - (xem - a.t), r: lerp(a.bo.r, b.bo.r, u), rSau: BO[a.bo.i].r, st: BO[a.bo.i].st});
    for (const q of van.thung) q.cao = Math.max(0, q.cao - dt * 5);
    while (sk.length && sk[0].t <= xem) lamSk(sk.shift().e);
  };

  // ---- sự kiện: chuyện của mình thì báo ngay, chuyện của người khác đợi cho khớp hình
  const cuaMinh = ([k, a, b]) => /^(dem|bo|thung|tha|trungxe)$/.test(k) || /^(trung|ha|guc|cuu)$/.test(k) && (a == minh().id || b == minh().id) || /^(nhat|tiemxong)$/.test(k) && a == minh().id;
  const lamSk = ([k, ...x]) => {
    const {ds} = van, r = ds[x[0]], toi = minh(), oto = id => van.xe.find(c => c.id == id), q = {x: x[0], y: x[1], z: x[2]};
    switch (k) {
      case 'ban': {
        if (r == toi) return;
        r.giat = 1;
        const cu = van.tieng.find(q => q.r == r);
        cu ? Object.assign(cu, {x: r.x, z: r.z, t: van.t}) : van.tieng.push({r, x: r.x, z: r.z, t: van.t});
        return bao({k, r, den: {x: x[1], y: x[2], z: x[3]}, nguoi: !!(x[4] & 1), trong: !!(x[4] & 2)});
      }
      case 'trung': return bao({k, r, ai: ds[x[1]] || null, dau: !!x[2], st: x[3]});
      case 'ha': {
        const ai = ds[x[1]] || null;
        if (r.chet < 0) { if (r.xe) r.xe.ghe[r.ghe] = null; Object.assign(r, {chet: 0, bop: false, xe: null, mau: 0, guc: -1, tiem: -1}); }
        if (ai && ai != r) { ai.ha++; van.ha[ai.doi]++; }
        return bao({k, r, ai, dau: !!x[2], sung: x[3], bo: !!x[4]});
      }
      case 'guc': return bao({k, r, ai: ds[x[1]] || null, dau: !!x[2], sung: x[3]});
      case 'cuu': return bao({k, r, ai: ds[x[1]] || null});
      case 'tiem': case 'doi': return r != toi && bao({k, r}); // của mình thì đã kêu lúc bấm
      case 'tiemxong': return bao({k, r});
      case 'khoi': van.khoi = van.khoi.filter(c => van.t - c.t < 30); van.khoi.push({...q, t: van.t}); return bao({k, q});
      case 'trungxe': return r == toi && bao({k, r, c: oto(x[1])});
      case 'len': case 'xuong': { const c = oto(x[1]); return r != toi && c && bao({k, r, c}); } // của mình thì doiChieu báo
      case 'va': { const c = oto(x[0]); return c && c != laiXe(toi) && bao({k, c, manh: x[1]}); }
      case 'nhat': return bao({k, r, q: {to: !!x[1], k: LOAI_DO[x[2]], s: KHAU[x[3]]}});
      case 'bo': return bao({k, e: x[0], cuoi: !!x[1]});
      case 'no': return bao({k, q, choang: x[3] == 1, lon: x[3] == 2});
      case 'cham': return bao({k, q});
      case 'dem': return bao({k, n: x[0]});
      case 'tha': return bao({k});
      case 'thung': return datThung(x[0]);
    }
  };
  const datThung = L => {
    const cu = [...van.thung];
    van.thung.length = 0;
    for (const [x, y, z, cao, to, k, s] of L) {
      const m = {k: LOAI_DO[k], s: KHAU[s], dan: SUNG[KHAU[s]]?.bang};
      van.thung.push(cu.find(q => q.x == x && q.z == z && q.k == m.k && q.s == m.s) || {x, y, z, cao, ...m, ...(to && {to: true})});
    }
  };

  // ---- vào trận, hết trận
  const vaoTran = x => {
    goi = [];
    sk = [];
    cho = [];
    gom = [];
    lam = {};
    tich = xem = 0;
    lechGio = that = truoc = moc = null;
    lech = {x: 0, y: 0, z: 0, yaw: 0};
    so = x.nhan;
    net.dang = true;
    giuaTran = x.t > 0;
    van.khach = true;
    khiVao();
    van.moi(0, null, x.ds, x.minh);
    van.ds.forEach((r, i) => { r.ha = x.ds[i].ha; if (x.ds[i].chet) r.chet = 30; });
    van.ha = [...x.ha];
    van.bo = boMoi();
    mauXe = new Map(van.xe.map(c => [c.id, {...c}]));
    datThung(x.thung);
    if (x.t > 0) { // vừa nối lại giữa trận
      van.pha = 'choi';
      bao({k: 'dem', n: 0});
    }
  };
  const nhanTran = buf => {
    if (!net.dang) return;
    const g = moTran(buf), cu = goi.at(-1), d = g.t - bay();
    if (g.nguoi.length != van.ds.length) return;
    for (const [id, c] of cu?.xe || []) if (!g.xe.has(id) && g.con >> id & 1) g.xe.set(id, c); // xe không đổi thì máy chủ không gửi lại
    lechGio = lechGio == null || !g.t ? d : Math.max(d, lechGio - .002);
    if (cu && g.t <= cu.t) goi.pop();
    goi.push(g);
    if (goi.length > 40) goi.shift();
    if (g.pha == 'choi' && van.pha == 'dem') van.pha = 'choi';
    if (minh().chet < 0 && g.pha == 'choi') doiChieu(g);
  };
  const het = x => {
    if (!net.dang) return;
    for (const q of sk) lamSk(q.e);
    sk = [];
    net.dang = false;
    x.ds.forEach(([ha, st, chet], i) => { const r = van.ds[i]; r.ha = ha; r.st = st; if (chet && r.chet < 0) r.chet = 0; if (!chet) r.chet = -1; });
    Object.assign(van, {ha: x.ha, xong: x.doi, t: x.t, pha: 'xong'});
    bao({k: 'xong', doi: x.doi});
  };

  const noi = ketNoi({
    nhi: b => new Uint8Array(b, 0, 1)[0] == 6 && nhanTran(b),
    mat: ma => { net.noi = false; net.tim = false; nghe({k: 'mat', khac: ma === 4001}); },
    chu: x => {
      if (x.k == 'chao') {
        if (x.pb != PB_BAN) {
          noi.thoi();
          return nghe({k: 'loi', t: 'Game vừa được cập nhật. Hãy tải lại trang.'});
        }
        Object.assign(net, {id: x.id, ten: x.ten, noi: true, phong: x.phong ? net.phong : null});
        if (!x.phong) net.dang = false;
        ve(x.ve);
      } else if (x.k == 'ds') { net.ds = x; if (!x.tim) net.tim = false; }
      else if (x.k == 'ten') net.ten = x.ten;
      else if (x.k == 'phong') Object.assign(net, {phong: x, tim: false});
      else if (x.k == 'roi') Object.assign(net, {phong: null, dang: false});
      else if (x.k == 'tran') vaoTran(x);
      else if (x.k == 'sk') { if (net.dang) for (const e of x.d) cuaMinh(e) ? lamSk(e) : sk.push({t: x.t, e}); }
      else if (x.k == 'kq') het(x);
      nghe(x);
    }
  });
  noi.chaoHoi = () => ({ban: 1, ve: ve(), ten: net.ten || nho.get('ten') || ''});

  return Object.assign(net, {
    mo() { if (!net.daMo) { net.daMo = true; noi.mo(); } },
    gui: noi.gui,
    lam(k) { lam[k] = true; }, // nhảy, nạp, ném bom, lên xuống xe, đổi ghế: đi kèm nhịp kế tiếp
    get tre() { return noi.tre; },
    // mỗi khung hình
    nhip(dt) {
      const r = minh();
      if (!net.dang || !r) return;
      if (net.noi && van.pha == 'choi' && r.chet < 0 && (that || !giuaTran)) {
        that ? tra(r) : that = truoc = giu(r);
        tich = Math.min(.2, tich + dt);
        while (tich >= DT) {
          tich -= DT;
          truoc = that;
          motLenh(r);
          that = giu(r);
          if (gom.length > 1) guiGom();
        }
        const k = Math.exp(-dt * 12);
        for (const q in lech) lech[q] *= k;
        hien(r);
      }
      noiSuy(dt);
    }
  });
}
