// Loạn 12 Linh Thú qua mạng, phía người chơi. Máy chủ là trọng tài, ở đây lo cho mượt (cùng cách với ../shooter/net.js):
//   mình       đi, nhảy, dồn lực, ném là thấy ngay (tính trước bằng đúng luật của máy chủ), máy chủ báo lệch thì tính lại từ chỗ đúng rồi trượt êm về đó
//   còn mình ném  bay ngay một quả đoán trước; quả thật của máy chủ tới sau thì giấu đi cho tới khi nó nổ, nảy hay bị hất trả
//   người khác, linh thú, còn của họ  vẽ chậm hơn máy chủ chừng 0,1 giây để lúc nào cũng có hai hình mà nối ở giữa
// Ghi kết quả thẳng vào `van` nên phần hình, tiếng, bảng tin ở index.js dùng y như khi đấu với máy.
import {ketNoi} from '../network/connection.js';
import {XE} from '../shooter/car-size.js';
import {boMoi} from '../shooter/zone.js';
import {BO, DO, NV, O_TO, ROI, THANG} from './rules.js';
import {apLenh, DT, ganRieng, goiLenh, KDO, khacRieng, moTran, PB_CON, spCua, tachRieng, tronGoc} from './net-protocol.js';

const OTO = ['x', 'z', 'y', 'yaw', 'v', 'be', 'vuong', 'ngua', 'nghieng', 'lan', 'va'];
const lerp = (a, b, t) => a + (b - a) * t, goc = a => Math.atan2(Math.sin(a), Math.cos(a)), lerpGoc = (a, b, t) => a + goc(b - a) * t;
const chep = (o, K) => { const r = {}; for (const k of K) r[k] = o[k]; return r; };

