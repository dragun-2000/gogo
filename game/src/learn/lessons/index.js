// Danh sách bài học. Thêm bài: viết một tệp nội dung cạnh tệp này rồi thêm một dòng. Chỉ có chữ, không có hình, nên trang chọn đọc được mà vẫn nhẹ.
import {DO_DUNG} from './school-things.js';

export const BAI = [DO_DUNG];
export const baiTrongDiaChi = () => BAI.find(b => b.ma == /[#&]bai=([\w-]+)/.exec(location.hash)?.[1]);
