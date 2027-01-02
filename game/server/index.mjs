// Máy chủ chơi online: phát trang game, tài khoản (account/), chat và danh sách online (social.js), xã chung (world.js),
// sáu phòng đua (race-lobby.js), bốn phòng Shoot và bốn phòng Loạn 12 Linh Thú (shooter-lobby.js).
//   node server/index.mjs            mở ở cổng 8090
//   PORT=9000 node server/index.mjs  mở ở cổng khác
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {DT} from '../src/network/protocol.js';
import {TaiKhoan} from './account/account.mjs';
import {cungTrang, duongTaiKhoan, mangCua, maPhien, taiKhoanCua} from './account/routes.mjs';
import {duongQuanTri} from './account/admin.mjs';
import {moKho} from './account/store.mjs';
import {khoTep} from './files.mjs';
import {CongTac, LA_GOI} from './switches.mjs';
import {nhacLienHe, TRANG_THAI, trangThamQuan} from './tour-page.mjs';
import {SanhDua} from './race-lobby.js';
import {XaHoi} from './social.js';
import {TheGioi} from './world.js';
import {dungKhu} from './shooter-map.js';
import {SanhBan} from './shooter-lobby.js';
import {PhongThu} from './spirit-room.js';
import {MA_PHONG as MA_THU, PB_CON} from '../src/nem-con/net-protocol.js';
import {batTay} from './ws.mjs';

// game/.env (không lên git): địa chỉ kho Postgres, tên người quản trị. Biến đã có sẵn thì giữ nguyên
try { process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url))); } catch (e) { if (e.code !== 'ENOENT') throw e; }

// Bản công khai an toàn (docs/PUBLIC-TOUR.md): máy chủ khác hẳn, chỉ phát trang tham quan. Dừng ở đây, mọi thứ bên dưới không được mở:
// không kho tài khoản, không chat, không phòng chơi, không đường dây /noi.
if (!['', '0'].includes(process.env.CHI_THAM_QUAN?.trim() ?? '')) {
  await import('./tour.mjs');
  await new Promise(() => {});
}

const CONG = +(process.env.PORT || 8090);
const TRANG = fileURLToPath(new URL('./public/index.html', import.meta.url));
const NOI_TOI_DA = +(process.env.NOI_TOI_DA || 700); // số đường dây; mỗi người hai đường: kênh chung và chỗ đang chơi
const NOI_MOT_MANG = +(process.env.NOI_MOT_MANG || 200); // từ một địa chỉ mạng; cả trường học có thể chung một địa chỉ
const TIN_MOI_GIAY = 120;

if (!fs.existsSync(TRANG)) {
  console.error('Chưa dựng trang chơi chung. Chạy: npm run build');
  process.exit(1);
}
const phat = khoTep(TRANG, {rieng: LA_GOI}), thamQuan = trangThamQuan(phat);

const TK = await new TaiKhoan(await moKho().catch(e => { console.error('Không mở được kho tài khoản:', e.message); process.exit(1); })).mo();
const ct = await new CongTac(TK.kho).mo();
const tg = new TheGioi({TK}), sd = new SanhDua({TK});
const khuBan = dungKhu(), sb = khuBan && new SanhBan({ban: khuBan}), st = khuBan && new SanhBan({ban: khuBan, Phong: PhongThu, cacMa: MA_THU, pb: PB_CON});
if (!sb) console.warn('Trang này không có xã dựng sẵn nên không mở phòng bắn súng. Chạy: npm run bake');
const xh = new XaHoi({cham: (q, o) => TK.cham(q, o), tat: () => ct.tat, sanh: {dua: sd, ...(sb && {ban: sb, con: st})}});
TK.khiDoi = () => { xh.doi = true; };
const noiDang = new Set();
const cat = (q, ma) => { for (const n of [...noiDang]) if (n.tk === q && (ma === null || n.ma === ma)) n.dong(4002); }; // vừa đăng xuất hoặc xóa tài khoản
const traTk = duongTaiKhoan(TK, cat, () => ct.tq), traQt = duongQuanTri(TK, xh, cat, ct);
// Người quản trị vừa đổi công tắc: trang vỏ ghi sẵn trò nào đang tắt, ai đang ở chỗ vừa tắt thì bị đưa ra ngay
const ghiVo = () => phat.thayVo(t => {
  if (!t.includes('/*TAT*/[]')) throw Error('Trang đã dựng không có chỗ ghi trò đang tắt. Chạy: npm run build');
  return t.replace('/*TAT*/[]', JSON.stringify(ct.tat));
});
ghiVo();
ct.khiDoi = () => {
  ghiVo();
  if (ct.tq) nhacLienHe();
  for (const n of [...noiDang]) if (ct.tq || n.tro && !ct.dangMo(n.tro)) n.dong(4004);
  xh.baoTat();
};
if (ct.tq) nhacLienHe();
const do_ = {ms: 0, nhip: 0, tre: 0}, doBan = {ms: 0, nhip: 0, tre: 0}, doThu = {ms: 0, nhip: 0, tre: 0};

