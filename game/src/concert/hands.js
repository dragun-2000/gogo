// Hưởng ứng của người chơi ngay trong xã: dáng nhân vật (vỗ tay, thả tim, tung giấy, thả đèn, nhảy múa, vẫy que sáng) và hình 3D bay ra từ tay.
// Dáng đặt lên khung khớp của game (race/hero/runner-rig.js): L là tay phải nhân vật, R là tay trái; village/draw.js gọi `dang` cho từng người.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {tranh} from './kit.js';

const {sin, cos, PI, abs, max, min, floor, random} = Math, TAU = PI * 2;
const em = x => (x = max(0, min(1, x)), x * x * (3 - 2 * x)), rn = (a, b) => a + random() * (b - a);
export const LAM = [
  {n: 'Vỗ tay', dai: 2.2}, {n: 'Thả tim', dai: 2.4}, {n: 'Giấy màu', dai: 1.6}, {n: 'Đèn trời', dai: 3}, {n: 'Nhảy múa', dai: 9}, {n: 'Que sáng', dai: 9}
];

const J = (e, x, y = 0, z = 0) => e.rotation.set(x, y, z);
const tay = (o, a, b, c, d) => { J(o.L[0], a[0], 0, a[1]); J(o.L[1], b[0], 0, b[1] || 0); J(o.R[0], c[0], 0, c[1]); J(o.R[1], d[0], 0, d[1] || 0); };
const doi = (o, x, z, kx, kz) => tay(o, [x, z], [kx, kz], [x, -z], [kx, -kz]); // hai tay đối nhau
const chan = (o, k, lech = 0) => { // nhún: hai gối cùng gập, `lech` nhấc một chân
  for (const [q, s] of [[o.l, 1], [o.r, -1]]) { const a = k + max(0, lech * s) * .9; J(q[0], -a, 0, s * -.06); J(q[1], a * 2); J(q[2], -a); }
  o.th.position.y = -.83 * (1 - cos(k));
};
// i: việc trong LAM, t: giây từ lúc bấm, p: phách của bài đang hát; di: đang đi thì chỉ tay làm, chân vẫn bước
function dat(o, i, t, p, di) {
  const s = sin(p * PI), s2 = sin(p * PI * .5), n = abs(s);
  if (!di) {
    o.th.position.set(0, 0, 0); J(o.th, 0); J(o.than, 0); J(o.hong, 0); J(o.dau, 0);
    chan(o, .14 + .2 * (1 - n));
    o.th.rotation.z = .05 * s2; o.dau.rotation.z = -.08 * s2;
  }
  if (i == 0) { const k = max(0, cos(t * 15)) ** 2; doi(o, -1.5, -.12 + .46 * k, -.75); }
  else if (i == 1) { const k = em(t * 4); doi(o, -2.95 * k, -.52, -.1, 1.15 * k); }
  else if (i == 2) { const k = em((t - .22) * 5); doi(o, -.5 - 2.3 * k, -.2 - .35 * k, -1.7 * (1 - k) - .15); if (!di) o.th.position.y += .22 * max(0, sin(min(1, max(0, t - .2) * 2) * PI)); }
  else if (i == 3) { const k = em(t / 1.3); doi(o, -1.1 - 1.75 * k, -.12 - .2 * k, -.75 + .6 * k); if (!di) J(o.dau, -.32 * k); }
  else if (i == 5) tay(o, [-2.75, -.1 + .5 * s2], [-.12], [-.55, .5], [-1.5, -.5]);
  else if (i == 4) {
    const u = floor(p / 8) % 4, v = p % 4, b = floor(p) % 2 ? 1 : -1;
    if (u == 0) { chan(o, .1 + .28 * (1 - n), b * .35 * n); tay(o, [-2.85, -.35 + .42 * s2], [-.25], [-2.85, .35 + .42 * s2], [-.25]); o.th.rotation.z = -.12 * s2; o.th.position.x = .12 * s2; }
    else if (u == 1) { const k = n ** .6; chan(o, .3 - .2 * k, b * .5 * k); tay(o, b > 0 ? [-2.8 * k, -.25] : [-.5, -.35], [b > 0 ? -.3 : -1.7], b < 0 ? [-2.8 * k, .25] : [-.5, .35], [b < 0 ? -.3 : -1.7]); J(o.than, 0, b * .35 * k); }
    else if (u == 2) { const a = p * TAU; tay(o, [-1.05 + .3 * sin(a), .12], [-1.45 + .3 * cos(a), .5], [-1.05 - .3 * sin(a), -.12], [-1.45 - .3 * cos(a), -.5]); o.th.position.x = .16 * s2; o.th.rotation.y = .4 * s2; }
    else { const q = v < 2 ? em(v / 1.8) : 1; o.th.rotation.y = q * TAU; doi(o, -1.6 - 1.2 * q, -.75 + .3 * q, -.25); if (v > 2) { chan(o, .1); o.th.position.y = .34 * n; } }
  }
}
const tra = o => { for (const e of [o.th, o.than, o.hong, o.dau, ...o.L, ...o.R, ...o.l, ...o.r]) J(e, 0); o.th.position.set(0, 0, 0); };

