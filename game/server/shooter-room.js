// Một phòng Shoot (spirit-room.js kế thừa cho Loạn 12 Linh Thú): ghế ngồi, sẵn sàng, đội trưởng, và trận đấu. Máy chủ tính cả trận bằng đúng luật ở src/shooter/match.js,
// máy người chơi chỉ gửi lên mình bấm gì. Không có máy đấu hộ: ai cũng là người thật.
import {tranDau} from '../src/shooter/match.js';
import {KHAU, LOAI_DO} from '../src/shooter/rules.js';
import {apLenh, doiGhe, DT, goiRieng, goiTran, MOI_DOI, moLenh, NHIP_GUI, SO_GHE} from '../src/shooter/net-protocol.js';

const GIU_GHE = 20; // rớt mạng ở phòng chờ: giữ ghế bấy nhiêu giây
const GIU_TRAN = 45; // rớt mạng giữa trận: nhân vật đứng yên chờ, quá thì coi như bỏ trận
const LUI_TOI_DA = .4; // bắn trúng thứ mình thấy, nhưng không lui quá bấy nhiêu giây
const lam = x => Math.round(x * 100) / 100, lerp = (a, b, t) => a + (b - a) * t;

export class PhongBan {
  constructor({ma, ban, gio, khiDoi}) {
    Object.assign(this, {ma, ban, gio, khiDoi});
    this.ghe = Array(this.soGhe).fill(null);
    this.chu = null; // đội trưởng: người vào trước nhất
    this.pha = 'cho'; // cho → tran → cho
    this.van = null;
  }

  // ---- chỗ riêng của từng trò
  get soGhe() { return SO_GHE; }
  doiCua(i) { return doiGhe(i); }
  themGhe() { return null; } // gửi thêm gì về mỗi người trong phòng
  nhanGhe() {} // vừa có người ngồi vào
  taoVan(khu, P, bao) { return tranDau({khu, P, soMoiDoi: MOI_DOI, bao}); }
  moiVan(van, L) { van.moi(0, null, L); }
  moGoi(d) { return moLenh(d); }
  dungYen(r) { Object.assign(r, {nhanh: false, bop: false, ngam: false, phanh: true}); }
  lamLenh(r, h) {
    const {van} = this;
    apLenh(r, h);
    if (h.nhay) van.nhay(r);
    if (h.nap) van.napDan(r);
    if (h.bom) van.nemBom(r);
    if (h.khoi) van.nemBom(r, true);
    if (h.tiem) van.tiem(r);
    if (h.doi) van.doiSung(r);
    if (h.xe) van.lenXuong(r);
    if (h.ghe) van.doiGhe(r);
  }
  sauNhip() {
    if (this.van.pha === 'choi') this.ghiCu();
    for (const q of this.van.bom) q.id ??= this.soBom = (this.soBom + 1) % 256;
  }
  goiChung(het) { return goiTran(this.van, this.nhoXe, het); }
  goiMinh(chung, r) { return goiRieng(chung, r, r.nhan); }

  get nguoi() { return this.ghe.filter(Boolean); }
  gui(x, tran) { // tran: chỉ người đang đánh, không gửi người ngồi chờ trận sau
    const s = JSON.stringify(x);
    for (const g of this.nguoi) if (!tran || g.r) g.noi?.chu(s);
  }

  // ---- vào, ra
  gheTrong(d) { const i = this.ghe.findIndex((g, k) => !g && this.doiCua(k) === d); return i < 0 ? null : i; }
  // Vào đội đang ít người hơn. Trả false nếu phòng đã đủ
  vao(g, doi) {
    const so = [0, 1].map(d => this.ghe.filter((q, k) => q && this.doiCua(k) === d).length), it = doi ?? (so[1] < so[0] ? 1 : 0);
    const i = this.gheTrong(it) ?? this.gheTrong(1 - it);
    if (i === null) return false;
    this.ghe[i] = g;
    Object.assign(g, {phong: this, san: false, r: null, vaoLuc: this.gio()});
    this.nhanGhe(g);
    this.chu ??= g;
    this.baoPhong();
    return true;
  }
  ra(g) {
    const i = this.ghe.indexOf(g);
    if (i < 0) return;
    this.ghe[i] = null;
    if (g.r) this.boTran(g);
    Object.assign(g, {phong: null, san: false, r: null});
    if (this.chu === g) this.chu = this.nguoi.sort((a, b) => !a.noi - !b.noi || a.vaoLuc - b.vaoLuc)[0] || null;
    this.baoPhong();
  }

