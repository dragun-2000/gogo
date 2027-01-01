// Xã chung: ai đang đi lại, họ đứng ở đâu, và nhân vật của người vắng mặt đứng yên ở chỗ họ rời đi.
// Khách chưa đăng nhập chỉ xem: nhận chỗ đứng của mọi người mà không ai thấy khách.
import {ANH_HUNG} from '../src/data/heroes.js';
import {goiNguoi, goiXa, MAN_XA, PHIEN_BAN} from '../src/network/protocol.js';
import {DemHoi} from './concert.js';

// Vị trí gửi 10 lần mỗi giây, nhưng ai đứng yên thì không gửi, ai ở xa thì gửi thưa. Nhờ vậy đông người mà mỗi máy nhận không nhiều.
const GAN = 90, GAN_NHAT = 24; // trong 90 mét, 24 người gần nhất được gửi mỗi lượt
const THUA = 5, RAT_THUA = 20; // người gần còn lại: cứ 5 lượt một lần; người ở xa: 20 lượt (2 giây)
const NHAC = 50; // cứ 50 lượt (5 giây) nhắc lại chỗ của mọi người, phòng khi mạng tắc làm mất gói

const QUEN = 60; // rớt mạng quá bấy nhiêu giây thì quên người đó
// người vắng mặt: chỉ báo những ai đứng gần, xem lại mỗi 3 giây; lâu không vào thì thôi hiện
const V_GAN = 260, V_NHIEU = 40, V_CACH = 3, V_LAU = 30 * 864e5;
const LUU = 300; // cứ bấy nhiêu giây (gói Firebase miễn phí giới hạn số lần ghi mỗi ngày) ghi lại chỗ đứng của người đang đi lại, phòng khi máy chủ tắt đột ngột
const KHACH = 1e7; // mã của khách bắt đầu từ đây, khỏi trùng mã tài khoản

export class TheGioi {
  constructor({gio = () => performance.now() / 1000, TK = null} = {}) {
    Object.assign(this, {gio, TK, ng: new Map(), so: 0, doiXa: false, luot: 0, banXa: 0, henVang: 0, o: new Map()});
    this.ds = new Map(); // danh sách trong xã lần gửi trước: mã → [mã, tên, anh hùng]
    this.tet = new DemHoi({gio});
  }

  get trongXa() { return [...this.ng.values()].filter(g => g.noi && g.tk && g.di); }

  // ---- nối vào, rớt mạng
  vao(noi, x, tk) {
    let g = tk && this.ng.get(tk.id);
    if (g) {
      const cu = g.noi;
      g.noi = noi; // gán trước: matMang thấy đường dây cũ không còn là của người này thì bỏ qua
      cu?.dong(4001);
    } else {
      const id = tk?.id ?? KHACH + this.so++ % 6e6;
      g = {id, tk, noi, khach: !tk, ten: 'Khách', anh: ANH_HUNG[0].id, cho: null, di: false, roi: 0};
      this.ng.set(id, g);
    }
    if (tk) Object.assign(g, {ten: tk.ten, anh: tk.anh, di: false});
    g.canh = x.canh;
    g.banXa = -1; // lần tới gửi cho người này danh sách đầy đủ
    g.daGui = new Map();
    g.vang = '';
    g.nhin = null;
    noi.chu({k: 'chao', id: g.id, pb: PHIEN_BAN, ten: g.ten, khach: g.khach, cho: tk && (g.cho || tk.cho) || null}); // cho: chỗ đứng lần trước, hướng tính bằng một byte
    noi.chu(this.dsXa());
    this.doiXa = true;
    return g;
  }
  matMang(g, noi) {
    if (g.noi !== noi) return;
    g.noi = null;
    this.tet.ra(g);
    g.roi = this.gio();
    this.luuCho(g);
    g.di = false;
    if (g.khach) this.ng.delete(g.id);
    this.doiXa = true;
    this.henVang = 0;
  }
  luuCho(g) {
    if (!g.tk || !g.cho || g.lan === g.lanLuu) return;
    g.lanLuu = g.lan;
    const m = q => Math.round(q * 100) / 100;
    Object.assign(g.tk, {cho: {x: m(g.cho.x), y: m(g.cho.y), z: m(g.cho.z), huong: g.cho.huong}, vao: Date.now()});
    this.TK?.luu(g.tk);
  }

  // ---- lệnh
  lenh(g, x) {
    if (x.k === 'ping') return g.noi.chu({k: 'pong', t: +x.t || 0});
    if (x.k === 'nv' && g.tk) { // đổi tên, đổi anh hùng
      const bao = this.TK?.doi(g.tk, x) || '';
      Object.assign(g, {ten: g.tk.ten, anh: g.tk.anh});
      g.noi.chu({k: 'ten', ten: g.ten, anh: g.anh, ...(bao && {loi: bao})});
      this.doiXa = true;
      return;
    }
    if (x.k === 'dung') { // lên xem bản đồ: nhân vật đứng lại, thành người vắng mặt với mọi người
      this.luuCho(g);
      g.di = false;
      this.doiXa = true;
      this.henVang = 0;
      return;
    }
    if (x.k === 'nhin') { // đang xem bản đồ: máy quay ở trên chỗ này
      if ([x.x, x.z].every(q => Number.isFinite(q) && Math.abs(q) < 8e4)) g.nhin = {x: x.x, z: x.z};
      return;
    }
    this.tet.lenh(g, x);
  }
  nhi(g, d) {
    if (d[0] !== 3 || d.length !== 16) return;
    const [x, y, z] = [4, 8, 12].map(i => d.readFloatBE(i));
    if (![x, y, z].every(q => Number.isFinite(q) && Math.abs(q) < 8e4)) return;
    g.nhin = null;
    if (g.khach) { g.cho = {x, y, z}; return; } // chỉ để biết gửi ai đứng gần cho khách xem
    if (!g.di) { g.di = true; this.doiXa = true; this.henVang = 0; }
    g.lan = (g.lan || 0) + 1; // chỗ đứng đổi lần thứ mấy
    g.goi = null;
    g.cho = {x, y, z, huong: d[1], toc: d[2], chieu: d[3]};
  }