// ---- hình bay ra
const HINH = [
  c => { c.strokeStyle = '#ffe9a8'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(64 + cos(a) * 22, 64 + sin(a) * 22); c.lineTo(64 + cos(a) * 52, 64 + sin(a) * 52); c.stroke(); } },
  c => { const g = c.createRadialGradient(52, 44, 6, 64, 64, 62); g.addColorStop(0, '#ffc4d4'); g.addColorStop(.45, '#ff4f7e'); g.addColorStop(1, '#d8123c'); c.fillStyle = g; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(-10, 62, 14, 8, 64, 38); c.bezierCurveTo(114, 8, 138, 62, 64, 112); c.fill(); }
];
const MAU = ['#ff3b4e', '#ffd23a', '#ff8ac0', '#39d08a', '#4ac8ff', '#ffffff'];

export function dungTay(game, the) {
  const nho = [], giay = [], den = [], que = new Map(); // đang bay
  const anh = HINH.map(f => tranh(128, 128, f));
  const kho = Array.from({length: SUC ? 24 : 48}, () => { const e = new T.Sprite(new T.SpriteMaterial({map: anh[1], transparent: true, depthWrite: false, fog: false, toneMapped: false})); e.visible = false; the.add(e); return e; });
  const N = SUC ? 120 : 260, to = new T.InstancedMesh(new T.PlaneGeometry(.075, .11), new T.MeshBasicMaterial({side: T.DoubleSide, fog: false}), N), M = new T.Object3D(), mau = new T.Color();
  to.frustumCulled = false; to.count = N; the.add(to);
  for (let i = 0; i < N; i++) { to.setColorAt(i, mau.set(MAU[i % 6])); M.scale.setScalar(0); M.updateMatrix(); to.setMatrixAt(i, M.matrix); giay.push({t: 9}); }
  let toI = 0;
  const vo = new T.LatheGeometry([[.15, -.21], [.18, -.05], [.19, .1], [.15, .21], [0, .25]].map(q => new T.Vector2(...q)), 14), khoDen = Array.from({length: SUC ? 6 : 14}, () => {
    const e = new T.Mesh(vo, new T.ShaderMaterial({side: T.DoubleSide, transparent: true, uniforms: {k: {value: 1}}, vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform float k;void main(){float d=smoothstep(.25,-.22,y);gl_FragColor=vec4(mix(vec3(1.,.34,.08),vec3(1.,.82,.4),d*d)*(.6+1.5*d*d),k);\n#include <colorspace_fragment>\n}'}));
    e.visible = false; the.add(e); return e;
  });
  // que sáng cầm tay
  const hQue = new T.CapsuleGeometry(.032, .5, 4, 10).translate(0, .3, 0), khoQue = Array.from({length: SUC ? 6 : 14}, (_, i) => { const e = new T.Mesh(hQue, new T.MeshBasicMaterial({color: ['#ff4f93', '#ffd34d', '#4ac8ff', '#5fe07a', '#ff5a2e'][i % 5], toneMapped: false, fog: false})); e.visible = false; the.add(e); return e; });

  // i: loại, (x, y, z): chỗ bay ra; co: cỡ, lớn hơn khi nhìn từ trên cao
  const phat = (i, x, y, z, co = 1) => {
    if (i < 2) for (let k = 0; k < (i ? 3 : 4); k++) { const e = kho.find(q => !q.visible); if (!e) return; e.material.map = anh[i]; e.visible = true; nho.push({e, i, t: -k * .18, dai: i ? 2.4 : .7, x: x + rn(-.35, .35) * co, y: y + (i ? .2 : -.55) * co, z: z + rn(-.35, .35) * co, co, l: rn(0, 6)}); }
    if (i == 2) for (let k = 0; k < (SUC ? 24 : 46); k++) { const q = giay[toI = (toI + 1) % N], a = rn(0, TAU), v = rn(.4, 1.7) * co; Object.assign(q, {t: 0, x, y, z, vx: cos(a) * v, vz: sin(a) * v, vy: rn(3.2, 5.6) * co, a: rn(0, 6), b: rn(4, 11), co: co ** .8}); }
    if (i == 3) { const e = khoDen.find(q => !q.visible); if (!e) return; e.visible = true; e.scale.setScalar(co); den.push({e, t: 0, x, y: y + .1, z, l: rn(0, 6), co}); }
  };
  const v = new T.Vector3(), w = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  let phach = 0;
  return {
    phat,
    // bắt đầu một việc cho người q (vt của mình, hay một mục trong xa.nguoi)
    // noi: đang nhảy thì nối tiếp, không giật về đầu
    lam(q, i, noi) { if (noi && q.tet?.i == i) q.tet.t0 = game.tg - .5; else q.tet = {i, t0: game.tg, bat: 0}; },
    thoi(q) { q.tet = null; },
    dang(q, r) {
      const a = q.tet, o = r.o;
      if (!a) { if (o.dangTet) { tra(o); o.dangTet = 0; } return; }
      const t = game.tg - a.t0, di = q.toc > .4 || r.h > .02;
      if (t > LAM[a.i].dai || r.dangC || q.cuoi || a.i == 4 && di && t > .4) { q.tet = null; return; }
      if (r.ra) return; // đang ra chiêu thì chiêu được ưu tiên
      dat(o, a.i, t, phach, di);
      o.dangTet = 1;
      if (di) r.ra = a; else r.dangC = 'tet';
      const cho = [.35, .5, .4, 1.5][a.i];
      if (cho != null && !a.bat && t > cho) { a.bat = 1; phat(a.i, q.x, q.y + r.h + (a.i == 3 ? 2 : 1.75), q.z); }
      if (a.i == 5) que.set(r, game.tg);
    },
    ve(p, dt) {
      phach = p;
      for (let i = nho.length; i--;) {
        const q = nho[i], u = (q.t += dt) / q.dai;
        if (u >= 1) { q.e.visible = false; nho.splice(i, 1); continue; }
        q.e.material.opacity = u < 0 ? 0 : min(1, u * 8) * (1 - em((u - .6) / .4));
        q.e.position.set(q.x + (q.i ? .16 * sin(q.t * 3 + q.l) * q.co : 0), q.y + (q.i ? 1.5 : .3) * max(0, u) * q.co, q.z);
        q.e.scale.setScalar((q.i ? .34 : .2 + .5 * max(0, u)) * q.co);
      }
      giay.forEach((q, i) => {
        if (q.t > 5) return;
        q.t += dt; q.vy = max(-1.1, q.vy - 7.5 * dt); q.vx *= 1 - .8 * dt; q.vz *= 1 - .8 * dt;
        q.x += (q.vx + .3 * sin(q.t * 3 + q.a)) * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        M.position.set(q.x, q.y, q.z); M.rotation.set(q.a + q.t * q.b, q.t * q.b * .6, q.a); M.scale.setScalar(q.t > 5 ? 0 : q.co * min(1, (5 - q.t) * 2)); M.updateMatrix(); to.setMatrixAt(i, M.matrix); to.instanceMatrix.needsUpdate = true;
      });
      for (let i = den.length; i--;) {
        const q = den[i]; q.t += dt;
        if (q.t > 26) { q.e.visible = false; den.splice(i, 1); continue; }
        q.e.position.set(q.x + sin(q.t * .5 + q.l) * .5 * min(1, q.t / 4), q.y + q.t * (.5 + .05 * q.t) * q.co ** .5, q.z + cos(q.t * .4 + q.l) * .4 * min(1, q.t / 4));
        q.e.material.uniforms.k.value = min(1, q.t * 3) * (1 - em((q.t - 21) / 5));
      }
      let n = 0;
      for (const [r, luc] of que) {
        const e = khoQue[n], h = r.o.hero;
        if (game.tg - luc > .1 || !h || !e) { que.delete(r); continue; }
        n++;
        h.root.updateWorldMatrix(true, true);
        h.bones.find(b => b.name == 'RightHand').getWorldPosition(v); h.bones.find(b => b.name == 'RightForeArm').getWorldPosition(w);
        e.position.copy(v); e.quaternion.setFromUnitVectors(Y, w.subVectors(v, w).normalize()); e.visible = true;
      }
      for (let i = n; i < khoQue.length; i++) khoQue[i].visible = false;
    }
  };
}
