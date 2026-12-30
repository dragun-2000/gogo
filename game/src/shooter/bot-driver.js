// Máy với ô tô: khi nào nên lấy xe, lái theo lối đi, tông địch, khi nào thì xuống.
import {O_TO} from './rules.js';
import {cachTam} from './zone.js';

const goc = a => Math.atan2(Math.sin(a), Math.cos(a)), xa2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), kep = (x, a, b) => x < a ? a : x > b ? b : x;

// Xe nên đi tới để lên; đang đứng sát thì lên luôn. Trả về null nếu đi bộ cho xong
export function timXe(van, khu, r, n) {
  if (n.dich || van.t - r.lucXe < 6 || n.den.thung && xa2(n.den, r) < 90)
    return null;
  const {toi} = van, xa = xa2(n.den, r);
  let tot = null, diem = 0;
  for (const c of van.xe) {
    if (c.chet >= 0 || c.chay || !c.ghe.includes(null) || Math.abs(c.v) > 2.5 || n.bo?.get(c) > van.t)
      continue;
    const d = xa2(c, r), lai = c.ghe[0], ban = lai && lai.doi == r.doi, cua = toi.chet < 0 && toi.doi == r.doi ? toi : null;
    if (c.ghe.some(q => q && q.doi != r.doi) || cachTam(c) > van.bo.r + 25)
      continue;
    // chừa một ghế cho người chơi đang ở gần; lúc mới vào trận thì chừa luôn chiếc trống gần họ
    if (cua && !cua.xe && xa2(cua, c) < 30 && (c.ghe.filter(q => !q).length < 2 || !lai && van.t < 12 && c.ghe.length < 3))
      continue;
    const s = ban ? d < (lai == cua ? 16 : 28) ? 3 : 0 : !lai && xa > 90 && d < 45 && d < xa * .5 ? 1 + c.ghe.length * .1 : 0;
    if (s && s - d * .01 > diem) { diem = s - d * .01; tot = c; }
  }
  if (!tot)
    return null;
  if (van.lamXe.gan(r, 1.5) == tot) {
    van.lamXe.len(r, tot);
    n.lai = {ket: 0, lui: 0, lan: 0, cho: van.t + 3.5};
    return null;
  }
  return tot;
}

const boXe = (van, r, c) => { // xuống và một lúc nữa mới tính lại chiếc này
  (r.nao.bo ??= new Map()).set(c, van.t + 25);
  van.lamXe.xuong(r);
  r.nao.toi = null;
};

// Đang ngồi trên xe. Trả về true nếu đang lái (khỏi nghĩ chuyện bắn súng)
export function ngoiXe(van, khu, r, dt) {
  const c = r.xe, n = r.nao, lai = c.ghe[0], q = n.dich?.chet < 0 ? n.dich : null;
  if (r.ghe) {
    // khách: xe hết người lái, hoặc xe dừng mà có địch thì xuống
    const dung = Math.abs(c.v) < 1;
    n.dung = dung ? (n.dung || 0) + dt : 0;
    if (c.chay == 2 || !lai && n.dung > .4 || q && n.dung > 2.5 || lai?.may && n.dung > 6 || cachTam(c) > van.bo.r && n.dung > 3) {
      if (!lai && !q && c.chay < 2 && c.mau > 0 && xa2(n.den, r) > 90) van.doiGhe(r); // lên thay lái
      if (r.ghe || c.ghe[0] != r) boXe(van, r, c);
      else n.lai = {ket: 0, lui: 0, lan: 0, cho: 0};
    }
    return false;
  }
  const L = n.lai ??= {ket: 0, lui: 0, lan: 0, cho: 0};
  r.bop = r.ngam = r.phanh = false;
  r.di[0] = r.di[1] = 0;
  const d = xa2(n.den, r), v = Math.abs(c.v);
  // tới nơi, xe sắp hỏng, hay gặp địch: dừng rồi xuống
  let tong = null;
  if (q) {
    const e = xa2(q, r), a = Math.abs(goc(Math.atan2(q.x - c.x, q.z - c.z) - c.yaw));
    if (!q.xe && e < 34 && a < .5 && c.mau > O_TO[c.k].mau * .4) tong = q;
    else if (e < 60 && cachTam(r) < van.bo.r) L.xong = true;
  }
  if (d < 14 || c.chay) L.xong = true;
  if (L.xong && !tong) {
    r.phanh = true;
    if (v < 3) boXe(van, r, c);
    return true;
  }
  // chờ đồng đội lên
  const cho = van.t < L.cho && van.ds.some(p => p != r && p.doi == r.doi && p.chet < 0 && !p.xe && xa2(p, r) < 22) && c.ghe.includes(null);
  if (cho && !q) {
    r.phanh = true;
    return true;
  }
  // 5 giây mà xe chưa nhích khỏi chỗ cũ, lùi hay tiến đều vậy: bỏ xe đi bộ
  if (!L.moc || Math.hypot(L.moc.x - c.x, L.moc.z - c.z) > 4) L.moc = {x: c.x, z: c.z, t: van.t};
  if (van.t - L.moc.t > 5) { boXe(van, r, c); return true; }
  L.tinh = (L.tinh || 0) - dt;
  if (L.tinh <= 0) {
    L.tinh = .12;
    L.toi = khu.danXe(c.x + Math.sin(c.yaw) * 1.5, c.z + Math.cos(c.yaw) * 1.5, n.den.x, n.den.z, 5 + v * .55) || L.toi;
    if (L.toi?.[2] > 1e8) { boXe(van, r, c); return true; }
  }
  const t = tong ? [tong.x, tong.z] : L.toi;
  if (!t)
    return true;
  const e = goc(Math.atan2(t[0] - c.x, t[1] - c.z) - c.yaw);
  if (L.lui > 0) { // vướng thì lùi, đánh lái ngược lại
    L.lui -= dt;
    r.di[1] = -1;
    r.di[0] = (Math.sign(e) || 1) * (L.lan % 3 == 2 ? -1 : 1);
    if (L.lui <= 0) L.ket = 0;
    return true;
  }
  r.di[0] = kep(-e * 2.2, -1, 1);
  const muon = tong ? 99 : Math.max(4.5, O_TO[c.k].toc * (1 - Math.min(1, Math.abs(e) * 1.5)) * .9);
  r.di[1] = v > muon + 1 ? -.7 : Math.min(1, .35 + (muon - v) * .3);
  if (Math.abs(e) > 1.9 && v < 4) { L.lui = .9; return true; } // đích ở sau lưng: lùi lấy đà quay đầu
  L.ket = v < 1 ? L.ket + dt : Math.max(0, L.ket - dt);
  if (L.ket > 1.1) {
    L.lui = 1.1 + Math.random() * .5;
    if (++L.lan > 5) boXe(van, r, c);
  } else if (v > 6) L.lan = Math.max(0, L.lan - dt * .5);
  return true;
}
