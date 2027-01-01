// Luật "Đại Chiến Ném Còn": đi lại và sinh tồn như Shoot (../shooter/rules.js: bản đồ, vòng bo, ô tô, thùng), còn đòn đánh thì ném cầu vồng, nổ cả vùng.
// Mọi con số của đòn đánh, nhân vật, chiêu, cây còn, gió, đồ nghề nằm ở đây. Thiết kế và lý do: docs/NEM-CON.md.
import {MUC as MUC_CU} from '../shooter/rules.js';
export * from '../shooter/rules.js';

export const DOI = [
  {k: 'do', n: 'Đội Đỏ', mau: '#ff7a3d'},
  {k: 'xanh', n: 'Đội Xanh', mau: '#5aa0ff'}
];

// Yên `cho` giây thì tự hồi `moi` máu mỗi giây, nhưng chỉ tới `toi` phần; muốn đầy phải nhờ đồng đội, bánh chưng hay cây còn
export const HOI_MAU = {cho: 6, moi: 12, toi: .5};

/* Ném thường: bay thẳng tới chỗ tâm chỉ, chỉ trúng một người, giữ nút thì ném liên tục. Trong `xa` mét thì rơi đúng tâm, quá nữa thì còn đuối và rơi xuống.
   roi: còn rơi nhanh bao nhiêu (nhẹ hơn chiêu để đường bay gần thẳng); to: nửa bề ngang quả còn; gan: trong bấy nhiêu mét thì đau trọn, tới hết tầm còn `cuoi` phần */
export const THANG = {roi: 7, to: .1, gan: 18, cuoi: .55};
/* Câu xa (nút đổi kiểu ném, r.cau): giữ lấy lực, thả thì bay cầu vồng qua đầu vật che rồi nổ nhỏ. Sát thương là st của quả thường nhân `st`, nghỉ giữa hai quả nhân `nhip` */
export const CAU = {st: 1.4, r: 3.4, nhip: 1.5};
export const DON_CHIEU = .75; // sát thương của mọi chiêu nhân với số này, cho trận lâu hơn

/* Chiêu: giữ để dồn lực, thả để ném cầu vồng. Đủ TU_LUC giây thì lực đầy. Góc ném đi theo chuột lên xuống từng độ một: góc nhìn + GOC (thường) hoặc GOC_BONG (bổng, qua được mái nhà).
   Chỗ rơi chỉ do góc, lực và gió quyết định, không phải do tâm ngắm chỉ vào đâu.
   Quả nào cũng rơi nhanh ROI mét mỗi giây bình phương; bay càng lâu càng đau: thêm BAY_LAU phần sau BAY_DAY giây */
export const TU_LUC = 1.25, GOC = .62, GOC_BONG = 1.08, ROI = 20, V0 = 9, BAY_LAU = .4, BAY_DAY = 2.2, TO_CON = .28;
export const TRUNG_NGUOI = 1.25; // trúng ngay vào người thay vì nổ bên cạnh
export const LOI = .25, MEP = .2; // trong LOI phần bán kính tính từ tâm thì ăn trọn sát thương, ra xa giảm dần, tới mép còn MEP phần
export const KHUAT = .35;        // có tường hay vật chắn che giữa mình và chỗ nổ
export const NOI = 1.25;         // đòn nối: địch đang chậm, choáng hay bị hút thì ăn đau thêm
export const CHAM = .5;          // đang bị chậm thì còn bấy nhiêu phần tốc độ

// Gió đổi mỗi `doi` giây, đẩy mọi quả còn bay cầu vồng. Cấp 0 tới 5, mỗi cấp `moi` mét mỗi giây bình phương
export const GIO = {doi: 18, cap: 5, moi: .55};

// Hứng: đầy 100 thì ra được chiêu lớn. Tự đầy `tu` mỗi giây; đánh trúng, chịu đòn, cứu người, ném lọt vòng thì thêm. Linh thú đánh chỉ được tính `thu` phần, kẻo chiêu lớn gọi ngay chiêu lớn
export const HUNG = {tu: 2.3, danh: 1, chiu: .8, cuu: .8, thu: .3, vong: 50, dong: 25};
export const NHIN = .05; // lúc đầu, lúc xuống xe: nhìn hơi ngẩng lên, tâm nằm trên mặt đường chứ không cắm xuống đất

