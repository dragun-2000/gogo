// Mức đồ họa: tự hạ khi máy không kịp, hoặc người chơi chọn
import {SUC} from './device.js';

// net: bộ phóng to có làm nét (sharpen.js) cho các mức vẽ thẳng; không có thì trình duyệt tự kéo giãn, hình nhòe
export function CHATLUONG({R, sun, HET, TY, DGC, nho, net}) {
  const G0 = {};
  for (const k in TY)
    G0[k] = [...TY[k].d];
  const LOAI = {
    dep: {h: .6, m: .75, he: 1, b: 2048, nhe: false}, vua: {h: .22, m: .36, he: .6, b: 1536, nhe: true},
    nhe: {h: 0, m: .22, he: .45, b: 1024, nhe: true}
  },
    BAC = [['dep', 1], ['vua', 1], ['vua', .85], ['vua', .7], ['nhe', .7], ['nhe', .55]],
    TAY = {dep: 0, vua: 1, nhe: 4};
  let kieu = nho.get('dohoa'), bac = 1, tb = 0, dem = 0, cho = 90, cu = '';
  if (!(kieu in TAY))
    kieu = 'tu';

  const co = () => {
    const f = BAC[bac][1], k = Math.min(devicePixelRatio, 1.5) * f;
    HET.net = HET.nhe && net || null;
    R.setPixelRatio(HET.net ? Math.min(devicePixelRatio, SUC ? 1.5 : 2) : k);
    R.setSize(innerWidth, innerHeight);
    HET.net?.co(Math.round(innerWidth * k), Math.round(innerHeight * k));
  };
  const dat = b => {
    HET.bac = bac = b; // đêm hội Tết (concert/index.js) cũng xem số này
    const [k] = BAC[b], l = LOAI[k];
    if (k != cu) {
      cu = k;
      HET.nhe = l.nhe;
      for (const t in TY) {
        const d = G0[t], q = TY[t].d;
        q[0] = d[0] * l.h;
        q[1] = d[1] * l.m;
      }
      DGC.he = l.he;
      if (sun.shadow.mapSize.x != l.b) {
        sun.shadow.mapSize.set(l.b, l.b);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      HET.ep = 1;
      R.shadowMap.needsUpdate = true;
    }
    co();
    tb = dem = 0;
    cho = 40;
  };

  const chon = k => {
    kieu = k;
    nho.set('dohoa', k);
    dat(k == 'tu' ? 1 : TAY[k]);
    document.querySelectorAll('[data-dh]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dh == k));
  };
  HET.tay = 1;
  if (net)
    addEventListener('resize', co);
  chon(kieu);
  if (kieu == 'tu')
    dat(Math.min(5, Math.max(1, (+nho.get('bac') || (SUC > 1 ? 5 : 1)) - 1)));
  cho = 90;
  document.querySelectorAll('[data-dh]').forEach(b => b.onclick = () => chon(b.dataset.dh));
  return {
    do(ms) {
      if (kieu != 'tu' || document.hidden || ms > 1000) // trên một giây: vừa quay lại trang, không phải máy chậm
        return;
      ms = Math.min(ms, 250);
      if (cho > 0) {
        cho--;
        return;
      }
      tb += ms;
      if (++dem < 50 && tb < 2500) // máy rất chậm thì khỏi chờ đủ 50 hình
        return;
      const t = tb / dem;
      tb = dem = 0;
      if (t > 21 && bac < 5 || t > 18.3 && bac < 3) {
        dat(Math.min(5, bac + (t > 70 ? 3 : t > 40 ? 2 : 1)));
        nho.set('bac', bac);
      }
    },
    chon,
    dat,
    get bac() { return bac; } ,
    get ten() { return BAC[bac].join(' '); }
  };
}
