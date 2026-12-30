// Giải nén lớp phủ mặt đất: "a12_b" là mười hai chữ a rồi một chữ b
export function giaiMa({D}) {
  const c = [];
  D.cls.replace(/([a-z.])(?:(\d+)_)?/g, (_, k, n) => { c.push(k.repeat(n ? +n : 1)); });
  D.cls = c.join('');
}
