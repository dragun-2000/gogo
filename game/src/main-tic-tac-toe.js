// Điểm bắt đầu của Cờ X O ở bản web. Sân cờ là cảnh riêng: không tải bản đồ xã, không nối máy chủ trò chơi.
import {vaoCoXO} from './tic-tac-toe/index.js';

vaoCoXO().catch(e => { window.TAI.hong(e); throw e; });
