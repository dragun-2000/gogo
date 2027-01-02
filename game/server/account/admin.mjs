// Trang quản trị /quan-tri: xem tài khoản, lượt truy cập; đổi tên, đặt lại mật khẩu, khóa, xóa; mở, tắt trò chơi.
// Chỉ tài khoản có tên trong biến QUAN_TRI mới dùng được. Mọi địa chỉ đều hỏi lại quyền ở đây, trang chỉ để hiện.
import fs from 'node:fs';
import {LoiTk} from './account.mjs';
import {cungTrang, docThan, taiKhoanCua} from './routes.mjs';

const TRANG = fs.readFileSync(new URL('./admin.html', import.meta.url));
const DAU = {'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex'};
const CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

export function duongQuanTri(TK, xh, cat, ct) {
  const tra = (res, ma, x) => { res.writeHead(ma, {...DAU, 'content-type': 'application/json; charset=utf-8'}); res.end(JSON.stringify(x)); };
  const nhin = q => { // không bao giờ gửi mật khẩu đã băm ra ngoài
    const o = xh.ds.get(q.id);
    return {id: q.id, dn: q.dn, ten: q.ten, tao: q.tao, vao: q.ls?.at(-1)?.[1] || q.vao, luot: q.luot || 0, ls: q.ls || [], khoa: !!q.khoa, qt: TK.laQuanTri(q), on: o ? o[3] : null};
  };
  const lam = {
    ten(q, x) { const t = TK.doi(q, {ten: String(x.ten ?? '')}); if (t) throw new LoiTk(t); },
    async mk(q, x) { await TK.datMk(q, x.mk); cat(q, null); },
    khoa(q, x) { TK.datKhoa(q, x.khoa); if (x.khoa) cat(q, null); },
    async xoa(q) { await TK.xoaHan(q); cat(q, null); }
  };
  return (req, res, duong) => {
    if (duong !== '/quan-tri' && !duong.startsWith('/quan-tri/')) return false;
    if (duong === '/quan-tri') {
      res.writeHead(200, {...DAU, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP});
      res.end(TRANG);
      return true;
    }
    const toi = taiKhoanCua(req, TK), viec = duong.slice('/quan-tri/'.length);
    if (!TK.laQuanTri(toi)) { tra(res, toi ? 403 : 401, {loi: toi ? 'Tài khoản này không có quyền quản trị.' : 'Bạn chưa đăng nhập.'}); return true; }
    if (viec === 'ds' && req.method === 'GET') {
      tra(res, 200, {toi: toi.id, gio: TK.gio(), khach: xh.khach, tro: ct.xem(), d: [...TK.tk.values()].map(nhin)});
      return true;
    }
    if (req.method !== 'POST' || viec !== 'cong-tac' && !Object.hasOwn(lam, viec)) { tra(res, 404, {loi: 'Không có địa chỉ này.'}); return true; }
    if (!cungTrang(req) || !/^application\/json/.test(req.headers['content-type'] || '')) { tra(res, 403, {loi: 'Yêu cầu không hợp lệ.'}); return true; }
    (async () => {
      const x = await docThan(req);
      if (viec === 'cong-tac') {
        await ct.dat(x.k, x.mo);
        console.log(`Quản trị: ${toi.id} ${x.mo ? 'bật' : 'tắt'} công tắc ${x.k}`);
        return tra(res, 200, ct.xem());
      }
      const q = TK.tk.get(x.id);
      if (!q) throw new LoiTk('Không còn tài khoản này.');
      if (TK.laQuanTri(q) && viec !== 'ten') throw new LoiTk('Không làm việc này với tài khoản quản trị.');
      await lam[viec](q, x);
      console.log(`Quản trị: ${toi.id} ${viec} tài khoản ${q.id}`);
      tra(res, 200, TK.tk.has(q.id) ? nhin(q) : {id: q.id, xoa: true});
    })().catch(e => {
      if (!(e instanceof LoiTk)) console.error(e);
      if (!res.headersSent && !res.destroyed) tra(res, e instanceof LoiTk ? 400 : 500, {loi: e instanceof LoiTk ? e.message : 'Máy chủ đang bận, bạn thử lại sau ít phút.'});
    });
    return true;
  };
}
