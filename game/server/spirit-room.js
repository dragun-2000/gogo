// Một phòng Loạn 12 Linh Thú: 12 ghế, mỗi đội 6, mỗi người một con giáp và cả phòng không ai trùng ai. Ghế ngồi, sẵn sàng, nối lại dùng chung với Shoot (shooter-room.js).
import {tranDau} from '../src/nem-con/match.js';
import {DO, KNV, NV} from '../src/nem-con/rules.js';
import {apLenh, doiGhe, goiRieng, goiTran, KDO, laNV, MOI_DOI, moLenh, SO_GHE} from '../src/nem-con/net-protocol.js';
import {PhongBan} from './shooter-room.js';

const lam = x => Math.round(x * 100) / 100;

export class PhongThu extends PhongBan {
  get vaoNgay() { return true; } // bấm vào nhanh thì tới luôn phòng đang chờ, khỏi đợi đủ 12 người (shooter-lobby.js)
  get soGhe() { return SO_GHE; }
  doiCua(i) { return doiGhe(i); }

  // ---- con giáp: giữ con đã chọn lần trước nếu còn trống, không thì con trống đầu tiên
  themGhe(g) { return {nv: g.nv}; }
  trongNv(k, g) { return laNV(k) && !this.nguoi.some(q => q !== g && q.nv === k); }
  nhanGhe(g) { if (!this.trongNv(g.nv, g)) g.nv = KNV.find(k => this.trongNv(k, g)); }
  lenh(g, x) {
    if (x.k !== 'nv') return super.lenh(g, x);
    if (g.r || x.nv === g.nv || !laNV(x.nv)) return;
    if (!this.trongNv(x.nv, g)) return g.noi.chu({k: 'loi', t: `${NV[x.nv].n} đã có người chọn.`});
    g.nv = x.nv;
    this.baoPhong();
  }

  // ---- trận
  taoVan(khu, P, bao) { return tranDau({khu, P, soMoiDoi: MOI_DOI, bao}); }
  moiVan(van, L) {
    Object.assign(this, {soQua: 0, soVung: 0, soThu: 0});
    van.moi(0, null, undefined, {ds: L, minh: 0});
  }
  moGoi(d) { return moLenh(d); }
  dungYen(r) { Object.assign(r, {nhanh: false, bop: false, ngam: false, phanh: true, giu: -1}); }
  lamLenh(r, h) {
    const {van} = this;
    apLenh(r, h);
    if (h.nhay) van.nhay(r);
    if (h.nap) van.don.lay(r);
    if (h.do) van.don.dungDo(r);
    if (h.xe) van.lenXuong(r);
    if (h.ghe) van.doiGhe(r);
  }
  danhSo() {
    for (const o of this.van.thu) o.id ??= this.soThu = (this.soThu + 1) % 256;
  }
  sauNhip() {
    this.danhSo();
    for (const r of this.van.ds) if (r.chet >= 0) r.lenh.length = 0; // được chuộc về thì bắt đầu từ lệnh mới
  }
  goiChung(het) { return goiTran(this.van, this.nhoXe, het); }
  goiMinh(chung, r) { return goiRieng(chung, r, r.nhan); }
  dsThung() { return this.van.thung.map(q => [q.x, q.y, q.z, q.cao, q.to ? 1 : q.k == 'tim' ? 2 : 0].map(lam)); }
  tinVung(s) { return [s.id, lam(s.x), lam(s.y), lam(s.z), lam(s.con), s.ai.id, s.c === DO.long ? 3 : NV[s.ai.nv].chieu.indexOf(s.c), lam(s.t)]; }
  tinTran(g) { const {gio, vung} = this.van; return {...super.tinTran(g), gio: [gio.x, gio.z, gio.cap], vung: vung.map(s => this.tinVung(s))}; }

  // Sự kiện của trận đổi thành số cho nhẹ; net.js đổi ngược lại
  dich(e) {
    const {k} = e, d = q => [lam(q.x), lam(q.y), lam(q.z)], den = q => q.den ? [...d(q.den), lam(q.den.t)] : null, i = r => r?.id ?? -1;
    switch (k) {
      case 'nem': e.q.id = this.soQua = (this.soQua + 1) % 65536; return [k, i(e.r), e.q.id, e.q.loai, ...d(e.q), lam(e.q.vx), lam(e.q.vy), lam(e.q.vz), e.q.to || 1, lam(e.q.luc || 0), den(e.q)];
      case 'do': return [k, i(e.r), e.q.id, ...d(e.q), den(e.q)];
      case 'nay': return [k, e.q.id, ...d(e.q), den(e.q)];
      case 'da': return [k, i(e.r), NV[e.r.nv].chieu.indexOf(e.c)];
      case 'chieu': return [k, i(e.r), NV[e.r.nv].chieu.indexOf(e.c)];
      case 'bung': return [k, ...d(e), lam(e.r), e.doi, i(e.ai), e.loai, e.s.hoi ? 1 : 0];
      case 'vung': e.s.id = this.soVung = (this.soVung + 1) % 256; return [k, ...this.tinVung(e.s)];
      case 'cham': return [k, ...d(e.q), e.q.doi, i(e.r)];
      case 'chan': return [k, ...d(e.q)];
      case 'can': return [k, i(e.o.r), i(e.r)];
      case 'tan': return [k, i(e.o.r), ...d(e.o)];
      case 'hung': case 'choang': case 'chuoc': return [k, i(e.r)];
      case 'hoi': return e.n > 3 ? [k, i(e.r), lam(e.n)] : null;
      case 'nhom': return [k, i(e.ai), e.so];
      case 'doigio': return [k, lam(this.van?.gio.x ?? 0), lam(this.van?.gio.z ?? 0), this.van?.gio.cap ?? 0];
      case 'vong': return [k, i(e.r), this.van.cot.indexOf(e.cot), i(e.ve)];
      case 'dungdo': return [k, i(e.r), KDO.indexOf(e.do)];
      case 'trung': return [k, i(e.r), i(e.ai), lam(e.st), e.sung, e.dau ? 1 : 0, Math.max(0, lam(e.r.mau)), e.bo ? 1 : 0];
      case 'ha': return [k, i(e.r), i(e.ai), e.sung, e.dau ? 1 : 0, e.bo ? 1 : 0];
      case 'trungxe': return [k, i(e.r), e.c.id];
      case 'len': case 'xuong': return [k, i(e.r), e.c.id];
      case 'va': return [k, e.c.id, lam(e.manh)];
      case 'nhat': return [k, i(e.r), e.tim ? 1 : 0];
      case 'bo': return [k, e.e, e.cuoi ? 1 : 0];
      case 'dem': return [k, e.n];
      case 'tha': return [k];
    }
    return null;
  }
}
