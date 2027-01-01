// Chế độ bắn súng "PickGunny": Đội Sấm đấu Đội Hổ quanh ngã tư trung tâm, mỗi người một mạng, có ô tô. Đấu với máy, hoặc với người khác qua mạng (net.js, lobby.js).
// Vào bằng địa chỉ có `ban=1`. Dùng lại cảnh 1, chỉ dựng kỹ khu quanh ngã tư. Luật: rules.js; tài liệu: docs/SHOOTER.md.
import * as T from 'three';
import {KHU_DAU} from '../data/tracks.js';
import {DONGGOI} from '../graphics/mesh-packing.js';
import {choNhe, veNhe} from './light-render.js';
import {SUC, napXong} from '../graphics/device.js';
import {napDauSi, DauSi} from './fighter-model.js';
import {BOM, DOI, HOA_TIEN, KHAU, MUC, O_TO, SUNG, sungCua} from './rules.js';
import {hinhSung} from './gun-models.js';
import {TAM, cachTam} from './zone.js';
import {CUNG} from './roads.js';
import {XE} from './car-size.js';
import {quanLy} from '../village/baked/load.js';
import {duongPho, nenKhuDau} from './ground.js';
import {hieuUng} from './effects.js';
import {vatChan} from './covers.js';
import {datCho} from './cover-spots.js';
import {matDuongMoi} from './road-view.js';
import {hinhOTo} from './car-view.js';
import {hinhDo} from './items-view.js';
import {banDo} from './minimap.js';
import {khuDau} from './arena.js';
import {tranDau} from './match.js';
import {amThanh} from './sound.js';
import {dieuKhien} from './controls.js';
import {bangTin} from './hud.js';
import {tayCam} from './first-person.js';
import {ongNgam} from './scope.js';
import {KIEU, khungMan} from './style.js';
import {hinh as ve_} from './icons.js';
import {moCaiDat} from './hud-common.js';
import {chupMon} from './weapon-pictures.js';
import {noiMang} from './net.js';
import {KHUNG_SANH, KIEU_SANH, sanhMang} from './lobby.js';

