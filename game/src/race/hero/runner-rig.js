// Người chạy: khung cử động, bóng dưới chân, khiên, và các dáng riêng của game
import {HOI_SINH} from '../../data/tracks.js';
import * as T from 'three';


// Khiên: sáng ở viền, giữa trong suốt để vẫn nhìn rõ người bên trong
const voKhien = () => {
  const m = new T.MeshBasicMaterial({color: '#6fd0ff', transparent: true, opacity: .2, depthWrite: false, blending: T.AdditiveBlending, fog: false});
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN_, vV_;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvN_ = normalize(normalMatrix * position); vV_ = normalize(-mvPosition.xyz);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN_, vV_;')
      .replace('#include <opaque_fragment>', 'float vien_ = pow(1. - abs(dot(normalize(vN_), normalize(vV_))), 2.2); diffuseColor.a *= .2 + vien_ * 2.6;\n#include <opaque_fragment>');
  };
  return m;
};

export function nguoiChay(game) {
  const {cy, scene, cl} = game;


  // ---- khung cử động: chỉ có khớp, không có hình. hero-model.js đọc góc của các khớp này.
  const nguoiChay = q => {
    const g = new T.Group(), th = new T.Group();
    g.add(th);
    const khop = (cha, x, y) => {
      const e = new T.Group();
      e.position.set(x, y, 0);
      cha.add(e);
      return e;
    };
    const hong = khop(th, 0, .94), than = khop(th, 0, 1.02), dau = khop(th, 0, 1.52);
    const tay = s => {
      const v = khop(th, s * .205, 1.44);
      return [v, khop(v, 0, -.27)];
    };
    const chan = s => {
      const v = khop(th, s * .085, .9), k = khop(v, 0, -.42);
      return [v, k, khop(k, 0, -.41)];
    };
    const L = tay(-1), RR = tay(1), l = chan(-1), r = chan(1);
    const bong = new T.Mesh(new T.PlaneGeometry(1.25, 1.25), bM);
    bong.rotation.x = -Math.PI / 2;
    bong.renderOrder = 2;
    scene.add(bong);
    scene.add(g);
    const cot = new T.Mesh(new T.CylinderGeometry(.74, .56, 1.9, 32, 1, true).translate(0, .95, 0), new T.MeshBasicMaterial({
      color: q.mau, transparent: true, opacity: 0, side: 2, depthWrite: false, blending: T.AdditiveBlending,
      alphaMap: cotT
    }));
    cot.visible = false;
    scene.add(cot);
    const kh = new T.Mesh(new T.IcosahedronGeometry(1.02, 4), voKhien());
    kh.position.y = .95;
    kh.scale.set(.75, 1, .75);
    kh.visible = false;
    g.add(kh);
    return {g, th, hong, than, dau, L, R: RR, l, r, bong, cot, kh};
  };

  const cv = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  const bM = new T.MeshBasicMaterial({
    color: '#000',
    transparent: true,
    opacity: .6,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    alphaMap: cv(64, 64, (c, w) => {
      const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
      g.addColorStop(0, '#fff');
      g.addColorStop(.45, '#999');
      g.addColorStop(1, '#000');
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
    })
  });

  const cotT = cv(4, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#000');
    g.addColorStop(.55, '#1c1c1c');
    g.addColorStop(.86, '#787878');
    g.addColorStop(1, '#fff');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });

  const dang = (o, r) => {
    const f = r.pha, v = cl(r.v / 8, 0, 1.35), s = Math.sin(f), c = Math.cos(f), x = o, bay = r.h > .02;
    const ch = (q, s, c) => {
      q[0].rotation.x = -(.16 + s * .92) * v - (1 - v) * .0;
      q[1].rotation.x = .12 + (.25 + 1.25 * Math.max(0, c) + .25 * Math.max(0, -s)) * v;
      q[2].rotation.x = -.1 + .35 * Math.max(0, -s) * v;
    };
    x.l[0].rotation.z = x.r[0].rotation.z = 0;
    if (r.st > 0 && !['ho', 'nom'].includes(r.kieu)) {
      const k = cl((HOI_SINH - r.st) * 6, 0, 1);
      x.th.rotation.x = 1.42 * k;
      x.th.position.y = .13 * k;
      ch(x.l, .0, 0);
      ch(x.r, 0, 0);
      x.l[1].rotation.x = .5 * k;
      x.r[1].rotation.x = .2;
      x.L[0].rotation.set(-2.5 * k, 0, -.5);
      x.R[0].rotation.set(-2.3 * k, 0, .5);
      x.L[1].rotation.x = x.R[1].rotation.x = -.6;
      x.dau.rotation.x = -.5 * k;
      return;
    }
    if (r.st > 0 && r.kieu == 'nom') {
      const w = Math.sin(r.st * 8) * .12;
      x.th.rotation.x = .12;
      x.th.position.y = -.06;
      x.th.rotation.y = w;
      for (const q of[x.l, x.r]) {
        q[0].rotation.x = -.35;
        q[1].rotation.x = .6;
        q[2].rotation.x = -.2;
      }
      x.L[0].rotation.set(-1.5 + w, 0, -.25);
      x.R[0].rotation.set(-1.5 - w, 0, .25);
      x.L[1].rotation.x = x.R[1].rotation.x = -.5;
      x.dau.rotation.x = -.2;
      return;
    }
    if (r.st > 0) {
      const k = cl((HOI_SINH - r.st) * 6, 0, 1), w = Math.sin(r.st * 9) * .18;
      x.th.rotation.x = 0;
      x.th.position.y = -.82 * k;
      ch(x.l, 0, 0);
      ch(x.r, 0, 0);
      x.L[0].rotation.set(-2.7 + w, 0, -.35);
      x.R[0].rotation.set(-2.7 - w, 0, .35);
      x.L[1].rotation.x = x.R[1].rotation.x = -.35;
      x.dau.rotation.x = -.25;
      return;
    }
    x.dau.rotation.x = -.1 * v;
    x.th.rotation.x = .17 * v;
    x.th.position.y = (Math.abs(c) * .07 - .035) * v;
    x.th.rotation.y = s * .1 * v;
    x.than.rotation.y = -s * .2 * v;
    if (r.xong && r.v < .5) {
      const w = Math.sin(game.tg * 8) * .2;
      ch(x.l, 0, 0);
      ch(x.r, 0, 0);
      x.L[0].rotation.set(-2.8, 0, -.35 + w);
      x.R[0].rotation.set(-2.8, 0, .35 + w);
      x.L[1].rotation.x = x.R[1].rotation.x = -.2;
      return;
    }
    if (bay) {
      x.l[0].rotation.x = -1.15;
      x.l[1].rotation.x = 1;
      x.r[0].rotation.x = .55;
      x.r[1].rotation.x = .95;
      x.L[0].rotation.set(.7, 0, -.35);
      x.R[0].rotation.set(-1.1, 0, .35);
      x.L[1].rotation.x = x.R[1].rotation.x = -1.1;
      return;
    }
    if (r.dangC) { // cưỡi ngựa hoặc lướt trên lưng rồng: chân đứng yên, người nhún theo
      const cuoi = r.dangC == 'cuoi', n = Math.sin(game.tg * (cuoi ? 16 : 7));
      x.th.rotation.set(cuoi ? .22 : .12, cuoi ? 0 : .55, 0);
      x.th.position.y = cuoi ? .03 * n : -.1 + .03 * n;
      x.than.rotation.y = 0;
      for (const [q, k] of [[x.l, -1], [x.r, 1]]) {
        q[0].rotation.x = cuoi ? -.75 : -.45 * k - .15;
        q[0].rotation.z = k * (cuoi ? .42 : .2);
        q[1].rotation.x = cuoi ? 1.15 : .6;
        q[2].rotation.x = -.2;
      }
      x.L[0].rotation.set(cuoi ? -.75 : -.5, 0, cuoi ? .1 : -.75);
      x.R[0].rotation.set(cuoi ? -.75 : .3, 0, cuoi ? -.1 : .75);
      x.L[1].rotation.x = x.R[1].rotation.x = cuoi ? -.55 : -.3;
      return;
    }
    ch(x.l, s, c);
    ch(x.r, -s, -c);
    x.L[0].rotation.set(s * .85 * v, 0, -.12);
    x.R[0].rotation.set(-s * .85 * v, 0, .12);
    x.L[1].rotation.x = -.15 - 1.35 * v;
    x.R[1].rotation.x = -.15 - 1.35 * v;
  };

  Object.assign(game, {nguoiChay, cv, bM, dang});
}
