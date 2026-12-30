// Thử chơi chung: mở máy chủ, cho nhiều người máy nối vào qua mạng thật rồi đua trọn một trận.
//   node tools/tests/online.mjs [số người = 8] [trễ mạng một chiều, ms = 0] [rung thêm, ms = 0] [máy Đội Rồng = 0] [máy Đội Tiên = 0]
// Hỏng nếu có người không vào được, trận không kết thúc, vị trí tính lại không khớp, hoặc máy chủ chạy không kịp.
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {goiPhim, moViTri, NHAY, PHAI, SO_NGUOI, TRAI} from '../../src/network/protocol.js';

const [SO = SO_NGUOI, TRE = 0, RUNG = 0, MAY0 = 0, MAY1 = 0] = process.argv.slice(2).map(Number);
const DUA = SO + MAY0 + MAY1; // số người chạy phải có trong trận
const CONG = 18000 + process.pid % 2000;
const cho = ms => new Promise(r => setTimeout(r, ms));
const mc = spawn(process.execPath, [fileURLToPath(new URL('../../server/index.mjs', import.meta.url))], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise((ok, hong) => { mc.stdout.once('data', ok); mc.once('exit', () => hong(Error('máy chủ không mở được'))); });

// Trễ và rung nhưng vẫn giữ đúng thứ tự, như TCP
const tre = () => {
  const hang = [];
  return f => {
    if (!TRE && !RUNG) return f();
    hang.push(f);
    setTimeout(() => hang.shift()(), TRE + Math.random() * RUNG);
  };
};

const loi = [];
let byteVe = 0, byteDi = 0;
class NguoiMay {
  constructor(i) {
    this.i = i;
    this.nhip = 0;
    this.som = [];
    this.goi = 0;
    this.tin = 0;
    this.xong = new Promise(r => { this.khiXong = r; });
    const vao = tre(), ra = tre();
    const w = this.w = new WebSocket(`ws://localhost:${CONG}/noi`);
    w.binaryType = 'arraybuffer';
    this.gui = x => { const d = x instanceof ArrayBuffer ? x : JSON.stringify(x); byteDi += d.byteLength ?? d.length; ra(() => { if (w.readyState === 1) w.send(d); }); };
    w.onopen = () => this.gui({k: 'vao', canh: 1, ten: 'Người ' + i, anh: ['trung-trac', 'son-tinh', 'lac-long-quan'][i % 3]});
    w.onmessage = e => { byteVe += e.data.byteLength ?? Buffer.byteLength(e.data); vao(() => this.nhan(e.data)); };
  }
  nhan(d) {
    if (typeof d == 'string') {
      const x = JSON.parse(d);
      if (x.k === 'chao') { this.id = x.id; this.gui({k: 'vaophong'}); }
      else if (x.k === 'phong') { this.p = x; this.ghe = x.ghe.findIndex(g => g?.id === this.id); }
      else if (x.k === 'loi') this.day = true;
      else if (x.k === 'tran') { this.tran = x; this.ke = performance.now(); this.hen = setInterval(() => { for (; this.ke <= performance.now(); this.ke += 20) this.lai(); }, 5); }
      else if (x.k === 'tin') this.tin += x.d.length;
      else if (x.k === 'kq') { clearInterval(this.hen); this.kq = x; this.khiXong(); }
      return;
    }
    if (new Uint8Array(d, 0, 1)[0] !== 2) return; // vị trí mọi người trong xã
    const g = moViTri(d);
    if (g.nguoi.length !== DUA) loi.push(`gói vị trí có ${g.nguoi.length} người, phải là ${DUA}`);
    this.goi++;
    if (this.goi > 40) this.som.push(g.som);
    if (g.nguoi.some(r => !Number.isFinite(r.m + r.t + r.v))) loi.push('toạ độ hỏng');
    if (this.nhip < g.nhip + 1 || this.nhip > g.nhip + 60) this.nhip = g.nhip + 3 + Math.ceil((2 * TRE + RUNG) / 20);
    this.g = g;
  }
  lai() {
    if (!this.g) return;
    const t = this.nhip / 50;
    // lượn qua lại, thỉnh thoảng nhảy, ra chiêu
    this.nhip++;
    const k = Math.sin(t * 1.3 + this.i * 2) > .3 ? TRAI : Math.sin(t * 1.3 + this.i * 2) < -.3 ? PHAI : 0;
    this.gui(goiPhim(this.nhip, [k | (this.nhip % 70 === this.i * 5 ? NHAY : 0)]));
    if (this.nhip % 150 === this.i) this.gui({k: 't', i: (this.nhip / 150 | 0) % 3});
  }
}

const L = Array.from({length: SO}, (_, i) => new NguoiMay(i));
let thua;
try {
  await cho(800 + 3 * (TRE + RUNG));
  const ghe = new Set(L.map(p => p.ghe));
  if (ghe.size !== SO || ghe.has(undefined) || ghe.has(-1)) loi.push(`chỉ ${ghe.size}/${SO} người có ghế`);
  if (SO === SO_NGUOI) {
    thua = new NguoiMay(99);
    await cho(300 + 3 * (TRE + RUNG));
    if (!thua.day) loi.push('người thừa không bị từ chối');
    thua.w.close();
  }
  const chu = L.find(p => p.id === p.p?.chu);
  if (!chu) throw Error('phòng không có chủ');
  // không ai trùng anh hùng: người vào sau mà trùng thì được đổi, đòi lấy anh hùng của người khác thì bị từ chối
  const trungAnh = () => { const A = chu.p.ghe.filter(Boolean).map(g => g.anh); return new Set(A).size !== A.length; };
  if (trungAnh()) loi.push('hai người trùng anh hùng');
  if (SO > 1) {
    const k = L.find(p => p !== chu), cua = p => p.p.ghe.find(g => g?.id === p.id).anh, cu = cua(k);
    k.gui({k: 'nv', ten: 'Người ' + k.i, anh: cua(chu)});
    await cho(200 + 3 * (TRE + RUNG));
    if (cua(k) !== cu || trungAnh()) loi.push('giành được anh hùng người khác đã chọn');
  }
  if (SO > 1) { // người không phải chủ thì không đổi được gì, chưa ai sẵn sàng thì chưa chạy
    const k = L.find(p => p !== chu);
    k.gui({k: 'man', man: 3});
    k.gui({k: 'bd'});
    chu.gui({k: 'bd'});
    await cho(300 + 3 * (TRE + RUNG));
    if (k.p.man !== 1 || k.p.pha !== 'cho') loi.push(`luật chủ phòng sai: bản đồ ${k.p.man}, ${k.p.pha}`);
  }
  if (MAY0) chu.gui({k: 'may', d: 0, n: MAY0});
  if (MAY1) chu.gui({k: 'may', d: 1, n: MAY1});
  L.forEach(p => p.gui({k: 'san', v: true}));
  await cho(200 + 3 * (TRE + RUNG));
  chu.gui({k: 'bd'});
  const t0 = performance.now(), b0 = byteVe, d0 = byteDi;
  const het = await Promise.race([Promise.all(L.map(p => p.xong)).then(() => 1), cho(330000).then(() => 0)]);
  const giay = (performance.now() - t0) / 1000;
  if (!het) loi.push('trận không kết thúc');
  else {
    const kq = L[0].kq;
    if (kq.hang.length !== DUA || SO === SO_NGUOI && kq.diem[0] + kq.diem[1] !== SO * (SO + 1) / 2 || kq.hang.filter(h => !h.nguoi).length !== MAY0 + MAY1) loi.push('kết quả sai: ' + JSON.stringify(kq.diem));
    if (new Set(kq.hang.map(h => h.anh)).size !== DUA) loi.push('trong trận có hai người trùng anh hùng');
    if (L.some(p => JSON.stringify(p.kq) !== JSON.stringify(kq))) loi.push('mỗi người nhận một kết quả khác nhau');
    console.log(`Điểm ${kq.diem.join('–')}; về đích ${kq.hang.filter(h => h.xong).length}/${DUA}; nhất: ${kq.hang[0].ten} ${kq.hang[0].xong}s; dính bẫy trung bình ${(kq.hang.reduce((a, h) => a + h.dinh, 0) / DUA).toFixed(1)}`);
  }
  const som = L.flatMap(p => p.som).sort((a, b) => a - b), tt = await (await fetch(`http://localhost:${CONG}/status`)).json();
  console.log(`Trận ${giay.toFixed(0)}s; mỗi người nhận ${((byteVe - b0) / giay / SO / 1024).toFixed(1)} KB/s, gửi ${((byteDi - d0) / giay / SO / 1024).toFixed(1)} KB/s; phím tới sớm ít nhất ${som[Math.floor(som.length * .02)]} nhịp; tin riêng ${L.reduce((a, p) => a + p.tin, 0)}`);
  console.log(`Máy chủ: ${tt.msMoiNhip} ms mỗi nhịp (được phép 20), trễ nhất ${tt.treNhatMs} ms, RAM ${tt.ramMB} MB`);
  if (tt.msMoiNhip > 5) loi.push('máy chủ tính quá chậm');
} finally {
  L.forEach(p => p.w.close());
  mc.kill();
}
console.log(loi.length ? 'HỎNG: ' + [...new Set(loi)].join('; ') : 'Đạt');
process.exit(loi.length ? 1 : 0);
