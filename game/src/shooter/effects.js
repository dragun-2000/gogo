// Vệt đạn, lửa đầu nòng, vỏ đạn, tia lửa và lỗ đạn chỗ trúng, khói lửa bom, tường vòng bo, thùng tiếp tế.
// Mỗi loại một lần vẽ (InstancedMesh) với số hạt có trần, nên mười người cùng bắn cũng không tốn thêm lệnh vẽ nào.
import * as T from 'three';
import {TAM} from './zone.js';

const N_VET = 40, N_HAT = 110, N_TIA = 120, N_NONG = 16, N_LO = 70, N_VO = 30, N_MANH = 40, N_VONG = 6;
export function hieuUng({scene, cam}) {
  const anh = (f, n = 64) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    f(c.getContext('2d'), n);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const tron = anh((x, n) => {
    const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, '#fff');
    g.addColorStop(.35, 'rgba(255,255,255,.7)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
  });
  // khói có vón cục: nhiều đốm mềm chồng lên nhau, mép không tròn vo
  const may = anh((x, n) => {
    let h = 7;
    const r = () => (h = h * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * n * .29, R = n * (.09 + .12 * r()), X = n / 2 + Math.cos(a) * d, Y = n / 2 + Math.sin(a) * d, g = x.createRadialGradient(X, Y, 0, X, Y, R), k = 175 + r() * 80 | 0;
      g.addColorStop(0, `rgba(${k},${k},${k},.42)`);
      g.addColorStop(1, `rgba(${k},${k},${k},0)`);
      x.fillStyle = g;
      x.fillRect(0, 0, n, n);
    }
  }, 128);
  // lửa đầu nòng: ngôi sao nhọn, lõi trắng
  const sao = anh((x, n) => {
    const c = n / 2;
    x.translate(c, c);
    [[1, .13], [.55, .10], [.85, .12], [.5, .10], [.95, .12], [.6, .10], [.78, .12]].forEach(([d, w], i) => {
      x.save();
      x.rotate(i / 7 * 6.283);
      const g = x.createLinearGradient(0, 0, c * d, 0);
      g.addColorStop(0, 'rgba(255,240,200,1)');
      g.addColorStop(.45, 'rgba(255,170,60,.85)');
      g.addColorStop(1, 'rgba(255,90,10,0)');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, -c * w);
      x.lineTo(c * d, 0);
      x.lineTo(0, c * w);
      x.fill();
      x.restore();
    });
    const g = x.createRadialGradient(0, 0, 0, 0, 0, c * .45);
    g.addColorStop(0, '#fff');
    g.addColorStop(.4, 'rgba(255,225,150,.9)');
    g.addColorStop(1, 'rgba(255,140,30,0)');
    x.fillStyle = g;
    x.fillRect(-c, -c, n, n);
  }, 128);
  const lo = anh((x, n) => { // lỗ đạn: tâm đen, vành vỡ sáng
    const c = n / 2, g = x.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, 'rgba(8,7,6,1)');
    g.addColorStop(.26, 'rgba(14,12,10,.95)');
    g.addColorStop(.34, 'rgba(150,142,130,.75)');
    g.addColorStop(.55, 'rgba(70,64,56,.35)');
    g.addColorStop(1, 'rgba(40,36,30,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
  });
  const vanh = anh((x, n) => {
    const c = n / 2, g = x.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(.62, 'rgba(255,255,255,0)');
    g.addColorStop(.86, 'rgba(255,255,255,.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
  }, 128);
  const bo = (n, geo, o) => {
    const e = new T.InstancedMesh(geo, new T.MeshBasicMaterial({transparent: true, depthWrite: false, fog: false, ...o}), n);
    e.instanceMatrix.setUsage(T.DynamicDrawUsage);
    e.setColorAt(0, new T.Color());
    e.frustumCulled = false;
    e.count = 0;
    e.renderOrder = 6;
    scene.add(e);
    return e;
  };
  const vetI = bo(N_VET, new T.PlaneGeometry(1, 1).translate(.5, 0, 0), {blending: T.AdditiveBlending, side: T.DoubleSide, map: tron});
  const luaI = bo(N_HAT, new T.PlaneGeometry(1, 1), {map: tron, blending: T.AdditiveBlending});
  const khoiI = bo(N_HAT, new T.PlaneGeometry(1, 1), {map: may, opacity: .85});
  const nongI = bo(N_NONG, new T.PlaneGeometry(1, 1), {map: sao, blending: T.AdditiveBlending});
  const tiaI = bo(N_TIA, new T.PlaneGeometry(1, 1), {map: tron, blending: T.AdditiveBlending, side: T.DoubleSide});
  const vongI = bo(N_VONG, new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), {map: vanh, blending: T.AdditiveBlending, side: T.DoubleSide});
  const loI = bo(N_LO, new T.PlaneGeometry(1, 1), {map: lo, fog: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4});
  luaI.renderOrder = 7; // lửa sáng xuyên qua khói
  loI.renderOrder = 3;
  const voI = bo(N_VO, new T.CylinderGeometry(.007, .007, .034, 5).rotateZ(Math.PI / 2), {color: '#d8a640', transparent: false, depthWrite: true, fog: true});
  const manhI = bo(N_MANH, new T.BoxGeometry(1, .7, .5), {color: '#fff', transparent: false, depthWrite: true, fog: true});
  const tia = [], nong = [], vong = [], roi = []; // roi: vỏ đạn và mảnh văng, có trọng lực, nảy đất
  let soLo = 0;
  const q0 = new T.Quaternion(), q1 = new T.Quaternion(), Z = new T.Vector3(0, 0, 1), e0 = new T.Euler();
  const vet = [], hat = [];
  const m = new T.Matrix4(), v = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
  const them = q => {
    if (hat.length > N_HAT * 1.6)
      hat.shift();
    hat.push({t: 0, xoay: Math.random() * 6.28, ...q});
  };
  const ra = (a, b) => a + Math.random() * (b - a);

  // vòng bo: bức tường sáng cao, mờ dần lên trên, sọc trôi chậm
  const soc = anh((x, n) => {
    const q = x.createLinearGradient(0, 0, 0, n);
    q.addColorStop(0, 'rgba(120,180,255,0)');
    q.addColorStop(.55, 'rgba(70,130,255,.5)');
    q.addColorStop(1, 'rgba(170,215,255,.95)');
    x.fillStyle = q;
    x.fillRect(0, 0, n, n);
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = 'rgba(0,0,0,.45)';
    for (let i = 0; i < n; i += 16) x.fillRect(i, 0, 7, n);
  }, 128);
  soc.wrapS = T.RepeatWrapping;
  const tuong = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 96, 1, true).translate(0, .5, 0), new T.MeshBasicMaterial({map: soc, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false}));
  tuong.frustumCulled = false;
  tuong.renderOrder = 5;
  tuong.visible = false;
  scene.add(tuong);

  // thùng tiếp tế: hòm gỗ có đai, vệt sáng đứng để thấy từ xa; thùng to thêm dù
  const vlThung = new T.MeshStandardMaterial({vertexColors: true, roughness: .8}), to_ = (g, m) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), c = new T.Color(m); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  const hom = [];
  const taoHom = () => {
    const g = new T.Group();
    for (const [w, h, d, y, m] of [[.95, .62, .7, .31, '#7a5a33'], [1.0, .1, .75, .1, '#c9a13b'], [1.0, .1, .75, .55, '#c9a13b'], [.16, .66, .76, .32, '#3d6b3a']]) {
      const e = new T.Mesh(to_(new T.BoxGeometry(w, h, d), m), vlThung);
      e.position.y = y;
      g.add(e);
    }
    g.cot = new T.Mesh(new T.CylinderGeometry(.22, .22, 9, 10, 1, true).translate(0, 4.5, 0), new T.MeshBasicMaterial({map: soc, color: '#ffe08a', transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending}));
    g.du = new T.Mesh(to_(new T.SphereGeometry(2.6, 14, 6, 0, 6.2832, 0, 1.25).translate(0, 2.6, 0), '#d8452e'), new T.MeshStandardMaterial({vertexColors: true, side: T.DoubleSide, roughness: .9}));
    g.add(g.cot, g.du);
    scene.add(g);
    hom.push(g);
    return g;
  };
  const bom = [];
  return {
    // bo: vòng bo đang có; thung: các thùng tiếp tế
    canh(bo, thung, tg) {
      tuong.visible = bo.r > .5;
      tuong.position.set(TAM.x, cam.position.y - 22, TAM.z);
      tuong.scale.set(bo.r, 62, bo.r);
      soc.repeat.x = Math.max(4, Math.round(bo.r / 5));
      soc.offset.x = tg * .02 % 1;
      thung.forEach((q, i) => {
        const g = hom[i] || taoHom();
        g.visible = Math.hypot(q.x - cam.position.x, q.z - cam.position.z) < (q.to ? 450 : 110);
        g.position.set(q.x, q.y + q.cao, q.z);
        g.scale.setScalar(q.to ? 1.5 : 1);
        g.rotation.y = q.cao ? tg * .6 : i;
        g.du.visible = q.cao > 0;
        g.cot.material.color.set(q.to ? '#ff7ae0' : '#ffe08a');
        g.cot.scale.y = q.to ? 3 : .6;
      });
      for (let i = thung.length; i < hom.length; i++) hom[i].visible = false;
    },
    an() { tuong.visible = false; hom.forEach(g => { g.visible = false; }); },
    khoi(p, lua) { // xe hỏng: khói đen, cháy thì thêm lửa
      them({p: p.clone(), v: new T.Vector3(ra(-.4, .4), ra(1.6, 2.6), ra(-.4, .4)), tl: ra(1, 1.8), s: .5, s2: 2.4, c: '#2b2826'});
      if (lua) them({p: p.clone(), v: new T.Vector3(ra(-.5, .5), ra(1, 2), ra(-.5, .5)), tl: ra(.3, .6), s: .9, s2: .3, c: '#ff8a2a', lua: 2});
    },
    bui(p) { them({p: p.clone(), v: new T.Vector3(ra(-.6, .6), ra(.4, 1), ra(-.6, .6)), tl: ra(.5, .9), s: .5, s2: 1.9, c: '#a9977a'}); },
    vetDan(a, b, mau) {
      if (vet.length >= N_VET)
        vet.shift();
      vet.push({a: a.clone(), b: b.clone(), t: 0, mau});
    },
    luaNong(p, to = 1) {
      if (nong.length >= N_NONG) nong.shift();
      nong.push({p: p.clone(), t: 0, s: (.42 + Math.random() * .2) * to, xoay: Math.random() * 6.28});
      them({p: p.clone(), v: new T.Vector3(), tl: .06, s: .75 * to, s2: .5 * to, c: '#ff9a3c', lua: .9});
      if (p.distanceTo(cam.position) < 14) them({p: p.clone(), v: new T.Vector3(ra(-.2, .2), ra(.3, .7), ra(-.2, .2)), tl: ra(.3, .5), s: .10, s2: .42 * to, c: '#8f8a82', mo: .35});
    },
    // vỏ đạn văng sang phải người bắn, nảy trên mặt đất cao `dat`
    voDan(p, yaw, dat) {
      if (p.distanceTo(cam.position) > 16) return;
      if (roi.length > N_VO + N_MANH) roi.shift();
      const a = ra(1.4, 2.3), s = Math.sin(yaw), c = Math.cos(yaw);
      roi.push({vo: 1, p: p.clone(), v: new T.Vector3(-c * a - s * .3, ra(1.4, 2.2), s * a - c * .3), dat, x: ra(0, 6), w: ra(12, 30), t: 0, tl: 1.1, s: 1});
    },
    // lỗ đạn dán lên tường; n: hướng mặt tường
    loDan(p, n) {
      q1.setFromUnitVectors(Z, n);
      m.compose(v.copy(p).addScaledVector(n, .012), q1.multiply(q0.setFromAxisAngle(Z, ra(0, 6.28))), s.setScalar(ra(.10, .15)));
      loI.setMatrixAt(soLo % N_LO, m);
      loI.setColorAt(soLo++ % N_LO, c.set('#fff'));
      loI.count = Math.min(soLo, N_LO);
      loI.instanceMatrix.needsUpdate = loI.instanceColor.needsUpdate = true;
    },
    xoaLo() { soLo = loI.count = 0; },
    // chỗ đạn trúng: người thì tóe đỏ, còn lại tóe lửa và bụi. n: hướng mặt bị bắn
    trung(p, mau, n) {
      const d = p.distanceTo(cam.position), it = d > 45 ? .4 : 1;
      for (let i = 0; i < 3 * it; i++)
        them({p: p.clone(), v: new T.Vector3(ra(-.7, .7) + (n?.x || 0) * 1.3, ra(.2, 1.3), ra(-.7, .7) + (n?.z || 0) * 1.3), tl: ra(.3, .6), s: .12, s2: mau ? .42 : ra(.5, .8), c: mau ? '#a3150f' : '#b7ab95', mo: .7});
      for (let i = 0; i < (mau ? 4 : 7) * it; i++) {
        if (tia.length >= N_TIA) tia.shift();
        tia.push({p: p.clone(), v: new T.Vector3(ra(-3, 3) + (n?.x || 0) * 4, ra(.5, 4.5), ra(-3, 3) + (n?.z || 0) * 4), t: 0, tl: ra(.14, .34), c: mau ? '#ff2a14' : '#ffc061', r: .018});
      }
      if (!mau) them({p: p.clone(), v: new T.Vector3(), tl: .07, s: .34, s2: .12, c: '#ffd27a', lua: 2});
    },
    // tên lửa: luồng lửa khói phụt ra sau ống phóng; h: hướng bắn
    phut(p, h) {
      for (let i = 0; i < 6; i++) them({p: p.clone(), v: h.clone().multiplyScalar(-ra(3, 9)).add(v.set(ra(-.6, .6), ra(0, .8), ra(-.6, .6))), tl: ra(.5, 1), s: .3, s2: ra(1.2, 2), c: '#a8a49c', mo: .7});
      them({p: p.clone(), v: h.clone().multiplyScalar(-6), tl: .14, s: 1.2, s2: .5, c: '#ffb04a', lua: 1.6});
    },
    // vệt của tên lửa đang bay: đốm lửa ngay đuôi, khói trắng nở dần
    duoi(p, h) {
      them({p: p.clone(), v: h.clone().multiplyScalar(40), tl: .07, s: .9, s2: .5, c: '#ffb55a', lua: 2});
      them({p: p.clone(), v: new T.Vector3(ra(-.3, .3), ra(.1, .5), ra(-.3, .3)), tl: ra(.7, 1.1), s: .38, s2: 1.5, c: '#d6d2ca', mo: .7});
    },
    // to: nổ to gấp mấy lần quả bom thường
    no(p, choang, to = 1) {
      const g = p.clone().add(v.set(0, .7, 0));
      if (to > 1) { // tên lửa: thêm lớp lửa khói vòng ngoài, số hạt vẫn có trần; cột khói cao để nổ sau nhà vẫn thấy
        for (let i = 0; i < 6; i++) them({p: g.clone().add(v.set(ra(-.6, .6), i * 1.2, ra(-.6, .6))), v: new T.Vector3(ra(-.5, .5), 5 + i * 3.2, ra(-.5, .5)), tl: ra(2.4, 3.4), s: 1.6, s2: 5 + i * .5, c: i % 2 ? '#4a433d' : '#6b6157', mo: .85});
        for (let i = 0; i < 9; i++) {
          const a = i * .7 + ra(0, .5), x = Math.cos(a), z = Math.sin(a);
          them({p: g.clone().add(v.set(x * 1.6, ra(0, 1), z * 1.6)), v: new T.Vector3(x * ra(5, 9), ra(.8, 3), z * ra(5, 9)), tl: ra(.35, .6), s: 1.4, s2: ra(3, 4.4), c: i % 2 ? '#ff7a22' : '#ffae45', lua: 1.2});
          if (i % 2) them({p: g.clone(), v: new T.Vector3(x * 4, ra(3, 6), z * 4), tl: ra(1.8, 2.8), s: 1.4, s2: ra(4.5, 6.5), c: '#35302c', cham: .2, mo: .8});
        }
      }
      them({p: g, v: new T.Vector3(), tl: .13, s: 4 * to, s2: choang ? 12 : 6.5 * to, c: choang ? '#f2f8ff' : '#ffcf80', lua: choang ? 3 : 1.7});
      if (vong.length >= N_VONG) vong.shift();
      vong.push({p: p.clone().add(v.set(0, .12, 0)), t: 0, tl: .42, s: choang ? 12 : 8 * to, c: choang ? '#cfe4ff' : '#c98a4a'});
      for (let i = 0; i < (choang ? 8 : 16); i++) { // cầu lửa nở ra rồi tắt dần thành khói
        const a = ra(0, 6.28), k = ra(.6, choang ? 4 : 4.6), h = ra(.8, 5);
        if (!choang && i < 11) them({p: g.clone(), v: new T.Vector3(Math.cos(a) * k, h, Math.sin(a) * k), tl: ra(.32, .62), s: ra(.7, 1.2), s2: ra(1.8, 3), c: i % 3 ? '#ff8a30' : '#ffb850', lua: 1.15});
        them({p: g.clone(), v: new T.Vector3(Math.cos(a) * k * .7, h * .75 + .5, Math.sin(a) * k * .7), tl: ra(1.1, choang ? 1.6 : 2.4), s: ra(.6, 1.1), s2: ra(2.6, 4.2), c: choang ? '#d5dbe2' : i % 3 ? '#3b3632' : '#5c5148', cham: choang ? 0 : ra(.16, .3), mo: .8});
      }
      for (let i = 0; i < (choang ? 14 : 30); i++) {
        if (tia.length >= N_TIA) tia.shift();
        const a = ra(0, 6.28), k = ra(4, 13);
        tia.push({p: g.clone(), v: new T.Vector3(Math.cos(a) * k, ra(2, 11), Math.sin(a) * k), t: 0, tl: ra(.3, .8), c: choang ? '#dcebff' : '#ffb04a', r: .035});
      }
      for (let i = 0; i < 12 && !choang; i++) {
        if (roi.length > N_VO + N_MANH) roi.shift();
        const a = ra(0, 6.28), k = ra(2, 7);
        roi.push({p: g.clone(), v: new T.Vector3(Math.cos(a) * k, ra(3, 8), Math.sin(a) * k), dat: p.y, x: ra(0, 6), w: ra(5, 18), t: 0, tl: ra(1.2, 2), s: ra(.05, .14), c: i % 2 ? '#4a4038' : '#79695a'});
      }
    },
    bom,
    ve(dt) {
      vetI.count = 0;
      for (let i = vet.length; i--;) {
        const q = vet[i];
        q.t += dt;
        const L = q.a.distanceTo(q.b), dau = Math.min(L, q.t * 260), duoi = Math.max(0, dau - 9);
        if (duoi >= L - .01 || q.t > .6) {
          vet.splice(i, 1);
          continue;
        }
        u.subVectors(q.b, q.a).normalize();
        v.copy(q.a).addScaledVector(u, duoi);
        w.subVectors(cam.position, v).cross(u).normalize();
        s.crossVectors(u, w);
        m.makeBasis(u.multiplyScalar(dau - duoi), w.multiplyScalar(.05), s).setPosition(v);
        vetI.setMatrixAt(vetI.count, m);
        vetI.setColorAt(vetI.count++, c.set(q.mau).multiplyScalar(1.6));
      }
      luaI.count = khoiI.count = 0;
      for (let i = hat.length; i--;) {
        const q = hat[i];
        q.t += dt;
        const k = q.t / q.tl;
        if (k >= 1) {
          hat.splice(i, 1);
          continue;
        }
        q.p.addScaledVector(q.v, dt);
        q.v.multiplyScalar(1 - Math.min(1, dt * 2.6));
        if (q.cham && q.t < q.cham) continue; // khói đợi lửa bớt rồi mới hiện
        const e = q.lua ? luaI : khoiI;
        if (e.count >= N_HAT)
          continue;
        const co = (q.s + (q.s2 - q.s) * Math.sqrt(k)) * (q.lua ? 1 : 1 - k * k);
        m.compose(q.p, q1.copy(cam.quaternion).multiply(q0.setFromAxisAngle(Z, q.xoay + q.t * .5)), s.setScalar(co));
        e.setMatrixAt(e.count, m);
        e.setColorAt(e.count++, c.set(q.c).multiplyScalar(q.lua ? q.lua * (1 - k) : 1));
      }
      nongI.count = 0;
      for (let i = nong.length; i--;) {
        const q = nong[i];
        if (q.t > .05) { nong.splice(i, 1); continue; }
        m.compose(q.p, q1.copy(cam.quaternion).multiply(q0.setFromAxisAngle(Z, q.xoay)), s.setScalar(q.s * (1 - q.t * 6)));
        nongI.setMatrixAt(nongI.count, m);
        nongI.setColorAt(nongI.count++, c.setScalar(1.7));
        q.t += dt; // cộng sau khi vẽ: máy chậm mấy thì ngọn lửa cũng hiện được một khung
      }
      tiaI.count = 0;
      for (let i = tia.length; i--;) { // tia lửa: vệt ngắn dọc theo hướng bay
        const q = tia[i], k = (q.t += dt) / q.tl;
        if (k >= 1) { tia.splice(i, 1); continue; }
        q.v.y -= 11 * dt;
        q.p.addScaledVector(q.v, dt);
        u.copy(q.v);
        const l = u.length() || 1;
        u.multiplyScalar(1 / l);
        w.subVectors(cam.position, q.p).cross(u).normalize();
        s.crossVectors(u, w);
        m.makeBasis(u.multiplyScalar(Math.min(.5, .04 + l * .026)), w.multiplyScalar(q.r * (1.6 - k)), s).setPosition(q.p);
        tiaI.setMatrixAt(tiaI.count, m);
        tiaI.setColorAt(tiaI.count++, c.set(q.c).multiplyScalar(2.6 * (1 - k)));
      }
      vongI.count = 0;
      for (let i = vong.length; i--;) {
        const q = vong[i], k = (q.t += dt) / q.tl;
        if (k >= 1) { vong.splice(i, 1); continue; }
        m.compose(q.p, q0.identity(), s.setScalar(q.s * (1 - (1 - k) ** 3)));
        vongI.setMatrixAt(vongI.count, m);
        vongI.setColorAt(vongI.count++, c.set(q.c).multiplyScalar(.8 * (1 - k)));
      }
      voI.count = manhI.count = 0;
      for (let i = roi.length; i--;) {
        const q = roi[i], e = q.vo ? voI : manhI;
        if ((q.t += dt) > q.tl) { roi.splice(i, 1); continue; }
        q.v.y -= 12 * dt;
        q.p.addScaledVector(q.v, dt);
        if (q.p.y < q.dat + .02 && q.v.y < 0) { q.p.y = q.dat + .02; q.v.set(q.v.x * .5, -q.v.y * .35, q.v.z * .5); q.w *= .5; }
        if (e.count >= (q.vo ? N_VO : N_MANH)) continue;
        m.compose(q.p, q0.setFromEuler(e0.set(q.x, q.t * q.w, q.x * 2)), s.setScalar(q.s));
        e.setMatrixAt(e.count, m);
        e.setColorAt(e.count++, c.set(q.c || '#fff'));
      }
      loI.visible = loI.count > 0;
      for (const e of [vetI, luaI, khoiI, nongI, tiaI, vongI, voI, manhI]) {
        e.visible = e.count > 0;
        e.instanceMatrix.needsUpdate = e.instanceColor.needsUpdate = e.visible;
      }
    }
  };
}
