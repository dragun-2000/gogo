// Luật "PickGunny": hai đội bắt đầu ở hai đầu khu, vòng an toàn thu dần về ngã tư, đội nào không còn ai đứng thì thua.
// Máu không tự hồi: phải nhặt túi cứu thương rồi bơm. Hết máu thì gục, đồng đội cứu dậy được.
// Mọi con số của chế độ này nằm ở đây. Không đụng tới hình ảnh.
export const DOI = [
  {k: 'ke-trom', n: 'Đội Hổ', mau: '#ff7a3d'},
  {k: 'canh-sat', n: 'Đội Sấm', mau: '#5aa0ff'}
];
export const BAT_TU = 2;
export const TOC = 4.6, TOC_NHANH = 7, TOC_NGAM = 2.6, VJ = 4.6, G = 13;
export const MAU = 100;
// Bơm máu: mất `giay` giây, được `mau`, mang nhiều nhất `toiDa` ống; đang bơm thì đi chậm và không bắn được, bấm lần nữa thì thôi bơm (ống còn nguyên)
export const BOM_MAU = {mau: 50, giay: 2.2, toiDa: 3, toc: 2.8};
// Gục: còn `mau` máu để địch phải bắn thêm, bò chậm, hết `giay` giây không ai cứu thì chết. Đồng đội đứng cạnh `cuu` giây là dậy với `day` máu
export const GUC = {mau: 60, giay: 20, toc: 1.3, cuu: 3, xa: 1.9, day: 40};

/* Vòng bo: đứng yên `cho` giây, rồi thu trong `thu` giây tới bán kính `r`. st: máu mất mỗi giây khi đứng ngoài, tính từ lúc đợt này bắt đầu.
   Đợt cuối dừng ở một vùng đủ rộng rồi đứng yên mãi: trận không có giờ kết thúc, đánh tới khi một đội chết hết. */
export const R_DAU = 480;
export const BO = [
  {cho: 30, thu: 40, r: 300, st: 1},
  {cho: 22, thu: 35, r: 170, st: 2},
  {cho: 25, thu: 30, r: 110, st: 3}
];

/* Súng. st: sát thương thân mỗi viên, dau: trúng đầu nhân mấy, nhip: giây giữa hai phát, tan: độ tản, ngam: còn bao nhiêu phần tản khi ngắm, giat: nòng hất thêm độ tản,
   hat: nòng hất lên bao nhiêu (trên màn hình), xa: quá nửa tầm này thì yếu dần, toc: đi nhanh chậm hơn bao nhiêu, zoom: ngắm thì thu góc nhìn bao nhiêu độ, ong: có ống ngắm, vien: số viên mỗi phát.
   Trúng thân liên tục thì chừng một giây mới hạ xong một người đầy máu. Thứ tự các khẩu là số gửi qua mạng: thêm khẩu mới thì thêm ở cuối. */
