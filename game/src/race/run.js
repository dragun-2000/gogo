// Chạy lần lượt các phần của một chế độ (trận đua: race/index.js, xã: village/parts.js).
// Mỗi phần nhận chung một đối tượng `game`: đọc thứ mình cần, ghi thêm thứ mình làm ra. Thứ tự trong danh sách là thứ tự khởi tạo.
import {dungLanLuot} from '../scenes/common/build-steps.js';

// viec: [phần, chữ hiện trên màn tải]. Các phần không chạy liền một mạch (nhường cho màn tải vẽ),
// việc nào cần đủ mọi phần thì xếp vào game.khiXong.
export async function chayPhan(phan, viec, dauVao) {
  const game = {...dauVao, khiXong: []};
  await dungLanLuot(phan, game, new Map(viec), 'tran');
  game.khiXong.forEach(f => f());
  return game;
}
// bản sao của danh sách, chen thêm phần `moi` ngay trước phần `truoc`
export const chen = (phan, truoc, ...moi) => phan.flatMap(p => p == truoc ? [...moi, p] : [p]);