  // ---- lệnh ở phòng chờ
  lenh(g, x) {
    if (x.k === 'san' && !g.r) {
      g.san = !!x.v;
      this.baoPhong();
    } else if (x.k === 'doi' && !g.r) {
      const i = this.ghe.indexOf(g), j = this.gheTrong(1 - this.doiCua(i));
      if (j === null) return g.noi.chu({k: 'loi', t: 'Đội bên kia đã đủ người.'});
      this.ghe[i] = null;
      this.ghe[j] = g;
      g.san = false; // đổi đội thì phải bấm sẵn sàng lại
      this.baoPhong();
    } else if (x.k === 'duoi' && g === this.chu) { // mời người cứ treo máy ra khỏi phòng
      const q = this.nguoi.find(q => q.id === x.id && q !== g && !q.r);
      if (!q) return;
      this.ra(q);
      q.noi?.chu({k: 'roi', t: 'Đội trưởng đã mời bạn ra khỏi phòng.'});
    } else if (x.k === 'batdau' && g === this.chu) {
      const t = this.vuong();
      if (t) return g.noi.chu({k: 'loi', t});
      this.vaoTran();
    }
  }
  // Vì sao chưa bắt đầu được; bắt đầu được thì trả chuỗi rỗng
  vuong() {
    if (this.pha !== 'cho') return 'Trận trước chưa xong.';
    const chua = this.nguoi.filter(g => !g.san || !g.noi);
    if (this.nguoi.length < 2) return 'Cần ít nhất hai người.';
    if ([0, 1].some(d => !this.ghe.some((g, i) => g && this.doiCua(i) === d))) return 'Mỗi đội cần ít nhất một người.';
    if (chua.length) return `Còn chờ ${chua.map(g => g.ten).join(', ')} sẵn sàng.`;
    return '';
  }
  baoPhong() {
    this.gui({
      k: 'phong', ma: this.ma, pha: this.pha, chu: this.chu?.id, vuong: this.vuong(),
      ghe: this.ghe.map(g => g && {id: g.id, ten: g.ten, san: g.san, mat: !g.noi, danh: !!g.r, ...this.themGhe(g)})
    });
    this.khiDoi();
  }

  // ---- trận
  vaoTran() {
    const {khu, P} = this.ban, tin = this.tin = [], N = this.nguoi;
    this.van = this.taoVan(Object.create(khu, {vuong: {value: null, writable: true}}), P, e => { const x = this.dich(e); x && tin.push(x); });
    const {van} = this;
    this.moiVan(van, this.ghe.flatMap((g, i) => g ? [{doi: this.doiCua(i), ten: g.ten, ...this.themGhe(g)}] : []));
    N.forEach((g, i) => { g.r = van.ds[i]; Object.assign(g.r, {g, lenh: [], nhan: 0, quy: .3, im: 0, xem: 0}); });
    van.theoLenh = r => this.theoLenh(r);
    van.lui = r => this.lui(r);
    Object.assign(this, {pha: 'tran', nhip: 0, soBom: 0, nhoXe: new Map(), cu: [], thung: ''});
    tin.length = 0;
    for (const g of N) g.noi?.chu(this.tinTran(g));
    this.baoPhong();
  }
  // Đủ để dựng lại trận từ đầu, dùng cả khi nối lại giữa chừng
  tinTran(g) {
    const {van} = this;
    return {k: 'tran', minh: g.r.id, t: lam(van.t), ds: van.ds.map(r => ({doi: r.doi, ten: r.ten, nv: r.nv, ha: r.ha, chet: r.chet >= 0})), ha: van.ha, thung: this.dsThung(), nhan: g.r.nhan};
  }
  dsThung() { return this.van.thung.map(q => [q.x, q.y, q.z, q.cao, q.to ? 1 : 0, LOAI_DO.indexOf(q.k), KHAU.indexOf(q.s)].map(lam)); }
  boTran(g) { // bỏ giữa chừng: nhân vật chết
    const {r} = g;
    g.r = null;
    r.g = null;
    r.bo = true;
  }

