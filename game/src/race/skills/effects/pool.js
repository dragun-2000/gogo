// Kho hình chiêu: dựng khi cần, dùng xong cất lại cho lần sau. Chỉ vẽ vài chiêu ở mức đầy đủ,
// chiêu nào không tới lượt thì skill-visuals.js vẽ kiểu đơn giản. Để đông người cùng ra chiêu không giật:
//   chiêu của mình và chiêu nhắm vào mình luôn đủ hình; của người khác thì càng đông càng bớt hạt và bớt linh tượng
//   khung hình thật sự chậm lại thì bớt thêm một nấc, mượt lại thì trả về
import * as T from 'three';
import {SUC} from '../../../graphics/device.js';
import {ANH_HUNG, LOAI_CHIEU, soKieu} from '../../../data/heroes.js';
import {DAY, S} from './toolkit.js';
import {HINH} from './index.js';
import {KHI, tranh, raChieu, lucTrung, dangDinh, dangChay} from './aura.js';

export function khoChieu(game) {
  // Đường đua (bộ vẽ nhẹ): người dùng chốt ngày 01/01/2027 là hình chiêu phải đơn giản. Hình riêng chỉ còn vật cưỡi và lồng trói;
  // vùng trúng, người bị chậm thì vẽ bằng dấu dưới đất ở skill-visuals.js. Trận pháp, linh tượng, sóng, hạt phủ thêm đều bỏ.
  const GON = !!window.VE_NHE, coHinh = (c, phan) => !GON || phan == 'chay' || phan == 'dinh' && c.loai == 'giu';
  const {scene, P, W, huong, me, RC, R, HET} = game;
  const GAN = 48; // xa hơn chừng này thì hình đơn giản là đủ
  const TOI_DA = {nhe: [4, 3, 3][SUC], dep: [6, 4, 3][SUC]}; // chiêu của mình và chiêu nhắm vào mình luôn được xếp trước
  const NGUOI_KHAC = 3; // trong đó hình của người khác nhiều nhất bấy nhiêu
  const CHAM = [25, 19]; // mili giây mỗi khung: quá số đầu là đang giật, dưới số sau là đã mượt lại
  const PHONG = {giu: 1.25, cham: 1.15}; // hình trên người đang dính phóng to cho dễ thấy từ xa
  const ranh = new Map(); // loại hình → những cái đang rảnh
  const dung = new Map(); // khóa của đòn hoặc người → hình đang dùng
  const soDon = new Map(); // đòn → lúc tắt hẳn. Đòn xong rồi vẫn còn dư âm nửa giây
  let hang = []; // hình dựng sẵn lúc đếm ngược: [chiêu, phần]
  let choAnh = []; // tranh chưa chép lên card đồ họa
  let nong = []; // hình đang vẽ thử
  let doi = []; // hình chờ tải xong vật cưỡi rồi mới vẽ thử: thử lúc còn rỗng thì tới khi ra chiêu vẫn khựng

  const loaiHinh = (c, phan) => c.id + '/' + phan;
  const taoMoi = (c, phan) => {
    const k = c.kieu && soKieu(c.kieu, W), q = KHI[ANH_HUNG.find(a => a.chieu.includes(c)).id];
    const h = phan == 'ra' ? {G: new T.Group(), ve() {}} : HINH[c.id][phan](W * (k?.rong ?? 1), k?.dai, k?.bk, k?.tam);
    // lớp hình tu tiên phủ lên hình riêng của chiêu
    const phu = GON ? new T.Group() : phan == 'ra' ? raChieu(q, c.loai) : phan == 'don' ? lucTrung(q, c, k) : phan == 'dinh' ? dangDinh(q, c.loai) : dangChay(q);
    const goc = h.G, veGoc = h.ve;
    if (phan == 'dinh')
      goc.scale.setScalar(PHONG[c.loai]);
    if (c.kieu == 'bay' && phan == 'don')
      goc.scale.x = k.dai / k.bk * .85;
    h.G = new T.Group();
    h.G.add(goc, phu);
    h.ve = (...o) => {
      veGoc(...o);
      phu.userData.ve?.(...o);
    };
    h.loai = loaiHinh(c, phan);
    h.G.visible = false;
    h.G.rotation.order = 'YXZ';
    scene.add(h.G);
    return h;
  };
  const lay = (c, phan) => {
    const i = doi.findIndex(h => h.loai == loaiHinh(c, phan));
    return ranh.get(loaiHinh(c, phan))?.pop() ?? (i < 0 ? taoMoi(c, phan) : doi.splice(i, 1)[0]);
  };
  const dangTai = h => {
    let co = false;
    h.G.traverse(e => { co ||= e.userData.cho === true; });
    return co;
  };
  const cat = h => {
    h.G.visible = false;
    h.A = null;
    ranh.has(h.loai) ? ranh.get(h.loai).push(h) : ranh.set(h.loai, [h]);
  };

  // Dựng trước hình của các anh hùng trong trận, mỗi khung một cái, để lúc ra chiêu không bị khựng
  const dungSan = () => {
    const co = new Set();
    const can = (c, phan, n = 1) => {
      for (let i = ranh.get(loaiHinh(c, phan))?.length ?? 0; i < n; i++)
        hang.push([c, phan]);
    };
    hang = [];
    soDon.clear(); // đòn của trận trước
    for (const r of RC)
      if (r.anh && !co.has(r.anh)) {
        co.add(r.anh);
        for (const c of r.anh.chieu)
          for (const phan in HINH[c.id])
            if (['don', 'dinh', 'chay'].includes(phan) && coHinh(c, phan))
              can(c, phan, phan == 'dinh' && c.loai == 'cham' ? 3 : 1); // làm chậm trúng nhiều người một lúc
        if (GON)
          continue;
        for (const k of [KHI[r.anh.id].anh, KHI[r.anh.id].giu, 'no', 'khoi', 'chem'])
          k && choAnh.push(tranh(k)); // nạp sẵn linh thú, kẻo chiêu đầu tiên chưa kịp hiện
        for (const c of r.anh.chieu)
          can(c, 'ra');
      }
  };
  const dungMotCai = () => {
    const x = hang.shift(), i = x ? -1 : doi.findIndex(h => !dangTai(h));
    if (!x && i < 0)
      return;
    const h = x ? taoMoi(...x) : doi.splice(i, 1)[0], L = [];
    if (x && dangTai(h)) {
      doi.push(h);
      return;
    }
    h.G.traverse(e => {
      const g = e.geometry;
      L.push([e, e.visible, e.frustumCulled, g?.isInstancedBufferGeometry ? g.instanceCount : null]);
      e.visible = true;
      e.frustumCulled = false;
      if (g?.isInstancedBufferGeometry)
        g.instanceCount = 1;
    });
    h.G.position.copy(P(me.m, me.t, 0));
    h.G.scale.setScalar(1e-4);
    nong.push([h, L]);
    if (GON && !x && game.pha == 'dem')
      R.shadowMap.needsUpdate = true; // mã tô bóng của vật cưỡi cũng phải có sẵn
  };
  // Hình mới được vẽ thật một khung, nhỏ tới mức không thấy, để card đồ họa có sẵn mã tô, lưới và ảnh.
  // Chỉ gọi R.compile thì không đủ: nó làm mã cho màn hình, còn mức Vừa và Đẹp vẽ vào tấm đệm (post-processing.js).
  const thoiNong = () => {
    for (const [h, L] of nong) {
      for (const [e, v, f, n] of L) {
        e.visible = v;
        e.frustumCulled = f;
        if (n != null)
          e.geometry.instanceCount = n;
      }
      h.G.scale.setScalar(1);
      cat(h);
    }
    nong = [];
    choAnh = choAnh.filter(t => {
      if (t.image)
        R.initTexture(t);
      return !t.image;
    });
  };

  // Đặt nhóm hình lên đường: x chạy tới, nghiêng theo dốc
  const datCho = (G, m, t, h = 0) => {
    G.position.copy(P(m, t, h - .06));
    G.rotation.y = huong(m) - Math.PI / 2;
    G.rotation.z = Math.atan2(P(m + 1.5, t).y - P(m - 1.5, t).y, 3);
  };

  const chuChieu = r => ANH_HUNG.find(a => a.sang == r.mauDinh);
  const sauLung = m => m < me.m - 1.7 && m > me.m - 8; // chắn ngay trước máy quay

  // Những hình người này đang mang: [khóa, chiêu, phần, giây thứ mấy, độ rõ]
  const hinhNguoi = r => {
    const L = [], a = chuChieu(r), t = game.tDua;
    const them = (het, giay, c, phan) => {
      const x = giay - (het - t);
      if (het > t && c)
        L.push([phan, c, phan, Math.max(0, x), 1 - S(x, giay - .3, giay)]);
    };
    if (r.troi > t)
      them(r.troi, LOAI_CHIEU.giu.giay, a?.chieu.find(c => c.loai == 'giu'), 'dinh');
    else
      them(r.cham, LOAI_CHIEU.cham.giay, a?.chieu.find(c => c.loai == 'cham'), 'dinh');
    if (r.st <= 0)
      them(r.nhanh, LOAI_CHIEU.nhanh.giay, r.anh.chieu.find(c => c.loai == 'nhanh'), 'chay');
    return L;
  };

  let luc = 0, tb = 16, giat = false;
  const doMuot = () => {
    const nay = performance.now(), dt = nay - luc;
    luc = nay;
    if (dt > 200) // vừa quay lại trang hoặc vừa dừng
      return;
    tb += (dt - tb) * .06;
    giat = tb > CHAM[giat ? 1 : 0];
  };

  // Trả về tập khóa đã được vẽ đầy đủ
  const veRieng = () => {
    const da = new Set(), t = game.tDua;
    let ds = [];
    doMuot();
    // đang đếm ngược thì làm dồn cho xong, để vào đua máy chậm không phải vừa chạy vừa dựng hình
    const tu = performance.now();
    thoiNong();
    do dungMotCai(); while (hang.length && game.pha == 'dem' && performance.now() - tu < 70);
    for (const r of RC)
      r.nangY = 0, r.dangC = '';
    if (game.pha != 'menu') {
      for (const e of game.DON_CHIEU)
        soDon.set(e, e.t0 + (e.no ?? e.het) + .5);
      const dong = soDon.size > 2; // nhiều chiêu cùng lúc: linh tượng của người khác chỉ thêm rối và nặng
      for (const [e, het] of soDon) {
        const m = e.kieu == 'duoi' ? e.q.m : e.kieu == 'mua' ? (e.a + e.b) / 2 : e.m ?? e.r.m;
        if (t > het || t < e.t0 - .5) {
          soDon.delete(e);
          continue;
        }
        const tRa = t - e.t0;
        if (tRa < 1.35 && !(e.r != me && (sauLung(e.r.m) || e.r.m < me.m - 8 || HET.nhe || dong || giat)))
          ds.push({khoa: 'ra' + e.r.i, c: e.c, phan: 'ra', xa: Math.abs(e.r.m - me.m) - (e.r == me ? 150 : 0), ve(h) {
            datCho(h.G, e.r.m, e.r.t);
            h.G.scale.setScalar(e.r == me ? 1 : .7);
            h.ve(tRa);
          }});
        const nua = {duoi: 2, vong: e.k.tam, mua: e.k.dai / 2, bay: e.k.dai}[e.kieu];
        if (sauLung(m) && e.kieu != 'mua' || m + nua < me.m - 8) // sát máy quay, hoặc nằm hẳn sau máy quay
          continue;
        const cuaMe = e.r == me || e.q == me;
        ds.push({khoa: e, c: e.c, phan: 'don', xa: Math.abs(m - me.m) - (cuaMe ? 99 : 0), ve(h) {
          const x = t - e.t0;
          datCho(h.G, m, e.kieu == 'duoi' ? e.q.t : e.kieu == 'mua' ? 0 : e.t ?? e.r.t);
          let v;
          if (e.kieu == 'duoi') {
            // chưa phóng thì theo tay người ra chiêu, phóng rồi thì giữ nguyên chỗ phóng
            if (x < e.k.bao || !h.A)
              h.A = P(e.r.m, e.r.t, 1.1);
            h.G.updateMatrixWorld(true);
            const A = h.G.worldToLocal(h.A.clone());
            v = {A, D: A.length()};
          }
          h.ve(x, e, v);
        }});
      }
      for (const r of RC) {
        if (r.xong || sauLung(r.m) && r != me || r.m < me.m - 8)
          continue;
        for (const [k, c, phan, x, ro] of hinhNguoi(r)) {
          if (phan == 'chay' && r == me && x < 1.35)
            ds.push({khoa: 'ra' + r.i, c, phan: 'ra', xa: -120, ve(h) {
              datCho(h.G, r.m, r.t);
              h.G.scale.setScalar(1);
              h.ve(x);
            }});
          ds.push({khoa: r.i + k, r, c, phan, xa: Math.abs(r.m - me.m) - (r == me ? 200 : 0), ve(h) {
            datCho(h.G, r.m, r.t, r.h);
            h.ve(x, ro, r);
            const H = HINH[c.id];
            if (phan == 'chay') {
              r.nangY = H.nhac?.(x, ro) ?? 0;
              r.dangC = ro > .5 ? H.dang ?? '' : '';
            } else if (H.nhacDich)
              r.nangY = Math.max(r.nangY, H.nhacDich(x, ro));
          }});
        }
      }
    }
    if (GON)
      ds = ds.filter(d => coHinh(d.c, d.phan));
    ds.sort((a, b) => a.xa - b.xa);
    const co = new Set(); // một người ra chiêu có thể sinh hai vùng nhưng chỉ một trận pháp dưới chân
    ds = ds.filter(d => d.xa < GAN && !co.has(d.khoa) && co.add(d.khoa));
    const cuaKhac = ds.filter(d => d.xa >= 0), canh = Math.max(0, Math.min(NGUOI_KHAC - giat, (HET.nhe ? TOI_DA.nhe : TOI_DA.dep) - giat - (ds.length - cuaKhac.length)));
    const ve = ds.slice(0, ds.length - cuaKhac.length + canh), day = (cuaKhac.length > 2 ? .4 : .7) * (giat ? .6 : 1);
    const con = new Set(ve.map(d => d.khoa));
    for (const [khoa, h] of dung)
      if (!con.has(khoa)) {
        cat(h);
        dung.delete(khoa);
      }
    for (const d of ve) {
      let h = dung.get(d.khoa);
      if (h && h.loai != loaiHinh(d.c, d.phan)) {
        cat(h);
        h = null;
      }
      if (!h)
        dung.set(d.khoa, h = lay(d.c, d.phan));
      h.G.visible = true;
      DAY.v = GON ? d.xa < 0 ? .5 : .3 : d.xa < 0 ? giat ? .6 : 1 : day;
      d.ve(h);
      da.add(d.khoa);
    }
    DAY.v = 1; // xã và sân khấu chọn tướng dùng chung các hình này
    return da;
  };

  Object.assign(game, {layHinh: lay, catHinh: cat}); // xã mượn hình chiêu ở đây (village/skills.js)
  return {veRieng, dungSan};
}
