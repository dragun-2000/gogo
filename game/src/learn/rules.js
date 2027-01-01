// Luật của bài học, không đụng tới hình: gọi tên đồ vật, đọc câu ghép, bớt tăng độ khó, hẹn ngày ôn. Thử riêng bằng tools/tests/learn.mjs.

// Hai món cùng từ thì thêm màu cho khỏi nhầm: "red pen", "ruler"
export const goiTen = (bai, id) => {
  const q = bai.do[id];
  return Object.values(bai.do).filter(x => x.k == q.k).length > 1 ? `${q.mau} ${q.k}` : q.k;
};
export const mot = t => (/^[aeiou]/i.test(t) ? 'an ' : 'a ') + t;

// ---- khối từ
const GIOI = {in: 1, on: 1, under: 1};
export const khoi = (bai, x) => x == 'Put' ? {t: 'Put', k: 'dong', x} : GIOI[x] ? {t: x, k: 'cho', x} : {t: 'the ' + goiTen(bai, x), k: 'vat', x};
const KHUON = ['dong', 'vat', 'cho', 'vat'];
// Câu đúng trật tự thì trả về việc Bi phải làm, không thì chỗ sai đầu tiên
export function docCau(L) {
  const i = KHUON.findIndex((k, i) => L[i]?.k != k);
  return i < 0 && L.length == 4 ? {vat: L[1].x, cho: L[2].x, noi: L[3].x} : {loi: i < 0 ? 4 : i};
}
export const cauCua = ([v, c, n], bai) => ['Put', v, c, n].map(x => khoi(bai, x));
export const chu = L => L.map(q => q.t).join(' ') + '.';

// ---- vừa sức: 0 chỉ nghe, 1 hiện chữ và nói chậm, 2 làm mờ bớt món sai và món đúng nhún nhảy
export const capGoiY = sai => Math.min(2, sai);

// ---- hẹn ôn: từ mới thì mai gặp lại; tới hẹn mà nhớ ngay thì lên bậc, sai thì về đầu
export const HEN = [1, 3, 7, 16, 35], NGAY = 864e5;
export const dauNgay = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
export function henOn(cu, dung, nay) {
  if (cu && dung && cu.hen > dauNgay(nay)) // học lại trong ngày, hay ôn sớm: giữ nguyên hẹn, chưa chứng tỏ nhớ lâu
    return cu;
  const bac = dung ? Math.min(HEN.length - 1, cu ? cu.bac + 1 : 0) : 0, d = new Date(dauNgay(nay));
  d.setDate(d.getDate() + HEN[bac]);
  return {bac, hen: +d};
}
export const toiHan = (so, nay) => Object.keys(so).filter(k => so[k].hen <= nay);
// món có từ tới hạn ôn được hỏi trước
export const xepLuot = (bai, han) => [...bai.nhat].sort((a, b) => han.includes(bai.do[b].k) - han.includes(bai.do[a].k));
