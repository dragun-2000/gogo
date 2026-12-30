// Vệt đạn, lửa đầu nòng, bụi chỗ đạn trúng, khói lửa bom, tường vòng bo, thùng tiếp tế. Mỗi loại một lần vẽ.
import * as T from 'three';
import {TAM} from './zone.js';

const N_VET = 40, N_HAT = 140;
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
  const khoiI = bo(N_HAT, new T.PlaneGeometry(1, 1), {map: tron, opacity: .75});
  const vet = [], hat = [];
  const m = new T.Matrix4(), v = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
  const them = q => {
    if (hat.length > N_HAT * 1.6)
      hat.shift();
    hat.push({t: 0, ...q});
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
      them({p: p.clone(), v: v.set(0, 0, 0).clone(), tl: .055, s: .42 * to, s2: .22 * to, c: '#ffc56b', lua: 3});
    },
    trung(p, mau) { // bụi và tia lửa chỗ đạn trúng
      for (let i = 0; i < 3; i++)
        them({p: p.clone(), v: new T.Vector3(ra(-1, 1), ra(.4, 1.8), ra(-1, 1)), tl: ra(.25, .5), s: .12, s2: .5, c: mau ? '#9c1f18' : '#b9ad97'});
      if (!mau)
        them({p: p.clone(), v: new T.Vector3(), tl: .08, s: .25, s2: .1, c: '#ffd27a', lua: 2});
    },
    no(p, choang) {
      const n = choang ? 12 : 26;
      them({p: p.clone().add(v.set(0, .8, 0)), v: new T.Vector3(), tl: choang ? .28 : .3, s: 3, s2: choang ? 12 : 9, c: choang ? '#eaf4ff' : '#ffb04a', lua: 4});
      for (let i = 0; i < n; i++) {
        const a = ra(0, 6.28), k = ra(1, choang ? 4 : 7);
        them({p: p.clone().add(v.set(0, .4, 0)), v: new T.Vector3(Math.cos(a) * k, ra(1, 6), Math.sin(a) * k), tl: ra(.5, 1.3), s: ra(.5, 1), s2: ra(1.8, 3.4), c: choang ? '#cfd6de' : i % 3 ? '#4c463f' : '#ff7a22', lua: !choang && i % 3 == 0 ? 2.5 : 0});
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
        m.makeBasis(u.multiplyScalar(dau - duoi), w.multiplyScalar(.045), s).setPosition(v);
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
        const e = q.lua ? luaI : khoiI;
        if (e.count >= N_HAT)
          continue;
        const co = (q.s + (q.s2 - q.s) * Math.sqrt(k)) * (q.lua ? 1 : 1 - k * k);
        m.compose(q.p, cam.quaternion, s.setScalar(co));
        e.setMatrixAt(e.count, m);
        e.setColorAt(e.count++, c.set(q.c).multiplyScalar(q.lua ? q.lua * (1 - k) : 1));
      }
      for (const e of [vetI, luaI, khoiI]) {
        e.visible = e.count > 0;
        e.instanceMatrix.needsUpdate = e.instanceColor.needsUpdate = e.visible;
      }
    }
  };
}
