// Đòn đánh của ném còn: dồn lực rồi thả, còn bay cầu vồng theo gió, nổ cả vùng, chiêu, đồ nghề, bắt còn, cây còn. Số liệu ở rules.js, hình ở effects.js.
// van.qua: các quả đang bay; van.vung: các vùng đang có (lửa, bùn, hoa, lọng, bẫy); van.thu: linh thú; van.gio: gió; van.cot: các cây còn.
import {linhThu} from './spirits.js';
import {BAY_DAY, BAY_LAU, CHAM, COT, DO, DON_CHIEU, THANG, GIO, HUNG, KHUAT, LOI, MAY_MAY, MEP, NOI, NV, ROI, TO_CON, TRUNG_NGUOI, TU_LUC, canLuc, gocNem, vanToc} from './rules.js';

const DAN_XE = 1.6, THUONG = 3; // THUONG: đang lấy lực câu xa bằng quả thường (0..2 là chiêu)
const kep = (x, a, b) => x < a ? a : x > b ? b : x;

export function donDanh({khu, van, bao, xe}) {
  const {nen, tia} = khu;
  const song = r => r.chet < 0 && van.pha == 'choi';
  const lai = r => r.xe && !r.ghe; // người lái không ném được
  const con = r => NV[r.nv].con, chieu = (r, i) => NV[r.nv].chieu[i], quaCau = (r, i) => i == THUONG ? con(r).cau : chieu(r, i); // quaCau: quả đang lấy lực
  const nhe = (r, q) => r.may ? q.may ? MAY_MAY : van.muc.st : 1; // máy thì nhẹ tay như Shoot
  const giam = (r, s) => { for (let i = 0; i < 2; i++) r.chieu[i] = Math.max(0, r.chieu[i] - s); };
  const trong = (s, x, z) => Math.hypot(x - s.x, z - s.z) < s.r;
  const themHung = (r, n) => { const cu = r.hung; r.hung = Math.min(100, cu + n); if (cu < 100 && r.hung >= 100) bao({k: 'hung', r}); };
  const hoiMau = (r, n, ai) => { // hồi máu; người chữa cũng thêm hứng
    const m = Math.min(r.mauToi - r.mau, n);
    if (r.chet >= 0 || m <= 0) return;
    r.mau += m;
    if (ai && ai != r) themHung(ai, m * HUNG.cuu);
    bao({k: 'hoi', r, n: m});
  };

  // ---- đường bay
  const gioCua = () => [van.gio.x, van.gio.z];
  const gioQua = q => q.ban || q.nay_ ? [0, 0] : gioCua(q.doi); // ném thẳng và còn nảy thì gió không đẩy
  const tay = r => { const o = van.mat(r); o.x -= Math.cos(r.yaw) * .28; o.z += Math.sin(r.yaw) * .28; o.y += .1; return tia(r.x, o.y, r.z, -Math.cos(r.yaw), 0, Math.sin(r.yaw), .35) < .3 ? van.mat(r) : o; };
  // thử bay: trả về các điểm trên đường và chỗ chạm đất đầu tiên {x, y, z, t}
  const thuBay = (o, v, roi, [gx, gz], duong) => {
    let {x, y, z} = o, {vx, vy, vz} = v;
    const d = .05;
    for (let t = 0; t < 5; t += d) {
      vx += gx * d; vz += gz * d; vy -= roi * d;
      const l = Math.hypot(vx, vy, vz), s = tia(x, y, z, vx / l, vy / l, vz / l, l * d, t ? 0 : .12);
      x += vx / l * s; y += vy / l * s; z += vz / l * s;
      duong?.push(x, y, z);
      if (s < l * d - 1e-6 || nen.cao(x, z) == null) return {x, y, z, t: t + d};
    }
    return {x, y, z, t: 5};
  };
  const huong = (yaw, g, v) => ({vx: Math.sin(yaw) * Math.cos(g) * v, vy: Math.sin(g) * v, vz: Math.cos(yaw) * Math.cos(g) * v});
  const nhamTha = (r, sp, luc) => huong(r.yaw, gocNem(r), vanToc(sp, luc));
  // ném sao cho rơi đúng điểm p: chọn góc thường, không tới thì góc 45 độ; xa quá tầm thì hết lực
  const nhamDiem = (r, sp, p, buGio = 1) => {
    const o = tay(r), [gx, gz] = gioCua(r.doi);
    let x = p.x, z = p.z, v = null;
    for (let i = 0; i < 2; i++) {
      const d = Math.max(.5, Math.hypot(x - o.x, z - o.z)), h = p.y - o.y;
      let g = d < 5 ? 1.35 : r.ngam ? 1.08 : .62, l = canLuc(sp, d, h, g); // sát chân thì tung thẳng lên
      if (l > 1) l = canLuc(sp, d, h, g = .85);
      const s = vanToc(sp, Math.min(1, l)), t = d / (s * Math.cos(g));
      v = {...huong(Math.atan2(x - o.x, z - o.z), g, s), t};
      x = p.x - .5 * gx * t * t * buGio;
      z = p.z - .5 * gz * t * t * buGio;
    }
    return v;
  };

  const ON = new Set(['cuoi', 'dieu']);
  /* Thả một quả. sp: số liệu (quả còn thường hay chiêu), v: vận tốc lúc rời tay, them: ghi đè */
  const tha = (r, loai, sp, v, them = {}) => {
    if (van.khach) { // qua mạng: quả thật do máy chủ thả, ở đây bay trước một quả đoán cho khỏi thấy trễ (net.js nối hai quả lại)
      if (van.im || sp.cuoi) return null;
      const o = tay(r), q = {r, doi: r.doi, loai, sp, n: sp.n, k: 1, roi: ROI, ...o, ...v, t: 0, da: new Set(), ...them, doan: true};
      q.den = q.thang || q.ban ? null : thuBay(q, q, q.roi, gioCua());
      van.qua.push(q);
      r.giat = 1;
      bao({k: 'nem', r, q});
      return q;
    }
    const o = tay(r), q = {r, doi: r.doi, loai, sp, n: sp.n, k: 1, roi: ROI, ...o, ...v, t: 0, di: 0, da: new Set(), ...them};
    if (!q.thang && !q.ban && !q.con) q.den = thuBay(q, q, q.roi, gioCua(r.doi)); // chỗ sẽ rơi: báo cho địch thấy mà tránh
    van.qua.push(q);
    const cu = van.tieng.find(p => p.r == r);
    if (!ON.has(loai)) cu ? Object.assign(cu, {x: r.x, z: r.z, t: van.t}) : van.tieng.push({r, x: r.x, z: r.z, t: van.t}); // máy ở gần lần theo, bản đồ nhỏ hiện chấm đỏ
    r.batTu = 0;
    r.lucBan = van.t;
    r.giat = 1;
    bao({k: 'nem', r, q});
    return q;
  };
  const xoay = (v, a) => ({...v, vx: v.vx * Math.cos(a) + v.vz * Math.sin(a), vz: v.vz * Math.cos(a) - v.vx * Math.sin(a)});

  const lay = r => { // lấy còn mới
    if (r.nap < 0 && r.dan < con(r).tui && song(r)) {
      r.nap = 0;
      bao({k: 'nap', r});
    }
  };
  // ném thẳng tới điểm p: nhấc tay lên vừa đủ để trong tầm thì trúng đúng tâm
  const nhamThang = (r, s, p) => {
    const o = tay(r), a = p.x - o.x, b = p.y - o.y, c = p.z - o.z, l = Math.hypot(a, b, c) || 1, t = Math.min(l, s.xa) / s.v;
    return {vx: a / l * s.v, vy: b / l * s.v + THANG.roi * t / 2, vz: c / l * s.v};
  };
  const nem = (r, luc = null) => { // luc: lực đã dồn để câu xa; không có thì ném thẳng
    const s = con(r);
    if (!song(r) || r.hoi > 0 || r.nap >= 0 || r.da || r.khien > 0 || r.choang > 0 || r.cuoi || lai(r)) return;
    if (r.dan <= 0) return lay(r);
    r.dan--;
    const xa = luc != null && s.cau;
    r.hoi = xa ? xa.nhip : s.nhip;
    const v = xa ? nhamTha(r, xa, luc) : nhamThang(r, s, r.nham || {x: r.x + Math.sin(r.yaw) * 30, y: r.y + 1.5 + Math.tan(r.pitch) * 30, z: r.z + Math.cos(r.yaw) * 30});
    const them = {...(xa ? {luc} : {ban: true, roi: THANG.roi}), to: r.sap == 'to' ? 1.5 : 1}, loai = xa ? 'cau' : 'thuong';
    const L = r.sap == 'ba' ? [-1, 0, 1] : r.dup > 0 ? [-.4, .4] : [0], goc = xa ? .13 : .05;
    for (const a of L) tha(r, loai, xa || s, a ? xoay(v, a * goc) : v, them);
    r.sap = null;
    if (!r.dan) lay(r);
  };

  // ---- chiêu
  const duoc = (r, i) => song(r) && !!chieu(r, i) && !(i == 2 ? r.hung < 100 : r.chieu[i] > 0) && !r.da && !(r.khien > 0) && !(r.choang > 0) && !r.xe && !r.cuoi;
  const laNem = c => !c.lam && !c.thang && !c.thu;
  // luc: lực đã dồn; không có thì tự ném tới chỗ tâm chỉ
  const raChieu = (r, i, luc = null) => {
    if (!duoc(r, i)) return false;
    const c = chieu(r, i);
    if (i == 2) r.hung = 0;
    else r.chieu[i] = c.hoi;
    r.da = {i, c, t: 0, luc, da: i == 2 ? .35 : luc == null ? .22 : .06};
    r.nap = -1;
    bao({k: 'da', r, c});
    return true;
  };
  const diem = r => r.nham || {x: r.x + Math.sin(r.yaw) * 20, y: r.y, z: r.z + Math.cos(r.yaw) * 20};
  const datVung = (r, x, z, v, c) => {
    const s = {...v, x, z, y: nen.cao(x, z) ?? r.y, con: v.giay, doi: r.doi, ai: r, c, hen: 0, t: 0};
    if (v.k == 'min') { // mỗi người giữ nhiều nhất ba bẫy
      const L = van.vung.filter(q => q.k == 'min' && q.ai == r);
      if (L.length > 2) van.vung.splice(van.vung.indexOf(L[0]), 1);
    }
    van.vung.push(s);
    bao({k: 'vung', s});
  };
  const LAM = {
    khien: (r, c) => { r.khien = c.giay; r.khienQua = c.qua; },
    long: (r, c) => datVung(r, r.x, r.z, c.vung, c),
    dup: (r, c) => { r.dup = c.giay; },
    quanh: (r, c) => no({x: r.x, y: r.y + .8, z: r.z}, r.doi, r, c.no, c.n, {loai: c.k, r}),
    hoiXuan: (r, c) => {
      for (const q of van.ds)
        if (q.doi == r.doi && q.chet < 0 && Math.hypot(q.x - r.x, q.z - r.z) < c.xa) {
          hoiMau(q, c.hoiMau, r);
          q.giap = Math.max(q.giap, c.giap);
          q.hang = Math.max(q.hang, c.giay);
          q.cham = q.choang = 0;
        }
    }
  };
  const raDon = r => { // hết đà: chiêu thật sự ra tay
    const {c, luc} = r.da;
    r.da = null;
    r.hoi = Math.max(r.hoi, .2);
    if (van.khach && (c.thu || c.lam && c.lam != 'khien' && c.lam != 'dup')); // việc của máy chủ
    else if (c.thu) thu.goi(r, c);
    else if (c.lam) LAM[c.lam](r, c);
    else if (c.thang) {
      const o = tay(r), p = r.nham, a = p ? p.x - o.x : Math.sin(r.yaw), b = p ? p.y - o.y : Math.tan(r.pitch), d = p ? p.z - o.z : Math.cos(r.yaw), l = Math.hypot(a, b, d) || 1;
      tha(r, c.k, c, {vx: a / l * c.thang, vy: b / l * c.thang, vz: d / l * c.thang}, {roi: 0, thang: true});
    } else {
      const v = luc == null ? nhamDiem(r, c, diem(r), r.may ? r.nao.buGio ?? 1 : 1) : nhamTha(r, c, luc), n = c.so || 1;
      for (let i = 0; i < n; i++) {
        const q = tha(r, c.k, c, n > 1 ? xoay(v, (i - (n - 1) / 2) * c.xoe) : v, {luc: luc ?? .5});
        if (c.cuoi && q) r.cuoi = q;
      }
    }
    bao({k: 'chieu', r, c});
  };
  const dungDo = r => { // dùng món đồ nghề đang mang
    const k = r.do, c = DO[k];
    if (!k || !song(r) || r.da || r.xe || r.cuoi || r.choang > 0) return false;
    if (k == 'banh' && r.mau >= r.mauToi) return false;
    r.do = null;
    if (van.khach) { if (k == 'ba' || k == 'to') r.sap = k; }
    else if (k == 'banh') hoiMau(r, c.mau);
    else if (k == 'long') datVung(r, r.x, r.z, c.vung, c);
    else if (k == 'dieu') r.cuoi = tha(r, 'dieu', c, nhamDiem(r, c, diem(r)));
    else r.sap = k;
    bao({k: 'dungdo', r, do: k});
    return true;
  };

  // ---- trúng đòn
  const dinh = r => r.cham > 0 || r.choang > 0;
  // trừ máu một người, kèm đòn nối, hứng; tên đòn để ghi lên bảng tin
  const danh = (r, st, ai, n, them = {}) => {
    const noi = dinh(r) && !them.ri, m = st * nhe(ai, r) * (n == con(ai).n ? 1 : DON_CHIEU) * (noi ? NOI : 1) * (r.khien > 0 ? .5 : 1), cu = r.mau + r.giap;
    van.dau(r, m, ai, {sung: n, dau: noi, ...them});
    const mat = Math.max(0, cu - r.mau - r.giap);
    themHung(ai, mat * HUNG.danh * (n == chieu(ai, 2).n ? HUNG.thu : 1));
    themHung(r, mat * HUNG.chiu);
  };
  const hat = (r, x, z, day) => {
    if (r.chet >= 0 || r.xe || r.cuoi) return;
    const a = r.x - x, b = r.z - z, l = Math.hypot(a, b) || 1;
    r.vx += a / l * day; r.vz += b / l * day;
    if (r.h <= 0) { r.vy = 2 + day * .18; r.h = .001; }
  };
  // vừa hết choáng thì một lúc sau mới choáng lại được, để không ai bị giữ chân mãi
  const lamChoang = (r, n) => { if (r.xe || van.t < (r.hetChoang || 0)) return; r.choang = n; r.hetChoang = van.t + n + 1.6; r.da = null; r.luc = 0; r.cam = -1; bao({k: 'choang', r}); };
  // Nổ tại (x, y, z): mọi địch trong vòng đều dính, càng gần tâm càng đau; `hoi` thì hồi cho đồng đội. thang: người bị trúng ngay vào thân
  const no = (p, doi, ai, s, n, {k = 1, to = 1, truc = null, loai = 'thuong', r: bo} = {}) => {
    const R = s.r * to, so = [];
    bao({k: 'bung', x: p.x, y: p.y, z: p.z, r: R, doi, ai, loai, s});
    for (const e of van.xe) {
      const d = Math.hypot(e.x - p.x, e.z - p.z) - 1;
      if (d < R && e.chet < 0 && !e.ghe.some(q => q && q.doi == doi)) { xe.hong(e, s.st * k * DAN_XE * (1 - .5 * Math.max(0, d) / R), ai); bao({k: 'trungxe', r: ai, c: e}); }
    }
    thu.trungNo(p, R, doi, s.st * k);
    for (const r of van.ds) {
      if (r.chet >= 0 || r == bo) continue;
      const o = van.nguc(r), d = r == truc ? 0 : Math.max(0, Math.hypot(o.x - p.x, (o.y - p.y) * .6, o.z - p.z) - .35);
      if (d >= R) continue;
      if (r.doi == doi) { if (s.hoi) hoiMau(r, s.hoi, ai); continue; }
      const thay = r == truc || khu.thay({x: p.x, y: p.y + .5, z: p.z}, o), st = s.st * k * (1 - (1 - MEP) * Math.max(0, d / R - LOI) / (1 - LOI)) * (r == truc ? TRUNG_NGUOI : 1) * (thay ? 1 : KHUAT) * (r.xe ? .5 : 1);
      if (r.batTu > 0) continue;
      danh(r, st, ai, n);
      so.push(r);
      if (!thay || r.chet >= 0) continue;
      if (s.khoa) for (const i of [0, 1]) r.chieu[i] = Math.min(chieu(r, i).hoi + s.khoa, r.chieu[i] + s.khoa);
      if (s.cham) r.cham = Math.max(r.cham, s.cham);
      if (s.choang) lamChoang(r, s.choang);
      if (s.day) hat(r, p.x, p.z, s.day);
    }
    if (so.length > 1) bao({k: 'nhom', ai, so: so.length}); // trúng nhiều người một lúc
    return so.length;
  };
  // quả còn tới nơi: nổ, để lại vùng, trút mưa
  const toi = (q, truc) => {
    const c = q.sp, lau = 1 + BAY_LAU * Math.min(1, q.t / BAY_DAY);
    if (q.r.cuoi == q) return ha(q);
    const s = c.no || (c.r ? c : null), g = nen.cao(q.x, q.z);
    if (s) no(q, q.doi, q.r, s, q.loai == 'tra' ? 'Khiên Sen' : q.n, {k: q.k * lau, to: q.to, truc, loai: q.loai});
    if (c.vung) datVung(q.r, q.x, q.z, c.vung, c);
    bao({k: 'cham', q, r: truc});
  };
  const ha = q => { // người cưỡi còn đáp xuống
    const {r} = q, p = khu.cho(q.x, q.z);
    r.cuoi = null;
    if (r.chet >= 0) return;
    Object.assign(r, {x: p.x, z: p.z, y: nen.cao(p.x, p.z) ?? r.y, h: 0, vy: 0, vx: 0, vz: 0});
    bao({k: 'dap', r});
    if (q.sp.no) no({x: r.x, y: r.y + .6, z: r.z}, r.doi, r, q.sp.no, q.n, {loai: q.loai, r});
    if (q.sp.vung) datVung(r, r.x, r.z, q.sp.vung, q.sp);
  };

  const thu = linhThu({khu, van, danh, no, hat, hoiMau, choang: lamChoang, bao});
  // còn bay qua gần người đang giơ tay thì bị bắt
  const ganNhat = (q, l, a, b, c, p) => { const s = kep((p.x - q.x) * a + (p.y - q.y) * b + (p.z - q.z) * c, 0, l); return Math.hypot(q.x + a * s - p.x, q.y + b * s - p.y, q.z + c * s - p.z); };
  const chamKhien = (q, l, a, b, c) => {
    for (const r of van.ds) {
      if (!(r.khien > 0) || r.chet >= 0 || r.doi == q.doi || q.r.cuoi == q) continue;
      const p = {x: r.x + Math.sin(r.yaw) * .7, y: r.y + r.h + 1.05, z: r.z + Math.cos(r.yaw) * .7};
      if (a * Math.sin(r.yaw) + c * Math.cos(r.yaw) > -.1 || ganNhat(q, l, a, b, c, p) > 1.5) continue; // từ sau lưng thì không đỡ được
      const v = nhamDiem({...r, ngam: false}, {v: 44}, van.nguc(q.r));
      Object.assign(q, {...p, vx: v.vx, vy: v.vy, vz: v.vz, roi: ROI, thang: false, ban: false, r, doi: r.doi, loai: 'tra', t: 0, nay_: 99, sp: q.sp.no || q.sp.r ? q.sp : {...q.sp, no: {st: q.sp.st || 30, r: 3.5}}});
      q.da.clear();
      q.den = thuBay(q, q, q.roi, gioCua(r.doi));
      if (--r.khienQua <= 0) r.khien = 0;
      bao({k: 'do', r, q, het: r.khien <= 0});
      return true;
    }
    return false;
  };
  // lọng che: còn của địch từ ngoài bay vào thì rơi mất
  const chamLong = (q, x, y, z) => q.r.cuoi != q && van.vung.find(s => s.k == 'long' && s.doi != q.doi && Math.hypot(x - s.x, y - s.y, z - s.z) < s.r && Math.hypot(q.x - s.x, q.y - s.y, q.z - s.z) >= s.r);
  // lọt vòng trên cây còn
  const lotVong = (q, l, a, b, c) => {
    for (const k of van.cot) {
      if (k.hoi > 0 || van.t < COT.mo || q.r.cuoi == q || q.r.chet >= 0 && q.r.daChuoc || ganNhat(q, l, a, b, c, k) > COT.r) continue;
      k.hoi = COT.hoi;
      themHung(q.r, HUNG.vong);
      for (const r of van.ds) if (r.doi == q.doi && r.chet < 0) { hoiMau(r, COT.mau); if (r != q.r) themHung(r, HUNG.dong); }
      const ve = van.ds.filter(r => r.doi == q.doi && r.chet > 1 && !r.daChuoc).sort((a, b) => b.chet - a.chet)[0];
      if (ve) van.chuoc(ve, k);
      bao({k: 'vong', r: q.r, cot: k, ve});
    }
  };
  // Còn Dội: nảy rồi bẻ về phía địch gần nhất đang lộ ra
  const nay = q => {
    const c = q.sp;
    q.nay_ = (q.nay_ || 0) + 1;
    no(q, q.doi, q.r, c.no, c.n, {loai: q.loai});
    if (q.nay_ > c.nay) return false;
    const chan = (a, b) => tia(q.x, q.y, q.z, a, 0, b, .75) < .7;
    if (chan(Math.sign(q.vx) || 1, 0)) q.vx = -q.vx;
    if (chan(0, Math.sign(q.vz) || 1)) q.vz = -q.vz;
    q.y += .25;
    let tot = null, gan = c.tim;
    for (const r of van.ds) {
      if (r.chet >= 0 || r.doi == q.doi) continue;
      const d = Math.hypot(r.x - q.x, r.z - q.z);
      if (d < gan) { gan = d; tot = r; }
    }
    const t = c.giay || .75;
    q.vy = ROI * t / 2;
    if (tot) { q.vx = (tot.x - q.x) / t; q.vz = (tot.z - q.z) / t; }
    else { const k = c.tien ? c.tien / (Math.hypot(q.vx, q.vz) || 1) : .5; q.vx *= k; q.vz *= k; }
    q.den = thuBay(q, q, q.roi, [0, 0]);
    q.den.t += q.t;
    bao({k: 'nay', q});
    return true;
  };

  // một quả còn bay một nhịp; trả về true nếu hết
  const bay = (q, dt) => {
    q.t += dt;
    if (!q.thang) {
      const [gx, gz] = gioQua(q);
      q.vx += gx * dt; q.vz += gz * dt; q.vy -= q.roi * dt;
    }
    if (q.t > (q.thang ? 1.3 : 7)) { if (q.r.cuoi == q) ha(q); return true; }
    const v = Math.hypot(q.vx, q.vy, q.vz) || 1, a = q.vx / v, b = q.vy / v, c = q.vz / v, l = v * dt;
    if (chamKhien(q, l, a, b, c)) return false;
    lotVong(q, l, a, b, c);
    const xa = Math.min(l, tia(q.x, q.y, q.z, a, b, c, l + .1, q.t <= dt * 1.5 ? .12 : 0)), long = chamLong(q, q.x + a * xa, q.y + b * xa, q.z + c * xa);
    if (long) {
      q.x += a * xa; q.y += b * xa; q.z += c * xa;
      bao({k: 'chan', q, s: long});
      return true;
    }
    const n = q.r.cuoi == q ? null : van.trungAi(q, a, b, c, xa, q.r, q.ban ? THANG.to * q.to ** 2 : TO_CON);
    if (q.ban) { // ném thẳng: trúng ai thì chỉ người đó đau, càng xa càng nhẹ
      const s = n ? n.s : xa, st = q.sp.st * q.to * (1 - (1 - THANG.cuoi) * kep((q.di + s - THANG.gan) / (q.sp.xa - THANG.gan), 0, 1));
      q.di += s;
      if (thu.trungTia(q, a, b, c, s, q.doi, st)) { bao({k: 'cham', q}); return true; }
      q.x += a * s; q.y += b * s; q.z += c * s;
      if (n?.r) {
        if (!(n.r.batTu > 0)) { danh(n.r, st, q.r, q.n); if (q.sp.cham && n.r.chet < 0) n.r.cham = Math.max(n.r.cham, q.sp.cham); }
        bao({k: 'cham', q, r: n.r});
        return true;
      }
      if (n?.xe) { bao({k: 'trungxe', r: q.r, c: n.xe}); xe.hong(n.xe, st * DAN_XE, q.r); }
      if (!n && xa >= l - 1e-6) return nen.cao(q.x, q.z) == null;
      bao({k: 'cham', q});
      return true;
    }
    if (n?.xe) {
      q.x += a * n.s; q.y += b * n.s; q.z += c * n.s;
      if (q.thang) { bao({k: 'trungxe', r: q.r, c: n.xe}); xe.hong(n.xe, q.sp.st * DAN_XE, q.r); bao({k: 'cham', q}); }
      else toi(q);
      return true;
    }
    if (n?.r && !q.da.has(n.r)) {
      const r = n.r;
      q.da.add(r);
      Object.assign(q, {x: q.x + a * n.s, y: q.y + b * n.s, z: q.z + c * n.s});
      if (!q.thang) {
        if (q.sp.nay && nay(q)) return false;
        if (!q.sp.nay) toi(q, r);
        return true;
      }
      bao({k: 'cham', q, r});
      danh(r, q.sp.st, q.r, q.n);
      hat(r, q.x - a * 2, q.z - c * 2, 8);
      return false;
    }
    q.x += a * xa; q.y += b * xa; q.z += c * xa;
    if (q.r.cuoi == q && q.r.chet < 0) { // người bay theo còn
      const {r} = q, g = nen.cao(q.x, q.z);
      if (g != null) Object.assign(r, {x: q.x, z: q.z, y: g, h: Math.max(0, q.y - g - .8), vy: 0, vx: q.vx, vz: q.vz});
    }
    if (xa < l - 1e-6) {
      q.x -= a * .1; q.y -= b * .1; q.z -= c * .1;
      if (q.sp.nay && q.loai != 'tra') return !nay(q);
      if (q.thang) bao({k: 'cham', q});
      else toi(q);
      return true;
    }
    if (nen.cao(q.x, q.z) != null) return false;
    if (q.r.cuoi == q) ha(q);
    return true;
  };

  // một vùng còn hiệu lực một nhịp; trả về true nếu hết
  const nhipVung = (s, dt) => {
    s.t += dt;
    s.con -= dt;
    const dich = r => r.chet < 0 && r.doi != s.doi && !(r.batTu > 0) && !r.cuoi && r.h < 1.5 && trong(s, r.x, r.z);
    if (s.k == 'min') {
      if (s.t > .8 && van.ds.some(dich)) { no({x: s.x, y: s.y + .4, z: s.z}, s.doi, s.ai, s.cuoi, s.c.n, {loai: 'min'}); return true; }
      return s.con <= 0;
    }
    const nhip = (s.hen -= dt) <= 0; // sát thương tính nửa giây một lần cho số khỏi nhảy liên tục
    if (nhip) s.hen += .5;
    for (const r of van.ds) {
      if (r.doi == s.doi) { if (s.mau && r.chet < 0 && nhip && trong(s, r.x, r.z)) hoiMau(r, s.mau * .5, s.ai); continue; }
      if (!dich(r)) continue;
      if (s.k == 'bun') r.cham = Math.max(r.cham, .25);
      if (s.st && nhip) danh(r, s.st * .5, s.ai, s.c.n, {ri: true});
    }
    if (s.con > 0) return false;
    if (s.cuoi) no({x: s.x, y: s.y + .6, z: s.z}, s.doi, s.ai, s.cuoi, s.c.n, {loai: s.k});
    return true;
  };

  const doiGio = () => { // gió mới, không ai gọi
    const cap = Math.floor(Math.random() * (GIO.cap + 1)), g = Math.random() * 6.283;
    van.gio = {x: Math.sin(g) * cap * GIO.moi, z: Math.cos(g) * cap * GIO.moi, cap, con: GIO.doi};
    bao({k: 'doigio'});
  };

  // Giữ và thả. r.bop: đang giữ nút ném, r.giu: đang giữ nút chiêu thứ mấy (-1: không), r.lucMuon: dồn tới chừng ấy thì tự thả, r.cau: kiểu ném đang chọn là câu xa
  const nhipTay = (r, dt) => {
    const giuChieu = r.giu >= 0, muon = giuChieu ? r.giu : r.bop ? THUONG : -1;
    if (muon < 0) r.boThoi = false;
    if (giuChieu && r.cam == THUONG) r.cam = -1; // đang lấy lực câu xa mà bấm chiêu thì chuyển sang chiêu
    if (r.cam < 0) {
      r.luc = 0;
      if (muon < 0 || r.boThoi) return;
      if (muon != THUONG) {
        const c = chieu(r, muon);
        if (!duoc(r, muon)) return;
        if (!laNem(c)) { raChieu(r, muon); r.boThoi = true; return; }
      } else {
        if (!r.cau) return nem(r); // ném thẳng không lấy lực: giữ nút là ném liên tục
        if (r.hoi > 0 || r.nap >= 0 || r.da || r.khien > 0 || r.choang > 0 || r.cuoi || lai(r)) return;
        if (r.dan <= 0) return lay(r);
      }
      r.cam = muon;
      r.giuLau = 0;
    }
    r.giuLau += dt;
    r.luc = Math.min(1, r.luc + dt / TU_LUC);
    const thoi = muon != r.cam, du = r.lucMuon != null && r.luc >= r.lucMuon && !thoi;
    if (!thoi && !du) return;
    const i = r.cam, l = du ? r.lucMuon : r.luc;
    r.cam = -1;
    r.lucTruoc = l; // thanh lực để lại vạch này cho lần sau canh theo
    if (i == THUONG) nem(r, l);
    else raChieu(r, i, r.giuLau < .18 && thoi ? null : l);
    r.luc = 0;
  };

  // quả đoán trước của mình bay một nhịp; chạm gì thì nằm lại đó, chờ tin máy chủ
  const bayDoan = (q, dt) => {
    q.t += dt;
    if (q.dung) return;
    if (!q.thang) {
      const [gx, gz] = gioQua(q);
      q.vx += gx * dt; q.vz += gz * dt; q.vy -= q.roi * dt;
    }
    const v = Math.hypot(q.vx, q.vy, q.vz) || 1, a = q.vx / v, b = q.vy / v, c = q.vz / v, l = v * dt, xa = Math.min(l, tia(q.x, q.y, q.z, a, b, c, l + .1, q.t <= dt * 1.5 ? .12 : 0)), n = q.thang ? null : van.trungAi(q, a, b, c, xa, q.r, q.ban ? THANG.to : TO_CON), s = n ? n.s : xa;
    q.x += a * s; q.y += b * s; q.z += c * s;
    q.dung = s < l - 1e-6 || nen.cao(q.x, q.z) == null;
  };

  return {
    bayDoan, nem, nhamThang, lay, raChieu, duoc, dungDo, doiGio, datVung, no, hoiMau, themHung, nhamDiem, chieu, con, laNem, gioCua,
    dayTui(r) { r.dan = con(r).tui; r.nap = -1; r.chieu[0] = r.chieu[1] = 0; r.do ??= Object.keys(DO)[Math.random() * 5 | 0]; }, // nhặt thùng: túi đầy, chiêu thường hồi hết, thêm một món đồ nghề
    // đường còn sẽ bay nếu thả bây giờ; gio: có tính gió không. Trả về {duong, den, r: nửa bề rộng vùng trúng} hoặc null
    xemTruoc(r, gio = true) {
      if (r.cam < 0 || r.chet >= 0) return null;
      const sp = quaCau(r, r.cam), duong = [], o = tay(r);
      const den = thuBay(o, nhamTha(r, sp, r.luc), ROI, gio ? gioCua(r.doi) : [0, 0], duong);
      const lot = van.t >= COT.mo && van.cot.some(k => { // có lọt vòng cây còn không
        if (k.hoi > 0) return false;
        for (let i = 3; i < duong.length; i += 3) {
          const a = duong[i] - duong[i - 3], b = duong[i + 1] - duong[i - 2], c = duong[i + 2] - duong[i - 1], l = Math.hypot(a, b, c) || 1;
          if (ganNhat({x: duong[i - 3], y: duong[i - 2], z: duong[i - 1]}, l, a / l, b / l, c / l, k) < COT.r) return true;
        }
      });
      return {duong, den, lot, r: (sp.no?.r ?? sp.vung?.r ?? sp.r ?? 1) * (r.cam == THUONG && r.sap == 'to' ? 1.5 : 1)};
    },
    // lực vừa đủ để rơi tới điểm p theo góc đang ngắm, cho máy và cho người bật "tự thả"
    lucToi(r, p, i = THUONG) { const o = tay(r), sp = quaCau(r, i); return canLuc(sp, Math.max(.5, Math.hypot(p.x - o.x, p.z - o.z)), p.y - o.y, gocNem(r)); },
    bayMat(r, p, luc, i = THUONG) { const o = tay(r), sp = quaCau(r, i); return Math.hypot(p.x - o.x, p.z - o.z) / (vanToc(sp, Math.min(1, luc)) * Math.cos(gocNem(r))); },
    nhipNguoi(r, dt) {
      for (const k of ['khien', 'cham', 'choang', 'dup', 'hang']) r[k] = Math.max(0, r[k] - dt);
      r.hoi -= dt;
      van.khach ? r.hung = Math.min(100, r.hung + HUNG.tu * dt) : themHung(r, HUNG.tu * dt); // qua mạng thì máy chủ báo lúc đầy
      r.giat = Math.max(0, r.giat - dt * 3.2);
      r.chieu[0] = Math.max(0, r.chieu[0] - dt);
      r.chieu[1] = Math.max(0, r.chieu[1] - dt);
      const s = con(r);
      if (r.nap >= 0 && (r.nap += dt / s.nap) >= 1) {
        r.nap = -1;
        r.dan = s.tui;
        bao({k: 'napxong', r});
      }
      if (r.da && r.xe) r.da = null;
      if (r.da && (r.da.t += dt) >= r.da.da) raDon(r);
      nhipTay(r, dt);
    },
    nhip(dt) {
      for (let i = van.qua.length; i--;)
        if (bay(van.qua[i], dt)) van.qua.splice(i, 1);
      for (let i = van.vung.length; i--;)
        if (nhipVung(van.vung[i], dt)) van.vung.splice(i, 1);
      thu.nhip(dt);
      for (const k of van.cot) k.hoi = Math.max(0, k.hoi - dt);
      if ((van.gio.con -= dt) <= 0) doiGio();
    }
  };
}
