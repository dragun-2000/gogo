// Màn "Đại Chiến Ném Còn": cùng bản đồ, vòng bo, ô tô, luật thắng thua với PickGunny (../shooter), chỉ khác nhân vật và đòn đánh. Đấu với máy.
// Vào bằng địa chỉ có `ban=1&con=1`: `ban=1` để tải đúng phần bản đồ của khu đấu, `con=1` để chọn màn này. Tài liệu: docs/NEM-CON.md.
// Những phần dùng chung với PickGunny lấy thẳng từ ../shooter; xóa phần súng sau này thì giữ lại các tệp được nhắc tới ở đây.
import * as T from 'three';
import {KHU_DAU} from '../data/tracks.js';
import {DONGGOI} from '../graphics/mesh-packing.js';
import {CHATLUONG} from '../graphics/quality.js';
import {SUC, napXong} from '../graphics/device.js';
import {napNguoiNem, NguoiNem, dangNguoi} from './fighter.js';
import {setExposure} from '../race/hero/hero-shading.js';
import {CHIEU, CON, DOI, MUC, O_TO} from './rules.js';
import {TAM, cachTam} from '../shooter/zone.js';
import {CUNG} from '../shooter/roads.js';
import {XE} from '../shooter/car-size.js';
import {quanLy} from '../village/baked/load.js';
import {duongPho, nenKhuDau} from '../shooter/ground.js';
import {hieuUng} from '../shooter/effects.js';
import {chieuHinh} from './effects.js';
import {vatChan} from '../shooter/covers.js';
import {datCho} from '../shooter/cover-spots.js';
import {matDuongMoi} from '../shooter/road-view.js';
import {hinhOTo} from '../shooter/car-view.js';
import {banDo} from '../shooter/minimap.js';
import {khuDau} from '../shooter/arena.js';
import {tranDau} from './match.js';
import {amThanh} from './sound.js';
import {dieuKhien} from './controls.js';
import {bangTin, hinhChieu} from './hud.js';
import {tayCam} from './first-person.js';
import {KHUNG, KIEU} from './style.js';

