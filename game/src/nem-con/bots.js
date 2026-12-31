// Máy điều khiển: tìm địch, ném đón đầu, tụ lực khi ở xa, bắt còn, ra chiêu đúng lúc, núp khi yếu, vào vòng bo, nhặt thùng. Mỗi máy nghĩ khoảng 6 lần một giây.
// Chuyện đi lại giống máy của PickGunny (../shooter/bots.js); lái xe dùng chung ../shooter/bot-driver.js.
import {CHIEU, CON, KHEO, LUC_V} from './rules.js';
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
  if (r.giap < 15) {
    let tot = null, g = van.t < 70 ? 190 : 90; // đầu trận tản ra lục thùng quanh nhà, mỗi người một thùng
    for (const q of van.thung) {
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

const tenChieu = (r, i) => CHIEU[r.loai][i].k;
const sanSang = (r, k) => r.da || r.khien > 0 || r.xe ? -1 : r.chieu.findIndex((c, i) => c <= 0 && tenChieu(r, i) == k);
const thu = (van, r, k, co) => { const i = sanSang(r, k); return i >= 0 && co && van.don.raChieu(r, i); };

// Thấy còn bay về phía mình: tùy độ khéo mà giơ tay bắt hay dựng khiên
function phongThu(van, r, dt) {
  const n = r.nao, kheo = KHEO[van.muc.k];
  for (const q of van.qua) {
    if (q.doi == r.doi || q.r == r) continue;
    const a = r.x - q.x, b = r.z - q.z, d = Math.hypot(a, b), v = Math.hypot(q.vx, q.vz) || 1, t = d / v;
    if (t > .42 || (a * q.vx + b * q.vz) / (d * v || 1) < .985 || n.xet == q) continue;
    n.xet = q; // mỗi quả chỉ xét một lần
    if (Math.random() > kheo.bat) continue;
    const g = goc(Math.atan2(-a, -b) - r.yaw);
    if (Math.abs(g) > 1.2) continue;
    if (!thu(van, r, 'sen', r.mau < 75) && q.loai != 'phao' && q.loai != 'gio') { r.yaw += g; van.don.batCon(r); }
  }
}

// Đang thấy địch q ở cách d mét: chiêu nào hợp thì ra. Mỗi giây chỉ tính một lần cho khỏi ra dồn dập
function raChieu(van, khu, r, q, d) {
  const n = r.nao, muc = van.muc;
  if (van.t < (n.henChieu ?? 0) || n.thay < muc.phan + .3) return;
  n.henChieu = van.t + .8 + Math.random() * KHEO[muc.k].cho;
  if (thu(van, r, 'sen', r.mau < 45)) return;
  if (thu(van, r, 'suong', r.mau < 55 && d > 8)) { n.nup = {x: r.x, z: r.z}; return; }
  if (thu(van, r, 'gio', d < 55 && !q.xe)) return;
  if (thu(van, r, 'phao', d > 6 && d < 34)) return;
  if (thu(van, r, 'mua', d > 12 && d < 55 && (n.thay > 1.5 || q.cui > .5))) return;
  thu(van, r, 'doi', d < 30 && r.mau < 60);
}
// Địch vừa nấp mất: Đội Đỏ thả Còn Dội hay Mưa Còn vào chỗ nấp
function danhChoNap(van, khu, r) {
  const m = r.nao.mat;
  if (!m || r.loai != 'do' || m.q.chet >= 0 || van.t - m.t > 1.6 || van.t < (r.nao.henChieu ?? 0)) return;
  const d = xa2(m, r);
  r.nham = m;
  r.nao.henChieu = van.t + 1 + Math.random() * KHEO[van.muc.k].cho;
  if (!thu(van, r, 'doi', d < 32)) thu(van, r, 'mua', d < 55);
}

export function nghi(van, khu, r, dt) {
  const n = r.nao, {muc} = van;
  n.cho = (n.cho ?? Math.random() * .16) - dt;
  if (n.ben == null)
    Object.assign(n, {thay: 0, loat: 0, ben: Math.random() < .5 ? -1 : 1, mm: 0, han: 0, het: 0});
  if (n.cho <= 0) {
    n.cho += .16;
    // địch gần nhất nhìn thấy được; phía sau lưng thì chỉ biết khi rất gần hoặc vừa bị ném trúng; núp trong cỏ ngoài đường thì khó thấy
    let tot = null, gan = 85;
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0)
        continue;
      const d = xa2(q, r), a = Math.abs(goc(Math.atan2(q.x - r.x, q.z - r.z) - r.yaw)), e = d - (q == n.dich ? 8 : 0);
      if (e > gan || a > 1.25 && d > 9 && r.yen > 1.2)
        continue;
      if (q != n.dich && !q.xe && q.cui > .5 && d > 26 && van.t - q.lucBan > 2 && !khu.tren(q.x, q.z) || !van.thay(r, q))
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
    if (r.dan < CON[r.loai].tui * (n.dich ? .01 : .6))
      van.don.lay(r);
    if (n.dich && !r.xe && (r.mau < 45 || r.nap >= 0) && !(n.nup && xa2(n.nup, r) < 8))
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
  let huongDi = null, k = 1;
  r.bop = false;
  if (q) {
    n.thay += dt;
    // ném đón đầu: còn bay mất một lúc nên nhắm vào chỗ địch sắp tới
    const d = xa2(q, r), v = CON[r.loai].v * (1 + LUC_V * r.luc), t = Math.min(1.6, d / v) * KHEO[muc.k].don, vx = q.xe ? Math.sin(q.xe.yaw) * q.xe.v : q.vx, vz = q.xe ? Math.cos(q.xe.yaw) * q.xe.v : q.vz;
    const x = q.x + vx * t, z = q.z + vz * t, y = q.y + q.h + (q.xe ? 1.0 : 1.12 - q.cui * .3) - mat.y;
    // tay run: sai số nhỏ dần khi nhìn thấy lâu
    n.sai = Math.max(muc.lech * .35, (n.sai ?? muc.lech) - dt * muc.lech * 1.6);
    n.p = (n.p ?? Math.random() * 9) + dt * 2.3;
    const ex = Math.sin(n.p * 1.7) * n.sai, ey = Math.sin(n.p * 2.3 + 1) * n.sai * .6;
    const f = Math.atan2(x - r.x, z - r.z), e = Math.min(1, dt * 9), dy = goc(f + ex - r.yaw), cp = Math.cos(r.pitch);
    r.yaw += dy * e;
    r.pitch += (Math.atan2(y, d) + ey - r.pitch) * e;
    r.nham = {x: mat.x + Math.sin(r.yaw) * cp * d, y: mat.y + Math.sin(r.pitch) * d, z: mat.z + Math.cos(r.yaw) * cp * d};
    n.loat -= dt;
    if (n.loat < -(.35 + d * .012))
      n.loat = d < 18 ? .9 + Math.random() * .6 : .5 + Math.random() * .5;
    r.ngam = d > 24 || n.nup && r.mau < 45;
    r.bop = n.thay > muc.phan && Math.abs(dy) < .16 && n.loat > 0 && (!r.ngam || r.luc > .75);
    raChieu(van, khu, r, q, d);
    const gap = cachTam(r) > van.bo.r - 3 && n.toi; // bo đang đuổi thì vừa chạy vừa bắn
    const lui = r.mau < 35, xa = d > 38;
    if (gap) huongDi = Math.atan2(n.toi[0] - r.x, n.toi[1] - r.z);
    else if (n.nup) {
      huongDi = xa2(n.nup, r) > .6 ? Math.atan2(n.nup.x - r.x, n.nup.z - r.z) : null;
      r.cuiMuon = huongDi == null;
    } else huongDi = r.khien > 0 ? f : lui ? f + Math.PI - n.ben * .5 : xa ? f + n.ben * .5 : f + n.ben * (d < 8 ? 1.9 : 1.35);
    k = gap || n.nup || r.nap >= 0 || lui ? 1 : xa ? .8 : .7;
    if (!n.nup) r.cuiMuon = !gap && d > 14 && d < 45 && n.mm < 1.6 && !lui;
    if (r.cuiMuon)
      k = 0;
  } else {
    r.ngam = false;
    r.cuiMuon = false;
    danhChoNap(van, khu, r);
    r.pitch += (0 - r.pitch) * Math.min(1, dt * 4);
    if (n.toi && !dung)
      huongDi = Math.atan2(n.toi[0] - r.x, n.toi[1] - r.z);
    // vừa trúng còn từ đâu thì quay về đó
    const nhin = r.yen < 1.2 && r.tu ? Math.atan2(r.tu.x - r.x, r.tu.z - r.z) : dung ? Math.sin(van.t * .5 + r.id * 2) * 2.6 + r.id : huongDi;
    if (nhin != null)
      r.yaw += goc(nhin - r.yaw) * Math.min(1, dt * 6);
  }
  if (r.xe) // ngồi ghế khách: chỉ ném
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
