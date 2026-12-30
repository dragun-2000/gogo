// Chế độ bắn súng "Giành Phố": cảnh sát và trộm giành năm điểm từ bến xe khách tới Điện Máy Xanh, đấu với máy.
// Vào bằng địa chỉ có `ban=1`. Dùng lại cảnh 1, chỉ dựng kỹ đoạn khu đấu. Luật: rules.js; tài liệu: docs/SHOOTER.md.
import * as T from 'three';
import {KHU_DAU} from '../data/tracks.js';
import {DONGGOI} from '../graphics/mesh-packing.js';
import {CHATLUONG} from '../graphics/quality.js';
import {SUC, napXong} from '../graphics/device.js';
import {napDauSi, DauSi} from './fighter-model.js';
import {DIEM, DOI, MUC, SUNG, dich} from './rules.js';
import {quanLy} from '../village/baked/load.js';
import {duongPho, nenKhuDau} from './ground.js';
import {hieuUng} from './effects.js';
import {khuDau} from './arena.js';
import {tranDau} from './match.js';
import {amThanh} from './sound.js';
import {dieuKhien} from './controls.js';
import {bangTin} from './hud.js';
import {tayCam} from './first-person.js';
import {ongNgam} from './scope.js';
import {KHUNG, KIEU} from './style.js';

