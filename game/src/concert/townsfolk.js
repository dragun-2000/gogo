// Người và lân đi quanh phố trong đêm hội: đoàn rước (Ông Địa, đôi lân, trống, cờ hội) đi vòng qua đám đông và các ngả đường,
// bà con đi dạo, đứng xem, chào người chơi, rủ thì đi cùng và nhảy cùng; lì xì đặt dọc phố để nhặt; trống hội để đánh.
// Đoàn rước tính theo giờ chung nên ai cũng thấy ở cùng một chỗ. Bà con thì mỗi máy tự cho đi.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {doiAo} from './cast.js';
import {NGANG, TRONG_HOI} from './crowd.js';
import {D, em, NgheSi} from './dancer.js';
import {conLan, DO, nan} from './decor.js';
import {loiDi} from './walks.js';

const {sin, cos, PI, abs, hypot, atan2, max, min, floor, random} = Math;
const rn = (a, b) => a + random() * (b - a), lay = L => L[random() * L.length | 0], goc = x => atan2(sin(x), cos(x));
const DAN = [16, 10, 7][SUC], LIXI = SUC ? 9 : 14, DI = 1.05, DUNG = 9; // số bà con, số lì xì; đoàn rước đi mấy mét mỗi giây, dừng múa mấy giây
export const CHUC = ['Năm mới bình an nhé!', 'Chúc bạn vạn sự như ý!', 'Tết này vui quá!', 'Chúc cả nhà mạnh khỏe!', 'An khang thịnh vượng!', 'Mừng xuân Đinh Mùi!', 'Chúc bạn học giỏi, làm ăn phát đạt!', 'Phố mình lên đèn đẹp ghê!'];
const CHAO = ['Chào bạn, đi xem hội à?', 'Vào giữa phố xem cho rõ!', 'Lân sắp đi qua đấy!', 'Chào bạn, năm mới vui nhé!', 'Nhảy cùng bọn mình đi!'];
const MUA = ['vaytay', 'nhun', 'buocngang', 'xemvo', 'chitroi', 'xoaytay', 'nhaycao'];