export const CON_ = /[#&]con=1/.test(location.hash);
const $ = id => document.getElementById(id), kep = (x, a, b) => x < a ? a : x > b ? b : x;
const nho = {
  get: k => { try { return localStorage.getItem('chaybay.' + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('chaybay.' + k, v); } catch {} }
};
const WEB = () => !!$('chao'); // bản web có màn chào của phòng chờ

// Nút vào màn này ở menu bản một người, ngay trên nút PickGunny
export function moCuaCon() {
  if (WEB() || $('vao-con') || !$('bd'))
    return;
  const b = document.createElement('button');
  b.id = 'vao-con';
  b.textContent = 'Đại Chiến Ném Còn';
  b.onclick = () => {
    location.hash = 'c=1&ban=1&con=1';
    location.reload();
  };
  ($('vao-ban') || $('bd')).before(b);
}

// san: xã dựng sẵn (bản web), có thì chỉ nạp khu quanh phố; không có thì tự dựng đoạn phố
export async function vaoNemCon(dungCanh, san) {
  document.body.classList.add('bs');
  // khung rỗng cho `vung`: có đủ bến xe, cây xăng, Điện Máy Xanh, đường trường mầm non (DATA3, cho Vòng Đông) mà không dựng cả xã
  delete window.DATA2;
  const canh = await dungCanh({chiMan: KHU_DAU, san, loi: CUNG.flatMap(c => c.q), vung: san ? null : {x0: 1, x1: 0, y0: 1, y1: 0}});
  const {TAI} = window, {nuoc, scene, cam, HET, R, sky, sun, INS, DP} = canh;
  const {P, duong} = duongPho(canh);
  const doiCo = () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; };
  addEventListener('resize', doiCo);
  doiCo();
  R.shadowMap.autoUpdate = false;
  sun.shadow.normalBias = .09;

  await TAI.buoc('bs.chan', 'Kéo rào chắn ra phố');
  const truoc = new Set(scene.children); // vật chắn đã là lưới gọn, khỏi gộp lại
  const nen = nenKhuDau(canh, {P}), choChan = datCho({P, duong, nen});
  const chan = vatChan(choChan), datMoi = matDuongMoi({duong, nen});
  scene.add(...chan.luoi, ...datMoi);
  const khu = khuDau({nen, duong});

  await TAI.buoc('bs.nguoi', 'Gọi hai đội ra sân');
  setExposure(R.toneMappingExposure); // để màu nhân vật ra đúng như đã vẽ
  const kho = await napNguoiNem(window.HEROES.motions);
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
    ? 'Ngón trái đặt ở nửa màn hình bên trái để đi, đẩy hết lên trên để chạy nhanh. Ngón phải kéo để nhìn quanh. Tâm chỉ đúng địch thì tự ném. Bấm Tụ lực để quay còn cho mạnh, bấm lần nữa để thôi. Nút có vành là chiêu. Lại gần ô tô thì hiện nút lên xe.'
    : 'W A S D để đi, chuột để nhìn, bấm chuột trái để ném. Giữ chuột phải để tụ lực rồi mới ném thì bay xa và đau hơn. E bắt còn, 1 2 3 ra chiêu, R lấy còn mới. Shift chạy nhanh, Space nhảy, C núp, F lên xuống xe, Q đổi ghế, M bản đồ, Esc tạm dừng.';

  const hieu = hieuUng({scene, cam}), am = amThanh({get: () => nho.get('bs.tat'), set: (k, v) => nho.set('bs.tat', v)});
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
  const bong = new T.InstancedMesh(new T.PlaneGeometry(1.25, 1.25).rotateX(-Math.PI / 2), bongM, 24);
  bong.frustumCulled = false;
  scene.add(bong);
  // ---- nghe trận đấu
  const nghe = (x, z) => { // độ lớn và bên trái phải của một tiếng
    const a = x - cam.position.x, b = z - cam.position.z, d = Math.hypot(a, b), r = xem();
    return [1 / (1 + d * d / 260), d < 1 ? 0 : (-Math.cos(r.yaw) * a + Math.sin(r.yaw) * b) / d * .8];
  };
  const v0 = new T.Vector3(), v1 = new T.Vector3(), m0 = new T.Matrix4(), q0 = new T.Quaternion(), e0 = new T.Euler(), s1 = new T.Vector3(1, 1, 1), s2 = new T.Vector3();
  let rung = 0;
  const bao = e => {
    const toi = van.toi;
    switch (e.k) {
      case 'moi': {
        for (const h of hinh.values()) h.bo();
        hinh.clear();
        chieuVe.don();
        for (const r of van.ds) {
          const h = new NguoiNem(kho, dangNguoi(r));
          scene.add(h.root);
          hinh.set(r, h);
        }
        bang.dem(3);
        break;
      }
      case 'dem':
        bang.dem(e.n);
        am.keu(e.n ? 'dem' : 'gianh', .8);
        if (!e.n) bang.bao('Tiến về Ngã Ba. Bạn chỉ có một mạng');
        break;
      case 'nem': {
        const [to, lech] = e.r == toi ? [.6, 0] : nghe(e.r.x, e.r.z);
        chieuVe.nem(e.q);
        if (e.q.loai == 'thuong' || e.q.loai == 'le') am.keu(e.q.luc > .6 || e.q.loai == 'le' ? 'nang' : 'nem', to, lech);
        break;
      }
      case 'gio': if (e.r == toi) am.keu('buoc', .8); break;
      case 'bat': {
        const [to, lech] = e.r == toi ? [1, 0] : nghe(e.r.x, e.r.z);
        chieuVe.bat(e.r);
        am.keu('bat', to, lech);
        if (e.r == toi) bang.bao('Bắt được! Quả tới là Còn Trả Lễ', 1.6);
        else if (e.q.r == toi) bang.bao(`${e.r.ten} bắt được còn của bạn`, 1.4);
        break;
      }
      case 'do': chieuVe.dO(e.q); am.keu('do_', ...(e.r == toi ? [.9, 0] : nghe(e.q.x, e.q.z))); break;
      case 'chieu': {
        const [to, lech] = e.r == toi ? [.9, 0] : nghe(e.r.x, e.r.z);
        if (e.c.k == 'suong') chieuVe.suong(e.r);
        am.keu({gio: 'gio', sen: 'sen', suong: 'suong', phao: 'nang', doi: 'nang', mua: 'nang'}[e.c.k], to, lech);
        if (e.r == toi) bang.bao(e.c.n, .9);
        break;
      }
      case 'phao': {
        const [to, lech] = nghe(e.q.x, e.q.z);
        chieuVe.phao(e.q, e.r);
        am.keu('phao', Math.min(1, to * 1.8), lech);
        rung = Math.max(rung, to * .5);
        break;
      }
      case 'nay': chieuVe.nay(e.q); am.keu('doi', ...nghe(e.q.x, e.q.z)); break;
      case 'cham': chieuVe.cham(e.q, e.r); am.keu('roi', nghe(e.q.x, e.q.z)[0] * .7, nghe(e.q.x, e.q.z)[1]); break;
      case 'mua': am.keu('mua', Math.min(1, nghe(e.m.x, e.m.z)[0] * 1.6), nghe(e.m.x, e.m.z)[1]); break;
      case 'roi': chieuVe.roi(e.x, e.y, e.z, e.m); if (Math.random() < .5) am.keu('roi', nghe(e.x, e.z)[0] * .8, nghe(e.x, e.z)[1]); break;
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
        chieuVe.loai(e.r);
        if (e.ai == toi && e.r != toi) { am.keu('ha'); bang.bao(`Loại ${e.r.ten}`, 1.3); }
        if (e.r == toi) bang.bao(e.ai ? `${e.ai.ten} loại bạn` : e.bo ? 'Bạn bị loại ngoài vòng bo' : 'Bạn đã bị loại', 2.5);
        break;
      case 'nap': if (e.r == toi) am.keu('nap'); break;
      case 'napxong': if (e.r == toi) am.keu('napxong'); break;
      case 'trungxe': if (e.r == toi) { bang.trung(false); am.keu('trung', .7); } break;
      case 'len':
        am.keu('cua', e.r == toi ? .9 : nghe(e.c.x, e.c.z)[0]);
        if (e.r == toi) { cu = null; toi.lucNhin = -9; if (!e.r.ghe) bang.bao(`Lái ${XE[e.c.k].n}`, 1.2); else bang.bao('Ngồi ghế khách: ném được còn', 1.4); }
        break;
      case 'xuong': am.keu('cua', e.r == toi ? .9 : nghe(e.c.x, e.c.z)[0]); if (e.r == toi) cu = null; break;
      case 'va': { const [to, lech] = nghe(e.c.x, e.c.z); am.keu('va', Math.min(1, to * 1.6) * kep(e.manh / 12, .3, 1), lech); if (toi.xe == e.c) rung = Math.max(rung, .4); break; }
      case 'nhat': if (e.r == toi) { am.keu('nhat'); bang.bao(e.q.to ? 'Thùng lớn: đầy giáp, đầy máu, hồi hết chiêu' : 'Nhận giáp, đầy túi còn, hồi hết chiêu', 1.6); } break;
      case 'tha': am.keu('gianh', .6); bang.bao('Thùng lớn đang thả dù, xem bản đồ'); break;
      case 'bo':
        am.keu(e.e == 'thu' ? 'bo' : 'dem', .8);
        bang.bao(e.e == 'thu' ? e.cuoi ? 'Vòng bo cuối đang đóng lại' : 'Vòng bo đang thu' : 'Vòng bo tạm dừng', 2);
        break;
      case 'xong':
        am.keu(e.doi == toi.doi ? 'gianh' : 'mat');
        henHet = 1.6;
        break;
    }
  };
  const van = tranDau({khu, P, soMoiDoi: camUng || SUC ? 4 : 5, bao});
  const chieuVe = chieuHinh({scene, cam, van, kho, cao: nen.cao});
  // bị loại rồi thì xem tiếp theo một đồng đội còn sống
  let ban = null;
  const xem = () => {
    const r = van.toi;
    if (!r || r.chet < 1.5 || van.pha == 'xong') return r;
    if (!ban || ban.chet >= 0 || ban.doi != r.doi || !van.ds.includes(ban)) { ban = van.ds.find(q => q.doi == r.doi && q.chet < 0) || null; cu = null; }
    return ban || r;
  };
  const xemTiep = () => {
    const L = van.ds.filter(q => q.doi == van.toi?.doi && q.chet < 0);
    if (L.length && van.toi.chet >= 1.5) { ban = L[(L.indexOf(ban) + 1) % L.length]; cu = null; }
  };
  const bang = bangTin({$, cam: camUng, van}), xeHinh = hinhOTo({scene, cam, van, hieu}), map = banDo({$, khu, van}), tay = tayCam({kho, cam, R, scene});
  let nhapVai = nho.get('bs.goc') != 'vai';

  // ---- màn hình
  let man = 'menu', henHet = 0, doi = +(nho.get('bs.doi') ?? 1), muc = nho.get('bs.muc') in MUC ? nho.get('bs.muc') : 'de', tuBan = nho.get('bs.tuban') != 0;
  const mo = k => {
    man = k;
    $('bs-menu').hidden = k != 'menu';
    $('bs-nghi').hidden = k != 'nghi';
    $('bs-het').hidden = k != 'het';
    $('bs-choi').hidden = k != 'choi' && k != 'nghi';
    document.body.classList.toggle('choi', k == 'choi');
    bs.classList.toggle('choi', k == 'choi');
    if (k != 'choi') {
      map.doi(false);
      am.may(0, 0);
    }
    if (k != 'choi')
      document.pointerLockElement && document.exitPointerLock();
  };
  const dk = dieuKhien({$, canvas: R.domElement, van, cam: camUng, nho, choi: () => man == 'choi', dung: () => man == 'choi' && mo('nghi'), mo: am.mo, phongTo: () => map.doi(), xemTiep});
  const batDau = () => {
    am.mo();
    van.moi(doi, MUC[muc]);
    henHet = 0;
    cu = ban = null;
    $('bs-tin').textContent = $('bs-bao').textContent = '';
    mo('choi');
    dk.khoa();
  };
  const danh = () => {
    document.querySelectorAll('#bs-phe button').forEach(b => b.setAttribute('aria-pressed', b.dataset.doi == doi));
    $('nc-bai').innerHTML = CHIEU[DOI[doi].k].map(c => `<li>${hinhChieu(c.k)}<span><b>${c.n}.</b> ${c.ta}</span></li>`).join('') + `<li>${hinhChieu('bat')}<span><b>Bắt còn.</b> Giơ tay đúng lúc còn bay tới: bắt được thì túi đầy lại, quả ném trả đau gần gấp đôi</span></li>`;
    document.querySelectorAll('#bs-muc button').forEach(b => b.setAttribute('aria-pressed', b.dataset.muc == muc));
    $('bs-tieng').textContent = am.tat ? 'Bật tiếng' : 'Tắt tiếng';
    $('bs-tu').textContent = tuBan ? 'Tắt tự ném' : 'Bật tự ném';
    $('bs-tu').hidden = !camUng;
    document.querySelectorAll('[data-goc]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.goc == 'mat') == nhapVai));
  };
  document.querySelectorAll('#bs-phe button').forEach(b => b.onclick = () => { doi = +b.dataset.doi; nho.set('bs.doi', doi); danh(); });
  document.querySelectorAll('#bs-muc button').forEach(b => b.onclick = () => { muc = b.dataset.muc; nho.set('bs.muc', muc); danh(); });
  document.querySelectorAll('[data-goc]').forEach(b => b.onclick = () => { nhapVai = b.dataset.goc == 'mat'; nho.set('bs.goc', b.dataset.goc); danh(); });
  $('bs-vao').onclick = batDau;
  $('bs-lai').onclick = batDau;
  if (!camUng) $('bs-dung').textContent = 'Dừng (Esc)'; // chuột đang bị khóa thì không bấm nút được, phải biết phím
  $('bs-dung').onclick = () => mo('nghi');
  $('bs-tiep').onclick = () => { mo('choi'); dk.khoa(); };
  $('bs-thoat').onclick = $('bs-chon').onclick = () => {
    van.pha = 'cho';
    henHet = 0;
    mo('menu');
  };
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
  const DGC = san ? quanLy(san, {scene, R}) : DONGGOI({T, scene, IM: window.DBG.IM, P, INS, ms: KHU_DAU, themTuyen: duong.slice(1).flatMap(d => d.q.flatMap(p => [p.x, p.z])), truoc, tranh: canh.guong ? [canh.guong] : []});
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
  const mau = DOI.map((d, i) => { const h = new NguoiNem(kho, d.k + (i ? '-nu' : '-nam')); h.root.position.copy(P(1200, i * 2 - 1)); scene.add(h.root); return h; });
  const mauChieu = chieuVe.mau(P(1184, 2).clone());
  const mauXe = Object.keys(XE).map((k, i) => { const e = xeHinh.mau(k); e.position.copy(P(1190 - i * 6, 0)); return e; });
  await DGC.cho?.(san.mat, 220);
  for (const k of ['xanh-nam', 'xanh-nu', 'do-nam', 'do-nu']) tay.lay(k);
  const donMau = DGC.mauThu?.();
  await HET.bienDich();
  await HET.napDan();
  donMau?.();
  mauChieu();
  chieuVe.ve(0, false);
  mau.forEach(h => h.bo());
  mauXe.forEach(e => scene.remove(e));
  for (let i = INS.length; i--;)
    if (!INS[i].parent)
      INS.splice(i, 1);

  // ---- vẽ
  let cu = null, tg = 0, shk = '', khung = 0, tren = null;
  const goc = a => Math.atan2(Math.sin(a), Math.cos(a));
  // Máy quay. Trên xe: sau xe, xoay tự do; thôi xoay nhìn thì tự về hướng xe chạy. Khách ngồi xe bấm tụ lực thì nhìn từ mắt người.
  const NEN = new Set(['menu']); // màn lấy cảnh phố làm nền
  const mayQuay = dt => {
    const r = xem();
    if (NEN.has(man) || !r) { // lướt dọc phố làm nền cho menu
      const m = 860 + (Math.sin(tg * .03) * .5 + .5) * 640;
      cam.position.copy(P(m, 0, 4.2));
      cam.lookAt(v0.copy(P(m + 16, 0, 1.6)));
      cam.fov = 58;
      tay.an();
      cam.updateProjectionMatrix();
      return;
    }
    const minh = r == van.toi, chet = r.chet >= 0, xe = r.xe, lai = xe && !r.ghe, zoom = minh && r.ngam && !chet && !lai ? 1 : 0;
    if (minh && lai && van.t - (r.lucNhin ?? -9) > (camUng ? .4 : .6)) { // máy quay kéo về sau xe
      const k = Math.min(1, dt * 3.2);
      r.yaw += goc(xe.yaw - r.yaw) * k;
      r.pitch += (-.10 - r.pitch) * k;
    }
    cu ??= {z: 0, lui: xe ? 6.4 : 2.6, y: r.y + r.h, yaw: r.yaw, pitch: r.pitch};
    // xem đồng đội thì xoay êm theo họ
    const e = minh ? 1 : 1 - Math.exp(-dt * 6);
    cu.yaw += goc((lai && !minh ? xe.yaw : r.yaw) - cu.yaw) * e;
    cu.pitch += (r.pitch - cu.pitch) * e;
    const k = 1 - Math.exp(-dt * 14);
    cu.z += (zoom - cu.z) * k;
    cu.y += (r.y + r.h - cu.y) * Math.min(1, dt * 20);
    if (Math.abs(cu.y - r.y - r.h) > 2) cu.y = r.y + r.h;
    const cui = chet ? -.5 : xe && !zoom ? cu.pitch - .06 : cu.pitch, cp = Math.cos(cui), sp = Math.sin(cui), s = Math.sin(cu.yaw), c = Math.cos(cu.yaw);
    const mat = minh && !chet && (xe ? cu.z > .5 : nhapVai);
    if (mat) {
      cam.position.set(r.x, cu.y + (xe ? 1.28 : 1.60 - r.cui * .37), r.z);
      cu.lui = 0;
    } else if (xe) {
      const y = xe.y + 1.75, l = Math.max(1.5, khu.tia(xe.x, y, xe.z, -s * cp, -sp + .12, -c * cp, 6.6, .4) - .3);
      cu.lui = l < cu.lui ? l : cu.lui + (l - cu.lui) * k * .4;
      cam.position.set(xe.x - s * cp * cu.lui, y + (.12 - sp) * cu.lui, xe.z - c * cp * cu.lui);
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
    // tụ lực thì thu hẹp góc nhìn một chút cho dễ nhắm; xe chạy nhanh thì mở rộng góc nhìn cho thấy tốc độ
    cam.fov = (mat ? 68 : 64) - 20 * cu.z * (.5 + .5 * r.luc) + (xe ? Math.min(14, Math.abs(xe.v) * .6) * (1 - cu.z) : r.nhanh && Math.hypot(r.vx, r.vz) > 5.5 ? 4 : 0);
    cam.updateProjectionMatrix();
    dk.tiLe = Math.tan(cam.fov * Math.PI / 360) / Math.tan(33 * Math.PI / 180);
    if (mat && !xe) tay.ve(dt, r);
    else tay.an();
    tren = null;
    if (!minh || chet || lai)
      return;
    // tâm ngắm chỉ vào đâu: tính từ chỗ ngang người trở đi
    const o = cam.position, a = s * cp, c2 = c * cp, dau = cu.lui + (xe && !mat ? 2.4 : .3);
    const xa = khu.tia(o.x, o.y, o.z, a, sp, c2, 150, dau), o2 = {x: o.x + a * dau, y: o.y + sp * dau, z: o.z + c2 * dau};
    const n = van.trungAi(o2, a, sp, c2, xa - dau, r), d = n ? n.s + dau : xa;
    r.nham = {x: o.x + a * d, y: o.y + sp * d, z: o.z + c2 * d};
    tren = n?.r || null;
  };
  // giúp ngắm trên điện thoại: tâm ở gần địch thì tự nhích về phía địch
  const giupNgam = dt => {
    const r = van.toi;
    if (!camUng || !r || r.chet >= 0 || tren || r.xe && !r.ghe)
      return;
    const o = van.mat(r);
    let tot = null, g = .10 * Math.max(.45, dk.tiLe);
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0) continue;
      const a = q.x - o.x, b = q.z - o.z, d = Math.hypot(a, b), ly = Math.atan2(Math.sin(Math.atan2(a, b) - r.yaw), Math.cos(Math.atan2(a, b) - r.yaw)), lp = Math.atan2(q.y + q.h + 1.0 - q.cui * .2 - o.y, d) - r.pitch, l = Math.hypot(ly, lp);
      if (d < 60 && l < g && van.thay(r, q)) { g = l; tot = [ly, lp]; }
    }
    if (tot) {
      r.yaw += tot[0] * Math.min(1, dt * 5);
      r.pitch += tot[1] * Math.min(1, dt * 5);
    }
  };
  const veNguoi = dt => {
    let n = 0;
    const toi = xem(), yaw = cu?.yaw ?? toi.yaw;
    for (const [r, h] of hinh) {
      const d = Math.hypot(r.x - cam.position.x, r.z - cam.position.z), g = h.root;
      const sau = (r.x - cam.position.x) * Math.sin(yaw) + (r.z - cam.position.z) * Math.cos(yaw) < -3;
      g.visible = d < 150 && !sau && !(r == toi && cu && cu.lui < .75) && r.chet < 40 && !(r.batTu > 0 && r != toi && (tg * 10 | 0) % 3 == 0);
      if (!g.visible)
        continue;
      h.gop = (h.gop || 0) + dt;
      h.thua(SUC || d > 16);
      g.position.set(r.x, r.y + r.h, r.z);
      g.rotation.y = r.xe && !r.ghe ? r.xe.yaw : r.yaw;
      // người ở xa: cử động thưa hơn cho nhẹ máy
      if (d < (SUC ? 25 : 45) || (khung + r.id) % (d > 80 ? 4 : 2) == 0) {
        const x = r.xe, q = x && XE[x.k], g_ = q?.ghe[r.ghe], quy = x && r.ghe >= (q.dung ?? 9); // quỳ trong thùng bán tải
        const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
        h.dang({dt: h.gop, vz: r.vx * s + r.vz * c, vx: r.vx * c - r.vz * s, pitch: r.pitch, h: r.h, giat: r.giat, nap: r.nap, luc: r.luc, bat: r.bat, khien: r.khien, da: r.da?.c.k, dan: r.dan, chet: r.chet, mung: van.pha == 'xong' && r.doi == van.xong && r.chet < 0 && !x, cui: quy ? 1 : r.cui, ngoi: x && !quy ? q.chan ?? true : false, xoay: x ? goc(x.yaw - r.yaw) : 0, lai: x && !r.ghe ? [q.lai[0] - g_[1], q.lai[1] - g_[2]] : null});
        h.gop = 0;
      } else if (r.chet >= 0) g.position.y += .13;
      if (r.xe)
        continue;
      m0.makeTranslation(r.x, r.y + .05, r.z);
      bong.setMatrixAt(n++, m0);
    }
    for (const c of van.xe)
      if (Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 120)
        bong.setMatrixAt(n++, m0.compose(v0.set(c.x, c.y + .06, c.z), q0.setFromEuler(e0.set(c.ngua, c.yaw, c.nghieng)), s2.set(XE[c.k].rong * 1.15, 1, XE[c.k].dai * 1.0)));
    bong.count = n;
    bong.instanceMatrix.needsUpdate = true;
  };
  // tên đồng đội và mốc chỉ đường: vào vòng bo, hoặc thùng lớn đang thả
  const nhan = [];
  const veNhan = () => {
    const r = xem(), L = van.ds.filter(q => q != r && q.doi == r.doi && q.chet < 0);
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
        v0.set(q.x, q.y + q.h + (q.xe ? 1.6 : 1.9), q.z).project(cam);
        co = v0.z < 1 && Math.abs(v0.x) < 1 && Math.abs(v0.y) < 1;
      }
      e.hidden = !co;
      if (co) {
        const t = q.ten;
        if (e.ten != t) e.textContent = e.ten = t;
        const x = (v0.x * .5 + .5) * innerWidth;
        let y = (-v0.y * .5 + .5) * innerHeight;
        for (const [a, b] of da) if (Math.abs(a - x) < 90 && Math.abs(b - y) < 17) y = b - 17;
        da.push([x, y]);
        e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      }
    });
    const e = $('bs-dich'), {bo} = van, xa = cachTam(r) - Math.max(6, bo.rSau), to = van.thung.find(q => q.to);
    let dich = null, ten = '';
    if (xa > 0 && bo.con < Infinity) {
      const k = Math.max(4, bo.rSau * .92) / cachTam(r);
      dich = {x: TAM.x + (r.x - TAM.x) * k, z: TAM.z + (r.z - TAM.z) * k};
      ten = 'Vòng bo sắp tới';
    } else if (to) {
      dich = to;
      ten = 'Thùng lớn';
    }
    e.hidden = !dich || van.pha != 'choi';
    if (e.hidden)
      return;
    const cach = Math.hypot(dich.x - r.x, dich.z - r.z);
    v0.set(dich.x, (nen.cao(dich.x, dich.z) ?? r.y) + 2.5 + (dich.cao || 0) + kep(cach * .06, 0, 12), dich.z).project(cam);
    if (v0.z > 1) { v0.x = -v0.x; v0.y = -.8; }
    const x = kep(v0.x, -.86, .86), y = kep(v0.y, -.45, .55), c = `${ten}, ${Math.round(cach)} m`;
    if (e.chu != c) e.textContent = e.chu = c;
    e.style.transform = `translate(${(x * .5 + .5) * innerWidth}px,${(-y * .5 + .5) * innerHeight}px) translate(-50%,-50%)`;
  };

  let vang = 0;
  const nhip = dt => {
    const chay = man == 'choi';
    if (chay) {
      dk.nhip(van.toi, camUng && tuBan && !!tren && Math.hypot(tren.x - van.toi.x, tren.z - van.toi.z) < (van.toi.ngam ? 70 : 38) && (!van.toi.ngam || van.toi.luc >= 1));
      giupNgam(dt);
      // rảnh tay thì tự lấy còn mới cho đầy túi
      vang = tren || van.toi.bop || van.toi.ngam ? 0 : vang + dt;
      if (vang > 2.5) van.don.lay(van.toi);
      van.nhip(dt);
    }
    if (chay && henHet > 0 && (henHet -= dt) <= 0) {
      bang.het(van.xong);
      mo('het');
    }
  };
  const ve = dt => {
    tg += dt;
    khung++;
    nuoc?.(tg);
    mayQuay(dt);
    const trong = !NEN.has(man) && van.ds.length;
    if (trong) {
      veNguoi(dt);
      xeHinh.ve(dt, camUng || SUC ? 200 : 320);
      hieu.canh(van.bo, van.thung, tg);
      // tiếng máy: xe mình đang ngồi, không thì xe đang chạy gần nhất
      const r = xem(), c = r.xe || van.xe.filter(c => Math.abs(c.v) > 1).sort((a, b) => Math.hypot(a.x - r.x, a.z - r.z) - Math.hypot(b.x - r.x, b.z - r.z))[0];
      if (man == 'choi') am.may(c ? Math.min(1, Math.abs(c.v) / O_TO[c.k].toc) : 0, c && c.ghe[0] && c.chet < 0 ? c == r.xe ? 1 : nghe(c.x, c.z)[0] : 0, c && O_TO[c.k].toc > 18 ? 1.5 : 1);
    } else {
      hieu.an();
      xeHinh.an();
      bong.count = 0;
      for (const h of hinh.values()) h.root.visible = false;
    }
    hieu.ve(man == 'nghi' ? 0 : dt);
    chieuVe.ve(man == 'nghi' ? 0 : dt, !!trong, nhapVai ? van.toi : null);
    sky.position.copy(cam.position);
    sky.rotation.y = 1.1;
    const p = cam.position, z = 24;
    sun.target.position.set(Math.round(p.x / z) * z, 0, Math.round(p.z / z) * z);
    sun.target.position.y = nen.cao(sun.target.position.x, sun.target.position.z) ?? p.y;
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
      bang.ve(dt, tren, () => am.keu('san', .7));
      map.ve(dt, xem());
      veNhan();
    }
  };
  window.G = {ban: {chieuVe, choChan, van, khu, P, map, xeHinh, xem, hinh, dk, cam, R, HET, CL, chan, kho, nhip, ve, mo, batDau, get man() { return man; }, get tren() { return tren; }, tay, set nhapVai(v) { nhapVai = v; }}, tick: nhip, ve, treo: false};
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
