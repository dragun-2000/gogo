// Căn phòng học: dựng cảnh, máy quay vừa mọi màn hình, tiến trình chuyển động, chọn món đồ bằng ngón tay. Không tải tệp nào.
import * as T from 'three';
import {canhBoVe, SUC} from '../graphics/device.js';
import {chauCay, lamDo, trongTruong} from './props.js';
import {lamBi, lamCoMai, lamLan} from './people.js';
import {hop, mau, nhom, them, tru, ve} from './toy.js';

// chỗ để quen thuộc của từng món: [x, y, z, xoay]. Mặt bàn cao .72
const B = .72;
const NHA = {
  desk: [0, 0, .25, 0], chair: [-1.42, 0, .62, .25], schoolbag: [1.42, 0, .62, -.2],
  book: [-.62, B, .2, .12], butDo: [-.13, B, .5, .35], butXanh: [-.14, B, .08, -.15], chiVang: [.36, B, .47, -.3], chiDo: [.36, B, .1, .2], ruler: [.68, B, .28, 1.35], eraser: [-.5, B, .53, -.2]
};
const em = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;

export function lopHoc(bai, {cho}) {
  const R = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFShadowMap;
  R.toneMapping = T.NoToneMapping;
  R.domElement.setAttribute('aria-hidden', 'true');
  document.body.append(R.domElement);
  canhBoVe(R.domElement);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 40);
  S.background = new T.Color('#bfe3f5');
  S.add(new T.HemisphereLight('#fff8ea', '#c9a884', 1.75));
  const nang = new T.DirectionalLight('#fff0d2', 2.1);
  nang.position.set(-3.2, 5, 4.2);
  nang.castShadow = true;
  nang.shadow.mapSize.setScalar(SUC ? 1024 : 2048);
  Object.assign(nang.shadow.camera, {left: -3.4, right: 3.4, top: 3.2, bottom: -2.4, far: 13});
  nang.shadow.radius = 4;
  nang.shadow.normalBias = .02;
  S.add(nang);

  // ---- phòng
  const P = nhom(S), san = ve(512, 512, (c, w) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = (i + j) % 2 ? '#efd9b4' : '#e5c795';
        c.fillRect(i * w / 4, j * w / 4, w / 4, w / 4);
      }
  });
  san.wrapS = san.wrapT = T.RepeatWrapping;
  san.repeat.set(10, 4);
  them(P, new T.PlaneGeometry(28, 11), mau('#fff', {map: san, roughness: .9}), 0, 0, 1, {r: [-Math.PI / 2, 0, 0]});
  them(P, new T.PlaneGeometry(28, 9), '#fdf0cf', 0, 4.5, -2.5);
  them(P, hop(28, 1.0, .04), '#8fcfae', 0, .5, -2.49);
  them(P, hop(28, .06, .08), '#6bb191', 0, 1.02, -2.47);
  const bang = ve(1024, 420, (c, w, h) => {
    c.fillStyle = '#2f6b54';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < 30; i++)
      c.fillRect((i * 137) % w, (i * 71) % h, 190, 10);
    c.textAlign = 'center';
    c.fillStyle = '#fffdf2';
    c.font = '700 92px "Comic Sans MS","Segoe Print","Segoe UI",sans-serif';
    c.fillText(bai.ten, w / 2, 190);
    c.fillStyle = '#ffe28a';
    c.font = '600 46px "Segoe UI",Arial,sans-serif';
    c.fillText('Tiếng Anh · ' + bai.lop, w / 2, 290);
  });
  them(P, hop(2.95, 1.3, .06, .03), '#a8693a', 0, 1.92, -2.46);
  them(P, new T.PlaneGeometry(2.78, 1.14), new T.MeshBasicMaterial({map: bang}), 0, 1.92, -2.425, {khongBong: 1});
  them(P, hop(1.2, .04, .1), '#a8693a', 0, 1.25, -2.4);
  for (const [x, c] of [[-.3, '#fff'], [-.1, '#ffb3c1'], [.12, '#ffe08a']])
    them(P, tru(.015, .015, .12), c, x, 1.285, -2.38, {r: [0, 0, Math.PI / 2]});
  // hai cửa sổ: trời, đồi, rèm bay
  const troi = ve(256, 256, (c, w) => {
    const g = c.createLinearGradient(0, 0, 0, w);
    g.addColorStop(0, '#8fd0f5');
    g.addColorStop(1, '#e6f6ff');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
    for (const [x, y, r, m] of [[60, 250, 90, '#7cc47a'], [200, 270, 110, '#5fae68'], [70, 70, 20, '#fff'], [95, 62, 26, '#fff'], [122, 72, 19, '#fff']]) {
      c.fillStyle = m;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
  });
  const rem = [];
  for (const x of [-2.55, 2.55]) {
    them(P, hop(1.35, 1.35, .05, .03), '#fff', x, 1.95, -2.47);
    them(P, new T.PlaneGeometry(1.2, 1.2), new T.MeshBasicMaterial({map: troi}), x, 1.95, -2.44, {khongBong: 1});
    them(P, hop(.05, 1.2, .03), '#fff', x, 1.95, -2.43);
    them(P, hop(1.2, .05, .03), '#fff', x, 1.95, -2.43);
    for (const s of [-1, 1]) {
      const r = nhom(P, x + s * .66, 2.62, -2.38);
      for (let i = 0; i < 4; i++)
        them(r, tru(.05, .065, 1.35, 10), i % 2 ? '#ffc95c' : '#ffd682', -s * i * .075, -.68, 0);
      rem.push(r);
    }
  }
  trongTruong(nhom(P, 2.35, 0, -1.75)).rotation.y = -.35;
  chauCay(nhom(P, -2.35, 0, -1.9)).scale.setScalar(1.9);

  // ---- đồ dùng, người
  const vat = {}, cham = [];
  for (const [id, q] of Object.entries(bai.do)) {
    const g = vat[id] = lamDo(id, q), [w, h, d] = g.userData.co;
    S.add(g);
    if (!q.to) { // hộp chạm lớn hơn món đồ cho vừa ngón tay
      const e = new T.Mesh(new T.BoxGeometry(Math.max(w, .22), Math.max(h, .16), Math.max(d, .22)), new T.MeshBasicMaterial({visible: false}));
      e.position.y = h / 2;
      e.userData.id = id;
      g.add(e);
      cham.push(e);
    }
  }
  const ve0 = id => { // về đúng chỗ
    const [x, y, z, r] = NHA[id], g = vat[id];
    if (g.parent != S) S.add(g);
    g.position.set(x, y, z);
    g.rotation.set(0, r, 0);
    g.scale.setScalar(1);
  };
  Object.keys(vat).forEach(ve0);
  const bi = lamBi(), mai = lamCoMai(), lan = lamLan(), BI = [1.25, -.62], MAI = [-1.02, -.95];
  bi.g.position.set(BI[0], 0, BI[1]);
  bi.g.rotation.y = -.35;
  mai.g.position.set(MAI[0], 0, MAI[1]);
  mai.g.rotation.y = .22;
  lan.g.position.set(3.6, 0, -.6);
  lan.g.visible = false;
  S.add(bi.g, mai.g, lan.g);

  // ---- chuyển động: di() trả về khi tới nơi; mọi thứ theo đồng hồ khung hình
  const dang = new Set();
  let tg = 0;
  const chay = (ms, f) => new Promise(r => dang.add({t: 0, ms: ms * (window.HOC_NHANH ?? 1) || 1, f, r}));
  const di = (o, q, ms = 450, nay = 0) => {
    const p0 = o.position.clone(), r0 = [o.rotation.x, o.rotation.y, o.rotation.z], s0 = o.scale.x;
    return chay(ms, k => {
      const e = em(k);
      if (q.p) o.position.lerpVectors(p0, q.p, e).y += Math.sin(k * Math.PI) * nay;
      if (q.r) o.rotation.set(...r0.map((v, i) => v + (q.r[i] - v) * e));
      if (q.s != null) o.scale.setScalar(s0 + (q.s - s0) * e);
    });
  };
  const v3 = (x, y, z) => new T.Vector3(x, y, z);
  // đi trên sàn theo các điểm [x, z], quay mặt về hướng đi
  const buoc = async (ai, L, cuoi, toc = 2.1) => {
    const g = ai.g;
    for (const [x, z] of L) {
      const dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz);
      if (d < .04) continue;
      let a = Math.atan2(dx, dz) - g.rotation.y;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      ai.di = 1;
      const r0 = g.rotation.y, x0 = g.position.x, z0 = g.position.z;
      await chay(d / toc * 1000, k => {
        g.position.set(x0 + dx * k, 0, z0 + dz * k);
        g.rotation.y = r0 + a * Math.min(1, k * d / .25);
      });
    }
    ai.di = 0;
    if (cuoi != null) {
      const a = Math.atan2(Math.sin(cuoi - g.rotation.y), Math.cos(cuoi - g.rotation.y));
      await di(g, {r: [0, g.rotation.y + a, 0]}, 220);
    }
  };
  const SAU = -.6; // lối đi sau bàn
  const biToi = (x, z, cuoi = 0) => buoc(bi, z > SAU + .05 ? [[bi.g.position.x, SAU], [x, SAU], [x, z]] : [[bi.g.position.x, SAU], [x, SAU]], cuoi);
  const biVe = () => buoc(bi, [[bi.g.position.x, SAU], BI], -.35);

  // ---- đặt món này vào, lên, xuống dưới món kia
  const dich = (id, c, noi) => { // chỗ nằm của món `id`; nang: chỗ kia phải nhấc lên bao nhiêu
    const [nx, ny, nz, nr] = NHA[noi], [, h] = vat[id].userData.co, N = vat[noi].userData.co, to = bai.do[noi].to;
    if (c == 'on')
      return {p: v3(noi == 'desk' ? .02 : nx, ny + (noi == 'schoolbag' ? .4 : N[1]), noi == 'desk' ? nz + .05 : nz), r: [0, noi == 'desk' ? 0 : nr, 0], nang: 0};
    if (c == 'in')
      return {p: v3(nx, ny + .2, nz), r: id == 'schoolbag' ? [0, nr, 0] : ['ruler', 'butDo', 'butXanh', 'chiVang', 'chiDo'].includes(id) ? [0, nr, 1.25] : id == 'book' ? [Math.PI / 2, 0, 0] : [0, nr, 0], dy: id == 'book' ? .2 : id == 'ruler' ? .22 : 0, nang: 0};
    return to ? {p: v3(nx, 0, nz + .1), r: [0, .2, 0], nang: 0} : {p: v3(nx, ny, nz), r: [0, nr, 0], nang: h};
  };
  const choDung = noi => { const [x, , z] = NHA[noi]; return z > .55 && Math.abs(x) > 1 ? [x, z - .62] : [x, SAU]; };
  // Bi làm đúng từng chữ. Trả về 'xong', 'nang' (bê không nổi) hay 'kin' (không có chỗ để bỏ vào)
  const lam = async (id, c, noi, TIENG) => {
    const g = vat[id], to = bai.do[id].to;
    await biToi(...choDung(id));
    if (to) { // húc đầu vào cố đẩy, rồi ngã lăn
      const [x, , z, r] = NHA[id], p0 = bi.g.position.clone();
      for (let i = 0; i < 2; i++) {
        bi.buon = .5;
        await di(bi.g, {p: p0.clone().add(v3(0, 0, .12))}, 200);
        await chay(260, k => { g.rotation.z = Math.sin(k * 25) * .025 * (1 - k); g.position.set(x, Math.abs(Math.sin(k * 12)) * .03, z); });
        await di(bi.g, {p: p0}, 170);
      }
      bi.buon = 0;
      ve0(id);
      g.rotation.set(0, r, 0);
      TIENG.nga();
      await di(bi.g, {p: p0.clone().add(v3(0, .16, -.35)), r: [-1.15, bi.g.rotation.y, .5]}, 420, .25);
      bi.sao.visible = true;
      await chay(1300, () => {});
      bi.sao.visible = false;
      await di(bi.g, {p: p0, r: [0, 0, 0]}, 380);
      return 'nang';
    }
    TIENG.cham();
    const dau = v3();
    bi.mom.getWorldPosition(dau);
    await di(g, {p: dau, r: [0, 0, 0]}, 380, .25);
    bi.mom.attach(g);
    await biToi(...choDung(noi));
    S.attach(g);
    if (c == 'in' && noi != 'schoolbag') { // ghế, bàn, sách không có chỗ để bỏ vào: bật ra
      const [x, y, z] = NHA[noi], t = v3(x, y + vat[noi].userData.co[1], z);
      await di(g, {p: t}, 350, .2);
      TIENG.sai();
      await di(g, {p: t.clone().add(v3(.25, .12, -.1))}, 250, .15);
      return 'kin';
    }
    const q = dich(id, c, noi), {p} = q;
    if (q.dy) p.y += q.dy;
    if (q.nang) {
      const n = vat[noi];
      await Promise.all([di(n, {p: n.position.clone().add(v3(0, .45, 0))}, 300), di(g, {p: p.clone().add(v3(0, .01, .1))}, 480, .12)]);
      await di(g, {p, r: q.r}, 160);
      await di(n, {p: n.position.clone().setY(NHA[noi][1] + q.nang)}, 260);
    } else
      await di(g, {p, r: q.r}, 480, c == 'under' ? .02 : .3);
    TIENG.dat();
    return 'xong';
  };
  // hình mờ báo đích: món đồ trong suốt ở chỗ nó phải tới
  let ma = null;
  const mVe = new T.MeshStandardMaterial({color: '#00b4ff', emissive: '#0060a0', transparent: true});
  const hinhMo = L => {
    ma?.removeFromParent();
    ma = null;
    if (!L) return;
    const [id, c, noi] = L, q = dich(id, c, noi);
    ma = vat[id].clone();
    mVe.depthTest = c != 'in'; // trong cặp thì phải nhìn xuyên qua cặp
    ma.traverse(e => { if (e.isMesh && e.material.visible) { e.material = mVe; e.castShadow = e.receiveShadow = false; e.renderOrder = 5; } });
    ma.position.copy(q.p).y += (q.dy || 0) + (c == 'on' ? .01 : 0);
    ma.rotation.set(...q.r);
    S.add(ma);
  };

  // ---- chỉ dấu quanh món đồ: vòng sáng nhấp nháy
  const vong = new T.Mesh(new T.RingGeometry(.84, 1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({color: '#ffb300', transparent: true, depthWrite: false}));
  const vongCho = new Map();
  const chi = (L, mo = []) => { // L: món cần chú ý; mo: món làm nhỏ lại
    vongCho.forEach(v => v.removeFromParent());
    vongCho.clear();
    for (const id of L) {
      const v = vong.clone(), [w, , d] = vat[id].userData.co;
      v.scale.setScalar(Math.max(w, d) * .62);
      v.position.copy(vat[id].position).y += .012;
      S.add(v);
      vongCho.set(id, v);
    }
    for (const id in vat) if (!bai.do[id].to) vat[id].scale.setScalar(mo.includes(id) ? .45 : 1);
  };
  // bụi sao khi làm đúng
  const hatG = new T.OctahedronGeometry(.035), hatM = ['#ffd23f', '#ff7b9c', '#4fc3f7', '#7ddc7a'].map(c => new T.MeshBasicMaterial({color: c}));
  const tung = (p, n = 14) => {
    const L = Array.from({length: n}, (_, i) => {
      const e = new T.Mesh(hatG, hatM[i % 4]), a = i / n * 6.283 + Math.random();
      e.position.copy(p);
      e.userData.v = v3(Math.cos(a) * (.5 + Math.random() * .7), 1.5 + Math.random(), Math.sin(a) * .6);
      S.add(e);
      return e;
    });
    chay(900, k => L.forEach(e => {
      const {v} = e.userData, t = k * .9;
      e.position.set(p.x + v.x * t, p.y + v.y * t - 2.6 * t * t, p.z + v.z * t);
      e.rotation.set(t * 7, t * 5, 0);
      e.scale.setScalar(1 - k * k);
    })).then(() => L.forEach(e => e.removeFromParent()));
  };

  // ---- máy quay: giữ bề ngang và bề cao cần thấy trong phần màn hình còn trống phía trên bảng chữ
  // `che` là phần bị khung chữ che; đi từ từ tới mức mới cho cảnh khỏi giật
  let rong = 4, nhin = v3(0, .82, 0), W = 0, H = 0, che = null;
  const co = () => {
    W = innerWidth;
    H = innerHeight;
    R.setPixelRatio(Math.min(devicePixelRatio, SUC ? 1.6 : 2));
    R.setSize(W, H);
    che = {...cho()};
    may();
  };
  const may = () => {
    const {tren, duoi, phai} = che, con = Math.max(120, H - tren - duoi), XA = 6.4;
    const f = Math.max(2.05 / 2 * H / con, rong / 2 * H / (W - phai)) / XA;
    Object.assign(cam, {aspect: W / H, fov: Math.atan(f) * 360 / Math.PI});
    cam.position.set(nhin.x, nhin.y + 1.75, nhin.z + XA - .25);
    cam.lookAt(nhin);
    cam.setViewOffset(W, H, phai / 2, (duoi - tren) / 2, W, H);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  };
  addEventListener('resize', co);
  co();

  const tia = new T.Raycaster(), ve2 = new T.Vector2();
  const manHinh = (o, cao = 0) => { const p = o.isVector3 ? o.clone() : o.getWorldPosition(v3()); p.y += cao; p.project(cam); return [(p.x + 1) * W / 2, (1 - p.y) * H / 2]; };
  // món gần chỗ chạm nhất, trong số các món cho phép
  const tim = (x, y, L) => {
    tia.setFromCamera(ve2.set(x / W * 2 - 1, 1 - y / H * 2), cam);
    const trung = tia.intersectObjects(cham.filter(e => L.includes(e.userData.id))).map(h => h.object.userData.id);
    const gan = [...new Set(trung.length ? trung : L)].map(id => { const q = manHinh(vat[id], vat[id].userData.co[1] / 2); return [Math.hypot(q[0] - x, q[1] - y), id]; }).sort((a, b) => a[0] - b[0])[0];
    return gan && (trung.length || gan[0] < 34) ? gan[1] : null;
  };

  let gioTo = 0, truoc = 0;
  const khung = ms => {
    requestAnimationFrame(khung);
    const dt = Math.min(.05, (ms - truoc) / 1000 || 0);
    truoc = ms;
    if (document.hidden) return;
    tg += dt;
    for (const d of [...dang]) {
      d.t += dt * 1000;
      const k = Math.min(1, d.t / d.ms);
      d.f(k);
      if (k == 1) { dang.delete(d); d.r(); }
    }
    const dich = cho();
    if (['tren', 'duoi', 'phai'].some(k => Math.abs(dich[k] - che[k]) > .5)) {
      for (const k in dich) che[k] += (dich[k] - che[k]) * Math.min(1, dt * 7);
      may();
    }
    for (const q of [bi, mai, lan]) q.nhip(tg, dt);
    rem.forEach((r, i) => { r.rotation.x = Math.sin(tg * 1.4 + i) * .02 - gioTo * (.35 + Math.sin(tg * 9 + i) * .15); });
    vongCho.forEach(v => { v.material.opacity = .55 + Math.sin(tg * 6) * .35; });
    if (ma) mVe.opacity = .62 + Math.sin(tg * 4) * .2;
    R.render(S, cam);
  };
  requestAnimationFrame(khung);

  return {
    R, vat, bi, mai, lan, NHA, v3, di, chay, buoc, biToi, biVe, ve0, lam, hinhMo, chi, tung, tim, manHinh,
    gio: k => { gioTo = k; },
    veHet: () => Promise.all(Object.keys(vat).map(id => { // mọi món bay về chỗ cũ
      const g = vat[id], [x, y, z, r] = NHA[id];
      if (g.parent != S) S.attach(g);
      return g.position.distanceTo(v3(x, y, z)) < .01 ? ve0(id) : di(g, {p: v3(x, y, z), r: [0, r, 0], s: 1}, 420, .25);
    }))
  };
}
