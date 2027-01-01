// Tài khoản: đăng kí, đăng nhập, phiên. Không hỏi email hay số điện thoại.
// Mật khẩu chỉ giữ bản băm scrypt có muối riêng; mã phiên chỉ giữ bản băm, kho bị lộ cũng không đăng nhập được.
import {createHash, randomBytes, randomInt, scrypt, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {ANH_HUNG} from '../../src/data/heroes.js';
import {sachLoi, sachTen} from '../names.js';

const bamMk = promisify(scrypt), DAI_MK = 32;
const PHIEN = 90 * 864e5; // một lần đăng nhập giữ bấy lâu, mili giây
const TOI_DA = 50000; // số tài khoản giữ trong bộ nhớ; quá nữa thì phải tra thẳng kho
const LUOT_MOI = 30 * 6e4, GIU_LUOT = 30; // vắng quá bấy lâu rồi quay lại mới tính là một lượt mới; số lượt gần nhất giữ lại cho mỗi người
const CHO_BAM = 60; // nhiều nhất bấy nhiêu người chờ băm mật khẩu cùng lúc
const TEN_DN = /^[a-z0-9][a-z0-9_.]{2,19}$/, MK_IT = 8, MK_NHIEU = 72;
const QUA = (...L) => L.map(([n, phut]) => ({n, ms: phut * 6e4}));
// bao nhiêu lần trong bao nhiêu phút. Cả trường học có thể chung một địa chỉ mạng nên để rộng theo địa chỉ, chặt theo tên đăng nhập
const [LAN_DK, LAN_SAI_MANG, LAN_SAI_TEN] = QUA([80, 10], [120, 10], [10, 5]);

export class LoiTk extends Error {} // lời báo cho người chơi đọc
const loi = t => { throw new LoiTk(t); };
const bam = ma => createHash('sha256').update(ma).digest('base64url');
const gonTen = t => t.toLocaleLowerCase('vi');

export class TaiKhoan {
  constructor(kho, {gio = Date.now, rong = !!process.env.TK_RONG} = {}) { // rong: bài thử tạo trăm tài khoản một lúc
    Object.assign(this, {kho, gio, rong, tk: new Map(), theoDn: new Map(), theoTen: new Map(), phien: new Map(), dem: new Map(), daBo: new Set(), doi_: new Set(), cho: 0, hang: Promise.resolve()}); // daBo: tài khoản và phiên đã bỏ từ lúc mở máy
  }
  async mo() {
    const {tk, phien} = await this.kho.taiHet(), nay = this.gio();
    for (const q of tk) this.xep(q);
    for (const p of phien) p.het > nay && this.tk.has(p.tk) ? this.phien.set(p.ma, p) : this.ghi(this.kho.xoaPhien(p.ma));
    return this;
  }
  // Lúc lên bản mới, máy chủ cũ còn nhận đăng kí thêm một lát sau khi máy mới đã đọc kho: đọc lại để không sót ai
  async docLai() {
    const {tk, phien} = await this.kho.taiHet(), nay = this.gio();
    for (const q of tk) if (!this.tk.has(q.id) && !this.daBo.has(q.id) && !this.theoDn.has(q.dn) && !this.theoTen.has(gonTen(q.ten))) this.xep(q);
    for (const p of phien) if (p.het > nay && this.tk.has(p.tk) && !this.phien.has(p.ma) && !this.daBo.has(p.ma)) this.phien.set(p.ma, p);
  }
  // mã ngẫu nhiên, không đếm tăng dần: hai máy chủ chạy chồng nhau sẽ cấp trùng mã và ghi đè mất tài khoản. Dưới 1e7 (world.js dành phần trên cho khách)
  maMoi() {
    let id;
    do id = randomInt(1, 1e7); while (this.tk.has(id) || this.daBo.has(id));
    return id;
  }
  xep(q) {
    this.tk.set(q.id, q);
    this.theoDn.set(q.dn, q);
    this.theoTen.set(gonTen(q.ten), q);
  }
  // kho hỏng thì vẫn chơi được, chỉ báo ra nhật ký
  ghi(p) { Promise.resolve(p).catch(e => console.error('Kho tài khoản:', e.message)); }
  luu(q) { if (this.tk.get(q.id) === q) this.ghi(this.kho.luuTk(q)); }

  // ---- đếm lần thử trong một khoảng thời gian
  qua(khoa, {n, ms}) {
    if (this.rong) return false;
    const nay = this.gio(), o = this.dem.get(khoa);
    if (!o || nay > o.het) {
      if (this.dem.size > 20000) this.dem.clear();
      this.dem.set(khoa, {so: 1, het: nay + ms});
      return false;
    }
    return ++o.so > n;
  }
  traLan(khoa) { const o = this.dem.get(khoa); if (o) o.so--; }
  // băm lần lượt từng người: mỗi lần tốn 16 MB, trăm người cùng đăng nhập cũng không phình bộ nhớ
  bamDan(mk, muoi) {
    if (!this.rong && this.cho >= CHO_BAM) loi('Đang có nhiều người đăng nhập quá, bạn thử lại sau ít giây.');
    this.cho++;
    const p = this.hang.then(() => bamMk(mk, muoi, DAI_MK));
    this.hang = p.catch(() => {}).then(() => { this.cho--; });
    return p;
  }

  xemTen(ten, q) {
    const t = sachTen(ten);
    if (!t) loi('Bạn chưa đặt tên nhân vật.');
    if (!sachLoi(t)) loi('Tên nhân vật này không dùng được, bạn chọn tên khác nhé.');
    const k = gonTen(t), cu = this.theoTen.get(k);
    if (cu && cu !== q || /^(khách|máy|hệ thống|admin)( |$)/.test(k)) loi('Tên nhân vật này đã có người dùng.');
    return t;
  }
  async dangKi({dn, mk, ten, anh}, mang = '') {
    dn = String(dn ?? '').trim().toLowerCase();
    mk = String(mk ?? '');
    if (this.quanTri.has(dn)) loi('Tên đăng nhập này không dùng được.'); // tên quản trị phải đăng kí trước khi khai trong QUAN_TRI
    if (!TEN_DN.test(dn)) loi('Tên đăng nhập dài 3 tới 20 chữ, chỉ gồm chữ không dấu và số.');
    if (mk.length < MK_IT) loi(`Mật khẩu cần ít nhất ${MK_IT} kí tự.`);
    if (mk.length > MK_NHIEU) loi('Mật khẩu dài quá.');
    if (mk.toLowerCase() === dn) loi('Mật khẩu phải khác tên đăng nhập.');
    const xem = () => { if (this.theoDn.has(dn)) loi('Tên đăng nhập này đã có người dùng.'); return this.xemTen(ten); };
    xem();
    if (this.qua('dk ' + mang, LAN_DK)) loi('Nơi này vừa tạo nhiều tài khoản quá, bạn chờ ít phút nhé.');
    if (this.tk.size >= TOI_DA) loi('Hiện chưa nhận thêm tài khoản mới.');
    const muoi = randomBytes(16).toString('base64url'), b = await this.bamDan(mk, muoi), nay = this.gio();
    const q = {id: this.maMoi(), dn, muoi, mk: b.toString('base64url'), ten: xem(), anh: ANH_HUNG.some(a => a.id === anh) ? anh : ANH_HUNG[0].id, cho: null, tao: nay, vao: nay};
    this.xep(q);
    try { await this.kho.luuTk(q, true); } catch (e) { // chưa ghi được thì coi như chưa tạo, kẻo hôm sau tài khoản biến mất
      this.bo(q);
      console.error('Kho tài khoản:', e.message);
      loi('Chưa lưu được tài khoản, bạn thử lại sau ít phút.');
    }
    return q;
  }
  async dangNhap({dn, mk}, mang = '') {
    dn = String(dn ?? '').trim().toLowerCase().slice(0, 20);
    // tính lượt trước khi băm, đúng thì trả lại: gửi trăm lần cùng lúc cũng không lách được
    const quaTen = this.qua('ten ' + dn, LAN_SAI_TEN), quaMang = this.qua('mang ' + mang, LAN_SAI_MANG);
    if (quaTen || quaMang) loi('Sai nhiều lần quá, bạn chờ vài phút rồi thử lại.');
    const q = this.theoDn.get(dn);
    if (!await this.dungMk(q, mk)) loi('Sai tên đăng nhập hoặc mật khẩu.');
    this.traLan('ten ' + dn);
    this.traLan('mang ' + mang);
    if (q.khoa) loi('Tài khoản này đang bị khóa. Bạn liên hệ người quản trị nhé.');
    q.vao = this.gio();
    this.luu(q);
    return q;
  }
  // không có người này vẫn băm, để không đoán được tên nào có thật qua thời gian trả lời
  async dungMk(q, mk) {
    const b = await this.bamDan(String(mk ?? '').slice(0, MK_NHIEU), q?.muoi || 'khong-co');
    return !!q && timingSafeEqual(b, Buffer.from(q.mk, 'base64url'));
  }
  async xoa(q, mk) {
    if (this.qua('xoa ' + q.id, LAN_SAI_TEN)) loi('Sai nhiều lần quá, bạn chờ vài phút rồi thử lại.');
    if (!await this.dungMk(q, mk)) loi('Mật khẩu chưa đúng.');
    await this.xoaHan(q);
  }
  async xoaHan(q) {
    this.bo(q); // bỏ trước rồi mới xóa trong kho, kẻo lần lưu chỗ đứng xen vào giữa lại ghi tài khoản trở lại
    await this.kho.xoaTk(q.id);
  }
  bo(q) {
    this.tk.delete(q.id);
    this.daBo.add(q.id);
    this.theoDn.delete(q.dn);
    this.theoTen.delete(gonTen(q.ten));
    this.dongHet(q);
  }
  // thoát tài khoản này trên mọi máy
  dongHet(q) {
    for (const [ma, p] of this.phien) if (p.tk === q.id) { this.phien.delete(ma); this.daBo.add(ma); this.ghi(this.kho.xoaPhien(ma)); }
  }
  // đổi tên, đổi anh hùng trong game. Trả về lời báo nếu tên không dùng được
  doi(q, {ten, anh}) {
    let t = q.ten;
    if (ten != null && sachTen(ten) !== q.ten)
      try { t = this.xemTen(ten, q); } catch (e) { return e.message; } // tên hỏng thì giữ nguyên cả anh hùng cũ
    const a = ANH_HUNG.some(h => h.id === anh) ? anh : q.anh;
    if (t !== q.ten || a !== q.anh) {
      this.theoTen.delete(gonTen(q.ten));
      Object.assign(q, {ten: t, anh: a});
      this.theoTen.set(gonTen(t), q);
      this.luu(q);
      this.khiDoi?.(q);
    }
    return '';
  }

  // ---- việc của người quản trị (admin.mjs)
  // tên đăng nhập của người quản trị, khai trong biến QUAN_TRI, cách nhau bằng dấu phẩy
  get quanTri() { return new Set(String(process.env.QUAN_TRI || '').toLowerCase().split(',').map(t => t.trim()).filter(Boolean)); }
  laQuanTri(q) { return !!q && this.quanTri.has(q.dn); }
  async datMk(q, mk) {
    mk = String(mk ?? '');
    if (mk.length < MK_IT || mk.length > MK_NHIEU) loi(`Mật khẩu cần từ ${MK_IT} tới ${MK_NHIEU} kí tự.`);
    const muoi = randomBytes(16).toString('base64url'), b = await this.bamDan(mk, muoi);
    Object.assign(q, {muoi, mk: b.toString('base64url')});
    this.dongHet(q);
    this.luu(q);
  }
  datKhoa(q, khoa) {
    q.khoa = !!khoa;
    if (khoa) this.dongHet(q);
    this.luu(q);
  }

  // ---- lượt truy cập. Mỗi lượt: [lúc vào, lúc còn thấy gần nhất, các nơi đã tới]. Không ghi địa chỉ mạng hay loại máy
  cham(q, o) {
    if (this.tk.get(q.id) !== q) return;
    const nay = this.gio(), L = q.ls ??= [], cuoi = L.at(-1);
    if (!cuoi || nay - cuoi[1] > LUOT_MOI) {
      q.luot = (q.luot || 0) + 1;
      L.push([nay, nay, o]);
      if (L.length > GIU_LUOT) L.shift();
    } else {
      cuoi[1] = nay;
      if (!cuoi[2].split(',').includes(o)) cuoi[2] += ',' + o;
    }
    this.doi_.add(q);
  }
  // vài phút ghi gộp một lần, để không tốn số lần ghi miễn phí của Firebase
  luuLuot() {
    for (const q of this.doi_) this.luu(q);
    this.doi_.clear();
  }

  // ---- phiên
  moPhien(q) {
    const ma = randomBytes(32).toString('base64url'), k = bam(ma), het = this.gio() + PHIEN;
    this.phien.set(k, {ma: k, tk: q.id, het});
    this.ghi(this.kho.luuPhien(k, q.id, het));
    return ma;
  }
  cua(ma) {
    if (!ma) return null;
    const p = this.phien.get(bam(ma));
    const q = p && p.het > this.gio() ? this.tk.get(p.tk) : null;
    return q && !q.khoa ? q : null;
  }
  dongPhien(ma) {
    const k = ma && bam(ma);
    if (k && this.phien.delete(k)) { this.daBo.add(k); this.ghi(this.kho.xoaPhien(k)); }
  }
  // mỗi ngày một lần
  don() {
    const nay = this.gio();
    for (const [k, p] of this.phien) if (p.het < nay) { this.phien.delete(k); this.ghi(this.kho.xoaPhien(k)); }
    for (const [k, o] of this.dem) if (o.het < nay) this.dem.delete(k);
  }
}
