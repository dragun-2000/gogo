// Kho tài khoản. Lúc mở máy chủ đọc hết vào bộ nhớ, sau đó chỉ ghi phần thay đổi, nên đang chơi không bao giờ phải chờ kho.
//   Có DATABASE_URL: Postgres (postgres.mjs). Không có mà có khóa Firebase: Firestore (firestore.mjs).
//   Không có cả hai: tệp data/accounts.json, đổi chỗ bằng DATA_DIR. KHO=tep: luôn dùng tệp.
// Máy chủ miễn phí của Render xóa tệp mỗi lần khởi động lại, nên bản trên web phải có Postgres hoặc khóa Firebase.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {khoFirestore} from './firestore.mjs';

const CHO_GHI = 400; // gom các lần đổi sát nhau thành một lần ghi tệp, mili giây

const trongMay = tep => {
  const tk = new Map(), phien = new Map();
  let hen = 0;
  if (tep && fs.existsSync(tep)) {
    const d = JSON.parse(fs.readFileSync(tep, 'utf8')); // tệp hỏng thì dừng máy chủ, đừng ghi đè mất tài khoản của mọi người
    for (const q of d.tk) tk.set(q.id, q);
    for (const [ma, id, het] of d.phien) phien.set(ma, {tk: id, het});
  }
  const ghi = () => {
    clearTimeout(hen);
    hen = 0;
    if (!tep) return;
    fs.mkdirSync(path.dirname(tep), {recursive: true});
    fs.writeFileSync(tep + '.moi', JSON.stringify({tk: [...tk.values()], phien: [...phien].map(([ma, p]) => [ma, p.tk, p.het])}));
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
    dong: async () => { if (hen) ghi(); }
  };
};

// Khóa Firebase lấy từ FIREBASE_KEY_FILE (đường dẫn tới tệp tải ở Firebase) hoặc FIREBASE_SERVICE_ACCOUNT (dán cả nội dung tệp, hoặc bản base64 của nó)
const khoaFirebase = () => {
  const tep = process.env.FIREBASE_KEY_FILE, chu = tep ? fs.readFileSync(tep, 'utf8') : process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (!chu) return null;
  try { return JSON.parse(chu[0] === '{' || tep ? chu : Buffer.from(chu, 'base64').toString()); } catch { throw Error('khóa Firebase không đúng dạng JSON'); } // không in nội dung ra nhật ký
};

// tep: null thì chỉ giữ trong bộ nhớ, có đường dẫn thì ghi vào đó (bài thử). Bỏ trống: Postgres, rồi Firebase nếu đã khai, không thì tệp trên máy
export async function moKho({tep} = {}) {
  const ngoai = tep === undefined && process.env.KHO !== 'tep', url = ngoai && process.env.DATABASE_URL?.trim();
  if (url) return (await import('./postgres.mjs')).khoPostgres(url); // chỉ nạp thư viện pg khi cần
  const khoa = ngoai ? khoaFirebase() : null;
  if (khoa) return khoFirestore(khoa);
  if (tep === undefined) tep = path.join(process.env.DATA_DIR || fileURLToPath(new URL('../data', import.meta.url)), 'accounts.json');
  return trongMay(tep);
}
