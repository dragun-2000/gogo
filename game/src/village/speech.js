// Lời chat chung hiện thành bong bóng trên đầu người vừa nói, nếu họ đang ở trong tầm nhìn.
import * as T from 'three';

const LAU = 7, TOI_DA = 8, GAN = 42, GAN_CAO = 320; // giây; số bong bóng cùng lúc; mét khi đi bộ và khi nhìn từ trên cao

export function bongChat(game, {o, vt, nguoi, vang}) {
  const {$, cam} = game, L = [], v = new T.Vector3();
  const noi = (q, laToi) => {
    const cu = L.findIndex(b => b.id == q.id);
    if (cu >= 0)
      L.splice(cu, 1)[0].e.remove();
    if (L.length >= TOI_DA)
      L.shift().e.remove();
    const e = document.createElement('p');
    e.className = 'bong';
    e.textContent = q.t;
    e.hidden = true;
    $('xa-moc').append(e);
    L.push({id: q.id, laToi, e, con: LAU});
  };
  const ve = dt => {
    for (let i = L.length; i--;) {
      const b = L[i], q = b.laToi ? o.kieu == 'di' ? vt : null : nguoi.get(b.id) || vang.get(b.id);
      if ((b.con -= dt) < 0) {
        b.e.remove();
        L.splice(i, 1);
        continue;
      }
      b.e.hidden = true;
      if (!q || q.x == null || o.kieu == 'soi')
        continue;
      v.set(q.x, q.y + (b.laToi ? vt.h + vt.bay : 0) + 2.45, q.z);
      const xa = v.distanceTo(cam.position);
      v.project(cam);
      if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || xa > (o.kieu == 'cao' ? GAN_CAO : GAN))
        continue;
      b.e.hidden = false;
      b.e.style.opacity = Math.min(1, b.con * 2);
      b.e.style.transform = `translate(-50%,-100%) translate(${((v.x * .5 + .5) * innerWidth).toFixed(1)}px,${((-v.y * .5 + .5) * innerHeight - 14).toFixed(1)}px)`;
    }
  };
  return {noi, ve};
}
