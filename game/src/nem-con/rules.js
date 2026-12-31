// Luật "Đại Chiến Ném Còn": bản đồ, vòng bo, một mạng mỗi người, ô tô, thùng tiếp tế, máy dễ khó đều lấy nguyên của PickGunny (../shooter/rules.js).
// Chỉ đòn đánh là khác: ném còn, bắt còn và sáu chiêu. Mọi con số của phần khác đó nằm ở đây.
import {MUC as MUC_CU} from '../shooter/rules.js';
export * from '../shooter/rules.js';

export const DOI = [
  {k: 'do', n: 'Đội Đỏ', mau: '#ff7a3d'},
  {k: 'xanh', n: 'Đội Xanh', mau: '#5aa0ff'}
];

/* Ném thường. st: sát thương, nhip: giây giữa hai lần ném, tui: số quả trong túi, nap: giây lấy còn mới, v: mét mỗi giây, roi: rơi nhanh cỡ nào, tan: độ lệch tay.
   Giữ ngắm là tụ lực: đủ TU_LUC giây thì quả còn bay nhanh và đau thêm chừng ấy phần */
export const CON = {
  do: {n: 'Còn Lửa Hội', st: 30, nhip: .44, tui: 6, nap: 1.5, v: 48, roi: 7, tan: .008},
  xanh: {n: 'Còn Chàm', st: 21, nhip: .38, tui: 7, nap: 1.5, v: 48, roi: 7, tan: .008}
};
export const TU_LUC = .8, LUC_ST = .8, LUC_V = .55, DAU = 1.6, TO_CON = .12; // DAU: trúng đầu nhân lên; TO_CON: nửa bề ngang quả còn

// Bắt còn: bấm đúng lúc còn sắp tới người. Bắt được thì túi đầy lại và quả ném kế tiếp là Còn Trả Lễ
export const BAT = {mo: .5, hoi: 2.4, lua: 1.8, bot: 3};
export const TRUNG_BOT = .7; // ném trúng một quả thì các chiêu hồi nhanh thêm chừng ấy giây

/* Chiêu. hoi: giây hồi, cho: hồi sẵn lúc vào trận, da: giây lấy đà trước khi ra (địch thấy mà né) */
export const CHIEU = {
  xanh: [
    {k: 'gio', n: 'Còn Gió', hoi: 10, cho: 0, da: .32, st: 40, v: 88, ta: 'Bay thẳng, xuyên qua nhiều người'},
    {k: 'sen', n: 'Khiên Sen', hoi: 16, cho: 0, da: .08, giay: 3, qua: 3, ta: 'Đỡ còn bay tới và hất trả lại'},
    {k: 'suong', n: 'Màn Sương', hoi: 22, cho: 6, da: .22, giay: 6, r: 6, mau: 4, ta: 'Che mắt địch, đội mình đứng trong được hồi máu'}
  ],
  do: [
    {k: 'phao', n: 'Pháo Hoa', hoi: 11, cho: 0, da: .26, st: 52, v: 32, roi: 11, r: 5, ta: 'Nổ bột màu, trúng mọi địch đứng gần'},
    {k: 'doi', n: 'Còn Dội', hoi: 9, cho: 0, da: .16, st: 28, them: 10, nay: 4, v: 40, roi: 3, tim: 16, ta: 'Nảy tường tìm địch đang nấp, càng nảy càng đau'},
    {k: 'mua', n: 'Mưa Còn', hoi: 26, cho: 10, da: .4, st: 17, r: 6, bao: 1.1, giay: 3, xa: 60, ta: 'Trút còn xuống một vùng, vòng đỏ báo trước'}
  ]
};

// Máy khéo tới đâu. bat: phần còn bay tới mà máy bắt hay đỡ được, don: ném đón đầu chuẩn mấy phần, cho: nghỉ thêm giữa hai chiêu
export const KHEO = {de: {bat: .06, don: .6, cho: 5}, vua: {bat: .16, don: .85, cho: 2.5}, kho: {bat: .3, don: 1, cho: 1}};
export const MUC = Object.fromEntries(Object.entries(MUC_CU).map(([k, m]) => [k, {...m, k}]));