  // Sự kiện của trận đổi thành số cho nhẹ; net.js đổi ngược lại
  dich(e) {
    const {k} = e, d = q => [lam(q.x), lam(q.y), lam(q.z)];
    if (k === 'ban') return [k, e.r.id, ...d(e.den), (e.nguoi ? 1 : 0) | (e.trong ? 2 : 0)];
    if (k === 'trung') return e.bo ? [k, e.r.id, -1, 0] : [k, e.r.id, e.ai?.id ?? -1, e.dau ? 1 : 0, Math.round(e.st)];
    if (k === 'ha') return [k, e.r.id, e.ai?.id ?? -1, e.dau ? 1 : 0, e.sung, e.bo ? 1 : 0];
    if (k === 'guc') return [k, e.r.id, e.ai?.id ?? -1, e.dau ? 1 : 0, e.sung];
    if (k === 'cuu') return [k, e.r.id, e.ai.id];
    if (k === 'tiem' || k === 'tiemxong' || k === 'doi') return [k, e.r.id];
    if (k === 'khoi') return [k, ...d(e.q)];
    if (k === 'trungxe') return [k, e.r.id, e.c.id];
    if (k === 'len' || k === 'xuong') return [k, e.r.id, e.c.id];
    if (k === 'va') return [k, e.c.id, lam(e.manh)];
    if (k === 'nhat') return [k, e.r.id, e.q.to ? 1 : 0, LOAI_DO.indexOf(e.q.k), KHAU.indexOf(e.q.s)];
    if (k === 'bo') return [k, e.e, e.cuoi ? 1 : 0];
    if (k === 'no') return [k, ...d(e.q), e.choang ? 1 : e.lon ? 2 : 0];
    if (k === 'cham') return [k, ...d(e.q)];
    if (k === 'dem') return [k, e.n];
    if (k === 'tha') return [k];
    return null;
  }

  nhi(g, d) {
    const {r} = g, x = r && this.moGoi(d);
    if (!x) return;
    // số thứ tự phải liền nhau; máy người chơi vừa nối lại thì bắt đầu từ số mới
    x.L.forEach((h, i) => { h.so = x.so + i; });
    const cuoi = r.lenh.at(-1)?.so ?? r.nhan;
    r.lenh.push(...x.L.filter(h => h.so > cuoi));
    if (r.lenh.length > 60) r.lenh.splice(0, r.lenh.length - 60);
    r.xem = x.xem;
  }
  /* Mỗi nhịp mỗi người được thêm một nhịp để dùng (dư chút ít cho đồng hồ hai máy lệch nhau), để dành nhiều nhất nửa giây.
     Mạng chậm rồi tới dồn thì chạy bù, còn gửi nhanh hơn đồng hồ thật thì cũng không đi nhanh hơn ai. */
  theoLenh(r) {
    const {van} = this;
    r.quy = Math.min(.5, r.quy + DT * 1.02);
    if (r.lenh.length) r.im = 0;
    else if ((r.im += DT) > .3 && r.quy >= DT) { // im lặng quá lâu: đứng yên, thôi bắn
      this.dungYen(r);
      r.di[0] = r.di[1] = 0;
      r.quy -= DT;
      van.motNhip(r, DT);
    }
    while (r.lenh.length && r.quy >= DT && r.chet < 0) {
      const h = r.lenh.shift();
      r.quy -= DT;
      r.nhan = h.so;
      this.lamLenh(r, h);
      van.motNhip(r, DT);
      if (van.pha !== 'choi') break;
    }
  }

