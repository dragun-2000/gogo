// Luật Cờ X O trên bàn không giới hạn: năm quân liền nhau theo hàng ngang, dọc hay chéo là thắng ván, không chặn hai đầu. Bàn đánh tới đâu nới ra tới đó.
// Không đụng tới hình ảnh nên thử được bằng mã (tools/tests/tic-tac-toe.mjs).
// Ô ghi bằng [x, z], số nguyên âm dương tùy ý: x sang phải, z về phía người chơi, [0, 0] ở giữa sân. Bên 0 cầm X, bên 1 cầm O.
export const DAY = 5; // số quân liền nhau để thắng
export const LE = 4; // luôn còn ít nhất bấy nhiêu hàng ô trống quanh quân ngoài cùng
export const THANG = 2; // ai thắng bấy nhiêu ván trước thì thắng trận
export const MUC = {de: 'Dễ', vua: 'Vừa', kho: 'Khó'};
const HUONG = [[1, 0], [0, 1], [1, 1], [1, -1]], NUA = 2 ** 20, RONG = 2 ** 21;
export const khoa = (x, z) => (x + NUA) * RONG + z + NUA;
export const moKhoa = k => [Math.floor(k / RONG) - NUA, k % RONG - NUA];

// o: khóa của ô → bên đang giữ; cac: các nước theo thứ tự; khung: phần bàn đang có [trái, xa, phải, gần], tính cả ô
export const banMoi = (truoc = 0) => ({luot: truoc, o: new Map(), cac: [], khung: [-LE, -LE, LE, LE]});
export const cua = (b, x, z) => b.o.get(khoa(x, z)) ?? -1;
export const trongKhung = (b, x, z) => x >= b.khung[0] && z >= b.khung[1] && x <= b.khung[2] && z <= b.khung[3];
// Đặt quân của bên đang tới lượt. Trả về true nếu bàn vừa nới ra
export function dat(b, x, z) {
  if (cua(b, x, z) >= 0) throw Error('ô đã có quân');
  b.o.set(khoa(x, z), b.luot);
  b.cac.push([x, z]);
  b.luot = 1 - b.luot;
  const k = b.khung, m = [Math.min(k[0], x - LE), Math.min(k[1], z - LE), Math.max(k[2], x + LE), Math.max(k[3], z + LE)], noi = m.some((v, i) => v != k[i]);
  b.khung = m;
  return noi;
}
// Nước vừa đi có thắng không: {ai, hang: các ô liền nhau} hoặc null
export function ketQua(b) {
  const c = b.cac.at(-1);
  if (!c) return null;
  const q = cua(b, ...c);
  for (const [dx, dz] of HUONG) {
    const hang = [c];
    for (let i = 1; cua(b, c[0] - dx * i, c[1] - dz * i) == q; i++) hang.unshift([c[0] - dx * i, c[1] - dz * i]);
    for (let i = 1; cua(b, c[0] + dx * i, c[1] + dz * i) == q; i++) hang.push([c[0] + dx * i, c[1] + dz * i]);
    if (hang.length >= DAY) return {ai: q, hang};
  }
  return null;
}
export const ketTran = diem => diem[0] >= THANG ? 0 : diem[1] >= THANG ? 1 : null;

