// Một phòng chơi: 8 ghế, ghế 0–3 là Đội Rồng, 4–7 là Đội Tiên. Mỗi anh hùng chỉ một người dùng, ai chọn trước thì được. Ghế trống để trống, trừ khi chủ phòng thêm máy.
// Người chơi (`g`) do race-lobby.js tạo và giữ; phòng chỉ xếp họ vào ghế.
import {ANH_HUNG} from '../src/data/heroes.js';
import {DOI, DT, ganPhim, goiViTri, NGUOI, NHAY, MAN_PHONG, NHIP_GUI, SO_NGUOI, tinhDiem, VAT, doiCua} from '../src/network/protocol.js';
import {taoTran} from './headless-race.js';

const TEN_MAY = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Khánh', 'Lan', 'Minh', 'Ngọc', 'Phúc', 'Quân', 'Sơn', 'Thảo', 'Vân'];
const SAU_NHAT = 45; // có người về đích rồi thì những người còn lại có bấy nhiêu giây
const TOI_DA = 300; // trận dài nhất
const CHO_TAI = 45; // chờ mọi người tải bản đồ lâu nhất bấy nhiêu giây, ai chậm thì vào sau
const GIU_GHE = 60; // rớt mạng khi đang tải bản đồ hoặc đang đua thì giữ ghế bấy nhiêu giây
const GIU_CHO = 12; // rớt mạng lúc đang chờ trong phòng
const BO_TAY = 100; // không thấy phím bấm nào tới trong bấy nhiêu nhịp thì máy chạy thay

const tron = x => typeof x == 'number' ? Math.round(x * 1000) / 1000 : x;

export class Phong {
  constructor({ma = '', gio = () => performance.now() / 1000, khiDoi = () => {}}) {
    this.ma = ma;
    this.gio = gio;
    this.khiDoi = khiDoi; // báo cho sảnh (race-lobby.js) biết phòng vừa đổi
    this.ghe = Array(SO_NGUOI).fill(null);
    this.may = [0, 0]; // số máy muốn có ở mỗi đội
    this.man = MAN_PHONG[0]; // bản đồ chủ phòng chọn
    this.chu = null; // chủ phòng
    this.pha = 'cho'; // cho → tai (mọi người tải bản đồ) → dua → cho
    this.hen = null;
    this.nhip = 0;
    this.nghe = null; // thông báo đang dành cho ai
    this.game = null;
  }

  // Trận chỉ dựng khi cần, và dựng lại khi đổi bản đồ
  dungTran() {
    if (this.game?.chiMan === this.man) return;
    this.game = taoTran(this.man, {
      rieng: (r, f) => {
        const g = this.ghe[r.ghe];
        if (!g?.noi || !r.nguoi) return;
        this.nghe = g;
        this.game.rung = 0;
        try { f(); } finally { this.nghe = null; }
        if (this.game.rung) g.tin.push(['r', this.game.rung]);
      },
      bao: (t, c = '') => this.tin(['b', t, c]),
      hieu: id => this.tin(['h', id]),
      keu: (...a) => { if (this.nghe) this.nghe.tin.push(['k', ...a]); }
    });
    const {RC, EV} = this.game;
    this.DU = [...RC]; // đủ 8 người theo số ghế; RC chỉ giữ những người có mặt trong trận
    RC.forEach((r, i) => Object.assign(r, {ghe: i, doi: doiCua(i) + 1, nguoi: false, phim: {}}));
    // sự kiện bất ngờ: báo cho cả phòng để hiện chữ, đánh trống, kéo sương
    for (const k in EV) {
      const lam = EV[k][1];
      EV[k][1] = () => { this.tin(['e', k]); lam(); };
    }
  }

  tin(x) {
    if (this.nghe) this.nghe.tin.push(x);
    else for (const g of this.ghe) if (g?.dangDua) g.tin.push(x);
  }
  gui(x) {
    const s = JSON.stringify(x);
    for (const g of this.ghe) g?.noi?.chu(s);
  }
  get nguoi() { return this.ghe.filter(Boolean); }

