// Giải nén lớp phủ mặt đất
export function giaiMa(canh) {
  const {D} = canh;

  // ===== chặng 2: Thạch Lâm → Thác Mây =====
  {
    const c = [];
    D.cls.replace(/([a-z.])(?:(\d+)_)?/g, (m, k, n) => { c.push(k.repeat(n ? +n : 1)); } );
    D.cls = c.join('');
  }
}
