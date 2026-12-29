// Kho hình chiêu: dựng khi cần, dùng xong cất lại cho lần sau. Chỉ vẽ vài chiêu gần nhất ở mức đầy đủ,
// chiêu nào không tới lượt thì skill-visuals.js vẽ kiểu đơn giản.
import * as T from 'three';
import {ANH_HUNG, KIEU, LOAI_CHIEU} from '../../../data/heroes.js';
import {S} from './toolkit.js';
import {HINH} from './index.js';
import {KHI, tranh, raChieu, lucTrung, dangDinh, dangChay} from './aura.js';

export function khoChieu(game) {
  const {scene, P, W, huong, me, RC, R, cam, HET} = game;
  const GAN = 48; // xa hơn chừng này thì hình đơn giản là đủ
  const TOI_DA = {nhe: 5, dep: 9};
  const PHONG = {giu: 1.25, cham: 1.15}; // hình trên người đang dính phóng to cho dễ thấy từ xa
  const ranh = new Map(); // loại hình → những cái đang rảnh
  const dung = new Map(); // khóa của đòn hoặc người → hình đang dùng
  const soDon = new Map(); // đòn → lúc tắt hẳn. Đòn xong rồi vẫn còn dư âm nửa giây
  let hang = []; // hình dựng sẵn lúc đếm ngược

  const loaiHinh = (c, phan) => c.id + '/' + phan;
  const taoMoi = (c, phan) => {
    const k = KIEU[c.kieu], q = KHI[ANH_HUNG.find(a => a.chieu.includes(c)).id];
    const h = phan == 'ra' ? {G: new T.Group(), ve() {}} : HINH[c.id][phan](W * (k?.rong ?? 1), k?.dai, k?.bk, k?.tam);
    // lớp hình tu tiên phủ lên hình riêng của chiêu
    const phu = phan == 'ra' ? raChieu(q, c.loai) : phan == 'don' ? lucTrung(q, c, k) : phan == 'dinh' ? dangDinh(q, c.loai) : dangChay(q);
    const goc = h.G, veGoc = h.ve;
    if (phan == 'dinh')
      goc.scale.setScalar(PHONG[c.loai]);
    if (c.kieu == 'bay' && phan == 'don')
      goc.scale.x = k.dai / k.bk * .85;
    h.G = new T.Group();
    h.G.add(goc, phu);
    h.ve = (...o) => {
      veGoc(...o);
      phu.userData.ve(...o);
    };
    h.loai = loaiHinh(c, phan);
    h.G.visible = false;
    h.G.rotation.order = 'YXZ';
    scene.add(h.G);
    return h;
  };
  const lay = (c, phan) => ranh.get(loaiHinh(c, phan))?.pop() ?? taoMoi(c, phan);
  const cat = h => {
    h.G.visible = false;
    h.A = null;
    ranh.has(h.loai) ? ranh.get(h.loai).push(h) : ranh.set(h.loai, [h]);
  };

  // Dựng trước hình của các anh hùng trong trận, mỗi khung một cái, để lúc ra chiêu không bị khựng
  const dungSan = () => {
    const co = new Set();
    hang = [];
    soDon.clear(); // đòn của trận trước
    for (const r of RC)
      if (r.anh && !co.has(r.anh)) {
        co.add(r.anh);
        for (const c of r.anh.chieu)
          for (const phan in HINH[c.id])
            if (['don', 'dinh', 'chay'].includes(phan) && !ranh.has(loaiHinh(c, phan)))
              hang.push([c, phan]);
        tranh(KHI[r.anh.id].anh); // nạp sẵn linh thú, kẻo chiêu đầu tiên chưa kịp hiện
        for (const c of r.anh.chieu)
          if (!ranh.has(loaiHinh(c, 'ra')))
            hang.push([c, 'ra']);
      }
  };
  const dungMotCai = () => {
    const x = hang.shift();
    if (!x || ranh.has(loaiHinh(...x)))
      return;
    const h = taoMoi(...x);
    h.G.visible = true;
    R.compile(h.G, cam, scene);
    cat(h);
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

  // Trời sầm lại một nhịp khi mình ra chiêu hoặc sắp trúng chiêu, để ánh sáng của chiêu nổi lên giữa ban ngày.
  // Vẽ sau cảnh và trước mọi hiệu ứng nên không làm tối chính hiệu ứng.
  const mang = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: {o: {value: 0}, c: {value: new T.Vector3()}},
    vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'varying vec2 u;uniform float o;uniform vec3 c;void main(){gl_FragColor=vec4(c*.25,o*(.62+.38*smoothstep(.2,1.3,length(u))));}'
  }));
  mang.frustumCulled = false;
  mang.renderOrder = 2;
  scene.add(mang);
  const phuToi = () => {
    let o = 0;
    const them = (x, r, manh) => {
      const k = manh * S(x, 0, .18) * (1 - S(x, .75, 1.35));
      if (k > o) {
        o = k;
        mang.material.uniforms.c.value.set(...KHI[r.anh.id].sam);
      }
    };
    if (game.pha == 'chay' || game.pha == 'xong') {
      for (const e of soDon.keys())
        if (e.r == me || e.q == me)
          them(game.tDua - e.t0, e.r, .22);
      if (me.nhanh > game.tDua)
        them(LOAI_CHIEU.nhanh.giay - (me.nhanh - game.tDua), me, .12);
    }
    mang.visible = o > .01;
    mang.material.uniforms.o.value = o;
  };

  // Trả về tập khóa đã được vẽ đầy đủ
  const veRieng = () => {
    const da = new Set(), ds = [], t = game.tDua;
    dungMotCai();
    for (const r of RC)
      r.nangY = 0, r.dangC = '';
    if (game.pha != 'menu') {
      for (const e of game.DON_CHIEU)
        soDon.set(e, e.t0 + (e.no ?? e.het) + .5);
      for (const [e, het] of soDon) {
        const m = e.kieu == 'duoi' ? e.q.m : e.kieu == 'mua' ? (e.a + e.b) / 2 : e.m ?? e.r.m;
        if (t > het || t < e.t0 - .5) {
          soDon.delete(e);
          continue;
        }
        const tRa = t - e.t0;
        if (tRa < 1.35 && !(e.r != me && (sauLung(e.r.m) || HET.nhe)))
          ds.push({khoa: 'ra' + e.r.i, c: e.c, phan: 'ra', xa: Math.abs(e.r.m - me.m) - (e.r == me ? 150 : 0), ve(h) {
            datCho(h.G, e.r.m, e.r.t);
            h.G.scale.setScalar(e.r == me ? 1 : .7);
            h.ve(tRa);
          }});
        if (sauLung(m))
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
    phuToi();
    ds.sort((a, b) => a.xa - b.xa);
    const ve = ds.slice(0, HET.nhe ? TOI_DA.nhe : TOI_DA.dep).filter(d => d.xa < GAN);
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
      d.ve(h);
      da.add(d.khoa);
    }
    return da;
  };

  Object.assign(game, {layHinh: lay, catHinh: cat}); // xã mượn hình chiêu ở đây (village/skills.js)
  return {veRieng, dungSan};
}
