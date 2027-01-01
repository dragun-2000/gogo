// Máy điều khiển: tìm địch, tính lực và bù gió để ném đón đầu, chạy khỏi chỗ còn sắp rơi, bắt còn, ra chiêu theo vai, chuộc bạn ở cây còn, núp khi yếu, vào vòng bo, nhặt thùng. Mỗi máy nghĩ khoảng 6 lần một giây.
// Chuyện đi lại giống máy của Shoot (../shooter/bots.js); lái xe dùng chung ../shooter/bot-driver.js.
import {COT, KHEO, NV, THANG} from './rules.js';
import {TAM, cachTam} from '../shooter/zone.js';
import {ngoiXe, timXe} from '../shooter/bot-driver.js';

const goc = a => Math.atan2(Math.sin(a), Math.cos(a)), xa2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Đi đâu bây giờ: vào vòng bo sắp tới, thùng tiếp tế, chỗ vừa có người ném còn, hoặc lùng quanh
function chonDen(van, khu, r) {
  const {bo} = van, R = bo.rSau, d = cachTam(r);
  const trong = (r0, r1) => { const g = Math.random() * 6.283, k = Math.sqrt(r0 * r0 + Math.random() * (r1 * r1 - r0 * r0)); return khu.cho(TAM.x + Math.sin(g) * k, TAM.z + Math.cos(g) * k); };
  if (d > R - 5 && (bo.thu || bo.con < 30 || d > R + 60)) {
    // vào vòng theo hướng đang đứng, lệch đi một chút để không ai cũng chụm về một chỗ
    const g = Math.atan2(r.x - TAM.x, r.z - TAM.z) + (Math.random() - .5) * 1.4, k = R * (.35 + Math.random() * .45);
    return {...khu.cho(TAM.x + Math.sin(g) * k, TAM.z + Math.cos(g) * k), gap: true};
  }
  // có người chờ chuộc, hay cả đội đang yếu: một người đi ném cây còn
  const thieu = van.ds.some(q => q.doi == r.doi && q.chet >= 0 && !q.daChuoc), yeu = van.ds.filter(q => q.doi == r.doi && q.chet < 0 && q.mau < q.mauToi * .6).length > 1;
  if (van.t > COT.mo && (thieu || yeu) && !van.ds.some(q => q != r && q.doi == r.doi && q.chet < 0 && q.may && q.nao.den?.cot)) {
    const c = van.cot.filter(c => c.hoi < 4 && cachTam(c) < bo.r - 8).sort((a, b) => xa2(a, r) - xa2(b, r))[0];
    if (c) {
      const g = Math.atan2(r.x - c.x, r.z - c.z) + (Math.random() - .5), k = 11 + Math.random() * 6;
      return {...khu.cho(c.x + Math.sin(g) * k, c.z + Math.cos(g) * k), cot: c};
    }
  }
  if (r.mau < r.mauToi * .65) { // yếu máu: đi nhặt trái tim gần nhất
    const t = van.thung.filter(q => q.k == 'tim' && cachTam(q) < bo.r - 4 && !van.ds.some(p => p != r && p.doi == r.doi && p.chet < 0 && p.nao.den?.q == q)).sort((a, b) => xa2(a, r) - xa2(b, r))[0];
    if (t && xa2(t, r) < 75) return {x: t.x, z: t.z, thung: true, q: t};
  }
  if (r.giap < 15 || !r.do) {
    let tot = null, g = van.t < 70 ? 190 : 90; // đầu trận tản ra lục thùng quanh nhà, mỗi người một thùng
    for (const q of van.thung) {
      if (van.ds.some(p => p != r && p.doi == r.doi && p.chet < 0 && p.nao.den?.q == q)) continue;
      const e = xa2(q, r);
      if (q.k != 'tim' && e < g && cachTam(q) < bo.r - 5 && q.cao < 20) { g = e; tot = q; }
    }
    if (tot)
      return {x: tot.x, z: tot.z, thung: true, q: tot};
  }
  let nghe = null, g = 120;
  for (const q of van.tieng)
    if (q.r.doi != r.doi && q.r.chet < 0 && van.t - q.t < 9 && cachTam(q) < R + 20 && xa2(q, r) < g) { g = xa2(q, r); nghe = q; }
  if (nghe)
    return khu.cho(nghe.x + (Math.random() - .5) * 24, nghe.z + (Math.random() - .5) * 24);
  // vòng bo đã đứng yên: không còn gì dồn hai đội lại nên tự đi lùng, tới quanh chỗ một địch còn sống
  if (bo.con == Infinity) {
    const D = van.ds.filter(q => q.doi != r.doi && q.chet < 0), q = D[Math.random() * D.length | 0];
    if (q) return khu.cho(q.x + (Math.random() - .5) * 50, q.z + (Math.random() - .5) * 50);
  }
  return trong(0, Math.max(6, R * .75));
}

