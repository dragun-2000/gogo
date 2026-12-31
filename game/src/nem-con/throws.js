// Đòn đánh của màn ném còn: ném, tụ lực, bắt còn, sáu chiêu, quả còn bay và chạm vào ai. Số liệu ở rules.js, hình ở effects.js.
// van.qua: các quả đang bay; van.suong: các màn sương; van.mua: các vùng mưa còn.
import {BAT, CHIEU, CON, DAU, LUC_ST, LUC_V, MAY_MAY, TOC, TO_CON, TRUNG_BOT, TU_LUC} from './rules.js';

const DAN_XE = 1.1; // còn trúng xe: phần sát thương xe phải chịu

export function donDanh({khu, van, bao, xe}) {
  const {nen, tia} = khu;
  const song = r => r.chet < 0 && van.pha == 'choi';
  const lai = r => r.xe && !r.ghe; // người lái không ném được
  // máy ném máy và máy ném người chơi thì nhẹ tay như PickGunny
  const nhe = (r, q) => r.may ? q.may ? MAY_MAY : van.muc.st : 1;
  const giam = (r, s) => { for (let i = 0; i < 3; i++) r.chieu[i] = Math.max(0, r.chieu[i] - s); };
  const doan = (s, x, z) => Math.hypot(x - s.x, z - s.z) < s.r;

  // Sương của đội kia che mất q: r đứng ngoài sương nhìn vào, hay nhìn xuyên qua. Sát bên thì vẫn thấy
  const khuat = (r, q) => {
    if (!van.suong.length || Math.hypot(r.x - q.x, r.z - q.z) < 3.2) return false;
    return van.suong.some(s => {
      if (s.doi == r.doi) return false;
      if (doan(s, q.x, q.z)) return true;
      const a = q.x - r.x, b = q.z - r.z, l = a * a + b * b || 1, k = Math.max(0, Math.min(1, ((s.x - r.x) * a + (s.z - r.z) * b) / l));
      return doan(s, r.x + a * k, r.z + b * k);
    });
  };

  const tan = r => {
    const s = CON[r.loai], v = r.xe ? Math.abs(r.xe.v) * .4 : Math.hypot(r.vx, r.vz);
    return s.tan * (1 - .8 * r.luc) * (r.cui > .5 ? .7 : 1) * (1 + v / TOC * .8 + (r.h > .05 ? 1.5 : 0)) + r.tan;
  };

  // chỗ tay thả quả còn
  const tay = r => { const o = van.mat(r); o.x -= Math.cos(r.yaw) * .28; o.z += Math.sin(r.yaw) * .28; o.y += .06; return tia(r.x, o.y, r.z, -Math.cos(r.yaw), 0, Math.sin(r.yaw), .35) < .3 ? van.mat(r) : o; };
  // vận tốc ban đầu để quả còn đi qua đúng điểm đang nhắm, đã bù phần rơi
  const huong = (r, o, v, roi, lech) => {
    let x = Math.sin(r.yaw) * Math.cos(r.pitch), y = Math.sin(r.pitch), z = Math.cos(r.yaw) * Math.cos(r.pitch), xa = 60;
    if (r.nham) {
      x = r.nham.x - o.x; y = r.nham.y - o.y; z = r.nham.z - o.z;
      xa = Math.hypot(x, y, z) || 1;
      x /= xa; y /= xa; z /= xa;
    }
    const g = Math.random() * 6.283, k = lech * Math.sqrt(Math.random()), yaw = Math.atan2(x, z) + Math.cos(g) * k, p = Math.asin(Math.max(-1, Math.min(1, y))) + Math.sin(g) * k;
    return {vx: Math.sin(yaw) * Math.cos(p) * v, vy: Math.sin(p) * v + roi * Math.min(xa, 70) / v / 2, vz: Math.cos(yaw) * Math.cos(p) * v};
  };
  const tha = (r, loai, st, v, roi, them = {}) => {
    const o = tay(r), q = {r, doi: r.doi, loai, st, roi, ...o, ...huong(r, o, v, roi, them.lech ?? 0), t: 0, da: new Set(), ...them};
    van.qua.push(q);
    // tiếng ném: máy ở gần lần theo, bản đồ nhỏ hiện chấm đỏ
    const cu = van.tieng.find(p => p.r == r);
    cu ? Object.assign(cu, {x: r.x, z: r.z, t: van.t}) : van.tieng.push({r, x: r.x, z: r.z, t: van.t});
    r.batTu = 0;
    r.lucBan = van.t;
    r.giat = 1;
    bao({k: 'nem', r, q});
    return q;
  };

  const lay = r => { // lấy còn mới
    if (r.nap < 0 && r.dan < CON[r.loai].tui && song(r)) {
      r.nap = 0;
      bao({k: 'nap', r});
    }
  };
  const nem = r => {
    const s = CON[r.loai];
    if (r.hoi > 0 || r.nap >= 0 || r.da || r.khien > 0 || lai(r)) return;
    if (r.dan <= 0) return lay(r);
    r.dan--;
    r.hoi = s.nhip * (1 + .5 * r.luc);
    const L = r.luc, lua = r.lua;
    tha(r, lua ? 'le' : 'thuong', s.st * (1 + LUC_ST * L) * (lua ? BAT.lua : 1), s.v * (1 + LUC_V * L), s.roi * (1 - .6 * L), {lech: tan(r), luc: L});
    r.lua = false;
    r.luc = 0;
    r.tan = Math.min(.03, r.tan + .008);
    if (!r.dan) lay(r);
  };
  const batCon = r => {
    if (!song(r) || r.hoiBat > 0 || r.da || r.khien > 0 || r.xe) return;
    r.bat = BAT.mo;
    r.hoiBat = BAT.hoi;
    bao({k: 'gio', r}); // giơ tay chờ bắt
  };

  // ---- chiêu: bấm thì lấy đà, hết đà mới ra
  const raChieu = (r, i) => {
    const c = CHIEU[r.loai][i];
    if (!song(r) || !c || r.chieu[i] > 0 || r.da || r.khien > 0 || r.xe) return false;
    r.chieu[i] = c.hoi;
    r.da = {i, c, t: 0};
    r.nap = -1;
    bao({k: 'da', r, c});
    return true;
  };
  const RA = {
    gio: (r, c) => tha(r, 'gio', c.st, c.v, 0),
    phao: (r, c) => tha(r, 'phao', c.st, c.v, c.roi),
    doi: (r, c) => tha(r, 'doi', c.st, c.v, c.roi, {nay: 0}),
    sen: (r, c) => { r.khien = c.giay; r.khienQua = c.qua; },
    suong: (r, c) => van.suong.push({x: r.x, y: r.y, z: r.z, r: c.r, con: c.giay, doi: r.doi, c}),
    mua: (r, c) => {
      const o = van.mat(r), p = r.nham || {x: r.x + Math.sin(r.yaw) * 20, z: r.z + Math.cos(r.yaw) * 20};
      let a = p.x - r.x, b = p.z - r.z;
      const l = Math.hypot(a, b) || 1, k = Math.min(1, c.xa / l);
      const x = r.x + a * k, z = r.z + b * k;
      van.mua.push({r, doi: r.doi, c, x, z, y: nen.cao(x, z) ?? o.y - 1.5, t: -c.bao, hen: 0});
    }
  };

  // trúng một người: q là quả còn
  const trung = (q, r, dau) => {
    const st = q.st * (dau ? DAU : 1) * nhe(q.r, r), TEN = {le: 'Còn Trả Lễ', thuong: CON[q.r.loai].n, tra: 'Khiên Sen'};
    van.dau(r, st, q.r, {dau, sung: TEN[q.loai] || CHIEU[q.r.loai].find(c => c.k == q.loai)?.n});
    if (q.loai == 'thuong') giam(q.r, TRUNG_BOT);
  };
  // chạm khiên sen: hất trả về phía người ném
  const chamKhien = (q, dt) => {
    for (const r of van.ds) {
      if (r.khien <= 0 || r.chet >= 0 || r.doi == q.doi) continue;
      const x = r.x + Math.sin(r.yaw) * .75, z = r.z + Math.cos(r.yaw) * .75, y = r.y + r.h + 1.05, l = Math.hypot(q.vx, q.vy, q.vz);
      if ((q.vx * Math.sin(r.yaw) + q.vz * Math.cos(r.yaw)) / l > -.15) continue; // từ sau lưng hay ngang hông thì không đỡ được
      // điểm gần tâm khiên nhất trên quãng vừa bay
      const s = Math.max(0, Math.min(l * dt, ((x - q.x) * q.vx + (y - q.y) * q.vy + (z - q.z) * q.vz) / l));
      if (Math.hypot(q.x + q.vx / l * s - x, q.y + q.vy / l * s - y, q.z + q.vz / l * s - z) > 1.15) continue;
      const o = van.mat(q.r), a = o.x - x, b = o.y - .25 - y, c = o.z - z, d = Math.hypot(a, b, c) || 1, v = Math.max(38, l * .8);
      Object.assign(q, {x, y, z, vx: a / d * v, vy: b / d * v + 5 * d / v / 2, vz: c / d * v, roi: 5, r, doi: r.doi, loai: q.loai == 'phao' ? 'phao' : 'tra', t: 0});
      q.da.clear();
      if (--r.khienQua <= 0) r.khien = 0;
      bao({k: 'do', r, q, het: r.khien <= 0});
      return true;
    }
    return false;
  };
  const no = q => { // pháo hoa
    const c = CHIEU.do[0];
    bao({k: 'phao', q, r: c.r});
    for (const e of van.xe) {
      const d = Math.hypot(e.x - q.x, e.z - q.z);
      if (d < c.r && e.chet < 0 && !e.ghe.some(p => p && p.doi == q.doi)) xe.hong(e, q.st * 2 * (1 - .5 * d / c.r), q.r);
    }
    for (const r of van.ds) {
      if (r.chet >= 0 || r.doi == q.doi) continue;
      const o = van.nguc(r), d = Math.hypot(o.x - q.x, o.y - q.y, o.z - q.z);
      if (d < c.r && khu.thay({x: q.x, y: q.y + .3, z: q.z}, o))
        van.dau(r, q.st * (1 - .6 * d / c.r) * nhe(q.r, r) * (r.xe ? .5 : 1), q.r, {sung: c.n});
    }
  };
  // Còn Dội chạm tường hay đất: nảy, rồi bẻ về phía địch gần nhất đang lộ ra
  const nay = q => {
    const c = CHIEU.do[1];
    if (++q.nay > c.nay) return false;
    q.st += c.them;
    q.da.clear();
    const l = Math.hypot(q.vx, q.vy, q.vz), chan = (a, b, d) => tia(q.x, q.y, q.z, a, b, d, .75) < .7;
    const g = nen.cao(q.x, q.z);
    let doi = 0;
    if (g != null && q.y - g < .6 && q.vy < 0) { q.vy = Math.abs(q.vy) * .8 + 2; doi = 1; }
    if (chan(Math.sign(q.vx) || 1, 0, 0)) { q.vx = -q.vx; doi = 1; }
    if (chan(0, 0, Math.sign(q.vz) || 1)) { q.vz = -q.vz; doi = 1; }
    if (!doi) { q.vx = -q.vx; q.vz = -q.vz; }
    let tot = null, gan = c.tim;
    for (const r of van.ds) {
      if (r.chet >= 0 || r.doi == q.doi) continue;
      const p = van.nguc(r), d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
      if (d < gan && khu.thay(q, p)) { gan = d; tot = p; }
    }
    if (tot) {
      const v = Math.max(30, l * .9);
      q.vx = (tot.x - q.x) / gan * v; q.vz = (tot.z - q.z) / gan * v;
      q.vy = (tot.y - q.y) / gan * v + q.roi * gan / v / 2;
    }
    bao({k: 'nay', q});
    return true;
  };

  // một quả còn bay một nhịp; trả về true nếu hết
  const bay = (q, dt) => {
    q.t += dt;
    q.vy -= q.roi * dt;
    if (q.t > (q.loai == 'gio' ? 1.5 : 4)) return true;
    chamKhien(q, dt);
    const v = Math.hypot(q.vx, q.vy, q.vz) || 1, l = v * dt, a = q.vx / v, b = q.vy / v, c = q.vz / v;
    const dau = q.t <= dt * 1.5 ? .12 : 0, xa = Math.min(l, tia(q.x, q.y, q.z, a, b, c, l + .1, dau)), n = van.trungAi(q, a, b, c, xa, q.r, TO_CON);
    if (n?.xe) {
      q.x += a * n.s; q.y += b * n.s; q.z += c * n.s;
      if (q.loai == 'phao') { no(q); return true; }
      if (!n.xe.ghe.some(p => p && p.doi == q.doi)) {
        bao({k: 'trungxe', r: q.r, c: n.xe});
        xe.hong(n.xe, q.st * DAN_XE, q.r);
      }
      bao({k: 'cham', q});
      return true;
    }
    if (n?.r && !q.da.has(n.r)) {
      const r = n.r;
      if (r.bat > 0 && q.loai != 'phao' && q.loai != 'gio' && (a * Math.sin(r.yaw) + c * Math.cos(r.yaw)) < -.25) { // bắt được
        r.bat = 0;
        r.hoiBat = .5;
        r.dan = CON[r.loai].tui;
        r.nap = -1;
        r.lua = true;
        giam(r, BAT.bot);
        bao({k: 'bat', r, q});
        return true;
      }
      q.da.add(r);
      Object.assign(q, {x: q.x + a * n.s, y: q.y + b * n.s, z: q.z + c * n.s});
      if (q.loai == 'phao') { no(q); return true; }
      bao({k: 'cham', q, r});
      trung(q, r, n.dau);
      if (q.loai != 'gio') return true;
      if (r.chet < 0 && !r.xe && r.h <= 0) { r.vy = 2.6; r.h = .001; r.vx += a * 7; r.vz += c * 7; } // gió hất lùi lại
      return false;
    }
    q.x += a * xa; q.y += b * xa; q.z += c * xa;
    if (xa < l - 1e-6) {
      q.x -= a * .1; q.y -= b * .1; q.z -= c * .1;
      if (q.loai == 'phao') { no(q); return true; }
      if (q.loai == 'doi' && nay(q)) return false;
      bao({k: 'cham', q});
      return true;
    }
    return nen.cao(q.x, q.z) == null;
  };

  const nhipMua = (m, dt) => {
    const cu = m.t;
    m.t += dt;
    if (cu < 0 && m.t >= 0) bao({k: 'mua', m});
    if (m.t < 0) return false;
    while ((m.hen -= dt) < 0) {
      m.hen += .13;
      const g = Math.random() * 6.283, k = Math.sqrt(Math.random()) * m.c.r, x = m.x + Math.sin(g) * k, z = m.z + Math.cos(g) * k, y = nen.cao(x, z);
      if (y == null) continue;
      bao({k: 'roi', m, x, y, z});
      for (const r of van.ds)
        if (r.chet < 0 && r.doi != m.doi && Math.hypot(r.x - x, r.z - z) < 1.9)
          van.dau(r, m.c.st * nhe(m.r, r) * (r.xe ? .4 : 1), m.r, {sung: m.c.n});
    }
    return m.t > m.c.giay;
  };

  return {
    nem, lay, batCon, raChieu, khuat, tan,
    day(r) { r.dan = CON[r.loai].tui; r.nap = -1; r.chieu.fill(0); }, // nhặt thùng: túi đầy, chiêu hồi hết
    nhipNguoi(r, dt) {
      const s = CON[r.loai];
      r.hoi -= dt;
      r.giat = Math.max(0, r.giat - dt * 3.2);
      r.tan = Math.max(0, r.tan - dt * .05);
      r.bat = Math.max(0, r.bat - dt);
      r.hoiBat = Math.max(0, r.hoiBat - dt);
      r.khien = Math.max(0, r.khien - dt);
      for (let i = 0; i < 3; i++) r.chieu[i] = Math.max(0, r.chieu[i] - dt);
      r.luc = r.ngam && r.nap < 0 && r.dan > 0 && r.hoi <= 0 && !r.da && !lai(r) ? Math.min(1, r.luc + dt / TU_LUC) : 0;
      if (r.nap >= 0 && (r.nap += dt / s.nap) >= 1) {
        r.nap = -1;
        r.dan = s.tui;
        bao({k: 'napxong', r});
      }
      if (r.da && (r.xe || (r.da.t += dt) >= r.da.c.da)) {
        const {c} = r.da;
        r.da = null;
        r.hoi = .25;
        if (!r.xe) {
          RA[c.k](r, c);
          bao({k: 'chieu', r, c});
        }
      }
      if (r.bop && (r.h < .05 || !r.may)) nem(r);
    },
    nhip(dt) {
      for (let i = van.qua.length; i--;)
        if (bay(van.qua[i], dt)) van.qua.splice(i, 1);
      for (let i = van.suong.length; i--;) {
        const s = van.suong[i];
        for (const r of van.ds)
          if (r.chet < 0 && r.doi == s.doi && doan(s, r.x, r.z)) r.mau = Math.min(100, r.mau + s.c.mau * dt);
        if ((s.con -= dt) <= 0) van.suong.splice(i, 1);
      }
      for (let i = van.mua.length; i--;)
        if (nhipMua(van.mua[i], dt)) van.mua.splice(i, 1);
    }
  };
}
