// Nối cảnh vừa dựng với trận đua.
import * as T from 'three';
import {napXong} from '../graphics/device.js';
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

  // gỡ màn chờ khi trận đã vẽ được vài khung hình
  let n = 0;
  const cho = () => {
    if (++n < 3) return requestAnimationFrame(cho);
    window.ready = 1;
    setTimeout(napXong, 20000); // vào được vài giây rồi mới sập thì vẫn tính là sập
    window.TAI.xong();
  };

  const game = await chayTran({
    T, scene, cam, HET, R, Pt, D, sky, sun, INS, DP, PO, gy, rN, chg,
    tranh: canh.guong ? [canh.guong] : [],
    san: canh.san, nuoc: canh.nuoc || null, ghep: canh.ghep, thacMay: canh.thacMay,
    ...them,
  }, chen);
  requestAnimationFrame(cho);
  return game;
}
