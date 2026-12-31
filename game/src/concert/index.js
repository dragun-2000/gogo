// Đêm hội Tết 2027 ở Ngã Ba: ngày đêm của xã, sân khấu giữa giao lộ, người xem đi lại ngay trong xã; màn xem theo góc máy là phần thêm.
// Trời tự tối lúc 18 giờ, tự sáng lúc 6 giờ theo giờ Việt Nam; nút trong xã đổi tay được, tới giờ kế tiếp thì lại theo giờ.
// Trận đua, đấu súng, ném còn luôn là ban ngày. Tài liệu: docs/CONCERT.md.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {dungLoa} from './bloom.js';
import {gocMay} from './camera.js';
import {chanMay} from './crowd.js';
import {dungTay} from './hands.js';
import {dungNha} from './homes.js';
import {manXem} from './hud.js';
import {KIEU_XA, trongXa} from './live.js';
import {nhacHoi} from './music.js';
import {ngayDem} from './night.js';
import {choSanKhau, DAY} from './place.js';
import {dungDem, lichPhao} from './show.js';
import {DAI, dangO} from './songs.js';
import {dungPho} from './street.js';
import {KIEU} from './style.js';
import {dungDanPho} from './townsfolk.js';

export const CO_NHAC = true; // false: màn xem im lặng, ẩn nút âm lượng
const LEN_DEN = 18, TAT_DEN = 6; // giờ Việt Nam
const GAN = SUC > 1 ? 170 : 450, TOI = 7; // mét: gần chừng này mới dựng và diễn; giây: trời tối dần
const HOI = 95; // mét: gần chừng này thì hiện nút hưởng ứng, chữ hát, và vào hội với mọi người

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
  let muon = null, tuDong = null, dich = 0, nhipDem = 0, lech = 0, quet = 0, dieu = null, muc = -1, luuNen = false, daVao = false, pho_ = null;
  const o = game.tet = {xem: false, giaGio: null, get dem() { return dich > 0; }, get k() { return dem.k; }, get show() { return show; }, get cho() { return cho; }, get phoDem() { return pho; }, get may() { return may; }, get pho() { return pho_; }, nhac, idToi: 0, toi: null};
  // hình bay ra từ tay người chơi: toạ độ của xã, không theo khung sân khấu
  const the = new T.Group(), tay = o.tay = xa ? dungTay(game, the) : null;
  if (xa) { the.visible = false; scene.add(the); o.dang = (q, r) => tay.dang(q, r); }

  // giây đang diễn: tính từ giờ chung nên mọi máy cùng thấy một câu hát, một quả pháo
  const gio = () => o.giaGio ?? (Date.now() + lech) / 1000 % DAI;
  // Mức vẽ đêm hội theo bậc chất lượng của game (graphics/quality.js): 0 đẹp, 1 vừa, 2 mượt. Giờ giả là công cụ kiểm tra: giữ mức đẹp để ảnh chụp luôn như nhau, trừ khi đặt window.MUC_HOI
  const mucHoi = () => window.MUC_HOI ?? (window.GIO_VN != null ? 0 : (HET.bac ?? 0) > 3 ? 2 : HET.bac > 1 ? 1 : 0);
  const denLoa = () => { HET.loa = !SUC && dich > 0 ? (loa ??= dungLoa(R)).ve : null; loa?.nhe(Math.max(0, muc)); };
  const datMuc = () => {
    const m = mucHoi();
    if (m == muc && (!show || show.muc == m)) return;
    muc = m;
    denLoa();
    if (!show) return;
    show.muc = m;
    show.thua = m > 1;
    show.dong.rong([6, 4, 3][m]);
    show.nhom.traverse(e => { if (e.isReflector) e.soi = m ? 0 : 1; });
  };

  // ---- dựng: đèn đường trước, sân khấu khi có người tới gần hoặc mở màn xem
  const dungPhoDem = () => {
    if (cho) return;
    cho = choSanKhau(game);
    cho.cha.visible = false;
    scene.add(cho.cha);
    const g = new T.Group();
    cho.cha.add(g);
    const cot = dungPho(g, cho.den, cho.cao, DAY), nha = dungNha(cho.cha, scene);
    pho = {cot, nha, sang(k) { cot.sang(k); nha.sang(k); }};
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
    if (xa) { pho_ = dungDanPho({cha: san, kho: show.kho, cho, nen: xa.nen}); live.gan(pho_); }
    // sàn bóng chỉ soi sân khấu, không vẽ lại cả xã
    san.traverse(e => e.layers.enable(1));
    for (const g of [show.dong.nhom, show.phao, pho_?.nhom]) g?.traverse(e => e.layers.disable(1)); // đám đông, pháo hoa không cần soi: gương vẽ lại chúng mất nhiều thời gian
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
      if (o.xem || ganDay()) await dungSan();
      dich = 1;
      R.localClippingEnabled = true; // cho cắt dây điện, mái che lấn vào sân khấu (place.js)
      if (show) cho.cat(scene);
      await bienDich();
      if (!dich) return denLoa(); // đổi ý trong lúc chờ
      cho.cha.visible = true;
      if (show) show.nhom.visible = true;
      pho.nha.tim();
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
    roiHoi();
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
    if (gan && !show && !dangDung) dungSan().then(async () => { if (!dich) return; cho.cat(scene); await bienDich(); show.nhom.visible = true; }).catch(e => console.warn(e));
    if (!show || !cho.cha.visible) return;
    if (!dangLen && show.nhom.visible != gan && (gan || !dangDung)) show.nhom.visible = gan;
    if (!show.nhom.visible) { dem.chop(0); roiHoi(); return nhac?.tat(); }
    if ((quet -= dt) < 0) { quet = 3; cho.cat(scene); pho.nha.tim(); } // khu vừa nạp thêm có thể mang dây điện, cành cây vào sân khấu
    const d = dieu = dangO(gio());
    show.ve(d, Math.min(dt, .1));
    dem.chop(show.chop);
    if (xa) trongPho(d, dt);
    if (nhac) nhac.nhip(d, o.xem ? 1 : Math.max(0, 1 - Math.hypot(cam.position.x - cho.tam.x, cam.position.z - cho.tam.z) / 220) ** 1.6, lichPhao(d));
  };

  // ---- ở trong xã: bà con, đoàn lân, người chơi và đám đông né nhau; nút hưởng ứng
  const huong = new T.Vector3();
  const trongPho = (d, dt) => {
    const {vt} = xa, U = show.dong.U, NE = U.toi.value, di = !o.xem && xa.kieu == 'di';
    let q = null;
    if (di) { const p = cho.L(vt.x, 0, vt.z); q = {x: p.x, z: p.z, toc: vt.toc, bay: vt.bay > 2, san: cho.san(vt.x, vt.z) != null, lam: live.lamGi}; }
    o.toi = q;
    const L = pho_.ve(d, Math.min(dt, .1), (Date.now() + lech) / 1000, q && !q.bay ? q : null);
    if (q && !q.bay && !q.san) L.unshift([q.x, q.z, 1.3]);
    for (const e of pho_.dan) if (e.v > .3 && L.length < NE.length) L.push([e.x, e.z, .85]);
    NE.forEach((v, i) => L[i] ? v.set(...L[i]) : v.set(0, -999, 0));
    U.may.value.copy(di ? cho.L(...cam.position) : U.may.value.set(0, -999, 0));
    const mx = cho.L(...cam.position), xaMay = (x, z) => Math.hypot(x - mx.x, z - mx.z, mx.y - 1); // đứng xa máy quay thì dùng lưới thưa
    for (const e of [...pho_.dan, ...pho_.doan]) { e.h.root.visible = !chanMay(U, e.x, e.z); const l = xaMay(e.x, e.z); e.h.thua(l > [8, 6, 4][muc] ? 2 : SUC || muc || l > 4 ? 1 : 0); }
    for (const e of show.dan.nguoi) { const l = xaMay(e.h.root.position.x, e.h.root.position.z); e.h.thua(l > [16, 13, 9][muc] ? 2 : SUC || muc || l > 9 ? 1 : 0); }
    const m = U.may.value, dx = q ? q.x - m.x : 0, dz = q ? q.z - m.z : 0, l = Math.hypot(dx, dz) || 1;
    for (const e of pho_.lan) e.g.visible = !(U.may.value.y > -900 && Math.hypot(e.x - U.may.value.x, e.z - U.may.value.z) < 1.9); // đầu lân chạm máy quay thì ẩn
    cam.getWorldDirection(huong);
    const nh = cho.L(cam.position.x + huong.x, 0, cam.position.z + huong.z), hl = Math.hypot(nh.x - mx.x, nh.z - mx.z), nhinX = hl > .25 ? nh.x - mx.x : 0, nhinZ = hl > .25 ? nh.z - mx.z : 0; // nhìn gần thẳng xuống thì không ai ở sau lưng
    show.dong.gan(q && !q.bay ? [m.x, m.z, dx / l, dz / l] : null, Math.min(dt, .1), o.xem ? null : [mx.x, mx.z, nhinX, nhinZ]);
    // mình làm gì thì khán giả đứng quanh làm theo
    if (q?.lam != null) U.vui.value.set(q.x, q.z, q.san ? 11 : 6, [4, 1, 2, 1, 2, 1][q.lam]); else U.vui.value.z = Math.max(0, U.vui.value.z - dt * 4);
    the.visible = !o.xem;
    if (o.xem) return live.batTat(false);
    const c = di ? vt : xa.cao, hoi = (di || xa.kieu == 'cao') && Math.hypot(c.x - cho.tam.x, c.z - cho.tam.z) < (di ? HOI : HOI * 1.8);
    if (hoi && !daVao) { daVao = true; o.gui({k: 'tet', v: 1}); }
    if (!hoi) roiHoi();
    live.batTat(hoi);
    tay.ve(d.doan ? d.p : d.s * 2, dt);
    live.ve(d, dt);
  };
  const roiHoi = () => { if (!xa) return; live.batTat(false); the.visible = false; if (daVao) { daVao = false; if (!o.xem) o.gui({k: 'tet', v: 0}); } };

  // ---- màn xem
  const veXem = dt => {
    may.ve(dieu, dt);
    show.dong.gan(null, dt, null);
    if (!SUC) for (const e of show.dan.nguoi) e.h.thua(0); // góc máy quay cận mặt nghệ sĩ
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
    if (!daVao) o.gui?.({k: 'tet', v: 0});
    Object.assign(cam, {near: .3, far: 12000});
    if (xa) xa.veLai(); else { game.cX.visible = game.cD.visible = true; tat(true); game.cy0 = null; }
    veNut();
  };
  // tới đêm hội: đứng ở lối đi giữa đám đông, nhìn vào sân khấu; đang nhìn từ trên cao thì bay tới
  o.dao = () => {
    muon = true;
    if (!xa?.dung) return;
    dungPhoDem();
    const p = cho.W(0, 0, 17), nhin = Math.atan2(cho.tam.x - p.x, cho.tam.z - p.z);
    if (xa.kieu == 'cao') { const q = cho.W(0, 0, 5); Object.assign(xa.cao, {x: q.x, z: q.z, yaw: nhin, pitch: .6, cao: 25, yen: 0}); }
    else if (xa.kieu == 'di' && xa.toi(p.x, p.z)) {
      Object.assign(xa.vt, {x: p.x, z: p.z, y: xa.nen.cao(p.x, p.z) ?? xa.vt.y, huong: nhin});
      Object.assign(xa.quay, {yaw: nhin, pitch: .16});
    }
    xa.veLai();
  };
  o.phim = e => hud.phim?.(e) || live?.phim(e);
  o.moCua = () => hud.mo('cua');
  o.doi = () => { muon = !dich; };
  o.chan = (x, z) => dich > 0 && !!show && cho.chan(x, z);
  if (xa) {
    const {chan, cao} = xa.nen, co = () => dich > 0 && !!show;
    xa.nen.chan = (x, z) => o.chan(x, z) || chan(x, z);
    xa.nen.cao = (x, z) => co() ? cho.san(x, z) ?? cao(x, z) : cao(x, z); // sàn diễn cao hơn mặt đường, nhảy lên được
  }

  // ---- tin từ máy chủ (network/client.js chuyển vào)
  o.tin = x => {
    if (x.gio) { const d = x.gio + (game.noi?.tre ?? 0) / 2 - Date.now(); if (Math.abs(d - lech) > 120) lech = d; }
    if (o.xem) hud.tin(x); else live?.tin(x);
  };
  o.noiLai = id => { o.idToi = id; if (o.xem || daVao) o.gui?.({k: 'tet', v: 1}); };
  o.gui = x => game.noi?.gui(x);

  if (!document.getElementById('tet-kieu')) { const s = document.createElement('style'); s.id = 'tet-kieu'; s.textContent = KIEU + KIEU_XA; document.head.append(s); }
  const hud = o.hud = manXem(game, o, {coMang: WEB, nhac, bat: k => show && (show.bat[k] = 1)});
  const live = o.live = xa ? trongXa(game, o, {nhac, bat: k => show && (show.bat[k] = 1)}) : null;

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
    nutXem.textContent = 'Tới sân khấu đêm hội Tết';
    nutXem.onclick = () => { nutXem.blur(); o.dao(); };
    $('xa-duoi').prepend(nutXem);
    veNut();
  } else nutMenu(o.moCua);
  if (/[#&]tet=1/.test(H)) game.khiXong.push(xa ? o.dao : o.moCua);

  // ---- chen vào vòng lặp của game (race/core/start.js)
  const {tick, ve} = game;
  game.tick = dt => { if (o.xem) game.tg += dt; if (!o.xem || xa) tick(o.xem ? 0 : dt); };
  game.ve = dt => {
    nhip(dt);
    if (dich) datMuc();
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
