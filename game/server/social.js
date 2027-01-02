// Kênh chung của cả trang web: ai đang online, chat chung, mời nhau vào phòng. Trang nào cũng nối vào đây bằng đường dây riêng.
// Khách chưa đăng nhập đọc được, không gửi được.
import {sachLoi} from './names.js';

const GIU = 50; // số câu giữ lại cho người mới vào
const CACH_NOI = 2, CACH_TRUNG = 20; // giây giữa hai câu; giây mới được nói lại y câu cũ
const CACH_MOI = 2, CACH_MOI_LAI = 12, HAN_MOI = 60; // giây giữa hai lời mời; mời lại đúng người đó; lời mời còn hiệu lực
const GIU_PHONG = 40; // vừa hẹn nhau ở phòng này thì bấy nhiêu giây không đưa cặp khác vào
const NOI = ['chon', 'xa', 'hoc', 'xo', 'dua', 'ban', 'con']; // đang ở đâu

export class XaHoi {
  // phong: {dua, ban, con}: các sảnh, để tìm phòng cho lời mời
  constructor({gio = () => performance.now() / 1000, gioThat = Date.now, sanh = {}, cham = () => {}, tat = () => []} = {}) { // cham(tài khoản, nơi): ghi lượt truy cập; tat(): các trò đang tắt
    Object.assign(this, {gio, gioThat, sanh, cham, tat, day: new Set(), chat: [], ds: new Map(), doi: false, so: 0, moi: new Map(), hen: new Map(), noi: new Map(), lucMoi: new WeakMap()});
  }

  vao(noi, x, tk) {
    const s = {noi, tk, o: 'chon', dau: false};
    this.datO(s, x);
    this.day.add(s);
    noi.chu({k: 'xh', id: tk?.id ?? null, on: [...this.ds.values()], khach: this.khach, chat: this.chat, tat: this.tat()});
    this.doi = true;
    return s;
  }
  matMang(s) { this.chamTk(s); this.day.delete(s); this.doi = true; }
  datO(s, x) {
    s.o = NOI.includes(x.o) ? x.o : 'chon';
    s.dau = !!x.dau;
    this.chamTk(s);
    this.doi = true;
  }
  chamTk(s) { if (s.tk) this.cham(s.tk, s.o); }
  baoTat() { this.gui({k: 'tat', d: this.tat()}); } // trang đang mở trò vừa tắt thì tự về trang chọn
  chamHet() { for (const s of this.day) this.chamTk(s); }
  get khach() { let n = 0; for (const s of this.day) if (!s.tk) n++; return n; }
  cua(id) { return [...this.day].filter(s => s.tk?.id === id); }
  gui(x) { const t = JSON.stringify(x); for (const s of this.day) s.noi.chu(t); }

  lenh(s, x) {
    if (x.k === 'ping') return s.noi.chu({k: 'pong', t: +x.t || 0});
    if (x.k === 'o') return this.datO(s, x);
    if (!s.tk) return s.noi.chu({k: 'loi', t: 'Bạn đăng nhập rồi mới trò chuyện và mời bạn được nhé.', can: 1});
    if (x.k === 'noi') this.noiChung(s, x.t);
    else if (x.k === 'moi') this.moiChoi(s, x);
    else if (x.k === 'tl') this.traLoi(s, x);
  }

  // ---- chat chung
  noiChung(s, tho) {
    const loi = t => s.noi.chu({k: 'loi', t}), nay = this.gio(), c = this.noi.get(s.tk.id);
    if (!String(tho ?? '').trim()) return;
    const t = sachLoi(tho);
    if (!t) return loi('Câu này không gửi được: có đường dẫn, số điện thoại hoặc từ không hay.');
    if (c && nay - c.luc < CACH_NOI) return loi('Bạn gửi nhanh quá, chờ một chút nhé.');
    if (c && c.t === t.toLowerCase() && nay - c.luc < CACH_TRUNG) return loi('Câu này bạn vừa gửi rồi.');
    this.noi.set(s.tk.id, {luc: nay, t: t.toLowerCase()});
    const q = {n: ++this.so, id: s.tk.id, ten: s.tk.ten, anh: s.tk.anh, t, luc: this.gioThat()};
    this.chat.push(q);
    if (this.chat.length > GIU) this.chat.shift();
    this.gui({k: 'noi', ...q});
  }

