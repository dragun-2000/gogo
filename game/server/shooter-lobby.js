// Sảnh đấu đội, dùng chung cho Shoot và Loạn 12 Linh Thú (spirit-room.js): ai đang nối vào, bốn phòng có sẵn, hàng chờ ghép trận nhanh.
import {randomBytes} from 'node:crypto';
import {docMa, MA_PHONG, PB_BAN, SO_GHE} from '../src/shooter/net-protocol.js';
import {PhongBan} from './shooter-room.js';
import {sachTen} from './names.js';

const QUEN = 60; // rớt mạng quá bấy nhiêu giây thì quên người đó

export class SanhBan {
  // ban: khu đấu từ shooter-map.js; Phong, cacMa: loại phòng và mã của các phòng có sẵn
  constructor({ban, gio = () => performance.now() / 1000, Phong = PhongBan, cacMa = MA_PHONG, pb = PB_BAN}) {
    this.pb = pb;
    this.gio = gio;
    this.ng = new Map(); // mã riêng → người chơi
    this.so = 0;
    this.tim = []; // đang tìm trận, ai bấm trước đứng trước
    this.doi = false;
    this.cacMa = cacMa;
    this.phong = cacMa.map(ma => new Phong({ma, ban, gio, khiDoi: () => { this.doi = true; }}));
  }

  // tk: tài khoản. Máy chủ thật luôn đòi có (index.mjs); bài thử luật gọi thẳng vào đây thì không cần
  vao(noi, x, tk) {
    let g = tk ? [...this.ng.values()].find(q => q.tk === tk) : typeof x.ve == 'string' ? this.ng.get(x.ve) : null;
    if (g && !g.tk !== !tk) g = null;
    if (g) {
      const cu = g.noi;
      g.noi = noi; // gán trước: matMang thấy đường dây cũ không còn là của người này thì bỏ qua
      cu?.dong(4001);
    } else {
      g = {id: tk?.id ?? ++this.so, tk, ve: randomBytes(12).toString('hex'), noi, ten: '', phong: null, r: null, san: false, roi: 0};
      this.ng.set(g.ve, g);
    }
    if (!g.phong || !g.ten) this.dangKy(g, tk?.ten ?? x.ten);
    noi.chu({k: 'chao', id: g.id, ve: g.ve, pb: this.pb, ten: g.ten, phong: g.phong?.ma || null});
    noi.chu(this.dsPhong());
    g.phong?.noiLai(g);
    return g;
  }
  matMang(g, noi) {
    if (g.noi !== noi) return;
    g.noi = null;
    g.roi = this.gio();
    this.thoiTim(g);
    g.phong?.matMang(g);
  }
  // Hai người trùng tên thì người sau thêm số
  dangKy(g, ten) {
    const goc = sachTen(ten) || 'Người chơi', co = new Set([...this.ng.values()].filter(q => q !== g).map(q => q.ten));
    let t = goc;
    for (let i = 2; co.has(t); i++) t = goc.slice(0, 13 - String(i).length).trim() + ' ' + i;
    g.ten = t;
  }

  lenh(g, x) {
    if (x.k === 'ping') return g.noi.chu({k: 'pong', t: +x.t || 0});
    if (x.k === 'ten') {
      if (g.r || g.tk) return; // có tài khoản thì tên theo tài khoản
      this.dangKy(g, x.ten);
      g.noi.chu({k: 'ten', ten: g.ten});
      return g.phong?.baoPhong();
    }
    if (x.k === 'roi') return this.roi(g);
    if (g.phong && x.k === 'vaophong') { // được mời sang phòng khác: còn chỗ mới rời phòng cũ
      const p = this.phong.find(p => p.ma === docMa(x.ma, this.cacMa));
      if (p === g.phong) return g.phong.baoPhong();
      if (!p || p.nguoi.length >= p.soGhe) return g.noi.chu({k: 'loi', t: !p ? 'Không có phòng nào mang mã này.' : `Phòng ${p.ma} đã đủ ${p.soGhe} người.`});
      g.phong.ra(g);
      return this.vaoPhong(g, p);
    }
    if (g.phong) return g.phong.lenh(g, x);
    if (x.k === 'vaophong') {
      const p = this.phong.find(p => p.ma === docMa(x.ma, this.cacMa));
      if (!p) return g.noi.chu({k: 'loi', t: 'Không có phòng nào mang mã này.'});
      this.vaoPhong(g, p);
    } else if (x.k === 'tao') {
      const p = this.phong.find(p => !p.nguoi.length && p.pha === 'cho');
      if (!p) return g.noi.chu({k: 'loi', t: 'Cả bốn phòng đều có người. Bạn vào một phòng còn chỗ hoặc bấm ghép trận nhanh nhé.'});
      this.vaoPhong(g, p);
    } else if (x.k === 'tim' && this.phong[0].vaoNgay) { // không đợi đủ người: vào luôn phòng đang chờ đông nhất
      const p = this.phong.filter(p => p.pha === 'cho' && p.nguoi.length < p.soGhe).sort((a, b) => b.nguoi.length - a.nguoi.length)[0] || this.phong.find(p => p.nguoi.length < p.soGhe);
      p ? this.vaoPhong(g, p) : g.noi.chu({k: 'loi', t: 'Cả bốn phòng đều đủ người, bạn thử lại sau nhé.'});
    } else if (x.k === 'tim') {
      if (!this.tim.includes(g)) this.tim.push(g);
      this.doi = true;
      this.ghep();
    } else if (x.k === 'thoitim') this.thoiTim(g);
  }
  vaoPhong(g, p) {
    this.thoiTim(g);
    if (!p.vao(g)) g.noi.chu({k: 'loi', t: `Phòng ${p.ma} đã đủ ${p.soGhe} người.`});
  }
  roi(g) {
    this.thoiTim(g);
    if (!g.phong) return;
    g.phong.ra(g);
    g.noi.chu({k: 'roi'});
  }
  thoiTim(g) {
    const i = this.tim.indexOf(g);
    if (i < 0) return;
    this.tim.splice(i, 1);
    this.doi = true;
  }
  // Đủ tám người đang tìm và có phòng trống thì đưa cả tám vào phòng đó rồi đánh luôn
  ghep() {
    while (this.tim.length >= SO_GHE) {
      const p = this.phong.find(p => !p.nguoi.length && p.pha === 'cho');
      if (!p) return;
      this.tim.splice(0, SO_GHE).forEach((g, i) => { p.vao(g, i % 2); g.san = true; });
      p.vaoTran();
    }
  }

  dsPhong() {
    return {
      k: 'ds', tim: this.tim.length, hetPhong: this.phong.every(p => p.nguoi.length || p.pha !== 'cho'),
      d: this.phong.map(p => ({ma: p.ma, so: p.nguoi.length, pha: p.pha, chu: p.chu?.ten || ''}))
    };
  }
  // Năm lần mỗi giây
  canh() {
    const nay = this.gio();
    for (const p of this.phong) p.canh(nay);
    for (const g of this.ng.values()) if (!g.noi && !g.phong && nay - g.roi > QUEN) this.ng.delete(g.ve);
    this.ghep();
    if (!this.doi) return;
    this.doi = false;
    const s = JSON.stringify(this.dsPhong());
    for (const g of this.ng.values()) if (g.noi && !g.phong) g.noi.chu(s);
  }
  nhi(g, d) { if (d[0] === 5) g.phong?.nhi(g, d); }
  get dangDanh() { return this.phong.some(p => p.pha === 'tran'); }
  buoc() { for (const p of this.phong) if (p.pha === 'tran') p.buoc(); }
}
