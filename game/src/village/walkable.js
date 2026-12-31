// Chỗ đi được trong xã: đất, tường, cầu, ngõ, bậc đá. Ghép từ đường chính, đường trường mầm non và Thác Mây.
import {MAN} from '../data/tracks.js';
import {MAN_XA} from '../network/protocol.js';
import {tra, banDoNen} from './ground-map.js';
import {banDoNho} from './minimap.js';
import * as T from 'three';
import {matDi} from './region/walk.js';
import {sanVuon} from '../data/doanh-thu-garden.js';

export const RONG = 45; // đi xa đường nhiều nhất chừng này mét
const BK = .3; // bề ngang người

export function choDi(game, {VV}) {
  const {D, TRUOC, scene, P, gy, $, rN} = game;
  // có vùng rộng thì đi được cả tuyến đường trong vùng, không thì chỉ đoạn quanh ngã tư
  const {a, b} = MAN[MAN_XA], mTai = y => { let k = 0; while (k < D.L.length - 1 && D.L[k][1] < y) k++; return (k - D.S) * 4; };
  const dau = VV ? mTai(D.Y0 + 60) : a - 30, cuoi = VV ? mTai(D.Y0 + D.ny * D.CS - 60) : b + 60;
  // xã dựng sẵn thì mặt đất đã đo sẵn, theo đúng thứ tự gọi ở đây
  let soNen = 0;
  const doNen = (...q) => game.san ? tra(game.san.dat[soNen++]) : banDoNen(...q);
  const nenGan = doNen({truoc: TRUOC, scene, P, gy, cay: window.DBG.DS.cay}, {a: dau, b: cuoi, rong: RONG});
  const veNho = banDoNho($('xa-nho'), {D, a: a - 30, b: b + 60, V: VV});
  const trongGan = (x, z) => {
    const r = rN(x, -z, RONG + 6);
    if (!r || r.d > RONG)
      return false;
    const m = (r.f - D.S) * 4;
    return m > dau && m < cuoi;
  };
  // đường ngã tư vào trường mầm non: đo từ lưới như đường chính, rộng thêm cho hết sân trường
  const duongTruong = () => {
    if (!game.ghep)
      return [];
    const {c3, dx, dy} = game.ghep, dai = (c3.N - 1) * 4 - 30, rong = 70;
    const P3 = (m, t, h = 0) => { const p = c3.Pt(m / 4, t, h); return new T.Vector3(p[0] + dx, p[2], -(p[1] + dy)); };
    return [{
      nen: doNen({truoc: TRUOC, scene, P: P3, gy, cay: window.DBG.DS.cay}, {a: 60, b: dai, rong}),
      trong: (x, z) => { const r = c3.rN(x - dx, -z - dy, rong); return !!r && r.d < rong - 4 && r.f * 4 > 64 && r.f * 4 < dai - 4; }
    }];
  };
  // quanh Thác Mây: sàn cầu, bậc đá, sân quán đều đi được
  const quanhThac = () => {
    if (!game.thacMay)
      return [];
    const {HL3, c2, dx, dy} = game.thacMay, r = 236, x0 = (HL3.x0 + HL3.x1) / 2, P2 = (m, t) => ({x: x0 + t, z: -(HL3.y0 + m)});
    return [{
      nen: doNen({truoc: TRUOC, scene, P: P2, gy, cay: window.DBG.DS.cay}, {a: 12, b: HL3.y1 - HL3.y0 - 12, rong: r - 10, duong: false, buoc: 4, cau: (x, y) => c2.cau(x - dx, y - dy)}),
      trong: (x, z) => Math.abs(x - x0) < r - 6 && -z > HL3.y0 + 6 && -z < HL3.y1 - 6
    }];
  };
  // Vườn Hoa Doanh Thu: sàn chòi, cầu đỏ, bè tre; không lội xuống suối
  const vuonHoa = () => {
    if (!VV)
      return [];
    const san = (x, y) => sanVuon(VV, x, y), nen = doNen({truoc: TRUOC, scene, P: (m, t) => ({x: -3196 + m, z: -(5164 + t)}), gy: VV.cao, cay: window.DBG.DS.cay}, {a: 10, b: 102, rong: 22, duong: false, buoc: 4, cau: san});
    return [{
      nen: {...nen, chan: (x, z) => nen.chan(x, z) || VV.coGi(x, -z) & 8 && san(x, -z) < -1e8 && VV.ganSong(x, -z, 9)?.d < .6},
      trong: (x, z) => x > -3194 && x < -3088 && -z > 5136 && -z < 5188
    }];
  };
  const nen = VV ? matDi({V: VV, GAN: [{nen: nenGan, trong: trongGan}, ...duongTruong(), ...quanhThac(), ...vuonHoa()], D, gy, cay: window.DBG.DS.cay}) : {...nenGan, trong: trongGan};
  const {trong} = nen;
  const vuong = (x, z) => {
    for (const [i, j] of [[0, 0], [BK, 0], [-BK, 0], [0, BK], [0, -BK]])
      if (nen.chan(x + i, z + j))
        return true;
    return false;
  };
  const thoang = (x, z, r) => {
    for (let i = -r; i <= r; i += .5)
      for (let j = -r; j <= r; j += .5)
        if (nen.chan(x + i, z + j))
          return false;
    return true;
  };
  return {nen, thoang, vuong, trong, dau, cuoi, veNho};
}
