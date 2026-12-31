// Đêm hội Tết 2027 ở Ngã Ba: ngày đêm của xã, sân khấu giữa giao lộ, và màn xem.
// Trời tự tối lúc 18 giờ, tự sáng lúc 6 giờ theo giờ Việt Nam; nút trong xã đổi tay được, tới giờ kế tiếp thì lại theo giờ.
// Trận đua, đấu súng, ném còn luôn là ban ngày. Tài liệu: docs/CONCERT.md.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {dungLoa} from './bloom.js';
import {gocMay} from './camera.js';
import {manXem} from './hud.js';
import {nhacHoi} from './music.js';
import {ngayDem} from './night.js';
import {choSanKhau, DAY} from './place.js';
import {dungDem, lichPhao} from './show.js';
import {DAI, dangO} from './songs.js';
import {dungPho} from './street.js';
import {KIEU} from './style.js';

export const CO_NHAC = true; // false: màn xem im lặng, ẩn nút âm lượng
const LEN_DEN = 18, TAT_DEN = 6; // giờ Việt Nam
const GAN = 450, TOI = 7; // mét: gần chừng này mới dựng và diễn; giây: trời tối dần

// giờ ở Việt Nam, 0 đến 24, không theo múi giờ của máy. window.GIO_VN: công cụ kiểm tra đặt giờ giả
export const gioVN = (ms = Date.now()) => window.GIO_VN ?? (ms / 36e5 + 7) % 24;
export const laDem = h => h >= LEN_DEN || h < TAT_DEN;

