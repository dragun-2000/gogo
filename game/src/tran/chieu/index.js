// Hình riêng của từng chiêu. Mỗi chiêu có hai trong ba phần:
//   don(rộng, dài, bán kính, tầm)  lúc ra đòn, đặt ở mục tiêu, giữa vùng trúng hoặc chân người ra chiêu tuỳ kiểu đòn
//   dinh()                         trên người đang bị chậm hoặc bị giữ
//   chay()                         trên người đang tăng tốc
// Mỗi phần trả về {G, ve}. ve(x, ...) vẽ lại theo giây x, không nhớ gì từ khung trước, nên dùng lại được.
import trungTrac from './trung-trac.js';
import sonTinh from './son-tinh.js';
import lacLongQuan from './lac-long-quan.js';
import thanhGiong from './thanh-giong.js';
import auCo from './au-co.js';
import leLoi from './le-loi.js';
import nguyenHue from './nguyen-hue.js';
import hungDao from './hung-dao.js';

export const HINH = {...trungTrac, ...sonTinh, ...lacLongQuan, ...thanhGiong, ...auCo, ...leLoi, ...nguyenHue, ...hungDao};
