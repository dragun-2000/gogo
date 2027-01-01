// Khởi động xã: nối bộ quản lý khu đã dựng sẵn, chọn mức đồ họa, chạy vòng lặp vẽ.
import * as T from 'three';
import {doanDung} from '../data/tracks.js';
import {CHATLUONG} from '../graphics/quality.js';
import {SUC} from '../graphics/device.js';
import {gonVatLieu, lopVe} from '../graphics/lean-ground.js';
import {phongNet} from '../graphics/sharpen.js';
import {DONGGOI} from '../graphics/mesh-packing.js';
import {quanLy} from './baked/load.js';

export async function khoiDongXa(game) {
  const {scene, R, P, INS, TRUOC, tranh, sun, HET, nho} = game;
  game.G = {tran: game, treo: false}; // cho công cụ kiểm tra
  // thiếu bản dựng sẵn thì tự dựng lấy: chậm hơn nhiều nhưng vẫn chơi được
  const DGC = game.DGC = window.DGC = game.san ? quanLy(game.san, {scene, R}) : DONGGOI({
    T, scene, IM: window.DBG.IM, P, INS, ms: doanDung(1, null),
    themTuyen: game.ghep?.c3.D.L.flatMap(([x, y]) => [x + game.ghep.dx, -y - game.ghep.dy]).concat(game.thacMay?.tuyen || []),
    truoc: TRUOC, tranh
  });
  if (nho.get('dohoa') != 'dep') // người chơi chọn mức Đẹp thì giữ đủ lớp vân của đất
    gonVatLieu(scene, game.san?.VL || []);
  // vẽ từ gần ra xa, trời sau cùng: chỗ bị nhà che khỏi phải tô, đo được nhanh hơn chừng một phần tám
  const lop = lopVe(), {sky} = game;
  R.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || (a.object === sky) - (b.object === sky) || a.renderOrder - b.renderOrder || lop(a) - lop(b) || a.z - b.z || a.id - b.id);
  const CL = window.CL = CHATLUONG({R, sun, HET, TY: window.DBG.TY, DGC, nho, net: phongNet(R, SUC ? 2 : 4)});
  await DGC.cho?.(game.choDau?.() ?? game.san.mat, 300); // khu quanh chỗ sẽ đứng
  const donMau = DGC.mauThu?.();
  await HET.bienDich();
  await HET.napDan();
  donMau?.();
  window.G = game.G; // có G nghĩa là xã đã sẵn sàng
  for (let i = INS.length; i--; )
    if (!INS[i].parent)
      INS.splice(i, 1);
  game.last = performance.now();
  game.nf = 0;
  (function f(now) {
    const ms = now - game.last, dt = Math.min(.1, Math.max(0, ms / 1e3));
    game.last = now;
    if (!game.G.treo && !document.hidden) {
      CL.do(ms);
      game.tick(dt);
      game.ve(dt);
      game.tieng();
    }
    if (++game.nf == 4)
      window.ready2 = 1;
    requestAnimationFrame(f);
  })(game.last);
}
