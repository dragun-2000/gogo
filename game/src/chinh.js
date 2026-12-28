// Điểm bắt đầu của game: dựng cảnh ghi trong địa chỉ trang rồi vào trận.
import {dungChang1} from './canh/chang-1/index.js';
import {dungChang2} from './canh/chang-2/index.js';
import {dungChang3} from './canh/chang-3/index.js';
import {vaoTran} from './canh/vao-tran.js';
import {CHG} from './giao-dien/chuyen-canh.js';

const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};

// chờ một nhịp để trang kịp hiện dòng "Đang dựng đường chạy"
setTimeout(() => vaoTran(DUNG[CHG](), CHG), 30);