/* Cây còn: cột tre treo vòng tròn. Ném còn lọt vòng thì cả đội được hồi `mau` máu, thêm hứng và chuộc một người bị loại về. Mỗi người chỉ được chuộc một lần.
   cho: các cây đứng ở mét nào dọc phố; cao: tâm vòng; r: nửa bề rộng vòng */
export const COT = {cho: [1085, 1180, 1275], cao: 7, r: 1.25, hoi: 40, mau: 30, lai: .6, mo: 20};

// giap: nhân vật là con giáp nào, quyết định màu và dấu ấn của mọi chiêu (zodiac.js)
/* Chiêu. Chỗ chung: k: tên trong mã, n: tên, ta: mô tả ngắn, hoi: giây hồi (chiêu lớn không có, dùng hứng).
   Chiêu ném (giữ nút để nhắm, thả để ném; chạm nhanh thì tự ném tới chỗ tâm chỉ):
     v: lực ném mạnh nhất, no: {st, r, day: hất ra, cham, choang: giây, hoi: máu cho đồng đội} khi rơi, vung: vùng để lại,
     so và xoe: ném mấy quả và xòe bao rộng, nay: nảy mấy lần (tim: đuổi địch trong bấy nhiêu mét; tien: không đuổi, cứ nảy thẳng tới), khoa: chiêu của địch hồi chậm thêm, thang: bay thẳng xuyên người, cuoi: người bay theo
   Chiêu tại chỗ: lam: tên việc trong throws.js. Chiêu thứ ba luôn là linh thú: thu {con: hình, kieu: lao | san | vo, ...}, xem spirits.js
   ai: máy dùng lúc nào. danh: thấy địch, mau: đồng đội yếu, thu: mình sắp thua, buff: trước khi đánh, gan: địch áp sát, lui: thoát thân, bay: gài sẵn */
