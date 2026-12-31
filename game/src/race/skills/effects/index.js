// Hình riêng của từng chiêu. Mỗi chiêu có hai trong ba phần:
//   don(rộng, dài, bán kính, tầm)  lúc ra đòn, đặt ở mục tiêu, giữa vùng trúng hoặc chân người ra chiêu tuỳ kiểu đòn
//   dinh()                         trên người đang bị chậm hoặc bị giữ
//   chay()                         trên người đang tăng tốc
// Mỗi phần trả về {G, ve}. ve(x, ...) vẽ lại theo giây x, không nhớ gì từ khung trước, nên dùng lại được.
import trungTrac from './wren.js';
import sonTinh from './cliff.js';
import lacLongQuan from './reef.js';
import thanhGiong from './anvil.js';
import auCo from './opal.js';
import leLoi from './ward.js';
import nguyenHue from './rory.js';
import hungDao from './thorn.js';

export const HINH = {...trungTrac, ...sonTinh, ...lacLongQuan, ...thanhGiong, ...auCo, ...leLoi, ...nguyenHue, ...hungDao};
