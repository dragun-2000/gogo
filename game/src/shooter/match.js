// Trận đấu: người, đạn, bom, vòng bo, thắng thua. Không đụng tới màn hình; phần hình nghe qua `bao(sự kiện)`.
// Ô tô ở cars.js, thùng tiếp tế ở crates.js, máy suy nghĩ ở bots.js, số liệu ở rules.js.
// Chơi qua mạng cũng dùng đúng luật này. Máy chủ (server/shooter-room.js) đặt `van.theoLenh` để chạy từng người theo lệnh họ gửi lên, `van.lui` để bắn trúng
// thứ người bắn đang nhìn thấy. Máy người chơi (net.js) đặt `van.khach`: chỉ tính trước bước đi và tiếng súng của mình, trúng hay chết là do máy chủ báo.
import {BAT_TU, BO, BOM, CHO_HOI, DAN_XE, DOI, G, HOI, MAU, MAY_MAY, SO_BOM, SUNG, TOC, TOC_NGAM, TOC_NHANH, VJ} from './rules.js';
import {TAM, boMoi, cachTam, nhipBo} from './zone.js';
import {NHA} from './roads.js';
import {nghi} from './bots.js';
import {oTo} from './cars.js';
import {tiepTe} from './crates.js';

const TEN = [['Tám Sẹo', 'Cò Lửa', 'Ba Vuốt', 'Sói Xám', 'Út Liều'], ['Đại Bàng', 'Bão Đêm', 'Lá Chắn', 'Hải Âu', 'Mũi Tên']];
const NGOI = .39; // ngồi xe thì thấp xuống bấy nhiêu

