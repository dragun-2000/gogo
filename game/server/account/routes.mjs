// Các địa chỉ của tài khoản: GET /tai-khoan hỏi mình là ai; POST /tai-khoan/{dang-ki,dang-nhap,dang-xuat,xoa}, thân là JSON.
import {LoiTk} from './account.mjs';

const TEN_CK = 'phien', THAN = 2048, NGAY = 90 * 86400;
const SAU_PROXY = !!(process.env.RENDER || process.env.TIN_PROXY); // chỉ tin địa chỉ do máy trung gian ghi khi biết chắc có máy trung gian

export const mangCua = req => (SAU_PROXY && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || '';
export const maPhien = req => new RegExp(`(?:^|; )${TEN_CK}=([\\w-]{43})(?:;|$)`).exec(req.headers.cookie || '')?.[1];
// Trang khác mượn cookie của người chơi thì trình duyệt ghi tên trang đó vào Origin. Không có Origin: công cụ, không phải trình duyệt
export const cungTrang = req => {
  const o = req.headers.origin;
  if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch { return false; }
};
export const taiKhoanCua = (req, TK) => cungTrang(req) ? TK.cua(maPhien(req)) : null;

const nhin = q => q ? {co: true, id: q.id, dn: q.dn, ten: q.ten, anh: q.anh, cho: q.cho} : {co: false};
export const docThan = req => new Promise((ok, hong) => {
  let n = 0;
  const L = [];
  req.on('data', d => { if ((n += d.length) > THAN) { hong(new LoiTk('Dữ liệu dài quá.')); req.destroy(); } else L.push(d); });
  req.on('end', () => { try { ok(JSON.parse(Buffer.concat(L).toString()) || {}); } catch { hong(new LoiTk('Dữ liệu không đúng.')); } });
  req.on('error', hong);
});

// Trả true nếu đã nhận trả lời yêu cầu này. khiDoi(tài khoản, mã phiên): báo để cắt đường dây của phiên vừa đăng xuất; mã null là tài khoản đã xóa
// chiQuanTri(): đang chỉ mở tham quan, chỉ người quản trị đăng nhập được (để vào /quan-tri mở lại)
export function duongTaiKhoan(TK, khiDoi = () => {}, chiQuanTri = () => false) {
  const tra = (res, ma, x, dau = {}) => {
    if (res.headersSent || res.destroyed) return;
    res.writeHead(ma, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...dau});
    res.end(JSON.stringify(x));
  };
  return (req, res, duong) => {
    if (duong !== '/tai-khoan' && !duong.startsWith('/tai-khoan/')) return false;
    if (chiQuanTri() && !['/tai-khoan/dang-nhap', '/tai-khoan/dang-xuat'].includes(duong)) { tra(res, 404, {loi: 'Trang đang chỉ mở tham quan.'}); return true; }
    if (duong === '/tai-khoan') {
      if (req.method !== 'GET') tra(res, 405, {loi: 'Chỉ nhận GET.'});
      else tra(res, 200, nhin(taiKhoanCua(req, TK)));
      return true;
    }
    const viec = duong.slice('/tai-khoan/'.length);
    if (req.method !== 'POST' || !['dang-ki', 'dang-nhap', 'dang-xuat', 'xoa'].includes(viec)) { tra(res, 404, {loi: 'Không có địa chỉ này.'}); return true; }
    if (!cungTrang(req) || !/^application\/json/.test(req.headers['content-type'] || '')) { tra(res, 403, {loi: 'Yêu cầu không hợp lệ.'}); return true; }
    const kin = SAU_PROXY && /https/.test(req.headers['x-forwarded-proto'] || '') ? '; Secure' : '';
    const ck = (v, giay) => ({'set-cookie': `${TEN_CK}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${giay}${kin}`});
    (async () => {
      const than = await docThan(req), cu = maPhien(req), q = TK.cua(cu);
      if (viec === 'dang-xuat') {
        TK.dongPhien(cu);
        if (q) khiDoi(q, cu);
        return tra(res, 200, nhin(null), ck('', 0));
      }
      if (viec === 'xoa') {
        if (!q) throw new LoiTk('Bạn chưa đăng nhập.');
        await TK.xoa(q, than.mk);
        khiDoi(q, null);
        return tra(res, 200, nhin(null), ck('', 0));
      }
      const m = viec === 'dang-ki' ? await TK.dangKi(than, mangCua(req)) : await TK.dangNhap(than, mangCua(req));
      if (chiQuanTri() && !TK.laQuanTri(m)) throw new LoiTk('Trang đang chỉ mở tham quan, tài khoản thường chưa dùng được.');
      TK.dongPhien(cu); // đổi người thì bỏ phiên cũ của trình duyệt này, cắt luôn đường dây của nó ở thẻ khác
      if (q && q !== m) khiDoi(q, cu);
      tra(res, 200, nhin(m), ck(TK.moPhien(m), NGAY));
    })().catch(e => {
      if (!(e instanceof LoiTk)) console.error(e);
      tra(res, e instanceof LoiTk ? 400 : 500, {loi: e instanceof LoiTk ? e.message : 'Máy chủ đang bận, bạn thử lại sau ít phút.'});
    });
    return true;
  };
}
