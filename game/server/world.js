// Xã chung: ai đang nối vào, họ đứng ở đâu, và phòng đua duy nhất.
import {randomBytes} from 'node:crypto';
import {ANH_HUNG} from '../src/data/heroes.js';
import {goiXa, MAN_XA, PHIEN_BAN} from '../src/network/protocol.js';
import {Phong} from './room.js';
import {sachTen} from './names.js';
import {DemHoi} from './concert.js';

const QUEN = 60; // rớt mạng quá bấy nhiêu giây thì quên người đó

const sachAnh = id => ANH_HUNG.some(a => a.id === id) ? id : ANH_HUNG[0].id;

export class TheGioi {
  constructor({gio = () => performance.now() / 1000} = {}) {
    this.gio = gio;
    this.ng = new Map(); // mã riêng → người chơi
    this.so = 0;
    this.doiXa = this.doiCho = false;
    this.tet = new DemHoi({gio});
    this.phong = new Phong({gio, khiDoi: () => { this.doiXa = this.doiCho = true; }});
  }

  get trongXa() { return [...this.ng.values()].filter(g => g.noi && !g.khach && g.cho && g.canh === MAN_XA && !g.dangDua); }
  gui(x, dk) {
    const s = JSON.stringify(x);
    for (const g of this.ng.values()) if (g.noi && dk(g)) g.noi.chu(s);
  }

  // ---- nối vào, rớt mạng
  vao(noi, x) {
    let g = typeof x.ve == 'string' ? this.ng.get(x.ve) : null;
    if (g) {
      const cu = g.noi;
      if (cu) { cu.khiDong = () => {}; cu.dong(4001); }
      g.noi = noi;
    } else {
      g = {id: ++this.so, ve: randomBytes(12).toString('hex'), noi, khach: true, ten: 'Khách', anh: ANH_HUNG[0].id, phong: null, cho: null, luc: 0, roi: 0};
      this.ng.set(g.ve, g);
    }
    g.canh = x.canh;
    if (!x.khach) this.dangKy(g, x);
    noi.chu({k: 'chao', id: g.id, ve: g.ve, pb: PHIEN_BAN, ten: g.ten, phong: !!g.phong});
    noi.chu(this.dsXa());
    g.phong?.noiLai(g);
    this.doiXa = this.doiCho = true;
    return g;
  }
  matMang(g, noi) {
    if (g.noi !== noi) return;
    g.noi = null;
    this.tet.ra(g);
    g.roi = this.gio();
    g.phong?.matMang(g);
    this.doiXa = this.doiCho = true;
  }
  // Hai người trùng tên thì người sau thêm số
  dangKy(g, {ten, anh}) {
    const goc = sachTen(ten) || 'Khách', co = new Set([...this.ng.values()].filter(q => q !== g).map(q => q.ten));
    let t = goc;
    for (let i = 2; co.has(t); i++) t = goc.slice(0, 13 - String(i).length).trim() + ' ' + i;
    const a = sachAnh(anh), giu = g.phong?.aiGiu(a, g); // trong phòng, anh hùng đã có người chọn thì giữ anh hùng cũ
    Object.assign(g, {khach: false, ten: t, anh: giu ? g.anh : a});
    this.doiXa = this.doiCho = true;
    return giu;
  }

  // ---- lệnh
  lenh(g, x) {
    if (x.k === 'ping') return g.noi.chu({k: 'pong', t: +x.t || 0});
    if (x.k === 'nv') {
      if (g.dangDua) return;
      const giu = this.dangKy(g, x);
      g.noi.chu({k: 'ten', ten: g.ten});
      if (giu) g.noi.chu({k: 'loi', t: `Tướng này ${giu.ten} đã chọn trước, bạn chọn tướng khác nhé.`});
      g.phong?.baoPhong();
      return;
    }
    if (this.tet.lenh(g, x)) return; // khách chưa tạo nhân vật cũng xem và gửi lời chúc được
    if (g.khach) return;
    if (x.k === 'vaophong') {
      if (g.phong) return;
      g.luc = ++this.so;
      if (!this.phong.vao(g)) g.noi.chu({k: 'loi', t: 'Phòng đã đủ người, bạn chờ trận sau nhé.'});
      return;
    }
    if (x.k === 'roi') {
      if (!g.phong) return;
      g.phong.ra(g);
      g.noi.chu({k: 'roi'});
      this.doiXa = this.doiCho = true;
      return;
    }
    g.phong?.lenh(g, x);
  }
  nhi(g, d) {
    if (d[0] === 1) return g.phong?.bam(g, d);
    if (d[0] !== 3 || d.length !== 16 || g.khach) return;
    const [x, y, z] = [4, 8, 12].map(i => d.readFloatBE(i));
    if (![x, y, z].every(q => Number.isFinite(q) && Math.abs(q) < 1e5)) return;
    if (!g.cho) this.doiXa = true;
    g.cho = {x, y, z, huong: d[1], toc: d[2], chieu: d[3]};
    this.doiCho = true;
  }

  // ---- gửi cho mọi người
  dsXa() { return {k: 'xa', d: this.trongXa.map(g => [g.id, g.ten, g.anh]), phong: {pha: this.phong.pha, so: this.phong.nguoi.length}}; }
  guiCho() {
    if (!this.doiCho) return;
    this.doiCho = false;
    const b = goiXa(this.trongXa);
    for (const g of this.ng.values()) if (g.noi && g.canh === MAN_XA && !g.dangDua) g.noi.nhi(b);
  }
  // Năm lần mỗi giây
  canh() {
    const nay = this.gio();
    this.phong.canh();
    this.tet.canh();
    for (const g of this.ng.values()) if (!g.noi && !g.phong && nay - g.roi > QUEN) this.ng.delete(g.ve);
    if (this.doiXa) {
      this.gui(this.dsXa(), g => g.canh === MAN_XA && !g.dangDua);
      this.doiCho = true; // chỗ đứng gửi trước tên thì máy kia bỏ qua, nên gửi lại: người đứng yên một chỗ vẫn hiện ra
    }
    this.doiXa = false;
  }
}
