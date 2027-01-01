// Xã Thạch Quảng để đi lại tự do. Ba cách nhìn (game.xa.kieu):
//   di    nhập vai, đi lại bằng nhân vật của mình
//   cao   xem như bản đồ, từ trên cao, kéo để ngắm; để yên một lúc thì tự lướt
//   soi   màn đổi nhân vật, có sân khấu riêng (ui/hero-select), không vẽ xã
// DU là các hình nhân vật đầy đủ: DU[0] là mình, còn lại dành cho những người đứng gần nhất.
import * as T from 'three';
import {ANH_HUNG} from '../data/heroes.js';
import {TAM} from './town-center.js';
import {goiCho} from '../network/protocol.js';
import {banDoLon} from './big-map.js';
import {chonTuong} from '../ui/hero-select/index.js';
import {vungXa} from './region/index.js';
import {vatCuoi} from './riding.js';
import {choDi} from './walkable.js';
import {dieuKhien} from './controls.js';
import {tenNoi} from './place-names.js';
import {nhipDi} from './walk-step.js';
import {veXa} from './draw.js';
import {truongTrongDiaChi} from './region/schools.js';
import {bongChat} from './speech.js';

const CAO_CHAO = 70; // độ cao lúc mới mở toàn cảnh

export function xa(game, {noi}) {
  const {$, me, P, huong, D, gy, rN, scene, cam, DP, R, HET, nhan} = game;
  const DU = [...game.RC], tuong = chonTuong(game);
  const vung = game.vung ? vungXa(game.vung, {scene, DP, D, gy, HET, R, ghep: game.ghep, thacMay: game.thacMay}) : null, VV = vung?.V;
  game.nhinXa = vung && ((x, z, cao) => {
    const d = vung.nhinXa(x, z, cao);
    if (game.DGC)
      game.DGC.xaDat = d;
  });
  const than = document.body, V = () => new T.Vector3();
  const gocGan = x => Math.atan2(Math.sin(x), Math.cos(x));
  const {nen, vuong, trong, dau, cuoi, veNho} = choDi(game, {VV});
  // ---- trạng thái
  const o = {kieu: '', dung: false};
  const vt = {x: 0, y: 0, z: 0, huong: 0, toc: 0, h: 0, vh: 0, di: 0, dat: false, bay: 0, bayToi: 0, cuoi: false, chieu: 0};
  const quay = {yaw: 0, pitch: .3, xa: 5.2, xaThat: 5.2, tu: 0};
  const cao = {x: 0, z: 0, yaw: 0, pitch: .85, cao: CAO_CHAO, yen: 0};
  const mat = {e: V(), l: V(), moi: true, bong: ''}; // bong: ô đang được đổ bóng
  const nguoi = new Map(); // id → {id, ten, anh, x, y, z, ..., hinh}
  const vang = new Map(); // người vắng mặt: nhân vật đứng yên ở chỗ họ rời đi
  let ten = new Map(), idToi = 0;

  const datLai = r => Object.assign(r, {v: 0, vt: 0, h: 0, vh: 0, st: 0, inv: 0, toc: 0, xong: 0, ra: null, kh: 0, troi: 0, cham: 0, nhanh: 0, dangC: null, kieu: '', cotT: 0, gH: r.gH ?? 0, pha: 0});
  const giau = r => { r.o.g.visible = r.o.bong.visible = r.o.cot.visible = false; };

  // Chỗ đứng đầu tiên: chỗ lần trước rời đi, chưa có thì trên phố gần Ngã Ba
  const raCho = () => {
    if (vt.dat)
      return;
    vt.dat = true;
    const cu = game.choCu;
    if (cu && trong(cu.x, cu.z) && nen.cao(cu.x, cu.z) != null) {
      Object.assign(vt, {x: cu.x, z: cu.z, y: nen.cao(cu.x, cu.z), huong: cu.huong});
      const c = vuong(vt.x, vt.z) || nen.che(vt.x, vt.z) ? choDap() : null; // lần trước rời đi lúc đang bay
      if (c)
        Object.assign(vt, {x: c.x, z: c.z, y: nen.cao(c.x, c.z)});
    } else
      for (let i = 0; i < 40; i++) {
        const m = TAM - 42 - Math.random() * 5, p = P(m, (Math.random() - .5) * 5);
        if (vuong(p.x, p.z) && i < 39)
          continue;
        Object.assign(vt, {x: p.x, z: p.z, y: nen.cao(p.x, p.z) ?? p.y, huong: huong(m)});
        break;
      }
    quay.yaw = vt.huong;
  };

  // ---- cưỡi vật bay của anh hùng để đi nhanh
  const thu = vatCuoi(game);
  const danhDau = q => { q.chieu = q.cuoi || q.dap ? 128 : 0; };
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
  const doiCuoi = () => {
    if (!o.dung || o.khoa || o.xemBanDo || o.kieu != 'di')
      return;
    if (vt.cuoi) {
      const c = vt.bay > 2 || vuong(vt.x, vt.z) ? choDap() : vt;
      if (!c)
        return;
      vt.dap = c == vt ? null : c;
      if (!vt.dap) { // đang sát đất: bước xuống luôn
        vt.h = vt.bay;
        vt.bay = 0;
      }
    } else {
      vt.dap = null;
      vt.bay = Math.max(vt.bay, vt.h); // đang nhảy mà bấm thì cưỡi luôn từ độ cao đó
      vt.h = vt.vh = 0;
    }
    vt.bayToi = 0;
    vt.cuoi = !vt.cuoi;
    if (vt.dap)
      vt.toc = 0;
    thu.cuoi(vt, me.anh, vt.cuoi || !!vt.dap);
    danhDau(vt);
    thu.tieng();
  };
  thu.khiBam(doiCuoi);

  const {phim, can, dk, dichCao, thaHet} = dieuKhien(game, {o, doiCuoi, cao, VV, quay, gocGan, dau, cuoi});
  const {hienNoi, baoNoi, moc, quenNoi} = tenNoi(game, {VV, vt, nen});
  const {buocDi} = nhipDi(game, {phim, can, o, quay, vt, gocGan, dk, vuong, trong, hienNoi, nen, thu, danhDau, baoNoi});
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

  // đang xem bản đồ: cho máy chủ biết đang nhìn chỗ nào, để nhận đúng nhân vật đứng quanh đó
  const guiNhin = () => {
    const s = [cao.x, cao.z].map(q => Math.round(q / 20)).join();
    if (game.tg - guiLuc < 1 || s == guiCu || !noi.dangNoi)
      return;
    guiLuc = game.tg;
    guiCu = s;
    noi.gui({k: 'nhin', x: cao.x, z: cao.z});
  };

  o.tick = dt => {
    if (o.kieu == 'di') {
      buocDi(dt);
      guiCho();
    } else if (o.kieu == 'soi')
      guiCho();
    if (o.kieu == 'cao') {
      guiNhin();
      const x = (phim.d ? 1 : 0) - (phim.a ? 1 : 0), y = (phim.w ? 1 : 0) - (phim.s ? 1 : 0), k = cao.cao * .9 * dt;
      cao.yaw += ((phim.q ? 1 : 0) - (phim.e ? 1 : 0)) * dt;
      if (x || y) {
        dichCao((-x * Math.cos(cao.yaw) + y * Math.sin(cao.yaw)) * k, (x * Math.sin(cao.yaw) + y * Math.cos(cao.yaw)) * k);
        cao.yen = 0;
      }
      cao.yen += dt;
    }
    if (o.kieu == 'cao' && cao.yen > 12)
      cao.yaw += dt * .05;
  };

  const {SUONG: suong, soXa} = veXa(game, {gocGan, thu, nguoi, vang, DU, datLai, giau, V, o, tuong, vt, cao, nen, danhDau, vung, mat, quay, moc, veNho, noi: VV?.noi});
  const bong = bongChat(game, {o, vt, nguoi, vang});
  o.nghe = q => bong.noi(q, q.id == idToi);
  const veXong = o.ve;
  o.ve = dt => {
    veXong(dt);
    bong.ve(dt);
  };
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
    khiMo: co => { o.xemBanDo = co; window.TK?.dang({an: co}); thaHet(); }
  });
  if (lon)
    $('xa-bd').onclick = $('xa-nho').onclick = () => {
      $('xa-bd').blur();
      o.kieu == 'di' ? lon.mo(vt.x, -vt.z) : lon.mo(cao.x, -cao.z);
    };

  // ---- bật, tắt, đổi cách nhìn
  o.mo = kieu => {
    if (!o.dung) {
      o.dung = true;
      than.dataset.p = 'xa';
      for (const r of DU) {
        datLai(r);
        giau(r);
      }
      mat.moi = true;
      mat.bong = '';
    }
    if (kieu == o.kieu)
      return;
    const cu = o.kieu;
    o.kieu = kieu;
    than.dataset.xa = kieu;
    thaHet();
    guiCu = '';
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
    if (kieu == 'cao') {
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
  // ---- dữ liệu từ máy chủ
  // d: danh sách đầy đủ; them, bot: chỉ phần thay đổi so với lần trước
  o.nhanTen = (id, {d, them = d, bot = []}) => {
    idToi = id;
    if (d)
      ten = new Map();
    for (const [i, t, a] of them)
      ten.set(i, {ten: t, anh: ANH_HUNG.find(q => q.id == a) || ANH_HUNG[0]});
    for (const i of bot)
      ten.delete(i);
    for (const [i, q] of nguoi)
      if (!ten.has(i)) {
        nguoi.delete(i);
        thu.quen(q);
        if (q.hinh)
          giau(q.hinh);
      } else
        Object.assign(q, ten.get(i));
    o.dong = ten.size;
  };
  const boVang = i => {
    const q = vang.get(i);
    if (!q)
      return;
    vang.delete(i);
    thu.quen(q);
    if (q.hinh)
      giau(q.hinh);
  };
  // L: [[id, tên, anh hùng, x, y, z, hướng một byte]], những người vắng mặt đứng quanh đây
  o.nhanVang = L => {
    const co = new Set(L.map(q => q[0]));
    for (const i of [...vang.keys()])
      if (!co.has(i))
        boVang(i);
    for (const [id, t, a, x, y, z, h] of L) {
      const moi = {ten: t, anh: ANH_HUNG.find(q => q.id == a) || ANH_HUNG[0], x, y: nen.cao(x, z) ?? y, z, huong: h / 255 * 2 * Math.PI};
      Object.assign(moi, {dx: x, dy: moi.y, dz: z});
      vang.has(id) ? Object.assign(vang.get(id), moi) : vang.set(id, {id, vang: true, toc: 0, chieu: 0, di: 0, hinh: null, ...moi});
    }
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
      thu.quen(q);
      if (q.hinh)
        giau(q.hinh);
    }
    nguoi.clear();
    for (const i of [...vang.keys()])
      boVang(i);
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
    const cho = noi?.dung || noi?.dungO;
    if (cho && trong(cho[0], -cho[1]) && !vuong(cho[0], -cho[1])) {
      const [a, b, c, d] = cho;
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
    quenNoi();
    return true;
  };
  // chỗ sẽ thấy đầu tiên, để nạp trước khu quanh đó
  o.choDau = () => {
    const truong = truongTrongDiaChi();
    if (truong && o.toi(truong.x, -truong.y) || window.TK?.q) {
      raCho();
      return new T.Vector3(vt.x, vt.y, vt.z);
    }
    return P(TAM, 0);
  };
  o.guiLai = () => { guiCu = ''; };
  o.dong = 0; // số người đang đi lại
  o.lamMoiBong = () => { mat.bong = ''; };
  o.veLai = () => { mat.moi = true; mat.bong = ''; };
  // DU, suong: đêm hội Tết (concert/) ẩn mọi người lúc xem và đổi sương theo ngày đêm
  Object.assign(o, {DU, suong, soXa, vung, vt, quay, cao, nen, nguoi, vang, khoa: false}); // khoa: đang mở bảng, không nhận phím đi lại
  return o;
}