const V = 43; // lực đầy, góc đẹp thì câu xa chừng 90 m
export const NV = {
  ot: {n: 'Dần', giap: 'dan', vai: 'Phá đội hình', gioi: 'nam', mau: 95, toc: 1, con: {n: 'Còn Lửa', st: 10.5, nhip: 0.48, tui: 8, nap: 1.6, v: 44, xa: 45}, chieu: [
    {k: 'phao', n: 'Pháo Hoa', ta: 'Nổ rất rộng', hoi: 11, v: V, no: {st: 50, r: 8}, ai: 'danh'},
    {k: 'lua', n: 'Thảm Lửa', ta: 'Đốt một vùng 5 giây', hoi: 14, v: V, no: {st: 12, r: 5.4}, vung: {k: 'lua', r: 5, giay: 5, st: 12}, ai: 'danh'},
    {k: 'ho', n: 'Hổ Vồ', ta: 'Hổ nhảy vồ hai lần, nổ rộng', thu: {con: 'ho', kieu: 'vo', can: 2, xa: 26, no: {st: 58, r: 7.2, day: 4}}, ai: 'thu_'}]},
  co: {n: 'Thìn', giap: 'thin', vai: 'Ném xa', gioi: 'nam', mau: 96, toc: 1, con: {n: 'Còn Lông', st: 12.5, nhip: 0.62, tui: 7, nap: 1.6, v: 52, xa: 60}, chieu: [
    {k: 'gio', n: 'Còn Gió', ta: 'Bay thẳng, xuyên người, hất lùi', hoi: 10, thang: 70, st: 42, ai: 'danh'},
    {k: 'sao', n: 'Sao Băng', ta: 'Ném xa nhất, rơi trúng rất đau', hoi: 12, v: 50, no: {st: 52, r: 6.4, day: 3}, ai: 'danh'},
    {k: 'rong', n: 'Rồng Lướt', ta: 'Rồng bay xuyên mọi thứ, rất xa', thu: {con: 'rong', kieu: 'lao', bay: 1, v: 25, giay: 2.6, rong: 3, st: 64, mau: 160}, ai: 'thu_'}]},
  ga: {n: 'Dậu', giap: 'dau', vai: 'Ném dồn', gioi: 'nam', mau: 95, toc: 1.03, con: {n: 'Còn Tép', st: 6.5, nhip: 0.3, tui: 10, nap: 1.7, v: 44, xa: 42}, chieu: [
    {k: 'chum', n: 'Chùm Ba', ta: 'Ném xòe ba quả', hoi: 9, v: V, so: 3, xoe: .16, no: {st: 31, r: 4.8}, ai: 'danh'},
    {k: 'doi', n: 'Còn Dội', ta: 'Nảy bốn lần, tự tìm địch nấp', hoi: 11, v: V, nay: 4, tim: 14, no: {st: 18, r: 4.3}, ai: 'danh'},
    {k: 'ga', n: 'Gà Chọi', ta: 'Hai gà đuổi mổ liên tục', thu: {con: 'ga', kieu: 'san', so: 2, v: 10.5, giay: 8, can: 4, hen: .6, st: 23, mau: 70}, ai: 'thu_'}]},
  rai: {n: 'Tỵ', giap: 'ti', vai: 'Khống chế', gioi: 'nu', mau: 100, toc: 1, con: {n: 'Còn Nước', st: 8.5, nhip: 0.5, tui: 8, nap: 1.6, v: 44, xa: 45, cham: .5}, chieu: [
    {k: 'bun', n: 'Vũng Bùn', ta: 'Ai lội vào thì chậm một nửa', hoi: 12, v: V, no: {st: 20, r: 6.7, cham: 1}, vung: {k: 'bun', r: 6.2, giay: 6, st: 3}, ai: 'danh'},
    {k: 'song', n: 'Sóng Đẩy', ta: 'Hất địch văng khỏi chỗ nấp', hoi: 12, v: V, no: {st: 34, r: 7.4, day: 13}, ai: 'danh'},
    {k: 'ran', n: 'Rắn Quấn', ta: 'Rắn đuổi, quấn chặt địch', thu: {con: 'ran', kieu: 'san', v: 10, giay: 9, can: 4, hen: 1.1, st: 27, choang: .8, mau: 110}, ai: 'thu_'}]},
  meo: {n: 'Mão', giap: 'mao', vai: 'Gài bẫy', gioi: 'nu', mau: 95, toc: 1.04, con: {n: 'Còn Mun', st: 12, nhip: 0.48, tui: 8, nap: 1.5, v: 44, xa: 45}, chieu: [
    {k: 'min', n: 'Còn Mai Phục', ta: 'Nằm chờ, địch tới gần thì nổ', hoi: 8, v: 36, vung: {k: 'min', r: 2.6, giay: 40, cuoi: {st: 48, r: 6, cham: 1.5}}, ai: 'bay'},
    {k: 'trong', n: 'Trống Hội', ta: 'Choáng cả vùng một giây', hoi: 14, v: V, no: {st: 26, r: 7.2, choang: 1}, ai: 'danh'},
    {k: 'tho', n: 'Thỏ Dậm', ta: 'Thỏ nhảy bốn cú, gây choáng', thu: {con: 'tho', kieu: 'vo', can: 4, xa: 15, no: {st: 24, r: 6.2, choang: .7}}, ai: 'thu_'}]},
  nai: {n: 'Mùi', giap: 'mui', vai: 'Cứu đồng đội', gioi: 'nu', mau: 95, toc: 1.03, con: {n: 'Còn Hoa', st: 8.8, nhip: 0.48, tui: 8, nap: 1.5, v: 44, xa: 45}, chieu: [
    {k: 'thuoc', n: 'Còn Lá Thuốc', ta: 'Ném trúng bạn thì hồi máu', hoi: 9, v: V, no: {st: 18, r: 6.7, hoi: 30}, ai: 'mau'},
    {k: 'hoa', n: 'Vườn Hoa', ta: 'Vùng hồi máu cho đội mình', hoi: 16, v: V, vung: {k: 'hoa', r: 6, giay: 6, mau: 9}, ai: 'mau'},
    {k: 'de', n: 'Dê Húc', ta: 'Dê húc địch, hồi máu cho bạn', thu: {con: 'de', kieu: 'san', v: 10, giay: 9, can: 5, hen: .75, st: 21, hoiBan: 24, mau: 110}, ai: 'thu_'}]},
  trau: {n: 'Sửu', giap: 'suu', vai: 'Đỡ đòn', gioi: 'nam', mau: 138, toc: .94, con: {n: 'Còn Đá', st: 15.5, nhip: 0.68, tui: 6, nap: 1.7, v: 42, xa: 40}, chieu: [
    {k: 'sen', n: 'Khiên Sen', ta: 'Hất trả ba quả', hoi: 11, lam: 'khien', giay: 3.5, qua: 3, ai: 'thu'},
    {k: 'long', n: 'Lọng Che', ta: 'Vòm chặn còn cho cả nhóm', hoi: 15, lam: 'long', vung: {k: 'long', r: 5.5, giay: 6}, ai: 'thu'},
    {k: 'trau', n: 'Trâu Húc', ta: 'Trâu húc văng, gây choáng', thu: {con: 'trau', kieu: 'lao', v: 17, giay: 2.8, rong: 3, st: 64, day: 11, choang: .9, mau: 200}, ai: 'thu_'}]},
  soc: {n: 'Thân', giap: 'than', vai: 'Cơ động', gioi: 'nam', mau: 88, toc: 1.1, con: {n: 'Còn Hạt', st: 9, nhip: 0.4, tui: 9, nap: 1.4, v: 44, xa: 42}, chieu: [
    {k: 'cuoi', n: 'Cưỡi Còn', ta: 'Bay theo quả còn tới chỗ rơi', hoi: 13, v: 36, cuoi: 1, ai: 'lui'},
    {k: 'dup', n: 'Ném Đúp', ta: '6 giây, mỗi lần ném ra hai quả', hoi: 15, lam: 'dup', giay: 6, ai: 'buff'},
    {k: 'khi', n: 'Khỉ Quậy', ta: 'Khỉ quậy, chiêu địch hồi chậm', thu: {con: 'khi', kieu: 'san', v: 12.5, giay: 8, can: 6, hen: .5, st: 23, khoa: 2, mau: 80}, ai: 'thu_'}]},
  chuot: {n: 'Tý', giap: 'ty', vai: 'Quấy rối', gioi: 'nam', mau: 90, toc: 1.07, con: {n: 'Còn Hạt Thóc', st: 7.5, nhip: 0.37, tui: 10, nap: 1.5, v: 44, xa: 42}, chieu: [
    {k: 'vang', n: 'Thỏi Vàng', ta: 'Nặng trịch, rơi trúng thì choáng', hoi: 11, v: 39, no: {st: 42, r: 5.4, choang: .8}, ai: 'danh'},
    {k: 'nang', n: 'Nẫng Chiêu', ta: 'Chiêu địch hồi chậm thêm 6 giây', hoi: 13, v: V, no: {st: 28, r: 7.4, khoa: 6}, ai: 'danh'},
    {k: 'chuot', n: 'Đàn Chuột', ta: 'Ba chuột đuổi cắn, làm chậm', thu: {con: 'chuot', kieu: 'san', so: 3, v: 10.5, giay: 8, can: 3, hen: .7, st: 18, cham: .7, mau: 40}, ai: 'thu_'}]},
  ngua: {n: 'Ngọ', giap: 'ngo', vai: 'Xung phong', gioi: 'nam', mau: 100, toc: 1.08, con: {n: 'Còn Yên', st: 11, nhip: 0.48, tui: 8, nap: 1.5, v: 44, xa: 45}, chieu: [
    {k: 'phi', n: 'Phi Nước Đại', ta: 'Chạy nhanh 5 giây, thêm giáp', hoi: 13, lam: 'hoiXuan', hoiMau: 0, giap: 25, giay: 5, xa: .1, ai: 'buff'},
    {k: 'vo', n: 'Vó Ngựa', ta: 'Nảy một hàng dài, hất lùi', hoi: 11, v: V, nay: 5, tim: 0, tien: 12, giay: .42, no: {st: 24, r: 4.6, day: 5}, ai: 'danh'},
    {k: 'ngua', n: 'Ngựa Xông', ta: 'Ba ngựa càn quét cả phố', thu: {con: 'ngua', kieu: 'lao', so: 3, cach: 3, v: 19, giay: 2.2, rong: 1.7, st: 44, day: 8, mau: 100}, ai: 'thu_'}]},
  cho: {n: 'Tuất', giap: 'tuat', vai: 'Canh giữ', gioi: 'nam', mau: 120, toc: .98, con: {n: 'Còn Xương', st: 10.5, nhip: 0.58, tui: 7, nap: 1.6, v: 44, xa: 42}, chieu: [
    {k: 'sua', n: 'Gầm Vang', ta: 'Đẩy bật mọi địch quanh mình', hoi: 12, lam: 'quanh', no: {st: 26, r: 9, day: 11, cham: 2}, ai: 'gan'},
    {k: 'giu', n: 'Giữ Nhà', ta: 'Đồng đội ở gần thêm giáp', hoi: 17, lam: 'hoiXuan', hoiMau: 5, giap: 26, giay: 0, xa: 14, ai: 'mau'},
    {k: 'cho', n: 'Chó Săn', ta: 'Chó đuổi rất nhanh, làm chậm', thu: {con: 'cho', kieu: 'san', v: 13, giay: 9, can: 5, hen: .7, st: 21, cham: 1.5, mau: 110}, ai: 'thu_'}]},
  heo: {n: 'Hợi', giap: 'hoi', vai: 'Nuôi quân', gioi: 'nu', mau: 112, toc: .98, con: {n: 'Còn Bánh', st: 14, nhip: 0.52, tui: 8, nap: 1.5, v: 44, xa: 45}, chieu: [
    {k: 'keo', n: 'Kẹo Lạc', ta: 'Ba quả, trúng bạn thì hồi máu', hoi: 10, v: V, so: 3, xoe: .15, no: {st: 15, r: 5, hoi: 18}, ai: 'mau'},
    {k: 'mam', n: 'Mâm Cỗ', ta: 'Hồi máu cho bạn ở gần', hoi: 16, lam: 'hoiXuan', hoiMau: 35, giap: 0, giay: 0, xa: 14, ai: 'mau'},
    {k: 'heo', n: 'Heo Ủn', ta: 'Heo ủn địch, hồi máu cho bạn', thu: {con: 'lon', kieu: 'lao', v: 15, giay: 3, rong: 2.6, st: 54, day: 6, hoi: 36, mau: 180}, ai: 'thu_'}]}
};
export const KNV = Object.keys(NV);