export const SUNG = {
  'canh-sat': {n: 'Lôi Phong', st: 11, dau: 1.7, nhip: .105, bang: 30, nap: 2.0, tan: .010, ngam: .35, giat: .0075, hat: .0060, xa: 95, toc: 1, zoom: 49, ong: true},
  'ke-trom': {n: 'Hắc Hổ', st: 13, dau: 1.7, nhip: .128, bang: 45, nap: 2.7, tan: .014, ngam: .35, giat: .0100, hat: .0095, xa: 95, toc: 1, zoom: 49, ong: true},
  luc: {n: 'Súng lục', st: 14, dau: 1.8, nhip: .2, bang: 12, nap: 1.3, tan: .012, ngam: .5, giat: .0110, hat: .0090, xa: 50, toc: 1.1, zoom: 16},
  'ong-vang': {n: 'Ong Vàng', st: 8, dau: 1.5, nhip: .068, bang: 36, nap: 1.7, tan: .019, ngam: .55, giat: .0050, hat: .0042, xa: 42, toc: 1.08, zoom: 16},
  'hoa-cai': {n: 'Hoa Cải', st: 8, dau: 1, nhip: .85, bang: 6, nap: 2.7, tan: .050, ngam: .75, giat: .0200, hat: .0260, xa: 26, toc: 1, zoom: 12, vien: 8},
  'mat-ung': {n: 'Mắt Ưng', st: 68, dau: 2, nhip: 1.35, bang: 5, nap: 3.0, tan: .045, ngam: .03, giat: .0200, hat: .0300, xa: 320, toc: .94, zoom: 57, ong: true},
  'trau-rung': {n: 'Trâu Rừng', st: 12, dau: 1.5, nhip: .09, bang: 80, nap: 4.4, tan: .022, ngam: .45, giat: .0060, hat: .0075, xa: 100, toc: .84, zoom: 24},
  // phóng tên lửa: xem HOA_TIEN. st ở đây là khi trúng giữa tâm nổ
  'hoa-tien': {n: 'Hỏa Tiễn', st: 95, dau: 1, nhip: 1, bang: 1, nap: 3.6, tan: .016, ngam: .2, giat: .0250, hat: .0340, xa: 220, toc: .86, zoom: 30, no: true}
};
// Đạn của Hỏa Tiễn: bay cầu vồng (người dùng chốt 01/01/2027), ra nòng `v` mét mỗi giây rồi rơi dần theo `g`, chạm đất, nhà, xe hay người mới nổ, không bao giờ nổ giữa trời.
// Xa nhất chừng 300 m khi chếch lên 45 độ. Mọi địch trong `r` mét đều dính, càng xa tâm càng nhẹ. xe: hại xe gấp mấy lần.
// Nổ gần quá thì người bắn cũng dính nửa phần, nên đứng cách hơn `gan` mét hãy bắn
export const HOA_TIEN = {v: 55, g: 9.8, r: 8.5, xe: 4, gan: 10};
// phải chếch nòng lên bao nhiêu để rơi trúng chỗ cách `d` mét, cao hơn nòng `h` mét; xa quá tầm thì chếch 45 độ
export const gocCau = (d, h) => {
  const {v, g} = HOA_TIEN, k = v ** 4 - g * (g * d * d + 2 * h * v * v);
  return k < 0 ? Math.PI / 4 : Math.atan2(v * v - Math.sqrt(k), g * d);
};
export const KHAU = Object.keys(SUNG);
export const sungCua = r => SUNG[r.cam == 'dai' ? r.sung : 'luc']; // khẩu đang cầm trên tay
export const DOI_SUNG = .4; // đổi súng xong chờ bấy nhiêu giây mới bắn được
// Súng nằm rải trên bản đồ; khẩu mạnh hay có trong thùng thả dù
export const SUNG_RAI = ['ong-vang', 'hoa-cai', 'mat-ung', 'ong-vang', 'hoa-cai', 'trau-rung', 'ong-vang', 'hoa-cai', 'mat-ung', 'hoa-tien'], SUNG_DU = ['mat-ung', 'trau-rung', 'hoa-tien'];
export const SUNG_BAY = ['ong-vang', 'hoa-cai', 'mat-ung', 'hoa-tien']; // bày sẵn trước mặt mỗi đội
export const BOM = {
  'canh-sat': {n: 'Sấm Chớp', cho: 1.4, r: 13, st: 20, rST: 4, mu: 3.6}, // choáng: lóa mắt, sát thương ít
  'ke-trom': {n: 'Tử Thần 13', cho: 2.6, r: 7.5, st: 80, rST: 7.5, mu: 0}
};
export const SO_BOM = 2;
export const KHOI = {cho: 1.1, r: 5.5, giay: 13, so: 1, toiDa: 2}; // lựu đạn khói: che mắt cả người lẫn máy, hai đội như nhau

// Thùng của ném còn (crates.js)
export const THUNG = {nho: {giap: 50, mau: 30, bom: 2}, to: {giap: 100, mau: 100, bom: 4}}, SO_THUNG = 14, DU = [1, 2];
// Đồ nhặt của PickGunny (supplies.js). Thùng cho giáp, bom, khói; muốn máu phải nhặt túi cứu thương. Thùng to thả dù ở đầu đợt bo thứ `DU`, kèm một khẩu mạnh
export const DO_THUNG = {nho: {giap: 50, bom: 2, khoi: 1, kim: 0}, to: {giap: 100, bom: 4, khoi: 2, kim: 2}}, SO_KIM = 18;
export const LOAI_DO = ['thung', 'kim', 'sung']; // số gửi qua mạng

/* Ô tô. mau: sức chịu, toc: mét mỗi giây trên đường, ngoai: còn bao nhiêu phần khi ra khỏi đường, ga: gia tốc,
   be: góc bẻ lái, vai: thân xe che đạn tới độ cao này */
export const O_TO = {
  uoat: {mau: 650, toc: 16, ngoai: .75, ga: 7, be: .60, vai: 1.12},
  bantai: {mau: 900, toc: 14.5, ngoai: .65, ga: 5.5, be: .56, vai: 1.12},
  lua: {mau: 420, toc: 22, ngoai: .38, ga: 11, be: .52, vai: .86},
  bao: {mau: 440, toc: 21, ngoai: .42, ga: 10, be: .52, vai: .86},
  set: {mau: 400, toc: 23, ngoai: .34, ga: 12, be: .52, vai: .86}
};
export const DAN_XE = 1; // đạn trúng xe ăn bằng này
export const XE_MOI = 45; // xe nổ xong bấy nhiêu giây thì có xe mới ở chỗ cũ

export const MAY_MAY = .7; // máy bắn máy nhẹ tay, để trận không tàn ngay lần chạm mặt đầu tiên
export const MUC = {
  de: {n: 'Dễ', st: .45, lech: .060, phan: .75}, vua: {n: 'Vừa', st: .7, lech: .040, phan: .48}, kho: {n: 'Khó', st: .95, lech: .024, phan: .28}
};
