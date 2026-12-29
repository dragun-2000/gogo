// Đẩy nhà ra khỏi mặt đường. Hình nhà và tim đường lấy từ hai nguồn bản đồ nên lệch nhau vài mét, để nguyên thì nhà đứng trên đường.
// nha: [{x, y, w, d, [goc]}] sửa tại chỗ; duong: [{p: [[x, y], ...], r}] với r là nửa bề rộng mặt đường.
// Nhà bị đẩy không được đè sang nhà bên. Hết chỗ thì thu nhỏ dần; vẫn không vừa thì trả về trong danh sách để nơi gọi bỏ đi.
const HO = .5; // chừa giữa tường nhà và mép đường
const XA = 8; // không đẩy xa chỗ thật quá chừng này

export function tranhDuong(nha, duong, goc = 'a') {
  const C = 48, oD = new Map(), oN = new Map();
  const them = (m, x0, y0, x1, y1, v) => {
    for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++)
      for (let j = Math.floor(y0 / C); j <= Math.floor(y1 / C); j++) {
        const k = i * 8192 + j;
        m.has(k) ? m.get(k).push(v) : m.set(k, [v]);
      }
  };
  const quanh = (m, x, y) => m.get(Math.floor(x / C) * 8192 + Math.floor(y / C)) || [];
  // hình chữ nhật: tâm, hướng cạnh thứ nhất, hai nửa cạnh
  for (const {p, r} of duong)
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = 30;
      if (l > .01)
        them(oD, Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m,
          {x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, c: (b[0] - a[0]) / l, s: (b[1] - a[1]) / l, u: l / 2, v: r + HO});
    }
  const khung = h => ({x: h.x, y: h.y, c: Math.cos(h[goc]), s: Math.sin(h[goc]), u: h.w / 2, v: h.d / 2});
  for (const h of nha)
    them(oN, h.x - 30, h.y - 30, h.x + 30, h.y + 30, h);
  // lún vào nhau bao nhiêu, và hướng đẩy A ra khỏi B ngắn nhất; không chạm thì null
  const lun = (A, B) => {
    const dx = A.x - B.x, dy = A.y - B.y;
    let m = 1e9, q = null;
    for (const [x, y] of [[A.c, A.s], [-A.s, A.c], [B.c, B.s], [-B.s, B.c]]) {
      const e = K => K.u * Math.abs(K.c * x + K.s * y) + K.v * Math.abs(K.c * y - K.s * x);
      const t = dx * x + dy * y, p = e(A) + e(B) - Math.abs(t);
      if (p <= 0)
        return null;
      if (p < m) {
        m = p;
        q = [x * Math.sign(t || 1), y * Math.sign(t || 1), p];
      }
    }
    return q;
  };
  const bo = [];
  for (const h of nha) {
    if (!quanh(oD, h.x, h.y).some(d => lun(khung(h), d)))
      continue;
    const {x, y, w, d} = h, A0 = khung(h), cuDe = new Set(quanh(oN, x, y).filter(q => q != h && lun(A0, khung(q))));
    let duoc = false;
    for (let nho = 1; nho > .5 && !duoc; nho -= .1) {
      Object.assign(h, {x, y, w: w * nho, d: d * nho});
      for (let k = 0; k < 14; k++) {
        const A = khung(h);
        let sau = null;
        for (const q of quanh(oD, h.x, h.y)) {
          const t = lun(A, q);
          if (t && (!sau || t[2] > sau[2]))
            sau = t;
        }
        for (const q of quanh(oN, h.x, h.y)) {
          const t = q != h && !q.boDi && !cuDe.has(q) && lun(A, khung(q));
          if (t && (!sau || t[2] > sau[2]))
            sau = t;
        }
        if (!sau) {
          duoc = Math.hypot(h.x - x, h.y - y) < XA;
          break;
        }
        h.x += sau[0] * (sau[2] + .02);
        h.y += sau[1] * (sau[2] + .02);
      }
    }
    if (!duoc) {
      Object.assign(h, {x, y, w, d, boDi: true});
      bo.push(h);
    }
  }
  return bo;
}
