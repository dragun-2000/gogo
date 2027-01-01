// Máy điều khiển: tìm địch, bắn từng loạt, núp khi yếu, bơm máu, cứu đồng đội gục, chạy vào vòng bo, nhặt đồ, lần theo tiếng súng. Mỗi máy nghĩ khoảng 6 lần một giây.
// Việc liên quan tới ô tô ở bot-driver.js.
import {HOA_TIEN, sungCua, gocCau} from './rules.js';
import {TAM, cachTam} from './zone.js';
import {ngoiXe, timXe} from './bot-driver.js';

const goc = a => Math.atan2(Math.sin(a), Math.cos(a)), xa2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Đi đâu bây giờ: vào vòng bo sắp tới, túi cứu thương, thùng đạn dược, chỗ vừa có tiếng súng, hoặc lùng quanh
function chonDen(van, khu, r) {
  const {bo} = van, R = bo.rSau, d = cachTam(r);
  const trong = (r0, r1) => { const g = Math.random() * 6.283, k = Math.sqrt(r0 * r0 + Math.random() * (r1 * r1 - r0 * r0)); return khu.cho(TAM.x + Math.sin(g) * k, TAM.z + Math.cos(g) * k); };
  if (d > R - 5 && (bo.thu || bo.con < 30 || d > R + 60)) {
    // vào vòng theo hướng đang đứng, lệch đi một chút để không ai cũng chụm về một chỗ
    const g = Math.atan2(r.x - TAM.x, r.z - TAM.z) + (Math.random() - .5) * 1.4, k = R * (.35 + Math.random() * .45);
    return {...khu.cho(TAM.x + Math.sin(g) * k, TAM.z + Math.cos(g) * k), gap: true};
  }
  const yeu = r.mau < 75 && !r.kim;
  if (yeu || r.giap < 15 || !r.bom || !r.kim) {
    let tot = null, g = yeu || van.t < 70 ? 190 : 90; // đầu trận tản ra lục thùng quanh nhà, mỗi người một thùng
    for (const q of van.thung) {
      if (q.k == 'sung' || (q.k == 'kim' ? r.kim : yeu || r.giap >= 15 && r.bom)) continue;
      if (van.ds.some(p => p != r && p.doi == r.doi && p.chet < 0 && p.nao.den?.q == q)) continue;
      const e = xa2(q, r);
      if (e < g && cachTam(q) < bo.r - 5 && q.cao < 20) { g = e; tot = q; }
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

// đồng đội gục ở gần mà mình là người đứng gần nhất thì tới cứu
function canCuu(van, r) {
  let tot = null, g = 70;
  for (const q of van.ds) {
    if (q == r || q.doi != r.doi || q.chet >= 0 || q.guc < 0 || cachTam(q) > van.bo.r + 5) continue;
    const d = xa2(q, r);
    if (d < g && !van.ds.some(p => p != r && p.may && p.doi == r.doi && p.chet < 0 && p.guc < 0 && !p.xe && xa2(p, q) < d - 1)) { g = d; tot = q; }
  }
  return tot;
}

export function nghi(van, khu, r, dt) {
  const n = r.nao, {muc} = van;
  if (r.guc >= 0) { // gục: nằm chờ đồng đội
    r.bop = r.ngam = r.nhanh = false;
    r.di[0] = r.di[1] = 0;
    n.dich = n.nup = n.den = null;
    return;
  }
  n.cho = (n.cho ?? Math.random() * .16) - dt;
  if (n.ben == null)
    Object.assign(n, {thay: 0, loat: 0, ben: Math.random() < .5 ? -1 : 1, mm: 0, han: 0, het: 0});
  if (n.cho <= 0) {
    n.cho += .16;
    // địch gần nhất nhìn thấy được; phía sau lưng thì chỉ biết khi rất gần hoặc vừa bị bắn; ngồi yên không đánh thì ngoài 13 m là khó thấy, giữa đường thì 28 m
    let tot = null, gan = 85;
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0)
        continue;
      const d = xa2(q, r), a = Math.abs(goc(Math.atan2(q.x - r.x, q.z - r.z) - r.yaw)), e = d - (q == n.dich ? 8 : 0) + (q.guc >= 0 ? 40 : 0); // địch đã gục thì để sau
      if (e > gan || d > 85 || a > 1.25 && d > 9 && r.yen > 1.2 || r.mu > .6)
        continue;
      if (q != n.dich && !q.xe && q.cui > .5 && d > (khu.tren(q.x, q.z) ? 28 : 13) && van.t - q.lucBan > 2 || !van.thay(r, q))
        continue;
      gan = e;
      tot = q;
    }
    if (tot != n.dich) {
      if (n.dich?.chet < 0 && !tot) n.den = {...khu.cho(n.dich.x, n.dich.z)}, n.han = 7; // mất dấu thì đi tới chỗ thấy lần cuối
      n.dich = tot;
      n.thay = 0;
      n.sai = muc.lech * 2.6;
      n.nup = null;
    }
    n.han -= .16;
    const nan = r.xe ? null : canCuu(van, r);
    if (nan && n.den?.cuu != nan) Object.assign(n, {den: {x: nan.x, z: nan.z, cuu: nan}, han: 20, het: 0});
    else if (!nan && n.den?.cuu) n.den = null;
    n.o = n.den && xa2(n.den, r) < (n.den.cuu ? 1.3 : 2.5);
    if (n.o && n.den.cuu) {
      n.het = 0; // ở lại tới khi cứu xong; có tiếng súng gần thì thả khói che
      if (r.khoi && !n.dich && van.tieng.some(q => q.r.doi != r.doi && van.t - q.t < 5 && xa2(q, r) < 90)) van.nemBom(r, true);
    }
    const {bo} = van, ngoai = cachTam(r) > bo.r - 4;
    if (!n.den || n.han <= 0 || n.o && (n.het += .16) > (n.den.thung ? 0 : 2.2) || ngoai && !n.den.gap || bo.thu && cachTam(n.den) > bo.rSau) {
      n.den = chonDen(van, khu, r);
      n.han = n.den.gap ? 25 : 14;
      n.het = 0;
      n.o = false;
    }
    if ((n.mm -= .16) <= 0) { // lâu lâu đổi bên né
      n.mm = 2.5 + Math.random() * 3;
      n.ben = -n.ben;
    }
    if (r.dan < sungCua(r).bang * (n.dich ? .01 : .45))
      van.napDan(r);
    if (r.kim && r.tiem < 0 && r.mau < 55 && (!n.dich || n.nup && xa2(n.nup, r) < .8)) van.tiem(r);
    if (n.dich && !r.xe && (r.mau < 45 && r.kim || r.nap >= 0 || r.tiem >= 0) && !(n.nup && xa2(n.nup, r) < 8))
      n.nup = choNup(van, khu, r, n.dich);
    if ((r.mau > 70 || !r.kim) && r.nap < 0 && r.tiem < 0) n.nup = null;
    n.xe = r.xe || n.den.cuu ? null : timXe(van, khu, r, n);
    const di = n.xe || n.den;
    if (!r.xe && !(n.o && !n.xe))
      n.toi = khu.dan(r.x, r.z, di.x, di.z) || n.toi;
  }
  if (r.xe && ngoiXe(van, khu, r, dt))
    return;

  const q = n.dich?.chet < 0 ? n.dich : null, mat = van.mat(r), dung = !!n.den && n.o && !n.xe, tam = sungCua(r).xa; // tam: súng bắn gần thì phải áp sát, súng ngắm thì đứng xa
  let huongDi = null, k = 1;
  r.bop = false;
  if (q) {
    n.thay += dt;
    // cầm tên lửa: địch tới gần thì rút súng lục kẻo nổ trúng mình, địch ở xa thì nhắm xuống chân, chếch nòng lên bù độ rơi, đón đầu một chút
    if (r.sung == 'hoa-tien' && !r.xe && r.nem < 0 && xa2(q, r) < HOA_TIEN.gan + 3 == (r.cam == 'dai')) van.doiSung(r);
    const hoa = sungCua(r).no, d = xa2(q, r), y = q.y + q.h + (q.xe ? 1.0 : hoa ? .35 : 1.12 - q.cui * .3) - mat.y, don = hoa ? d / HOA_TIEN.v * .7 : 0;
    // tay run: sai số nhỏ dần khi nhìn thấy lâu
    n.sai = Math.max(muc.lech * .35, (n.sai ?? muc.lech) - dt * muc.lech * 1.6);
    n.p = (n.p ?? Math.random() * 9) + dt * 2.3;
    const ex = Math.sin(n.p * 1.7) * n.sai, ey = Math.sin(n.p * 2.3 + 1) * n.sai * .6;
    const f = Math.atan2(q.x + (q.vx || 0) * don - r.x, q.z + (q.vz || 0) * don - r.z), e = Math.min(1, dt * 9), dy = goc(f + ex - r.yaw);
    r.yaw += dy * e;
    const len = hoa ? gocCau(d, y) : Math.atan2(y, d);
    r.pitch += (len + ey - r.pitch) * e;
    n.loat -= dt;
    if (n.loat < -(.25 + d * .012))
      n.loat = d < 18 ? .8 + Math.random() * .5 : .25 + Math.random() * .35;
    r.bop = n.thay > muc.phan && Math.abs(dy) < .16 && n.loat > 0 && r.mu <= .3 && (!hoa || d > HOA_TIEN.gan && Math.abs(len + ey - r.pitch) < .03);
    r.ngam = d > (tam > 200 ? 9 : 25);
    // ném bom khi địch ở tầm vừa
    if (r.bom && d > 9 && d < 24 && n.thay > 1.2 && Math.random() < dt * .16) {
      r.pitch = Math.max(-.1, Math.min(.35, (d - 12) * .022));
      van.nemBom(r);
    }
    const gap = cachTam(r) > van.bo.r - 3 && n.toi; // bo đang đuổi thì vừa chạy vừa bắn
    const lui = r.mau < 35 && r.kim > 0, xa = d > Math.min(38, tam * .5);
    if (gap) huongDi = Math.atan2(n.toi[0] - r.x, n.toi[1] - r.z);
    else if (dung && n.den.cuu) huongDi = null; // đang cứu: đứng yên mà bắn trả
    else if (n.nup) {
      huongDi = xa2(n.nup, r) > .6 ? Math.atan2(n.nup.x - r.x, n.nup.z - r.z) : null;
      r.cuiMuon = huongDi == null;
    } else huongDi = lui ? f + Math.PI - n.ben * .5 : xa ? f + n.ben * .5 : f + n.ben * (d < 8 ? 1.9 : 1.35);
    k = gap || n.nup || r.nap >= 0 || lui ? 1 : xa ? .8 : .7;
    if (!n.nup) r.cuiMuon = dung && n.den.cuu ? true : !gap && d > 14 && d < 45 && n.mm < 1.6 && !lui;
    if (r.cuiMuon)
      k = 0;
  } else {
    r.ngam = false;
    r.cuiMuon = !!(dung && n.den.cuu);
    r.pitch += ((r.nem >= 0 && r.nemKhoi ? -1 : 0) - r.pitch) * Math.min(1, dt * (r.nem >= 0 ? 12 : 4));
    if (n.toi && !dung)
      huongDi = Math.atan2(n.toi[0] - r.x, n.toi[1] - r.z);
    // vừa trúng đạn từ đâu thì quay về đó
    const nhin = r.yen < 1.2 && r.tu ? Math.atan2(r.tu.x - r.x, r.tu.z - r.z) : dung ? Math.sin(van.t * .5 + r.id * 2) * 2.6 + r.id : huongDi;
    if (nhin != null)
      r.yaw += goc(nhin - r.yaw) * Math.min(1, dt * 6);
  }
  if (r.xe) // ngồi ghế khách: chỉ bắn
    return;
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