// Đồ nghề: nhặt thùng thì được một món, mang một món một lúc
export const DO = {
  ba: {n: 'Ném Ba', ta: 'Quả kế tiếp thành ba quả'},
  to: {n: 'Còn To', ta: 'Quả kế tiếp to và đau gấp rưỡi'},
  banh: {n: 'Bánh Chưng', ta: 'Hồi 50 máu', mau: 50},
  dieu: {n: 'Cánh Diều', ta: 'Bay tới chỗ tâm chỉ', v: 32, cuoi: 1},
  long: {n: 'Lọng Giấy', ta: 'Vòm chặn còn 4 giây', vung: {k: 'long', r: 4, giay: 4}}
};

// số liệu quả câu xa của từng người, tính từ quả thường; người ném thẳng xa (v lớn) thì câu cũng xa hơn
for (const k in NV) {
  const c = NV[k].con;
  c.cau = {n: c.n, st: c.st, nhip: c.nhip * CAU.nhip, v: V * (1 + (c.v - 44) * .012), no: {st: c.st * CAU.st, r: CAU.r, ...(c.cham && {cham: c.cham})}};
}

// Trái tim hồi máu rải ngẫu nhiên trong vòng bo: nhặt thì hồi `mau`, sau `hoi` giây có trái khác mọc ở chỗ khác. Ai đầy máu thì không nhặt được
export const TIM = {so: 12, mau: 35, hoi: 15, xa: 260};

// Máy khéo tới đâu. ne: phần quả bay tới mà máy chạy tránh; don: ném đón đầu và bù gió chuẩn mấy phần; cho: nghỉ thêm giữa hai chiêu
export const KHEO = {de: {ne: .25, don: .5, cho: 5}, vua: {ne: .5, don: .8, cho: 2.5}, kho: {ne: .75, don: 1, cho: 1}};
export const MUC = Object.fromEntries(Object.entries(MUC_CU).map(([k, m]) => [k, {...m, k}]));

// Đường bay: lực (0..1) cần có để ném từ độ cao 0 tới chỗ cách `d` mét, cao hơn `h` mét, theo góc `g`; 9 là không tới nổi
export const vanToc = (c, luc) => V0 + (c.v - V0) * luc;
export const canLuc = (c, d, h, g) => {
  const m = d * Math.tan(g) - h;
  if (m <= 0) return 9;
  const v = Math.sqrt(ROI * d * d / (2 * Math.cos(g) ** 2 * m));
  return v > c.v * 1.001 ? 9 : Math.max(0, (v - V0) / (c.v - V0));
};
export const gocNem = (r, bong = r.ngam) => Math.max(-.6, Math.min(1.35, r.pitch + (bong ? GOC_BONG : GOC)));