export function dungDanPho({cha, kho, cho, nen}) {
  const g = new T.Group();
  cha.add(g);
  const duong = loiDi(cho, nen), F = [];
  const nguoi = (ten, sac, deo) => {
    const h = new NgheSi(kho[ten], doiAo(kho[ten].m, sac)), r = {h, ten, nu: /nu/.test(ten), x: 0, z: 0, yaw: 0, v: 0, y: 0, tt: 'dung', hen: rn(0, 6), nghi: 0, pha: rn(0, 4), mua: lay(MUA)};
    g.add(h.root);
    for (const [xuong, mon] of deo) r.mon = h.gan(xuong, mon);
    return r;
  };
  const DEO = [r => [[3, DO.nonla()]], r => [[3, DO.khandong(r ? '#e0508a' : '#c3211a')]], r => r ? [[0, DO.vay('#ff6fa0', '#fff0c9', '#fff3d0', .36)]] : [[3, DO.khandong('#1f6fc4')]], () => []];
  const dan = Array.from({length: DAN}, (_, i) => { const nu = i % 2; return nguoi(['do-nam', 'do-nu', 'xanh-nam', 'xanh-nu'][i % 4], [0, 0, 1.1, 2.3, 3.4, 4.6, 5.5][i * 3 % 7], DEO[i * 5 % 4](nu)); });

  // ---- chỗ hay tới: quanh khán giả, dọc phố và đầu các ngả đường
  const gan = (x, z) => duong.gan(x, z), DICH = [[-5.6, 13], [5.6, 13], [0, 9], [0, 20], [3, 31], [-3, 31], [0, 40], [4, 50], [-4, 50], [0, 62], [3, 74]].map(q => gan(...q));
  for (const q of cho.duong.slice(1)) for (const m of [16, 26, 38]) { const p = q.find(e => hypot(e.x, e.z) > m); if (p) DICH.push(gan(p.x, p.z)); }
  for (const r of dan) { [r.x, r.z] = lay(DICH); r.x += rn(-1, 1); r.z += rn(-1, 1); if (!duong.thong(r.x, r.z)) [r.x, r.z] = gan(r.x, r.z); }
  const diToi = r => { r.tt = 'di'; r.dich = lay(DICH); r.lech = [rn(-.8, .8), rn(-.8, .8)]; };

  // ---- đoàn rước
  const xa1 = cho.duong.slice(1).map(q => q.filter(e => hypot(e.x, e.z) < 34 && duong.thong(e.x, e.z)).pop()).filter(Boolean).map(e => gan(e.x, e.z));
  const MOC = [[0, 7], [0, NGANG], [0, 20], [3, 30], [2, 44], [2, 62], [-2, 44], [-3, 30], [0, 20], [0, NGANG], ...xa1.flatMap(q => [q, gan(0, 7)])].map(q => gan(...q)).filter((q, i, L) => !i || q[0] != L[i - 1][0] || q[1] != L[i - 1][1]);
  const T_ = duong.tuyen(MOC), nghiO = [0, ...MOC.map((q, i) => i).filter(i => i && (hypot(...MOC[i]) > 40 || xa1.some(e => e[0] == MOC[i][0] && e[1] == MOC[i][1]) || MOC[i][1] == gan(0, 20)[1]))];
  const vong = T_.dai / DI + nghiO.length * DUNG;
  const quang = t => { // giây → [đã đi mấy mét, đang dừng múa hay không]
    t = (t % vong + vong) % vong;
    let s = 0;
    for (let i = 0; i < nghiO.length; i++) {
      const m = T_.moc[nghiO[i]], c = (m - s) / DI;
      if (t < c) return [s + t * DI, 0];
      t -= c; s = m;
      if (t < DUNG) return [s, 1];
      t -= DUNG;
    }
    return [s + t * DI, 0];
  };
  const dia = nguoi('do-nam', .5, [[3, DO.ongdia()]]), quat = DO.quat('#ff7a3c');
  quat.position.copy(dia.h.d.heads[11]); dia.h.gan(11, quat);
  const lan = (SUC > 1 ? [['#2f7fe0', '#ffd34d', '#ffffff']] : [['#2f7fe0', '#ffd34d', '#ffffff'], ['#f0a020', '#d8261c', '#fff4df']]).map(c => { const l = conLan(...c); g.add(l.g); return {...l, x: 0, z: 0, y: 0, h: 0, hung: 0}; });
  const co = c => nan(k => { k.tru(.022, 2.7, '#c99236', 0, -.9, 0, {n: 8}); [['#1f7a3a', .5], ['#ffd34d', .4], ['#2f7fe0', .3], ['#fff4df', .2], ['#d3201a', .11]].forEach(([m, a], i) => { for (const s of [-1, 1]) k.them(new T.PlaneGeometry(a * 2, a * 2), i ? m : c, .53, 1.25, s * .004 * (i + 1), {r: [0, s < 0 ? PI : 0, 0]}); }); });
  const doan = [dia, ...['do-nu', 'xanh-nam', ...(SUC ? [] : ['xanh-nu', 'do-nam'])].map((t, i) => {
    const r = nguoi(t, i * 1.3, [[3, DO.khandong(i % 2 ? '#1f6fc4' : '#c3211a')]]), m = i < 1 ? DO.trongcai() : co(['#7a3fc0', '#e0508a', '#d86a1a'][i - 1]);
    if (i < 1) { m.scale.setScalar(.62); m.position.set(0, .78, .5); m.rotation.x = .35; } else m.position.copy(r.h.d.heads[11]).add(new T.Vector3(0, .35, .05));
    if (i < 1) r.h.than.add(m); else r.h.gan(11, m);
    r.viec = i < 1 ? 'gotrong' : 'co';
    return r;
  })];
  const CACH = [0, ...(lan.length > 1 ? [12.2, 14, 15.6, 17.2] : [7.6, 9.2, 10.8])]; // cách Ông Địa mấy mét

  // ---- trống hội cho khách đánh, bóng dưới chân, lì xì
  const trong = TRONG_HOI.map(([x, z]) => { const e = DO.trongcai(), n = new T.Group(); e.scale.setScalar(1.05); n.add(e, nan(k => { for (let i = 0; i < 4; i++) k.que([cos(i * PI / 2 + .8) * .55, -.95, sin(i * PI / 2 + .8) * .55], [cos(i * PI / 2 + .8) * .4, -.3, sin(i * PI / 2 + .8) * .4], .045, '#7a2416'); })); n.position.set(x, duong.cao(x, z) + .92, z); g.add(n); return {n, x, z, y: n.position.y, k: 0}; });
  const M = new T.Object3D(), bong = new T.InstancedMesh(new T.CircleGeometry(.42, 20).rotateX(-PI / 2), new T.ShaderMaterial({transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.5*smoothstep(.5,.12,length(v)));}'}), dan.length + doan.length + lan.length * 3);
  bong.frustumCulled = false; g.add(bong);
  const bao = nan(k => { k.hop(.24, .36, .025, '#d3201a', 0, -.18, 0); k.hop(.25, .09, .032, '#b3140f', 0, .1, 0); k.them(new T.CylinderGeometry(.075, .075, .04, 20).rotateX(PI / 2), '#ffd257', 0, .02, 0); for (const y of [-.11, -.145]) k.hop(.14, .012, .032, '#ffd257', 0, y, 0); }), lixi = new T.InstancedMesh(bao.geometry, new T.MeshBasicMaterial({vertexColors: true, fog: false, toneMapped: false, color: new T.Color(1.25, 1.1, 1)}), LIXI);
  lixi.frustumCulled = false; g.add(lixi);
  const rai = q => { const e = lay(duong.noi); Object.assign(q, {x: e[0] + rn(-.3, .3), z: e[1] + rn(-.3, .3), an: 0}); if (q.z > 66 || abs(q.x) > 44) return rai(q); q.y = duong.cao(q.x, q.z); return q; };
  const LX = Array.from({length: LIXI}, () => rai({l: rn(0, 6)}));

  // ---- một khung hình
  let bi = 0;
  const dat = (r, x, z, dt, cungDt) => { r.v += ((dt > 0 ? hypot(x - r.x, z - r.z) / dt : 0) - r.v) * min(1, dt * 8); if (dt > .5) r.v = 0; r.x = x; r.z = z; const y = duong.cao(x, z); r.y += (y - r.y) * (dt > .5 || abs(y - r.y) > 1.5 ? 1 : min(1, dt * 12)); };
  const xoay = (r, y, dt, k = 7) => { r.yaw += goc(y - r.yaw) * min(1, dt * k); };
  const veNguoi = (r, ten, p, dt, sua) => {
    const di = r.v > .2;
    r.h.mua(ten, p + r.pha, r.i || 0, dt, {di: r.v * 1.1, sua: m => { if (di && ten == 'dung') { const a = (p + r.pha) * PI * 2; m[D.P + 2] += .42 * sin(a); m[D.T + 2] -= .42 * sin(a); m[D.hy] += .02 * abs(sin(a)); } sua?.(m); }});
    r.h.root.position.set(r.x, r.y, r.z);
    r.h.root.rotation.y = r.yaw;
    M.position.set(r.x, r.y + .04, r.z); M.scale.setScalar(1); M.updateMatrix(); bong.setMatrixAt(bi++, M.matrix);
  };
  const o = {
    dan, dia, lan, doan, trong, duong, lixi: LX, nhat: null, noi: null, // nhat(q): vừa nhặt lì xì; noi(r, chữ): ai đó nói
    vui: 0,
    // d: chỗ đang diễn; toi: người chơi trong khung sân khấu {x, z, toc, san, lam}; tra về các chỗ đám đông phải né
    ve(d, dt, gioChung, toi) {
      bi = 0;
      const p = d.doan ? d.p : d.s * 2, vui = d.doan && d.luc > .6;
      // bà con
      for (const r of dan) {
        r.hen -= dt; r.nghi -= dt;
        const kc = toi ? hypot(toi.x - r.x, toi.z - r.z) : 99;
        if (r.tt == 'theo' && !toi) r.tt = 'dung', r.hen = 6;
        if (r.tt != 'theo' && toi?.lam != null && kc < 7) { if (r.tt != 'cung') r.tt = 'cung'; r.hen = 2.5; r.bat = toi.lam; }
        else if (kc < 2.3 && r.nghi < 0 && r.tt != 'theo' && toi.toc < 3) { r.tt = 'chao'; r.hen = 3.2; r.nghi = rn(22, 45); o.noi?.(r, lay(CHAO)); }
        let ten = 'dung', x = r.x, z = r.z;
        if (r.tt == 'di' || r.tt == 'theo' && kc > 2) {
          const dich = r.tt == 'theo' ? gan(toi.x, toi.z) : r.dich, q = r.tt == 'theo' && kc < 5 ? [toi.x, toi.z] : duong.toi(r.x, r.z, ...dich, 3);
          if (!q || r.tt == 'di' && hypot(dich[0] - r.x, dich[1] - r.z) < 1.4) { r.tt = 'dung'; r.hen = rn(9, 26); r.mua = lay(MUA); }
          else {
            const a = q[0] + (r.lech?.[0] || 0) - r.x, b = q[1] + (r.lech?.[1] || 0) - r.z, l = hypot(a, b) || 1, v = r.tt == 'theo' ? min(5.4, max(1.3, (kc - 1.6) * 1.6)) : 1.15 + .3 * sin(r.pha * 9);
            let dx = a / l, dz = b / l;
            for (const e of dan) if (e != r) { const u = r.x - e.x, w = r.z - e.z, m = u * u + w * w; if (m < .8 && m > 1e-4) { dx += u / m * .3; dz += w / m * .3; } }
            const n = hypot(dx, dz) || 1; dx *= v * min(dt, .1) / n; dz *= v * min(dt, .1) / n;
            if (duong.thong(x + dx, z + dz)) { x += dx; z += dz; } else if (duong.thong(x + dx, z)) x += dx; else if (duong.thong(x, z + dz)) z += dz; else if (r.tt == 'di' && (r.ket = (r.ket || 0) + dt) > 1) { r.ket = 0; diToi(r); }
            xoay(r, atan2(dx, dz), dt);
          }
        } else if (r.tt == 'theo') { ten = toi.lam != null ? NHAI[toi.lam] : vui ? r.mua : 'nhun'; xoay(r, hypot(r.x, r.z) < 45 ? atan2(-r.x, -9 - r.z) : atan2(toi.x - r.x, toi.z - r.z), dt); }
        else if (r.tt == 'chao') { ten = 'vayChao'; xoay(r, atan2(toi ? toi.x - r.x : 0, toi ? toi.z - r.z : 1), dt); }
        else if (r.tt == 'cung') { ten = NHAI[r.bat]; xoay(r, atan2(toi ? toi.x - r.x : 0, toi ? toi.z - r.z : 1), dt); }
        else { ten = hypot(r.x, r.z) < 48 ? r.mua : 'nhun'; if (d.k == 'nghi') ten = 'xemvo'; xoay(r, atan2(-r.x, -9 - r.z), dt, 3); }
        if (r.hen < 0 && r.tt != 'di') { if (r.tt == 'theo') o.noi?.(r, 'Mình đi chơi tiếp nhé, chúc mừng năm mới!'); diToi(r); }
        dat(r, x, z, dt);
        const vay = ten == 'vayChao';
        veNguoi(r, r.v > .25 || vay ? 'dung' : ten, p, dt, vay ? m => { m[D.P] = .55 + .28 * sin(gioChung * 9); m[D.P + 1] = .72; m[D.P + 2] = .2; m[D.droll] = .1; } : null);
      }
      // đoàn rước
      const [s, nghi] = quang(gioChung), hung = nghi || o.vui > 0;
      o.vui = max(0, o.vui - dt);
      const huong = q => { const a = T_.cho(q + .5), b = T_.cho(q - .5); return atan2(a[0] - b[0], a[1] - b[1]); };
      lan.forEach((l, i) => {
        const q = s - 2.6 - i * 4.9, a = p * PI / 8 + i * PI, c = T_.cho(q), h = huong(q), lac = hung ? .55 * sin(a) : .22 * sin(a);
        l.x = c[0] + cos(h) * lac; l.z = c[1] - sin(h) * lac; l.y = duong.cao(l.x, l.z); l.h = h + (hung ? .7 * sin(a * .5) : .12 * sin(a));
        l.mua(l.x, l.y - .05, l.z, l.h, p, hung ? 1 : .6, dt > .5 ? 0 : dt);
        for (const k of [0, 1, 2]) { const e = T_.cho(q - k * .9); M.position.set(k ? e[0] : l.x, l.y + .04, k ? e[1] : l.z); M.scale.setScalar(1.7); M.updateMatrix(); bong.setMatrixAt(bi++, M.matrix); }
      });
      doan.forEach((r, i) => {
        const q = s - CACH[i], c = T_.cho(q), h = huong(q), k = i ? 0 : .5 * sin(gioChung * 1.1);
        dat(r, c[0] + cos(h) * k, c[1] - sin(h) * k, dt);
        xoay(r, i ? h : h + (nghi ? PI : .5 * sin(gioChung * .8)), dt, 5);
        if (!i) veNguoi(r, nghi ? ['xoaytay', 'dachan', 'mualua', 'nhun'][floor(p / 8) % 4] : 'mualua', p, dt);
        else veNguoi(r, r.viec == 'gotrong' ? 'gotrong' : 'dung', p, dt, r.viec == 'co' ? m => { m[D.P] = .3; m[D.P + 1] = .25 + .05 * sin(p * PI); m[D.P + 2] = .55; } : null);
      });
      bong.count = bi; bong.instanceMatrix.needsUpdate = true;
      for (const q of trong) { q.k = max(0, q.k - dt * 5); q.n.scale.set(1 + .12 * q.k, 1 - .14 * q.k, 1 + .12 * q.k); }
      LX.forEach((q, i) => {
        if (q.an > 0) { if ((q.an -= dt) <= 0) rai(q); }
        else if (toi && !toi.bay && hypot(toi.x - q.x, toi.z - q.z) < .95) { q.an = 18; o.nhat?.(q); }
        M.position.set(q.x, q.y + 1.0 + .12 * sin(gioChung * 2.2 + q.l), q.z); M.rotation.set(0, gioChung * 1.8 + q.l, 0); M.scale.setScalar(q.an > 0 ? 0 : 1.25); M.updateMatrix(); lixi.setMatrixAt(i, M.matrix);
      });
      M.rotation.set(0, 0, 0);
      lixi.instanceMatrix.needsUpdate = true;
      return [[dia.x, dia.z, 1.1], ...lan.flatMap((l, i) => [[l.x, l.z, 1.5], [...T_.cho(s - 4.3 - i * 4.9), 1.2]]), ...doan.slice(1, 3).map(r => [r.x, r.z, 1.1])];
    },
    ru(r) { r.tt = 'theo'; r.hen = 75; r.lech = null; r.mua = lay(MUA); }
  };
  o.nhom = g;
  return o;
}
// người chơi làm gì thì bà con đứng gần làm theo (thứ tự như LAM trong hands.js)
const NHAI = ['xemvo', 'vaytay', 'nhaycao', 'vaytay', 'chitroi', 'xemvay'];
