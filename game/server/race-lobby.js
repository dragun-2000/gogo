// Sảnh chạy đua: ai đang nối vào và sáu phòng đua có sẵn. Luật của một phòng ở room.js.
import {ANH_HUNG} from '../src/data/heroes.js';
import {PHIEN_BAN, PHONG_DUA} from '../src/network/protocol.js';
import {Phong} from './room.js';

const QUEN = 60; // rớt mạng quá bấy nhiêu giây thì quên người đó

export class SanhDua {
  constructor({gio = () => performance.now() / 1000, TK = null} = {}) {
    Object.assign(this, {gio, TK, ng: new Map(), so: 0, doi: false});
    this.phong = PHONG_DUA.map(ma => new Phong({ma, gio, khiDoi: () => { this.doi = true; }}));
  }

  vao(noi, x, tk) {
    let g = this.ng.get(tk.id);
    if (g) {
      const cu = g.noi;
      g.noi = noi; // gán trước: matMang thấy đường dây cũ không còn là của người này thì bỏ qua
      cu?.dong(4001);
    } else {
      g = {id: tk.id, tk, noi, ten: tk.ten, anh: tk.anh, phong: null, luc: 0, roi: 0};
      this.ng.set(tk.id, g);
    }
    if (!g.phong) Object.assign(g, {ten: tk.ten, anh: tk.anh});
    g.canh = x.canh;
    noi.chu({k: 'chao', id: g.id, pb: PHIEN_BAN, ten: g.ten, phong: g.phong?.ma || null});
    noi.chu(this.dsPhong());
    g.phong?.noiLai(g);
    return g;
  }
  matMang(g, noi) {
    if (g.noi !== noi) return;
    g.noi = null;
    g.roi = this.gio();
    g.phong?.matMang(g);
  }

  lenh(g, x) {
    if (x.k === 'ping') return g.noi.chu({k: 'pong', t: +x.t || 0});
    if (x.k === 'nv') { // đổi anh hùng trong phòng; ai chọn trước thì được
      const a = ANH_HUNG.find(a => a.id === x.anh), giu = a && g.phong?.aiGiu(a.id, g);
      if (!a || g.dangDua) return;
      if (giu) g.noi.chu({k: 'loi', t: `Tướng này ${giu.ten} đã chọn trước, bạn chọn tướng khác nhé.`});
      else {
        g.anh = a.id;
        this.TK?.doi(g.tk, {anh: a.id});
      }
      return g.phong?.baoPhong();
    }
    if (x.k === 'vaophong') return this.vaoPhong(g, x.ma);
    if (x.k === 'roi') {
      if (!g.phong) return;
      g.phong.ra(g);
      return g.noi.chu({k: 'roi'});
    }
    g.phong?.lenh(g, x);
  }
  // Không nói phòng nào: phòng đang chờ đông nhất còn chỗ, không có thì phòng trống
  phongHop() {
    const con = this.phong.filter(p => p.nguoi.length < p.ghe.length);
    return con.filter(p => p.pha === 'cho').sort((a, b) => b.nguoi.length - a.nguoi.length)[0] || con[0];
  }
  vaoPhong(g, ma) {
    const p = ma ? this.phong.find(p => p.ma === String(ma).toUpperCase()) : g.phong || this.phongHop();
    if (p && p === g.phong) return p.baoPhong();
    if (g.dangDua && !ma) return; // đang đua mà chọn hẳn một phòng khác (nút Tới phòng) thì rời trận
    if (!p || p.nguoi.length >= p.ghe.length) return g.noi.chu({k: 'loi', t: !p ? ma ? 'Không có phòng nào mang mã này.' : 'Cả sáu phòng đều đủ người, bạn thử lại sau nhé.' : `Phòng ${p.ma} đã đủ người.`});
    g.phong?.ra(g);
    g.luc = ++this.so;
    p.vao(g);
  }

  dsPhong() { return {k: 'ds', d: this.phong.map(p => ({ma: p.ma, so: p.nguoi.length, pha: p.pha, man: p.man}))}; }
  // Cho trang chọn: bấm Chạy đua thì nên tải sẵn bản đồ nào
  get nen() { const p = this.phongHop(); return p ? {ma: p.ma, man: p.man} : {man: this.phong[0].man}; }
  // Năm lần mỗi giây
  canh() {
    const nay = this.gio();
    for (const p of this.phong) p.canh();
    for (const g of this.ng.values()) if (!g.noi && !g.phong && nay - g.roi > QUEN) this.ng.delete(g.id);
    if (!this.doi) return;
    this.doi = false;
    const s = JSON.stringify(this.dsPhong());
    for (const g of this.ng.values()) if (g.noi && !g.dangDua) g.noi.chu(s);
  }
  nhi(g, d) { if (d[0] === 1) g.phong?.bam(g, d); }
  get dangDanh() { return this.phong.some(p => p.pha === 'dua'); }
  buoc() { for (const p of this.phong) if (p.pha === 'dua') p.buoc(); }
}
