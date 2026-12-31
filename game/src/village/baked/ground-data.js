// Mở bản đồ nền đã đo sẵn. Không đụng tới hình: trang chơi (load.js) và máy chủ bắn súng (server/shooter-map.js) cùng dùng.
import {DAT, Doc} from './coding.js';

// mặt đất để đi lại (village/ground-map.js)
export function moDat({n, p, dinh, ...q}, b) {
  const d = new Doc(b), co = b.subarray(0, n);
  d.i = n;
  const M = Array.from(co, c => {
    if (!c)
      return null;
    const san = new Int16Array(1024);
    d.so(1024, 32, (i, v) => { san[i] = v; });
    return {san};
  });
  for (const m of M)
    if (m) m.co = d.byte(new Uint8Array(1024), 32);
  for (const m of M)
    if (m && dinh) m.dinh = d.byte(new Uint8Array(1024), 32);
  return {...q, M, kSan: 1 / DAT, kDinh: 1 / dinh};
}
