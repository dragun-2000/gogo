// Một nhịp đi, chạy, nhảy, cưỡi và đáp của mình trong xã
import {QUA_NHA, TOC_BAY, TOC_CUOI, HE_NHANH, BAY_CAO} from './skills.js';

const TOC = 6; // chạy trong xã, mét mỗi giây
const TOC_NHANH = 9.5; // giữ Shift

export function nhipDi(game, {phim, can, o, quay, vt, gocGan, dk, vuong, trong, hienNoi, nen, chieu, chieuCua, cong, khiCong, baoNoi}) {
  const {cl, me, VJ, GG} = game;
  // ---- mỗi nhịp
  let bienLuc = -9;
  const buocDi = dt => {
    let x = (phim.d ? 1 : 0) - (phim.a ? 1 : 0) + can.x, y = (phim.s ? 1 : 0) - (phim.w ? 1 : 0) + can.y;
    if (o.khoa)
      x = y = 0;
    quay.yaw += ((phim.q ? 1 : 0) - (phim.e ? 1 : 0)) * dt * 2;
    if (vt.dap) // đang đáp xuống thì không lái
      x = y = 0;
    const caoRoi = vt.bay > QUA_NHA;
    const l = Math.min(1, Math.hypot(x, y)), dich = l * (vt.cuoi ? (caoRoi ? TOC_BAY : TOC_CUOI) * (phim.nhanh ? HE_NHANH : 1) : phim.nhanh ? TOC_NHANH : TOC);
    vt.toc += cl(dich - vt.toc, (vt.cuoi || vt.toc > 12 ? -70 : -30) * dt, (vt.cuoi ? 45 : 22) * dt);
    if (l > .05) {
      const h = quay.yaw + Math.atan2(-x, -y);
      vt.huong += gocGan(h - vt.huong) * (1 - Math.exp(-dt * 14));
      // máy quay từ từ xoay theo hướng đi, trừ lúc người chơi vừa tự xoay
      if (game.tg - dk.keo > 1.2 && y < .3)
        quay.yaw += gocGan(vt.huong - quay.yaw) * Math.min(1, dt * .9) * Math.abs(Math.sin(gocGan(vt.huong - quay.yaw)));
    }
    // đi nhanh thì chia nhỏ bước, kẻo nhảy xuyên tường
    const lan = Math.max(1, Math.ceil(vt.toc * dt / .3)), s = vt.toc * dt / lan, dx = Math.sin(vt.huong) * s, dz = Math.cos(vt.huong) * s;
    let ket = !caoRoi && vuong(vt.x, vt.z);
    const duoc = (X, Z) => {
      if (!trong(X, Z)) {
        if (game.tg - bienLuc > 6)
          hienNoi('Hết địa giới xã Thạch Quảng');
        bienLuc = game.tg;
        return false;
      }
      if (caoRoi)
        return nen.cao(X, Z) != null;
      if (ket)
        return true; // lỡ kẹt trong vật cản thì cho đi ra
      const c = nen.cao(X, Z);
      return c != null && !vuong(X, Z) && c - (vt.y + vt.h) < (vt.cuoi ? 1.6 : .6);
    };
    let di = 0;
    for (let i = 0; i < lan && s > 0; i++) {
      if (duoc(vt.x + dx, vt.z + dz)) {
        vt.x += dx;
        vt.z += dz;
        di += s;
      } else if (duoc(vt.x + dx, vt.z)) {
        vt.x += dx;
        di += Math.abs(dx);
      } else if (duoc(vt.x, vt.z + dz)) {
        vt.z += dz;
        di += Math.abs(dz);
      } else {
        vt.toc = Math.min(vt.toc, .5);
        break;
      }
      ket &&= vuong(vt.x, vt.z);
    }
    vt.di += di;
    const c = nen.cao(vt.x, vt.z) ?? vt.y;
    if (vt.cuoi || vt.bay > 0)
      vt.y += (c - vt.y) * (1 - Math.exp(-dt * (caoRoi ? 5 : 18))); // bay cao thì lượn êm theo sườn đồi
    else if (vt.h <= 0 && vt.y - c > .7) {
      vt.h = vt.y - c; // bước hụt khỏi bậc cao thì rơi
      vt.y = c;
    } else if (vt.h > 0) {
      vt.h = Math.max(.0001, vt.h + vt.y - c);
      vt.y = c;
    } else
      vt.y += (c - vt.y) * (1 - Math.exp(-dt * 18));
    if (vt.cuoi && dk.nhay && !o.khoa) { // đổi bay thấp, bay cao
      if (vt.bayToi || !(vt.bay > QUA_NHA))
        vt.bayToi = vt.bayToi ? 0 : BAY_CAO;
      dk.nhay = false;
      game.keu(320, .2, 'sine', .07, vt.bayToi ? 700 : 200);
    }
    if (vt.dap) {
      const k = 1 - Math.exp(-dt * 5), xa_ = Math.hypot(vt.dap.x - vt.x, vt.dap.z - vt.z);
      vt.x += (vt.dap.x - vt.x) * k;
      vt.z += (vt.dap.z - vt.z) * k;
      if (xa_ < .15)
        Object.assign(vt, vt.dap);
      // còn trên mái nhà thì chưa hạ
      vt.bay = Math.max(xa_ < 1.5 || !vuong(vt.x, vt.z) && xa_ < 4 ? 0 : Math.min(vt.bay, BAY_CAO), vt.bay - 26 * dt);
      if (vt.bay <= 0 && xa_ < .15) {
        vt.dap = null;
        vt.y = nen.cao(vt.x, vt.z) ?? vt.y;
        chieu.cuoi(vt, me.anh, false);
        chieuCua(vt);
      }
    } else if (vt.cuoi) {
      // muốn hạ mà bên dưới là nhà, cây, sông thì giữ độ cao tới khi có chỗ trống
      const toi = !vt.bayToi && caoRoi && (vuong(vt.x, vt.z) || nen.che(vt.x, vt.z)) ? BAY_CAO : vt.bayToi;
      vt.bay = toi > vt.bay ? Math.min(toi, vt.bay + 22 * dt) : Math.max(toi, vt.bay - 22 * dt);
    }
    if (dk.nhay && vt.h <= 0 && !vt.bay && !o.khoa) {
      vt.vh = VJ;
      vt.h = .001;
      game.keu(320, .14, 'sine', .07, 560);
    }
    dk.nhay = false;
    if (vt.h > 0 || vt.vh > 0) {
      vt.h += vt.vh * dt;
      vt.vh -= GG * dt;
      if (vt.h <= 0)
        vt.h = vt.vh = 0;
    }
    // vào cổng thì mở sảnh
    const g = vt.bay < 2 && Math.hypot(vt.x - cong.x, vt.z - cong.z) < 1.3;
    if (g && !cong.trong && !o.khoa)
      khiCong();
    cong.trong = g;
    baoNoi();
  };
  return {buocDi};
}
