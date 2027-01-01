// Sổ học tập: dấu của từng bài và ngày ôn từng từ. Chỉ nằm trên máy của người học (localStorage), không gửi đi đâu.
import {henOn, toiHan} from './rules.js';

const KHOA = 'chaybay.hoc';
const doc = () => { try { return {bai: {}, tu: {}, ...JSON.parse(localStorage.getItem(KHOA))}; } catch { return {bai: {}, tu: {}}; } };

export const daXong = ma => doc().bai[ma];
export const canOn = () => toiHan(doc().tu, Date.now());
// kq: {từ: số lần sai}. Trả về sổ sau khi ghi
export function dongDau(ma, kq) {
  const s = doc(), nay = Date.now();
  s.bai[ma] = {lan: (s.bai[ma]?.lan || 0) + 1, luc: nay};
  for (const [t, sai] of Object.entries(kq))
    s.tu[t] = henOn(s.tu[t], !sai, nay);
  try { localStorage.setItem(KHOA, JSON.stringify(s)); } catch {}
  return s;
}