export const BAN = /[#&]ban=1/.test(location.hash);
const $ = id => document.getElementById(id), kep = (x, a, b) => x < a ? a : x > b ? b : x;
const nho = {
  get: k => { try { return localStorage.getItem('chaybay.' + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('chaybay.' + k, v); } catch {} }
};
const WEB = () => !!$('chao'); // bản web có màn chào của phòng chờ

// Nút vào chế độ này ở menu bản một người và ở xã bản web
export function moCua() {
  if (!WEB()) // bản một tệp: nút nằm sẵn ở màn chính (ui/home)
    return;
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
  // khung rỗng cho `vung`: có đủ bến xe, cây xăng, Điện Máy Xanh, đường trường mầm non (DATA3, cho Vòng Đông) mà không dựng cả xã
  delete window.DATA2;
  choNhe();
  const canh = await dungCanh({chiMan: KHU_DAU, san, loi: CUNG.flatMap(c => c.q), vung: san ? null : {x0: 1, x1: 0, y0: 1, y1: 0}});
  const {TAI} = window, {nuoc, scene, cam, HET, R, sky, sun, INS, DP} = canh;
  const {P, duong} = duongPho(canh);
  const doiCo = () => { cam.aspect = innerWidth / innerHeight; CL?.co(); };
  let CL = null;
  addEventListener('resize', doiCo);
  doiCo();
  R.setSize(innerWidth, innerHeight);
  R.shadowMap.autoUpdate = false;
  sun.shadow.normalBias = .09;

  await TAI.buoc('bs.chan', 'Kéo rào chắn ra phố');
  const truoc = new Set(scene.children); // vật chắn đã là lưới gọn, khỏi gộp lại
  const nen = nenKhuDau(canh, {P}), choChan = datCho({P, duong, nen});
  const chan = vatChan(choChan), datMoi = matDuongMoi({duong, nen});
  scene.add(...chan.luoi, ...datMoi);
  const khu = khuDau({nen, duong});

  await TAI.buoc('bs.nguoi', 'Gọi hai đội');
  const kho = await napDauSi(window.HEROES.motions);
  delete window.HEROES;

  const bs = document.createElement('div'), css = document.createElement('style');
  css.textContent = KIEU + KIEU_SANH;
  bs.id = 'bs';
  bs.innerHTML = khungMan(SUNG, BOM) + KHUNG_SANH;
  document.head.append(css);
  document.body.append(bs);
  const camUng = matchMedia('(pointer:coarse)').matches;
  bs.classList.toggle('cam', camUng);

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
  const hoaI = new T.InstancedMesh(kho.sung.g['hoa-tien-bay'], kho.sung.m, 10), vetHoa = new Map(), TRUC_X = new T.Vector3(1, 0, 0);
  let soHoa = 0; // đấu với máy thì tên lửa chưa có số: tự đánh số âm
  hoaI.frustumCulled = false;
  const roiM = new T.Mesh(new T.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({color: '#ff3b1f', transparent: true, opacity: .85, depthTest: false, depthWrite: false, fog: false, toneMapped: false}));
  roiM.add(new T.Mesh(new T.CircleGeometry(.09, 20).rotateX(-Math.PI / 2), roiM.material));
  roiM.renderOrder = roiM.children[0].renderOrder = 9;
  // cột sáng đứng ở chỗ rơi: nhìn xa vòng tròn dẹt lại thành một vạch nên phải có
  const cotRoi = new T.Mesh(new T.CylinderGeometry(.010, .010, .8, 8, 1, true).translate(0, .4, 0), roiM.material), chuRoi = $('bs-cho-roi');
  cotRoi.renderOrder = 9;
  roiM.add(cotRoi);
  roiM.visible = false;
  scene.add(roiM);
  hoaI.count = 0;
  scene.add(hoaI);
  const bomI = {};
  for (const d of DOI) {
    const e = bomI[d.k] = new T.InstancedMesh(kho.sung.g[d.k + '-bom'], kho.sung.m, 8);
    e.frustumCulled = false;
    e.count = 0;
    scene.add(e);
  }

  // ---- nghe trận đấu
  const nghe = (x, z) => { // độ lớn và bên trái phải của một tiếng
    const a = x - cam.position.x, b = z - cam.position.z, d = Math.hypot(a, b), r = xem();
    return [1 / (1 + d * d / 260), d < 1 ? 0 : (-Math.cos(r.yaw) * a + Math.sin(r.yaw) * b) / d * .8];
  };
  const v0 = new T.Vector3(), v1 = new T.Vector3(), m0 = new T.Matrix4(), q0 = new T.Quaternion(), e0 = new T.Euler(), s1 = new T.Vector3(1, 1, 1), s2 = new T.Vector3(), v2 = new T.Vector3();
  const nongSung = r => {
    if (r == van.toi && nhapVai && !r.xe && tay.nong)
      return v0.copy(tay.nong);
    const h = hinh.get(r);
    return h.root.visible ? h.root.localToWorld(v0.copy(h.nong)) : v0.set(r.x, r.y + r.h + 1.35, r.z);
  };
  // hướng mặt tường chỗ đạn trúng: bắn thử thêm hai tia lệch một chút rồi dựng mặt phẳng qua ba điểm
  const matTuong = (p, d) => {
    v2.subVectors(d, p);
    const L = v2.length();
    v2.multiplyScalar(1 / L);
    const o = [d.x - v2.x * .6, d.y - v2.y * .6, d.z - v2.z * .6], L3 = [[0, 0], [.06, 0], [0, .06]].map(([a, b]) => {
      const x = v2.x + v2.z * a, y = v2.y + b, z = v2.z - v2.x * a, s = khu.tia(...o, x, y, z, 1.6);
      return s < 1.5 ? new T.Vector3(o[0] + x * s, o[1] + y * s, o[2] + z * s) : null;
    });
    if (L3.some(q => !q)) return null;
    const n = L3[1].sub(L3[0]).cross(L3[2].sub(L3[0])).normalize();
    if (n.dot(v2) > 0) n.negate();
    return n.dot(v2) < -.15 ? n : null;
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
        hieu.xoaLo();
        bang.dem(3);
        break;
      }
      case 'dem':
        bang.dem(e.n);
        am.keu(e.n ? 'dem' : 'gianh', .8);
        if (!e.n) bang.bao(camUng ? 'Chọn súng ngay trước mặt' : 'Chọn súng ngay trước mặt, bấm F', 1.6);
        break;
      case 'ban': {
        const p = nongSung(e.r), d = v1.set(e.den.x, e.den.y, e.den.z);
        if (sungCua(e.r).no) { // tên lửa: lửa trước nòng, khói phụt sau lưng
          const [to, lech] = nghe(e.r.x, e.r.z), n = v2.subVectors(d, p).normalize();
          hieu.luaNong(p, 1.5);
          if (e.r != toi || !nhapVai) hieu.phut(p.clone().addScaledVector(n, -1.5), n);
          am.keu('hoa-tien', ...(e.r == toi ? [.7, 0] : [Math.min(1, to * 2.5), lech]));
          if (e.r == toi) { e.r.pitch = Math.min(1.1, e.r.pitch + van.giatSung(e.r)); rung = Math.max(rung, .25); }
          break;
        }
        const s = sungCua(e.r), mau = e.r.doi ? '#bcd9ff' : '#ffc890';
        hieu.vetDan(p, d, mau);
        for (let i = 1; i < (s.vien || 1); i += 2) { // súng hoa cải: thêm mấy vệt tỏa quanh viên chính
          const L = d.distanceTo(p) * s.tan, k = () => (Math.random() - .5) * 1.5 * L;
          hieu.vetDan(p, v2.set(d.x + k(), d.y + k(), d.z + k()), mau);
        }
        hieu.luaNong(p, s.st > 50 || s.vien ? 1.7 : e.r.doi ? .8 : 1.1);
        const gan = d.distanceTo(cam.position) < 60, n = e.trong || e.nguoi || !gan ? null : matTuong(p, d);
        if (!e.trong) hieu.trung(d, e.nguoi, n);
        if (n && n.y > .8) hieu.loDan(d, n); // tường đo theo ô nửa mét nên lỗ đạn sẽ lơ lửng, chỉ dán trên mặt đất
        hieu.voDan(p.addScaledVector(v2.subVectors(d, p).normalize(), -.55), e.r.yaw, e.r.y);
        am.keu(e.r.cam == 'dai' ? e.r.sung : 'luc', ...(e.r == toi ? [.55, 0] : nghe(e.r.x, e.r.z)));
        if (e.r == toi) {
          const s = van.giatSung(e.r);
          e.r.pitch = Math.min(1.1, e.r.pitch + s);
          e.r.yaw += (Math.random() - .5) * s * .8;
        }
        break;
      }
      case 'trung':
        if (e.ai == toi && e.r != toi) {
          bang.trung(e.dau, e.st, e.r.mau <= 0);
          am.keu(e.dau ? 'dau' : 'trung');
        }
        if (e.r == toi) {
          am.keu('dinh');
          if (e.ai) bang.biBan(Math.atan2(e.ai.x - toi.x, e.ai.z - toi.z));
        }
        break;
      case 'ha':
        bang.tin(e);
        if (e.ai == toi && e.r != toi) { am.keu('ha'); bang.haDich(e.r.ten); }
        if (e.r == toi) bang.bao(e.ai == toi ? 'Bạn dính bom của mình' : e.ai ? `${e.ai.ten} hạ bạn` : e.bo ? 'Bạn chết ngoài vòng bo' : 'Bạn đã chết', 2.5);
        break;
      case 'guc':
        if (e.ai == toi && e.r != toi) { am.keu('ha'); bang.bao(`${e.r.ten} đã gục`, 1.4); }
        else if (e.r == toi) am.keu('guc');
        else if (e.r.doi == toi.doi && toi.chet < 0) { am.keu('guc', .6); bang.bao(`${e.r.ten} gục, tới cứu!`, 2); }
        break;
      case 'cuu':
        if (e.r == toi) { am.keu('tiemxong'); bang.bao(`${e.ai.ten} đã cứu bạn`, 1.6); }
        else if (e.ai == toi) { am.keu('tiemxong'); bang.bao(`Đã cứu ${e.r.ten}`, 1.6); }
        break;
      case 'tiem': am.keu('tiem', e.r == toi ? 1 : nghe(e.r.x, e.r.z)[0]); break;
      case 'tiemxong': if (e.r == toi) am.keu('tiemxong'); break;
      case 'doi': if (e.r == toi) am.keu('doi'); break;
      case 'khoi': am.keu('khoi', ...nghe(e.q.x, e.q.z)); break;
      case 'nap': if (e.r == toi) am.keu('nap'); break;
      case 'napxong': if (e.r == toi) am.keu('napxong'); break;
      case 'trungxe': if (e.r == toi) { bang.trung(false, e.st); am.keu('trung', .7); } break;
      case 'len':
        am.keu('cua', e.r == toi ? .9 : nghe(e.c.x, e.c.z)[0]);
        if (e.r == toi) { cu = null; toi.lucNhin = -9; if (!e.r.ghe) bang.bao(`Lái ${XE[e.c.k].n}`, 1.2); else bang.bao('Ngồi ghế khách: bắn được', 1.4); }
        break;
      case 'xuong': am.keu('cua', e.r == toi ? .9 : nghe(e.c.x, e.c.z)[0]); if (e.r == toi) cu = null; break;
      case 'va': { const [to, lech] = nghe(e.c.x, e.c.z); am.keu('va', Math.min(1, to * 1.6) * kep(e.manh / 12, .3, 1), lech); if (toi.xe == e.c) rung = Math.max(rung, .4); break; }
      case 'nhat': if (e.r == toi) { am.keu(e.q.k == 'sung' ? 'doi' : 'nhat'); bang.bao(e.q.k == 'sung' ? SUNG[e.q.s].n : e.q.k == 'kim' ? camUng ? 'Nhặt túi cứu thương' : 'Nhặt túi cứu thương, E để bơm' : e.q.to ? 'Thùng lớn: đầy giáp, bom, hai túi cứu thương' : 'Nhận giáp, bom, khói', 1.6); } break;
      case 'tha': am.keu('gianh', .6); bang.bao('Thùng lớn và súng mạnh đang thả dù'); break;
      case 'bo':
        am.keu(e.e == 'thu' ? 'bo' : 'dem', .8);
        bang.bao(e.e == 'thu' ? e.cuoi ? 'Vòng bo cuối đang đóng lại' : 'Vòng bo đang thu' : 'Vòng bo tạm dừng', 2);
        break;
      case 'can': if (e.r == toi) am.keu('can'); break;
      case 'cham': am.keu('buoc', nghe(e.q.x, e.q.z)[0]); break;
      case 'no': {
        let [to, lech] = nghe(e.q.x, e.q.z);
        if (e.lon) to = 1 / (1 + (e.q.x - cam.position.x) ** 2 / 2500 + (e.q.z - cam.position.z) ** 2 / 2500); // tên lửa nổ thì cả khu nghe thấy
        hieu.no(v0.set(e.q.x, e.q.y, e.q.z).clone(), e.choang, e.lon ? 1.7 : 1);
        am.keu(e.choang ? 'choang' : e.lon ? 'no-lon' : 'no', Math.min(1, to * 2.2), lech);
        rung = Math.max(rung, e.choang ? 0 : to);
        break;
      }
      case 'xong':
        am.keu(e.doi == toi.doi ? 'gianh' : 'mat');
        henHet = 1.6;
        break;
    }
  };
  const van = tranDau({khu, P, soMoiDoi: camUng || navigator.deviceMemory <= 4 ? 4 : 5, bao: e => van.im || bao(e)}); // van.im: net.js đang tính lại bước đi cũ, khỏi kêu lần nữa
  // chết rồi thì xem tiếp theo một đồng đội còn sống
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
  const anhMon = {};
  const bang = bangTin({$, cam: camUng, van, anh: anhMon}), ong = ongNgam({$, cam, van}), xeHinh = hinhOTo({scene, cam, van, hieu}), doHinh = hinhDo({scene, cam, kho, van}), map = banDo({$, khu, van}), tay = tayCam({kho, cam, R, scene});
  let nhapVai = nho.get('bs.goc') != 'vai';
  van.tenSung = s => SUNG[s].n;
  van.giatSung = r => (camUng ? .6 : .85) * sungCua(r).hat * (r.ngam ? .6 : 1) * (r.cui > .5 ? .75 : 1);

  // ---- màn hình
  const cai = moCaiDat($);
  let man = 'menu', henHet = 0, doi = +(nho.get('bs.doi') ?? 1), muc = nho.get('bs.muc') in MUC ? nho.get('bs.muc') : 'de', tuBan = nho.get('bs.tuban') != 0;
  const mo = k => {
    man = k;
    cai(k);
    $('bs-menu').hidden = k != 'menu';
    $('bs-nghi').hidden = k != 'nghi';
    $('bs-het').hidden = k != 'het';
    $('bs-sanh').hidden = k != 'sanh';
    $('bs-phong').hidden = k != 'phong';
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
  // ---- chơi qua mạng: bản web có xã dựng sẵn mới có, vì máy chủ dùng đúng bản đồ đó
  const coMang = WEB() && !!canh.san?.ban;
  const net = noiMang({van, khu, bao: e => van.im || bao(e), nho, nghe: x => {
    if (x.k == 'mat' && net.dang) bang.bao('Mất mạng, đang nối lại', 30);
    if (x.k == 'chao' && net.dang) bang.bao('Đã nối lại', 1.5);
    if (x.k == 'chao' && !x.phong && van.khach && ['choi', 'nghi'].includes(man) && van.pha != 'xong') sanh.mo(); // trận đã xong trong lúc mất mạng
    sanh.nghe(x);
  }, khiVao() {
    henHet = 0;
    cu = ban = null;
    $('bs-tin').textContent = $('bs-bao').textContent = '';
    nhanMang(true);
    mo('choi');
    dk.khoa();
  }});
  const sanh = sanhMang({$, net, nho, mo: k => mo(k), man: () => man, quayVe: () => mo('menu')});
  const nhanMang = co => { // chữ trên màn dừng và bảng kết quả
    $('bs-nghi').querySelector('h2').textContent = co ? 'Trận vẫn đang chạy' : 'Tạm dừng';
    $('bs-lai').innerHTML = co ? 'Về phòng' : ve_('nap') + 'Đấu lại';
    $('bs-chon').textContent = co ? 'Rời phòng' : 'Về màn chính';
  };
  const dk = dieuKhien({$, canvas: R.domElement, van, cam: camUng, nho, choi: () => man == 'choi', dung: () => man == 'choi' && mo('nghi'), mo: am.mo, phongTo: () => map.doi(), xemTiep, lenh: k => net.dang && (net.lam(k), true)});
  const batDau = () => {
    am.mo();
    van.khach = false;
    nhanMang(false);
    van.moi(doi, MUC[muc]);
    // vài trận đầu: hiện mấy phím chính trong lúc đếm ngược, quen rồi thì thôi
    const lan = +nho.get('bs.lan') || 0;
    $('bs-phim').hidden = camUng || lan >= 3;
    nho.set('bs.lan', lan + 1);
    henHet = 0;
    cu = ban = null;
    $('bs-tin').textContent = $('bs-bao').textContent = '';
    mo('choi');
    dk.khoa();
  };
  const danh = () => {
    document.querySelectorAll('#bs-phe button').forEach(b => b.setAttribute('aria-pressed', b.dataset.doi == doi));
    document.querySelectorAll('#bs-muc button').forEach(b => b.setAttribute('aria-pressed', b.dataset.muc == muc));
    $('bs-tieng').innerHTML = ve_(am.tat ? 'tat' : 'loa') + (am.tat ? 'Tiếng: tắt' : 'Tiếng: bật');
    $('bs-tieng').setAttribute('aria-pressed', !am.tat);
    $('bs-tu').innerHTML = ve_('dan') + (tuBan ? 'Tự bắn: bật' : 'Tự bắn: tắt');
    $('bs-tu').setAttribute('aria-pressed', tuBan);
    $('bs-tu').hidden = !camUng;
    document.querySelectorAll('[data-goc]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.goc == 'mat') == nhapVai));
  };
  document.querySelectorAll('#bs-phe button').forEach(b => b.onclick = () => { doi = +b.dataset.doi; nho.set('bs.doi', doi); danh(); });
  document.querySelectorAll('#bs-muc button').forEach(b => b.onclick = () => { muc = b.dataset.muc; nho.set('bs.muc', muc); danh(); });
  document.querySelectorAll('[data-goc]').forEach(b => b.onclick = () => { nhapVai = b.dataset.goc == 'mat'; nho.set('bs.goc', b.dataset.goc); danh(); });
  $('bs-vao').onclick = batDau;
  $('bs-lai').onclick = () => van.khach ? net.phong ? mo('phong') : sanh.mo() : batDau();
  $('bs-mang').hidden = !coMang;
  $('bs-mang').onclick = () => { am.mo(); sanh.mo(); };
  if (!camUng) $('bs-dung').insertAdjacentHTML('beforeend', '<kbd>Esc</kbd>'); // chuột đang bị khóa thì không bấm nút được, phải biết phím
  $('bs-dung').onclick = () => mo('nghi');
  $('bs-tiep').onclick = () => { mo('choi'); dk.khoa(); };
  $('bs-thoat').onclick = $('bs-chon').onclick = () => {
    van.pha = 'cho';
    henHet = 0;
    if (!van.khach) return mo('menu');
    net.dang = false; // máy chủ nhận lời rời phòng thì tính là bỏ trận
    net.gui({k: 'roi'});
    sanh.mo();
  };
  $('bs-tieng').onclick = () => { am.doi(); danh(); };
  $('bs-tu').onclick = () => { tuBan = !tuBan; nho.set('bs.tuban', tuBan ? 1 : 0); danh(); };
  $('bs-nhay').value = dk.nhay;
  $('bs-nhay').oninput = e => { dk.nhay = +e.target.value; };
  $('bs-ra').title = WEB() ? 'Đổi chế độ' : 'Về game chính';
  $('bs-ra').setAttribute('aria-label', $('bs-ra').title);
  $('bs-ra').onclick = () => { if (WEB()) return window.CHE_DO.ve(); location.hash = 'c=1'; location.reload(); };
  document.addEventListener('visibilitychange', () => document.hidden && man == 'choi' && mo('nghi'));
  danh();
  mo('menu');

  await TAI.buoc('bs.gop', 'Thắp sáng khung cảnh');
  const DGC = san ? quanLy(san, {scene, R}) : DONGGOI({T, scene, IM: window.DBG.IM, P, INS, ms: KHU_DAU, themTuyen: duong.slice(1).flatMap(d => d.q.flatMap(p => [p.x, p.z])), truoc, tranh: canh.guong ? [canh.guong] : []});
  // một mức hình duy nhất cho mọi máy, độ nét tự co giãn. Chỉ vẽ tới 300 m, sương che chỗ hết hình: địch xa nhất nhìn thấy cũng chỉ chừng 80 m nên không ảnh hưởng luật
  CL = veNhe({canh, DGC, cam, camUng});
  // cho mỗi loại người đứng trong cảnh để card đồ họa chuẩn bị sẵn vật liệu
  const mau = DOI.map((d, i) => { const h = new DauSi(kho, d.k); h.chon('dai'); h.root.position.copy(P(1200, i * 2 - 1)); scene.add(h.root); return h; });
  const mauXe = Object.keys(XE).map((k, i) => { const e = xeHinh.mau(k); e.position.copy(P(1190 - i * 6, 0)); return e; });
  await DGC.cho?.(san.mat, SUC > 1 ? 220 : Infinity); // nạp trọn khu đấu một lần (start-online.js, `giu`), vào trận rồi không nạp gì nữa
  DGC.lenCard?.(cam);
  DOI.forEach(d => { tay.lay(d.k).chon('dai'); });
  const donMau = DGC.mauThu?.();
  await HET.bienDich();
  await HET.napDan();
  donMau?.();
  CL.nhaAnh();
  Object.assign(anhMon, chupMon(R, Object.fromEntries([...KHAU.filter(k => k != 'luc').map(k => k + '-dai'), ...DOI.flatMap(d => [d.k + '-ngan', d.k + '-bom'])].map(k => [k, kho.sung.g[k]])), kho.sung.m));
  document.querySelectorAll('#bs [data-anh]').forEach(e => { e.src = anhMon[e.dataset.anh]; });
  // hai người mẫu ở lại, đứng giữa phố làm nền cho màn vào chơi
  const tuong = mau.map((h, i) => ({h, d: i, k: 0}));
  mauXe.forEach(e => scene.remove(e));
  for (let i = INS.length; i--;)
    if (!INS[i].parent)
      INS.splice(i, 1);

  // ---- vẽ
  let cu = null, tg = 0, shk = '', khung = 0, tren = null;
  const goc = a => Math.atan2(Math.sin(a), Math.cos(a));
  // Máy quay. Trên xe: sau xe, xoay tự do; thôi xoay nhìn thì tự về hướng xe chạy. Khách ngồi xe bấm ngắm thì nhìn từ mắt người.
  const NEN_M = 1172, BEN = -1; // chỗ đứng của hai người mẫu dọc phố; BEN: bên nào trên màn hình là bên trái
  const NEN = new Set(['menu', 'sanh', 'phong']); // các màn lấy cảnh phố làm nền
  // Cảnh nền: hai nhân vật đứng giữa phố nhìn về phía mình, người đang chọn bước lên trước; máy quay lắc rất nhẹ cho có chiều sâu
  const canhNen = dt => {
    const hep = innerWidth / innerHeight, x = kep(hep * .46, .62, .95);
    cam.fov = 33;
    cam.position.copy(P(NEN_M - 5.6, Math.sin(tg * .25) * .16, 1.32 + Math.sin(tg * .19) * .04));
    cam.lookAt(v0.copy(P(NEN_M, 0, 1.02)));
    cam.updateProjectionMatrix();
    tay.an();
    for (const q of tuong) {
      q.k += ((q.d == doi ? 1 : 0) - q.k) * Math.min(1, dt * 6);
      const g = q.h.root;
      g.visible = man == 'menu';
      if (!g.visible) continue;
      g.position.copy(P(NEN_M - q.k * .55, (q.d ? 1 : -1) * BEN * x, 0));
      v1.copy(cam.position);
      g.rotation.y = Math.atan2(v1.x - g.position.x, v1.z - g.position.z) + (q.d ? .32 : -.42) * BEN * (1 - q.k * .5);
      q.h.chon('dai');
      q.h.dang({dt, vz: 0, vx: 0, pitch: -.42 + q.k * .16, h: 0, giat: 0, nap: -1, nem: -1, chet: -1, bom: true, cui: 0});
    }
  };
  const mayQuay = dt => {
    const r = xem();
    if (NEN.has(man) || !r) return canhNen(dt);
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
    // ống ngắm phóng gấp bốn; xe chạy nhanh thì mở rộng góc nhìn cho thấy tốc độ
    const sung = sungCua(r);
    const goc0 = (mat ? 68 : 64) - (r.nap < 0 && r.tiem < 0 ? sung.zoom * (mat ? 1 : .9) : Math.min(16, sung.zoom)) * cu.z;
    cam.fov = goc0 + (xe ? Math.min(14, Math.abs(xe.v) * .6) * (1 - cu.z) : r.nhanh && Math.hypot(r.vx, r.vz) > 5.5 ? 4 : 0);
    cam.updateProjectionMatrix();
    // độ nhạy chỉ đổi theo lúc ngắm; chạy nhanh hay ngồi xe cũng làm góc nhìn rộng ra nhưng tay không được nhanh lên theo
    dk.tiLe = Math.tan(goc0 * Math.PI / 360) / Math.tan(33 * Math.PI / 180);
    if (mat && !xe && (cu.z < .75 || r.nap >= 0 || r.tiem >= 0 || !sung.ong) && r.guc < 0) tay.ve(dt, r, cu.z);
    else tay.an();
    tren = null;
    if (!minh || chet || lai)
      return;
    // tâm ngắm chỉ vào đâu: tính từ chỗ ngang người trở đi
    const o = cam.position, a = s * cp, c2 = c * cp, dau = cu.lui + (xe && !mat ? 2.4 : .3);
    const xa = khu.tia(o.x, o.y, o.z, a, sp, c2, 150, dau), o2 = {x: o.x + a * dau, y: o.y + sp * dau, z: o.z + c2 * dau};
    const n = van.trungAi(o2, a, sp, c2, xa - dau, r), d = n ? n.s + dau : xa;
    r.nham = {x: o.x + a * d, y: o.y + sp * d, z: o.z + c2 * d};
    tren = n?.r && !van.khuat(o, n.r) ? n.r : null; // địch sau màn khói thì không báo, không tự bắn
  };
  // giúp ngắm. Chỉ cho điện thoại, chuột thì giữ nguyên tốc độ để tay quen: tâm đang nằm trên địch thì tay chậm lại cho khỏi trượt qua, tâm còn tự nhích về phía địch và bám theo khi địch chạy
  const giupNgam = dt => {
    const r = van.toi;
    dk.ham = tren && camUng ? .55 : 1;
    if (!camUng || !r || r.chet >= 0 || r.guc >= 0 || r.xe && !r.ghe)
      return;
    const o = van.mat(r);
    let tot = null, g = .15 * Math.max(.45, dk.tiLe);
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0 || tren && q != tren) continue;
      const a = q.x - o.x, b = q.z - o.z, d = Math.hypot(a, b), ly = Math.atan2(Math.sin(Math.atan2(a, b) - r.yaw), Math.cos(Math.atan2(a, b) - r.yaw)), lp = Math.atan2(q.y + q.h + 1.15 - q.cui * .3 - o.y, d) - r.pitch, l = Math.hypot(ly, lp);
      if (d < 60 && l < g && van.thay(r, q)) { g = l; tot = [ly, lp]; }
    }
    if (tot) {
      r.yaw += tot[0] * Math.min(1, dt * 5);
      if (!tren) r.pitch += tot[1] * Math.min(1, dt * 5); // đã trúng người thì để yên cao thấp, cho nhắm đầu
    }
  };
  const veNguoi = dt => {
    for (const q of tuong) q.h.root.visible = false;
    let n = 0;
    const toi = xem(), yaw = cu?.yaw ?? toi.yaw;
    for (const [r, h] of hinh) {
      const d = Math.hypot(r.x - cam.position.x, r.z - cam.position.z), g = h.root;
      const sau = (r.x - cam.position.x) * Math.sin(yaw) + (r.z - cam.position.z) * Math.cos(yaw) < -3;
      g.visible = d < 150 && !sau && !(r == toi && cu && (cu.lui < .75 || cu.z > .6)) && r.chet < 40 && !(r.batTu > 0 && r != toi && (tg * 10 | 0) % 3 == 0);
      if (!g.visible)
        continue;
      h.gop = (h.gop || 0) + dt;
      g.position.set(r.x, r.y + r.h, r.z);
      g.rotation.y = r.xe && !r.ghe ? r.xe.yaw : r.yaw;
      // người ở xa: cử động thưa hơn cho nhẹ máy
      if (d < (SUC ? 25 : 45) || (khung + r.id) % (d > 80 ? 4 : 2) == 0) {
        h.sungDai(hinhSung(r));
        h.chon(r.cam);
        const x = r.xe, q = x && XE[x.k], g_ = q?.ghe[r.ghe], quy = x && r.ghe >= (q.dung ?? 9); // quỳ trong thùng bán tải
        const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
        h.dang({dt: h.gop, vz: r.vx * s + r.vz * c, vx: r.vx * c - r.vz * s, pitch: r.guc >= 0 ? -.75 : r.pitch, h: r.h, giat: Math.max(0, r.giat), nap: Math.max(r.nap, r.tiem), nem: r.nem, chet: r.chet, bom: r.bom > 0, cui: quy ? 1 : r.cui, ngoi: x && !quy ? q.chan ?? true : false, xoay: x ? goc(x.yaw - r.yaw) : 0, lai: x && !r.ghe ? [q.lai[0] - g_[1], q.lai[1] - g_[2]] : null});
        if (r.guc >= 0) g.rotation.x = .22; // gục: quỳ, người đổ về trước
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
    for (const k in bomI) bomI[k].count = 0;
    hoaI.count = 0;
    for (const q of van.bom) {
      if (q.hoa) { // tên lửa: quay mũi theo hướng bay, để lại vệt khói
        const c = vetHoa.get(q.id ??= --soHoa) || {x: q.x, y: q.y, z: q.z, h: null};
        vetHoa.set(q.id, c);
        v1.set(q.x - c.x, q.y - c.y, q.z - c.z);
        const l = v1.length();
        if (q.vx != null) c.h = new T.Vector3(q.vx, q.vy, q.vz).normalize();
        else if (l > .05) c.h = v1.clone().multiplyScalar(1 / l);
        c.t = tg;
        if (!c.h) continue;
        if (l > 1.8) { hieu.duoi(v1.set(q.x, q.y, q.z).addScaledVector(c.h, -.5), c.h); Object.assign(c, {x: q.x, y: q.y, z: q.z}); }
        if (hoaI.count < 10 && cam.position.distanceTo(v0.set(q.x, q.y, q.z)) > 1.6)
          hoaI.setMatrixAt(hoaI.count++, m0.compose(v0, q0.setFromUnitVectors(TRUC_X, c.h), s2.setScalar(Math.max(1, cam.position.distanceTo(v0) / 28)))); // ở xa thì vẽ to lên cho mắt theo kịp
        continue;
      }
      const e = bomI[q.r.loai];
      if (e.count < 8)
        e.setMatrixAt(e.count++, m0.compose(v0.set(q.x, q.y + .05, q.z), q0.setFromEuler(e0.set(q.t * 7, q.t * 5, 0)), s1));
    }
    for (const k in bomI) bomI[k].instanceMatrix.needsUpdate = true;
    hoaI.visible = hoaI.count > 0;
    // đang ngắm bằng ống phóng: vòng đỏ dưới đất báo chỗ đạn sẽ rơi, to bằng vùng nổ
    const t = van.toi;
    roiM.visible = t.chet < 0 && t.guc < 0 && t.ngam && !!sungCua(t).no && van.pha == 'choi';
    if (chuRoi.hidden == roiM.visible) chuRoi.hidden = !roiM.visible;
    if (roiM.visible && khung % 3 == 0) {
      const q = van.choRoi(t);
      roiM.position.set(q.x, q.y + .25, q.z);
      roiM.scale.setScalar(HOA_TIEN.r);
      const co = van.ds.some(r => r.doi != t.doi && r.chet < 0 && Math.hypot(r.x - q.x, r.z - q.z) < HOA_TIEN.r && van.thay(t, r)); // chỉ báo địch mình đang thấy
      roiM.material.color.set(co ? '#4dff6a' : '#ff3b1f');
      chuRoi.textContent = `Rơi cách ${Math.round(Math.hypot(q.x - t.x, q.z - t.z))} m${co ? ', trúng địch' : ''}`;
      chuRoi.classList.toggle('co', co);
    }
    hoaI.instanceMatrix.needsUpdate = true;
    for (const [k, c] of vetHoa) if (tg - c.t > 1 || tg < c.t) vetHoa.delete(k);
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
        v0.set(q.x, q.y + q.h + (q.xe ? 1.75 : 2.15), q.z).project(cam);
        co = v0.z < 1 && Math.abs(v0.x) < 1 && Math.abs(v0.y) < 1;
      }
      e.hidden = !co;
      if (co) {
        const t = q.ten + (q.rot ? ' (mất mạng)' : q.guc >= 0 ? `, gục ${Math.ceil(q.guc)}` : '');
        if (e.ten != t) { e.textContent = e.ten = t; e.classList.toggle('guc', q.guc >= 0); }
        const x = (v0.x * .5 + .5) * innerWidth;
        let y = (-v0.y * .5 + .5) * innerHeight;
        for (const [a, b] of da) if (Math.abs(a - x) < 90 && Math.abs(b - y) < 17) y = b - 17;
        da.push([x, y]);
        e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      }
    });
    const e = $('bs-dich'), {bo} = van, xa = cachTam(r) - Math.max(6, bo.rSau), to = van.thung.find(q => q.to);
    const gan = (L, xa) => L.reduce((t, q) => { const d = Math.hypot(q.x - r.x, q.z - r.z); return d < xa ? (xa = d, q) : t; }, null);
    const nan = r.guc < 0 && gan(L.filter(q => q.guc >= 0), 90), kim = r.mau < 60 && !r.kim && r.guc < 0 && gan(van.thung.filter(q => q.k == 'kim' && cachTam(q) < bo.r), 140);
    let dich = null, ten = '';
    if (nan) {
      dich = nan;
      ten = `Cứu ${nan.ten}`;
    } else if (xa > 0 && bo.con < Infinity) {
      const k = Math.max(4, bo.rSau * .92) / cachTam(r);
      dich = {x: TAM.x + (r.x - TAM.x) * k, z: TAM.z + (r.z - TAM.z) * k};
      ten = 'Vòng bo sắp tới';
    } else if (kim) {
      dich = kim;
      ten = 'Túi cứu thương';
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
      dk.nhip(van.toi, camUng && tuBan && !!tren && !(sungCua(van.toi).no && Math.hypot(tren.x - van.toi.x, tren.z - van.toi.z) < HOA_TIEN.gan) && Math.hypot(tren.x - van.toi.x, tren.z - van.toi.z) < Math.min(van.toi.ngam ? 90 : 55, sungCua(van.toi).xa * .7));
      giupNgam(dt);
      // rảnh tay thì tự nạp khi băng còn ít
      vang = tren || van.toi.bop ? 0 : vang + dt;
      if (vang > 2.5 && van.toi.dan < sungCua(van.toi).bang * .4) net.dang ? net.lam('nap') : van.napDan(van.toi);
    } else if (net.dang) { // mở màn dừng thì trận vẫn chạy, mình đứng yên
      const r = van.toi;
      r.di[0] = r.di[1] = 0;
      r.bop = r.nhanh = r.ngam = false;
      r.phanh = !!r.xe;
    }
    if (net.dang) net.nhip(dt);
    else if (chay) van.nhip(dt);
    if ((chay || van.khach) && henHet > 0 && (henHet -= dt) <= 0) {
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
      xeHinh.ve(dt, 200);
      hieu.canh(van.bo, van.thung.filter(q => q.k == 'thung'), tg);
      doHinh.ve(tg);
      // tiếng máy: xe mình đang ngồi, không thì xe đang chạy gần nhất
      const r = xem(), c = r.xe || van.xe.filter(c => Math.abs(c.v) > 1).sort((a, b) => Math.hypot(a.x - r.x, a.z - r.z) - Math.hypot(b.x - r.x, b.z - r.z))[0];
      if (man == 'choi') am.may(c ? Math.min(1, Math.abs(c.v) / O_TO[c.k].toc) : 0, c && c.ghe[0] && c.chet < 0 ? c == r.xe ? 1 : nghe(c.x, c.z)[0] : 0, c && O_TO[c.k].toc > 18 ? 1.5 : 1);
    } else {
      hieu.an();
      doHinh.an();
      xeHinh.an();
      bong.count = man == 'menu' ? tuong.length : 0;
      if (bong.count) {
        tuong.forEach((q, i) => bong.setMatrixAt(i, m0.makeTranslation(q.h.root.position.x, q.h.root.position.y + .03, q.h.root.position.z)));
        bong.instanceMatrix.needsUpdate = true;
      }
      for (const h of hinh.values()) h.root.visible = false;
    }
    hieu.ve(man == 'nghi' && !net.dang ? 0 : dt);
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
      bang.ve(dt, van.tan(van.toi), !!tren);
      map.ve(dt, xem());
      ong.ve(dt, cu?.z || 0, tren);
      veNhan();
    }
  };
  window.G = {ban: {net, doHinh, hieu, choChan, van, khu, P, map, xeHinh, xem, hinh, dk, cam, R, HET, CL, chan, kho, nhip, ve, mo, batDau, get man() { return man; }, get tren() { return tren; }, tay, set nhapVai(v) { nhapVai = v; }}, tick: nhip, ve, treo: false};
  let last = performance.now(), nf = 0;
  (function f(now) {
    const ms = now - last, dt = kep(ms / 1e3, 0, .1);
    last = now;
    if (!window.G.treo && !document.hidden) {
      if (man != 'nghi' || net.dang || nf % 6 == 0) {
        CL.do(ms);
        nhip(dt);
        ve(man == 'nghi' && !net.dang ? 0 : dt);
      }
    }
    if (++nf == 4) {
      window.ready = window.ready2 = 1;
      setTimeout(napXong, 20000);
      TAI.xong();
      if (coMang) sanh.tuMo();
    }
    requestAnimationFrame(f);
  })(last);
}
