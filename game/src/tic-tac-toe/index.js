// Cờ X O nhập vai: hai con giáp đứng trên bục trống giữa hồ sen, cầm quân cờ ném vào ô. Thắng thì linh thú chạy dọc hàng quân.
// Bàn không giới hạn: đánh tới đâu phiến đá nổi lên tới đó, hai bục và cảnh quanh hồ dạt ra theo. Kéo để dời bàn, lăn chuột hoặc chụm ngón để phóng.
// Luật ở rules.js, cảnh ở arena.js, quân cờ ở pieces.js, cử động nhân vật ở acting.js, khung chữ ở view.js. Nhân vật, linh thú, tiếng mượn của nem-con/.
import * as T from 'three';
import {canhBoVe, napXong, SUC} from '../graphics/device.js';
import {napNguoiNem} from '../nem-con/fighter.js';
import {NV} from '../nem-con/rules.js';
import {napMotThu} from '../nem-con/spirit-view.js';
import {amThanh} from '../nem-con/sound.js';
import {KGIAP} from '../nem-con/zodiac.js';
import {CO_TAY, NguoiCo, NHA} from './acting.js';
import {dungSan} from './arena.js';
import {dungQuan, MAU, vachThang} from './pieces.js';
import {banMoi, cua, dat, ketQua, ketTran, khoa, mayDi, trongKhung} from './rules.js';
import {khungXO} from './view.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), em = k => k * k * (3 - 2 * k);
const nay = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; // phồng quá cỡ một chút rồi co về
const THU = Object.fromEntries(Object.values(NV).map(v => [v.giap, v.chieu[2].thu.con])); // con giáp → linh thú của nó
const thoat = () => { if (window.CHE_DO) return window.CHE_DO.ve(); window.ROI = 1; location.hash = ''; location.reload(); }; // bản một tệp thì về màn chính
const KHOA = 'chaybay.xo', doc = () => { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch { return {}; } };