  // ---- vào, ra, chọn
  // Trả false nếu phòng đã đủ người
  vao(g) {
    const so = [0, 1].map(d => this.ghe.filter((q, k) => q && doiCua(k) === d).length), it = so[1] < so[0] ? 1 : 0;
    const i = this.gheTrong(it) ?? this.gheTrong(1 - it);
    if (i === undefined) return false;
    if (this.aiGiu(g.anh, g)) { // anh hùng của mình đã có người dùng: tạm nhận một anh hùng còn trống, vào phòng rồi đổi
      const ten = id => ANH_HUNG.find(a => a.id === id).ten, cu = g.anh;
      g.anh = ANH_HUNG.find(a => !this.aiGiu(a.id, g)).id;
      g.noi?.chu({k: 'loi', t: `${ten(cu)} đã có người chọn, bạn tạm nhận ${ten(g.anh)}. Bấm tướng còn sáng để đổi.`});
    }
    this.ghe[i] = g;
    Object.assign(g, {phong: this, san: false, dangDua: false, tin: [], roi: 0});
    this.lamMoiPhim(g);
    this.chu ??= g;
    this.baoPhong();
    return true;
  }
  // Người khác trong phòng đang giữ anh hùng này
  aiGiu(anh, g) { return this.ghe.find(q => q && q !== g && q.anh === anh); }
  gheTrong(d) {
    const i = this.ghe.findIndex((g, k) => !g && doiCua(k) === d);
    return i < 0 ? undefined : i;
  }
  // Số máy thật sự ra sân: người vào thêm thì máy nhường chỗ
  soMay(d) { return Math.min(this.may[d], this.ghe.filter((g, k) => !g && doiCua(k) === d).length); }
  lamMoiPhim(g) { Object.assign(g, {phim: new Map(), cuoi: 0, moiNhat: 0, boNhip: 0, nhay: false}); }

  // Rời hẳn. Đang đua thì máy chạy nốt thay.
  ra(g) {
    const i = this.ghe.indexOf(g);
    if (i < 0) return;
    this.ghe[i] = null;
    Object.assign(g, {phong: null, san: false, dangDua: false});
    if (this.chu === g) {
      const L = this.nguoi.sort((a, b) => !a.noi - !b.noi || a.luc - b.luc);
      this.chu = L[0] ?? null;
      if (this.chu) this.chu.san = false;
    }
    this.baoPhong();
  }
  matMang(g) {
    g.san = false;
    g.roi = this.gio();
    this.baoPhong();
  }
  noiLai(g) {
    g.roi = 0;
    if (this.pha === 'dua' && g.dangDua) {
      g.boNhip = this.nhip;
      if (this.trongTran(g)) this.guiTran(g);
    }
    this.baoPhong();
  }
  // Đang đua và máy của họ đã dựng đúng bản đồ
  trongTran(g) { return !!(g?.noi && g.dangDua && g.canh === this.man); }

  lenh(g, x) {
    const i = this.ghe.indexOf(g), dua = this.pha === 'dua' && g.dangDua, laChu = this.chu === g;
    if (x.k === 't') {
      const r = this.DU?.[i];
      if (dua && r.nguoi && [0, 1, 2].includes(x.i)) this.game.tung(r, x.i);
      return;
    }
    if (this.pha !== 'cho') return;
    if (x.k === 'san') g.san = !laChu && !!x.v;
    else if (x.k === 'doi') {
      const j = this.gheTrong(1 - doiCua(i));
      if (j === undefined) return;
      this.ghe[i] = null;
      this.ghe[j] = g;
    } else if (!laChu) return;
    else if (x.k === 'man') {
      if (MAN_PHONG.includes(x.man)) this.man = x.man;
    } else if (x.k === 'may') {
      if (![0, 1].includes(x.d) || !Number.isInteger(x.n)) return;
      this.may[x.d] = Math.max(0, Math.min(SO_NGUOI / 2, x.n));
      this.may[x.d] = this.soMay(x.d);
    } else if (x.k === 'moira') {
      const q = this.ghe.find(q => q?.id === x.id);
      if (!q || q === g) return;
      this.ra(q);
      q.noi?.chu({k: 'roi', vi: 'Chủ phòng đã mời bạn ra.'});
    } else if (x.k === 'bd') {
      if (!this.choBatDau) return;
      this.pha = 'tai';
      this.hen = this.gio() + CHO_TAI;
      this.baoPhong();
      return this.canh();
    } else return;
    this.baoPhong();
  }
  get choBatDau() { return this.pha === 'cho' && this.nguoi.every(g => g === this.chu || g.san || !g.noi); }

