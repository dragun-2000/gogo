// Ban đêm của xã khi Đêm hội Tết đang ẩn (on.js): trời tối, đèn đường và cửa sổ sáng quanh Ngã Ba. Không sân khấu, khán giả, pháo hoa, nhạc hay hiệu ứng lóa.
// Tự tối lúc 18 giờ, tự sáng lúc 6 giờ theo giờ Việt Nam; không có nút đổi tay.
import * as T from 'three';
import {dungNha} from './homes.js';
import {ngayDem} from './night.js';
import {choSanKhau, DAY} from './place.js';
import {dungPho} from './street.js';

const TOI = 7; // giây: trời tối dần

export function demTheoGio(game, coDem) {
  const {xa, scene, R, HET} = game, dem = ngayDem(game);
  let cha = null, cot, nha, dich = 0, muc = 0, dangDung = false, quet = 0, daVao = false;
  const bong = () => { xa.lamMoiBong(); R.shadowMap.needsUpdate = true; };
  const dat = m => {
    muc = m;
    const k = Math.min(1, m * 1.8), s = Math.max(0, m * 1.35 - .35); // trời tối trước, đèn đường thắp dần theo sau
    dem.dat(k * k * (3 - 2 * k));
    cot.sang(s);
    nha.sang(s);
  };
  const len = async ngay => {
    dangDung = true;
    try {
      if (!cha) {
        const cho = choSanKhau(game), g = new T.Group();
        cha = cho.cha;
        cha.visible = false;
        scene.add(cha);
        cha.add(g);
        cot = dungPho(g, cho.den, cho.cao, DAY);
        nha = dungNha(cha, scene);
      }
      cha.visible = true;
      const p = HET.bienDich();
      cha.visible = false;
      await p;
      nha.tim();
      cha.visible = true;
      dich = 1;
      document.body.dataset.dem = 1;
      dat(ngay ? 1 : muc);
      if (ngay) bong();
    } catch (e) { console.warn(e); coDem = () => false; } finally { dangDung = false; }
  };
  const nhip = dt => {
    const can = !!xa.dung && coDem();
    if (dangDung) return;
    if (can && !dich) return void len(!daVao); // vào xã lúc trời đã tối thì tối sẵn
    if (xa.dung) daVao = true;
    if (!can && dich) {
      dich = 0;
      delete document.body.dataset.dem;
    }
    if (muc != dich) {
      const cu = muc;
      dat(xa.dung ? Math.max(0, Math.min(1, muc + (dich ? dt : -dt) / TOI)) : 0); // rời xã thì sáng lại ngay
      if (Math.floor(cu * 12) != Math.floor(muc * 12)) bong();
      if (!muc) cha.visible = false;
    }
    if (dich && (quet -= dt) < 0) { quet = 3; nha.tim(); } // khu vừa nạp thêm cũng lên đèn
  };
  const {ve} = game;
  game.ve = dt => { nhip(dt); ve(dt); };
  window.DEM_XA = {get muc() { return muc; }, get cha() { return cha; }, tim() { nha.tim(); }}; // cho công cụ kiểm tra đọc
}
