// Trang tham quan một mình và trang Thông tin: dùng khi có CHI_THAM_QUAN=1 (tour.mjs) hoặc khi người quản trị bật "Chỉ tham quan" (switches.mjs).
// Chỉ phát đúng những tệp bản tham quan dùng (public/tour.json), nên mã và hình của các trò chơi không lấy được từ đây.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {khoTep} from './files.mjs';

const o = f => fileURLToPath(new URL(f, import.meta.url));
const sach = t => String(t || '').trim().replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const TRANG_THAI = '{"che":"tham-quan"}'; // trả lời /status

// san: kho tệp đã mở của bản đủ trò, để dùng chung tệp trong bộ nhớ
export function trangThamQuan(san) {
  if (!fs.existsSync(o('./public/tour.html'))) {
    console.error('Chưa dựng trang tham quan. Chạy: npm run build');
    process.exit(1);
  }
  const ten = sach(process.env.LIEN_HE_TEN), thu = sach(process.env.LIEN_HE_EMAIL);
  const thongTin = fs.readFileSync(o('./info.html'), 'utf8')
    .replaceAll('{{TEN}}', () => ten || 'Chưa điền')
    .replaceAll('{{THU}}', () => thu ? `<a href="mailto:${thu}">${thu}</a>` : 'Chưa điền');
  return khoTep(o('./public/tour.html'), {
    san,
    chi: JSON.parse(fs.readFileSync(o('./public/tour.json'), 'utf8')),
    trang: {'/thong-tin': thongTin},
    // trình duyệt tự chặn mọi kết nối ra trang khác: đúng như lời hứa ở trang Thông tin
    dauThem: {
      'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'",
      'referrer-policy': 'no-referrer'
    }
  });
}
export const nhacLienHe = () => {
  if (!process.env.LIEN_HE_TEN?.trim() || !process.env.LIEN_HE_EMAIL?.trim())
    console.warn('CHÚ Ý: chưa điền LIEN_HE_TEN và LIEN_HE_EMAIL trong game/.env, trang Thông tin chưa có người chịu trách nhiệm. Điền rồi mới mở công khai.');
};