  // Phím bấm ghi rõ dành cho nhịp nào. Tới trễ thì nhịp đó đã chạy bằng phím cũ, chỉ giữ lại cú nhảy.
  bam(g, d) {
    if (d.length < 7 || d[0] !== 1 || d.length !== 6 + d[1] || !g.dangDua || this.pha !== 'dua') return;
    const dau = d.readUInt32BE(2);
    for (let i = 0; i < d[1]; i++) {
      const n = dau + i, b = d[6 + i];
      if (n > this.nhip + 100) return;
      if (n > this.nhip) g.phim.set(n, b);
      else if (n > g.moiNhat && b & NHAY) g.nhay = true;
      if (n > g.moiNhat) g.moiNhat = n;
    }
    g.boNhip = this.nhip;
  }

  baoPhong() {
    this.gui({
      k: 'phong', ma: this.ma, man: this.man, pha: this.pha, chu: this.chu?.id, may: [this.soMay(0), this.soMay(1)],
      con: this.pha === 'tai' ? Math.max(0, this.hen - this.gio()) : null,
      ghe: this.ghe.map(g => g && {id: g.id, ten: g.ten, anh: g.anh, san: g.san, mat: !g.noi, tai: g.canh === this.man, dua: g.dangDua})
    });
    this.khiDoi();
  }
  // ---- nhịp chậm: bỏ người rớt mạng lâu, chờ mọi người tải xong bản đồ
  canh() {
    const nay = this.gio();
    for (const g of this.nguoi)
      if (!g.noi && nay - g.roi > (this.pha === 'cho' ? GIU_CHO : GIU_GHE)) this.ra(g);
    const L = this.nguoi;
    if (!L.length) { // phòng vắng thì về như mới
      this.pha = 'cho';
      this.may = [0, 0];
    } else if (this.pha === 'tai') {
      if (L.every(g => g.noi && g.canh === this.man) || nay > this.hen) this.batDau();
    }
  }

  // ---- trận
  batDau() {
    this.dungTran();
    const {game} = this, {RC} = game;
    this.pha = 'dua';
    this.hen = null;
    this.nhip = 0;
    this.nhatVe = 0;
    // ai ra sân: người thật, cộng số máy đã chọn vào các ghế trống đầu tiên
    const con = [this.soMay(0), this.soMay(1)];
    RC.length = 0;
    RC.push(...this.DU.filter((r, i) => this.ghe[i] || con[doiCua(i)]-- > 0));
    // xếp xen kẽ hai đội trên vạch xuất phát, trong mỗi đội thì bốc thăm
    const tron_ = d => RC.filter(r => doiCua(r.ghe) === d).map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const A = tron_(0), B = tron_(1), le = Math.random() < .5 ? 1 : 0;
    let vach = 0;
    for (let i = 0; i < Math.max(A.length, B.length); i++)
      for (const r of ((i >> 1) + le) % 2 ? [B[i], A[i]] : [A[i], B[i]]) if (r) r.vach = vach++;
    const ten = TEN_MAY.filter(t => !this.ghe.some(g => g?.ten === t));
    RC.forEach(r => {
      const i = r.ghe, g = this.ghe[i];
      r.nguoi = !!g;
      r.ten = g ? g.ten : ten[i % ten.length];
      r.phim = {};
      if (g) {
        r.anh = ANH_HUNG.find(a => a.id === g.anh);
        this.lamMoiPhim(g);
        g.dangDua = true;
        g.san = false;
        g.tin = [];
      }
    });
    this.doiBong = 0;
    this.chonBong();
    game.datVach();
    this.xoaSo();
    this.dongBo(); // ghi sổ trạng thái đầu trận
    for (const g of this.ghe) if (this.trongTran(g)) this.guiTran(g);
    this.baoPhong();
  }

