// Màn "Đại Chiến Ném Còn": cùng bản đồ, vòng bo, ô tô với Shoot (../shooter), nhưng đánh bằng còn bay cầu vồng, tám nhân vật, gió và cây còn. Đấu với máy, hoặc hai đội người thật qua mạng (net.js, máy chủ: server/spirit-room.js).
// Vào bằng địa chỉ có `ban=1&con=1`: `ban=1` để tải đúng phần bản đồ của khu đấu, `con=1` để chọn màn này. Tài liệu: docs/NEM-CON.md.
// Những phần dùng chung với Shoot lấy thẳng từ ../shooter; xóa phần súng sau này thì giữ lại các tệp được nhắc tới ở đây.
import * as T from 'three';
import {KHU_DAU} from '../data/tracks.js';
import {DONGGOI} from '../graphics/mesh-packing.js';
import {choNhe, veNhe} from '../shooter/light-render.js';
import {SUC, napXong} from '../graphics/device.js';
import {bongNang} from '../graphics/sun-shadow.js';
import {napNguoiNem, NguoiNem, dangNguoi} from './fighter.js';
import {DO, DOI, MUC, NHIN, NV, O_TO} from './rules.js';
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
import {hinhLinhThu, napLinhThu} from './spirit-view.js';
import {doiThu, tranDau} from './match.js';
import {amThanh} from './sound.js';
import {dieuKhien} from './controls.js';
import {bangTin} from './hud.js';
import {moCaiDat} from '../shooter/hud-common.js';
import {hinh as ve_} from '../shooter/icons.js';
import {tayCam} from './first-person.js';
import {KIEU, khungMan, theNhanVat} from './style.js';
import {noiMang} from './net.js';
import {doiGhe, MA_PHONG, SO_GHE} from './net-protocol.js';
import {KIEU_SANH, sanhMang} from '../shooter/lobby.js';
import {CHAN_DUNG} from '../ui/zodiac/index.js';
import {GIAP, matThu} from './zodiac.js';