// ---- máy
// Ô đáng xét: trống, cách một quân nào đó không quá hai ô
const gan = o => {
  const L = new Set();
  for (const k of o.keys()) {
    const [x, z] = moKhoa(k);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const q = khoa(x + i, z + j); if (!o.has(q)) L.add(q); }
  }
  return [...L];
};
// Đặt quân bên q vào ô k thì được gì: xét mọi đoạn năm ô chứa k mà đối thủ chưa chen vào.
// diem: càng nhiều đoạn, đoạn càng đầy thì càng cao; nam: thành năm
const GIA = [1, 14, 130, 1400, 1e6];
const xet = (o, k, q) => {
  const [x, z] = moKhoa(k);
  let diem = 0, nam = false, kep = 0;
  for (const [dx, dz] of HUONG) {
    const L = [];
    for (let i = -4; i <= 4; i++) L.push(i ? o.get(khoa(x + dx * i, z + dz * i)) ?? -1 : -1);
    const truoc = diem;
    for (let s = 0; s < 5; s++) {
      let n = 0;
      for (let i = s; i < s + 5; i++) { const v = L[i]; if (v == q) n++; else if (v >= 0) { n = -1; break; } }
      if (n < 0) continue;
      diem += GIA[n];
      if (n == 4) nam = true;
    }
    if (diem - truoc >= GIA[2] * 2) kep++; // hướng này thành ba quân hở hoặc hơn
  }
  return {k, diem, nam, kep: kep > 1}; // kep: hai hướng cùng dọa, khó đỡ
};
// Ô mà bên q đặt vào là thắng ngay, chỉ tìm trên các đường đi qua ô k (ô vừa đặt)
const thangQua = (o, k, q) => {
  const [x, z] = moKhoa(k), ra = new Set();
  for (const [dx, dz] of HUONG)
    for (let i = -4; i <= 4; i++) { const m = khoa(x + dx * i, z + dz * i); if (i && !o.has(m) && xet(o, m, q).nam) ra.add(m); }
  return [...ra];
};
// Thắng bằng cách ép liên tục: mỗi nước tạo bốn quân, đối thủ buộc phải chặn. Trả về nước đầu tiên hoặc null
const ep = (o, q, sau, dem) => {
  if (!sau || ++dem.n > dem.toi || performance.now() > dem.han) return null;
  const L = gan(o).map(k => xet(o, k, q)).filter(c => c.diem >= GIA[3]).sort((a, b) => b.diem - a.diem).slice(0, 10);
  for (const {k, nam} of L) {
    if (nam) return k;
    o.set(k, q);
    const W = thangQua(o, k, q);
    let duoc = W.length > 1;
    if (W.length == 1) {
      const c = W[0];
      o.set(c, 1 - q);
      const pha = thangQua(o, c, 1 - q); // đối thủ vừa chặn vừa tạo bốn quân: phải lo chặn lại nên coi như hết đường ép
      duoc = !pha.length && ep(o, q, sau - 1, dem) != null;
      o.delete(c);
    }
    o.delete(k);
    if (duoc) return k;
  }
  return null;
};

/* Máy chọn ô, trả về [x, z]. Dễ: nhìn gần, hay bỏ sót nước phải chặn. Vừa: biết thắng, biết chặn, chọn ô khá nhưng không tính xa và có lúc sơ hở.
   Khó: tính trước chuỗi nước ép thắng của mình và phá chuỗi của đối thủ */
// Nghĩ quá `lau` mili giây thì thôi tính xa, lấy nước tốt nhất đang có: điện thoại yếu không bị đứng hình
export function mayDi(b, muc, rnd = Math.random, lau = 90) {
  const {o, luot: q} = b;
  if (!o.size) return [0, 0];
  const d = 1 - q, thu = muc == 'de' ? .45 : muc == 'vua' ? .7 : .9; // thu: coi trọng việc cản đối thủ tới đâu
  const L = gan(o).map(k => { const a = xet(o, k, q), c = xet(o, k, d); return {k, a, c, t: (a.diem + c.diem * thu + (muc == 'kho' ? a.kep * 1600 + c.kep * 1300 : 0)) * (1 + rnd() * {de: .9, vua: .7, kho: .03}[muc])}; }).sort((x, y) => y.t - x.t);
  const ra = m => moKhoa(m.k), thang = L.find(m => m.a.nam), chan = L.find(m => m.c.nam);
  if (thang && (muc != 'de' || rnd() < .85)) return ra(thang);
  if (muc == 'de') {
    if (chan && rnd() < .75) return ra(chan);
    return ra((chan ? L.filter(m => !m.c.nam) : L)[rnd() * rnd() * 5 | 0] || L[0]);
  }
  if (chan) return ra(chan);
  if (muc == 'kho') {
    const han = performance.now() + lau, e = ep(o, q, 7, {n: 0, toi: 400, han: han - lau / 2});
    if (e != null) return moKhoa(e);
    // chọn nước tốt nhất mà sau đó đối thủ không còn chuỗi ép thắng
    if (ep(o, d, 5, {n: 0, toi: 250, han}) != null)
      for (const m of L.slice(0, 14)) {
        o.set(m.k, q);
        const con = thangQua(o, m.k, q).length ? null : ep(o, d, 5, {n: 0, toi: 130, han});
        o.delete(m.k);
        if (con == null) return ra(m);
      }
  }
  return ra(L[0]);
}
