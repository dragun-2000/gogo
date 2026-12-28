// Điểm bắt đầu của bản chơi chung (nhiều người). Chỉ dùng một đường ở cảnh 1.
import {dungChang1} from './scenes/stage-1/index.js';
import {vaoTran} from './scenes/enter-race.js';
import {khach} from './network/client.js';
import {MAN_CHUNG, SO_NGUOI} from './network/protocol.js';

setTimeout(() => vaoTran(dungChang1({chiMan: MAN_CHUNG}), 1, {soNguoi: SO_NGUOI, chiMan: MAN_CHUNG, khach: true, chen: khach}), 30);