// nghe(tin): sảnh và phòng chờ đổi; khiVao(): bắt đầu một trận
export function noiMang({van, khu, bao, nho, nghe, khiVao}) {
  const net = {id: 0, ten: '', noi: false, phong: null, ds: null, tim: false, dang: false};
  const ve = v => { try { return v === undefined ? sessionStorage.getItem('chaybay.con') : sessionStorage.setItem('chaybay.con', v); } catch { return null; } };
  let goi = [], sk = [], lechGio = null, tre = .11, xem = 0; // hình trận đã nhận, sự kiện chờ tới giờ, đồng hồ máy chủ trừ đồng hồ mình
  let so = 0, cho = [], gom = [], tich = 0, lam = {}; // lệnh đã gửi mà máy chủ chưa trả lời
  let doiCho = false; // vừa nối lại hay vừa được chuộc về: chờ máy chủ báo chỗ đứng rồi mới cho đi
  let moc = null, that = null, truoc = null, lech = {x: 0, y: 0, z: 0, yaw: 0}, mauXe = new Map();
  let quaCo = new Map(), thuCo = new Map(); // còn và linh thú đang có, theo số của máy chủ
  const bay = () => performance.now() / 1000, minh = () => van.toi, laiXe = r => r.xe && !r.ghe ? r.xe : null;

  // ---- mình: chỗ đứng thật (`that`) khác chỗ vẽ (đã nối giữa hai nhịp và trượt êm)
  const giu = r => { const c = laiXe(r); return {n: tachRieng(r), c: c && chep(c, OTO)}; };
  const tra = r => {
    if (!that) return;
    Object.assign(r, chep(that.n, ['x', 'y', 'z', 'h']));
    const c = laiXe(r);
    if (c && that.c) Object.assign(c, that.c);
    else if (r.xe) van.lamXe.dat(r); // khách: ngồi đâu theo xe đó
  };
  const hien = r => {
    if (!that || r.cuoi) return;
    if (r.xe && r.ghe) return van.lamXe.dat(r);
    const k = tich / DT, c = laiXe(r), a = c ? truoc.c || that.c : truoc.n, b = c ? that.c : that.n, o = c || r;
    if (!b) return;
    for (const q of ['x', 'y', 'z']) o[q] = lerp(a[q], b[q], k) + lech[q];
    if (c) {
      c.yaw = lerpGoc(a.yaw, b.yaw, k) + lech.yaw;
      van.lamXe.dat(r);
    } else r.h = lerp(a.h, b.h, k);
  };
  // làm một lệnh lên mình; xe cộ thì chỉ máy chủ được quyết
  const lamLenh = (r, h) => {
    apLenh(r, h);
    if (h.nhay) van.nhay(r);
    if (h.nap) van.don.lay(r);
    if (h.do) van.don.dungDo(r);
    van.motNhip(r, DT);
  };
  const motLenh = r => {
    const {yaw, pitch, nham, lucMuon} = r;
    const h = {
      so: ++so, a: Math.round(r.di[0] * 127), b: Math.round(r.di[1] * 127), yaw, pitch, nham: nham || {x: r.x + Math.sin(yaw) * 20, y: r.y, z: r.z + Math.cos(yaw) * 20}, lucMuon: lucMuon ?? null,
      nhanh: r.nhanh, ngam: r.ngam, bop: r.bop, phanh: r.phanh, cui: r.cuiMuon, cau: r.cau, giu: r.giu, ...lam
    };
    lam = {};
    lamLenh(r, h);
    Object.assign(r, {yaw: yaw + goc(r.yaw - tronGoc(yaw)), pitch: pitch + r.pitch - tronGoc(pitch), nham, lucMuon}); // trả góc nhìn thật, cộng thêm độ xoay của xe
    h.sau = giu(r);
    cho.push(h);
    gom.push(h);
    if (cho.length > 150) cho.shift();
  };
  const guiGom = () => {
    if (gom.length) noi.nhi(goiLenh(gom[0].so, gom));
    gom = [];
  };

  // Máy chủ báo: sau khi làm lệnh số `nhan` thì mình ra sao. Khớp thì thôi, lệch thì tính lại từ đó
  const doiChieu = g => {
    const r = minh(), o = g.rieng, me = g.nguoi[r.id];
    if (!o) return;
    if (r.chet >= 0) { // được chuộc về
      Object.assign(r, {chet: -1, daChuoc: true, xe: null, ghe: 0, cuoi: null});
      that = truoc = moc = null;
      cho = [];
      doiCho = true;
    }
    Object.assign(r, {mau: me.mau, giap: me.giap, daChuoc: me.daChuoc});
    const veCu = laiXe(r) ? chep(r.xe, ['x', 'y', 'z', 'yaw']) : {x: r.x, y: r.y, z: r.z, yaw: 0};
    tra(r);
    while (cho.length && cho[0].so < o.nhan) cho.shift();
    if (cho[0]?.so == o.nhan) moc = cho.shift();
    const e = moc?.so == o.nhan ? moc : null;
    // lên, xuống, đổi ghế, bay theo còn là do máy chủ cho phép
    const xe = me.xe < 0 ? null : layXe(me.xe, g), xeCu = r.xe, doi = xe != r.xe || xe && me.ghe != r.ghe, cuoi = me.cuoi ? true : null, doiCuoi = cuoi != r.cuoi;
    if (doi) {
      if (xeCu) xeCu.ghe[r.ghe] = null;
      Object.assign(r, {xe, ghe: xe ? me.ghe : 0, bop: false, lucXe: van.t});
      if (xe) { xe.ghe[r.ghe] = r; r.cuiMuon = false; }
      bao({k: xe ? 'len' : 'xuong', r, c: xe || xeCu});
    }
    r.cuoi = cuoi;
    let sai = doi || doiCuoi || !e || !that;
    if (!sai) {
      const b = e.sau;
      if (o.lai) sai = !b.c || Math.hypot(o.lai.x - b.c.x, o.lai.z - b.c.z) > .02 || Math.abs(goc(o.lai.yaw - b.c.yaw)) > .01 || Math.abs(o.lai.v - b.c.v) > .2;
      if (!sai) {
        const k = r.xe || cuoi ? {...b.n, ...chep(o, ['x', 'y', 'z', 'h', 'vx', 'vz', 'vy'])} : b.n; // ngồi xe hay bay theo còn thì chỗ đứng không do mình đi
        sai = !!khacRieng(o, k);
        if (sai) net.khac = khacRieng(o, k);
      }
    }
    if (!sai) return hien(r);
    ganRieng(r, o);
    if (o.lai) Object.assign(r.xe, o.lai);
    else if (r.xe) van.lamXe.dat(r);
    truoc = giu(r);
    if (e) e.sau = truoc;
    const K = ['bop', 'nhanh', 'ngam', 'phanh', 'cuiMuon', 'cau', 'giu', 'yaw', 'pitch', 'nham', 'lucMuon', 'giat'], cu = chep(r, K), [a, b] = r.di;
    van.im = true;
    for (const h of cho) {
      truoc = giu(r);
      lamLenh(r, h);
      h.sau = giu(r);
    }
    van.im = false;
    Object.assign(r, cu);
    r.di[0] = a;
    r.di[1] = b;
    that = giu(r);
    lech = {x: 0, y: 0, z: 0, yaw: 0};
    hien(r);
    if (doi || cuoi || doiCuoi) return;
    const v = laiXe(r) || r, d = {x: veCu.x - v.x, y: veCu.y - v.y, z: veCu.z - v.z, yaw: laiXe(r) ? goc(veCu.yaw - v.yaw) : 0}, xa = Math.hypot(d.x, d.z);
    if (xa > .02 && !doiCho) {
      net.lechNhat = Math.max(net.lechNhat || 0, xa);
      net.soLech = (net.soLech || 0) + 1;
    }
    if (xa < 3) lech = d;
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
      const A = a.nguoi[i], B = b.nguoi[i], gan = Math.hypot(A.x - B.x, A.z - B.z) < 6 && A.xe == B.xe, k = gan ? u : 0;
      r.rot = B.rot;
      if (r.chet >= 0) r.chet += dt;
      if (r == toi) { // mình sống hay chết thì nghe theo sự kiện; chỉ khi bay theo quả còn mới lấy chỗ từ máy chủ
        if (r.chet < 0 && r.cuoi && A.cuoi) Object.assign(r, {x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k), h: lerp(A.h, B.h, k)});
        return;
      }
      if (A.chet && r.chet < 0) Object.assign(r, {chet: 0, xe: null, vx: 0, vz: 0});
      else if (!A.chet && r.chet > 1) r.chet = -1; // được chuộc về
      r.xe = r.chet >= 0 || A.xe < 0 ? null : van.xe.find(c => c.id == A.xe) || null;
      r.ghe = A.ghe;
      if (r.xe) {
        r.xe.ghe[r.ghe] = r;
        van.lamXe.dat(r);
      } else Object.assign(r, {x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k), h: lerp(A.h, B.h, k), vx: A.vx, vz: A.vz});
      Object.assign(r, chep(A, ['mau', 'giap', 'nap', 'luc', 'cam', 'dan', 'hung', 'khien', 'cham', 'choang', 'dup', 'hang', 'batTu', 'ngam', 'nhanh', 'daChuoc', 'cuoi']));
      Object.assign(r, {cui: lerp(A.cui, B.cui, u), pitch: lerp(A.pitch, B.pitch, u), yaw: lerpGoc(A.yaw, B.yaw, u), da: A.da ? {c: NV[r.nv].chieu[A.da - 1]} : null});
      r.giat = Math.max(0, r.giat - dt * 3.2);
    });
    if (toi.xe) {
      toi.xe.ghe[toi.ghe] = toi;
      van.lamXe.dat(toi);
    }
  };
  const veBay = (a, b, u, dt) => {
    // quả đoán trước của mình: còn thì giấu quả thật đi
    for (const q of van.qua) if (q.doan) van.don.bayDoan(q, dt);
    const giau = new Set(), doan = van.qua.filter(q => {
      if (!q.doan || (q.so == null ? q.t > (q.den?.t ?? 1.3) + 1 : !quaCo.has(q.so))) return false;
      giau.add(q.so);
      return true;
    });
    for (const [id, q] of quaCo) {
      const A = a.qua.get(id), B = b.qua.get(id) || A;
      if (!A) { if (a.t > q.luc0 + .01) quaCo.delete(id); q.hien = false; continue; }
      const k = B && Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z) < 8 ? u : 0, x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), z = lerp(A.z, B.z, k);
      if (q.hien && dt) Object.assign(q, {vx: (x - q.x) / dt || q.vx, vy: (y - q.y) / dt || q.vy, vz: (z - q.z) / dt || q.vz});
      Object.assign(q, {x, y, z, t: Math.max(0, xem - q.t0), hien: !giau.has(id)});
    }
    van.qua.length = 0;
    van.qua.push(...doan.filter(q => q.so == null || quaCo.has(q.so)), ...[...quaCo.values()].filter(q => q.hien));
    // linh thú
    for (const [id, A] of a.thu) {
      const B = b.thu.get(id) || A, r = van.ds[A.r], k = Math.hypot(A.x - B.x, A.z - B.z) < 8 ? u : 0, x = lerp(A.x, B.x, k), z = lerp(A.z, B.z, k);
      let o = thuCo.get(id);
      if (!o || o.r != r) { thuCo.set(id, o = {r, doi: r.doi, c: NV[r.nv].chieu[2], x, z, t: 0, di: id * 1.3, da: new Map(), con: 9}); van.thu.push(o); }
      o.di += Math.hypot(x - o.x, z - o.z);
      o.t += dt;
      o.da.set(0, A.can);
      Object.assign(o, {x, z, y: lerp(A.y, B.y, k), h: lerp(A.h, B.h, k), yaw: lerpGoc(A.yaw, B.yaw, k), toi: A.dap || null, hen: A.dap ? lerp(A.hen, B.dap && B.hen >= A.hen ? B.hen : A.hen, u) : 0, dap: A.dap ? {...A.dap, y: khu.nen.cao(A.dap.x, A.dap.z) ?? A.y} : null});
    }
    for (const [id, o] of thuCo) if (!a.thu.has(id)) thuCo.delete(id), van.thu.splice(van.thu.indexOf(o), 1);
    // vùng trên đất
    for (let i = van.vung.length; i--;) {
      const s = van.vung[i];
      s.t += dt;
      s.con = Math.max(.02, s.con - dt);
      if (!a.vung.has(s.id) && a.t > s.luc0 + .01) van.vung.splice(i, 1);
    }
  };
  // Người khác, xe, còn, linh thú, vòng bo ở đúng thời điểm đang xem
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
    while (sk.length && sk[0].t <= xem) { const {t, e} = sk.shift(); lamSk(e, t); }
    veXe(a, b, u, dt);
    veNguoi(a, b, u, dt);
    veBay(a, b, u, dt);
    a.cot.forEach((h, i) => { van.cot[i].hoi = h; });
    Object.assign(van.bo, {i: a.bo.i, thu: a.bo.thu, con: a.bo.con - (xem - a.t), r: lerp(a.bo.r, b.bo.r, u), rSau: BO[a.bo.i].r, st: BO[a.bo.i].st});
    for (const q of van.thung) q.cao = Math.max(0, q.cao - dt * 5);
  };

  // ---- sự kiện: chuyện của mình thì báo ngay, chuyện của người khác đợi cho khớp hình
  const NGAY = new Set(['dem', 'bo', 'thung', 'tha', 'doigio']), MINH = new Set(['trung', 'ha', 'nhat', 'hung', 'hoi', 'choang', 'nhom', 'trungxe', 'chuoc']), TU_LAM = new Set(['da', 'chieu', 'dungdo']);
  const cuaMinh = ([k, a, b]) => NGAY.has(k) || MINH.has(k) && (a == minh().id || k == 'trung' && b == minh().id || k == 'ha' && b == minh().id);
  const denCua = d => d && {x: d[0], y: d[1], z: d[2], t: d[3]};
  // còn vừa ra tay: ghi sổ ngay lúc nhận tin, hình trận cần tới nó trước khi tới giờ báo
  const ghiQua = ([, rid, id, loai, x, y, z, vx, vy, vz, to, luc, den], t) => {
    const r = van.ds[rid], sp = spCua(r, loai), q = {id, r, doi: r.doi, loai, sp, n: sp.n, ban: loai == 'thuong', roi: loai == 'thuong' ? THANG.roi : ROI, x, y, z, vx, vy, vz, to, luc, den: denCua(den), t: 0, t0: t, luc0: t, da: new Set()};
    quaCo.set(id, q);
    if (r != minh()) return;
    const d = van.qua.find(q => q.doan && q.so == null && q.loai == loai);
    if (d) { d.so = id; q.coDoan = true; }
  };
  const boDoan = id => { const i = van.qua.findIndex(q => q.doan && q.so == id); if (i >= 0) van.qua.splice(i, 1); };
  const datVung = ([id, x, y, z, con, ai, c, t], luc) => {
    const r = van.ds[ai], sp = c == 3 ? DO.long : NV[r.nv].chieu[c], s = {...sp.vung, id, x, y, z, con, ai: r, doi: r.doi, c: sp, t, luc0: luc};
    van.vung.push(s);
    return s;
  };
  const lamSk = ([k, ...x], t) => {
    const {ds} = van, r = ds[x[0]], toi = minh(), oto = id => van.xe.find(c => c.id == id), q = {x: x[0], y: x[1], z: x[2]};
    if (TU_LAM.has(k) && r == toi) return; // của mình thì đã kêu lúc bấm
    switch (k) {
      case 'nem': {
        const o = quaCo.get(x[1]);
        if (!o || o.coDoan) return;
        r.giat = 1;
        r.lucBan = van.t;
        const cu = van.tieng.find(q => q.r == r);
        cu ? Object.assign(cu, {x: r.x, z: r.z, t: van.t}) : van.tieng.push({r, x: r.x, z: r.z, t: van.t});
        return bao({k, r, q: o});
      }
      case 'do': {
        const o = quaCo.get(x[1]);
        boDoan(x[1]);
        if (o) Object.assign(o, {r, doi: r.doi, loai: 'tra', thang: false, ban: false, x: x[2], y: x[3], z: x[4], den: denCua(x[5]), t0: t});
        return o && bao({k, r, q: o});
      }
      case 'nay': {
        const o = quaCo.get(x[0]);
        boDoan(x[0]);
        if (o) Object.assign(o, {x: x[1], y: x[2], z: x[3], den: denCua(x[4])});
        return o && bao({k, q: o});
      }
      case 'da': case 'chieu': return bao({k, r, c: NV[r.nv].chieu[x[1]]});
      case 'bung': return bao({k, ...q, r: x[3], doi: x[4], ai: ds[x[5]], loai: x[6], s: {hoi: x[7]}});
      case 'vung': return bao({k, s: datVung(x, t)});
      case 'cham': return bao({k, q: {...q, doi: x[3]}, r: ds[x[4]]});
      case 'chan': return bao({k, q});
      case 'can': return bao({k, o: {r}, r: ds[x[1]]});
      case 'tan': return bao({k, o: {r, x: x[1], y: x[2], z: x[3]}});
      case 'hung': case 'choang': case 'chuoc': return bao({k, r});
      case 'nhat': return bao({k, r, tim: !!x[1]});
      case 'hoi': return bao({k, r, n: x[1]});
      case 'nhom': return bao({k, ai: r, so: x[1]});
      case 'doigio': van.gio = {x: x[0], z: x[1], cap: x[2], con: 99}; return bao({k});
      case 'vong': return bao({k, r, cot: van.cot[x[1]], ve: ds[x[2]]});
      case 'dungdo': return bao({k, r, do: KDO[x[1]]});
      case 'trung':
        if (r.chet < 0) r.mau = x[5];
        return bao({k, r, ai: ds[x[1]] || null, st: x[2], sung: x[3], dau: !!x[4], bo: !!x[6]});
      case 'ha': {
        const ai = ds[x[1]] || null;
        if (r.chet < 0) {
          if (r.xe) r.xe.ghe[r.ghe] = null;
          Object.assign(r, {chet: 0, bop: false, giu: -1, cam: -1, luc: 0, da: null, cuoi: null, xe: null, mau: 0, khien: 0, choang: 0});
        }
        if (ai && ai != r) { ai.ha++; van.ha[ai.doi]++; }
        return bao({k, r, ai, sung: x[2], dau: !!x[3], bo: !!x[4]});
      }
      case 'trungxe': { const c = oto(x[1]); return c && bao({k, r, c}); }
      case 'len': case 'xuong': { const c = oto(x[1]); return r != toi && c && bao({k, r, c}); } // của mình thì doiChieu báo
      case 'va': { const c = oto(x[0]); return c && c != laiXe(toi) && bao({k, c, manh: x[1]}); }
      case 'bo': return bao({k, e: x[0], cuoi: !!x[1]});
      case 'dem': return bao({k, n: x[0]});
      case 'tha': return bao({k});
      case 'thung': return datThung(x[0]);
    }
  };
  const datThung = L => {
    const cu = [...van.thung];
    van.thung.length = 0;
    for (const [x, y, z, cao, to] of L) van.thung.push(cu.find(q => q.x == x && q.z == z) || {x, y, z, cao, ...(to == 1 && {to: true}), ...(to == 2 && {k: 'tim'})});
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
    quaCo = new Map();
    thuCo = new Map();
    so = x.nhan;
    net.dang = true;
    doiCho = x.t > 0;
    van.khach = true;
    khiVao();
    van.moi(0, null, undefined, {ds: x.ds, minh: x.minh});
    van.ds.forEach((r, i) => { r.ha = x.ds[i].ha; if (x.ds[i].chet) r.chet = 30; });
    van.ha = [...x.ha];
    van.bo = boMoi();
    van.gio = {x: x.gio[0], z: x.gio[1], cap: x.gio[2], con: 99};
    mauXe = new Map(van.xe.map(c => [c.id, {...c}]));
    datThung(x.thung);
    for (const s of x.vung) datVung(s, x.t);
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
    if (g.pha == 'choi') doiChieu(g);
  };
  const het = x => {
    if (!net.dang) return;
    for (const q of sk) lamSk(q.e, q.t);
    sk = [];
    net.dang = false;
    x.ds.forEach(([ha, st, chet], i) => { const r = van.ds[i]; r.ha = ha; r.st = st; if (chet && r.chet < 0) r.chet = 0; if (!chet) r.chet = -1; });
    van.qua.length = van.vung.length = van.thu.length = 0;
    Object.assign(van, {ha: x.ha, xong: x.doi, t: x.t, pha: 'xong'});
    bao({k: 'xong', doi: x.doi});
  };

  const noi = ketNoi({
    nhi: b => new Uint8Array(b, 0, 1)[0] == 6 && nhanTran(b),
    mat: ma => { net.noi = false; net.tim = false; nghe({k: 'mat', khac: ma === 4001}); },
    chu: x => {
      if (x.k == 'chao') {
        if (x.pb != PB_CON) {
          noi.thoi();
          return nghe({k: 'loi', t: 'Game vừa được cập nhật. Hãy tải lại trang.'});
        }
        Object.assign(net, {id: x.id, ten: x.ten, noi: true, phong: x.phong ? net.phong : null});
        if (!x.phong) net.dang = false;
        ve(x.ve);
      } else if (x.k == 'ds') { net.ds = x; net.tim = false; }
      else if (x.k == 'ten') net.ten = x.ten;
      else if (x.k == 'phong') Object.assign(net, {phong: x, tim: false});
      else if (x.k == 'roi') Object.assign(net, {phong: null, dang: false});
      else if (x.k == 'loi') net.tim = false;
      else if (x.k == 'tran') vaoTran(x);
      else if (x.k == 'sk') {
        if (net.dang) for (const e of x.d) {
          if (e[0] == 'nem') ghiQua(e, x.t);
          cuaMinh(e) ? lamSk(e, x.t) : sk.push({t: x.t, e});
        }
      } else if (x.k == 'kq') het(x);
      nghe(x);
    }
  });
  noi.chaoHoi = () => ({con: 1, ve: ve(), ten: net.ten || nho.get('ten') || ''});

  return Object.assign(net, {
    mo() { if (!net.daMo) { net.daMo = true; noi.mo(); } },
    gui: noi.gui,
    lam(k) { lam[k] = true; }, // nhảy, lấy còn, đồ nghề, lên xuống xe, đổi ghế: đi kèm nhịp kế tiếp
    get tre() { return noi.tre; },
    // mỗi khung hình
    nhip(dt) {
      const r = minh();
      if (!net.dang || !r) return;
      if (net.noi && van.pha == 'choi' && r.chet < 0 && (that || !doiCho)) {
        that ? tra(r) : that = truoc = giu(r);
        doiCho = false;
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
