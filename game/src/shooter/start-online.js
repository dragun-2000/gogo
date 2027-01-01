// Vào Shoot hoặc Ném còn ở bản web. Dùng chung bản đồ với xã, chỉ nạp khu của mình: nhà cửa trong `toi` mét, mặt đất trong `dat` mét.
import {dungChang1} from '../scenes/stage-1/index.js';
import {moSan} from '../village/baked/load.js';
import {SUC} from '../graphics/device.js';
import {NGA_TU} from './roads.js';

export const vaoKhuDau = vao => (async () => {
  await window.TAI.duLieu; // ui/loading/online.js đã bắt đầu tải từ lúc trang vừa mở
  const x = NGA_TU[0], z = -NGA_TU[1];
  const san = await moSan({nen: 1, toi: [650, 330, 330][SUC], dat: SUC ? 340 : Infinity, ...(SUC && {o: [110, 60], trong: {x, z, r: 480 + 240}, giu: SUC < 2 && {x, z, r: 480 + 170}})})
    .catch(e => { console.warn(e); return null; });
  return vao(dungChang1, san);
})().catch(e => { window.TAI.hong(e); throw e; });