// chỗ gần đây mà địch không nhìn thấy
function choNup(van, khu, r, q) {
  const g0 = Math.atan2(r.x - q.x, r.z - q.z);
  for (let i = 0; i < 9; i++) {
    const g = g0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5, k = 5 + i % 3 * 2.5, x = r.x + Math.sin(g) * k, z = r.z + Math.cos(g) * k;
    if (khu.dung(x, z) && khu.thang(r.x, r.z, x, z) && !khu.thay(van.nguc(q), {x, y: khu.nen.cao(x, z) + .9, z}))
      return {x, z};
  }
  return null;
}

const mucKheo = van => KHEO[van.muc.k];
const tam_ = (q, t) => ({x: q.x + (q.xe ? Math.sin(q.xe.yaw) * q.xe.v : q.vx || 0) * t, y: q.y + .4, z: q.z + (q.xe ? Math.cos(q.xe.yaw) * q.xe.v : q.vz || 0) * t}); // chỗ q sẽ đứng sau t giây

// Xoay người, chỉ tâm vào chỗ q sắp chạy tới. Trả về góc còn lệch, hoặc null nếu quá tầm
function ngamNem(van, r, q, dt, run = 1) {
  const n = r.nao, k = mucKheo(van).don;
  const s = NV[r.nv].con, o = van.mat(r), d = Math.hypot(q.x - o.x, q.z - o.z), a = q.dung ? q : tam_(q, d / s.v * k), p = {x: a.x, y: q.dung ? q.y : q.y + (q.h || 0) + .95 - (q.cui || 0) * .3, z: a.z};
  // tay run: sai số nhỏ dần khi nhìn thấy lâu
  n.p = (n.p ?? Math.random() * 9) + dt * 2.3;
  const sai = (n.sai ?? 0) * run, dy = goc(Math.atan2(p.x - r.x, p.z - r.z) + Math.sin(n.p * 1.7) * sai - r.yaw);
  r.yaw += dy * Math.min(1, dt * 9);
  r.pitch += (Math.atan2(p.y - o.y, d) + Math.sin(n.p * 2.3 + 1) * sai * .6 - r.pitch) * Math.min(1, dt * 12);
  if (!r.da) r.nham = {x: o.x + Math.sin(r.yaw) * d, y: o.y + Math.tan(r.pitch) * d, z: o.z + Math.cos(r.yaw) * d}; // đang ra chiêu thì giữ chỗ chiêu nhắm
  return d > s.xa * 1.05 ? null : Math.abs(dy);
}

// Câu xa tới chỗ p đang chạy tới: quay mặt, tính lực, bù gió theo độ khéo. Trả về góc còn lệch, hoặc null nếu quá tầm
function ngamCau(van, r, q, dt) {
  const n = r.nao, {don} = van, k = mucKheo(van).don, [gx, gz] = don.gioCua(r.doi);
  r.pitch += (0 - r.pitch) * Math.min(1, dt * 12);
  let p = {x: q.x, y: q.y, z: q.z}, luc = don.lucToi(r, p);
  for (let i = 0; i < 2; i++) {
    const t = don.bayMat(r, p, luc), a = q.dung ? q : tam_(q, t * k);
    p = {x: a.x - .5 * gx * t * t * k, y: a.y, z: a.z - .5 * gz * t * t * k};
    luc = don.lucToi(r, p);
  }
  n.p = (n.p ?? Math.random() * 9) + dt * 2.3;
  const sai = n.sai ?? 0, dy = goc(Math.atan2(p.x - r.x, p.z - r.z) + Math.sin(n.p * 1.7) * sai - r.yaw);
  r.yaw += dy * Math.min(1, dt * 9);
  if (!r.da) r.nham = {x: p.x, y: p.y + .6, z: p.z};
  r.lucMuon = Math.max(.02, Math.min(1, luc * (1 + Math.sin(n.p * 2.3 + 1) * sai * 2.5)));
  return luc > 1 ? null : Math.abs(dy);
}

