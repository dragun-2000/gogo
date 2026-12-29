// Nối cảnh vừa dựng với trận đua.
import * as T from 'three';
import {chayTran} from '../race/index.js';

export async function vaoTran(canh, chg, {chen, ...them} = {}) {
  const {scene, cam, HET, R, Pt, D, sky, sun, INS, DP, PO, gy, rN} = canh;

  const doiCo = () => {
    R.setSize(innerWidth, innerHeight);
    cam.aspect = innerWidth / innerHeight;
  };
  addEventListener('resize', doiCo);
  doiCo();
  R.shadowMap.autoUpdate = false;

  // Máy thiếu bộ nhớ có thể thu lại card đồ họa. Lưới gốc đã bỏ (xem mesh-packing.js) nên dựng lại bằng cách tải lại trang.
  R.domElement.addEventListener('webglcontextrestored', () => location.reload());

  // gỡ màn chờ khi trận đã vẽ được vài khung hình
  let n = 0;
  const cho = () => {
    if (++n < 3) return requestAnimationFrame(cho);
    window.ready = 1;
    window.TAI.xong();
  };

  const game = await chayTran({
    T, scene, cam, HET, R, Pt, D, sky, sun, INS, DP, PO, gy, rN, chg,
    tranh: canh.guong ? [canh.guong] : [],
    nuoc: canh.nuoc || null, ghep: canh.ghep, thacMay: canh.thacMay,
    ...them,
  }, chen);
  requestAnimationFrame(cho);
  return game;
}
