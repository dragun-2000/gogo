// Đêm hội Tết: ai đang xem, lời chúc, tiếng hưởng ứng. Chương trình tự chạy theo giờ chung nên máy chủ không phải điều khiển gì.
import {sachLoi} from './names.js';

const GIU = 12, CACH_LOI = 3, TIM_MOI_GIAY = 6, SO_VIEC = 6; // giữ mấy lời gần nhất, hai lời cách nhau mấy giây, tối đa mấy lượt hưởng ứng, mấy kiểu (concert/hands.js LAM; bốn kiểu đầu có đếm)

export class DemHoi {
  constructor({gio, gioThat = Date.now}) {
    Object.assign(this, {gio, gioThat, ng: new Set(), loi: [], dem: [0, 0, 0, 0], ai: [], doi: false});
  }
  gui(x) { const s = JSON.stringify({k: 'tet', ...x}); for (const g of this.ng) g.noi?.chu(s); }
  // trả về true nếu là lệnh của đêm hội
  lenh(g, x) {
    if (x.k === 'tet') {
      if (x.v) {
        this.ng.add(g);
        g.noi.chu({k: 'tet', gio: this.gioThat(), xem: this.ng.size, moi: this.loi});
        this.doi = true;
      } else this.ra(g);
      return true;
    }
    if (x.k !== 'tetloi' && x.k !== 'tetcam') return false;
    if (!this.ng.has(g)) return true;
    const nay = this.gio();
    if (x.k === 'tetloi') {
      const t = sachLoi(x.t);
      if (!t) return true;
      if (nay - (g.tetLoi ?? -99) < CACH_LOI) { g.noi.chu({k: 'tet', cham: 1}); return true; }
      g.tetLoi = nay;
      const q = [g.ten, t, g.id];
      this.loi.push(q);
      if (this.loi.length > GIU) this.loi.shift();
      this.gui({loi: q});
    } else if (Number.isInteger(x.i) && x.i >= 0 && x.i < SO_VIEC) {
      const giay = Math.floor(nay);
      if (g.tetGiay !== giay) { g.tetGiay = giay; g.tetSo = 0; }
      if (++g.tetSo <= TIM_MOI_GIAY) {
        if (x.i < 4) this.dem[x.i]++;
        if (this.ai.length < 40) this.ai.push([g.id, x.i]);
      }
    }
    return true;
  }
  ra(g) { if (this.ng.delete(g)) this.doi = true; }
  // năm lần mỗi giây: gom tiếng hưởng ứng gửi một lượt
  canh() {
    const x = {};
    if (this.doi) x.xem = this.ng.size;
    if (this.dem.some(Boolean)) x.d = this.dem;
    if (this.ai.length) x.ai = this.ai; // ai làm gì: người đứng gần thấy nhân vật đó vỗ tay, nhảy múa
    if (x.d || x.ai || x.xem != null) this.gui(x);
    this.doi = false;
    this.dem = [0, 0, 0, 0];
    this.ai = [];
  }
}
