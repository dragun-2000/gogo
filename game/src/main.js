// Điểm bắt đầu của game: dựng cảnh ghi trong địa chỉ trang rồi vào trận.
import {dungChang1} from './scenes/stage-1/index.js';
import {dungChang2} from './scenes/stage-2/index.js';
import {dungChang3} from './scenes/stage-3/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {CHG} from './ui/scene-switch.js';

const DUNG = {1: dungChang1, 2: dungChang2, 3: dungChang3};

// chờ một nhịp để trang kịp hiện dòng "Đang dựng đường chạy"
setTimeout(() => vaoTran(DUNG[CHG](), CHG), 30);