// phần trăm một nhân máy đã dùng kể từ lần hỏi trước
let cpuCu = process.cpuUsage(), cpuLuc = performance.now();
const phanTram = () => {
  const d = process.cpuUsage(cpuCu), nay = performance.now(), k = (d.user + d.system) / 10 / (nay - cpuLuc);
  cpuCu = process.cpuUsage();
  cpuLuc = nay;
  return k;
};

const tinhTrang = (s, d) => s && {tim: s.tim.length, phong: s.phong.map(p => ({ma: p.ma, so: p.nguoi.length, pha: p.pha})), msMoiNhip: +(d.nhip ? d.ms / d.nhip : 0).toFixed(3), treNhatMs: Math.round(d.tre)};

const may = http.createServer((req, res) => {
  const duong = (req.url || '/').split('?')[0];
  if (traTk(req, res, duong) || traQt(req, res, duong)) return;
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  if (ct.tq) {
    if (duong === '/status') res.writeHead(200, {'content-type': 'application/json', 'cache-control': 'no-store'}).end(TRANG_THAI);
    else thamQuan.tra(req, res, duong);
    return;
  }
  if (ct.chanTep(duong)) { res.writeHead(404, {'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store'}).end('Trò này đang tắt'); return; }
  if (duong === '/status' || duong === '/tinh-trang') {
    res.writeHead(200, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*'}); // game.html mở từ máy cũng đọc được số người
    res.end(JSON.stringify({
      dangNoi: noiDang.size, online: xh.ds.size, trongXa: tg.trongXa.length, xemTet: tg.tet.ng.size,
      dua: {nen: sd.nen, so: sd.phong.reduce((n, p) => n + p.nguoi.length, 0), phong: sd.dsPhong().d},
      msMoiNhip: +(do_.nhip ? do_.ms / do_.nhip : 0).toFixed(3), treNhatMs: Math.round(do_.tre), ramMB: Math.round(process.memoryUsage().rss / 1e6), cpu: +phanTram().toFixed(1),
      ban: tinhTrang(sb, doBan), thu: tinhTrang(st, doThu)
    }));
    return;
  }
  phat.tra(req, res, duong);
});

may.on('upgrade', (req, socket, dau) => {
  socket.on('error', () => {});
  if ((req.url || '').split('?')[0] !== '/noi' || noiDang.size >= NOI_TOI_DA) {
    socket.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');
    return;
  }
  if (ct.tq) { socket.end('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n'); return; }
  const mang = mangCua(req);
  let cung = 0;
  for (const n of noiDang) if (n.mang === mang) cung++;
  if (cung >= NOI_MOT_MANG || !cungTrang(req)) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    return;
  }
  const noi = batTay(req, socket, dau);
  if (!noi) return;
  const tk = taiKhoanCua(req, TK);
  Object.assign(noi, {mang, tk, ma: maPhien(req)});
  noiDang.add(noi);
  let g = null, nha = tg, dem = 0, giay = 0; // nha: kênh chung, xã, sảnh đua hay sảnh đấu, tùy lời chào
  noi.khiTin = (d, nhi) => {
    const s = Math.floor(performance.now() / 1000);
    if (s !== giay) { giay = s; dem = 0; }
    if (++dem > TIN_MOI_GIAY) return noi.dong(1008);
    if (nhi) { if (g) nha.nhi?.(g, d); return; }
    let x;
    try { x = JSON.parse(d.toString()); } catch { return noi.dong(1003); }
    if (!x || typeof x != 'object') return noi.dong(1003);
    if (x.k === 'vao') {
      if (g) return;
      nha = x.xh ? xh : x.con ? st : x.ban ? sb : x.dua ? sd : tg;
      noi.tro = x.xh ? null : x.con ? 'con' : x.ban ? 'ban' : x.dua ? 'dua' : null;
      if (noi.tro && !ct.dangMo(noi.tro)) return noi.dong(4004);
      if (!nha) return noi.dong(1011);
      if (nha !== xh && nha !== tg && !tk) return noi.dong(4003); // phòng chơi: phải đăng nhập
      g = nha.vao(noi, x, tk);
    } else if (g) nha.lenh(g, x);
  };
  noi.khiDong = () => {
    noiDang.delete(noi);
    if (g) nha.matMang(g, noi);
  };
});

