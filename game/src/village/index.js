// Xã Thạch Quảng để đi lại tự do. Bốn cách nhìn (game.xa.kieu):
//   di    đi lại bằng nhân vật của mình
//   cao   toàn cảnh từ trên cao, kéo để ngắm
//   nen   như `cao` nhưng tự lướt, làm nền cho màn chào
//   soi   màn chọn tướng, có sân khấu riêng (ui/hero-select), không vẽ xã
// Dùng lại các hình nhân vật của trận đua: DU[0] là mình, còn lại dành cho những người đứng gần nhất.
import * as T from 'three';
import {ANH_HUNG} from '../data/heroes.js';
import {TAM} from './town-center.js';
import {MAN} from '../data/tracks.js';
import {MAN_XA, goiCho} from '../network/protocol.js';
import {banDoNen, tra} from './ground-map.js';
import {banDoLon} from './big-map.js';
import {banDoNho} from './minimap.js';
import {chonTuong} from '../ui/hero-select/index.js';
import {vungXa} from './region/index.js';
import {matDi} from './region/walk.js';
import {BAY_CAO, HE_NHANH, QUA_NHA, TOC_BAY, TOC_CUOI, chieuXa} from './skills.js';

const TOC = 6; // chạy trong xã, mét mỗi giây
const TOC_NHANH = 9.5; // giữ Shift
const RONG = 45; // đi xa đường nhiều nhất chừng này mét
const BK = .3; // bề ngang người
const CAO_CHAO = 70, CAO_MIN = 25, CAO_MAX = 240, CAO_XA = 3200; // CAO_XA: khi có cả vùng 5 km

// Tên hiện khi tới nơi và khi nhìn từ trên cao: [mét dọc đường, lệch ngang, tên]
const NOI = [
  [520, 0, 'Đầu phố Thạch Quảng'], [800, 0, 'Bến xe khách Thạch Quảng'], [1000, 0, 'Đường Hồ Chí Minh'],
  [TAM, 0, 'Ngã tư trung tâm'], [1259, 0, 'Cầu Quảng Công'], [1330, 0, 'Phố trung tâm'], [1420, 0, 'Phố bắc']
];

