// Vệt đạn, lửa đầu nòng, bụi chỗ đạn trúng, khói lửa bom, vòng và cột sáng ở các điểm. Mỗi loại một lần vẽ.
import * as T from 'three';
import {DIEM, DOI, R_DIEM} from './rules.js';

const N_VET = 40, N_HAT = 140;
export function hieuUng({scene, cam, P}) {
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

  // năm điểm: vòng trên đất và cột sáng
  const diem = DIEM.map(d => {
    const g = new T.Group(), p = P(d.m, 0);
    g.position.copy(p);
    const vl = o => new T.MeshBasicMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, ...o});
    const vong = new T.Mesh(new T.RingGeometry(R_DIEM - .28, R_DIEM, 56).rotateX(-Math.PI / 2), vl({opacity: .8, depthTest: true}));
    vong.position.y = .16;
    const cot = new T.Mesh(new T.CylinderGeometry(.5, .5, 16, 14, 1, true).translate(0, 8, 0), vl({opacity: .22, alphaMap: anh((x, n) => {
      const q = x.createLinearGradient(0, 0, 0, n);
      q.addColorStop(0, '#000');
      q.addColorStop(1, '#fff');
      x.fillStyle = q;
      x.fillRect(0, 0, n, n);
    })}));
    g.add(vong, cot);
    g.visible = false;
    scene.add(g);
    return {g, vong, cot};
  });
  const bom = [];
  return {
    diem,
    toMau(v, dang) { // v: ván đấu; dang: các điểm đang tranh
      diem.forEach((d, i) => {
        const mau = v.chu[i] < 0 ? '#ffe9b0' : DOI[v.chu[i]].mau, k = dang.has(i);
        d.g.visible = true;
        d.vong.material.color.set(mau);
        d.cot.material.color.set(mau);
        d.vong.material.opacity = k ? .9 : .28;
        d.cot.visible = k;
      });
    },
    an() { diem.forEach(d => { d.g.visible = false; }); },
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
    ve(dt, tg) {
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
      for (const d of diem)
        d.cot.material.opacity = .20 + .06 * Math.sin(tg * 3);
    }
  };
}
