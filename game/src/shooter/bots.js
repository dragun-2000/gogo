// Máy điều khiển: tìm địch, bắn từng loạt, núp khi yếu, giành hoặc giữ điểm. Mỗi máy nghĩ khoảng 6 lần một giây.
import {DIEM, SUNG, dich} from './rules.js';

const goc = a => Math.atan2(Math.sin(a), Math.cos(a));

export function nghi(van, khu, r, dt) {
  const n = r.nao, {v, muc} = van;
  n.cho = (n.cho ?? Math.random() * .16) - dt;
  if (n.lan == null)
    Object.assign(n, {lan: Math.floor(Math.random() * 3) - 1, lech: 0, thay: 0, loat: 0, ben: Math.random() < .5 ? -1 : 1, mm: 0});
  const mat = van.mat(r);
  if (n.cho <= 0) {
    n.cho += .16;
    // địch gần nhất nhìn thấy được; phía sau lưng thì chỉ biết khi rất gần hoặc vừa bị bắn
    let tot = null, gan = 78;
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0)
        continue;
      const d = Math.hypot(q.x - r.x, q.z - r.z), a = Math.abs(goc(Math.atan2(q.x - r.x, q.z - r.z) - r.yaw));
      if (d - (q == n.dich ? 8 : 0) > gan || a > 1.25 && d > 9 && r.yen > 1.2 || r.mu > .6)
        continue;
      if (!khu.thay(mat, {x: q.x, y: q.y + q.h + 1.5 - q.cui * .36, z: q.z}))
        continue;
      gan = d - (q == n.dich ? 8 : 0);
      tot = q;
    }
    if (tot != n.dich) {
      n.dich = tot;
      n.thay = 0;
      n.sai = muc.lech * 2.6;
    }
    // việc của mình: phần lớn đi giành điểm trước mặt, một người giữ điểm đang bị chiếm
    const di = dich(v, r.doi), nha = dich(v, 1 - r.doi), dangMat = nha >= 0 && v.o?.[nha]?.[1 - r.doi] > 0;
    n.diem = dangMat && (r.i % 2 || nha == di) ? nha : di;
    if (r.i == 3 && nha >= 0 && nha != di)
      n.diem = nha;
    n.mm -= .16;
    if (n.mm <= 0) { // lâu lâu đổi chỗ đứng cho khỏi chụm một chỗ
      n.mm = 3 + Math.random() * 4;
      n.lan = Math.floor(Math.random() * 3) - 1;
      n.ben = -n.ben;
      n.dm = (Math.random() - .5) * 12;
    }
    if (r.dan[r.cam] < SUNG[r.loai][r.cam].bang * (n.dich ? .01 : .45))
      r.cam == 'dai' && n.dich && r.dan.ngan > 3 ? van.doiSung(r, 'ngan') : van.napDan(r);
    if (!n.dich && r.cam == 'ngan' && r.nap < 0)
      van.doiSung(r, 'dai');
    const m = DIEM[Math.max(0, n.diem)].m + (n.dm || 0), t = n.lan * 4;
    n.toi = khu.dan(r.x, r.z, m, t);
    n.o = Math.hypot(r.m - m, r.t - t) < 2.5;
  }

  const q = n.dich?.chet < 0 ? n.dich : null;
  let huongDi = null, k = 1;
  r.bop = false;
  if (q) {
    n.thay += dt;
    const d = Math.hypot(q.x - r.x, q.z - r.z), y = q.y + q.h + 1.12 - q.cui * .3 - mat.y;
    // tay run: sai số nhỏ dần khi nhìn thấy lâu
    n.sai = Math.max(muc.lech * .35, (n.sai ?? muc.lech) - dt * muc.lech * 1.6);
    n.p = (n.p ?? Math.random() * 9) + dt * 2.3;
    const ex = Math.sin(n.p * 1.7) * n.sai, ey = Math.sin(n.p * 2.3 + 1) * n.sai * .6;
    const yaw = Math.atan2(q.x - r.x, q.z - r.z) + ex, pitch = Math.atan2(y, d) + ey, e = Math.min(1, dt * 9), dy = goc(yaw - r.yaw);
    r.yaw += dy * e;
    r.pitch += (pitch - r.pitch) * e;
    n.loat -= dt;
    if (n.loat < -(.25 + d * .012))
      n.loat = d < 18 ? .8 + Math.random() * .5 : .25 + Math.random() * .35;
    r.bop = n.thay > muc.phan && Math.abs(dy) < .16 && n.loat > 0 && r.mu <= .3;
    r.ngam = d > 25;
    // ném bom khi địch ở tầm vừa
    if (r.bom && d > 9 && d < 24 && n.thay > 1.2 && Math.random() < dt * .16) {
      r.pitch = Math.max(-.1, Math.min(.35, (d - 12) * .022));
      van.nemBom(r);
    }
    // yếu thì lùi về phía nhà, khỏe thì vừa tiến vừa né ngang
    const lui = r.mau < 35, xa = d > 30;
    const f = Math.atan2(q.x - r.x, q.z - r.z);
    huongDi = lui ? f + Math.PI - n.ben * .5 : xa && n.toi && !n.o ? Math.atan2(n.toi[0] - r.x, n.toi[1] - r.z) : f + n.ben * (d < 8 ? 1.9 : 1.35);
    k = r.nap >= 0 || lui ? 1 : xa ? .8 : .7;
    r.cuiMuon = d > 14 && d < 45 && n.mm < 1.6 && !lui;
    if (r.cuiMuon)
      k = 0;
  } else {
    r.ngam = false;
    r.cuiMuon = false;
    r.pitch += (0 - r.pitch) * Math.min(1, dt * 4);
    if (n.toi && !n.o)
      huongDi = Math.atan2(n.toi[0] - r.x, n.toi[1] - r.z);
    // vừa trúng đạn từ đâu thì quay về đó
    const nhin = r.yen < 1.2 && r.tu ? Math.atan2(r.tu.x - r.x, r.tu.z - r.z) : n.o ? khu.huong(r.m) + (r.doi ? Math.PI : 0) + Math.sin(van.t * .8 + r.id) * .7 : huongDi;
    if (nhin != null)
      r.yaw += goc(nhin - r.yaw) * Math.min(1, dt * 6);
  }
  r.nhanh = !q && !n.o && r.nap < 0;
  // đứng quá sát đồng đội thì dạt ra
  let dx = 0, dz = 0;
  if (huongDi != null) {
    dx = Math.sin(huongDi) * k;
    dz = Math.cos(huongDi) * k;
  }
  for (const p of van.ds)
    if (p != r && p.chet < 0) {
      const a = r.x - p.x, b = r.z - p.z, l = Math.hypot(a, b);
      if (l < 1.3 && l > .01) {
        dx += a / l * (1.3 - l);
        dz += b / l * (1.3 - l);
      }
    }
  const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
  r.di[0] = -c * dx + s * dz;
  r.di[1] = s * dx + c * dz;
  // muốn đi mà đứng im: đổi bên, nhảy một cái
  n.ket = huongDi != null && k > .3 && Math.hypot(r.vx, r.vz) < .5 ? (n.ket || 0) + dt : 0;
  if (n.ket > .5) {
    n.ket = 0;
    n.ben = -n.ben;
    n.lan = Math.floor(Math.random() * 3) - 1;
  }
}