  // Sự kiện bất ngờ, phục kích và tốc độ của máy đều bám theo "người chơi chính" của bản chơi một mình.
  // Ở đây người đó là một cái bóng, cứ vài giây lại nhập vào một người thật còn đang chạy.
  chonBong() {
    const {RC, me} = this.game;
    if (this.nhip >= this.doiBong || !this.theo || this.theo.xong) {
      this.doiBong = this.nhip + 150;
      const c = RC.filter(r => !r.xong), n = c.filter(r => r.nguoi), L = n.length ? n : c.length ? c : RC;
      this.theo = L[Math.random() * L.length | 0];
    }
    const q = this.theo;
    Object.assign(me, {m: q.m ?? 0, t: q.t ?? 0, v: q.v ?? 0, vt: q.vt ?? 0, h: 0, st: q.st ?? 0, inv: q.inv ?? 0, xong: 0});
  }

  buoc() {
    const {game} = this, {RC} = game;
    this.nhip++;
    for (const r of RC) {
      const g = this.ghe[r.ghe];
      r.nguoi = !!(this.trongTran(g) && this.nhip - g.boNhip < BO_TAY);
      if (!g?.dangDua) continue;
      const b = g.phim.get(this.nhip);
      g.phim.delete(this.nhip);
      if (b !== undefined) g.cuoi = b;
      if (!r.nguoi) { g.nhay = false; continue; }
      ganPhim(r.phim, g.cuoi);
      if (b & NHAY || g.nhay) game.nhay(r);
      g.nhay = false;
    }
    this.chonBong();
    game.tick(DT);
    // những thứ bản chơi một mình đếm lúc vẽ
    for (const g of game.GOI) if (g.an > 0) g.an -= DT;
    game.suong = Math.max(0, game.suong - DT);
    game.HAT.length = 0;

    const ve = RC.filter(r => r.xong);
    if (ve.length && !this.nhatVe) this.nhatVe = game.tDua;
    const nguoi = RC.filter(r => r.nguoi);
    if (!this.xongHet && ve.length && nguoi.every(r => r.xong)) this.xongHet = game.tDua;
    if (this.nhatVe && game.tDua > this.nhatVe + SAU_NHAT || this.xongHet && game.tDua > this.xongHet + 3 || game.tDua > TOI_DA) return this.ketThuc();
    if (this.nhip % NHIP_GUI === 0) this.guiNhip();
  }

  ketThuc() {
    const {game} = this;
    game.xep();
    this.guiNhip();
    this.pha = 'cho';
    this.hen = null;
    const diem = tinhDiem(game.RC);
    const kq = {
      k: 'kq', man: this.man, diem, thang: diem[0] === diem[1] ? doiCua(game.hang[0].ghe) : diem[0] > diem[1] ? 0 : 1,
      hang: game.hang.map(r => ({ghe: r.ghe, ten: r.ten, anh: r.anh.ten, nguoi: !!this.ghe[r.ghe]?.dangDua, xong: tron(r.xong), dinh: r.dinh}))
    };
    const nay = this.gio();
    for (const g of this.nguoi) {
      if (g.dangDua) g.noi?.chu(kq);
      g.dangDua = false;
      if (!g.noi) g.roi = nay;
    }
    this.baoPhong();
  }