export const BAN = /[#&]ban=1/.test(location.hash);
const $ = id => document.getElementById(id), kep = (x, a, b) => x < a ? a : x > b ? b : x;
const nho = {
  get: k => { try { return localStorage.getItem('chaybay.' + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('chaybay.' + k, v); } catch {} }
};
const WEB = () => !!$('chao'); // bản web có màn chào của phòng chờ

// Nút vào chế độ này ở menu bản một người và ở xã bản web
export function moCua() {
  const chen = (cho, lop) => {
    if ($('vao-ban'))
      return;
    const b = document.createElement('button');
    b.id = 'vao-ban';
    b.className = lop;
    b.textContent = 'Bắn súng: Giành Phố';
    b.onclick = () => {
      location.hash = 'c=1&ban=1';
      location.reload();
    };
    cho(b);
  };
  if (!WEB())
    return $('bd') && chen(b => $('bd').before(b), '');
  // trong xã: nút chiến trường hỏi đấu súng hay chạy đua; đang có phòng thì mở lại phòng như cũ
  const xa = $('xa-tran');
  let qua = false;
  xa?.addEventListener('click', e => {
    if (qua || xa.textContent != 'Tham gia chiến trường')
      return;
    e.stopImmediatePropagation();
    xa.blur();
    window.CHE_DO.chon({chiTran: true, khiDua() { qua = true; xa.click(); qua = false; }});
  }, true);
  const d = document.createElement('button');
  d.id = 'xa-doi';
  d.textContent = 'Đổi chế độ';
  d.onclick = window.CHE_DO.ve;
  $('xa-trai')?.append(d);
}

// san: xã dựng sẵn (bản web), có thì chỉ nạp khu quanh phố; không có thì tự dựng đoạn phố
export async function vaoBanSung(dungCanh, san) {
  document.body.classList.add('bs');
  // khung rỗng cho `vung`: có đủ bến xe, cây xăng, Điện Máy Xanh mà không dựng cả xã
  delete window.DATA2;
  delete window.DATA3;
  const canh = await dungCanh({chiMan: KHU_DAU, san, vung: san ? null : {x0: 1, x1: 0, y0: 1, y1: 0}});
  const {TAI} = window, {nuoc, scene, cam, HET, R, sky, sun, INS, DP} = canh;
  const {P, huong} = duongPho(canh);
  const doiCo = () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; };
  addEventListener('resize', doiCo);
  doiCo();
  R.shadowMap.autoUpdate = false;
  sun.shadow.normalBias = .09;

  await TAI.buoc('bs.chan', 'Kéo rào chắn ra phố');
  const truoc = new Set(scene.children); // vật chắn đã là lưới gọn, khỏi gộp lại
  const {chan, nen} = nenKhuDau(canh, {P, huong});
  const khu = khuDau({P, nen});

  await TAI.buoc('bs.nguoi', 'Gọi cảnh sát và trộm');
  const kho = await napDauSi(window.HEROES.motions);
  delete window.HEROES;

  const bs = document.createElement('div'), css = document.createElement('style');
  css.textContent = KIEU;
  bs.id = 'bs';
  bs.innerHTML = KHUNG;
  document.head.append(css);
  document.body.append(bs);
  const camUng = matchMedia('(pointer:coarse)').matches;
  bs.classList.toggle('cam', camUng);
  $('bs-cach').textContent = camUng
    ? 'Ngón trái đặt đâu cũng được ở nửa màn hình bên trái để đi, đẩy hết lên trên để chạy nhanh. Ngón phải kéo để nhìn quanh. Tâm chỉ đúng địch thì súng tự bắn. Bấm Ngắm để nhìn qua ống ngắm, bấm lần nữa để thôi. Hết đạn súng tự nạp.'
    : 'W A S D để đi, chuột để nhìn và bắn, giữ chuột phải để nhìn qua ống ngắm. Shift chạy nhanh, Space nhảy, C núp, R nạp đạn, Q đổi súng, G ném bom, Esc tạm dừng.';

  const hieu = hieuUng({scene, cam, P}), am = amThanh({get: () => nho.get('bs.tat'), set: (k, v) => nho.set('bs.tat', v)});
  const hinh = new Map(); // người -> hình
  const bongM = new T.MeshBasicMaterial({color: '#000', transparent: true, opacity: .42, depthWrite: false, alphaMap: (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#000');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  })()});
  const bong = new T.InstancedMesh(new T.PlaneGeometry(1.25, 1.25).rotateX(-Math.PI / 2), bongM, 8);
  bong.frustumCulled = false;
  scene.add(bong);
  const bomI = {};
  for (const d of DOI) {
    const e = bomI[d.k] = new T.InstancedMesh(kho.sung.g[d.k + '-bom'], kho.sung.m, 8);
    e.frustumCulled = false;
    e.count = 0;
    scene.add(e);
  }

  // ---- nghe trận đấu
  const nghe = (x, z) => { // độ lớn và bên trái phải của một tiếng
    const a = x - cam.position.x, b = z - cam.position.z, d = Math.hypot(a, b), r = van.toi;
    return [1 / (1 + d * d / 260), d < 1 ? 0 : (-Math.cos(r.yaw) * a + Math.sin(r.yaw) * b) / d * .8];
  };
  const v0 = new T.Vector3(), v1 = new T.Vector3(), m0 = new T.Matrix4(), q0 = new T.Quaternion(), e0 = new T.Euler(), s1 = new T.Vector3(1, 1, 1);
  const nongSung = r => {
    if (r == van.toi && nhapVai && tay.nong)
      return v0.copy(tay.nong);
    const h = hinh.get(r);
    return h.root.visible ? h.root.localToWorld(v0.copy(h.nong)) : v0.set(r.x, r.y + r.h + 1.35, r.z);
  };
  let rung = 0;
  const bao = e => {
    const toi = van.toi;
    switch (e.k) {
      case 'moi': {
        for (const h of hinh.values()) h.bo();
        hinh.clear();
        for (const r of van.ds) {
          const h = new DauSi(kho, r.loai);
          h.chon('dai');
          scene.add(h.root);
          hinh.set(r, h);
        }
        bang.dem(3);
        break;
      }
      case 'dem':
        bang.dem(e.n);
        am.keu(e.n ? 'dem' : 'gianh', .8);
        if (!e.n) bang.bao(`Tới chiếm ${DIEM[dich(van.v, toi.doi)].n}`);
        break;
      case 'ban': {
        const p = nongSung(e.r), d = v1.set(e.den.x, e.den.y, e.den.z);
        hieu.vetDan(p, d, e.r.doi ? '#bcd9ff' : '#ffc890');
        hieu.luaNong(p, e.r.cam == 'dai' && e.r.doi ? .6 : 1);
        if (!e.trong) hieu.trung(d, e.nguoi);
        am.keu(e.r.loai + '-' + e.r.cam, ...(e.r == toi ? [.55, 0] : nghe(e.r.x, e.r.z)));
        if (e.r == toi) {
          const s = van.giatSung(e.r);
          e.r.pitch = Math.min(1.1, e.r.pitch + s);
          e.r.yaw += (Math.random() - .5) * s * .8;
        }
        break;
      }
      case 'trung':
        if (e.ai == toi && e.r != toi) {
          bang.trung(e.dau);
          am.keu(e.dau ? 'dau' : 'trung');
        }
        if (e.r == toi) {
          am.keu('dinh');
          if (e.ai) bang.biBan(Math.atan2(e.ai.x - toi.x, e.ai.z - toi.z));
        }
        break;
      case 'ha':
        bang.tin(e);
        if (e.ai == toi && e.r != toi) { am.keu('ha'); bang.bao(`Hạ ${e.r.ten}`, 1.3); }
        if (e.r == toi) bang.bao(e.ai && e.ai != toi ? `${e.ai.ten} hạ bạn` : 'Bạn dính bom của mình', 2);
        break;
      case 'nap': if (e.r == toi) am.keu('nap'); break;
      case 'napxong': if (e.r == toi) am.keu('napxong'); break;
      case 'doi': if (e.r == toi) am.keu('can'); break;
      case 'can': if (e.r == toi) am.keu('can'); break;
      case 'cham': am.keu('buoc', nghe(e.q.x, e.q.z)[0]); break;
      case 'no': {
        const [to, lech] = nghe(e.q.x, e.q.z);
        hieu.no(v0.set(e.q.x, e.q.y, e.q.z).clone(), e.choang);
        am.keu(e.choang ? 'choang' : 'no', Math.min(1, to * 2.2), lech);
        rung = Math.max(rung, e.choang ? 0 : to);
        break;
      }
      case 'gianh': {
        const ta = e.doi == toi.doi;
        am.keu(ta ? 'gianh' : 'mat');
        bang.bao(`${DOI[e.doi].n} chiếm ${DIEM[e.i].n}`);
        break;
      }
      case 'xong':
        am.keu(e.doi == toi.doi ? 'gianh' : 'mat');
        henHet = 1.6;
        break;
    }
  };
  const van = tranDau({khu, soMoiDoi: camUng || SUC ? 3 : 4, bao: e => bao(e)});
  const bang = bangTin({$, cam: camUng, van}), ong = ongNgam({$, cam, van, khu}), tay = tayCam({kho, cam, R, scene});
  let nhapVai = nho.get('bs.goc') != 'vai';
  van.giatSung = r => ({'canh-sat': {dai: .0060, ngan: .012}, 'ke-trom': {dai: .0095, ngan: .022}})[r.loai][r.cam] * (r.ngam ? .6 : 1) * (r.cui > .5 ? .75 : 1);

  // ---- màn hình
  let man = 'menu', henHet = 0, doi = +(nho.get('bs.doi') ?? 1), muc = nho.get('bs.muc') in MUC ? nho.get('bs.muc') : 'de', tuBan = nho.get('bs.tuban') != 0;
  const mo = k => {
    man = k;
    $('bs-menu').hidden = k != 'menu';
    $('bs-nghi').hidden = k != 'nghi';
    $('bs-het').hidden = k != 'het';
    $('bs-choi').hidden = k == 'menu' || k == 'het';
    document.body.classList.toggle('choi', k == 'choi');
    bs.classList.toggle('choi', k == 'choi');
    if (k != 'choi')
      document.pointerLockElement && document.exitPointerLock();
  };
  const dk = dieuKhien({$, canvas: R.domElement, van, cam: camUng, nho, choi: () => man == 'choi', dung: () => man == 'choi' && mo('nghi'), mo: am.mo});
  const batDau = () => {
    am.mo();
    van.moi(doi, MUC[muc]);
    henHet = 0;
    cu = null;
    $('bs-tin').textContent = $('bs-bao').textContent = '';
    mo('choi');
    dk.khoa();
  };
  const danh = () => {
    document.querySelectorAll('#bs-phe button').forEach(b => b.setAttribute('aria-pressed', b.dataset.doi == doi));
    document.querySelectorAll('#bs-muc button').forEach(b => b.setAttribute('aria-pressed', b.dataset.muc == muc));
    $('bs-tieng').textContent = am.tat ? 'Bật tiếng' : 'Tắt tiếng';
    $('bs-tu').textContent = tuBan ? 'Tắt tự bắn' : 'Bật tự bắn';
    $('bs-tu').hidden = !camUng;
    document.querySelectorAll('[data-goc]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.goc == 'mat') == nhapVai));
  };
  document.querySelectorAll('#bs-phe button').forEach(b => b.onclick = () => { doi = +b.dataset.doi; nho.set('bs.doi', doi); danh(); });
  document.querySelectorAll('#bs-muc button').forEach(b => b.onclick = () => { muc = b.dataset.muc; nho.set('bs.muc', muc); danh(); });
  document.querySelectorAll('[data-goc]').forEach(b => b.onclick = () => { nhapVai = b.dataset.goc == 'mat'; nho.set('bs.goc', b.dataset.goc); danh(); });
  $('bs-vao').onclick = $('bs-lai').onclick = batDau;
  $('bs-dung').onclick = () => mo('nghi');
  $('bs-tiep').onclick = () => { mo('choi'); dk.khoa(); };
  $('bs-bo').onclick = $('bs-chon').onclick = () => { van.pha = 'cho'; mo('menu'); };
  $('bs-tieng').onclick = () => { am.doi(); danh(); };
  $('bs-tu').onclick = () => { tuBan = !tuBan; nho.set('bs.tuban', tuBan ? 1 : 0); danh(); };
  $('bs-nhay').value = dk.nhay;
  $('bs-nhay').oninput = e => { dk.nhay = +e.target.value; };
  $('bs-ra').textContent = WEB() ? 'Đổi chế độ' : 'Về game chính';
  $('bs-ra').onclick = () => { if (WEB()) return window.CHE_DO.ve(); location.hash = 'c=1'; location.reload(); };
  document.addEventListener('visibilitychange', () => document.hidden && man == 'choi' && mo('nghi'));
  danh();
  mo('menu');

  await TAI.buoc('bs.gop', 'Thắp sáng khung cảnh');
  const DGC = san ? quanLy(san, {scene, R}) : DONGGOI({T, scene, IM: window.DBG.IM, P, INS, ms: KHU_DAU, truoc, tranh: canh.guong ? [canh.guong] : []});
  // Điện thoại, máy yếu: chỉ vẽ tới 300 m, sương che chỗ hết hình. Địch xa nhất nhìn thấy cũng chỉ chừng 80 m nên không ảnh hưởng luật
  if (camUng || SUC) {
    cam.far = 300;
    scene.fog.near = 70;
    scene.fog.far = 285;
    sky.scale.setScalar(.04);
  }
  // và bắt đầu từ mức đồ họa nhẹ, không chờ máy giật rồi mới hạ
  const CL = CHATLUONG({R, sun, HET, TY: window.DBG.TY, DGC, nho: {get: k => nho.get(k == 'bac' ? 'bs.bac' : k) ?? (k == 'bac' && camUng ? 5 : null), set: (k, v) => nho.set(k == 'bac' ? 'bs.bac' : k, v)}});
  // cho mỗi loại người đứng trong cảnh để card đồ họa chuẩn bị sẵn vật liệu
  const mau = DOI.map((d, i) => { const h = new DauSi(kho, d.k); h.chon('dai'); h.root.position.copy(P(DIEM[2].m, i * 2 - 1)); scene.add(h.root); return h; });
  await DGC.cho?.(san.mat, 220);
  DOI.forEach(d => { tay.lay(d.k).chon('dai'); });
  const donMau = DGC.mauThu?.();
  await HET.bienDich();
  await HET.napDan();
  donMau?.();
  mau.forEach(h => h.bo());
  for (let i = INS.length; i--;)
    if (!INS[i].parent)
      INS.splice(i, 1);

  // ---- vẽ
  let cu = null, tg = 0, shk = '', khung = 0, tren = null;
  const mayQuay = dt => {
    const r = van.toi;
    if (man == 'menu' || !r) { // lướt dọc phố làm nền cho menu
      const m = KHU_DAU[0] + 60 + (Math.sin(tg * .03) * .5 + .5) * 560;
      cam.position.copy(P(m, 0, 4.2));
      cam.lookAt(v0.copy(P(m + 16, 0, 1.6)));
      cam.fov = 58;
      tay.an();
      cam.updateProjectionMatrix();
      return m;
    }
    const chet = r.chet >= 0, zoom = r.ngam && !chet ? 1 : 0;
    cu ??= {z: 0, lui: 2.6, y: r.y + r.h};
    const k = 1 - Math.exp(-dt * 14);
    cu.z += (zoom - cu.z) * k;
    cu.y += (r.y + r.h - cu.y) * Math.min(1, dt * 20);
    if (Math.abs(cu.y - r.y - r.h) > 2) cu.y = r.y + r.h;
    const cui = chet ? -.5 : r.pitch, cp = Math.cos(cui), sp = Math.sin(cui), s = Math.sin(r.yaw), c = Math.cos(r.yaw);
    if (nhapVai && !chet) {
      cam.position.set(r.x, cu.y + 1.60 - r.cui * .37, r.z);
      cu.lui = 0;
    } else {
    const y = cu.y + 1.64 - r.cui * .38 + (chet ? .2 : 0), ph = .55 - .06 * cu.z, lui = (chet ? 3.6 : 2.6) - 1.25 * cu.z;
    // sang phải vai rồi lùi ra sau, vướng tường thì thu lại
    const p = Math.max(0, khu.tia(r.x, y, r.z, -c, 0, s, ph + .2, .1) - .2), x = r.x - c * p, z = r.z + s * p;
    const l = Math.max(.12, khu.tia(x, y, z, -s * cp, -sp, -c * cp, lui + .25, .1) - .25);
    cu.lui = l < cu.lui ? l : cu.lui + (l - cu.lui) * k * .5;
    cam.position.set(x - s * cp * cu.lui, y - sp * cu.lui, z - c * cp * cu.lui);
    }
    if (rung > .01) {
      rung *= Math.exp(-dt * 6);
      cam.position.y += Math.sin(tg * 60) * rung * .12;
    }
    cam.up.set(0, 1, 0);
    cam.lookAt(v0.set(cam.position.x + s * cp, cam.position.y + sp, cam.position.z + c * cp));
    // súng dài có ống ngắm phóng gấp bốn, súng lục chỉ nhìn gần thêm
    cam.fov = (nhapVai ? 68 : 64) - (r.cam == 'dai' && r.nap < 0 ? nhapVai ? 49 : 44 : 20) * cu.z + (r.nhanh && Math.hypot(r.vx, r.vz) > 5.5 ? 4 : 0);
    cam.updateProjectionMatrix();
    dk.tiLe = Math.tan(cam.fov * Math.PI / 360) / Math.tan(33 * Math.PI / 180);
    if (nhapVai && !chet && cu.z < .75 | r.cam != 'dai' | r.nap >= 0) tay.ve(dt, r, cu.z);
    else tay.an();
    // tâm ngắm chỉ vào đâu: tính từ chỗ ngang người trở đi
    const o = cam.position, a = s * cp, c2 = c * cp, dau = cu.lui + .3;
    const xa = khu.tia(o.x, o.y, o.z, a, sp, c2, 150, dau), o2 = {x: o.x + a * dau, y: o.y + sp * dau, z: o.z + c2 * dau};
    const n = chet ? null : van.trungAi(o2, a, sp, c2, xa - dau, r), d = n ? n.s + dau : xa;
    r.nham = {x: o.x + a * d, y: o.y + sp * d, z: o.z + c2 * d};
    tren = n?.r || null;
    return r.m;
  };
  // giúp ngắm trên điện thoại: tâm ở gần địch thì tự nhích về phía địch
  const giupNgam = dt => {
    const r = van.toi;
    if (!camUng || !r || r.chet >= 0 || tren)
      return;
    const o = van.mat(r);
    let tot = null, g = .10 * Math.max(.45, dk.tiLe);
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0) continue;
      const a = q.x - o.x, b = q.z - o.z, d = Math.hypot(a, b), ly = Math.atan2(Math.sin(Math.atan2(a, b) - r.yaw), Math.cos(Math.atan2(a, b) - r.yaw)), lp = Math.atan2(q.y + q.h + 1.15 - q.cui * .3 - o.y, d) - r.pitch, l = Math.hypot(ly, lp);
      if (d < 60 && l < g && khu.thay(o, {x: q.x, y: q.y + q.h + 1.3 - q.cui * .3, z: q.z})) { g = l; tot = [ly, lp]; }
    }
    if (tot) {
      r.yaw += tot[0] * Math.min(1, dt * 5);
      r.pitch += tot[1] * Math.min(1, dt * 5);
    }
  };
  const veNguoi = dt => {
    let n = 0;
    const toi = van.toi;
    for (const [r, h] of hinh) {
      const d = Math.hypot(r.x - cam.position.x, r.z - cam.position.z), g = h.root;
      const sau = (r.x - cam.position.x) * Math.sin(toi.yaw) + (r.z - cam.position.z) * Math.cos(toi.yaw) < -3;
      g.visible = d < 150 && !sau && !(r == toi && cu && (cu.lui < .75 || cu.z > .6)) && !(r.batTu > 0 && r != toi && (tg * 10 | 0) % 3 == 0);
      if (!g.visible)
        continue;
      h.gop = (h.gop || 0) + dt;
      g.position.set(r.x, r.y + r.h, r.z);
      g.rotation.y = r.yaw;
      // người ở xa: cử động thưa hơn cho nhẹ máy
      if (d < (SUC ? 25 : 45) || (khung + r.id) % (d > 80 ? 4 : 2) == 0) {
        h.chon(r.cam);
        const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
        h.dang({dt: h.gop, vz: r.vx * s + r.vz * c, vx: r.vx * c - r.vz * s, pitch: r.pitch, h: r.h, giat: Math.max(0, r.giat), nap: r.nap, nem: r.nem, chet: r.chet, bom: r.bom > 0, cui: r.cui});
        h.gop = 0;
      } else if (r.chet >= 0) g.position.y += .13;
      m0.makeTranslation(r.x, r.y + .05, r.z);
      bong.setMatrixAt(n++, m0);
    }
    bong.count = n;
    bong.instanceMatrix.needsUpdate = true;
    for (const k in bomI) bomI[k].count = 0;
    for (const q of van.bom) {
      const e = bomI[q.r.loai];
      if (e.count < 8)
        e.setMatrixAt(e.count++, m0.compose(v0.set(q.x, q.y + .05, q.z), q0.setFromEuler(e0.set(q.t * 7, q.t * 5, 0)), s1));
    }
    for (const k in bomI) bomI[k].instanceMatrix.needsUpdate = true;
  };
  // tên đồng đội và mốc điểm cần tới
  const nhan = [];
  const veNhan = () => {
    const r = van.toi, L = van.ds.filter(q => q != r && q.doi == r.doi && q.chet < 0);
    while (nhan.length < L.length) {
      const e = document.createElement('div');
      e.className = 'bs-ten';
      $('bs-nhan').append(e);
      nhan.push(e);
    }
    const da = []; // tên đứng sát nhau thì xếp chồng lên, không đè chữ
    nhan.forEach((e, i) => {
      const q = L[i];
      let co = !!q;
      if (q) {
        v0.set(q.x, q.y + q.h + 2.15, q.z).project(cam);
        co = v0.z < 1 && Math.abs(v0.x) < 1 && Math.abs(v0.y) < 1;
      }
      e.hidden = !co;
      if (co) {
        if (e.ten != q.ten) e.textContent = e.ten = q.ten;
        const x = (v0.x * .5 + .5) * innerWidth;
        let y = (-v0.y * .5 + .5) * innerHeight;
        for (const [a, b] of da) if (Math.abs(a - x) < 90 && Math.abs(b - y) < 17) y = b - 17;
        da.push([x, y]);
        e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      }
    });
    const i = dich(van.v, r.doi), e = $('bs-dich');
    e.hidden = i < 0 || van.pha != 'choi';
    if (e.hidden)
      return;
    v0.copy(P(DIEM[i].m, 0, 4 + kep(Math.abs(DIEM[i].m - r.m) * .12, 0, 16))).project(cam);
    if (v0.z > 1) { v0.x = -v0.x; v0.y = -.8; }
    const x = kep(v0.x, -.86, .86), y = kep(v0.y, -.45, .55), d = Math.round(Math.hypot(DIEM[i].m - r.m, r.t)), c = `${DIEM[i].n}, ${d} m`;
    if (e.chu != c) e.textContent = e.chu = c;
    e.style.transform = `translate(${(x * .5 + .5) * innerWidth}px,${(-y * .5 + .5) * innerHeight}px) translate(-50%,-50%)`;
  };

  let vang = 0;
  const nhip = dt => {
    const chay = man == 'choi';
    if (chay) {
      dk.nhip(van.toi, camUng && tuBan && !!tren && Math.hypot(tren.x - van.toi.x, tren.z - van.toi.z) < (van.toi.ngam ? 90 : 55));
      giupNgam(dt);
      // điện thoại: rảnh tay thì tự nạp khi băng còn ít
      vang = tren || van.toi.bop ? 0 : vang + dt;
      if (camUng && vang > 2.5 && van.toi.dan[van.toi.cam] < SUNG[van.toi.loai][van.toi.cam].bang * .4) van.napDan(van.toi);
      van.nhip(dt);
      if (henHet > 0 && (henHet -= dt) <= 0) {
        bang.het(van.v.xong);
        mo('het');
      }
    }
  };
  const ve = dt => {
    tg += dt;
    khung++;
    nuoc?.(tg);
    const m = mayQuay(dt), trong = man != 'menu' && van.ds.length;
    if (trong) {
      veNguoi(dt);
      hieu.toMau(van.v, new Set([dich(van.v, 0), dich(van.v, 1)]));
    } else {
      hieu.an();
      bong.count = 0;
      for (const h of hinh.values()) h.root.visible = false;
    }
    hieu.ve(man == 'nghi' ? 0 : dt, tg);
    sky.position.copy(cam.position);
    sky.rotation.y = 1.1;
    const p = P(m, 0), z = 24;
    sun.target.position.set(Math.round(p.x / z) * z, p.y, Math.round(p.z / z) * z);
    sun.position.copy(sun.target.position).addScaledVector(DP.SUN, 150);
    sun.target.updateMatrixWorld();
    const k = sun.target.position.x + ',' + sun.target.position.z;
    if (k != shk) {
      shk = k;
      R.shadowMap.needsUpdate = true;
    }
    for (const i of INS)
      if (i.userData.far)
        i.visible = i.boundingSphere.center.distanceTo(cam.position) - i.boundingSphere.radius < i.userData.far;
    for (const e of chan.luoi)
      e.visible = e.geometry.boundingSphere.center.distanceTo(cam.position) - e.geometry.boundingSphere.radius < 220;
    DGC.cap(cam.position);
    HET();
    if (trong && man != 'het') {
      bang.ve(dt, van.tan(van.toi), !!tren);
      ong.ve(dt, cu?.z || 0, tren);
      veNhan();
    }
  };
  window.G = {ban: {van, khu, hinh, dk, cam, R, HET, CL, chan, kho, nhip, ve, mo, batDau, get man() { return man; }, get tren() { return tren; }, tay, set nhapVai(v) { nhapVai = v; }}, tick: nhip, ve, treo: false};
  let last = performance.now(), nf = 0;
  (function f(now) {
    const ms = now - last, dt = kep(ms / 1e3, 0, .1);
    last = now;
    if (!window.G.treo && !document.hidden) {
      if (man != 'nghi' || nf % 6 == 0) {
        CL.do(ms);
        nhip(dt);
        ve(man == 'nghi' ? 0 : dt);
      }
    }
    if (++nf == 4) {
      window.ready = window.ready2 = 1;
      setTimeout(napXong, 20000);
      TAI.xong();
    }
    requestAnimationFrame(f);
  })(last);
}