setInterval(() => { for (const n of noiDang) n.hoi(); }, 10000);
setInterval(() => { tg.canh(); sd.canh(); sb?.canh(); st?.canh(); }, 200);
setInterval(() => tg.guiCho(), 100);
setInterval(() => xh.canh(), 1000);
setInterval(() => xh.chamHet(), 6e4);
setInterval(() => TK.luuLuot(), 5 * 6e4);
setInterval(() => TK.don(), 864e5).unref();
for (const phut of [1, 4]) setTimeout(() => TK.docLai().catch(e => console.error('Kho tài khoản:', e.message)), phut * 6e4).unref();

// Vòng lặp trận: đồng hồ hệ thống không đều nên chạy bù cho đủ 50 nhịp mỗi giây
const chayTran = (dang, buoc, so) => {
  let ke = performance.now();
  setInterval(() => {
    const nay = performance.now();
    if (!dang()) { ke = nay; return; }
    so.tre = Math.max(so.tre * .999, nay - ke);
    if (nay - ke > 1000) ke = nay - 1000; // máy vừa ngủ dậy
    while (ke <= nay && dang()) {
      const t = performance.now();
      buoc();
      so.ms += performance.now() - t;
      so.nhip++;
      ke += DT * 1000;
    }
  }, 5);
};
chayTran(() => sd.dangDanh, () => sd.buoc(), do_);
if (sb) chayTran(() => sb.dangDanh, () => sb.buoc(), doBan);
if (st) chayTran(() => st.dangDanh, () => st.buoc(), doThu);

may.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Cổng ${CONG} đang có chương trình khác dùng. Chọn cổng khác: đặt biến PORT.` : e.message);
  process.exit(1);
});
may.listen(CONG, () => {
  phat.nenDan();
  thamQuan.nenDan();
  const {port} = may.address();
  console.log(`Chơi online đang mở (tài khoản: ${TK.kho.ten})${ct.tq ? ', đang chỉ cho tham quan' : ct.tat.length ? ', đang tắt ' + ct.tat.join(', ') : ''}:\n  Máy này:      http://localhost:${port}`);
  for (const L of Object.values(os.networkInterfaces()))
    for (const q of L) if (q.family === 'IPv4' && !q.internal) console.log(`  Cùng mạng:    http://${q.address}:${port}`);
});

// Render tắt bản cũ bằng SIGTERM mỗi lần đưa bản mới lên: ghi nốt chỗ đứng của mọi người
let dangTat = false;
const tat = async () => {
  if (dangTat) return;
  dangTat = true;
  tg.luuHet();
  xh.chamHet();
  TK.luuLuot();
  setTimeout(() => process.exit(0), 5000).unref();
  await new Promise(r => setTimeout(r, 300));
  await TK.kho.dong().catch(() => {});
  process.exit(0);
};
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, tat);
