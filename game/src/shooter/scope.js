// Ống ngắm và phần báo tâm đang chỉ vào ai: kính tròn, vạch đo, tên và khoảng cách của địch, khung đánh dấu địch đang lộ trong kính.
import * as T from 'three';
import {sungCua} from './rules.js';

export function ongNgam({$, cam, van}) {
  const o = $('bs-ong'), ai = $('bs-ai'), L = [], v = new T.Vector3(), cu = {};
  let hen = 0;
  const thay = new Map();
  return {
    // z: 0 chưa ngắm .. 1 đang nhìn qua kính; tren: địch ở đúng tâm
    ve(dt, z, tren) {
      const r = van.toi, kinh = z > .6 && r.nap < 0 && r.tiem < 0 && !!sungCua(r).ong;
      if (cu.k !== kinh) o.hidden = !(cu.k = kinh);
      const co = tren && r.chet < 0;
      if (cu.co !== !!co) ai.hidden = !(cu.co = !!co);
      if (co) {
        const c = `${tren.ten}${tren.guc >= 0 ? ' (gục)' : ''}, ${Math.round(Math.hypot(tren.x - r.x, tren.z - r.z))} m`;
        if (cu.c !== c) ai.firstChild.textContent = cu.c = c;
        const m = Math.max(0, tren.mau / 100).toFixed(2);
        if (cu.m !== m) ai.lastChild.firstChild.style.transform = `scaleX(${cu.m = m})`;
      }
      if (cu.d !== !!(kinh && co)) o.classList.toggle('dich', cu.d = !!(kinh && co));
      // đang ngắm thì khoanh những địch đang lộ ra; mỗi 0,15 giây xem lại một lần cho nhẹ
      if ((hen -= dt) < 0) {
        hen = .15;
        thay.clear();
        if (z > .3 && r.chet < 0)
          for (const q of van.ds)
            if (q.doi != r.doi && q.chet < 0 && van.thay(r, q))
              thay.set(q, 1);
      }
      let n = 0;
      for (const q of thay.keys()) {
        v.set(q.x, q.y + q.h + .95, q.z).project(cam);
        if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || q.chet >= 0) continue;
        const e = L[n] ??= $('bs-khoanh').appendChild(document.createElement('i')), d = Math.hypot(q.x - r.x, q.z - r.z), c = innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360) / d * 2.1;
        n++;
        e.hidden = false;
        e.style.cssText = `width:${c * .62 | 0}px;height:${c | 0}px;transform:translate(${(v.x * .5 + .5) * innerWidth}px,${(-v.y * .5 + .5) * innerHeight}px) translate(-50%,-50%)`;
      }
      for (; n < L.length; n++) L[n].hidden = true;
    }
  };
}
