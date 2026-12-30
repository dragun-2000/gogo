// Luật "Vòng bo Ngã Tư": hai đội bắt đầu ở hai đầu khu, vòng an toàn thu dần về ngã tư, mỗi người một mạng, đội nào chết hết thì thua.
// Mọi con số của chế độ này nằm ở đây. Không đụng tới hình ảnh.
export const DOI = [
  {k: 'ke-trom', n: 'Trộm', mau: '#ff7a3d'},
  {k: 'canh-sat', n: 'Cảnh sát', mau: '#5aa0ff'}
];
export const BAT_TU = 2;
export const TOC = 4.6, TOC_NHANH = 7, TOC_NGAM = 2.6, VJ = 4.6, G = 13;
export const MAU = 100, CHO_HOI = 5, HOI = 22; // yên 5 giây thì hồi 22 máu mỗi giây

/* Vòng bo: đứng yên `cho` giây, rồi thu trong `thu` giây tới bán kính `r`. st: máu mất mỗi giây khi đứng ngoài, tính từ lúc đợt này bắt đầu.
   Đợt cuối thu tới 0 nên trận nào cũng có kết quả, chậm nhất chừng 4 phút rưỡi. */
export const R_DAU = 480;
export const BO = [
  {cho: 30, thu: 40, r: 300, st: 1},
  {cho: 22, thu: 35, r: 170, st: 2},
  {cho: 20, thu: 30, r: 80, st: 4},
  {cho: 20, thu: 25, r: 30, st: 7},
  {cho: 18, thu: 25, r: 0, st: 12}
];

// st: sát thương thân, nhip: giây giữa hai viên, tan: độ tản khi ngắm bắn, giat: độ hất nòng
export const SUNG = {
  'canh-sat': {n: 'Lôi Phong', st: 21, nhip: .105, bang: 30, nap: 2.0, tan: .010, giat: .0075, xa: 95},
  'ke-trom': {n: 'Hắc Hổ', st: 25, nhip: .128, bang: 45, nap: 2.7, tan: .014, giat: .0100, xa: 95}
};
export const BOM = {
  'canh-sat': {n: 'Sấm Chớp', cho: 1.4, r: 13, st: 30, rST: 4, mu: 3.6}, // choáng: lóa mắt, sát thương ít
  'ke-trom': {n: 'Tử Thần 13', cho: 2.6, r: 7.5, st: 125, rST: 7.5, mu: 0}
};
export const SO_BOM = 2;

// Thùng tiếp tế: đi ngang là nhận giáp và đầy bom. Thùng to thả dù ở đầu đợt bo thứ `DU`
export const THUNG = {nho: {giap: 50, mau: 30, bom: 2}, to: {giap: 100, mau: 100, bom: 4}}, SO_THUNG = 14, DU = [1, 2];

/* Ô tô. mau: sức chịu, toc: mét mỗi giây trên đường, ngoai: còn bao nhiêu phần khi ra khỏi đường, ga: gia tốc,
   be: góc bẻ lái, vai: thân xe che đạn tới độ cao này */
export const O_TO = {
  uoat: {mau: 650, toc: 16, ngoai: .75, ga: 7, be: .60, vai: 1.12},
  bantai: {mau: 900, toc: 14.5, ngoai: .65, ga: 5.5, be: .56, vai: 1.12},
  lua: {mau: 420, toc: 22, ngoai: .38, ga: 11, be: .52, vai: .86},
  bao: {mau: 440, toc: 21, ngoai: .42, ga: 10, be: .52, vai: .86},
  set: {mau: 400, toc: 23, ngoai: .34, ga: 12, be: .52, vai: .86}
};
export const DAN_XE = .5; // đạn trúng xe chỉ ăn bằng này
export const XE_MOI = 45; // xe nổ xong bấy nhiêu giây thì có xe mới ở chỗ cũ

export const MAY_MAY = .42; // máy bắn máy nhẹ tay, để trận không tàn ngay lần chạm mặt đầu tiên
export const MUC = {
  de: {n: 'Dễ', st: .45, lech: .060, phan: .75}, vua: {n: 'Vừa', st: .7, lech: .040, phan: .48}, kho: {n: 'Khó', st: .95, lech: .024, phan: .28}
};