export function tranDau({khu, P, soMoiDoi, bao}) {
  const {nen, dung, tia} = khu, ds = [];
  const van = {ds, bo: boMoi(), ha: [0, 0], xong: -1, t: 0, pha: 'cho', bom: [], tieng: [], muc: null, toi: null, khach: false, theoLenh: null, lui: null};
  const xe = oTo({khu, van, bao, P}), te = tiepTe({khu, van, bao});
  const con = van.con = d => ds.reduce((n, r) => n + (r.doi == d && r.chet < 0 ? 1 : 0), 0);

  const sinh = r => {
    const a = P(NHA[r.doi] + (r.i - 2) * 2.2 * (r.doi ? 1 : -1), (r.i % 2 ? 1 : -1) * 1.6), p = khu.cho(a.x, a.z);
    Object.assign(r, {
      x: p.x, z: p.z, xCu: p.x, zCu: p.z, y: nen.cao(p.x, p.z) ?? 0, h: 0, vy: 0, vx: 0, vz: 0, mau: MAU, giap: 0, chet: -1, batTu: BAT_TU, cui: 0, cuiMuon: false,
      yaw: Math.atan2(TAM.x - p.x, TAM.z - p.z), pitch: 0, cam: 'dai', nap: -1, hoi: 0, giat: 0, tan: 0, bom: SO_BOM, nem: -1, mu: 0,
      yen: 99, dan: SUNG[r.loai].bang, di: [0, 0], nhanh: false, ngam: false, bop: false, phanh: false, xe: null, ghe: 0, lucXe: -99, lucBan: -99, nao: {}
    });
  };
  // nguoi: [{doi, ten}] khi chơi qua mạng, toàn người thật, `minh` là số thứ tự của mình; bỏ trống thì đấu với máy
  van.moi = (doi, muc, nguoi, minh = 0) => {
    ds.length = van.bom.length = van.tieng.length = 0;
    Object.assign(van, {bo: boMoi(), ha: [0, 0], xong: -1, t: 0, pha: 'dem', dem: 3, muc, hen: 0, ket: ''});
    let i = 0;
    const dem = [0, 0];
    for (const q of nguoi || [])
      ds.push({i: dem[q.doi]++, id: i++, doi: q.doi, loai: DOI[q.doi].k, may: false, mang: true, ten: q.ten, ha: 0, st: 0});
    for (let k = 0; k < soMoiDoi && !nguoi; k++)
      for (const d of [doi, 1 - doi]) {
        const toi = !i;
        ds.push({i: k, id: i++, doi: d, loai: DOI[d].k, may: !toi, ten: toi ? 'Bạn' : TEN[d][d == doi ? k - 1 : k], ha: 0, st: 0});
      }
    van.toi = ds[minh];
    ds.forEach(sinh);
    xe.moi();
    te.moi();
    bao({k: 'moi'});
  };

  // ---- bắn
  const thap = r => r.xe ? NGOI : r.cui * .36; // núp hay ngồi xe thì mắt thấp xuống bao nhiêu
  const mat = r => ({x: r.x, y: r.y + r.h + 1.52 - thap(r), z: r.z});
  const nguc = r => ({x: r.x, y: r.y + r.h + (r.xe ? 1.2 : 1.35 - r.cui * .33), z: r.z});
  // tia chạm người hay xe nào trước: thân là hình trụ, đầu là hình cầu. Trả về {r, s, dau} hoặc {xe, s}
  const trungAi = (o, a, b, c, xa, bo) => {
    let ra = xe.trungXe(o, a, b, c, xa, bo.xe);
    if (ra) xa = ra.s;
    for (const r of ds) {
      if (r == bo || r.chet >= 0 || r.doi == bo.doi)
        continue;
      const fx = r.x - o.x, fz = r.z - o.z, y0 = r.y + r.h, cao = 1.50 - thap(r), hy = y0 + cao + .16;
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
    if (r.xe) xe.xuong(r);
    if (ai && ai != r) {
      ai.ha++;
      van.ha[ai.doi]++;
    }
    bao({k: 'ha', r, ai, ...o});
  };
  const napDan = r => {
    if (r.nap < 0 && r.nem < 0 && r.dan < SUNG[r.loai].bang && r.chet < 0) {
      r.nap = 0;
      bao({k: 'nap', r});
    }
  };
  const nemBom = r => {
    if (r.bom > 0 && r.nem < 0 && r.chet < 0 && !r.xe && van.pha == 'choi') {
      r.bom--;
      r.nem = 0;
      r.nap = -1;
      r.daNem = false;
    }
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
  Object.assign(van, {mat, nguc, thay, trungAi, dau, napDan, nemBom, lenXuong, doiGhe: r => r.xe && r.chet < 0 && xe.doiGhe(r), xeGan: r => r.xe || r.chet >= 0 ? null : xe.gan(r), lamXe: xe});

  // độ tản hiện giờ: đứng yên ngắm kỹ thì nhỏ, chạy nhảy hay ngồi xe đang chạy thì to
  van.tan = r => {
    const s = SUNG[r.loai], v = r.xe ? Math.abs(r.xe.v) * .45 : Math.hypot(r.vx, r.vz);
    return s.tan * (r.ngam ? .35 : 1) * (r.cui > .5 ? .7 : 1) * (1 + v / TOC * .9 + (r.h > .05 ? 2 : 0)) + r.tan * (r.ngam ? .55 : 1);
  };
  const ban = r => {
    const s = SUNG[r.loai];
    if (r.hoi > 0 || r.nap >= 0 || r.nem >= 0 || r.xe && !r.ghe) // người lái không bắn được
      return;
    if (r.dan <= 0) {
      bao({k: 'can', r});
      r.hoi = .25;
      return napDan(r);
    }
    r.dan--;
    r.hoi = s.nhip;
    r.giat = 1;
    r.batTu = 0;
    r.lucBan = van.t;
    const tra = van.lui?.(r), o = mat(r), tan = van.tan(r), g = Math.random() * 6.283, k = tan * Math.sqrt(Math.random());
    // người chơi: r.nham là điểm tâm ngắm đang chỉ; máy: theo góc quay
    let yaw = r.yaw, pitch = r.pitch;
    if (r.huong) [yaw, pitch] = r.huong; // chơi qua mạng: máy người bắn đã tính sẵn hướng tới điểm đó
    else if (r.nham && !r.may) {
      const x = r.nham.x - o.x, y = r.nham.y - o.y, z = r.nham.z - o.z;
      yaw = Math.atan2(x, z);
      pitch = Math.atan2(y, Math.hypot(x, z));
    }
    yaw += Math.cos(g) * k;
    pitch += Math.sin(g) * k;
    const a = Math.sin(yaw) * Math.cos(pitch), b = Math.sin(pitch), c = Math.cos(yaw) * Math.cos(pitch);
    const xa = tia(o.x, o.y, o.z, a, b, c, 160, r.xe ? 1.6 : .25), n = trungAi(o, a, b, c, xa, r), l = n ? n.s : xa;
    tra?.();
    r.tan = Math.min(.05, r.tan + s.giat * .55);
    // tiếng súng: ai ở gần cũng nghe, máy lần theo; bản đồ nhỏ hiện chấm đỏ
    const cu = van.tieng.find(q => q.r == r);
    cu ? Object.assign(cu, {x: r.x, z: r.z, t: van.t}) : van.tieng.push({r, x: r.x, z: r.z, t: van.t});
    bao({k: 'ban', r, den: {x: o.x + a * l, y: o.y + b * l, z: o.z + c * l}, nguoi: !!n?.r, trong: !n && xa >= 160});
    if (!n || van.khach)
      return;
    const xaDan = l > s.xa * .5 ? Math.max(.55, 1 - (l - s.xa * .5) / s.xa) : 1;
    if (n.xe) {
      if (n.xe.ghe.some(q => q && q.doi == r.doi)) return; // không bắn hỏng xe đội mình
      if (!r.may && n.xe.chet < 0) bao({k: 'trungxe', r, c: n.xe});
      return xe.hong(n.xe, s.st * DAN_XE * xaDan, r);
    }
    dau(n.r, s.st * (n.dau ? 2 : 1) * xaDan * (r.may ? n.r.may ? MAY_MAY : van.muc.st : 1), r, {dau: n.dau, sung: s.n}); // máy bắn người chơi thì nhẹ tay theo độ khó
  };

  const no = q => {
    const b = BOM[q.r.loai], choang = b.mu > 0;
    bao({k: 'no', q, choang});
    for (const c of van.xe) {
      const d = Math.hypot(c.x - q.x, c.z - q.z);
      if (d < b.rST + 1.5 && !c.ghe.some(p => p && p.doi == q.r.doi))
        xe.hong(c, b.st * 2.4 * (1 - .6 * d / (b.rST + 1.5)), q.r);
    }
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
        dau(r, b.st * (1 - .75 * (d / b.rST) ** 1.5) * (r == q.r ? .5 : 1) * (r.xe ? .5 : 1) * (q.r.may && !r.may ? Math.max(.5, van.muc.st) : 1), q.r, {sung: b.n});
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
    if (!r.xe && r.h <= 0 && r.vy <= 0 && r.chet < 0) {
      r.cuiMuon = false;
      r.vy = VJ;
      r.h = .001;
    }
  };

  const nhipNguoi = (r, dt) => {
    r.batTu = Math.max(0, r.batTu - dt);
    r.mu = Math.max(0, r.mu - dt);
    r.yen += dt;
    if (r.yen > CHO_HOI && !van.khach)
      r.mau = Math.min(MAU, r.mau + HOI * dt);
    r.hoi -= dt;
    r.giat = Math.max(0, r.giat - dt * 9);
    r.tan = Math.max(0, r.tan - dt * (r.bop ? .02 : .09));
    if (r.nap >= 0) {
      const s = SUNG[r.loai];
      r.nap += dt / s.nap;
      if (r.nap >= 1) {
        r.nap = -1;
        r.dan = s.bang;
        bao({k: 'napxong', r});
      }
    }
    if (r.nem >= 0) {
      r.nem += dt / .75;
      if (r.nem > .62 && !r.daNem) {
        r.daNem = true;
        if (!van.khach) {
          const o = mat(r), p = r.pitch + .20, v = 15;
          van.bom.push({r, x: o.x - Math.cos(r.yaw) * .25, y: o.y + .25, z: o.z + Math.sin(r.yaw) * .25, vx: Math.sin(r.yaw) * Math.cos(p) * v + r.vx * .5, vy: Math.sin(p) * v, vz: Math.cos(r.yaw) * Math.cos(p) * v + r.vz * .5, t: BOM[r.loai].cho});
        }
      }
      if (r.nem >= 1)
        r.nem = -1;
    }
    if (!r.xe) r.mang ? diLai(r, dt) : buoc(r, dt);
    if (r.chet >= 0) return; // vừa bị xe tông
    if (r.bop && (r.h < .05 || !r.may))
      ban(r);
  };
  // Chơi qua mạng: một nhịp của riêng một người. Đi lại tách riêng để máy người chơi tính lại được khi máy chủ báo lệch
  const diLai = van.diLai = (r, dt) => {
    if (!r.xe) {
      buoc(r, dt);
      xe.chamNguoi(r);
    } else if (!r.ghe)
      xe.chayXe(r.xe, dt);
  };
  van.motNhip = (r, dt) => {
    if (r.xe && !r.ghe) diLai(r, dt);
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
      else if (r.may) nghi(van, khu, r, dt);
    xe.nhip(dt);
    for (const r of ds)
      if (r.chet < 0) r.mang ? van.theoLenh(r, dt) : nhipNguoi(r, dt);
    bayBom(dt);
    te.nhip(dt);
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