  // Người chơi thấy người khác chậm hơn máy chủ một chút. Lúc họ bắn thì đưa mọi người về chỗ họ đang nhìn thấy, tính trúng xong trả lại.
  ghiCu() {
    const {van, cu} = this;
    cu.push({t: van.t, r: van.ds.map(r => r.chet < 0 ? [r.x, r.y, r.z, r.h, r.cui] : null), xe: van.xe.map(c => [c, c.x, c.y, c.z, c.yaw])});
    while (cu.length > 2 && cu[1].t < van.t - LUI_TOI_DA) cu.shift();
  }
  lui(r) {
    const {van, cu} = this, t = Math.max(van.t - LUI_TOI_DA, Math.min(van.t, r.xem));
    let i = cu.length - 1;
    while (i > 0 && cu[i].t > t) i--;
    const a = cu[i], b = cu[i + 1];
    if (!a || !b || b.t <= a.t) return null;
    const u = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))), tra = [];
    const dat = (o, k, m, n) => {
      const goc = k.map(q => o[q]);
      k.forEach((q, j) => { o[q] = q === 'yaw' ? n[j] : lerp(m[j], n[j], u); });
      tra.push(() => k.forEach((q, j) => { o[q] = goc[j]; }));
    };
    for (const q of van.ds)
      if ((q !== r || r.xe) && a.r[q.id] && b.r[q.id]) dat(q, ['x', 'y', 'z', 'h', 'cui'], a.r[q.id], b.r[q.id]);
    for (const [c, ...m] of a.xe) {
      const n = b.xe.find(q => q[0] === c);
      if (n) dat(c, ['x', 'y', 'z', 'yaw'], m, n.slice(1));
    }
    return () => tra.forEach(f => f());
  }

  // Một nhịp 20 mili giây
  buoc() {
    const {van} = this, nay = this.gio();
    for (const g of this.nguoi)
      if (g.r && !g.noi && nay - g.roi > GIU_TRAN) this.ra(g);
    for (const r of van.ds) {
      r.rot = !r.g?.noi;
      if (r.bo && r.chet < 0 && van.pha === 'choi') { r.batTu = 0; van.dau(r, 1e6, null, {bo: true, sung: 'Bỏ trận'}); }
    }
    van.nhip(DT);
    this.sauNhip();
    if (++this.nhip % NHIP_GUI === 0 || van.pha === 'xong') this.phat();
    if (van.pha === 'xong') this.het();
  }
  phat() {
    const {van, tin} = this;
    const thung = van.thung.map(q => [q.x, q.z, q.k, q.s] + '').join();
    if (thung !== this.thung) {
      this.thung = thung;
      tin.push(['thung', this.dsThung()]);
    }
    if (tin.length) {
      this.gui({k: 'sk', t: lam(van.t), d: tin}, true);
      tin.length = 0;
    }
    const chung = this.goiChung(this.nhip % (NHIP_GUI * 10) === 0);
    for (const g of this.nguoi) if (g.r && g.noi) g.noi.nhi(g.r.chet < 0 ? this.goiMinh(chung, g.r) : chung);
  }
  het() {
    const {van} = this;
    const kq = {k: 'kq', doi: van.xong, t: lam(van.t), ha: van.ha, ds: van.ds.map(r => [r.ha, Math.round(r.st), r.chet < 0 ? 0 : 1])};
    for (const g of this.nguoi) {
      if (g.r) {
        g.noi?.chu(kq);
        Object.assign(g, {r: null, san: false}); // người ngồi chờ đã bấm sẵn sàng thì giữ nguyên
      }
      if (!g.noi) g.roi = this.gio();
    }
    Object.assign(this, {pha: 'cho', van: null, cu: [], nhoXe: null});
    this.baoPhong();
  }

  // ---- rớt mạng, nối lại
  matMang(g) { g.san = false; this.baoPhong(); }
  noiLai(g) {
    if (g.r) { g.r.lenh.length = 0; this.nhoXe.clear(); g.noi.chu(this.tinTran(g)); }
    this.baoPhong();
  }
  canh(nay) {
    for (const g of this.nguoi) if (!g.noi && !g.r && nay - g.roi > GIU_GHE) this.ra(g);
  }
}
