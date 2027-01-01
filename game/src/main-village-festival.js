// Như main-village.js nhưng có Đêm hội Tết. Đêm hội đang tạm ẩn (concert/on.js) nên gói này chỉ tải khi công tắc đó bật.
import {demHoi} from './concert/index.js';
import {vaoXa} from './village/start-online.js';

vaoXa(demHoi);