export const CON_ = /[#&]con=1/.test(location.hash);
const $ = id => document.getElementById(id), kep = (x, a, b) => x < a ? a : x > b ? b : x;
const nho = {
  get: k => { try { return localStorage.getItem('chaybay.' + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('chaybay.' + k, v); } catch {} }
};
const WEB = () => !!window.TK; // bản web có tài khoản và máy chủ

// san: xã dựng sẵn (bản web), có thì chỉ nạp khu quanh phố; không có thì tự dựng đoạn phố
export async function vaoNemCon(dungCanh, san) {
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

  await TAI.buoc('bs.nguoi', 'Gọi hai đội ra sân');
  const [kho, khoThu] = await Promise.all([napNguoiNem(window.HEROES.motions), napLinhThu()]);
  delete window.HEROES;

  const bs = document.createElement('div'), css = document.createElement('style');
  css.textContent = KIEU_SANH + KIEU;
  bs.id = 'bs';
  bs.innerHTML = khungMan(NV);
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
  // vòng màu đội dưới chân: áo con giáp không mang màu đội nên nhìn vòng này để biết bạn hay địch
  const vongDoi = new T.InstancedMesh(new T.RingGeometry(.5, .62, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({transparent: true, opacity: .85, depthWrite: false, toneMapped: false}), 12), mauDoi = DOI.map(d => new T.Color(d.k == 'do' ? '#ff4a2a' : '#2f8fff'));
  vongDoi.setColorAt(0, mauDoi[0]);
  vongDoi.frustumCulled = false;
  scene.add(vongDoi);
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
        bang.donThe();
        thuVe.don();
        for (const r of van.ds) {
          const h = new NguoiNem(kho, dangNguoi(r), r.loai);
          scene.add(h.root);
          hinh.set(r, h);
        }
        bang.dem(3);
        break;
      }
      case 'dem':
        bang.dem(e.n);
        am.keu(e.n ? 'dem' : 'gianh', .8);
        if (!e.n) bang.bao('Tiến về Ngã Ba!', 1.6);
        break;
      case 'nem': {
        const [to, lech] = e.r == toi ? [.6, 0] : nghe(e.r.x, e.r.z);
        chieuVe.nem(e.q);
        am.keu(e.q.loai == 'gio' ? 'gio' : e.q.loai != 'thuong' && (e.q.loai != 'cau' || e.q.luc > .6) ? 'nang' : 'nem', to, lech);
        break;
      }
      case 'do': chieuVe.dO(e.q); am.keu('do_', ...(e.r == toi ? [.9, 0] : nghe(e.q.x, e.q.z))); break;
      case 'da': { // bắt đầu ra chiêu: báo sớm để ai cũng kịp nhìn ra là của ai
        const lon = e.c == NV[e.r.nv].chieu[2];
        chieuVe.raChieu(e.r, lon);
        if (e.r != toi && (lon || e.r.doi != toi.doi && Math.hypot(e.r.x - toi.x, e.r.z - toi.z) < 45)) bang.baoChieu(e.r, e.c.n);
        break;
      }
      case 'chieu': {
        const [to, lech] = e.r == toi ? [.9, 0] : nghe(e.r.x, e.r.z);
        if (e.c.lam) am.keu('sen', to, lech);
        if (e.c.thu) am.keu('trong', Math.min(1, to * 1.8), lech);
        if (e.r == toi) bang.bao(e.c.n, .9);
        break;
      }
      case 'bung': {
        const [to, lech] = nghe(e.x, e.z), lon = e.r > 6.5;
        chieuVe.no(e);
        am.keu(lon ? 'phao' : 'no', Math.min(1, to * (lon ? 1.8 : 1.3)), lech);
        rung = Math.max(rung, to * (lon ? .5 : .15));
        break;
      }
      case 'vung': chieuVe.vung(e.s); if (e.s.k != 'min') am.keu('suong', ...nghe(e.s.x, e.s.z)); break;
      case 'can': chieuVe.can(e.o, e.r); am.keu('roi', ...nghe(e.r.x, e.r.z)); break;
      case 'tan': chieuVe.tan(e.o); break;
      case 'chan': chieuVe.chan(e.q); am.keu('do_', ...nghe(e.q.x, e.q.z)); break;
      case 'hung': if (e.r == toi) { bang.bao(`Đủ hứng: ${NV[toi.nv].chieu[2].n}`, 1.6); am.keu('gianh', .5); } break;
      case 'hoi': if (e.n > 3) { chieuVe.hoi(e.r); if (e.r == toi) am.keu('nhat', .5); } break;
      case 'choang': if (e.r == toi) bang.bao('Choáng!', 1); break;
      case 'nhom': if (e.ai == toi) bang.bao(`Trúng ${e.so} người!`, 1.2); break;
      case 'doigio': am.keu('gio', .25); break;
      case 'vong': {
        const ta = e.r.doi == toi.doi;
        chieuVe.vong(e.cot);
        am.keu(ta ? 'gianh' : 'mat', .8);
        bang.bao(`${e.r == toi ? 'Bạn' : e.r.ten} ném lọt vòng!` + (e.ve ? ` ${e.ve == toi ? 'Bạn' : e.ve.ten} được chuộc về` : ''), 2.4);
        break;
      }
      case 'chuoc': if (e.r == toi) cu = ban = null; break;
      case 'dungdo': if (e.r == toi) bang.bao(DO[e.do].n, 1); am.keu('nhat', ...(e.r == toi ? [.8, 0] : nghe(e.r.x, e.r.z))); break;
      case 'nay': chieuVe.nay(e.q); am.keu('doi', ...nghe(e.q.x, e.q.z)); break;
      case 'cham': chieuVe.cham(e.q, e.r); if (e.r) am.keu('roi', nghe(e.q.x, e.q.z)[0] * .7, nghe(e.q.x, e.q.z)[1]); break;
      case 'trung':
        if (e.ai == toi && e.r != toi) {
          bang.trung(e.dau, e.st, e.r.mau <= 0);
          am.keu(e.dau ? 'dau' : 'trung');
        }
        if (e.r == toi) {
          am.keu('dinh');
          if (e.ai) bang.biBan(Math.atan2(e.ai.x - toi.x, e.ai.z - toi.z));
          if (e.ai && e.ai != toi && NV[e.ai.nv].chieu.some(c => c.n == e.sung)) bang.baoChieu(e.ai, e.sung, true);
        }
        break;
      case 'ha':
        bang.tin(e);
        chieuVe.loai(e.r);
        if (e.ai == toi && e.r != toi) { am.keu('ha'); bang.haDich(e.r.ten); }
        if (e.r == toi) bang.bao(e.ai ? `${e.ai.ten} loại bạn` : e.bo ? 'Bạn bị loại ngoài vòng bo' : 'Bạn đã bị loại', 2.5);
        else if (e.r.doi == toi.doi && !e.r.daChuoc && toi.chet < 0) bang.bao(`${e.r.ten} bị loại. Ném lọt vòng cây còn để chuộc về`, 2.6);
        break;
      case 'nap': if (e.r == toi) am.keu('nap'); break;
      case 'napxong': if (e.r == toi) am.keu('napxong'); break;
      case 'trungxe': if (e.r == toi) { bang.trung(false); am.keu('trung', .7); } break;
      case 'len':
        am.keu('cua', e.r == toi ? .9 : nghe(e.c.x, e.c.z)[0]);
        if (e.r == toi) { cu = null; toi.lucNhin = -9; if (!e.r.ghe) bang.bao(`Lái ${XE[e.c.k].n}`, 1.2); else bang.bao('Ghế khách: ném được còn', 1.4); }
        break;
      case 'xuong': am.keu('cua', e.r == toi ? .9 : nghe(e.c.x, e.c.z)[0]); if (e.r == toi) { cu = null; e.r.pitch = NHIN; } break;
      case 'va': { const [to, lech] = nghe(e.c.x, e.c.z); am.keu('va', Math.min(1, to * 1.6) * kep(e.manh / 12, .3, 1), lech); if (toi.xe == e.c) rung = Math.max(rung, .4); break; }
      case 'nhat': if (e.r == toi) { am.keu('nhat'); bang.bao(e.tim ? 'Hồi máu' : toi.do ? `Có ${DO[toi.do].n}` : 'Đầy giáp', 1.2); } break;
      case 'tha': am.keu('gianh', .6); bang.bao('Thùng lớn đang thả dù'); break;
      case 'bo':
        am.keu(e.e == 'thu' ? 'bo' : 'dem', .8);
        bang.bao(e.e == 'thu' ? e.cuoi ? 'Vòng cuối!' : 'Vòng an toàn đang thu' : 'Vòng an toàn đã dừng', 1.6);
        break;
      case 'xong':
        am.keu(e.doi == toi.doi ? 'gianh' : 'mat');
        henHet = 1.6;
        break;
    }
  };
  const van = tranDau({khu, P, soMoiDoi: 6, // đủ 12 con giáp, không ai trùng ai
     bao});
  const thuVe = hinhLinhThu({scene, kho: khoThu, van});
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
  let nhapVai = nho.get('nc.goc2') != 'vai'; // mặc định nhập vai: nhìn từ mắt nhân vật; phím V hay nút con mắt để đổi

  // ---- màn hình
  const cai = moCaiDat($);
  let man = 'menu', henHet = 0, doi = +(nho.get('bs.doi') ?? 1), muc = nho.get('bs.muc') in MUC ? nho.get('bs.muc') : 'de', tuBan = nho.get('bs.tuban') != 0, nv = nho.get('nc.nv') in NV ? nho.get('nc.nv') : 'ot';
  const tuong = [], NEN = new Set(['menu', 'sanh', 'phong']); // NEN: các màn lấy cảnh phố làm nền
  let datTuong = false;
  const mo = k => {
    man = k;
    if (NEN.has(k)) doiTuong();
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
    window.TK?.dang({o: 'con', dau: k == 'choi' || k == 'nghi', phong: net?.phong?.ma});
  };
  // ---- chơi đội qua mạng: bản web có xã dựng sẵn mới có, vì máy chủ dùng đúng bản đồ đó
  const coMang = WEB() && !!canh.san?.ban;
  const net = noiMang({van, khu, bao, nho, nghe: x => {
    if (x.k == 'mat' && net.dang) bang.bao('Mất mạng, đang nối lại', 30);
    if (x.k == 'chao' && net.dang) bang.bao('Đã nối lại', 1.5);
    if (x.k == 'chao' && !x.phong && van.khach && ['choi', 'nghi'].includes(man) && van.pha != 'xong') sanh.mo(); // trận đã xong trong lúc mất mạng
    sanh.nghe(x);
  }, khiVao() {
    henHet = 0;
    cu = ban = null;
    $('bs-tin').textContent = $('bs-bao').textContent = '';
    $('bs-phim').hidden = true;
    nhanMang(true);
    mo('choi');
    dk.khoa();
  }});
  let phongCu = null;
  const sanh = sanhMang({
    $, net, nho, mo: k => mo(k), man: () => man, quayVe: () => mo('menu'), cacMa: MA_PHONG, soGhe: SO_GHE, doiCua: doiGhe, cacDoi: DOI, tro: 'Loạn 12 Linh Thú', duong: 'm=1&ban=1&con=1', kho: 'chaybay.conphong',
    them: {
      dau(g) { const e = new Image(); e.src = CHAN_DUNG[NV[g.nv].giap]; e.alt = NV[g.nv].n; return e; },
      ve({phong, id}) {
        const toi = phong.ghe.find(g => g?.id == id);
        if (!toi) return;
        if (phongCu != phong.ma) { phongCu = phong.ma; if (toi.nv != nv && !phong.ghe.some(g => g?.nv == nv)) net.gui({k: 'nv', nv}); } // mới vào phòng: xin đúng con mình hay chơi
        document.querySelectorAll('#nc-chon button').forEach(b => {
          const g = phong.ghe.find(g => g?.nv == b.dataset.giap);
          b.setAttribute('aria-pressed', g == toi);
          b.disabled = !!g || toi.danh;
          b.lastChild.textContent = g ? g == toi ? 'Bạn' : g.ten : '';
        });
      }
    }
  });
  document.querySelectorAll('#nc-chon button').forEach(b => b.onclick = () => { nv = b.dataset.giap; nho.set('nc.nv', nv); net.gui({k: 'nv', nv}); danh(); });
  const nhanMang = co => { // chữ trên màn dừng và bảng kết quả
    $('bs-nghi').querySelector('h2').textContent = co ? 'Trận vẫn đang chạy' : 'Tạm dừng';
    $('bs-lai').innerHTML = co ? 'Về phòng' : ve_('nap') + 'Đấu lại';
    $('bs-chon').textContent = co ? 'Rời phòng' : 'Về màn chính';
  };
  const dk = dieuKhien({$, canvas: R.domElement, van, cam: camUng, nho, choi: () => man == 'choi', dung: () => man == 'choi' && mo('nghi'), mo: am.mo, phongTo: () => map.doi(), xemTiep, doiGoc: () => { nhapVai = !nhapVai; nho.set('nc.goc2', nhapVai ? 'mat' : 'vai'); danh(); }, lenh: k => net.dang && (net.lam(k), true)});
  const batDau = () => {
    am.mo();
    van.khach = false;
    nhanMang(false);
    van.moi(doi, MUC[muc], nv);
    // vài trận đầu: hiện mấy phím chính trong lúc đếm ngược, quen rồi thì thôi
    const lan = +nho.get('nc.lan') || 0;
    $('bs-phim').hidden = camUng || lan >= 3;
    nho.set('nc.lan', lan + 1);
    henHet = 0;
    cu = ban = null;
    $('bs-tin').textContent = $('bs-bao').textContent = '';
    mo('choi');
    dk.khoa();
  };
  // hai người đứng giữa phố ở màn vào chơi: con giáp đang chọn ở bên đội mình, bên kia là con giáp cùng việc
  const doiTuong = () => {
    if (!datTuong) return;
    for (const d of [0, 1]) {
      const g = NV[d == doi ? nv : doiThu(nv)].giap, cu_ = tuong[d];
      if (cu_?.g == g) { kho[g].m.userData.vien.value.copy(mauDoi[d]); continue; }
      cu_?.h.bo();
      const h = new NguoiNem(kho, g, DOI[d].k);
      scene.add(h.root);
      tuong[d] = {h, g, d, k: cu_?.k || 0};
    }
  };
  const danh = () => {
    doiTuong();
    document.querySelectorAll('#bs-phe button').forEach(b => b.setAttribute('aria-pressed', b.dataset.doi == doi));
    document.querySelectorAll('#bs-muc button').forEach(b => b.setAttribute('aria-pressed', b.dataset.muc == muc));
    document.querySelectorAll('#nc-nv button').forEach(b => b.setAttribute('aria-pressed', b.dataset.nv == nv));
    $('nc-the').innerHTML = theNhanVat(NV[nv]);
    $('nc-the').style.setProperty('--c', GIAP[NV[nv].giap].mau);
    $('nc-the').style.setProperty('--t', GIAP[NV[nv].giap].toi);
    $('bs-tieng').innerHTML = ve_(am.tat ? 'tat' : 'loa') + (am.tat ? 'Tiếng: tắt' : 'Tiếng: bật');
    $('bs-tieng').setAttribute('aria-pressed', !am.tat);
    $('bs-tu').innerHTML = ve_('c-con') + (tuBan ? 'Tự ném: bật' : 'Tự ném: tắt');
    $('bs-tu').setAttribute('aria-pressed', tuBan);
    $('bs-tu').hidden = !camUng;
    document.querySelectorAll('[data-goc]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.goc == 'mat') == nhapVai));
    $('nc-mat').innerHTML = ve_(nhapVai ? 'vai' : 'mat');
    $('nc-mat').title = $('nc-mat').ariaLabel = nhapVai ? 'Nhìn sau vai (V)' : 'Nhập vai (V)';
  };
  document.querySelectorAll('#nc-nv button').forEach(b => b.onclick = () => { nv = b.dataset.nv; nho.set('nc.nv', nv); danh(); });
  document.querySelectorAll('#bs-phe button').forEach(b => b.onclick = () => { doi = +b.dataset.doi; nho.set('bs.doi', doi); danh(); });
  document.querySelectorAll('#bs-muc button').forEach(b => b.onclick = () => { muc = b.dataset.muc; nho.set('bs.muc', muc); danh(); });
  document.querySelectorAll('[data-goc]').forEach(b => b.onclick = () => { nhapVai = b.dataset.goc == 'mat'; nho.set('nc.goc2', b.dataset.goc); danh(); });
  $('bs-vao').onclick = batDau;
  $('bs-lai').onclick = () => van.khach ? net.phong ? mo('phong') : sanh.mo() : batDau();
  nhanMang(false);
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
    phongCu = null;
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
  // một mức hình duy nhất cho mọi máy, độ nét tự co giãn (../shooter/light-render.js)
  CL = veNhe({canh, DGC, cam, camUng});
  // cho mỗi loại người đứng trong cảnh để card đồ họa chuẩn bị sẵn vật liệu
  const mau = Object.values(NV).map((v, i) => { const h = new NguoiNem(kho, v.giap, DOI[i % 2].k); h.root.position.copy(P(1200 + (i >> 2), i % 4 - 1.5)); scene.add(h.root); return h; });
  const mauThu = thuVe.mau(P(1196, -3).clone());
  const mauChieu = chieuVe.mau(P(1184, 2).clone());
  const mauXe = Object.keys(XE).map((k, i) => { const e = xeHinh.mau(k); e.position.copy(P(1190 - i * 6, 0)); return e; });
  await DGC.cho?.(san.mat, SUC > 1 ? 220 : Infinity); // nạp trọn khu đấu một lần, vào trận rồi không nạp gì nữa
  // Điện thoại: nhà cửa cách quá 200 m thì thôi vẽ. Dùng lớp vẽ (layers) chứ không dùng visible, vì cảnh tự bật tắt visible theo cách của nó.
  const nhaXa = [];
  if (SUC) scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry.attributes.position?.count) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const b = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);
    if (b.radius < 110 && Math.hypot(b.center.x - TAM.x, b.center.z - TAM.z) < 900) nhaXa.push({o, x: b.center.x, z: b.center.z, r: b.radius});
  });
  const anNhaXa = gan => { for (const e of nhaXa) if (!gan || Math.hypot(e.x - cam.position.x, e.z - cam.position.z) - e.r < gan) e.o.layers.enable(0); else e.o.layers.disable(0); };
  DGC.lenCard?.(cam);
  tay.lay(NV[nv].giap);
  const donMau = DGC.mauThu?.();
  await HET.bienDich();
  await HET.napDan();
  donMau?.();
  CL.nhaAnh();
  mauChieu();
  mauThu();
  chieuVe.ve(0, false);
  for (const h of mau) h.bo();
  datTuong = true;
  doiTuong();
  mauXe.forEach(e => scene.remove(e));
  for (let i = INS.length; i--;)
    if (!INS[i].parent)
      INS.splice(i, 1);

  // ---- vẽ
  let cu = null, tg = 0, shk = '', khung = 0, tren = null;
  const goc = a => Math.atan2(Math.sin(a), Math.cos(a));
  // Máy quay. Trên xe: sau xe, xoay tự do; thôi xoay nhìn thì tự về hướng xe chạy. 
  // Cảnh nền: hai nhân vật đứng giữa phố nhìn về phía mình, người đang chọn bước lên quay còn
  const NEN_M = 1172;
  const canhNen = dt => {
    const hep = innerWidth / innerHeight, x = kep(hep * .42, .60, .86);
    cam.fov = 33;
    cam.position.copy(P(NEN_M - 5.6, Math.sin(tg * .25) * .16, 1.30 + Math.sin(tg * .19) * .04));
    cam.lookAt(v0.copy(P(NEN_M, 0, .98)));
    cam.rotateY(Math.atan(.24 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect)); // hai người mẫu lệch phải 12% màn, chừa bên trái cho thẻ nhân vật (#bs-phe trong style.js lệch theo)
    cam.updateProjectionMatrix();
    tay.an();
    for (const q of tuong) {
      q.k += ((q.d == doi ? 1 : 0) - q.k) * Math.min(1, dt * 6);
      const g = q.h.root;
      g.visible = NEN.has(man);
      if (!g.visible) continue;
      q.h.thua(false);
      g.position.copy(P(NEN_M - q.k * .55, (q.d ? -1 : 1) * x, 0));
      v1.copy(cam.position);
      g.rotation.y = Math.atan2(v1.x - g.position.x, v1.z - g.position.z) + (q.d ? -.30 : .30) * (1 - q.k * .5);
      q.h.dang({dt, vz: 0, vx: 0, pitch: 0, h: 0, giat: 0, nap: -1, luc: q.k > .5 ? .25 : 0, khien: 0, da: null, chet: -1, dan: 5, cui: 0});
    }
  };
  const mayQuay = dt => {
    const r = xem();
    if (NEN.has(man) || !r) return canhNen(dt);
    const minh = r == van.toi, chet = r.chet >= 0, xe = r.xe, lai = xe && !r.ghe, zoom = minh && r.cam >= 0 && !chet && !lai ? 1 : 0; // đang nhắm thì máy quay lên cao, lùi lại cho thấy chỗ rơi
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
    // đang dồn lực thì máy quay ngẩng ít hơn góc ném, để ném cao vẫn thấy chỗ rơi
    const cui = chet ? -.5 : xe ? cu.pitch - .06 : minh && nhapVai ? cu.pitch : cu.pitch * (1 - .65 * cu.z) + .02 * cu.z, cp = Math.cos(cui), sp = Math.sin(cui), s = Math.sin(cu.yaw), c = Math.cos(cu.yaw);
    const mat = minh && !chet && !xe && nhapVai;
    if (mat) {
      cam.position.set(r.x, cu.y + (xe ? 1.28 : 1.60 - r.cui * .37), r.z);
      cu.lui = 0;
    } else if (xe) {
      const y = xe.y + 1.75, l = Math.max(1.5, khu.tia(xe.x, y, xe.z, -s * cp, -sp + .12, -c * cp, 6.6, .4) - .3);
      cu.lui = l < cu.lui ? l : cu.lui + (l - cu.lui) * k * .4;
      cam.position.set(xe.x - s * cp * cu.lui, y + (.12 - sp) * cu.lui, xe.z - c * cp * cu.lui);
    } else {
      const y = cu.y + 1.64 - r.cui * .38 + (chet ? .2 : .1) + 1.5 * cu.z, ph = .55, lui = (chet ? 3.6 : 3) + 1.3 * cu.z;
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
    // xe chạy nhanh thì mở rộng góc nhìn cho thấy tốc độ
    const goc0 = mat ? 68 : 64;
    cam.fov = goc0 + (xe ? Math.min(14, Math.abs(xe.v) * .6) * (1 - cu.z) : r.nhanh && Math.hypot(r.vx, r.vz) > 5.5 ? 4 : 0);
    cam.updateProjectionMatrix();
    // độ nhạy chỉ đổi theo lúc ngắm; chạy nhanh hay ngồi xe cũng làm góc nhìn rộng ra nhưng tay không được nhanh lên theo
    dk.tiLe = Math.tan(goc0 * Math.PI / 360) / Math.tan(33 * Math.PI / 180);
    if (mat && !xe) tay.ve(dt, r);
    else tay.an();
    tren = null;
    if (!minh || chet || lai)
      return;
    // tâm ngắm chỉ vào đâu: tính từ chỗ ngang người trở đi
    const o = cam.position, a = s * cp, c2 = c * cp, dau = cu.lui + (xe && !mat ? 2.4 : .3);
    const xa = khu.tia(o.x, o.y, o.z, a, sp, c2, 150, dau), o2 = {x: o.x + a * dau, y: o.y + sp * dau, z: o.z + c2 * dau};
    const n = van.trungAi(o2, a, sp, c2, xa - dau, r), d = n ? n.s + dau : xa;
    if (r.cam < 0) r.nham = {x: o.x + a * d, y: o.y + sp * d, z: o.z + c2 * d};
    tren = n?.r || null;
  };
  // giúp ngắm. Chỉ cho điện thoại, chuột thì giữ nguyên tốc độ để tay quen: tâm đang nằm trên địch thì tay chậm lại cho khỏi trượt qua, tâm còn tự nhích về phía địch và bám theo khi địch chạy
  const giupNgam = dt => {
    const r = van.toi;
    dk.ham = tren && camUng ? .55 : 1;
    if (!camUng || !r || r.chet >= 0 || r.xe && !r.ghe)
      return;
    const o = van.mat(r);
    let tot = null, g = .15 * Math.max(.45, dk.tiLe);
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0 || tren && q != tren) continue;
      const a = q.x - o.x, b = q.z - o.z, d = Math.hypot(a, b), ly = Math.atan2(Math.sin(Math.atan2(a, b) - r.yaw), Math.cos(Math.atan2(a, b) - r.yaw)), lp = Math.atan2(q.y + q.h + 1.0 - q.cui * .2 - o.y, d) - r.pitch, l = Math.hypot(ly, lp);
      if (d < 60 && l < g && van.thay(r, q)) { g = l; tot = [ly, lp]; }
    }
    if (tot) {
      r.yaw += tot[0] * Math.min(1, dt * 5);
      if (!tren && r.cam < 0) r.pitch += tot[1] * Math.min(1, dt * 5); // đã trúng người thì để yên cao thấp, cho nhắm đầu
    } else if (r.cam < 0 && r.pitch < NHIN && van.t - (r.lucNhin ?? -9) > 1.2) r.pitch += (NHIN - r.pitch) * Math.min(1, dt * 2); // hết địch, tay không vuốt: ngẩng lên lại để quả sau ném xa được
  };
  // đường ngắm: mức Dễ vẽ trọn và đã tính gió; mức Vừa vẽ trọn, không tính gió; mức Khó chỉ vẽ nửa đầu
  const veNgam = () => {
    const r = van.toi, e = man == 'choi' && van.pha == 'choi' ? van.don.xemTruoc(r, van.khach || muc == 'de') : null;
    if (e) e.trung = van.ds.some(q => q.doi != r.doi && q.chet < 0 && Math.hypot(q.x - e.den.x, q.z - e.den.z) < e.r && van.thay(r, q));
    chieuVe.ngam(e, muc == 'kho' && !van.khach ? .5 : 1); // qua mạng thì ai cũng thấy đường ngắm như mức Dễ
  };
  // bóng nắng đúng dáng người (graphics/sun-shadow.js)
  const NANG_XA = SUC ? 14 : 48, nO = new T.Vector3(), nN = new T.Vector3();
  const nang = (h, hien, x = 0, y = 0, z = 0) => {
    h.nang ??= bongNang(canh.DP.SUN).gan(h.root);
    if (hien) {
      const c = (a, b) => khu.nen.cao(x + a, z + b) ?? y;
      nN.set(c(-.6, 0) - c(.6, 0), 1.2, c(0, -.6) - c(0, .6)).normalize();
    }
    h.nang.theo(hien, nO.set(x, y, z), nN);
  };
  const veNguoi = dt => {
    let n = 0, nv_ = 0;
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
      if (d < (SUC ? 12 : 45) || (khung + r.id) % (d > (SUC ? 40 : 80) ? 4 : 2) == 0) {
        const x = r.xe, q = x && XE[x.k], g_ = q?.ghe[r.ghe], quy = x && r.ghe >= (q.dung ?? 9); // quỳ trong thùng bán tải
        const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
        h.dang({dt: h.gop, vz: r.vx * s + r.vz * c, vx: r.vx * c - r.vz * s, pitch: r.pitch, h: r.h, giat: r.giat, nap: r.nap, luc: r.luc, khien: r.khien, da: r.da?.c.k || (r.cam >= 0 && r.cam < 3 ? NV[r.nv].chieu[r.cam].k : null), dan: r.dan, chet: r.chet, mung: van.pha == 'xong' && r.doi == van.xong && r.chet < 0 && !x, cui: quy ? 1 : r.cui, ngoi: x && !quy ? q.chan ?? true : false, xoay: x ? goc(x.yaw - r.yaw) : 0, lai: x && !r.ghe ? [q.lai[0] - g_[1], q.lai[1] - g_[2]] : null});
        h.gop = 0;
      } else if (r.chet >= 0) g.position.y += .13;
      nang(h, d < NANG_XA && !r.xe, r.x, r.y, r.z);
      if (r.xe)
        continue;
      m0.makeTranslation(r.x, r.y + .05, r.z);
      bong.setMatrixAt(n, m0);
      if (r.chet < 0) {
        vongDoi.setMatrixAt(nv_, m0.makeTranslation(r.x, r.y + .07, r.z));
        vongDoi.setColorAt(nv_++, mauDoi[r.doi]);
      }
      n++;
    }
    for (const c of van.xe)
      if (Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 120)
        bong.setMatrixAt(n++, m0.compose(v0.set(c.x, c.y + .06, c.z), q0.setFromEuler(e0.set(c.ngua, c.yaw, c.nghieng)), s2.set(XE[c.k].rong * 1.15, 1, XE[c.k].dai * 1.0)));
    bong.count = n;
    vongDoi.count = nv_;
    bong.instanceMatrix.needsUpdate = vongDoi.instanceMatrix.needsUpdate = vongDoi.instanceColor.needsUpdate = true;
  };
  // tên đồng đội và mốc chỉ đường: vào vòng bo, hoặc thùng lớn đang thả
  const nhan = [], moc = [];
  // dấu trên đầu địch đang nhìn thấy, cho dễ nhận ra ở xa. Núp sau tường hay ngồi trốn thì không hiện
  const veMoc = r => {
    let n = 0;
    for (const q of van.ds) {
      if (q.doi == r.doi || q.chet >= 0) continue;
      const d = Math.hypot(q.x - r.x, q.z - r.z);
      if ((khung + q.id) % 8 == 0) q.lo = d > 9 && d < 140 && !(q.cui > .5 && d > 13 && van.t - q.lucBan > 2) && van.thay(r, q);
      if (!q.lo) continue;
      v0.set(q.x, q.y + q.h + (q.xe ? 1.6 : 1.75 - q.cui * .2), q.z).project(cam);
      if (v0.z > 1 || Math.abs(v0.x) > 1 || Math.abs(v0.y) > 1) continue;
      const e = moc[n] ??= $('bs-nhan').appendChild(Object.assign(document.createElement('i'), {className: 'nc-dich'}));
      n++;
      e.hidden = false;
      e.style.transform = `translate(${(v0.x * .5 + .5) * innerWidth}px,${(-v0.y * .5 + .5) * innerHeight}px) translate(-50%,-100%)`;
    }
    for (; n < moc.length; n++) moc[n].hidden = true;
  };
  const veNhan = () => {
    const r = xem(), L = van.ds.filter(q => q != r && q.doi == r.doi && q.chet < 0);
    veMoc(r);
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
        if (e.ten != t) { e.innerHTML = matThu(NV[q.nv].giap); e.append(t); e.ten = t; }
        const x = (v0.x * .5 + .5) * innerWidth;
        let y = (-v0.y * .5 + .5) * innerHeight;
        for (const [a, b] of da) if (Math.abs(a - x) < 90 && Math.abs(b - y) < 17) y = b - 17;
        da.push([x, y]);
        e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      }
    });
    const e = $('bs-dich'), {bo} = van, cho = r.chet < 0 && van.t > 20 && van.ds.some(q => q.doi == r.doi && q.chet >= 0 && !q.daChuoc), cot = cho && van.cot.filter(c => c.hoi <= 0 && cachTam(c) < bo.r).sort((a, b) => Math.hypot(a.x - r.x, a.z - r.z) - Math.hypot(b.x - r.x, b.z - r.z))[0], xa = cachTam(r) - Math.max(6, bo.rSau), to = van.thung.find(q => q.to);
    let dich = null, ten = '';
    if (xa > 0 && bo.con < Infinity) {
      const k = Math.max(4, bo.rSau * .92) / cachTam(r);
      dich = {x: TAM.x + (r.x - TAM.x) * k, z: TAM.z + (r.z - TAM.z) * k};
      ten = 'Vòng an toàn';
    } else if (cot) { // có bạn đang chờ chuộc: chỉ tới cây còn gần nhất
      dich = cot;
      ten = 'Cây còn: chuộc bạn';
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
      const r = van.toi;
      dk.nhip(r, camUng && tuBan && !r.cau && !!tren && r.cam < 0 && Math.hypot(tren.x - r.x, tren.z - r.z) < NV[r.nv].con.xa); // tâm đang nằm trên địch trong tầm thì tự ném
      giupNgam(dt);
      // rảnh tay thì tự lấy còn mới cho đầy túi
      vang = tren || van.toi.bop ? 0 : vang + dt;
      if (vang > 1.2 && van.toi.dan < NV[van.toi.nv].con.tui && van.toi.nap < 0) net.dang ? net.lam('nap') : van.don.lay(van.toi);
    } else if (net.dang) { // mở màn dừng thì trận vẫn chạy, mình đứng yên
      const r = van.toi;
      r.di[0] = r.di[1] = 0;
      r.bop = r.nhanh = r.ngam = false;
      r.giu = -1;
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
      for (const q of tuong) q.h.root.visible = false;
      veNguoi(dt);
      if (SUC && khung % 20 == 0) anNhaXa(200);
      xeHinh.ve(dt, camUng || SUC ? 200 : 320);
      hieu.canh(van.bo, van.thung.filter(q => q.k != 'tim'), tg);
      chieuVe.tim(van.thung, tg);
      // tiếng máy: xe mình đang ngồi, không thì xe đang chạy gần nhất
      const r = xem(), c = r.xe || van.xe.filter(c => Math.abs(c.v) > 1).sort((a, b) => Math.hypot(a.x - r.x, a.z - r.z) - Math.hypot(b.x - r.x, b.z - r.z))[0];
      if (man == 'choi') am.may(c ? Math.min(1, Math.abs(c.v) / O_TO[c.k].toc) : 0, c && c.ghe[0] && c.chet < 0 ? c == r.xe ? 1 : nghe(c.x, c.z)[0] : 0, c && O_TO[c.k].toc > 18 ? 1.5 : 1);
    } else {
      hieu.an();
      xeHinh.an();
      vongDoi.count = 0;
      bong.count = NEN.has(man) ? tuong.length : 0;
      if (bong.count) {
        for (const {h} of tuong) { const p = h.root.position; nang(h, true, p.x, p.y, p.z); }
        tuong.forEach((q, i) => bong.setMatrixAt(i, m0.makeTranslation(q.h.root.position.x, q.h.root.position.y + .03, q.h.root.position.z)));
        bong.instanceMatrix.needsUpdate = true;
      }
      for (const h of hinh.values()) h.root.visible = false;
    }
    veNgam();
    hieu.ve(dt);
    chieuVe.ve(dt, !!trong, nhapVai ? van.toi : null);
    thuVe.ve(dt, !!trong);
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
  window.G = {ban: {net, hieu, chieuVe, choChan, van, khu, P, map, xeHinh, xem, hinh, dk, cam, R, HET, CL, chan, kho, nhip, ve, mo, batDau, get man() { return man; }, get tren() { return tren; }, tay, set nhapVai(v) { nhapVai = v; }}, tick: nhip, ve, treo: false};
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
