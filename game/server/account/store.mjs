// Kho tài khoản. Lúc mở máy chủ đọc hết vào bộ nhớ, sau đó chỉ ghi phần thay đổi, nên đang chơi không bao giờ phải chờ kho.
//   Có DATABASE_URL: Postgres (postgres.mjs). Không có: tệp data/accounts.json, đổi chỗ bằng DATA_DIR. KHO=tep: luôn dùng tệp.
// Máy chủ miễn phí của Render xóa tệp mỗi lần khởi động lại, nên ở đó bắt buộc có Postgres.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const CHO_GHI = 400; // gom các lần đổi sát nhau thành một lần ghi tệp, mili giây

const trongMay = tep => {
  const tk = new Map(), phien = new Map();
  let hen = 0, cai = null;
  if (tep && fs.existsSync(tep)) {
    const d = JSON.parse(fs.readFileSync(tep, 'utf8')); // tệp hỏng thì dừng máy chủ, đừng ghi đè mất tài khoản của mọi người
    for (const q of d.tk) tk.set(q.id, q);
    for (const [ma, id, het] of d.phien) phien.set(ma, {tk: id, het});
    cai = d.cai ?? null;
  }
  const ghi = () => {
    clearTimeout(hen);
    hen = 0;
    if (!tep) return;
    fs.mkdirSync(path.dirname(tep), {recursive: true});
    fs.writeFileSync(tep + '.moi', JSON.stringify({tk: [...tk.values()], phien: [...phien].map(([ma, p]) => [ma, p.tk, p.het]), ...(cai && {cai})}));
    fs.renameSync(tep + '.moi', tep); // đổi tên một phát: đang ghi mà mất điện thì bản cũ vẫn nguyên
  };
  const nhac = () => { if (tep) hen ||= setTimeout(() => { try { ghi(); } catch (e) { console.error('Không ghi được tài khoản:', e.message); } }, CHO_GHI); };
  return {
    ten: tep ? 'tệp ' + tep : 'bộ nhớ',
    taiHet: async () => ({tk: [...tk.values()].map(q => ({...q})), phien: [...phien].map(([ma, p]) => ({ma, ...p}))}),
    luuTk: async q => { tk.set(q.id, {...q}); nhac(); },
    xoaTk: async id => { tk.delete(id); nhac(); },
    luuPhien: async (ma, id, het) => { phien.set(ma, {tk: id, het}); nhac(); },
    xoaPhien: async ma => { if (phien.delete(ma)) nhac(); },
    // công tắc của người quản trị (switches.mjs): ghi ngay, hỏng thì báo lỗi và giữ như cũ
    docCai: async () => cai,
    luuCai: async x => {
      const cu = cai;
      cai = x;
      try { ghi(); } catch (e) { cai = cu; nhac(); throw e; }
    },
    dong: async () => { if (hen) ghi(); }
  };
};

// tep: null thì chỉ giữ trong bộ nhớ, có đường dẫn thì ghi vào đó (bài thử). Bỏ trống: Postgres nếu đã khai, không thì tệp trên máy
export async function moKho({tep} = {}) {
  const ngoai = tep === undefined && process.env.KHO !== 'tep', url = ngoai && process.env.DATABASE_URL?.trim();
  if (url) return (await import('./postgres.mjs')).khoPostgres(url); // chỉ nạp thư viện pg khi cần
  if (ngoai && process.env.RENDER && !process.env.DATA_DIR) throw Error('trên Render phải có DATABASE_URL, không thì tài khoản mất mỗi lần khởi động lại');
  if (tep === undefined) tep = path.join(process.env.DATA_DIR || fileURLToPath(new URL('../data', import.meta.url)), 'accounts.json');
  return trongMay(tep);
}
