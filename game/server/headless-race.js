// Chạy đúng bộ luật trong src/tran trên máy chủ, không vẽ gì.
// Luật chỉ dùng toạ độ trên đường (mét dọc, mét ngang), nên máy chủ coi đường là thẳng tắp.
import fs from 'node:fs';
import * as T from 'three';
import {MAN} from '../src/data/tracks.js';
import {LUAT, SO_NGUOI} from '../src/network/protocol.js';
import {nen} from '../src/race/core/base.js';
import {vatPham} from '../src/race/world/trap-models.js';
import {trangThai} from '../src/race/core/state.js';
import {bay} from '../src/race/world/traps.js';
import {phucKich} from '../src/race/world/ambush.js';
import {chieuLuat} from '../src/race/skills/skill-rules.js';
import {tranDau} from '../src/race/core/race-rules.js';
import {nhip} from '../src/race/core/tick.js';

const khong = () => {};
const SO_DO = JSON.parse(fs.readFileSync(new URL('./cover-spots.json', import.meta.url), 'utf8'));

// Số đo nhà cửa hai bên đường, trả lời giống hệt hàm dò tường trên máy người chơi
function choNap(man) {
  if (!SO_DO[man]) throw Error(`cover-spots.json thiếu bản đồ ${man}, chạy lại: npm run export-cover`);
  const {a, xa, cao, CHO} = SO_DO[man];
  const o = (B, m, s) => {
    const L = B[s < 0 ? 0 : 1];
    return L[Math.max(0, Math.min(L.length - 1, Math.round(m - a)))];
  };
  return {
    doT: (m, s, h, xaNhat = 17) => {
      const d = o(xa[h > 1.2 ? 1 : 0], m, s);
      return d != null && d < xaNhat ? {d} : null;
    },
    datY: (m, t, h = 0) => new T.Vector3(m, o(cao, m, Math.sign(t)) + .06 + h, -t),
    CHO: CHO.map(q => ({...q, p: new T.Vector3(q.m, .06, -q.s * q.d), n: new T.Vector3(0, 0, q.s)}))
  };
}

export function taoTran(man, {rieng, bao, keu, hieu}) {
  const nguoi = new T.Group();
  const game = {
    chg: MAN[man].c, soNguoi: SO_NGUOI, luatRieng: LUAT, chiMan: man, choNap: choNap(man), rieng,
    bong: {}, // xem chonBong trong room.js
    scene: Object.assign(new T.Scene(), {fog: new T.Fog('#fff', 1, 9)}),
    sun: {shadow: {}}, D: {S: 0}, PO: [], gy: () => 0, rN: () => null,
    Pt: (f, t, z) => [f * 4, t, z]
  };
  nen(game);
  Object.assign(game, {
    cv: () => new T.Texture(), bM: new T.MeshBasicMaterial(), nguoiChay: () => ({g: nguoi, th: nguoi}), setHero: khong,
    toeChieu: khong, keu, hieu
  });
  vatPham(game);
  Object.assign(game, {cX: new T.Group(), cD: new T.Group()});
  for (const phan of [trangThai, bay, phucKich, chieuLuat, tranDau, nhip]) phan(game);
  game.bao = bao;
  game.kho = 'vua';
  game.M = MAN[man];
  game.G = {auto: false};
  return game;
}
