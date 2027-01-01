// Ô tô trong trận: lái, va chạm, chỗ ngồi, tông người, trúng đạn, nổ. Không đụng tới hình; hình ở car-view.js, số liệu ở rules.js.
// Xe là một hình chữ nhật trên nền: chạm ô bị chặn thì bị đẩy ra vừa đủ rồi trượt tiếp, không bao giờ đứng chết một chỗ.
import {XE} from './car-size.js';
import {BAI_XE} from './roads.js';
import {O_TO, XE_MOI} from './rules.js';
import {cachTam} from './zone.js';

const kep = (x, a, b) => x < a ? a : x > b ? b : x, goc = a => Math.atan2(Math.sin(a), Math.cos(a));

export function oTo({khu, van, bao, P, bai = BAI_XE}) {
  const {nen} = khu, L = van.xe = [];
  // các điểm trên mép xe, theo khung xe (x sang trái, z tới trước)
  const MEP = {};
  for (const k in XE) {
    const a = XE[k].dai / 2 - .12, b = XE[k].rong / 2 - .12, m = MEP[k] = [];
    for (let z = -a; z <= a + .01; z += a / 5) m.push([b, z], [-b, z]);
    for (const x of [-b / 2, 0, b / 2]) m.push([x, a], [x, -a]);
  }
  const ra = (c, x, z, yaw = c.yaw) => { const s = Math.sin(yaw), k = Math.cos(yaw); return [c.x + x * k + z * s, c.z - x * s + z * k]; };
  const vao = (c, x, z) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), a = x - c.x, b = z - c.z; return [a * k - b * s, a * s + b * k]; };
  const cham = (c, x, z, yaw) => { // những điểm mép đang lọt vào chỗ bị chặn: số điểm và vị trí trung bình
    const s = Math.sin(yaw), k = Math.cos(yaw);
    let n = 0, lx = 0, lz = 0;
    for (const [a, b] of MEP[c.k]) {
      const u = x + a * k + b * s, v = z - a * s + b * k, y = nen.cao(u, v);
      if (y == null || khu.chan(u, v) || y - c.y > 1.5) { n++; lx += a; lz += b; }
    }
    return n && {n, lx: lx / n, lz: lz / n};
  };
  const HUONG = [[0, -1], [0, 1], [1, 0], [-1, 0], [.7, -.7], [-.7, -.7], [.7, .7], [-.7, .7]];
  // Chỗ trống gần nhất quanh tư thế này, trong vòng `xa` mét: [x, z] hoặc null
  const cho = (c, x, z, yaw, xa) => {
    const s = Math.sin(yaw), k = Math.cos(yaw);
    for (let l = .05; l <= xa; l += l < .4 ? .05 : .2)
      for (const [a, b] of HUONG) {
        const u = x + (a * k + b * s) * l, v = z + (b * k - a * s) * l;
        if (!cham(c, u, v, yaw)) return [u, v];
      }
    return null;
  };
  // Đường cùng: chỗ gần đây mà xe đậu lọt và còn nhích được cả tới lẫn lui
  const goKet = c => {
    for (let r = .3; r < 8; r += .3)
      for (let i = 0; i < 12; i++) {
        const x = c.x + Math.sin(i * .5236) * r, z = c.z + Math.cos(i * .5236) * r;
        for (const d of [0, .35, -.35, .8, -.8, 1.57]) {
          const yaw = c.yaw + d, s = Math.sin(yaw), k = Math.cos(yaw);
          if ([0, 1.2, 2.4, -1.2].every(l => !cham(c, x + s * l, z + k * l, yaw)) && !L.some(q => q != c && Math.hypot(q.x - x, q.z - z) < 5)) {
            Object.assign(c, {x, z, yaw, v: 0});
            return;
          }
        }
      }
  };
  const xeMoi = (g, i) => {
    let p, huong;
    if (g.q) {
      const x = g.q[0], z = -g.q[1];
      let tot = 1e9;
      for (const d of khu.duong) for (let k = 1; k < d.q.length; k++) {
        const e = Math.hypot(d.q[k].x - x, d.q[k].z - z);
        if (e < tot) { tot = e; huong = Math.atan2(d.q[k].x - d.q[k - 1].x, d.q[k].z - d.q[k - 1].z); }
      }
      p = {x, z};
    } else {
      p = P(g.m, g.t);
      const a = P(g.m - 2, g.t), b = P(g.m + 2, g.t);
      huong = Math.atan2(b.x - a.x, b.z - a.z) + (g.doi ? Math.PI : 0);
    }
    const c = {id: i, k: g.k, bai: i, x: p.x, z: p.z, y: nen.cao(p.x, p.z) ?? 0, yaw: huong, v: 0, be: 0, lan: 0, ngua: 0, nghieng: 0, mau: O_TO[g.k].mau, ghe: XE[g.k].ghe.map(() => null), chet: -1, chay: 0, ai: null, va: 0, vuong: 0, moc: null};
    // tìm quanh đó chỗ xe đậu vừa
    for (let n = 0; n < 220; n++) {
      const r = n * .09, a = n * 2.4, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
      c.y = nen.cao(x, z) ?? c.y;
      if (!cham(c, x, z, huong) && !L.some(q => q && Math.hypot(q.x - x, q.z - z) < 5.5)) { c.x = x; c.z = z; break; }
    }
    return c;
  };

  // điểm này nằm trong một chiếc xe không (nới thêm `them` mét)
  const trong = (x, z, them = .3, bo) => L.find(c => {
    const d = (c.x - x) ** 2 + (c.z - z) ** 2;
    if (c == bo || d > 16)
      return false;
    const [a, b] = vao(c, x, z), q = XE[c.k];
    return Math.abs(a) < q.rong / 2 + them && Math.abs(b) < q.dai / 2 + them;
  });
  khu.vuong = (x, z) => !!trong(x, z);

  /* Tia trúng thân xe nào. Người ngồi trên xe nhô đầu và vai khỏi thân nên vẫn bắn trúng được. */
  const trungXe = (o, a, b, c, xa, bo) => {
    let ra_ = null;
    for (const q of L) {
      if (q == bo)
        continue;
      const g = XE[q.k], s = Math.sin(q.yaw), k = Math.cos(q.yaw), px = o.x - q.x, pz = o.z - q.z;
      if (px * px + pz * pz > (xa + 4) ** 2)
        continue;
      const P0 = [px * k - pz * s, o.y - q.y, px * s + pz * k], D = [a * k - c * s, b, a * s + c * k], A = [-g.rong / 2, .18, -g.dai / 2], B = [g.rong / 2, O_TO[q.k].vai, g.dai / 2];
      let t0 = 0, t1 = xa;
      for (let i = 0; i < 3 && t0 <= t1; i++) {
        if (Math.abs(D[i]) < 1e-6) {
          if (P0[i] < A[i] || P0[i] > B[i]) t1 = -1;
          continue;
        }
        const u = (A[i] - P0[i]) / D[i], v = (B[i] - P0[i]) / D[i];
        t0 = Math.max(t0, Math.min(u, v));
        t1 = Math.min(t1, Math.max(u, v));
      }
      if (t0 <= t1 && t0 < xa && t0 > 0) {
        xa = t0;
        ra_ = {xe: q, s: t0};
      }
    }
    return ra_;
  };

  const dat = r => { // người ngồi thì đi theo ghế
    const c = r.xe, [x, y, z] = XE[c.k].ghe[r.ghe];
    [r.x, r.z] = ra(c, x, z);
    r.y = c.y + y;
    r.h = r.vy = r.vx = r.vz = 0;
    r.xCu = r.x;
    r.zCu = r.z;
  };
  const len = (r, c, i) => {
    i ??= c.ghe.indexOf(null);
    if (r.xe || r.chet >= 0 || c.chet >= 0 || i < 0 || c.ghe[i] || c.ghe.some(q => q && q.doi != r.doi))
      return false;
    c.ghe[i] = r;
    Object.assign(r, {xe: c, ghe: i, cuiMuon: false, cui: 0, nem: -1, bop: false, lucXe: van.t});
    dat(r);
    bao({k: 'len', r, c});
    return true;
  };
  const xuong = r => {
    const c = r.xe, q = XE[c.k];
    c.ghe[r.ghe] = null;
    r.xe = null;
    const g = q.ghe[r.ghe], ben = Math.sign(g[0]) || 1;
    let ok = false;
    for (const [x, z] of [[ben * (q.rong / 2 + .5), g[2]], [-ben * (q.rong / 2 + .5), g[2]], [ben * (q.rong / 2 + .6), -q.dai / 2], [0, -q.dai / 2 - .6], [0, q.dai / 2 + .6], [ben * (q.rong / 2 + 1.3), g[2]]]) {
      const [u, v] = ra(c, x, z);
      if (khu.dung(u, v) && !trong(u, v, .25)) { r.x = u; r.z = v; ok = true; break; }
    }
    if (!ok)
      Object.assign(r, khu.cho(r.x, r.z));
    r.y = nen.cao(r.x, r.z) ?? r.y;
    r.h = 0;
    r.vx = Math.sin(c.yaw) * c.v * .5;
    r.vz = Math.cos(c.yaw) * c.v * .5;
    r.xCu = r.x;
    r.zCu = r.z;
    r.lucXe = van.t;
    bao({k: 'xuong', r, c});
    if (Math.abs(c.v) > 9)
      van.dau(r, (Math.abs(c.v) - 9) * 5, null, {sung: 'Nhảy khỏi xe'});
  };
  const doiGhe = r => { // sang ghế trống kế tiếp
    const c = r.xe, n = c.ghe.length;
    for (let k = 1; k < n; k++) {
      const i = (r.ghe + k) % n;
      if (!c.ghe[i]) {
        c.ghe[r.ghe] = null;
        c.ghe[i] = r;
        r.ghe = i;
        r.bop = false;
        dat(r);
        bao({k: 'len', r, c});
        return true;
      }
    }
    return false;
  };
  // xe gần nhất người này lên được
  const gan = (r, xa = 1.7) => {
    let tot = null, g = xa;
    for (const c of L) {
      if (c.chet >= 0 || !c.ghe.includes(null) || c.ghe.some(q => q && q.doi != r.doi) || Math.hypot(c.x - r.x, c.z - r.z) > xa + 4)
        continue;
      const [a, b] = vao(c, r.x, r.z), q = XE[c.k], d = Math.hypot(Math.max(0, Math.abs(a) - q.rong / 2), Math.max(0, Math.abs(b) - q.dai / 2));
      if (d < g) { g = d; tot = c; }
    }
    return tot;
  };

  const hong = (c, st, ai) => {
    if (c.chet >= 0 || van.khach)
      return;
    c.mau -= st;
    if (ai) c.ai = ai;
    if (c.mau <= 0)
      no(c);
  };
  const no = c => {
    c.mau = 0;
    c.chet = 0;
    c.v = 0;
    const T = c.ghe.filter(Boolean);
    bao({k: 'no', q: {x: c.x, y: c.y + .6, z: c.z}, xe: c});
    for (const r of T) {
      xuong(r);
      van.dau(r, 85, c.ai && c.ai.doi != r.doi ? c.ai : null, {sung: 'Xe nổ'});
    }
    for (const r of van.ds) {
      const d = Math.hypot(r.x - c.x, r.z - c.z);
      if (!T.includes(r) && !r.xe && d < 7)
        van.dau(r, 90 * (1 - d / 8), c.ai && c.ai.doi != r.doi ? c.ai : null, {sung: 'Xe nổ'});
    }
    for (const q of L)
      if (q != c && Math.hypot(q.x - c.x, q.z - c.z) < 7)
        hong(q, 180, c.ai);
  };

  const lai = (c, dt) => {
    const q = O_TO[c.k], r = c.ghe[0], ga = r ? kep(r.di[1], -1, 1) : 0, be = r ? kep(r.di[0], -1, 1) : 0, duong = khu.tren(c.x, c.z), toc = q.toc * (duong ? 1 : q.ngoai);
    if (r?.phanh || !r) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), (r ? 15 : 5) * dt);
    else if (ga > .05) c.v += (c.v < 0 ? 18 : c.v < toc * ga ? q.ga * ga * (1 - .55 * kep(c.v / toc, 0, 1) ** 2) : 0) * dt;
    else if (ga < -.05) c.v = c.v > .4 ? Math.max(0, c.v + 18 * ga * dt) : Math.max(-7, c.v + 10 * ga * dt);
    else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), (2 + Math.abs(c.v) * .12) * dt);
    if (c.v > toc) c.v = Math.max(toc, c.v - (duong ? 4 : 13) * dt);
    c.duong = duong;
    c.be += (be - c.be) * Math.min(1, dt * 7);
    const dai = XE[c.k].banh[1] - XE[c.k].banh[2], w0 = -c.v / dai * Math.tan(c.be * q.be / (1 + (c.v / 12) ** 2) * (r?.phanh && c.v > 5 ? 1.7 : 1));
    c.goc = c.be * q.be / (1 + (c.v / 16) ** 2); // góc bánh trước, cho hình
    // vừa chạm vật mà vẫn đạp ga, bẻ lái: cho xoay tại chỗ để quay mũi ra, khỏi phải lùi nhiều lần
    c.vuong = Math.max(0, c.vuong - dt);
    const w = c.vuong && Math.abs(ga) > .2 && Math.abs(be) > .2 && Math.abs(c.v) < 3 ? -be * Math.sign(ga) * 1.1 : w0;
    const n = Math.ceil(Math.max(Math.abs(c.v), Math.abs(w) * 2.5) * dt / .25) || 1, h = dt / n, yaw0 = c.yaw; // chia nhỏ để không xuyên qua vật mỏng
    if (cham(c, c.x, c.z, c.yaw)) { // đang lọt vào vật: đưa dần ra
      const p = cho(c, c.x, c.z, c.yaw, 1.5);
      if (p) {
        const l = Math.hypot(p[0] - c.x, p[1] - c.z), k = Math.min(1, 4 * dt / l);
        c.x += (p[0] - c.x) * k;
        c.z += (p[1] - c.z) * k;
      }
    }
    for (let i = 0; i < n && (c.v || w); i++) {
      const buoc = c.v * h, manh = Math.abs(c.v);
      let yaw = c.yaw + w * h, x = c.x + Math.sin(yaw) * buoc, z = c.z + Math.cos(yaw) * buoc;
      if (cham(c, x, z, yaw)) {
        // đẩy ra vừa đủ; bị đẩy ngược chiều chạy bao nhiêu thì mất bấy nhiêu tốc độ
        c.vuong = .5;
        let p = cho(c, x, z, yaw, .3);
        if (!p) {
          yaw = c.yaw;
          x = c.x + Math.sin(yaw) * buoc;
          z = c.z + Math.cos(yaw) * buoc;
          p = cham(c, x, z, yaw) ? cho(c, x, z, yaw, .3) : [x, z];
        }
        if (!p) {
          c.v = 0;
          break;
        }
        const toi = ((p[0] - c.x) * Math.sin(yaw) + (p[1] - c.z) * Math.cos(yaw)) * Math.sign(c.v), mat = kep(1 - toi / (Math.abs(buoc) || 1), 0, 1);
        [x, z] = p;
        if (manh > .5 && mat > .5) { // đâm thẳng
          c.v *= -.12;
          if (manh > 7) hong(c, (manh - 7) * 9);
          if (manh > 2.5 && c.va <= 0) { c.va = .35; bao({k: 'va', c, manh}); }
        } else c.v *= 1 - mat * .5 - Math.min(.04, h * 1.2); // quệt sườn thì trượt dọc theo
      }
      c.x = x;
      c.z = z;
      c.yaw = yaw;
      if (c.chet >= 0)
        return;
    }
    // người lái đạp ga mà 1,8 giây không nhích nổi nửa mét, cũng không xoay được: nhấc xe sang chỗ trống kế bên
    if (r && !r.may && !r.phanh && Math.abs(ga) > .2 && !van.khach) { // qua mạng thì máy chủ nhấc
      const m = c.moc;
      if (!m || Math.hypot(m.x - c.x, m.z - c.z) > .6 || Math.abs(goc(m.yaw - c.yaw)) > .5) c.moc = {x: c.x, z: c.z, yaw: c.yaw, t: 0};
      else if ((m.t += dt) > 1.8) { goKet(c); c.moc = null; }
    } else c.moc = null;
    c.va -= dt;
    const quay = goc(c.yaw - yaw0);
    if (quay)
      for (const p of c.ghe) if (p) p.yaw += quay; // người ngồi xoay theo xe
    // nằm theo mặt đất
    const [bx, zt, zs, rb] = XE[c.k].banh, cao = (x, z) => { const p = ra(c, x, z); return nen.cao(...p) ?? c.y; };
    const a = cao(bx, zt), b = cao(-bx, zt), e = cao(bx, zs), f = cao(-bx, zs), k = Math.min(1, dt * 12);
    c.y += ((a + b + e + f) / 4 - c.y) * k;
    c.ngua += (kep(Math.atan2((e + f - a - b) / 2, dai), -.5, .5) - c.ngua) * k;
    c.nghieng += (kep(Math.atan2((a + e - b - f) / 2, bx * 2), -.4, .4) - c.nghieng) * k;
    c.lan += c.v * dt / rb;
  };
  const daNhau = () => {
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j];
        if (Math.hypot(a.x - b.x, a.z - b.z) > 6 || !a.v && !b.v)
          continue;
        for (const u of [-1, 1]) for (const v of [-1, 1]) { // mỗi xe hai vòng tròn
          const p = ra(a, 0, u * XE[a.k].dai / 4), q = ra(b, 0, v * XE[b.k].dai / 4), dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || .01, can = (XE[a.k].rong + XE[b.k].rong) / 2 + .15;
          if (l >= can)
            continue;
          const manh = Math.abs(a.v - b.v * Math.cos(a.yaw - b.yaw)), day = (c, k, s) => {
            const x = c.x + dx * s * k, z = c.z + dz * s * k;
            if (cham(c, x, z, c.yaw) && !cham(c, c.x, c.z, c.yaw)) return false;
            c.x = x;
            c.z = z;
            return true;
          };
          // mỗi xe nhường một nửa; xe nào bị tường chặn thì xe kia nhường hết
          const s = (can - l) / l, x = day(a, -1, s / 2), y = day(b, 1, s / 2);
          if (x != y) x ? day(a, -1, s / 2) : day(b, 1, s / 2);
          if (manh > 3 && a.va <= 0) {
            a.va = .35;
            bao({k: 'va', c: a, manh});
            if (manh > 6) {
              const x = a.ghe.find(Boolean), y = b.ghe.find(Boolean);
              hong(a, (manh - 6) * 8, y);
              hong(b, (manh - 6) * 8, x);
            }
          }
          // chỉ hãm xe đang húc tới; đang lùi ra thì không hãm
          for (const [c, k] of [[a, 1], [b, -1]])
            if ((Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dz) * k * c.v > 0) c.v *= .96;
        }
      }
  };
  const chamNguoi = r => { // người đi bộ chạm xe
    if (r.xe || r.chet >= 0 || r.h > 1.2)
      return;
    const c = trong(r.x, r.z, .28);
    if (!c)
      return;
    const [a, b] = vao(c, r.x, r.z), q = XE[c.k], v = Math.abs(c.v), chu = c.ghe[0];
    if (v > 3 && chu && chu.doi != r.doi && !r.dau_ && !van.khach) {
      r.dau_ = .7;
      c.v *= .82;
      van.dau(r, (v - 2) * 8 * (chu.may && !r.may ? Math.max(.6, van.muc.st) : 1), chu, {sung: 'Tông xe'});
      bao({k: 'va', c, manh: v});
    }
    // đẩy ra phía gần nhất còn đứng được
    const x = q.rong / 2 + .32, z = q.dai / 2 + .32;
    for (const [u, w] of [[Math.sign(a || 1) * x, b], [a, Math.sign(b || 1) * z], [-Math.sign(a || 1) * x, b]].sort((m, n) => Math.hypot(m[0] - a, m[1] - b) - Math.hypot(n[0] - a, n[1] - b))) {
      const p = ra(c, u, w);
      if (khu.dung(...p)) { [r.x, r.z] = p; break; }
    }
  };
  const tong = dt => {
    for (const r of van.ds) {
      r.dau_ = Math.max(0, (r.dau_ || 0) - dt);
      chamNguoi(r);
    }
  };

  return {
    len, xuong, doiGhe, gan, trungXe, trong, hong, ra, vao, dat, chamNguoi,
    // một nhịp của xe có người thật lái qua mạng
    chayXe(c, dt) {
      if (c.chet >= 0) return;
      lai(c, dt);
      for (const r of c.ghe) if (r) dat(r);
    },
    moi() { L.length = 0; bai.forEach((g, i) => L.push(xeMoi(g, i))); },
    nhip(dt) {
      for (const c of L) {
        if (c.chet >= 0) {
          c.chet += dt;
          continue;
        }
        const q = O_TO[c.k];
        if (!c.ghe[0]?.mang) lai(c, dt);
        c.chay = c.mau < q.mau * .35 ? c.mau < q.mau * .15 ? 2 : 1 : 0; // 1: bốc khói, 2: cháy, sắp nổ
        if (c.chay == 2)
          hong(c, q.mau * .025 * dt);
      }
      daNhau();
      tong(dt);
      for (const c of L) for (const r of c.ghe) if (r) dat(r);
      for (let i = L.length; i--;)
        if (L[i].chet > XE_MOI) {
          const b = L[i].bai;
          L.splice(i, 1);
          const c = xeMoi(BAI_XE[b], b);
          if (cachTam(c) < van.bo.r) { L.push(c); bao({k: 'xemoi', c}); }
        }
    }
  };
}
