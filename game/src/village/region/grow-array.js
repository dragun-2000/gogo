// Mảng số gọn tự nới. Mảng thường của JavaScript tốn gấp hai tới bốn lần, lúc dựng cả xã thì điện thoại 4 GB không chịu nổi.
export class Mang {
  constructor(Kieu, n = 768) { this.a = new Kieu(n); this.length = 0; }
  // chừa thêm n chỗ, trả về chỗ bắt đầu
  them(n) {
    const o = this.length;
    if ((this.length += n) > this.a.length) {
      const b = new this.a.constructor(Math.max(this.length, this.a.length * 2));
      b.set(this.a);
      this.a = b;
    }
    return o;
  }
  push(...v) { const o = this.them(v.length); this.a.set(v, o); }
  xong() { return this.a.slice(0, this.length); }
}
// chỉ số tam giác: dưới 65535 đỉnh thì hai byte là đủ
export const chiSo = (I, dinh) => dinh < 65535 ? Uint16Array.from(I.a.subarray(0, I.length)) : I.xong();