export function demHoi(game) {
  const {$, R, HET, cam, scene, sky, sun, DP, INS, nho} = game, H = location.hash, WEB = !!$('chao');
  if (game.chg != 1 || WEB && !game.xa) { // cảnh khác không có Ngã Ba, chỉ có nút đưa về
    if (!WEB) nutMenu(() => { location.hash = 'c=1&tet=1'; location.reload(); });
    return;
  }
  const xa = game.xa, dem = ngayDem(game), nhac = CO_NHAC ? nhacHoi(game) : null;
  let cho = null, pho = null, show = null, may = null, loa = null, dangDung = null, dangLen = false;
  let muon = null, tuDong = null, dich = 0, nhipDem = 0, lech = 0, quet = 0, dieu = null, chamKhung = 0, soKhung = 0, luuNen = false;
  const o = game.tet = {xem: false, giaGio: null, get dem() { return dich > 0; }, get k() { return dem.k; }, get show() { return show; }, get cho() { return cho; }, get may() { return may; }, nhac};

  // giây đang diễn: tính từ giờ chung nên mọi máy cùng thấy một câu hát, một quả pháo
  const gio = () => o.giaGio ?? (Date.now() + lech) / 1000 % DAI;
  const denLoa = () => { HET.loa = !SUC && !loa?.hong && dich > 0 ? (loa ??= dungLoa(R)).ve : null; };

  // ---- dựng: đèn đường trước, sân khấu khi có người tới gần hoặc mở màn xem
  const dungPhoDem = () => {
    if (cho) return;
    cho = choSanKhau(game);
    cho.cha.visible = false;
    scene.add(cho.cha);
    const g = new T.Group();
    cho.cha.add(g);
    pho = dungPho(g, cho.den, cho.cao, DAY);
    pho.sang(0);
  };
  const dungSan = () => dangDung ??= (async () => {
    dungPhoDem();
    const san = new T.Group();
    san.visible = false;
    cho.cha.add(san);
    show = await dungDem({cha: san, scene, R, cam, cao: cho.cao, trong: (x, z) => !(x < -6 && z > 6 && z < 14), khach: {x0: -7, x1: 6.4, z0: 3.9, z1: SUC ? 28 : 34}});
    const den = new T.Group(); // đèn thật để ngoài nhóm: ẩn sân khấu mà mất đèn thì cả xã phải đổi vật liệu
    for (const l of show.den.that) den.add(l);
    cho.cha.add(den);
    show.nhom = san;
    may = gocMay(cam, cho, show.dan);
    // sàn bóng chỉ soi sân khấu, không vẽ lại cả xã
    san.traverse(e => e.layers.enable(1));
    scene.traverse(e => { if (e.isLight) e.layers.enable(1); });
    san.traverse(e => { if (e.isReflector) { const lay = e.getReflectionCamera; e.getReflectionCamera = c => { const k = lay.call(e, c); k.layers.set(1); return k; }; } });
    show.ve(dangO(gio()), 1);
  })().catch(e => { dangDung = null; throw e; });
  const bienDich = async () => { const v = cho.cha.visible, s = show?.nhom.visible; cho.cha.visible = true; if (show) show.nhom.visible = true; denLoa(); const p = HET.bienDich(); cho.cha.visible = v; if (show) show.nhom.visible = s; await p; };

  // ---- lên đèn, tắt đèn
  const len = async ngay => {
    if (dangLen) return;
    dangLen = true;
    try {
      dungPhoDem();
      if (o.xem || SUC < 2 && ganDay()) await dungSan();
      dich = 1;
      R.localClippingEnabled = true; // cho cắt dây điện, mái che lấn vào sân khấu (place.js)
      if (show) cho.cat(scene);
      await bienDich();
      if (!dich) return denLoa(); // đổi ý trong lúc chờ
      cho.cha.visible = true;
      if (show) show.nhom.visible = true;
      if (ngay) dem.dat(1), nhipDem = 1, pho.sang(1), lamMoiBong();
      document.body.dataset.dem = 1;
      veNut();
    } catch (e) { console.warn(e); dich = 0; denLoa(); throw e; } finally { dangLen = false; }
  };
  const tat = ngay => {
    dich = 0;
    delete document.body.dataset.dem;
    if (ngay) nhipDem = 0, hetDem();
    veNut();
  };
  const hetDem = () => {
    dem.dat(0);
    if (cho) { cho.cha.visible = false; cho.thoiCat(); pho.sang(0); }
    R.localClippingEnabled = false;
    nhac?.tat();
    denLoa();
    lamMoiBong();
  };
  const lamMoiBong = () => { xa?.lamMoiBong(); R.shadowMap.needsUpdate = true; };
  const ganDay = () => { const p = xa ? xa.kieu == 'di' ? xa.vt : xa.cao : cam.position; return Math.hypot(p.x - cho.tam.x, p.z - cho.tam.z) < GAN; };

  // ---- mỗi khung hình
  const nhip = dt => {
    const td = laDem(gioVN(Date.now() + lech));
    if (td !== tuDong) { muon = null; tuDong = td; }
    // chỉ trong xã và trong màn xem mới có đêm; vào trận thì trời sáng lại ngay
    const duoc = o.xem || !!xa?.dung, can = duoc && (o.xem || (muon ?? td));
    if (can && !dich && !dangLen) len(o.xem || !nhipDem && !o.daVao).catch(() => { muon = false; });
    else if (!can && dich && !dangLen) tat(!duoc);
    if (xa?.dung) o.daVao = 1;
    if (dangLen && !cho?.cha.visible) return;
    if (nhipDem != dich) {
      const cu = nhipDem;
      nhipDem = Math.max(0, Math.min(1, nhipDem + (dich ? dt : -dt) / TOI));
      const k = Math.min(1, nhipDem * 1.8);
      dem.dat(k * k * (3 - 2 * k)); // trời tối trước, đèn đường thắp dần theo sau
      pho.sang(Math.max(0, nhipDem * 1.35 - .35));
      if (Math.floor(cu * 12) != Math.floor(nhipDem * 12)) lamMoiBong();
      if (!nhipDem) hetDem();
    }
    if (!dich) return;
    const gan = o.xem || ganDay();
    if (gan && !show && !dangDung && SUC < 2) dungSan().then(async () => { if (!dich) return; cho.cat(scene); await bienDich(); show.nhom.visible = true; }).catch(e => console.warn(e));
    if (!show || !cho.cha.visible) return;
    if (!dangLen && show.nhom.visible != gan && (gan || !dangDung)) show.nhom.visible = gan;
    if (!show.nhom.visible) return nhac?.tat();
    if ((quet -= dt) < 0) { quet = 3; cho.cat(scene); } // khu vừa nạp thêm có thể mang dây điện, cành cây vào sân khấu
    const {toi} = show.dong.U;
    if (!o.xem && xa?.kieu == 'di') { const p = cho.L(xa.vt.x, 0, xa.vt.z); toi.value.set(p.x, xa.vt.bay > 2 ? -999 : p.z); } else toi.value.set(0, -999);
    const d = dieu = dangO(gio());
    show.ve(d, Math.min(dt, .1));
    if (nhac) nhac.nhip(d, o.xem ? 1 : Math.max(0, 1 - Math.hypot(cam.position.x - cho.tam.x, cam.position.z - cho.tam.z) / 220) ** 1.6, lichPhao(d));
  };

  // ---- màn xem
  const veXem = dt => {
    may.ve(dieu, dt);
    sky.position.copy(cam.position);
    sky.rotation.y = 1.1;
    sun.target.position.copy(cho.W(0, 0, -4));
    sun.position.copy(sun.target.position).addScaledVector(DP.SUN, 150);
    sun.target.updateMatrixWorld();
    for (const i of INS)
      if (i.userData.far)
        i.visible = i.boundingSphere.center.distanceTo(cam.position) - i.boundingSphere.radius < i.userData.far;
    game.DGC?.cap(cam.position);
    game.nhinXa?.(cam.position.x, cam.position.z, 0);
    const t = performance.now();
    HET();
    if (hud.chup) { hud.chup = false; hud.luuAnh(R.domElement); }
    hud.ve(dieu, dt);
    return t;
  };
  // máy vẽ không kịp thì bỏ hiệu ứng lóa, hình vẫn đủ
  const doTre = dt => {
    if (!HET.loa || dt > .25) return;
    chamKhung += dt;
    if (++soKhung < 90) return;
    if (chamKhung / soKhung > .034 && !window.GIO_VN) { loa.hong = 1; denLoa(); }
    chamKhung = soKhung = 0;
  };
  const anCanh = () => {
    for (const r of xa ? xa.DU : game.RC) r.o.g.visible = r.o.bong.visible = r.o.cot.visible = r.o.kh.visible = false;
    game.nhan.forEach(e => { e.hidden = true; });
    if (xa) return $('xa-moc').querySelectorAll('.moc').forEach(e => { e.hidden = true; });
    game.cX.visible = game.cD.visible = false;
    for (const e of [...Object.values(game.MB), ...Object.values(game.goiM), game.vong, game.goiV, game.luaI, game.buiI, ...Object.values(game.NB)]) e.count = 0;
  };
  o.vao = async () => {
    if (o.xem) return;
    o.xem = true;
    document.body.dataset.tet = 1;
    luuNen = game.imNen;
    game.imNen = true; // tiếng chim, tiếng gió và nhạc của xã nhường chỗ
    hud.mo('cho');
    try {
      await dungSan();
      while (dangLen) await new Promise(r => setTimeout(r, 30));
      if (!cho.cha.visible || !show.nhom.visible || !dich) await len(true);
      if (!o.xem) return;
      nhipDem = 1; dem.dat(1); pho.sang(1);
      anCanh();
      may.chon(-1);
      const p = cho.W(0, 5, 12);
      if (game.san) await Promise.race([game.DGC.cho(p, 260), new Promise(r => setTimeout(r, 8000))]);
      cho.cat(scene);
      lamMoiBong();
      hud.mo('xem');
      o.gui?.({k: 'tet', v: 1});
    } catch (e) { console.warn(e); o.ra(); hud.bao('Chưa dựng được sân khấu, bạn thử lại sau ít giây.'); }
  };
  o.ra = () => {
    if (!o.xem) return;
    o.xem = false;
    delete document.body.dataset.tet;
    game.imNen = luuNen;
    nhac?.tat();
    hud.dong();
    o.gui?.({k: 'tet', v: 0});
    Object.assign(cam, {near: .3, far: 12000});
    if (xa) xa.veLai(); else { game.cX.visible = game.cD.visible = true; tat(true); game.cy0 = null; }
    veNut();
  };
  // đứng ở đường phía khán giả, nhìn vào sân khấu
  o.dao = () => {
    muon = true;
    if (!xa?.dung) return;
    dungPhoDem();
    const p = cho.W(3.5, 0, 38);
    if (xa.kieu == 'cao') Object.assign(xa.cao, {x: cho.tam.x, z: cho.tam.z, cao: 60, yen: 0});
    else if (xa.kieu == 'di' && Math.hypot(xa.vt.x - p.x, xa.vt.z - p.z) > 120 && xa.toi(p.x, p.z)) {
      const huong = Math.atan2(cho.tam.x - xa.vt.x, cho.tam.z - xa.vt.z);
      xa.vt.huong = xa.quay.yaw = huong;
    }
  };
  o.moCua = () => hud.mo('cua');
  o.doi = () => { muon = !dich; };
  o.chan = (x, z) => dich > 0 && !!show && cho.chan(x, z);
  if (xa) { const cu = xa.nen.chan; xa.nen.chan = (x, z) => o.chan(x, z) || cu(x, z); }

  // ---- tin từ máy chủ (network/client.js chuyển vào)
  o.tin = x => {
    if (x.gio) { const d = x.gio + (game.noi?.tre ?? 0) / 2 - Date.now(); if (Math.abs(d - lech) > 120) lech = d; }
    hud.tin(x);
  };
  o.noiLai = () => { if (o.xem) o.gui?.({k: 'tet', v: 1}); };
  o.gui = x => game.noi?.gui(x);

  if (!document.getElementById('tet-kieu')) { const s = document.createElement('style'); s.id = 'tet-kieu'; s.textContent = KIEU; document.head.append(s); }
  const hud = o.hud = manXem(game, o, {coMang: WEB, nhac, bat: k => show && (show.bat[k] = 1)});

  // ---- nút: trong xã là nút ngày đêm và nút vào xem, bản một tệp là một nút ở menu
  let nutDem = null, nutXem = null;
  function veNut() {
    if (!nutDem) return;
    const co = dich > 0;
    nutDem.setAttribute('aria-label', co ? 'Chuyển sang ban ngày' : 'Chuyển sang ban đêm');
    nutDem.lastChild.textContent = co ? 'Ban ngày' : 'Ban đêm';
    nutDem.querySelector('path').setAttribute('d', co ? 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2' : 'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z');
    nutXem.hidden = !co;
  }
  if (xa) {
    nutDem = document.createElement('button');
    nutDem.id = 'xa-dem';
    nutDem.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path/></svg><span></span>';
    nutDem.onclick = () => { nutDem.blur(); o.doi(); };
    $('xa-cao').after(nutDem);
    nutXem = document.createElement('button');
    nutXem.id = 'xa-tet';
    nutXem.textContent = 'Vào xem đêm hội Tết';
    nutXem.onclick = () => { nutXem.blur(); o.moCua(); };
    $('xa-duoi').prepend(nutXem);
    veNut();
  } else nutMenu(o.moCua);
  if (/[#&]tet=1/.test(H)) game.khiXong.push(o.moCua);

  // ---- chen vào vòng lặp của game (race/core/start.js)
  const {tick, ve} = game;
  game.tick = dt => { if (o.xem) game.tg += dt; if (!o.xem || xa) tick(o.xem ? 0 : dt); };
  game.ve = dt => {
    nhip(dt);
    doTre(dt);
    if (o.xem && xa && (!xa.dung || !$('pc').hidden)) o.ra(); // phòng đua gọi vào trận
    if (o.xem && hud.man == 'xem' && show) veXem(dt); else ve(dt);
  };
}

function nutMenu(khi) {
  const b = document.createElement('button');
  b.id = 'vao-tet';
  b.textContent = 'Đêm hội Tết 2027';
  b.onclick = khi;
  document.getElementById('bd')?.before(b);
}