export async function vaoCoXO() {
  await window.TAI.duLieu;
  await window.TAI.buoc('san', 'Dựng sân cờ đêm hội');
  const cu = doc(), hop = (v, L, m) => L.includes(v) ? v : m;
  const chon = {ai: [hop(cu.ai?.[0], KGIAP, 'dan'), hop(cu.ai?.[1], KGIAP, 'thin')], che: hop(cu.che, ['may', 'hai'], 'may'), muc: hop(cu.muc, ['de', 'vua', 'kho'], 'vua'), nhin: hop(cu.nhin, ['vai', 'cao'], matchMedia('(pointer:coarse)').matches ? 'cao' : 'vai')};
  if (chon.ai[0] == chon.ai[1]) chon.ai[1] = KGIAP.find(k => k != chon.ai[0]);
  const nho = () => { try { localStorage.setItem(KHOA, JSON.stringify(chon)); } catch {} };

  const R = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.05;
  R.domElement.setAttribute('aria-label', 'Sân cờ X O');
  document.body.append(R.domElement);
  canhBoVe(R.domElement);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .2, 700);
  cam.layers.enable(1); // lớp 1: thứ không soi bóng xuống hồ (arena.js)
  R.info.autoReset = false; // một khung vẽ nhiều lượt (bóng đổ, bóng hồ), đếm gộp
  const san = dungSan(S, R), {moi: quanMoi, nam} = dungQuan(), quanNam = nam(S), vach = vachThang(S);
  const am = amThanh({get: k => { try { return localStorage.getItem('chaybay.xo.' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('chaybay.xo.' + k, v); } catch {} }});

  // ---- đồng hồ: mọi chuyển động chạy theo khung hình, chay() xong thì trả lời
  const dang = new Set();
  const chay = (giay, f = () => {}) => new Promise(r => dang.add({t: 0, giay, f, r}));
  const nghi = chay;

  // ---- nhân vật, linh thú: cần con nào tải con đó
  await window.TAI.buoc('nguoi', 'Mời hai con giáp vào sân');
  const kho = {}, henNguoi = {}, henThu = {};
  const napNguoi = k => henNguoi[k] ??= napNguoiNem(window.HEROES.motions, [k]).then(q => Object.assign(kho, q));
  const napThu = k => henThu[k] ??= napMotThu(THU[k]).then(q => { const e = new T.Mesh(q.g, q.m); e.castShadow = true; e.rotation.order = 'YXZ'; return {...q, e}; });
  // ai: bên nào đứng ở đâu; luc, giat: đang lấy đà, vừa ném (fighter.js)
  const nguoi = [0, 1].map(i => ({i, s: i ? -1 : 1, h: null, k: '', luc: 0, giat: 0, mung: false, cui: 0, pitch: 0, yaw: 0, yawDich: 0, cao: .2, caoDich: .2}));
  // bục nằm sát mép bàn phía người đó, trượt ngang theo chỗ đang nhìn
  const tam = {x: 0, z: 0, x1: 0, z1: 0, xa: 1, xa1: 1}; // chỗ máy quay nhìn vào và mức phóng; số 1 là giá trị đang trượt tới
  const choDung = q => V(kep(tam.x1 - 2.3 * q.s, san.k[0] + .8, san.k[2] - .8), 0, q.s > 0 ? san.k[3] + 2 : san.k[1] - 2);
  const datNguoi = async i => {
    const k = chon.ai[i], q = nguoi[i];
    await napNguoi(k);
    if (chon.ai[i] != k || q.k == k) return;
    q.h?.bo();
    q.k = k;
    q.h = new NguoiCo(kho, k, i ? 'do' : 'xanh');
    q.h.mesh.castShadow = true;
    q.h.mesh.layers.set(1);
    q.h.qua.layers.disableAll(); // quả còn của trò Ném còn: chỉ mượn chỗ cầm, không vẽ
    q.h.chao();
    q.h.root.position.copy(choDung(q));
    S.add(q.h.root);
  };
  await Promise.all([0, 1].map(datNguoi));
  const con = [0, 1].map(i => { const g = quanMoi(i); g.visible = false; S.add(g); return g; }), bay = [null, null]; // con: quân cờ mỗi bên đang cầm; bay: đã rời tay thì {p, q, co}

  // ---- máy quay
  let W = 1, H = 1;
  const keo = {x: 0, y: 0, x1: 0, y1: 0}; // xoay để nhìn quanh: kéo ở màn chuẩn bị, chuột phải hoặc hai ngón khi chơi
  const may = {P: V(), Q: V(), fov: 50, ox: 0, oy: 0}, pv = V(), pq = V();
  const lenMay = (q, k = keo) => {
    const d = pv.subVectors(q.P, q.Q), r = d.length(), yaw = Math.atan2(d.x, d.z) - k.x, cao = kep(Math.asin(d.y / r) + k.y, .04, 1.45);
    cam.position.set(q.Q.x + Math.sin(yaw) * Math.cos(cao) * r, q.Q.y + Math.sin(cao) * r, q.Q.z + Math.cos(yaw) * Math.cos(cao) * r);
    cam.fov = q.fov;
    cam.aspect = W / H;
    cam.lookAt(q.Q);
    cam.setViewOffset(W, H, q.ox, q.oy, W, H);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  };
  const doc_ = () => H > W;
  const NGHIENG = {vai: .54, cao: 1.02}; // góc nhìn xuống: sau lưng nhân vật, hoặc từ trên cao cho dễ chọn ô
  const gocChoi = xa => {
    const a = NGHIENG[chon.nhin];
    return {P: V(tam.x1, .2 + Math.sin(a) * xa, tam.z1 + Math.cos(a) * xa), Q: V(tam.x1, .2, tam.z1), fov: doc_() ? 54 : 46, ox: 0, oy: doc_() ? -H * .02 : H * .01};
  };
  // khoảng cách vừa đủ thấy bàn lúc đầu, màn hình dọc hay ngang đều được; đổi cỡ màn hình hay góc nhìn thì tính lại
  let xaVua = 15;
  const tinhXa = () => {
    const {x1, z1} = tam, b = 4.55;
    tam.x1 = tam.z1 = 0;
    for (xaVua = 7; xaVua < 40; xaVua += .25) {
      lenMay(gocChoi(xaVua), {x: 0, y: 0});
      if ([[-b, -b], [b, -b], [-b, b], [b, b], ...(chon.nhin == 'vai' ? [[-2.3, 7.4]] : [])].every(([x, z]) => { pq.set(x, 0, z).project(cam); return Math.abs(pq.x) < .97 && pq.y > (chon.nhin == 'vai' ? z > b ? -1.02 : -.72 : -.9) && pq.y < .72; })) break;
    }
    Object.assign(tam, {x1, z1});
  };
  const GOC = {
    chuan() { // màn chuẩn bị: đứng trước mặt nhân vật đang chọn
      const q = nguoi[K.dang], p = choDung(q), [phai, duoi] = K.che(), xa = doc_() ? 6.4 : 5.2;
      return {P: V(p.x + .9 * q.s, 1.75, p.z + xa * q.s), Q: V(p.x, doc_() ? 1.15 : 1.2, p.z), fov: doc_() ? 52 : 40, ox: phai / 2, oy: duoi / 2};
    },
    choi: () => gocChoi(xaVua * tam.xa1),
    thang() { // đứng trên bàn cờ nhìn người thắng
      const q = nguoi[benThang], p = choDung(q), s = q.s;
      return {P: V(p.x + 2.2 * s, 2.7, p.z - (doc_() ? 7.6 : 5.8) * s), Q: V(p.x + .25 * s, 1.35, p.z), fov: doc_() ? 52 : 42, ox: 0, oy: 0};
    }
  };
  let gocCu = 'chuan', tu = null; // tu: góc cũ đang rời đi {góc, k: 0..1, giây}
  const quay = (ten, giay = 1) => {
    gocCu = ten;
    const t = tu = {P: may.P.clone(), Q: may.Q.clone(), fov: may.fov, ox: may.ox, oy: may.oy, k: 0};
    keo.x = keo.y = 0;
    return chay(giay, k => { t.k = em(k); if (k == 1 && tu == t) tu = null; });
  };
  const datMay = () => { // mỗi khung hình: góc đích có thể đang đổi theo bàn cờ nên tính lại luôn
    const b = GOC[gocCu]();
    if (!tu) return void Object.assign(may, b);
    // vòng quanh chỗ đang nhìn chứ không xuyên qua bàn cờ
    const k = tu.k, a = tu, goc = q => { const d = pv.subVectors(q.P, q.Q); return [Math.atan2(d.x, d.z), Math.hypot(d.x, d.z), d.y]; }, [ga, ra, ya] = goc(a), [gb, rb, yb] = goc(b);
    const dg = Math.atan2(Math.sin(gb - ga), Math.cos(gb - ga)), g = ga + dg * k, r = ra + (rb - ra) * k;
    may.Q.lerpVectors(a.Q, b.Q, k);
    may.P.set(may.Q.x + Math.sin(g) * r, may.Q.y + ya + (yb - ya) * k + Math.sin(k * Math.PI) * Math.abs(dg) * .8, may.Q.z + Math.cos(g) * r);
    for (const n of ['fov', 'ox', 'oy']) may[n] = a[n] + (b[n] - a[n]) * k;
  };
  const giuTam = () => { tam.x = kep(tam.x, b.khung[0] + 1, b.khung[2] - 1); tam.z = kep(tam.z, b.khung[1] + 1, b.khung[3] - 1); tam.xa = kep(tam.xa, .42, 3.2); };
  const nhinToi = (x, z) => { // ô này ra ngoài phần dễ thấy thì dời bàn cho thấy
    pq.set(x, 0, z).project(cam);
    if (Math.abs(pq.x) < .8 && pq.y > -.72 && pq.y < .6) return;
    tam.x += (x - tam.x) * .75;
    tam.z += (z - tam.z) * .75;
    giuTam();
  };
  const co = () => {
    W = innerWidth;
    H = innerHeight;
    const d = Math.min(devicePixelRatio, SUC ? 1.6 : 2);
    R.setPixelRatio(d);
    R.setSize(W, H);
    tinhXa();
  };

  // ---- một ván
  // quan: khóa ô → quân đang động đậy (vừa đặt, đang ăn mừng); quân nằm yên thì ở quanNam
  let b = banMoi(), diem = [0, 0], van = 0, lan = 0, choChon = null, tro = null, benThang = 0, thuDang = null;
  const quan = new Map();
  san.moi(b.khung);
  const cuaNguoi = q => chon.che == 'hai' || !q;
  const ma = [0, 1].map(i => { const g = quanMoi(i); g.userData.mo(.5); g.visible = false; g.traverse(e => { e.castShadow = false; }); S.add(g); return g; }); // bóng mờ báo quân sẽ đặt
  const NGA = .2, CO = .7, CAO = .17 + .44 * Math.sin(NGA); // quân hơi ngả về phía người xem; CO: cỡ quân trong ô một mét
  const qN = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2 + NGA, 0, 0));
  const xepNam = () => { const D = [[], []]; for (const [x, z] of b.cac) if (!quan.has(khoa(x, z))) D[cua(b, x, z)].push(new T.Matrix4().compose(V(x, CAO, z), qN, V(CO, CO, CO))); quanNam.dat(D); };
  const nhac = (x, z) => { // lấy quân đang nằm yên ra cho động đậy được
    const m = khoa(x, z), ben = cua(b, x, z);
    if (quan.has(m)) return quan.get(m);
    const g = quanMoi(ben);
    Object.assign(g.userData, {ben, x, z, to: 1, cao: 0, xoay: 0, sang1: 0});
    S.add(g);
    quan.set(m, g);
    return g;
  };
  const choNam = m => { quan.get(m)?.userData.bo(); quan.delete(m); xepNam(); };
  const xoaBan = () => { quan.forEach(q => q.userData.bo()); quan.clear(); vach([0, 0], [1, 0], 0); thuDang?.e.removeFromParent(); thuDang = null; b.cac = []; xepNam(); };
  // dấu dưới quân vừa đặt và dưới ô đang trỏ
  const gDau = new T.RingGeometry(.4, .47, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), mDau = () => new T.MeshBasicMaterial({transparent: true, depthWrite: false});
  const [dauCuoi, dauTro] = [0, 1].map(() => { const e = new T.Mesh(gDau, mDau()); e.visible = false; S.add(e); return e; });
  const qTam = new T.Quaternion(), Y = V(0, 1, 0), Z = V(0, 0, 1);
  const nem = async ([x, z], v) => {
    const q = nguoi[b.luot], phia = b.luot, p = choDung(q);
    nhinToi(x, z);
    const huong = Math.atan2(x - p.x, z - p.z);
    q.yawDich = Math.atan2(Math.sin(huong - goc0(q)), Math.cos(huong - goc0(q)));
    q.nhin = V(x, .2, z);
    q.h.nem();
    await chay(NHA, k => { q.luc = kep(k * 1.25, .01); });
    if (v != lan) return;
    q.luc = 0;
    q.giat = 1;
    am.keu('nang');
    // chính quân cờ rời tay: lớn dần, vừa xoay vừa lật, tới nơi thì nằm đúng hướng trong ô
    const cam_ = con[phia], a = cam_.position.clone(), d = V(x, CAO, z), xa = a.distanceTo(d), cao = Math.min(3, .8 + xa * .12), q0 = cam_.quaternion.clone(), truc = V(z - a.z, 0, a.x - x).normalize(), e = bay[phia] = {p: a.clone(), q: q0.clone(), co: CO_TAY};
    for (const n of nguoi) n.nhin = e.p; // cả hai dõi theo
    await chay(Math.min(.95, .42 + xa * .03), k => {
      e.p.lerpVectors(a, d, k).y += 4 * k * (1 - k) * cao;
      e.q.copy(q0).slerp(qN, em(k)).premultiply(qTam.setFromAxisAngle(truc, k * 12.566)).multiply(qTam.setFromAxisAngle(Z, k * 12.566));
      e.co = CO_TAY + (CO - CO_TAY) * em(k * 1.3);
    });
    bay[phia] = null;
    if (v != lan) return;
    const noi = dat(b, x, z), g = nhac(x, z), m = khoa(x, z);
    Object.assign(g.userData, {to: 0, sang1: 0});
    san.nen(x, z);
    am.keu('roi');
    am.keu(phia ? 'doi' : 'nhat', .6);
    dauCuoi.visible = true;
    dauCuoi.position.set(x, .108, z);
    dauCuoi.material.color.set(MAU[phia]);
    if (noi) { // bàn nới ra
      san.noi(b.khung, [x, z]);
      am.keu('nang', .6);
    }
    q.yawDich = 0;
    // chạm đá: bẹp nhẹ, nảy lên rồi nằm yên
    await chay(.38, k => {
      const u = g.userData;
      u.to = 1;
      u.cao = Math.abs(Math.sin(k * Math.PI * 2)) * .16 * (1 - k) ** 2;
      u.bep = Math.cos(k * Math.PI * 4) * (1 - k) ** 2 * .2;
    });
    if (v == lan) choNam(m);
    for (const n of nguoi) n.nhin = null;
  };
  const chonO = () => new Promise(r => { choChon = r; });
  const ngat = () => { lan++; choChon = null; tro = null; dauCuoi.visible = false; for (const q of nguoi) Object.assign(q, {luc: 0, giat: 0, mung: false, cuiDich: 0, yawDich: 0, nhin: null}); bay.fill(null); };

  const mungThang = async (k, v) => {
    const q = nguoi[k.ai], a = k.hang[0], c = k.hang.at(-1), nguoiThang = cuaNguoi(k.ai), L = k.hang.map(h => nhac(...h));
    xepNam();
    benThang = k.ai;
    Object.assign(tam, {x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, xa: Math.min(tam.xa, .85)});
    am.keu(nguoiThang ? 'gianh' : 'mat');
    await chay(.55, t => { vach(a, c, em(t), MAU[k.ai]); L.forEach(g => { g.userData.sang1 = t; }); });
    const t = await Promise.race([napThu(chon.ai[k.ai]), nghi(1.5)]); // mạng chậm thì bỏ qua linh thú, không bắt chờ
    if (v != lan) return;
    am.keu('trong');
    const dx = c[0] - a[0], dz = c[1] - a[1], d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d, daBay = new Set();
    if (t) { thuDang = t; S.add(t.e); }
    await chay(1.35, n => {
      const l = -2.1 + (d + 4.2) * n, x = a[0] + ux * l, z = a[1] + uz * l, pha = n * 1.35 * 8 * t?.nhip * 6.283;
      if (t) {
        t.e.position.set(x, .12 + Math.abs(Math.sin(pha)) * t.nhun * 1.5 + (t.nhun ? 0 : .5), z);
        t.e.rotation.set(Math.sin(pha * 2) * t.nhun * .5, Math.atan2(ux, uz), 0);
        t.e.scale.setScalar(t.to * .8 * Math.min(1, n * 7, (1 - n) * 7));
      }
      for (const g of L) { // linh thú chạy tới đâu, quân bật lên tới đó
        const u = g.userData;
        if (!daBay.has(g) && (u.x - a[0]) * ux + (u.z - a[1]) * uz < l + .6) {
          daBay.add(g);
          am.keu('san');
          san.nen(u.x, u.z);
          chay(.7, m => { u.cao = Math.sin(m * Math.PI / 2) * .8; u.xoay = em(m) * 6.283; });
        }
      }
    });
    t?.e.removeFromParent();
    thuDang = null;
    if (v != lan) return;
    q.mung = true;
    q.caoDich = .55;
    nguoi[1 - k.ai].cuiDich = 1;
    await quay('thang', 1.3);
  };

  const motVan = async v => {
    xoaBan();
    b = banMoi(van % 2);
    san.moi(b.khung);
    Object.assign(tam, {x: 0, z: 0, xa: 1});
    for (const q of nguoi) Object.assign(q, {mung: false, cuiDich: 0, caoDich: .15});
    K.diem(diem, -1);
    K.lon(van ? `Ván ${van + 1}` : 'Bắt đầu', `${K.ten(b.luot)} đi trước. Năm quân thẳng hàng là thắng`, MAU[b.luot]);
    await quay('choi', van ? 1.1 : 1.7);
    if (v != lan) return;
    K.lon();
    let k = null;
    while (!k) {
      const p = b.luot, toi = cuaNguoi(p);
      K.diem(diem, p);
      K.bao(chon.che == 'hai' ? `Đến lượt ${K.ten(p)}` : toi ? b.cac.length ? 'Đến lượt bạn' : 'Đến lượt bạn, chạm một ô' : 'Máy đang nghĩ');
      let i;
      if (toi) i = await chonO();
      else {
        await nghi(.45 + Math.random() * .35);
        if (v != lan) return;
        i = mayDi(b, chon.muc);
      }
      if (v != lan) return;
      K.bao('');
      tro = null;
      await nem(i, v);
      if (v != lan) return;
      k = ketQua(b);
    }
    van++;
    diem[k.ai]++;
    dauCuoi.visible = false;
    await mungThang(k, v);
    if (v != lan) return;
    K.diem(diem, k.ai);
    const het = ketTran(diem), ti = `${diem[0]} - ${diem[1]}`;
    if (het == null) {
      K.lon(`${K.ten(k.ai)} thắng ván này`, `Tỉ số ${ti}`, MAU[k.ai], true);
      await nghi(2.6);
      return v == lan;
    }
    K.lon(chon.che == 'may' ? het ? 'Máy thắng trận' : 'Bạn thắng trận!' : `${K.ten(het)} thắng trận!`, `Tỉ số ${ti}`, MAU[het], true);
    K.het(true);
  };
  const vaoTran = async () => {
    am.mo();
    nho();
    ngat();
    const v = lan;
    diem = [0, 0];
    van = 0;
    K.bang(false);
    K.het(false);
    await Promise.all([0, 1].map(datNguoi));
    chon.ai.forEach(napThu);
    if (v != lan) return;
    try { while (await motVan(v)); } catch (e) { console.error(e); throw e; }
  };
  const veChuan = () => {
    ngat();
    xoaBan();
    b = banMoi();
    san.moi(b.khung);
    Object.assign(tam, {x: 0, z: 0, xa: 1});
    K.bang(true);
    nguoi.forEach(q => { q.caoDich = .2; });
    return quay('chuan', 1.2);
  };
  const doiNhin = () => { if (K.moBang) return; chon.nhin = chon.nhin == 'vai' ? 'cao' : 'vai'; nho(); tinhXa(); tam.xa = 1; if (gocCu == 'choi') quay('choi', .7); };
  let dangXem = 0;
  const K = khungXO({
    chon, vao: vaoTran, lai: vaoTran, ve: veChuan, nhin: doiNhin,
    lui: () => K.moBang ? thoat() : veChuan(),
    tieng: () => { am.mo(); return am.doi(); },
    doi(i) { am.mo(); am.keu('can'); [0, 1].forEach(datNguoi); if (i != dangXem) quay('chuan', 1.3); dangXem = i; nho(); }
  });
  K.veAm(am.tat);
  K.bang(true);

  // ---- chọn ô: chạm, chuột, phím; kéo để dời bàn, lăn chuột hay chụm ngón để phóng
  const tia = new T.Raycaster(), v2 = new T.Vector2(), matBan = new T.Plane(V(0, 1, 0), -.1);
  const oManHinh = (x, z) => { pq.set(x, .1, z).project(cam); return [(pq.x + 1) * W / 2, (1 - pq.y) * H / 2]; };
  const diemTai = (x, y) => { tia.setFromCamera(v2.set(x / W * 2 - 1, 1 - y / H * 2), cam); return tia.ray.intersectPlane(matBan, V()); };
  const oTai = (x, y) => { const p = diemTai(x, y), o = p && [Math.round(p.x), Math.round(p.z)]; return o && trongKhung(b, ...o) ? o : null; };
  const bam = o => { if (!choChon || !o) return; if (cua(b, ...o) >= 0) { am.keu('can'); return; } const r = choChon; choChon = nhap = null; am.keu('can'); r(o); };
  // ngón tay to hơn ô nhỏ: bàn đang thu nhỏ thì chạm lần đầu để ngắm, chạm lại đúng ô đó mới đặt
  let nhap = null;
  const cham = o => {
    if (!choChon || !o || cua(b, ...o) >= 0) return bam(o);
    const [x, y] = oManHinh(...o), [x1] = oManHinh(o[0] + 1, o[1]), [, y1] = oManHinh(o[0], o[1] + 1);
    if (Math.min(Math.abs(x1 - x), Math.abs(y1 - y)) > 24 || nhap && nhap.join() == o.join()) return bam(o);
    tro = nhap = o;
    K.bao('Chạm lại để đặt quân');
  };
  const ngon = new Map(), mat = R.domElement;
  let cu2 = null, xaKeo = 0; // cu2: khoảng cách và điểm giữa hai ngón lần trước; xaKeo: đã kéo chưa
  const phong = (k, x, y) => { // phóng quanh chỗ đang trỏ
    const p = diemTai(x, y), c = tam.xa;
    tam.xa *= k;
    giuTam();
    if (p) { const m = 1 - tam.xa / c; tam.x += (p.x - tam.x) * m; tam.z += (p.z - tam.z) * m; giuTam(); }
  };
  mat.addEventListener('contextmenu', e => e.preventDefault());
  mat.addEventListener('wheel', e => { e.preventDefault(); if (gocCu == 'choi') phong(Math.exp(kep(e.deltaY, -240, 240) * .0011), e.clientX, e.clientY); }, {passive: false});
  mat.addEventListener('pointerdown', e => {
    am.mo();
    ngon.set(e.pointerId, {x: e.clientX, y: e.clientY, xoay: e.button == 2});
    mat.setPointerCapture(e.pointerId);
    cu2 = null;
    if (ngon.size > 1) { xaKeo = 99; tro = null; return; }
    xaKeo = 0;
    tro = choChon && e.button == 0 ? oTai(e.clientX, e.clientY) : null;
  });
  mat.addEventListener('pointermove', e => {
    const n = ngon.get(e.pointerId);
    if (!n) {
      if (!ngon.size && e.pointerType == 'mouse') { tro = choChon ? oTai(e.clientX, e.clientY) : null; mat.style.cursor = tro && cua(b, ...tro) < 0 ? 'pointer' : 'grab'; }
      return;
    }
    const dx = e.clientX - n.x, dy = e.clientY - n.y, x0 = n.x, y0 = n.y;
    if (ngon.size == 1 && xaKeo <= 9 && Math.hypot(dx, dy) <= 9) return; // còn có thể là một cú chạm
    Object.assign(n, {x: e.clientX, y: e.clientY});
    if (ngon.size == 2) {
      const [p, q] = [...ngon.values()], d = Math.hypot(p.x - q.x, p.y - q.y), x = (p.x + q.x) / 2, y = (p.y + q.y) / 2;
      if (cu2 && gocCu == 'choi') { phong(cu2[0] / Math.max(20, d), x, y); doiBan(cu2[1], cu2[2], x, y); }
      cu2 = [d, x, y];
      return;
    }
    if (ngon.size > 2) return;
    xaKeo = 99;
    tro = null;
    mat.style.cursor = 'grabbing';
    if (n.xoay || gocCu != 'choi') {
      const r = K.moBang ? 3 : .8;
      keo.x = kep(keo.x + dx / W * 2.4, -r, r);
      keo.y = kep(keo.y + dy / H * 1.2, -.35, .45);
    } else doiBan(x0, y0, e.clientX, e.clientY);
  });
  const doiBan = (x0, y0, x, y) => { // điểm trên bàn đi theo ngón tay
    const p = diemTai(x0, y0), q = diemTai(x, y);
    if (!p || !q) return;
    tam.x += kep(p.x - q.x, -4, 4);
    tam.z += kep(p.z - q.z, -4, 4);
    giuTam();
  };
  for (const t of ['pointerup', 'pointercancel'])
    mat.addEventListener(t, e => {
      if (!ngon.delete(e.pointerId)) return;
      cu2 = null;
      if (t == 'pointerup' && !ngon.size && xaKeo <= 9 && e.button == 0) (e.pointerType == 'mouse' ? bam : cham)(oTai(e.clientX, e.clientY));
      if (e.pointerType != 'mouse') tro = nhap;
    });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code == 'Escape') return K.moBang ? thoat() : veChuan();
    if (e.code == 'KeyV') return doiNhin();
    if (gocCu == 'choi' && /^(Equal|NumpadAdd|Minus|NumpadSubtract)$/.test(e.code)) { tam.xa *= /Equal|Add/.test(e.code) ? .85 : 1.18; return giuTam(); }
    const di = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code];
    if (!choChon) return;
    if (di) {
      e.preventDefault();
      const [x, z] = tro || b.cac.at(-1) || [-di[0], -di[1]];
      tro = [kep(x + di[0], b.khung[0], b.khung[2]), kep(z + di[1], b.khung[1], b.khung[3])];
      nhinToi(...tro);
    } else if ((e.code == 'Enter' || e.code == 'Space') && !e.target.closest?.('button')) { e.preventDefault(); bam(tro); }
  });

  // ---- mỗi khung hình
  const goc0 = q => q.s > 0 ? Math.PI : 0; // quay mặt vào bàn cờ
  let truoc = 0, tg = 0;
  const v1 = V();
  const veNguoi = (q, dt) => {
    if (!q.h) return;
    const m = 1 - Math.exp(-dt * 5), menu = K.moBang, r = q.h.root;
    q.cao += (q.caoDich - q.cao) * (1 - Math.exp(-dt * 3.2));
    q.cui += ((q.cuiDich || 0) - q.cui) * m;
    q.quayMat = (q.quayMat ?? 1) + ((menu ? 1 : 0) - (q.quayMat ?? 1)) * m; // màn chuẩn bị thì quay mặt ra máy quay
    q.yaw += (q.yawDich - q.yaw) * (1 - Math.exp(-dt * 9));
    q.giat = Math.max(0, q.giat - dt * 2.2);
    q.pitch += ((q.cuiDich ? -.55 : menu || q.mung ? .05 : -.14) - q.pitch) * m;
    const p = choDung(q);
    san.buc[q.i].position.set(p.x, q.cao, p.z);
    r.position.x = p.x;
    r.position.z = p.z;
    r.position.y = q.cao + q.h.nhay;
    r.rotation.y = goc0(q) + q.yaw + q.quayMat * (Math.PI + .12);
    const toi = gocCu == 'choi' && b.luot == q.i, nhin = menu || q.mung ? null : q.nhin || (toi && tro ? v1.set(tro[0], .2, tro[1]) : b.cac.length ? v1.set(b.cac.at(-1)[0], .2, b.cac.at(-1)[1]) : v1.set(tam.x1, .2, tam.z1));
    r.rotation.y += q.h.xoayTron;
    q.h.dang({dt, vx: 0, vz: 0, pitch: q.pitch, luc: q.luc, giat: q.giat, nap: -1, khien: 0, da: null, chet: -1, dan: 1, cui: q.cui, mung: q.mung, mat: false, nhin, vai: menu ? '' : choChon || gocCu == 'choi' ? toi ? 'nghi' : 'cho' : ''});
    // quân cờ: trên tay, đang bay, hoặc vừa ném xong thì một lát sau mới lấy quân mới
    const c = con[q.i], e = bay[q.i], t = q.h.tNem - NHA;
    c.visible = !!e || t < .03 || t > .6;
    if (e) { c.position.copy(e.p); c.quaternion.copy(e.q); c.scale.setScalar(e.co); } else {
      r.updateMatrixWorld();
      q.h.qua.getWorldPosition(c.position);
      q.h.qua.getWorldQuaternion(c.quaternion);
      if (!q.i) c.quaternion.multiply(qTam.setFromAxisAngle(Z, Math.PI / 4)); // X: nắm một cánh
      c.scale.setScalar(CO_TAY * (t > .6 ? nay(kep((t - .6) * 4, .01)) : 1));
    }
  };
  const veQuan = () => {
    for (const g of quan.values()) {
      const u = g.userData;
      g.position.set(u.x, CAO + u.cao, u.z);
      g.quaternion.setFromAxisAngle(Y, u.xoay).multiply(qN);
      const n = Math.max(.001, u.to * CO), bep = u.bep || 0;
      g.scale.set(n * (1 + bep * .5), n * (1 + bep * .5), n * (1 - bep)); // z của quân là chiều dày
      u.sang(u.sang1 + (u.sang1 > .9 ? Math.sin(tg * 7) * .25 : 0));
    }
    const hien = !!choChon && !!tro && cua(b, ...tro) < 0;
    dauTro.visible = hien;
    ma.forEach((g, k) => {
      g.visible = hien && k == b.luot;
      if (!g.visible) return;
      g.position.set(tro[0], CAO + .06 + Math.sin(tg * 4) * .03, tro[1]);
      g.quaternion.copy(qN);
      g.scale.setScalar(CO);
      dauTro.position.set(tro[0], .109, tro[1]);
      dauTro.material.color.set(MAU[k]);
    });
    dauCuoi.material.opacity = .65 + Math.sin(tg * 4) * .3;
    san.mach.set('#ffb648').multiplyScalar(1 + Math.sin(tg * 1.6) * .22);
  };
  const khung = ms => {
    requestAnimationFrame(khung);
    const dt = Math.min(.05, (ms - truoc) / 1000 || 0);
    truoc = ms;
    if (document.hidden) return;
    tg += dt;
    for (const d of [...dang]) {
      d.t += dt;
      const k = Math.min(1, d.t / d.giay);
      d.f(k);
      if (k == 1) { dang.delete(d); d.r(); }
    }
    const mt = 1 - Math.exp(-dt * (ngon.size ? 30 : 7));
    for (const n of ['x', 'z', 'xa']) tam[n + 1] += (tam[n] - tam[n + 1]) * mt;
    san.nhip(dt, {x: tam.x1, z: tam.z1}, kep(xaVua * tam.xa1 * .62, 9, 30));
    for (const q of nguoi) veNguoi(q, dt);
    veQuan();
    // kéo thì theo tay; đổi góc máy thì trả về giữa
    keo.x1 += (keo.x - keo.x1) * (1 - Math.exp(-dt * 12));
    keo.y1 += (keo.y - keo.y1) * (1 - Math.exp(-dt * 12));
    datMay();
    lenMay(may, {x: keo.x1 + (gocCu == 'chuan' ? Math.sin(tg * .25) * .16 : 0), y: keo.y1});
    R.info.reset();
    R.render(S, cam);
  };
  addEventListener('resize', co);
  co();
  await window.TAI.buoc('ve', 'Thắp đèn');
  await R.compileAsync(S, cam).catch(() => {});
  requestAnimationFrame(khung);

  window.XO = { // cho công cụ kiểm tra
    K, R, san, cam, chon, nguoi, quay, may, tam, con, quanMoi, S,
    ghim(P, Q, fov) { quay('choi', 0); GOC.choi = () => ({P: V(...P), Q: V(...Q), fov, ox: 0, oy: 0}); }, // chụp ảnh bìa
    get b() { return b; }, get cho() { return !!choChon; }, get diem() { return diem; }, get van() { return van; },
    oManHinh
  };
  window.G = {xo: 1};
  window.TAI.xong();
  setTimeout(napXong, 5000);
}