  // ---- gửi thay đổi
  xoaSo() {
    this.so = Object.fromEntries(Object.keys(VAT).map(k => [k, new Map()]));
    this.soNguoi = this.DU.map(() => ({})); // theo số ghế
    this.soHieu = 0;
    this.xongHet = 0;
  }
  giaTri(loai, o, f) {
    const v = o[f];
    if (f === 'mat') return o.an > 0 ? 1 : 0;
    if (f === 'c' && loai === 'DON_CHIEU') return o.r.anh.chieu.indexOf(v);
    if (f === 'anh') return v.id;
    if (f === 'nguoi') return v ? 1 : 0;
    if (f === 'ra') return v ? [v.i, tron(v.t0)] : null;
    if (f === 'x' && loai === 'LINH') return {k: v.k, m: tron(v.m), s: v.s, d: tron(v.d), hh: tron(v.hh)};
    if (v?.ghe !== undefined) return v.ghe;
    return Array.isArray(v) ? v.map(tron) : tron(v);
  }
  // So với sổ, trả về phần đã đổi: {BAY: {them: [[số, {...}]], doi: [[số, {...}]], bo: [số]}, nguoi: [[ghế, {...}]]}
  dongBo() {
    const ra = {};
    for (const loai in VAT) {
      const so = this.so[loai], con = new Set(), them = [], doi = [], bo = [];
      for (const o of this.game[loai]) {
        con.add(o);
        const cu = so.get(o), moi = cu ? cu.v : {}, d = {};
        let co = !cu;
        for (const f of VAT[loai]) {
          const v = this.giaTri(loai, o, f), s = v && typeof v == 'object' ? JSON.stringify(v) : v;
          if (moi[f] === s) continue;
          moi[f] = s;
          d[f] = v === undefined ? null : v;
          co = true;
        }
        if (!cu) { const id = ++this.soHieu; so.set(o, {id, v: moi}); them.push([id, d]); }
        else if (co) doi.push([cu.id, d]);
      }
      for (const [o, {id}] of so) if (!con.has(o)) { bo.push(id); so.delete(o); }
      if (them.length || doi.length || bo.length) ra[loai] = {them, doi, bo};
    }
    const nguoi = [];
    this.game.RC.forEach(r => {
      const i = r.ghe, cu = this.soNguoi[i], d = {};
      let co = false;
      for (const f of NGUOI) {
        const v = this.giaTri('', r, f), s = v && typeof v == 'object' ? JSON.stringify(v) : v;
        if (cu[f] === s) continue;
        cu[f] = s;
        d[f] = v === undefined ? null : v;
        co = true;
      }
      if (co) nguoi.push([i, d]);
    });
    if (nguoi.length) ra.nguoi = nguoi;
    return ra;
  }
  // Toàn bộ trận, cho người mới vào trận hoặc vừa nối lại
  guiTran(g) {
    const ds = {nguoi: this.game.RC.map(r => [r.ghe, Object.fromEntries(NGUOI.map(f => [f, this.giaTri('', r, f) ?? null]))])};
    for (const loai in VAT)
      ds[loai] = {them: [...this.so[loai]].map(([o, {id}]) => [id, Object.fromEntries(VAT[loai].map(f => [f, this.giaTri(loai, o, f)]).filter(x => x[1] !== undefined))]), doi: [], bo: []};
    g.noi.chu({k: 'tran', man: this.man, ds, suong: tron(this.game.suong)});
    this.guiViTri([g]);
  }
  guiNhip() {
    const d = this.dongBo(), chung = Object.keys(d).length ? JSON.stringify({k: 'sk', d}) : null;
    const L = this.ghe.filter(g => this.trongTran(g));
    for (const g of L) {
      if (chung) g.noi.chu(chung);
      if (g.tin.length) g.noi.chu({k: 'tin', d: g.tin});
      g.tin = [];
    }
    this.guiViTri(L);
  }
  guiViTri(L) {
    const b = goiViTri(this.nhip, this.game, this.game.RC);
    for (const g of L) {
      b[2] = Math.max(-127, Math.min(127, g.moiNhat - this.nhip)) & 255;
      g.noi.nhi(b);
    }
  }
}
export {DOI};
