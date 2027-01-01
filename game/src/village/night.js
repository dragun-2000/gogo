// Trời của xã theo giờ Việt Nam: tối lúc 18 giờ, sáng lúc 6 giờ. Hình đêm ở concert/night-only.js.
import {demTheoGio} from '../concert/night-only.js';
import {gioVN, laDem} from '../concert/clock.js';

export const demXa = game => demTheoGio(game, () => laDem(gioVN()));