  // ---- gửi cho mọi người
  dsXa() { return {k: 'xa', d: this.trongXa.map(g => [g.id, g.ten, g.anh])}; }
  guiCho() {
    this.luot++;
    const L = this.trongXa;
    for (const g of this.ng.values()) {
      if (!g.noi || g.canh !== MAN_XA) continue;
      const nhac = (this.luot + g.id) % NHAC === 0, M = [], c = g.nhin || g.cho;
      for (const q of L) if (q !== g && (nhac || g.daGui.get(q.id) !== q.lan)) M.push({q, d: c ? Math.hypot(q.cho.x - c.x, q.cho.z - c.z) : 0});
      if (!M.length) continue;
      if (M.length > GAN_NHAT) M.sort((a, b) => a.d - b.d);
      const N = [];
      M.forEach(({q, d}, i) => {
        const nhip = nhac || !g.daGui.has(q.id) ? 1 : d > GAN ? RAT_THUA : i < GAN_NHAT ? 1 : THUA;
        if ((this.luot + q.id) % nhip) return;
        N.push(q.goi ??= goiNguoi(q.id, q.cho));
        g.daGui.set(q.id, q.lan);
      });
      if (N.length) g.noi.nhi(goiXa(N));
    }
  }
  // Danh sách tên: ai đang có bản liền trước thì chỉ nhận phần thay đổi, người mới vào nhận đủ
  guiDs() {
    const moi = this.dsXa(), D = new Map(moi.d.map(q => [q[0], q])), them = moi.d.filter(q => { const c = this.ds.get(q[0]); return !c || c[1] !== q[1] || c[2] !== q[2]; }), bot = [...this.ds.keys()].filter(i => !D.has(i));
    this.ds = D;
    const cu = this.banXa++, du = JSON.stringify(moi), it = JSON.stringify({k: 'xa', them, bot});
    for (const g of this.ng.values()) {
      if (!g.noi || g.canh !== MAN_XA) continue;
      g.noi.chu(g.banXa === cu ? it : du);
      if (g.banXa !== cu) g.daGui.clear();
      for (const q of them) g.daGui.delete(q[0]); // chỗ đứng tới trước tên thì máy kia bỏ qua, nên gửi lại
      for (const i of bot) g.daGui.delete(i);
      g.banXa = this.banXa;
    }
  }
  // Người vắng mặt đứng quanh từng người đang xem. Chia xã thành ô để khỏi dò cả danh sách tài khoản cho mỗi người
  guiVang() {
    if (!this.TK) return;
    const o = new Map(), co = new Set(this.trongXa.map(g => g.id)), lau = Date.now() - V_LAU, ma = (x, z) => Math.floor(x / V_GAN) + ',' + Math.floor(z / V_GAN);
    for (const q of this.TK.tk.values()) {
      if (!q.cho || co.has(q.id) || q.vao < lau) continue;
      const k = ma(q.cho.x, q.cho.z);
      o.has(k) ? o.get(k).push(q) : o.set(k, [q]);
    }
    for (const g of this.ng.values()) {
      if (!g.noi || g.canh !== MAN_XA) continue;
      const c = g.nhin || g.cho, L = [];
      if (!c) continue;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++)
        for (const q of o.get(ma(c.x + i * V_GAN, c.z + j * V_GAN)) || []) {
          const d = Math.hypot(q.cho.x - c.x, q.cho.z - c.z);
          if (d < V_GAN && q.id !== g.id) L.push([d, q]);
        }
      const d = L.sort((a, b) => a[0] - b[0]).slice(0, V_NHIEU).map(x => x[1]).sort((a, b) => a.id - b.id).map(q => [q.id, q.ten, q.anh, q.cho.x, q.cho.y, q.cho.z, q.cho.huong]), s = JSON.stringify(d);
      if (s === g.vang) continue;
      g.vang = s;
      g.noi.chu({k: 'vang', d});
    }
  }
  // Năm lần mỗi giây
  canh() {
    const nay = this.gio();
    this.tet.canh();
    for (const g of this.ng.values()) {
      if (!g.noi && nay - g.roi > QUEN) this.ng.delete(g.id);
      else if (g.noi && g.tk && nay > (g.henLuu ??= nay + LUU)) { g.henLuu = nay + LUU; this.luuCho(g); }
    }
    if (this.doiXa) this.guiDs();
    this.doiXa = false;
    if (nay >= this.henVang) { this.henVang = nay + V_CACH; this.guiVang(); }
  }
  // máy chủ sắp tắt
  luuHet() { for (const g of this.ng.values()) this.luuCho(g); }
}
