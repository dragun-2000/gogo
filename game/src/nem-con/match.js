// Trận ném còn, với máy hoặc qua mạng (net.js, server/spirit-room.js): đi lại, vòng bo, xe, thùng, thắng thua giống Shoot (../shooter/match.js); đòn ném, chiêu, gió, cây còn ở throws.js.
// Máy người chơi qua mạng đặt `van.khach`: chỉ tính trước phần của mình, trúng hay chết do máy chủ báo; `van.im`: đang tính lại chuyện cũ, khỏi kêu.
// Không đụng tới màn hình; phần hình nghe qua `bao(sự kiện)`.
import {BO, BAT_TU, CHAM, COT, DOI, G, HOI_MAU, NHIN, NV, TOC, TOC_NGAM, TOC_NHANH, VJ} from './rules.js';
import {TAM, boMoi, cachTam, nhipBo} from '../shooter/zone.js';
import {BAI_XE, NHA as NHA_SUNG} from '../shooter/roads.js';

// Ném còn đánh giữa phố, ai tới trước thì được chỗ tốt: hai đội phải cách Ngã Ba như nhau (300 m). Chỗ của đấu súng lệch 62 m, để vậy thì Đội Đỏ thắng 7 trên 10 trận.
const LUI = 62, NHA = [NHA_SUNG[0], NHA_SUNG[1] - LUI], BAI = BAI_XE.map(g => g.doi == 1 ? {...g, m: g.m - LUI} : g);
import {oTo} from '../shooter/cars.js';
import {tiepTe} from '../shooter/crates.js';
import {nghi} from './bots.js';
import {traiTim} from './hearts.js';
import {donDanh} from './throws.js';