  // ---- mời chơi. Tìm phòng ngay lúc mời để hai người hẹn đúng một chỗ
  timPhong(choi, tk) {
    const sanh = !this.tat().includes(choi) && this.sanh[choi], nay = this.gio();
    if (!sanh) return null;
    const cho = p => (p.soGhe ?? p.ghe.length) - p.nguoi.length, dang = sanh.phong.find(p => p.nguoi.some(g => g.tk === tk));
    if (dang && cho(dang) > 0) return dang;
    const con = sanh.phong.filter(p => p.pha === 'cho' && cho(p) >= 2);
    return con.find(p => !p.nguoi.length && !(this.hen.get(p.ma) > nay)) || con.find(p => !(this.hen.get(p.ma) > nay)) || con[0] || null;
  }
  moiChoi(s, x) {
    const loi = t => s.noi.chu({k: 'loi', t}), nay = this.gio(), A = s.tk, kia = this.cua(x.id), B = kia[0]?.tk;
    if (!B || B === A) return loi('Bạn ấy vừa rời đi rồi.');
    if (kia.some(q => q.dau)) return loi(`${B.ten} đang trong trận, bạn chờ trận này xong nhé.`);
    if (nay - (this.lucMoi.get(A) ?? -99) < CACH_MOI) return loi('Bạn mời nhanh quá, chờ một chút nhé.');
    const khoa = A.id + '>' + B.id, cu = this.moi.get(khoa);
    if (cu && nay - cu.luc < CACH_MOI_LAI) return loi(`Vừa mời ${B.ten} rồi, bạn chờ trả lời nhé.`);
    const p = this.timPhong(x.choi, A);
    if (!p) return loi('Trò này đang hết phòng trống, bạn thử lại sau nhé.');
    this.lucMoi.set(A, nay);
    const q = {choi: x.choi, phong: p.ma, man: p.man, luc: nay};
    this.moi.set(khoa, q);
    this.hen.set(p.ma, nay + GIU_PHONG);
    for (const d of kia) d.noi.chu({k: 'moi', tu: A.id, ten: A.ten, anh: A.anh, choi: q.choi, phong: q.phong, man: q.man, han: HAN_MOI});
    s.noi.chu({k: 'damoi', id: B.id, ten: B.ten, choi: q.choi, phong: q.phong, man: q.man, han: HAN_MOI});
  }
  traLoi(s, x) {
    const khoa = x.tu + '>' + s.tk.id, q = this.moi.get(khoa);
    if (!q) return;
    this.moi.delete(khoa);
    if (this.gio() - q.luc > HAN_MOI) return s.noi.chu({k: 'loi', t: 'Lời mời này đã hết giờ.'});
    for (const d of this.cua(x.tu)) d.noi.chu({k: 'tl', v: !!x.v, id: s.tk.id, ten: s.tk.ten, choi: q.choi, phong: q.phong, man: q.man});
    for (const d of this.cua(s.tk.id)) if (d !== s) d.noi.chu({k: 'xongmoi', tu: x.tu}); // thẻ khác của người này cất lời mời đi
  }

  // Mỗi giây một lần: gửi phần danh sách đã đổi
  canh() {
    const nay = this.gio();
    for (const [k, q] of this.moi) if (nay - q.luc > HAN_MOI) this.moi.delete(k);
    for (const [k, t] of this.hen) if (t < nay) this.hen.delete(k);
    for (const [k, c] of this.noi) if (nay - c.luc > CACH_TRUNG) this.noi.delete(k);
    if (!this.doi) return;
    this.doi = false;
    const M = new Map();
    for (const s of this.day) if (s.tk) { // nhiều thẻ thì lấy thẻ đang chơi
      const c = M.get(s.tk.id);
      if (!c || NOI.indexOf(s.o) > NOI.indexOf(c[3])) M.set(s.tk.id, [s.tk.id, s.tk.ten, s.tk.anh, s.o, s.dau || c?.[4] ? 1 : 0]);
      else if (s.dau) c[4] = 1;
    }
    const them = [...M.values()].filter(q => String(this.ds.get(q[0])) !== String(q)), bot = [...this.ds.keys()].filter(i => !M.has(i)), khach = this.khach;
    this.ds = M;
    if (them.length || bot.length || khach !== this.khachCu) this.gui({k: 'on', them, bot, khach});
    this.khachCu = khach;
  }
}