// Còn của địch sắp rơi gần mình: chạy ra xa chỗ rơi, sát nút thì giơ tay bắt. Mỗi quả chỉ tính một lần cho mỗi việc
function phongThu(van, r, dt) {
  const n = r.nao, kheo = mucKheo(van);
  n.daXet ??= new WeakMap();
  if (n.ne && (n.ne.t -= dt) <= 0) n.ne = null;
  for (const q of van.qua) {
    if (q.doi == r.doi) continue;
    if (q.ban) { // quả ném thẳng sắp tới người mình: nhớ lại để giơ khiên, mở lọng
      const v = Math.hypot(q.vx, q.vz) || 1, a = r.x - q.x, b = r.z - q.z, s = (a * q.vx + b * q.vz) / v;
      if (s > 0 && s < v * .8 && Math.abs(a * q.vz - b * q.vx) / v < 1.2) n.nguy = van.t;
      continue;
    }
    if (!q.den) continue;
    const con = q.den.t - q.t, d = xa2(q.den, r), xet = n.daXet.get(q) || 0;
    if (con > 1.1 || con < .05 || d > (q.sp.no?.r || q.sp.r || 4) + .5) continue;
    if (!(xet & 1)) {
      n.daXet.set(q, xet | 1);
      if (Math.random() < kheo.ne) n.ne = {g: d > .4 ? Math.atan2(r.x - q.den.x, r.z - q.den.z) : Math.random() * 6.28, t: Math.min(1, con + .1)};
    }
  }
  for (const o of van.thu) { // linh thú của địch: chạy khỏi chỗ nó sắp đáp, bước ngang khi nó lao tới, chạy xa khi nó đuổi
    if (o.doi == r.doi || n.ne || (n.daXet.get(o) ?? -9) > van.t - .6) continue;
    const {kieu} = o.c.thu, p = kieu == 'vo' ? o.dap : o, d = p ? xa2(p, r) : 99;
    if (d > (kieu == 'vo' ? o.c.thu.no.r : kieu == 'lao' ? 16 : 7)) continue;
    n.daXet.set(o, van.t);
    if (Math.random() > kheo.ne) continue;
    const g = Math.atan2(r.x - p.x, r.z - p.z), lech = goc(g - o.yaw);
    if (kieu != 'lao') n.ne = {g, t: .6};
    else if (Math.abs(lech) < .6) n.ne = {g: o.yaw + (lech < 0 ? -1.57 : 1.57), t: .6};
  }
  for (const s of van.vung) // đang đứng trong vùng xấu thì bước ra
    if (s.doi != r.doi && /lua|bun/.test(s.k) && xa2(s, r) < s.r) n.ne ??= {g: Math.atan2(r.x - s.x, r.z - s.z), t: .5};
}