// Đội hình: cả trận không ai trùng ai. Mỗi việc có số người chẵn, chia đôi cho hai đội: cứu, đỡ, cơ động, khống chế, đánh mạnh. 6 đấu 6 là đủ 12 con giáp
const VIEC = [['nai', 'heo'], ['trau', 'cho'], ['rai', 'meo'], ['ot', 'co', 'ga', 'chuot'], ['soc', 'ngua']];
const xaoTron = L => { for (let i = L.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
// n người mỗi đội; toi: nhân vật của người chơi, luôn đứng đầu đội mình. Trả về [đội mình, đội kia]
export const doiThu = k => { const v = VIEC.find(v => v.includes(k)); return v[v.indexOf(k) ^ 1]; }; // người cùng việc ở đội kia
const doiHinh = (n, toi) => {
  const A = [], B = [];
  for (const v of VIEC) {
    const L = xaoTron([...v]), i = L.indexOf(toi);
    if (i > 0) [L[0], L[i]] = [L[i], L[0]];
    L.forEach((k, j) => (j % 2 == 0 ? A : B).push(k));
  }
  // thiếu chỗ thì bớt từng cặp cùng việc, để hai đội vẫn ngang nhau
  const giu = xaoTron(A.map((_, i) => i)).sort((a, b) => (A[b] == toi) - (A[a] == toi)).slice(0, n);
  return [giu.map(i => A[i]), xaoTron(giu.map(i => B[i]))];
};
const NGOI = .39; // ngồi xe thì thấp xuống bấy nhiêu

export function tranDau({khu, P, soMoiDoi, bao: bao_}) {
  const {nen, dung, tia} = khu, ds = [], bao = e => van.im || bao_(e);
  const van = {ds, bo: boMoi(), ha: [0, 0], xong: -1, t: 0, pha: 'cho', qua: [], vung: [], thu: [], tieng: [], cot: [], gio: {x: 0, z: 0, cap: 0, con: 0}, muc: null, toi: null, khach: false, im: false, theoLenh: null};
  const xe = oTo({khu, van, bao, P, bai: BAI}), te = tiepTe({khu, van, bao: e => { if (e.k == 'nhat') don.dayTui(e.r); bao(e); }}), tim = traiTim({khu, van, bao});
  const con = van.con = d => ds.reduce((n, r) => n + (r.doi == d && r.chet < 0 ? 1 : 0), 0);

  // cây còn: đứng ven đường, dựng một lần
  van.cot = COT.cho.map((m, i) => { const a = P(m, i == 1 ? 0 : 2.6), p = khu.cho(a.x, a.z), g = nen.cao(p.x, p.z) ?? 0; return {...p, goc: g, y: g + COT.cao, hoi: 0}; });
  const sinh = r => {
    const a = P(NHA[r.doi] + (r.i - 2) * 2.2 * (r.doi ? 1 : -1), (r.i % 2 ? 1 : -1) * 1.6), p = khu.cho(a.x, a.z);
    Object.assign(r, {
      x: p.x, z: p.z, xCu: p.x, zCu: p.z, y: nen.cao(p.x, p.z) ?? 0, h: 0, vy: 0, vx: 0, vz: 0, mau: NV[r.nv].mau, mauToi: NV[r.nv].mau, giap: 0, chet: -1, batTu: BAT_TU, cui: 0, cuiMuon: false,
      yaw: Math.atan2(TAM.x - p.x, TAM.z - p.z), pitch: r.may ? 0 : NHIN, hoi: 0, giat: 0, tan: 0, luc: 0, nap: -1, dan: NV[r.nv].con.tui, bom: 0, khien: 0, khienQua: 0, da: null, chieu: [0, 0, 0], hung: 0,
      cam: -1, giu: -1, giuLau: 0, lucMuon: null, cau: false, boThoi: false, cham: 0, choang: 0, hetChoang: 0, dup: 0, hang: 0, cuoi: null, sap: null, do: null, daChuoc: false,
      yen: 99, di: [0, 0], nhanh: false, ngam: false, bop: false, phanh: false, xe: null, ghe: 0, lucXe: -99, lucBan: -99, nham: null, nao: {}
    });
  };
  // chuộc về: hiện ra dưới gốc cây còn
  van.chuoc = (r, c) => {
    const {ha, st} = r, g = Math.random() * 6.283, p = khu.cho(c.x + Math.sin(g) * 3, c.z + Math.cos(g) * 3);
    sinh(r);
    Object.assign(r, {...p, xCu: p.x, zCu: p.z, y: nen.cao(p.x, p.z) ?? c.goc, ha, st, mau: r.mauToi * COT.lai, batTu: 3, daChuoc: true});
    bao({k: 'chuoc', r});
  };
  // mang: {ds: [{doi, ten, nv}], minh: số thứ tự của mình}, chỉ có khi chơi qua mạng
  van.moi = (doi, muc, nv = 'ot', mang = null) => {
    const hai = doiHinh(soMoiDoi, nv), hinh = doi ? [hai[1], hai[0]] : hai;
    ds.length = van.qua.length = van.vung.length = van.thu.length = van.tieng.length = 0;
    Object.assign(van, {bo: boMoi(), ha: [0, 0], xong: -1, t: 0, pha: 'dem', dem: 3, muc, hen: 0, ket: ''});
    for (const c of van.cot) c.hoi = 0;
    don.doiGio();
    let i = 0;
    const dem = [0, 0];
    for (const q of mang?.ds || []) ds.push({i: dem[q.doi]++, id: i++, doi: q.doi, loai: DOI[q.doi].k, nv: q.nv, may: false, mang: true, ten: q.ten, ha: 0, st: 0});
    if (!mang) for (let k = 0; k < soMoiDoi; k++)
      for (const d of [doi, 1 - doi]) {
        const toi = !i;
        ds.push({i: k, id: i++, doi: d, loai: DOI[d].k, nv: hinh[d][k], may: !toi, ten: toi ? 'Bạn' : NV[hinh[d][k]].n, ha: 0, st: 0});
      }
    van.toi = ds[mang?.minh ?? 0];
    ds.forEach(sinh);
    xe.moi();
    te.moi();
    tim.moi();
    bao({k: 'moi'});
  };

  // ---- nhìn thấy, trúng đòn
  const thap = r => r.xe ? NGOI : r.cui * .36; // núp hay ngồi xe thì mắt thấp xuống bao nhiêu
  const mat = r => ({x: r.x, y: r.y + r.h + 1.52 - thap(r), z: r.z});
  const nguc = r => ({x: r.x, y: r.y + r.h + (r.xe ? 1.05 : 1.08 - r.cui * .22), z: r.z});
  // tia chạm người hay xe nào trước: thân là hình trụ, đầu là hình cầu. Trả về {r, s, dau} hoặc {xe, s}
  const trungAi = (o, a, b, c, xa, bo, to = 0) => { // to: nửa bề ngang của thứ đang bay
    let ra = xe.trungXe(o, a, b, c, xa, bo.xe);
    if (ra) xa = ra.s;
    for (const r of ds) {
      if (r == bo || r.chet >= 0 || r.doi == bo.doi)
        continue;
      const fx = r.x - o.x, fz = r.z - o.z, y0 = r.y + r.h, cao = r.xe ? .90 : 1.13 - r.cui * .18, hy = y0 + cao + .25, rd = r.xe ? .20 : .26; // người chibi: đầu to, cằm cao 1,13 m
      const s = fx * a + (hy - o.y) * b + fz * c;
      if (s > 0 && s < xa) { // đầu
        const d2 = (o.x + a * s - r.x) ** 2 + (o.y + b * s - hy) ** 2 + (o.z + c * s - r.z) ** 2;
        if (d2 < (rd + to) ** 2 && o.y + b * s > y0 + cao - .03) {
          xa = s;
          ra = {r, s, dau: true};
          continue;
        }
      }
      const n = a * a + c * c, p = (fx * a + fz * c) / n, d2 = (a * p - fx) ** 2 + (c * p - fz) ** 2;
      if (d2 < (.34 + to) ** 2) {
        const q = Math.max(0, p - Math.sqrt(((.34 + to) ** 2 - d2) / n)), y = o.y + b * q - y0;
        if (q < xa && y > 0 && y < cao) {
          xa = q;
          ra = {r, s: q, dau: false};
        }
      }
    }
    return ra;
  };
  // r nhìn thấy q không: vướng tường, vật chắn hay ô tô đều không thấy
  const thay = (r, q) => {
    const o = mat(r), p = nguc(q);
    if (!khu.thay(o, p))
      return false;
    const a = p.x - o.x, b = p.y - o.y, c = p.z - o.z, l = Math.hypot(a, b, c) || 1, v = xe.trungXe(o, a / l, b / l, c / l, l, r.xe);
    return !v || v.xe == q.xe;
  };
  const dau = (r, st, ai, o = {}) => { // trúng đòn
    if (van.khach || r.chet >= 0 || r.batTu > 0 && !o.bo || van.pha != 'choi')
      return;
    const st0 = st;
    if (!o.bo && r.giap > 0) { // giáp đỡ trước, trừ sát thương của vòng bo
      const g = Math.min(r.giap, st);
      r.giap -= g;
      st -= g;
    }
    if (ai && ai != r) ai.st += Math.min(st, r.mau);
    r.mau -= st;
    r.yen = 0;
    if (ai) {
      r.tu = {x: ai.x, z: ai.z};
      r.keDanh = ai;
    }
    bao({k: 'trung', r, ai, st: st0, ...o});
    if (r.mau > 0)
      return;
    r.mau = 0;
    r.chet = 0;
    r.bop = false;
    r.giu = r.cam = -1;
    r.luc = 0;
    r.da = r.cuoi = null;
    if (r.xe) xe.xuong(r);
    if (ai && ai != r) {
      ai.ha++;
      van.ha[ai.doi]++;
    }
    bao({k: 'ha', r, ai, ...o});
  };
  // lên chiếc xe gần nhất, đang ngồi thì xuống
  const lenXuong = r => {
    if (r.chet >= 0 || van.pha != 'choi')
      return false;
    if (r.xe) {
      xe.xuong(r);
      return true;
    }
    const c = xe.gan(r);
    return !!c && xe.len(r, c);
  };
  Object.assign(van, {mat, nguc, thay, trungAi, dau, lenXuong, doiGhe: r => r.xe && r.chet < 0 && xe.doiGhe(r), xeGan: r => r.xe || r.chet >= 0 ? null : xe.gan(r), lamXe: xe});
  const don = van.don = donDanh({khu, van, bao, xe});

  // ---- đi lại
  const buoc = (r, dt) => {
    let [ngang, toi] = r.di; // ngang: sang phải; toi: tới trước
    const l = Math.hypot(ngang, toi);
    if (l > 1) { ngang /= l; toi /= l; }
    const toc = (r.cui > .5 || r.khien > 0 ? TOC_NGAM : r.nhanh && toi > .5 && r.cam < 0 && r.nap < 0 && !r.da ? TOC_NHANH : TOC)
      * NV[r.nv].toc * (r.hang > 0 ? 1.25 : 1) * (r.cham > 0 ? CHAM : 1) * (r.choang > 0 ? 0 : 1);
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), mx = (s * toi - c * ngang) * toc, mz = (c * toi + s * ngang) * toc, k = 1 - Math.exp(-dt * (r.h > .02 ? 3 : 12));
    r.vx += (mx - r.vx) * k;
    r.vz += (mz - r.vz) * k;
    // chia nhỏ để không xuyên qua vật mỏng khi máy giật
    const n = Math.ceil(Math.hypot(r.vx, r.vz) * dt / .2) || 1;
    const vao = (x, z) => { // ra khỏi khu đấu thì cao() trả về null
      const g = nen.cao(x, z);
      return g != null && g - r.y - r.h < .6 && dung(x, z);
    };
    const ket = !dung(r.x, r.z), muon = Math.hypot(r.vx, r.vz);
    for (let i = 0; i < n; i++) {
      const x = r.x + r.vx * dt / n, z = r.z + r.vz * dt / n;
      if (vao(x, z) || ket && nen.cao(x, z) != null) { r.x = x; r.z = z; }
      else if (muon > .5) {
        // vướng mép: khe hẹp ngay trước mặt mà đứng hơi lệch thì tự lách vào giữa khe, không thì trượt dọc theo tường
        const a = r.vx / muon, b = r.vz / muon, d = muon * dt / n;
        let lach = 0;
        for (const e of [.08, -.08, .16, -.16, .26, -.26, .36, -.36])
          if (vao(r.x - b * e, r.z + a * e) && [.15, .35, .55].every(l => vao(r.x - b * e + a * l, r.z + a * e + b * l))) { lach = e; break; }
        const k = Math.sign(lach) * Math.min(Math.abs(lach), d);
        if (lach && vao(r.x - b * k, r.z + a * k)) { r.x -= b * k; r.z += a * k; }
        else if (vao(x, r.z)) { r.x = x; r.vz *= .5; }
        else if (vao(r.x, z)) { r.z = z; r.vx *= .5; }
        else { r.vx = r.vz = 0; break; }
      }
      else if (vao(x, r.z)) { r.x = x; r.vz *= .5; }
      else if (vao(r.x, z)) { r.z = z; r.vx *= .5; }
      else { r.vx = r.vz = 0; break; }
    }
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
    if (!r.xe && r.h <= 0 && r.vy <= 0 && r.chet < 0 && !r.cuoi && r.choang <= 0) {
      r.cuiMuon = false;
      r.vy = VJ;
      r.h = .001;
    }
  };

  const nhipNguoi = (r, dt) => {
    r.batTu = Math.max(0, r.batTu - dt);
    r.yen += dt;
    if (!van.khach && r.yen > HOI_MAU.cho && r.mau < r.mauToi * HOI_MAU.toi)
      r.mau = Math.min(r.mauToi * HOI_MAU.toi, r.mau + HOI_MAU.moi * dt);
    don.nhipNguoi(r, dt);
    if (!r.xe && !r.cuoi) {
      buoc(r, dt);
      if (r.mang) xe.chamNguoi(r);
    }
  };
  // Chơi qua mạng: một nhịp của riêng một người, máy chủ và máy người chơi cùng gọi
  van.motNhip = (r, dt) => {
    if (r.xe && !r.ghe) xe.chayXe(r.xe, dt);
    if (r.chet < 0) nhipNguoi(r, dt);
  };
  // vòng bo: thu dần, nửa giây trừ máu người đứng ngoài một lần
  const nhipVong = dt => {
    const e = nhipBo(van.bo, dt);
    if (e) {
      if (e == 'dung') te.dot(van.bo.i);
      bao({k: 'bo', e, cuoi: van.bo.i == BO.length - 1});
    }
    if ((van.hen += dt) < .5)
      return;
    van.hen -= .5;
    for (const r of ds)
      if (r.chet < 0 && cachTam(r) > van.bo.r)
        dau(r, van.bo.st * .5, null, {bo: true, sung: 'Ngoài vòng bo'});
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
    khu.nhip();
    for (const r of ds)
      if (r.chet >= 0) r.chet += dt;
      else if (r.may && r.choang <= 0) nghi(van, khu, r, dt);
    xe.nhip(dt);
    for (const r of ds)
      if (r.chet < 0) r.mang ? van.theoLenh(r, dt) : nhipNguoi(r, dt);
    don.nhip(dt);
    te.nhip(dt);
    tim.nhip(dt);
    nhipVong(dt);
    const [a, b] = [con(0), con(1)];
    if (!a || !b) {
      van.xong = a ? 0 : b ? 1 : 2; // 2: hai bên cùng chết hết, hòa
      van.pha = 'xong';
      bao({k: 'xong', doi: van.xong});
    }
  };
  return van;
}