export function xa(game, {noi, khiCong}) {
  const {$, me, cl, lp, P, huong, D, gy, rN, scene, cam, sky, sun, DP, R, INS, HET, TRUOC, nhan, ganAnhHung, dang, poseHero, cX, cD, VJ, GG} = game;
  const DU = [...game.RC], tuong = chonTuong(game);
  const vung = game.vung ? vungXa(game.vung, {scene, DP, D, gy, HET, R, ghep: game.ghep, thacMay: game.thacMay}) : null, VV = vung?.V;
  game.nhinXa = vung && ((x, z, cao) => {
    const d = vung.nhinXa(x, z, cao);
    if (game.DGC)
      game.DGC.xaDat = d;
  });
  // có vùng rộng thì đi được cả tuyến đường trong vùng, không thì chỉ đoạn quanh ngã tư
  const {a, b} = MAN[MAN_XA], mTai = y => { let k = 0; while (k < D.L.length - 1 && D.L[k][1] < y) k++; return (k - D.S) * 4; };
  const dau = VV ? mTai(D.Y0 + 60) : a - 30, cuoi = VV ? mTai(D.Y0 + D.ny * D.CS - 60) : b + 60;
  // xã dựng sẵn thì mặt đất đã đo sẵn, theo đúng thứ tự gọi ở đây
  let soNen = 0;
  const doNen = (...q) => game.san ? tra(game.san.dat[soNen++]) : banDoNen(...q);
  const nenGan = doNen({truoc: TRUOC, scene, P, gy, cay: window.DBG.DS.cay}, {a: dau, b: cuoi, rong: RONG});
  const veNho = banDoNho($('xa-nho'), {D, a: a - 30, b: b + 60, V: VV});
  const than = document.body, V = () => new T.Vector3();
  const gocGan = x => Math.atan2(Math.sin(x), Math.cos(x));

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
  const nen = VV ? matDi({V: VV, GAN: [{nen: nenGan, trong: trongGan}, ...duongTruong(), ...quanhThac()], D, gy, cay: window.DBG.DS.cay}) : {...nenGan, trong: trongGan};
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

  // ---- cổng chiến trường: dựng ở chỗ trống gần nơi vào xã
  const cong = (() => {
    let cho = null;
    // sát mép đường, từ mặt đường nhìn thẳng tới không vướng gì
    const thay = (m, t) => [...Array(12).keys()].every(i => { const p = P(m, t * (.5 + i / 24)); return !nen.khuat(p.x, p.z); });
    for (let d = 0; d < 120 && !cho; d += 1.5)
      for (const m of [TAM - 30 - d, TAM - 30 + d])
        for (const t of [6.2, -6.2, 7.4, -7.4]) {
          const p = P(m, t);
          if (!cho && thoang(p.x, p.z, 2) && thay(m, t))
            cho = {m, t, p};
        }
    cho ??= {m: TAM - 40, t: 5, p: P(TAM - 40, 5)};
    const g = new T.Group(), go = new T.MeshStandardMaterial({color: '#8e2a1c', roughness: .7}), ngoi = new T.MeshStandardMaterial({color: '#5b2c1d', roughness: .85}), vang = new T.MeshStandardMaterial({color: '#e0aa28', roughness: .45, metalness: .4});
    const khoi = (geo, vl, x, y, z, rz = 0) => {
      const e = new T.Mesh(geo, vl);
      e.position.set(x, y, z);
      e.rotation.z = rz;
      e.castShadow = e.receiveShadow = true;
      g.add(e);
      return e;
    };
    for (const s of [-1, 1]) {
      khoi(new T.CylinderGeometry(.16, .19, 3.6, 14), go, s * 1.7, 1.8, 0);
      khoi(new T.CylinderGeometry(.3, .36, .35, 14), new T.MeshStandardMaterial({color: '#8f8b80', roughness: .9}), s * 1.7, .17, 0);
      khoi(new T.SphereGeometry(.13, 12, 10), vang, s * 2.55, 4.33, 0);
      khoi(new T.BoxGeometry(1.45, .13, 1.25), ngoi, s * 1.95, 4.08, 0, s * .24);
    }
    khoi(new T.BoxGeometry(4, .22, .24), go, 0, 3.55, 0);
    khoi(new T.BoxGeometry(2.7, .16, 1.35), ngoi, 0, 3.95, 0);
    const bang = game.cv(768, 160, (c, w, h) => {
      c.fillStyle = '#b3312b';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ffd84a';
      c.lineWidth = 8;
      c.strokeRect(8, 8, w - 16, h - 16);
      c.fillStyle = '#ffe9a8';
      c.font = '700 84px "Segoe UI",Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('CHIẾN TRƯỜNG', w / 2, h / 2 + 4);
    });
    khoi(new T.BoxGeometry(3, .62, .08), [go, go, go, go, 0, 0].map(m => m || new T.MeshStandardMaterial({map: bang, roughness: .8})), 0, 3.05, 0);
    const man = new T.Mesh(new T.PlaneGeometry(3.05, 2.6), new T.MeshBasicMaterial({color: '#ffb52e', transparent: true, opacity: .25, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending}));
    man.position.y = 1.35;
    g.add(man);
    g.position.copy(cho.p);
    g.position.y = nen.cao(cho.p.x, cho.p.z) ?? cho.p.y;
    g.rotation.y = huong(cho.m) + Math.PI; // mặt cổng hướng dọc phố, đi trên đường là thấy
    g.visible = false;
    scene.add(g);
    return {g, man, ...cho, x: cho.p.x, z: cho.p.z, trong: false};
  })();

  // ---- trạng thái
  const o = {kieu: '', dung: false};
  const vt = {x: 0, y: 0, z: 0, huong: 0, toc: 0, h: 0, vh: 0, di: 0, dat: false, bay: 0, bayToi: 0, cuoi: false, soChieu: 0, chieu: 0};
  const quay = {yaw: 0, pitch: .3, xa: 5.2, xaThat: 5.2, tu: 0};
  const cao = {x: 0, z: 0, yaw: 0, pitch: .85, cao: CAO_CHAO, yen: 0};
  const mat = {e: V(), l: V(), moi: true};
  const nguoi = new Map(); // id → {id, ten, anh, x, y, z, ..., hinh}
  let ten = new Map(), idToi = 0, coViTri = false;

  const datLai = r => Object.assign(r, {v: 0, vt: 0, h: 0, vh: 0, st: 0, inv: 0, toc: 0, xong: 0, ra: null, kh: 0, troi: 0, cham: 0, nhanh: 0, dangC: null, kieu: '', cotT: 0, gH: r.gH ?? 0, pha: 0});
  const giau = r => { r.o.g.visible = r.o.bong.visible = r.o.cot.visible = false; };

  const raCho = () => {
    if (vt.dat)
      return;
    vt.dat = true;
    // đứng trên phố, trước cổng một đoạn, nhìn về phía cổng và ngã tư
    for (let i = 0; i < 40; i++) {
      const m = cong.m - 12 - Math.random() * 5, p = P(m, (Math.random() - .5) * 5);
      if (vuong(p.x, p.z) && i < 39)
        continue;
      Object.assign(vt, {x: p.x, z: p.z, y: nen.cao(p.x, p.z) ?? p.y, huong: huong(m)});
      break;
    }
    quay.yaw = vt.huong;
  };

  // ---- chiêu: 1, 2 để ngắm, 3 để cưỡi vật bay đi nhanh
  const chieu = chieuXa(game, {nen});
  const chieuCua = q => { q.chieu = (q.cuoi || q.dap ? 128 : 0) | (q.chieu & 64) | q.soChieu % 64; };
  // chỗ trống gần nhất để đáp xuống khi đang ở trên mái nhà, ngọn cây hoặc mặt sông
  const choDap = () => {
    for (let r = 0; r < 60; r += 1.5)
      for (let i = 0, n = Math.max(1, Math.round(r * 2)); i < n; i++) {
        const a = vt.huong + i / n * Math.PI * 2, x = vt.x + Math.sin(a) * r, z = vt.z + Math.cos(a) * r;
        if (trong(x, z) && nen.cao(x, z) != null && !vuong(x, z) && !nen.che(x, z))
          return {x, z};
      }
    return null;
  };
  const raChieu = i => {
    if (!o.dung || o.khoa || o.xemBanDo || o.kieu != 'di')
      return;
    if (i == 2) {
      if (vt.cuoi) {
        const c = vt.bay > 2 || vuong(vt.x, vt.z) ? choDap() : vt;
        if (!c)
          return;
        vt.dap = c == vt ? null : c;
        if (!vt.dap) { // đang sát đất: bước xuống luôn
          vt.h = vt.bay;
          vt.bay = 0;
        }
        vt.bayToi = 0;
      } else {
        vt.dap = null;
        vt.bay = Math.max(vt.bay, vt.h); // đang nhảy mà bấm thì cưỡi luôn từ độ cao đó
        vt.bayToi = 0;
        vt.h = vt.vh = 0;
      }
      vt.cuoi = !vt.cuoi;
      if (vt.dap)
        vt.toc = 0;
      chieu.cuoi(vt, me.anh, vt.cuoi || !!vt.dap);
    } else {
      vt.soChieu++;
      vt.chieu = i ? 64 : 0;
      chieu.tung(vt, me.anh, i);
    }
    chieuCua(vt);
    chieu.tieng(i);
  };
  chieu.khiBam(raChieu);

  // ---- điều khiển
  const phim = {}, can = {x: 0, y: 0}, tay = new Map();
  let muonNhay = false, keoLuc = -9, chup = 0;
  const batPhim = () => o.dung && !o.khoa && !o.xemBanDo && (o.kieu == 'di' || o.kieu == 'cao') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  const PH = {KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd', ShiftLeft: 'nhanh', ShiftRight: 'nhanh', KeyQ: 'q', KeyE: 'e'};
  addEventListener('keydown', e => {
    if (!batPhim() || e.ctrlKey || e.metaKey || e.altKey)
      return;
    if (PH[e.code]) {
      phim[PH[e.code]] = 1;
      e.preventDefault();
    } else if (/^(Digit|Numpad)[123]$/.test(e.code) && o.kieu == 'di') {
      if (!e.repeat)
        raChieu(e.code.at(-1) - 1);
      e.preventDefault();
    } else if (e.code == 'Space') {
      if (!e.repeat)
        muonNhay = true;
      e.preventDefault();
    }
  }, true);
  addEventListener('keyup', e => {
    if (PH[e.code])
      phim[PH[e.code]] = 0;
    if (e.code == 'Space' && batPhim())
      e.preventDefault(); // nút đang được chọn không bị bấm theo
  }, true);
  const thaHet = () => {
    for (const k in phim)
      phim[k] = 0;
    can.x = can.y = 0;
    tay.clear();
    $('xa-num').style.transform = '';
    ngonCan = null;
  };
  addEventListener('blur', () => thaHet());

  // kéo trên cảnh: xoay máy quay khi đi lại, kéo bản đồ khi nhìn từ trên cao; hai ngón để phóng to
  const C = R.domElement;
  C.addEventListener('pointerdown', e => {
    if (!o.dung || o.khoa || o.kieu != 'di' && o.kieu != 'cao')
      return;
    document.activeElement?.blur?.();
    try { C.setPointerCapture(e.pointerId); } catch {}
    tay.set(e.pointerId, {x: e.clientX, y: e.clientY, nut: e.button});
  });
  const phong = k => {
    if (o.kieu == 'cao')
      cao.cao = cl(cao.cao * k, CAO_MIN, VV ? CAO_XA : CAO_MAX);
    else
      quay.xa = cl(quay.xa * k, 2.4, 9);
    cao.yen = 0;
  };
  C.addEventListener('pointermove', e => {
    const t = tay.get(e.pointerId);
    if (!t || !o.dung)
      return;
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    if (tay.size > 1) {
      const [p, q] = [...tay.values()], cu = Math.hypot(p.x - q.x, p.y - q.y), gocCu = Math.atan2(q.y - p.y, q.x - p.x);
      t.x = e.clientX;
      t.y = e.clientY;
      phong(cu / Math.max(20, Math.hypot(p.x - q.x, p.y - q.y)));
      if (o.kieu == 'cao')
        cao.yaw += gocGan(Math.atan2(q.y - p.y, q.x - p.x) - gocCu);
      return;
    }
    t.x = e.clientX;
    t.y = e.clientY;
    cao.yen = 0;
    if (o.kieu == 'di') {
      quay.yaw -= dx * .0055;
      quay.pitch = cl(quay.pitch + dy * .004, -.12, 1.15);
      keoLuc = game.tg;
    } else if (t.nut == 2 || e.shiftKey) {
      cao.yaw -= dx * .005;
      cao.pitch = cl(cao.pitch + dy * .004, .35, 1.45);
    } else {
      const k = cao.cao * 1.5 / innerHeight, s = Math.sin(cao.yaw), c = Math.cos(cao.yaw), l = dx * k, t2 = dy * k / Math.sin(cao.pitch);
      dichCao(l * c + t2 * s, -l * s + t2 * c);
    }
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
    C.addEventListener(n, e => tay.delete(e.pointerId));
  C.addEventListener('contextmenu', e => e.preventDefault());
  // không thì trình duyệt coi cú kéo là vuốt trang và nuốt mất lần chạm nút ngay sau đó
  C.addEventListener('touchstart', e => { if (o.dung && e.cancelable) e.preventDefault(); }, {passive: false});
  C.addEventListener('wheel', e => {
    if (!o.dung)
      return;
    e.preventDefault();
    phong(Math.exp(cl(e.deltaY, -120, 120) * .0016));
  }, {passive: false});

  // giữ điểm nhìn trong khu vực đã dựng
  const dichCao = (dx, dz) => {
    const x = cao.x + dx, z = cao.z + dz;
    if (VV) {
      cao.x = cl(x, VV.X0 + 250, VV.X1 - 250);
      cao.z = cl(z, -VV.Y1 + 250, -VV.Y0 - 250);
      return;
    }
    const r = rN(x, -z, 260);
    if (!r || r.d > 130)
      return;
    const m = (r.f - D.S) * 4;
    if (m > dau && m < cuoi) {
      cao.x = x;
      cao.z = z;
    }
  };

  // cần điều khiển trên điện thoại
  let ngonCan = null;
  const de = $('xa-can');
  const keo = e => {
    const r = de.getBoundingClientRect(), k = r.width / 2;
    let x = (e.clientX - r.left - k) / k, y = (e.clientY - r.top - k) / k;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    can.x = l > .14 ? x : 0;
    can.y = l > .14 ? y : 0;
    $('xa-num').style.transform = `translate(${x * k * .62}px,${y * k * .62}px)`;
  };
  de.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (ngonCan != null)
      return;
    ngonCan = e.pointerId;
    try { de.setPointerCapture(e.pointerId); } catch {}
    keo(e);
  });
  de.addEventListener('pointermove', e => { if (e.pointerId === ngonCan) keo(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
    de.addEventListener(n, e => {
      if (e.pointerId !== ngonCan)
        return;
      ngonCan = null;
      can.x = can.y = 0;
      $('xa-num').style.transform = '';
    });
  $('xa-nhay').addEventListener('pointerdown', e => {
    e.preventDefault();
    muonNhay = true;
  });

  // ---- mỗi nhịp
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
      if (game.tg - keoLuc > 1.2 && y < .3)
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
    if (vt.cuoi && muonNhay && !o.khoa) { // đổi bay thấp, bay cao
      if (vt.bayToi || !(vt.bay > QUA_NHA))
        vt.bayToi = vt.bayToi ? 0 : BAY_CAO;
      muonNhay = false;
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
    if (muonNhay && vt.h <= 0 && !vt.bay && !o.khoa) {
      vt.vh = VJ;
      vt.h = .001;
      game.keu(320, .14, 'sine', .07, 560);
    }
    muonNhay = false;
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

  let noiCu = null, noiHen = 0, bienLuc = -9;
  const hienNoi = chu => {
    const e = $('xa-noi');
    e.textContent = chu;
    e.classList.add('hien');
    clearTimeout(noiHen);
    noiHen = setTimeout(() => e.classList.remove('hien'), 3200);
  };
  const baoNoi = () => {
    let t = null, gan = 1e9;
    for (const q of VV?.noi || []) {
      const xa_ = Math.hypot(q.x - vt.x, q.y + vt.z), d = q.gan ? xa_ - 100 : xa_; // nơi có vòng riêng được ưu tiên hơn nơi rộng bao quanh nó
      if (xa_ < (q.gan ?? 70) && d < gan) {
        gan = d;
        t = q;
      }
    }
    if (t) {
      if (t != noiCu)
        hienNoi(t.n);
      noiCu = t;
      return;
    }
    const r = rN(vt.x, -vt.z, RONG + 6);
    if (!r)
      return;
    const m = (r.f - D.S) * 4, q = NOI.reduce((p, c) => Math.abs(c[0] - m) < Math.abs(p[0] - m) ? c : p);
    if (Math.abs(q[0] - m) > 45 || q == noiCu)
      return;
    noiCu = q;
    hienNoi(q[2]);
  };

  let guiLuc = 0, guiCu = '';
  const guiCho = () => {
    if (game.tg - guiLuc < .1)
      return;
    const y = vt.y + vt.h + vt.bay, s = [vt.x, y, vt.z, vt.huong, vt.toc, vt.chieu].map(q => q.toFixed(2)).join();
    if (s == guiCu)
      return;
    guiLuc = game.tg;
    guiCu = s;
    noi.nhi(goiCho(vt.x, y, vt.z, vt.huong, vt.toc, vt.chieu));
  };

  o.tick = dt => {
    if (o.kieu == 'di')
      buocDi(dt);
    if (o.kieu == 'di' || o.kieu == 'soi' && coViTri) {
      coViTri = true;
      guiCho();
    }
    if (o.kieu == 'cao') {
      const x = (phim.d ? 1 : 0) - (phim.a ? 1 : 0), y = (phim.w ? 1 : 0) - (phim.s ? 1 : 0), k = cao.cao * .9 * dt;
      cao.yaw += ((phim.q ? 1 : 0) - (phim.e ? 1 : 0)) * dt;
      if (x || y) {
        dichCao((-x * Math.cos(cao.yaw) + y * Math.sin(cao.yaw)) * k, (x * Math.sin(cao.yaw) + y * Math.cos(cao.yaw)) * k);
        cao.yen = 0;
      }
      cao.yen += dt;
    }
    if (o.kieu == 'nen' || o.kieu == 'cao' && cao.yen > 8)
      cao.yaw += dt * .05;
  };

  // ---- vẽ
  const datNguoi = (r, q, dt) => {
    Object.assign(r, {v: q.toc, h: q.h || 0, vh: q.vh || 0, m: q.di});
    const g = r.o.g;
    g.visible = r.o.bong.visible = true;
    r.o.cot.visible = r.o.kh.visible = false;
    r.gH += gocGan(q.huong - r.gH) * Math.min(1, dt * 12);
    chieu.veNguoi(q.goc || q, r, r.anh, Math.hypot(q.x - cam.position.x, q.z - cam.position.z));
    g.position.set(q.x, q.y + r.h + (q.bay || 0) + r.nangY, q.z);
    g.rotation.y = r.gH;
    dang(r.o, r);
    if (r.ra)
      chieu.tayChieu(r.o, r);
    poseHero(r.o, r);
    r.o.bong.position.set(q.x, q.y + .03, q.z);
    r.o.bong.scale.setScalar(1 / (1 + (r.h + (q.bay || 0) * .2) * .8) * (1 + .45 * (r.o.hero?.idle || 0)));
  };

  const xepHinh = tam => {
    // 13 người gần nhất được một hình; ai đang có hình thì giữ nguyên hình đó
    const L = [...nguoi.values()].filter(q => q.x != null);
    for (const q of L)
      q.d = Math.hypot(q.x - tam.x, q.z - tam.z) - (q.hinh ? 4 : 0);
    L.sort((p, q) => p.d - q.d);
    L.slice(DU.length - 1).forEach(q => { q.hinh = null; });
    const dung = new Set(L.map(q => q.hinh).filter(Boolean)), con = DU.slice(1).filter(r => !dung.has(r));
    for (const q of L.slice(0, DU.length - 1))
      if (!q.hinh) {
        q.hinh = con.pop();
        datLai(q.hinh);
        q.hinh.gH = q.huong;
      }
    for (const r of con)
      giau(r);
    return L;
  };

  let demNho = 0;
  const SUONG = [scene.fog.near, scene.fog.far];
  const tq = V(), vn = V();
  let bongCu = '', daNap = false;
  o.ve = dt => {
    if (o.kieu == 'soi')
      return tuong.ve(dt);
    const di = o.kieu == 'di', tam = di ? vt : cao, t = game.tg;
    const L = xepHinh(tam);
    for (const q of L) {
      const k = Math.min(1, 1 - Math.exp(-dt * 9)), xa_ = Math.hypot(q.dx - q.x, q.dz - q.z);
      if (xa_ > (q.chieu & 128 ? 60 : 15))
        Object.assign(q, {x: q.dx, y: q.dy, z: q.dz});
      const x0 = q.x, z0 = q.z;
      q.x += (q.dx - q.x) * k;
      q.y += (q.dy - q.y) * k;
      q.z += (q.dz - q.z) * k;
      q.di += Math.hypot(q.x - x0, q.z - z0);
      if (q.hinh) {
        ganAnhHung(q.hinh, q.anh);
        // người đang nhảy: độ cao gửi về cao hơn mặt đất
        const c = nen.cao(q.x, q.z), h = c == null ? 0 : q.y - c;
        const cuoi = !!(q.chieu & 128);
        q.bay = 0;
        if (q.cuCuoi !== cuoi)
          chieu.cuoi(q, q.anh, q.cuCuoi = cuoi);
        if (cuoi && c != null)
          Object.assign(q, {bay: Math.max(0, h), y: Math.min(q.y, c)});
        const y = q.y;
        if (q.chieuCu != null && (q.chieu & 63) != (q.chieuCu & 63))
          chieu.tung(q, q.anh, q.chieu & 64 ? 1 : 0);
        q.chieuCu = q.chieu;
        datNguoi(q.hinh, !cuoi && h > .12 && h < 1.6 ? {...q, y: c, h, goc: q} : q, dt);
        q.y = y + q.bay;
      } else if (q.cuCuoi != null) { // xa quá, không còn hình
        chieu.quen(q);
        q.cuCuoi = q.chieuCu = null;
      }
    }
    if (di) {
      chieu.veNut(me.anh, vt.cuoi, vt.bayToi > 0);
      datNguoi(me, vt, dt);
    } else {
      chieu.quen(vt); // lên xem toàn cảnh rồi xuống thì đi bộ lại
      Object.assign(vt, {cuoi: false, dap: null, bay: 0, bayToi: 0});
      chieuCua(vt);
      giau(me);
    }

    vung?.nuoc(t);
    game.nuoc?.(t); // dòng nước, guồng nước Thác Mây
    vung?.capNhat(tam.x, -tam.z, di ? 0 : cao.cao, mat.moi);

    // máy quay
    let f = 60;
    if (di) {
      const cp = Math.cos(quay.pitch), y = vt.y + vt.h * .6 + vt.bay + (vt.cuoi ? 2.1 : 1.55), xa_ = quay.xa + (vt.cuoi ? 3.2 : 0);
      vn.set(-Math.sin(quay.yaw) * cp, Math.sin(quay.pitch), -Math.cos(quay.yaw) * cp);
      if (vt.cuoi)
        f = 60 + 12 * Math.min(1, vt.toc / TOC_BAY);
      let d = xa_;
      for (let s = .8; s < xa_; s += .25) {
        const px = vt.x + vn.x * s, pz = vt.z + vn.z * s;
        if (nen.khuat(px, pz) && y + vn.y * s < (nen.cao(px, pz) ?? 0) + 4.5) {
          d = Math.max(.9, s - .45);
          break;
        }
      }
      quay.xaThat += (d - quay.xaThat) * (1 - Math.exp(-dt * (d < quay.xaThat ? 22 : 4)));
      mat.e.set(vt.x + vn.x * quay.xaThat, y + vn.y * quay.xaThat + .25, vt.z + vn.z * quay.xaThat);
      const c = nen.cao(mat.e.x, mat.e.z);
      if (c != null)
        mat.e.y = Math.max(mat.e.y, c + .5);
      mat.l.set(vt.x, y, vt.z);
    } else {
      const y = nen.cao(cao.x, cao.z) ?? gy(cao.x, -cao.z), p = cao.pitch, d = cao.cao / Math.sin(p) * Math.cos(p);
      mat.e.set(cao.x - Math.sin(cao.yaw) * d, y + cao.cao, cao.z - Math.cos(cao.yaw) * d);
      mat.l.set(cao.x, y, cao.z);
      f = 50;
    }
    const sx = di ? 0 : cao.cao;
    scene.fog.near = SUONG[0] + sx * 1.5;
    scene.fog.far = SUONG[1] + sx * 3;
    cam.near = di ? .3 : Math.max(.3, cao.cao * .02);
    cam.far = di ? 12000 : 16000;
    const kk = mat.moi ? 1 : 1 - Math.exp(-dt * (di ? 16 : 6));
    if (mat.moi) {
      mat.ce = mat.e.clone();
      mat.cl = mat.l.clone();
      mat.moi = false;
    }
    mat.ce.lerp(mat.e, kk);
    mat.cl.lerp(mat.l, kk);
    cam.position.copy(mat.ce);
    cam.up.set(0, 1, 0);
    cam.lookAt(mat.cl);
    cam.fov = f * (cam.aspect < .8 ? 1.16 : 1);
    cam.updateProjectionMatrix();
    sky.position.copy(cam.position);
    sky.rotation.y = 1.1;

    const z = 24;
    tq.set(Math.round(mat.cl.x / z) * z, mat.cl.y, Math.round(mat.cl.z / z) * z);
    const k = tq.x + ',' + tq.z + o.kieu;
    if (k != bongCu) {
      bongCu = k;
      sun.target.position.copy(tq);
      sun.position.copy(tq).addScaledVector(DP.SUN, 150);
      sun.target.updateMatrixWorld();
      R.shadowMap.needsUpdate = true;
    }
    for (const i of INS)
      if (i.userData.far)
        i.visible = i.boundingSphere.center.distanceTo(cam.position) - i.boundingSphere.radius < i.userData.far;
    cong.man.material.opacity = .2 + .1 * Math.sin(t * 2.4);
    if (game.DGC) { // từ trên cao nhìn được xa hơn nên giữ thêm chi tiết
      const {he} = game.DGC;
      if (!di)
        game.DGC.he = he * 1.6;
      game.DGC.cap(cam.position);
      game.DGC.he = he;
    }
    game.nhinXa?.(di ? vt.x : cao.x, di ? vt.z : cao.z, di ? vt.bay || 0 : cao.cao);
    if (daNap)
      HET();
    else { // khung đầu vẽ hết một lượt để lưới chép sang card đồ họa rồi nhả bộ nhớ trang; đi tới đâu cũng khỏi khựng
      daNap = true;
      const L = [];
      scene.traverse(e => {
        if (e.geometry && !e.isInstancedMesh && !e.isSkinnedMesh)
          L.push([e, e.frustumCulled, e.visible]);
      });
      for (const [e] of L)
        e.frustumCulled = !(e.visible = true);
      HET.ep = 1;
      HET();
      for (const [e, f, v] of L)
        Object.assign(e, {frustumCulled: f, visible: v});
    }

    // tên trên đầu
    const xaTen = di ? 28 : 400;
    const mocXa = cao.cao * 6 + 500;
    nhan.forEach(e => { e.hidden = true; });
    if (o.kieu != 'nen')
      for (const q of L) {
        const e = q.hinh && nhan[DU.indexOf(q.hinh) - 1];
        if (!e || Math.hypot(q.x - cam.position.x, q.z - cam.position.z) > xaTen)
          continue;
        vn.set(q.x, q.y + 2.05, q.z).project(cam);
        if (vn.z > 1 || Math.abs(vn.x) > 1.05)
          continue;
        e.hidden = false;
        if (e.textContent != q.ten)
          e.textContent = q.ten;
        e.className = 'ten';
        e.style.setProperty('--m', q.anh.mau);
        e.style.transform = `translate(-50%,-100%) translate(${(vn.x * .5 + .5) * innerWidth}px,${(-vn.y * .5 + .5) * innerHeight}px)`;
      }
    // tên địa danh khi nhìn từ trên cao
    moc.forEach(({e, p}) => {
      vn.copy(p).project(cam);
      const co = o.kieu == 'cao' && p.distanceTo(cam.position) < mocXa && vn.z < 1 && Math.abs(vn.x) < .95 && Math.abs(vn.y) < .9;
      e.hidden = !co;
      if (co)
        e.style.transform = `translate(-50%,-100%) translate(${(vn.x * .5 + .5) * innerWidth}px,${(-vn.y * .5 + .5) * innerHeight}px)`;
    });
    if (o.kieu == 'di' && ++demNho % 6 == 0)
      veNho(vt, L, [cong], bienNho);
  };

  const bienNho = (VV?.noi || []).filter(q => q.bien);
  const moc = [...NOI, [cong.m, cong.t, 'Cổng chiến trường', 1]].map(([m, t, chu, c]) => {
    const e = document.createElement('div');
    e.className = 'moc' + (c ? ' cong' : '');
    e.textContent = chu;
    e.hidden = true;
    $('xa-moc').append(e);
    const p = P(m, t);
    p.y += c ? 5 : 9;
    return {e, p};
  });
  for (const q of VV?.noi || []) {
    if (!q.bien && NOI.some(([m, t]) => { const p = P(m, t); return Math.hypot(p.x - q.x, p.z + q.y) < 90; }))
      continue; // đã có tên ở chỗ đó
    const e = document.createElement('div');
    e.className = q.bien ? 'moc bien' : 'moc';
    if (q.bien)
      e.append(...q.bien.map(t => Object.assign(document.createElement('b'), {textContent: t})));
    else
      e.textContent = q.n;
    e.hidden = true;
    $('xa-moc').append(e);
    moc.push({e, p: new T.Vector3(q.x, (nen.cao(q.x, -q.y) ?? 40) + 9, -q.y)});
  }

  // ---- bản đồ lớn: đi bộ thì đứng ở đường gần chỗ chọn, đang ngắm từ trên cao thì bay tới
  $('xa-bd').hidden = !VV;
  const lon = VV && banDoLon({
    $, anh: vung.anh, noi: VV.noi,
    oDau: () => o.kieu == 'di' ? {x: vt.x, y: -vt.z, huong: vt.huong} : null,
    toi: (x, y) => {
      if (o.kieu == 'di')
        return o.toi(x, -y);
      if (!VV.trongVung(x, y, 250))
        return false;
      Object.assign(cao, {x, z: -y, cao: Math.min(cao.cao, 220), yen: 0});
      mat.moi = true;
      return true;
    },
    khiMo: co => { o.xemBanDo = co; thaHet(); }
  });
  if (lon)
    $('xa-bd').onclick = $('xa-nho').onclick = () => {
      $('xa-bd').blur();
      o.kieu == 'di' ? lon.mo(vt.x, -vt.z) : lon.mo(cao.x, -cao.z);
    };

  // ---- bật, tắt, đổi cách nhìn
  let daDon = false;
  o.mo = kieu => {
    if (!o.dung) {
      o.dung = true;
      daDon = false;
      than.dataset.p = 'xa';
      for (const r of DU) {
        datLai(r);
        giau(r);
      }
      cX.visible = cD.visible = false;
      cong.g.visible = true;
      for (const E of [...Object.values(game.MB), ...Object.values(game.goiM), game.vong, game.goiV, game.luaI, game.buiI, ...Object.values(game.NB)])
        E.count = 0;
      mat.moi = true;
      bongCu = '';
    }
    if (kieu == o.kieu)
      return;
    const cu = o.kieu;
    o.kieu = kieu;
    than.dataset.xa = kieu;
    thaHet();
    $('nhan').classList.remove('tat');
    if (kieu == 'di' || kieu == 'soi')
      raCho();
    if (kieu == 'soi') {
      quay.yaw = vt.huong;
      for (const r of DU)
        giau(r);
      nhan.forEach(e => { e.hidden = true; });
      $('xa-moc').querySelectorAll('.moc').forEach(e => { e.hidden = true; });
      tuong.mo();
    } else
      tuong.tat();
    if (kieu == 'cao' || kieu == 'nen') {
      if (cu == 'di' || cu == 'soi')
        Object.assign(cao, {x: vt.x, z: vt.z, yaw: quay.yaw, cao: CAO_CHAO, pitch: .85});
      else if (!cu) {
        const p = P(TAM, 0);
        Object.assign(cao, {x: p.x, z: p.z, yaw: huong(TAM) + .5});
      }
      cao.yen = 0;
    }
    // nhảy cảnh hẳn, trừ khi bay từ trên xuống
    if (!cu || kieu == 'soi' || cu == 'soi')
      mat.moi = true;
  };
  o.tat = () => {
    if (!o.dung)
      return;
    o.dung = false;
    o.kieu = '';
    tuong.tat();
    lon?.dong();
    delete than.dataset.xa;
    cong.g.visible = false;
    vung?.tat();
    Object.assign(scene.fog, {near: SUONG[0], far: SUONG[1]});
    Object.assign(cam, {near: .3, far: 12000});
    cX.visible = cD.visible = true;
    thaHet();
    guiCu = '';
    nhan.forEach(e => { e.hidden = true; });
    $('xa-moc').querySelectorAll('.moc').forEach(e => { e.hidden = true; });
    chieu.boHet();
    Object.assign(vt, {cuoi: false, dap: null, bay: 0, bayToi: 0});
    chieuCua(vt);
    for (const q of nguoi.values())
      q.hinh = q.cuCuoi = q.chieuCu = null;
    for (const r of DU)
      Object.assign(r, {nangY: 0, dangC: '', ra: null});
    for (const r of DU)
      giau(r);
  };

  // ---- dữ liệu từ máy chủ
  o.nhanTen = (id, L) => {
    idToi = id;
    ten = new Map(L.map(([i, t, a]) => [i, {ten: t, anh: ANH_HUNG.find(q => q.id == a) || ANH_HUNG[0]}]));
    for (const [i, q] of nguoi)
      if (!ten.has(i)) {
        nguoi.delete(i);
        chieu.quen(q);
        if (q.hinh)
          giau(q.hinh);
      } else
        Object.assign(q, ten.get(i));
    o.dong = ten.size;
  };
  o.nhanCho = L => {
    for (const q of L) {
      const n = ten.get(q.id);
      if (!n || q.id == idToi)
        continue;
      const cu = nguoi.get(q.id);
      if (cu)
        Object.assign(cu, {dx: q.x, dy: q.y, dz: q.z, huong: q.huong, toc: q.toc, chieu: q.chieu});
      else
        nguoi.set(q.id, {id: q.id, ...n, x: q.x, y: q.y, z: q.z, dx: q.x, dy: q.y, dz: q.z, huong: q.huong, toc: q.toc, chieu: q.chieu, di: 0, hinh: null});
    }
  };
  o.matMang = () => {
    for (const q of nguoi.values()) {
      chieu.quen(q);
      if (q.hinh)
        giau(q.hinh);
    }
    nguoi.clear();
    ten.clear();
    guiCu = '';
    o.dong = 0;
  };
  // Tới thẳng một chỗ trên bản đồ lớn: đứng ở mặt đường gần đó nhất
  o.toi = (x, z) => {
    let p = null;
    const thac = game.thacMay;
    const r = rN(x, -z, 60), q = VV?.ganDuong(x, -z, 900), g = game.ghep, r3 = g?.c3.rN(x - g.dx, -z - g.dy, 120);
    // nơi gần chỗ chọn nhất, vì có nơi chỉ cách nhau hơn chục mét
    const xaNoi = n => Math.hypot(n.x - x, n.y + z), noi = VV?.noi.filter(n => xaNoi(n) < 30).sort((a, b) => xaNoi(a) - xaNoi(b))[0];
    if (noi?.dung && trong(noi.dung[0], -noi.dung[1]) && !vuong(noi.dung[0], -noi.dung[1])) {
      const [a, b, c, d] = noi.dung;
      p = {x: a, z: -b, huong: Math.atan2(c, -d)};
    } else if (thac?.trongKhu(x, -z)) { // Thác Mây: đứng trên cầu tre nhìn lên thác
      const {dung} = thac;
      p = {x: dung.x, z: -dung.y, huong: Math.atan2(dung.nhin[0], -dung.nhin[1])};
    } else if (r3 && r3.d < (r ? r.d : 1e9) && r3.d < (q ? q.d : 1e9) + 6 && r3.f > 18) { // đường vào trường mầm non
      const c = g.c3.Pt(r3.f), t = g.c3.TG[r3.f | 0];
      p = {x: c[0] + g.dx, z: -(c[1] + g.dy), huong: Math.atan2(t[0], -t[1])};
    } else
    if (r && (!q || r.d < q.d)) {
      const c = P((r.f - D.S) * 4, 0);
      p = {x: c.x, z: c.z};
    } else if (q)
      p = {x: q.x, z: -q.y, huong: (([a, b]) => Math.atan2(b[0] - a[0], -(b[1] - a[1])))([q.r.p[Math.max(0, q.i - 1)], q.r.p[Math.min(q.r.p.length - 1, q.i + 1)]])};
    if (!p || !trong(p.x, p.z))
      return false;
    Object.assign(vt, {x: p.x, z: p.z, y: nen.cao(p.x, p.z) ?? vt.y, toc: 0, h: 0, vh: 0, dat: true, dap: null}, p.huong != null && {huong: p.huong});
    quay.yaw = vt.huong;
    mat.moi = true;
    noiCu = null;
    return true;
  };
  o.guiLai = () => { guiCu = ''; };
  o.dong = 0;
  Object.assign(o, {vung, vt, quay, cao, nen, cong, nguoi, khoa: false}); // khoa: đang mở bảng, không nhận phím đi lại
  return o;
}
