// Ai đang đăng nhập, dùng chung cho mọi trang của bản web qua window.TK. Nằm trong khung trang nên phải nhỏ;
// bảng đăng nhập, danh sách online và chat là gói riêng (index.js), tải sau khi khung trang đã hiện.
// Phiên nằm trong cookie HttpOnly nên mã trên trang không đọc được, chỉ hỏi máy chủ "mình là ai".
const giu = (k, v) => { try { v == null ? localStorage.removeItem('chaybay.' + k) : localStorage.setItem('chaybay.' + k, v); } catch {} };
const nghe = new Set();
let taiGoi = null;

// mã cũ của game đọc tên và anh hùng trong bộ nhớ của trình duyệt: giữ cho khớp với tài khoản
const dongBo = () => {
  const {q} = TK;
  giu('dk', q ? 1 : null);
  if (q) {
    giu('ten', q.ten);
    giu('nv', q.anh);
  }
};

export const TK = window.TK = {
  q: null, // {id, dn, ten, anh, cho}
  o: {o: 'chon', dau: false}, // đang ở đâu, có đang đánh trận không
  async hoi() {
    const x = await fetch('/tai-khoan', {cache: 'no-store'}).then(r => r.json()).catch(() => null);
    TK.dat(x);
    return TK.q;
  },
  dat(x) {
    const cu = TK.q?.id;
    TK.q = x?.co ? x : null;
    if (x)
      dongBo();
    window.XH?.lamMoi();
    if (TK.q?.id !== cu)
      nghe.forEach(f => f(TK.q));
  },
  // f chạy mỗi lần đổi người đăng nhập
  khiDoi(f) { nghe.add(f); },
  // Trước khi vào chỗ chơi online: đã đăng nhập thì đi tiếp ngay, chưa thì mở bảng. Trả false nếu người chơi đóng bảng
  async can(vi) {
    await TK.san;
    return !!TK.q || (await TK.goi()).moBang(vi);
  },
  // trang báo mình đang ở đâu: bảng online và chat tự thu lại khi đang đánh trận
  dang(x) {
    Object.assign(TK.o, x);
    window.XH?.dat(TK.o);
  },
  // máy chủ cắt đường dây vì vừa đăng xuất hoặc chưa đăng nhập
  mat() { location.hash = ''; window.ROI = 1; location.reload(); },
  goi: () => taiGoi ??= new Promise((ok, hong) => {
    const e = Object.assign(document.createElement('script'), {src: window.BANG.ma.xh, onload: () => ok(window.XH), onerror: () => { taiGoi = null; e.remove(); hong(Error('Không tải được phần đăng nhập')); }});
    document.body.append(e);
  })
};
TK.san = TK.hoi();