// Ra chiêu theo vai. q: địch đang thấy (hoặc null), d: cách bao xa. Mỗi giây chỉ tính một lần cho khỏi ra dồn dập
function raChieu(van, khu, r, q, d) {
  const n = r.nao, {muc, don} = van, L = NV[r.nv].chieu;
  if (van.t < (n.henChieu ?? 0) || q && n.thay < muc.phan + .3) return;
  n.henChieu = van.t + .8 + Math.random() * mucKheo(van).cho * .6;
  const khoe = r.mau / r.mauToi, ban = van.ds.filter(p => p.doi == r.doi && p.chet < 0 && xa2(p, r) < 42), yeu = ban.reduce((a, b) => b.mau / b.mauToi < a.mau / a.mauToi ? b : a, r);
  n.buGio = mucKheo(van).don;
  const nup = q && (() => { const g = Math.atan2(r.x - q.x, r.z - q.z) + n.ben * .5, p = khu.cho(r.x + Math.sin(g) * 22, r.z + Math.cos(g) * 22); return {...p, y: khu.nen.cao(p.x, p.z) ?? r.y}; })();
  for (let i = 2; i >= 0; i--) {
    const c = L[i], xa = c.xa ?? (c.thang ? 50 : c.v ? Math.min(58, c.v * c.v / 21) : 60);
    if (!don.duoc(r, i)) { if (i == 2) n.dayHung = null; continue; }
    let p = null;
    if (c.thu) { // linh thú: để dành cho lúc đáng, trúng nhiều người, địch sắp gục hoặc mình sắp thua; giữ quá 14 giây thì cứ thả
      n.dayHung ??= van.t;
      const dam = q ? van.ds.filter(p => p.doi != r.doi && p.chet < 0 && xa2(p, q) < 12).length : 0, tam = c.thu.kieu == 'lao' ? c.thu.v * c.thu.giay * .8 : c.thu.kieu == 'vo' ? c.thu.xa : 30;
      if (q && d < tam && (dam > 1 || q.mau < q.mauToi * .55 || khoe < .5 || q.cham > 0 || q.choang > 0 || van.t - n.dayHung > 14)) p = tam_(q, .4);
    } else
    if (c.ai == 'danh' && q && d > (c.cuoi ? 7 : 5) && d < xa) p = c.thang ? {...tam_(q, d / c.thang), y: q.y + 1} : tam_(q, Math.sqrt(d / 10) * n.buGio);
    else if (c.ai == 'gan' && q && d < c.no.r * .8) p = q;
    else if (c.ai == 'bay' && (q ? d < xa : n.o && Math.random() < .3)) p = q ? tam_(q, .6) : tam_({x: r.x + Math.sin(r.yaw) * 7, y: r.y, z: r.z + Math.cos(r.yaw) * 7}, 0);
    else if (c.ai == 'mau' && yeu.mau < yeu.mauToi * .7) p = tam_(yeu, yeu == r ? 0 : .6);
    else if (c.ai == 'thu' && q && (khoe < .65 || van.t - (n.nguy ?? -9) < .3)) p = {x: r.x, y: r.y, z: r.z};
    else if (c.ai == 'buff' && q && d < 48) p = q;
    else if (c.ai == 'lui' && q && khoe < .4) p = nup;
    if (!p) continue;
    r.nham = {x: p.x, y: p.y ?? r.y, z: p.z};
    if (don.raChieu(r, i)) return;
  }
  if (r.do && (r.do == 'banh' ? khoe < .55 : r.do == 'long' ? q && khoe < .55 : r.do == 'dieu' ? q && khoe < .35 : q && d < 45)) {
    if (nup) r.nham = nup;
    don.dungDo(r);
  }
}

