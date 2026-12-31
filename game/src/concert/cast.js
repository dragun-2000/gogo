// Dàn nghệ sĩ của đêm hội: Cô Xuân hát chính, vũ đoàn, đội trống, đôi lân, Ông Địa và linh vật Dê Mùi.
// Ai đứng đâu, làm động tác gì đều suy ra từ chỗ đang diễn trong chương trình, nên mọi máy cùng thấy một màn.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {D, dangMoi, em, kep, NgheSi} from './dancer.js';
import {conLan, deMui, DO} from './decor.js';
import {SAN} from './stage.js';

const {sin, cos, PI, abs, max, min, floor} = Math, TAU = PI * 2;
export const Y = SAN.cao - .05, SO_MUA = [8, 6, 6][SUC];
const CAU = [0, -9.4], TRON = [0, .1];

// Đổi sắc áo mà giữ nguyên da, tóc: xoay màu quanh trục xám
// toc: khán giả được dựng rõ khi lại gần thì đổi cả độ sáng áo và màu tóc cho khớp với hình nhỏ của họ
export function doiAo(m, goc, toc) {
  const c = m.clone(), cu = m.onBeforeCompile, u = {value: goc}, khoa = m.customProgramCacheKey();
  c.onBeforeCompile = (s, r) => {
    cu(s, r);
    s.uniforms.uAo = u;
    if (toc) { s.uniforms.uToc = toc; s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif(vLoai<.5)diffuseColor.rgb*=uToc.w;else if(vLoai>1.5&&vLoai<2.5)diffuseColor.rgb*=uToc.rgb;').replace('#include <common>', '#include <common>\nuniform vec4 uToc;'); }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uAo;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nif(vLoai<.5){vec3 q=diffuseColor.rgb,x=vec3(.57735);float a=cos(uAo),b=sin(uAo);diffuseColor.rgb=max(vec3(0.),q*a+cross(x,q)*b+x*dot(x,q)*(1.-a));}');
  };
  c.customProgramCacheKey = () => khoa + 'ao' + !!toc;
  c.ao = u;
  return c;
}

// ---- đội hình của vũ đoàn: người thứ i trong N, p phách → [x, z]
const DOI_HINH = {
  hang: (i, N) => { const h = i - (N - 1) / 2; return [h * 12.4 / N, -10.9 - abs(h) * .22]; },
  haihang: (i, N) => { const h = i - (N - 1) / 2; return [h * 11.5 / N, i % 2 ? -12.9 : -10.5]; },
  chuV: (i, N) => { const h = i - (N - 1) / 2; return [h * 12.6 / N, -10 - abs(h) * .8]; },
  canh: (i, N) => { const s = i < N / 2 ? -1 : 1, j = i % (N / 2); return [s * (2.4 + j * 1.25), -9.7 - j * .85]; },
  vong: (i, N, p) => { const a = i / N * TAU + p * PI / 16; return [sin(a) * 3.3, -12 + cos(a) * 2.3]; },
  bang: (i, N) => { const s = i % 2 ? 1 : -1, j = i >> 1; return [s * .86, -7.6 + j * 11.6 / N]; },
  tron: (i, N, p) => { const a = i / N * TAU + p * PI / 16; return [sin(a) * 1.95, cos(a) * 1.95]; },
  trong: (i, N) => i < N - 3 ? [(i - (N - 4) / 2) * (N > 6 ? 2.75 : 4), -14.05] : [(i - N + 2) * 2.7, SAN.z0 + 1.68]
};
// [đội hình, các động tác thay nhau mỗi hai ô]; ca: [chỗ, động tác] của người hát; de: chỗ của Dê Mùi
const VO = {
  trong: {mo: {m: ['trong', 'gotrong']}, dien: {m: ['trong', 'gotrong']}, lang: {m: ['trong', 'gotrong']}, dan: {m: ['trong', 'gotrong']}, cao: {m: ['trong', 'gotrong']}},
  ngo: {
    dao: {m: ['canh', 'chitroi', 'xoaytay'], ca: ['giua', 'vaytay']}, dan: {m: ['haihang', 'xoaytay', 'xoaynguoi'], ca: ['tron', 'vaytay']},
    loi: {m: ['chuV', 'nhun', 'buocngang', 'chitroi', 'buocngang'], ca: ['giua', 'hat']}, diep: {m: ['bang', 'vaytay', 'chitroi'], ca: ['tron', 'hatcao']},
    cao: {m: ['bang', 'nhaycao', 'xoaytay', 'nhaycao', 'dachan'], ca: ['tron', 'nhaycao']}, cao2: {m: ['tron', 'nhaycao', 'vaytay', 'chitroi', 'vaytay'], ca: ['tron', 'hatcao']}, ket: {m: ['hang', 'xoaynguoi', 'vaytay'], ca: ['giua', 'vaytay']}
  },
  dao: {
    mo: {m: ['vong', 'nangnon'], ca: ['giua', 'dung']}, loi: {m: ['canh', 'mualua', 'mualua', 'nangnon', 'nangnon'], ca: ['giua', 'hat']},
    diep: {m: ['tron', 'nangnon', 'nangnon', 'mualua', 'mualua'], ca: ['tron', 'hatcao']}, cao: {m: ['bang', 'nangnon', 'mualua', 'xoaynguoi'], ca: ['tron', 'mualua']}, ket: {m: ['hang', 'mualua', 'nangnon'], ca: ['giua', 'mualua']}
  },
  banh: {
    dao: {m: ['haihang', 'dachan', 'chitroi'], de: 'giua'}, loi: {m: ['chuV', 'xoaytay', 'buocngang', 'chitroi', 'nhun'], de: 'giua'}, dan: {m: ['vong', 'buocngang', 'xoaytay'], de: 'giua'},
    cao: {m: ['hang', 'nhaycao', 'dachan', 'nhaycao', 'xoaynguoi'], de: 'giua'}, lang: {m: ['canh', 'vaytay', 'mualua'], de: 'tron'}, cao2: {m: ['bang', 'nhaycao', 'chitroi', 'nhaycao', 'vaytay'], de: 'tron'}
  },
  giaothua: {
    no: {m: ['hang', 'nhaycao', 'vaytay'], ca: ['giua', 'vaytay'], de: 'ben'}, loi: {m: ['canh', 'buocngang', 'nhun', 'chitroi', 'buocngang'], ca: ['giua', 'hat'], de: 'ben'},
    diep: {m: ['bang', 'vaytay', 'nhaycao'], ca: ['tron', 'hatcao'], de: 'ben'}, dan: {m: ['haihang', 'xoaynguoi', 'dachan'], ca: ['tron', 'vaytay'], de: 'giua'},
    cao: {m: ['tron', 'nhaycao', 'vaytay', 'chitroi', 'nhaycao'], ca: ['tron', 'hatcao'], de: 'giua'}, ket: {m: ['hang', 'nhaycao', 'vaytay', 'nhaycao', 'vaytay'], ca: ['giua', 'hatcao'], de: 'ben'}
  }
};
const AO = {trong: 0, ngo: 0, dao: 3.4, banh: 1.9, giaothua: 0}; // áo vũ đoàn xoay màu theo bài

// kho: {'xanh-nam', 'xanh-nu', 'do-nam', 'do-nu'} đã nạp
export function danDienVien(cha, kho) {
  const nguoi = [], v0 = new T.Vector3(), v1 = new T.Vector3();
  // x, z: đang đứng; vx, vz; yaw; vai: 'ca' | 'mua' | 'trong' | 'dia'
  const goi = (vai, ten, goc = 0, i = 0) => {
    const m = doiAo(kho[ten].m, goc), h = new NgheSi(kho[ten], m), r = {vai, i, h, m, ten, nu: /nu/.test(ten), x: 0, z: -17.6, v: 0, yaw: 0, do: {}, goc, hien: 1};
    cha.add(h.root);
    nguoi.push(r);
    return r;
  };
  const deo = (r, k, xuong, g) => { r.do[k] = r.h.gan(xuong, g); return g; };

  // ---- Cô Xuân
  const ca = goi('ca', 'do-nu', 0);
  deo(ca, 'vay', 0, DO.vay('#ff4d86', '#ffe3ea', '#ffd257', .43));
  deo(ca, 'khan', 3, DO.vanh());
  const micro = new T.Group();
  micro.add(DO.micro());
  ca.h.than.add(micro);
  // ---- vũ đoàn: nam nữ xen kẽ
  const mua = Array.from({length: SO_MUA}, (_, i) => {
    const r = goi('mua', ['do-nu', 'xanh-nam', 'xanh-nu', 'do-nam'][i % 4], 0, i);
    if (r.nu) deo(r, 'vay', 0, DO.vay(i % 4 ? '#ffd34d' : '#ff6fa0', i % 4 ? '#ff7a3c' : '#fff0c9', '#fff3d0', .36));
    else deo(r, 'khan', 3, DO.khandong(i % 4 == 1 ? '#c3211a' : '#1f6fc4'));
    const non = new T.Group(), g = DO.nonla();
    g.position.y = -1.72;
    non.add(g);
    r.h.than.add(non);
    r.non = non;
    for (const [k, n] of [['dp', 11], ['dt', 7]]) { const d = DO.dui(); d.position.copy(r.h.d.heads[n]); d.rotation.x = 1.5; deo(r, k, n, d); }
    return r;
  });
  const tr = [0, 1].map(i => { const r = goi('trong', i ? 'do-nam' : 'xanh-nam', i ? 0 : 2.6, i); deo(r, 'khan', 3, DO.khandong('#c3211a')); for (const [k, n] of [['dp', 11], ['dt', 7]]) { const d = DO.dui(); d.position.copy(r.h.d.heads[n]); d.rotation.x = 1.5; deo(r, k, n, d); } r.x = (i ? 1 : -1) * 4.9; r.z = SAN.z0 + 2.85; return r; });
  const dia = goi('dia', 'do-nam', .5);
  deo(dia, 'mat', 3, DO.ongdia());
  const quat = DO.quat('#ff7a3c');
  quat.position.copy(dia.h.d.heads[11]);
  deo(dia, 'quat', 11, quat);
  // ---- trống: năm cái trên bục, thêm hàng trước cho bài mở màn
  const trong = [], hinhTrong = DO.trongcai();
  const datTrong = (x, z, y, truoc) => { const g = new T.Group(), e = truoc || trong.length ? new T.Mesh(hinhTrong.geometry, hinhTrong.material) : hinhTrong; e.position.y = .42 * .85; e.scale.setScalar(.85); g.add(e); g.position.set(x, y, z); cha.add(g); trong.push({g, e, truoc, x}); };
  for (const x of [-4.9, 4.9]) datTrong(x, SAN.z0 + 3.45 - .02, SAN.cao + .62);
  for (const x of [-2.7, 0, 2.7]) datTrong(x, SAN.z0 + 2.28, SAN.cao + 1.12);
  for (let i = 0; i < SO_MUA - 3; i++) datTrong(DOI_HINH.trong(i, SO_MUA)[0], -13.42, SAN.cao, true);
  // ---- lân, dê
  const lan = [conLan(), conLan('#ffb52a', '#e0301c', '#fffaf0')], de = deMui(), deNoc = deMui();
  lan.forEach(l => cha.add(l.g));
  de.g.scale.setScalar(.98);
  cha.add(de.g);
  Object.assign(de, {x: 6, z: -11.4, v: 0});
  deNoc.g.scale.setScalar(2.3);
  deNoc.g.position.set(0, 11.75, SAN.z1 - .1);
  cha.add(deNoc.g);

  // ---- miệng hát: một mảng tối nhỏ trước môi, mở theo từng tiếng của lời
  const mieng = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({color: '#7a1420', toneMapped: false}));
  const dau = kho['do-nu'].heads[3];
  mieng.position.set(0, 1.165, .335);
  deo(ca, 'mieng', 3, mieng);

  // trước đây đứng đâu, muốn tới đâu; đi trên băng thì phải đi lọt giữa hai mép
  const toi = (r, x, z, dt, nhanh = 2.1) => {
    if (dt > .5) { r.x = x; r.z = z; r.v = 0; return; }
    let a = x, b = z;
    const z1 = SAN.z1;
    if (r.z < z1 - .05 && z > z1) { if (abs(r.x) > .98) { a = kep(r.x, -.9, .9); b = max(r.z, z1 - .9); } else a = kep(x, -.86, .86); }
    else if (r.z > z1 - .05 && z < z1) { a = kep(x, -.86, .86); b = z1 - .4; }
    else if (r.z > z1 && r.z < -2) a = kep(x, -.86, .86);
    const dx = a - r.x, dz = b - r.z, l = Math.hypot(dx, dz), v = min(nhanh, l * 5);
    r.v += (v - r.v) * min(1, dt * 8);
    if (l > .002) { const s = min(l, r.v * dt); r.x += dx / l * s; r.z += dz / l * s; }
  };
  const cua = r => [(r.i % 2 || r.vai == 'ca' ? 1 : -1) * 7, -17.4]; // ra vào sau màn LED
  const q0 = new T.Quaternion(), q1 = new T.Quaternion(), e0 = new T.Euler();
  let bi = -1, aoCu = '';

  /* o: dangO(...) của khung này. sac: màu và độ sáng đèn chiếu vào người */
  function ve(o, dt, sac) {
    const {bai, k, p, t} = o, B = bai.id, doan = o.doan, nghi = k == 'nghi', dem = k == 'dem';
    if (o.i != bi) { if (bi >= 0 && dt < .5 && !nghi) dt = 1; bi = o.i; }
    const lanHai = doan && bai.doan.findIndex(d => d.k == k) != bai.doan.indexOf(doan) && VO[B][k + 2] ? k + 2 : k;
    const V = VO[B][nghi || dem ? bai.doan[0].k : lanHai], pn = (nghi ? o.nghi : t) * 2; // phách giả lúc chưa có nhạc
    const chao = nghi && o.nghi < 3.6 || doan && bai.soPhach - p < 6 && doan.k != 'lang';
    const P = nghi || dem ? pn : p, luc = nghi ? .3 : o.luc;
    const cuB = nghi ? o.truoc.id : B, doiCanh = nghi && o.nghi < 4; // bốn giây đầu còn chào ở đội hình cũ
    // màu áo đổi khi mọi người đã lùi
    const ao = doiCanh ? cuB : B;
    if (ao != aoCu) {
      aoCu = ao;
      for (const r of mua) { r.m.ao.value = r.goc + (r.nu ? 0 : AO[ao]); r.non.visible = ao == 'dao'; r.do.dp.visible = r.do.dt.visible = ao == 'trong'; if (r.do.vay) r.do.vay.visible = ao != 'trong' && ao != 'banh'; }
    }
    const w = v0;
    // ---- vũ đoàn
    const nua = max(0, floor(P / 8)), [hinh, ...dt_] = V.m;
    for (const r of mua) {
      const N = SO_MUA, lay = DOI_HINH[doiCanh ? 'hang' : hinh], goc = lay(r.i, N, P);
      const cho = doiCanh ? cuB == 'trong' ? DOI_HINH.trong(r.i, N) : goc : goc;
      toi(r, cho[0], cho[1], dt, 2.4);
      let ten = chao ? 'chao' : nghi ? 'dung' : dem ? 'vaytay' : dt_[nua % dt_.length];
      if (B == 'trong' && !doiCanh && !nghi) ten = 'gotrong';
      const tronNgoai = hinh == 'tron' && r.z > -2.2 && !doiCanh, yaw = tronNgoai ? Math.atan2(r.x, r.z) * .75 : hinh == 'bang' && r.z > SAN.z1 ? Math.sign(r.x) * .6 : -r.x * .03;
      r.yaw += (Math.atan2(sin(yaw - r.yaw), cos(yaw - r.yaw))) * min(1, dt * 6);
      const lech = ten == 'nangnon' || ten == 'mualua' ? r.i * .35 : ten == 'xoaynguoi' ? 0 : 0;
      r.h.mua(ten, chao ? kep(nghi ? o.nghi * 2 : (p - bai.soPhach + 6) * 1.1, 0, 7) : P + lech, r.i, dt, {di: r.v, sua: B == 'trong' && ten == 'gotrong' && k == 'mo' && o.o < 4 ? m => { if ((r.i + floor(p / 4)) % 2) { m[D.P + 1] = m[D.T + 1] = .6; } } : null});
      if (r.non.visible) { // nón: đội trên đầu, hay cầm múa
        const cam = ten == 'nangnon' ? 2 : ten == 'mualua' ? 1 : 0;
        r.h.root.updateMatrixWorld(true);
        const goc_ = r.h.than;
        if (cam) { r.h.bones[11].getWorldPosition(w); if (cam > 1) { r.h.bones[7].getWorldPosition(v1); w.add(v1).multiplyScalar(.5); } goc_.worldToLocal(w); w.z += .12; w.y += cam > 1 ? .06 : 0; q1.setFromEuler(e0.set(cam > 1 ? .5 : 1.15 + .4 * sin(P * PI * .25), 0, cam > 1 ? 0 : .5 * cos(P * PI * .25))); }
        else { r.h.bones[3].getWorldPosition(w); goc_.worldToLocal(w); r.h.bones[3].getWorldQuaternion(q1); goc_.getWorldQuaternion(q0); q1.premultiply(q0.invert()); w.add(v1.set(0, 1.72 - r.h.d.heads[3].y, 0).applyQuaternion(q1)); }
        const l = dt > .5 ? 1 : 1 - Math.exp(-dt * 9);
        r.non.position.lerp(w, l);
        r.non.quaternion.slerp(q1, l);
      }
    }
    // ---- Cô Xuân
    const coCa = !!V.ca && !doiCanh || doiCanh && !!VO[cuB][o.truoc.doan[0].k].ca, cC = V.ca && !doiCanh ? V.ca : ['giua', 'chao'], dich = coCa ? cC[0] == 'tron' ? TRON : CAU : cua(ca);
    toi(ca, dich[0], dich[1], dt, 1.9);
    let tenC = chao ? 'chao' : nghi ? 'dung' : dem ? 'vaytay' : cC[1];
    const cauHat = doan && bai.loi.find(c => p >= c.p0 - .5 && p < c.p1 + .3); // giữa hai đoạn vẫn cầm micro nếu còn câu
    if (!chao && cauHat && tenC == 'vaytay') tenC = 'hat';
    const yC = ca.z > -2.5 ? .55 * sin(P * PI / 16) : .22 * sin(P * PI / 16);
    ca.yaw += (yC - ca.yaw) * min(1, dt * 4);
    ca.h.mua(tenC, chao ? kep(nghi ? o.nghi * 2 : (p - bai.soPhach + 6) * 1.1, 0, 7) : P, 0, dt, {di: ca.v});
    let ha = 0;
    if (doan) for (const c of bai.loi) if (p >= c.p0 && p < c.p1) for (const q of c.tieng) if (p >= q.p && p < q.p + q.dai) { const u = p - q.p; ha = em(u * 7) * (1 - em((u - q.dai * .72) / (q.dai * .28))) * (/[aáàảãạăắằâấầơớờờoóò]/.test(q.t) ? 1 : .62); }
    ca.ha = (ca.ha || 0) + (ha - (ca.ha || 0)) * min(1, dt * 22);
    mieng.visible = ca.ha > .06;
    mieng.scale.set(.024 + .006 * ca.ha, .026 * ca.ha + .004, 1);
    ca.h.root.updateMatrixWorld(true);
    ca.h.bones[11].getWorldPosition(w);
    ca.h.than.worldToLocal(w);
    micro.position.copy(w).add(v1.set(.02, .05, .03));
    micro.rotation.set(-.35, 0, -.35);
    // ---- đội trống nền
    for (const r of tr) { r.h.mua(nghi && !doiCanh ? 'dung' : chao && nghi ? 'chao' : dem || B == 'dao' && luc < .5 ? 'nhun' : 'gotrong', P, r.i, dt); r.v = 0; }
    // ---- Ông Địa: chạy quanh trêu lân, quạt phành phạch
    const coDia = !doiCanh && (B == 'trong' || B == 'banh' || B == 'giaothua'), u = P * PI / 16;
    if (coDia) toi(dia, B == 'trong' ? 4.4 * sin(u) : -5.6 + .7 * sin(u * 2), B == 'trong' ? -11.7 + .6 * cos(u * 2) : -10.6 + .6 * cos(u), dt, 2.2);
    else toi(dia, ...cua(dia), dt, 2.6);
    dia.yaw += ((B == 'trong' ? .7 * cos(u) : .25) - dia.yaw) * min(1, dt * 5);
    dia.h.mua(chao ? 'chao' : nghi || dem ? 'nhun' : ['xoaytay', 'dachan', 'nhun', 'mualua'][nua % 4], chao ? kep(P, 0, 7) : P, 3, dt, {di: dia.v});
    for (const r of nguoi) {
      r.h.root.position.set(r.x, r.vai == 'trong' ? SAN.cao + .62 : r.vai == 'mua' && r.z < SAN.z0 + 2.6 && abs(r.x) < 4.1 ? SAN.cao + 1.12 : r.z < SAN.z0 + 3.65 && abs(r.x) < 5.8 ? SAN.cao + .62 : Y, r.z);
      r.h.root.rotation.y = r.yaw;
      r.h.root.visible = !(r.z < -17.2 && abs(r.x) > 6.4);
      r.m.color.setRGB(...sac);
    }
    // ---- trống
    const nhip = doan ? 1 - p % 1 : 0, hang = B == 'trong' && !doiCanh || doiCanh && cuB == 'trong' ? 1 : 0;
    for (const q of trong) {
      if (q.truoc) { q.hien = (q.hien ?? hang) + (hang - (q.hien ?? hang)) * min(1, dt * 4); q.g.visible = q.hien > .02; q.g.scale.setScalar(max(.01, q.hien)); }
      const n = 1 + .05 * nhip ** 3 * luc;
      q.e.scale.set(.85 * n, .85 / n, .85 * n);
    }
    // ---- đôi lân
    const coLan = !doiCanh && (B == 'trong' || B == 'giaothua' || B == 'banh' && k == 'cao');
    lan.forEach((l, i) => {
      const s = i ? 1 : -1, a = P * PI / 12 + i * PI;
      l.x ??= s * 7; l.z ??= -17;
      let x, z;
      if (!coLan) [x, z] = [s * 7, -17.3];
      else if (B == 'trong' && k == 'cao' && !i) [x, z] = [.35 * sin(a * 2), -4.2 + 4.6 * sin(P * PI / 16 - 1.2)];
      else if (B == 'trong') [x, z] = [s * 2.9 + 2.5 * sin(a), -10.3 + 1 * sin(a * 2)];
      else [x, z] = [s * 5.7 + .9 * sin(a), -13 + 1.1 * cos(a)];
      const cx = l.x, cz = l.z;
      l.di ??= {x: l.x, z: l.z, v: 0};
      toi(l.di, x, z, dt, 2.8);
      l.x = l.di.x; l.z = l.di.z;
      const h = l.di.v > .25 && dt < .5 ? Math.atan2(l.x - cx, l.z - cz) : 0, dich_ = h * .62; // luôn ngoái về phía khán giả
      l.h = (l.h || 0) + Math.atan2(sin(dich_ - (l.h || 0)), cos(dich_ - (l.h || 0))) * min(1, dt * 5);
      l.g.visible = !(l.z < -16.4);
      l.g.visible && l.mua(l.x, Y, l.z, l.h, P, luc, dt > .5 ? 0 : dt);
    });
    // ---- Dê Mùi: đứng bên cánh gà nhún theo, tới bài của mình thì ra giữa
    const cD = !doiCanh && V.de || 'ben', dD = cD == 'giua' ? [B == 'giaothua' ? 0 : 0, B == 'giaothua' ? -10.2 : -9.2] : cD == 'tron' ? TRON : [6.3, -10.9];
    toi(de, dD[0], dD[1], dt, 2.3);
    de.g.position.set(de.x, Y + .02 + (de.v > .4 ? abs(sin(P * PI)) * .12 : 0), de.z);
    de.g.rotation.y = -de.x * .05;
    de.mua(P, B == 'banh' && doan ? max(.8, luc) : luc);
    deNoc.mua(P * .5, .55 + .2 * luc);
  }
  return {ve, nguoi, ca, de, lan, mua, dia, get chinh() { return ca.h.root.visible && ca.z > -17 ? ca : de; }};
}
