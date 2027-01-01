/* Linh thú: chiêu cuối của cả 12 con giáp. Một con vật chạy ra đánh thay người gọi, ba kiểu:
     lao: phóng thẳng một mạch, hơi bẻ lái theo địch, ai trên đường cũng bị húc một lần
     san: tự tìm đường đuổi địch gần nhất, cắn `can` miếng rồi tan
     vo:  nhảy `can` lần vào chỗ địch, mỗi lần đáp nổ một vùng; chỗ đáp báo trước nên né được
   Linh thú có máu riêng: còn của địch nổ trúng thì tan sớm. Gặp Lọng Che của địch cũng tan.
   van.thu: các con đang có. Chỉ tính luật; hình ở spirit-view.js. Số liệu ở rules.js, mục `thu` của chiêu thứ ba. */
const NHAY = .85, NHIN = 30; // giây mỗi cú nhảy; linh thú thấy địch trong bấy nhiêu mét

export function linhThu({khu, van, danh, no, hat, hoiMau, choang, bao}) {
  const {nen} = khu, xa2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), goc = a => Math.atan2(Math.sin(a), Math.cos(a));
  const dich = o => r => r.doi != o.doi && r.chet < 0 && !(r.batTu > 0) && !r.cuoi;
  // địch đáng đánh nhất quanh p: gần, ít máu, đang chậm hay choáng thì ưu tiên
  const chon = (o, p, xa, thay = true) => {
    let tot = null, g = xa;
    for (const r of van.ds) {
      if (!dich(o)(r)) continue;
      const d = xa2(r, p), e = d - (1 - r.mau / r.mauToi) * 6 - (r.cham > 0 || r.choang > 0 ? 3 : 0) - (r == o.den_ ? 4 : 0) + (o.da.get(r) || 0) * 3;
      if (r.cui > .5 && d > 10 && van.t - r.lucBan > 2) continue; // ngồi trốn thì linh thú ở xa không đánh hơi thấy
      if (d < xa && e < g && (!thay || d < 9 || khu.thay({x: p.x, y: (p.y ?? 0) + 1.2, z: p.z}, van.nguc(r)))) { g = e; tot = r; }
    }
    return tot;
  };
  const trung = (o, r) => { // linh thú chạm một địch
    const c = o.c.thu;
    o.da.set(r, (o.da.get(r) || 0) + 1);
    bao({k: 'can', o, r});
    danh(r, c.st, o.r, o.c.n);
    if (r.chet >= 0) return;
    if (c.cham) r.cham = Math.max(r.cham, c.cham);
    if (c.choang) choang(r, c.choang);
    if (c.khoa) for (const i of [0, 1]) r.chieu[i] = Math.min(20, r.chieu[i] + c.khoa);
    if (c.day) hat(r, o.x - Math.sin(o.yaw) * 2, o.z - Math.cos(o.yaw) * 2, c.day);
  };
  const baoDap = o => { o.dap = {x: o.toi.x, z: o.toi.z, y: nen.cao(o.toi.x, o.toi.z) ?? o.y}; };
  const nhay = o => { // chọn chỗ đáp kế tiếp
    const p = chon(o, o.n ? o : o.nham, o.n ? 16 : 11, false), q = p ? khu.cho(p.x + (p.vx || 0) * .35, p.z + (p.vz || 0) * .35) : o.n ? null : khu.cho(o.nham.x, o.nham.z);
    if (!q) return false;
    const d = xa2(q, o), k = Math.min(1, o.c.thu.xa / (d || 1));
    Object.assign(o, {tu: {x: o.x, z: o.z, y: o.y}, toi: {x: o.x + (q.x - o.x) * k, z: o.z + (q.z - o.z) * k}, hen: 0, yaw: Math.atan2(q.x - o.x, q.z - o.z)});
    baoDap(o);
    return true;
  };
  const buoc = (o, dt) => { // đi một bước theo hướng đang quay; trả về false nếu vướng
    const c = o.c.thu, x = o.x + Math.sin(o.yaw) * c.v * dt, z = o.z + Math.cos(o.yaw) * c.v * dt, g = nen.cao(x, z);
    if (g == null || !c.bay && !khu.dung(x, z) && khu.dung(o.x, o.z)) return false;
    Object.assign(o, {x, z, y: g, di: o.di + c.v * dt});
    return true;
  };
  const quay = (o, p, nhanh, dt) => { o.yaw += Math.max(-nhanh * dt, Math.min(nhanh * dt, goc(Math.atan2(p.x - o.x, p.z - o.z) - o.yaw))); };
  const KIEU = {
    lao(o, dt) {
      const c = o.c.thu;
      if (o.den_ && dich(o)(o.den_) && !o.da.has(o.den_)) quay(o, o.den_, .9, dt);
      if (!buoc(o, dt)) return true;
      for (const r of van.ds) {
        if (r.doi == o.doi) { if (c.hoi && r.chet < 0 && !o.cuu.has(r) && xa2(r, o) < c.rong + 3.5) { o.cuu.add(r); hoiMau(r, c.hoi, o.r); } continue; }
        if (dich(o)(r) && !o.da.has(r) && xa2(r, o) < c.rong && Math.abs(r.y + r.h - o.y) < 3) trung(o, r);
      }
      return false;
    },
    san(o, dt) {
      const c = o.c.thu;
      if ((o.nghi -= dt) <= 0) { // tìm địch và đường đi, không cần mỗi khung hình
        o.nghi = .2;
        o.den_ = chon(o, o, NHIN);
        const p = o.den_ || o.nham, t = khu.thang(o.x, o.z, p.x, p.z) ? null : khu.dan(o.x, o.z, p.x, p.z);
        o.qua = t ? {x: t[0], z: t[1]} : null;
      }
      o.hen -= dt;
      const r = o.den_, p = o.qua || r || o.nham, d = r ? xa2(r, o) : 9;
      if (r && d < 1.7 && Math.abs(r.y + r.h - o.y) < 2.2) {
        quay(o, r, 12, dt);
        if (o.hen <= 0) {
          o.hen = c.hen;
          trung(o, r);
          if (c.hoiBan) { const b = van.ds.filter(q => q.doi == o.doi && q.chet < 0).sort((a, b) => a.mau / a.mauToi - b.mau / b.mauToi)[0]; if (b) hoiMau(b, c.hoiBan, o.r); }
          if (--o.can <= 0) return true;
        }
      } else if (xa2(p, o) > .8) {
        quay(o, p, 9, dt);
        if (!buoc(o, dt)) { const q = khu.cho(o.x, o.z); o.x += (q.x - o.x) * .3; o.z += (q.z - o.z) * .3; o.yaw += 1.2; }
      } else if (!r && !o.qua) { const q = khu.cho(o.x + (Math.random() - .5) * 20, o.z + (Math.random() - .5) * 20); o.nham = q; }
      return false;
    },
    vo(o, dt) {
      const c = o.c.thu;
      if (!o.toi && !nhay(o)) return true;
      const k = Math.min(1, (o.hen += dt / NHAY));
      o.x = o.tu.x + (o.toi.x - o.tu.x) * k;
      o.z = o.tu.z + (o.toi.z - o.tu.z) * k;
      o.y = o.tu.y + (o.dap.y - o.tu.y) * k;
      o.h = Math.sin(k * Math.PI) * 3.2;
      if (k < 1) return false;
      o.h = 0;
      no({x: o.x, y: o.y + .6, z: o.z}, o.doi, o.r, c.no, o.c.n, {loai: o.c.k});
      o.toi = null;
      return ++o.n >= c.can;
    }
  };
  return {
    goi(r, c) { // thả linh thú về phía chỗ đang nhắm
      const t = c.thu, p = r.nham || {x: r.x + Math.sin(r.yaw) * 18, z: r.z + Math.cos(r.yaw) * 18}, yaw = Math.atan2(p.x - r.x, p.z - r.z), n = t.so || 1;
      for (let i = 0; i < n; i++) {
        const l = (i - (n - 1) / 2) * (t.cach || 1.6), x = r.x + Math.sin(yaw) * 1.2 + Math.cos(yaw) * l, z = r.z + Math.cos(yaw) * 1.2 - Math.sin(yaw) * l, q = khu.dung(x, z) ? {x, z} : {x: r.x, z: r.z};
        const o = {...q, y: nen.cao(q.x, q.z) ?? r.y, h: 0, r, doi: r.doi, c, yaw, t: 0, con: t.giay || 9, mau: t.mau || 90, da: new Map(), cuu: new Set(), nham: {x: p.x, z: p.z}, can: t.can, n: 0, di: i * 1.3, nghi: i * .07, hen: 0};
        o.den_ = chon(o, o.nham, 12) || null;
        van.thu.push(o);
      }
      bao({k: 'thu', r, c});
    },
    // còn ném thẳng trúng linh thú trên đường bay
    trungTia(p, a, b, c, l, doi, st) {
      for (const o of van.thu) {
        if (o.doi == doi) continue;
        const x = o.x - p.x, y = o.y + o.h + .8 - p.y, z = o.z - p.z, s = Math.max(0, Math.min(l, x * a + y * b + z * c));
        if (Math.hypot(x - a * s, y - b * s, z - c * s) < .9) { o.mau -= st; return true; }
      }
      return false;
    },
    // còn nổ trúng linh thú của đội kia
    trungNo(p, R, doi, st) { for (const o of van.thu) if (o.doi != doi && Math.hypot(o.x - p.x, o.z - p.z) < R) o.mau -= st; },
    nhip(dt) {
      for (let i = van.thu.length; i--;) {
        const o = van.thu[i];
        o.t += dt;
        const long = van.vung.some(s => s.k == 'long' && s.doi != o.doi && Math.hypot(s.x - o.x, s.z - o.z) < s.r);
        if ((o.con -= dt) <= 0 || o.mau <= 0 || long || KIEU[o.c.thu.kieu](o, dt)) { van.thu.splice(i, 1); bao({k: 'tan', o}); }
      }
    }
  };
}