export function nghi(van, khu, r, dt) {
  const n = r.nao, {muc} = van;
  n.cho = (n.cho ?? Math.random() * .16) - dt;
  if (n.ben == null)
    Object.assign(n, {thay: 0, loat: 0, ben: Math.random() < .5 ? -1 : 1, mm: 0, han: 0, het: 0});
  if (n.cho <= 0) {
    n.cho += .16;
    // địch gần nhất nhìn thấy được; phía sau lưng thì chỉ biết khi rất gần hoặc vừa bị ném trúng; ngồi yên không đánh thì ngoài 13 m là khó thấy, giữa đường thì 28 m
    let tot = null, gan = 85;
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0)
        continue;
      const d = xa2(q, r), a = Math.abs(goc(Math.atan2(q.x - r.x, q.z - r.z) - r.yaw)), e = d - (q == n.dich ? 8 : 0) - (1 - q.mau / q.mauToi) * 14 - (q.cham > 0 || q.choang > 0 ? 8 : 0); // dồn vào địch yếu, địch đang bị giữ chân
      if (e > gan || a > 1.25 && d > 9 && r.yen > 1.2)
        continue;
      if (q != n.dich && !q.xe && q.cui > .5 && d > (khu.tren(q.x, q.z) ? 28 : 13) && van.t - q.lucBan > 2 || !van.thay(r, q))
        continue;
      gan = e;
      tot = q;
    }
    if (tot != n.dich) {
      if (n.dich?.chet < 0 && !tot) n.den = {...khu.cho(n.dich.x, n.dich.z)}, n.han = 7, n.mat = {x: n.dich.x, y: n.dich.y + 1, z: n.dich.z, t: van.t, q: n.dich}; // mất dấu thì đi tới chỗ thấy lần cuối
      n.dich = tot;
      n.thay = 0;
      n.sai = muc.lech * 2.6;
      n.nup = null;
    }
    n.han -= .16;
    n.o = n.den && xa2(n.den, r) < 2.5;
    const {bo} = van, ngoai = cachTam(r) > bo.r - 4;
    if (!n.den || n.han <= 0 || n.o && (n.het += .16) > (n.den.thung ? 0 : n.den.cot ? 12 : 2.2) || ngoai && !n.den.gap || n.den.cot?.hoi > 4 || bo.thu && cachTam(n.den) > bo.rSau) {
      n.den = chonDen(van, khu, r);
      n.han = n.den.gap ? 25 : 14;
      n.het = 0;
      n.o = false;
    }
    if ((n.mm -= .16) <= 0) { // lâu lâu đổi bên né
      n.mm = 2.5 + Math.random() * 3;
      n.ben = -n.ben;
    }
    if (r.dan < NV[r.nv].con.tui * (n.dich ? .01 : .6))
      van.don.lay(r);
    if (n.dich && !r.xe && (r.mau < 40 || r.nap >= 0) && !(n.nup && xa2(n.nup, r) < 8))
      n.nup = choNup(van, khu, r, n.dich);
    if (r.mau > 70 && r.nap < 0) n.nup = null;
    n.xe = r.xe ? null : timXe(van, khu, r, n);
    const di = n.xe || n.den;
    if (!r.xe && !(n.o && !n.xe))
      n.toi = khu.dan(r.x, r.z, di.x, di.z) || n.toi;
  }
  if (r.xe && ngoiXe(van, khu, r, dt))
    return;

  phongThu(van, r, dt);
  const q = n.dich?.chet < 0 ? n.dich : null, mat = van.mat(r), dung = n.o && !n.xe;
  let huongDi = null, k = 1, dangNem = false;
  r.bop = false;
  if (q) {
    n.thay += dt;
    const d = xa2(q, r), f = Math.atan2(q.x - r.x, q.z - r.z);
    n.sai = Math.max(muc.lech * .5, (n.sai ?? muc.lech) - dt * muc.lech * 1.2);
    if (r.cam < 0) r.ngam = n.bong = n.nup ? true : van.t > (n.hanBong ?? 0) ? (n.hanBong = van.t + 2, d < 36 && Math.random() < .3) : !!n.bong;
    if (r.cam < 0) { r.cau = d > NV[r.nv].con.xa * (r.cau ? .85 : 1); r.lucMuon = null; } // địch ngoài tầm ném thẳng thì câu xa
    const lech = r.cau ? ngamCau(van, r, q, dt) : ngamNem(van, r, q, dt);
    r.bop = n.thay > muc.phan && lech != null && lech < (r.cau ? .2 : .12);
    raChieu(van, khu, r, q, d);
    const gap = cachTam(r) > van.bo.r - 3 && n.toi; // bo đang đuổi thì vừa chạy vừa bắn
    const lui = r.mau < 35, xa = d > 34;
    if (gap) huongDi = Math.atan2(n.toi[0] - r.x, n.toi[1] - r.z);
    else if (n.nup) {
      huongDi = xa2(n.nup, r) > .6 ? Math.atan2(n.nup.x - r.x, n.nup.z - r.z) : null;
      r.cuiMuon = huongDi == null;
    } else huongDi = r.khien > 0 ? f : lui ? f + Math.PI - n.ben * .5 : xa ? f + n.ben * .5 : f + n.ben * (d < 8 ? 1.9 : 1.35);
    k = gap || n.nup || r.nap >= 0 || lui ? 1 : xa ? .8 : .7;
    if (!n.nup) r.cuiMuon = false; // còn nổ cả vùng nên đứng im là chết, phải chạy luôn
    if (r.cuiMuon)
      k = 0;
  } else {
    r.ngam = false;
    r.cuiMuon = false;
    raChieu(van, khu, r, null, 0);
    r.pitch += (0 - r.pitch) * Math.min(1, dt * 4);
    if (r.cam < 0) r.cau = false, r.lucMuon = null;
    // địch vừa nấp mất: câu bổng vào đúng chỗ nấp; đứng gần cây còn thì ném vòng
    const m = n.mat?.q.chet < 0 && van.t - n.mat.t < 2.4 && xa2(n.mat, r) < 40 ? n.mat : null;
    const c = n.den?.cot, v = c && c.hoi <= 0 && xa2(c, r) > 7 && xa2(c, r) < 24 && khu.thay(mat, c) ? c : null;
    if (v) {
      const lech = ngamNem(van, r, {...v, dung: true}, dt, .25);
      r.bop = lech != null && lech < .03;
      dangNem = true;
      huongDi = null;
    } else if (m) {
      r.cau = r.ngam = dangNem = true;
      const lech = ngamCau(van, r, {...m, dung: true}, dt);
      r.bop = lech != null && lech < .2;
    }
    if (n.toi && !dung && !(dangNem && n.den?.cot && xa2(n.den.cot, r) < 24))
      huongDi = Math.atan2(n.toi[0] - r.x, n.toi[1] - r.z);
    // vừa trúng còn từ đâu thì quay về đó
    const nhin = r.yen < 1.2 && r.tu ? Math.atan2(r.tu.x - r.x, r.tu.z - r.z) : dung ? Math.sin(van.t * .5 + r.id * 2) * 2.6 + r.id : huongDi;
    if (nhin != null && !dangNem)
      r.yaw += goc(nhin - r.yaw) * Math.min(1, dt * 6);
  }
  if (r.xe) // ngồi ghế khách: chỉ ném
    return;
  if (n.ne) { huongDi = n.ne.g; k = 1; r.cuiMuon = false; }
  r.nhanh = !q && !dung && r.nap < 0;
  // đứng quá sát đồng đội thì dạt ra
  let dx = 0, dz = 0;
  if (huongDi != null) {
    dx = Math.sin(huongDi) * k;
    dz = Math.cos(huongDi) * k;
  }
  // xe đậu chắn ngang thì đi vòng
  const can = huongDi != null && !n.xe && van.lamXe.trong(r.x + Math.sin(huongDi) * 1.1, r.z + Math.cos(huongDi) * 1.1, .45);
  if (can) {
    const b = Math.sign(goc(Math.atan2(r.x - can.x, r.z - can.z) - huongDi)) || 1;
    dx = Math.sin(huongDi + b * 1.45) * k;
    dz = Math.cos(huongDi + b * 1.45) * k;
  }
  for (const p of van.ds)
    if (p != r && p.chet < 0 && !p.xe) {
      const a = r.x - p.x, b = r.z - p.z, l = Math.hypot(a, b);
      if (l < 1.3 && l > .01) {
        dx += a / l * (1.3 - l);
        dz += b / l * (1.3 - l);
      }
    }
  const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
  r.di[0] = -c * dx + s * dz;
  r.di[1] = s * dx + c * dz;
  // muốn đi mà đứng im: đổi bên, nhảy một cái; kẹt lâu thì chọn chỗ khác
  n.ket = huongDi != null && k > .3 && Math.hypot(r.vx, r.vz) < .5 ? (n.ket || 0) + dt : Math.max(0, (n.ket || 0) - dt * 2);
  // 5 giây vẫn chưa nhích khỏi chỗ cũ (mắc giữa xe và tường): dạt sang chỗ trống gần đó
  if (huongDi == null || !n.moc || Math.hypot(n.moc.x - r.x, n.moc.z - r.z) > 1.5) n.moc = {x: r.x, z: r.z, t: van.t};
  if (van.t - n.moc.t > 5) {
    const p = khu.cho(r.x + (Math.random() - .5) * 5, r.z + (Math.random() - .5) * 5);
    if (!khu.vuong(p.x, p.z)) Object.assign(r, p);
    n.moc = null;
  }
  if (n.ket > .6) {
    n.ben = -n.ben;
    n.nup = null;
    van.nhay(r);
    if (n.ket > 1.6) {
      n.den = null;
      n.ket = 0;
    }
  }
}
