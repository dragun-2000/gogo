// Đồ nhặt của PickGunny: thùng đạn dược (giáp, bom, khói), túi cứu thương (máu bơm), súng nằm trên đất. Ném còn dùng crates.js.
// Mỗi món: {k: 'thung' | 'kim' | 'sung', x, y, z, cao: còn cách đất mấy mét khi thả dù, to: thùng lớn, s: khẩu súng, dan: số đạn trong băng}
import {BOM_MAU, DO_THUNG, DU, SO_KIM, SO_THUNG, SUNG, SUNG_DU, SUNG_RAI} from './rules.js';
import {TAM} from './zone.js';
import {NHA} from './roads.js';

const GIUA = 1180; // ngã tư nằm ở mét này dọc phố
export function tiepTe({khu, P, van, bao}) {
  const L = van.thung = [];
  let hen = 0;
  const cho = (r0, r1) => { // một chỗ trống ngẫu nhiên, cách ngã tư từ r0 tới r1 mét
    const g = Math.random() * 6.283, r = Math.sqrt(r0 * r0 + Math.random() * (r1 * r1 - r0 * r0));
    return khu.cho(TAM.x + Math.sin(g) * r, TAM.z + Math.cos(g) * r);
  };
  const dat = (p, o) => { const q = {...p, y: khu.nen.cao(p.x, p.z) ?? 0, cao: 0, ...o}; L.push(q); return q; };
  const sung = s => ({k: 'sung', s, dan: SUNG[s].bang});
  const rai = (o, r0, r1, xa) => { // rải một món, cách món cùng loại ít nhất `xa` mét
    for (let n = 0; n < 12; n++) {
      const p = cho(r0, r1);
      if (n == 11 || !L.some(q => q.k == o.k && Math.hypot(q.x - p.x, q.z - p.z) < xa)) return dat(p, o);
    }
  };
  const VUNG = [[15, 80], [80, 200], [200, 330]];
  return {
    moi() {
      L.length = hen = 0;
      // ngay trước mặt mỗi đội bày sẵn ba khẩu và hai túi cứu thương: chọn lối đánh từ đầu trận
      NHA.forEach(m => {
        const s = Math.sign(GIUA - m), o = (d, t) => { const a = P(m + s * d, t); return khu.cho(a.x, a.z); };
        ['ong-vang', 'hoa-cai', 'mat-ung'].forEach((k, i) => dat(o(9, (i - 1) * 2.6), sung(k)));
        dat(o(13, -1.6), {k: 'kim'});
        dat(o(13, 1.6), {k: 'kim'});
      });
      for (let i = 0; i < SO_THUNG; i++) rai({k: 'thung'}, ...VUNG[i < 5 ? 0 : i < 10 ? 1 : 2], 35);
      for (let i = 0; i < SO_KIM; i++) rai({k: 'kim'}, ...VUNG[i < 7 ? 0 : i < 14 ? 1 : 2], 25);
      SUNG_RAI.forEach((s, i) => rai(sung(s), ...VUNG[i < 5 ? 0 : 1], 30));
    },
    dot(i) { // đợt bo thứ i vừa bắt đầu
      for (let n = 0; n < 4; n++) rai({k: 'kim'}, 5, van.bo.rSau * .9, 20);
      if (!DU.includes(i))
        return;
      const q = dat(cho(10, van.bo.rSau * .8), {k: 'thung', cao: 70, to: true});
      dat(khu.cho(q.x + 2.4, q.z), {...sung(SUNG_DU[Math.random() * SUNG_DU.length | 0]), cao: 70});
      bao({k: 'tha', q});
    },
    // người chết để lại khẩu súng đang mang và một túi cứu thương
    roi(r) {
      dat(khu.cho(r.x + .8, r.z), {k: 'sung', s: r.sung, dan: r.cam == 'dai' ? r.dan : r.danKhac});
      dat(khu.cho(r.x - .8, r.z), {k: 'kim'});
    },
    gan(r, xa = 1.9) { // khẩu súng khác loại nằm gần nhất
      let tot = null;
      for (const q of L) {
        if (q.k != 'sung' || q.s == r.sung || q.cao > 0) continue;
        const d = Math.hypot(q.x - r.x, q.z - r.z);
        if (d < xa) { xa = d; tot = q; }
      }
      return tot;
    },
    nhip(dt) {
      // vòng bo đứng yên rồi thì lâu lâu lại có thêm túi cứu thương ở giữa, kéo hai đội ra tranh
      if (van.bo.con == Infinity && (hen += dt) > 25) {
        hen = 0;
        if (L.filter(q => q.k == 'kim' && Math.hypot(q.x - TAM.x, q.z - TAM.z) < van.bo.r).length < 4) rai({k: 'kim'}, 5, van.bo.r * .6, 15);
      }
      for (let i = L.length; i--;) {
        const q = L[i];
        if (q.cao > 0) {
          q.cao = Math.max(0, q.cao - dt * 5);
          continue;
        }
        if (q.k == 'sung')
          continue;
        const g = DO_THUNG[q.to ? 'to' : 'nho'], kim = q.k == 'kim';
        const r = van.ds.find(r => r.chet < 0 && r.guc < 0 && Math.hypot(r.x - q.x, r.z - q.z) < (r.xe ? 2.6 : 1.5) &&
          (kim ? r.kim < BOM_MAU.toiDa : q.to || r.giap < g.giap || r.bom < g.bom || r.khoi < g.khoi)); // đủ rồi thì để lại cho người khác
        if (!r)
          continue;
        if (kim) r.kim++;
        else {
          r.giap = Math.max(r.giap, g.giap);
          r.bom = Math.max(r.bom, g.bom);
          r.khoi = Math.max(r.khoi, g.khoi);
          r.kim = Math.min(BOM_MAU.toiDa, r.kim + g.kim);
        }
        L.splice(i, 1);
        bao({k: 'nhat', r, q});
      }
    }
  };
}
