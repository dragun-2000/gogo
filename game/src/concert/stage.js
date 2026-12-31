// Sân khấu giữa Ngã Ba: sen nở quanh mặt trống đồng, cổng mái đình cong, cột sơn son rồng vàng quấn, đôi rồng chầu trên nóc.
// Khung riêng: gốc ở tâm giao lộ, z tới phía khán giả (phía nam), x sang phải khi nhìn từ khán giả lên, y lên.
import * as T from 'three';
import {linh} from '../race/skills/effects/mount-models.js';
import {Gom, Loa, SERIF, tranh} from './kit.js';
import {dungMan, SEN} from './screen.js';
import {dungSan} from './floor.js';
import {denLong as denLongHinh} from './decor.js';
import tepRong from '../models/mounts/dragon.model';

export const SAN = {cao: 1.3, x: 7.6, z0: -19, z1: -8.2, bang: 1.25, tron: 2.5}; // mặt sàn chính, nửa bề ngang đường băng, bán kính sàn tròn ở tâm giao lộ
export const MAI = 10.3, TX = 8.05; // đáy mái, chỗ hai cột cái

const {sin, cos, PI, abs, max, pow} = Math, TAU = PI * 2;
const VANG = {loai: 'vang'}, vangD = '#e9b04a', vangS = '#ffdf95', SON = '#a4161a';
const RA = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function dungSanKhau(cha) {
  const g = new Gom(), {cao, x: X, z0, z1, bang, tron} = SAN, {U, vietChu, trong} = dungMan(cha, g), san = dungSan(cha, U, SAN), lap = new Loa(cha, 420);

  // ---- thân sàn, bậc hai bên, bục trống
  const den = '#120f16';
  g.hop(X * 2, cao - .07, z1 - z0, den, 0, 0, (z0 + z1) / 2);
  g.hop(bang * 2, cao - .07, -z1 - tron + .4, den, 0, 0, (z1 - tron + .4) / 2);
  g.tru(tron, cao - .07, den, 0, 0, 0, {n: 64});
  g.hop(11.6, .62, 2.3, '#1b1218', 0, cao, z0 + 2.5);
  g.hop(8.2, .5, 1.15, '#1b1218', 0, cao + .62, z0 + 1.95);
  hoaVan(cha, U);
  // nẹp vàng mọi mép sàn
  const nep = (a, b, r = .035) => g.que(a, b, r, vangS, {...VANG, n: 8}), yv = cao - .03;
  nep([-X, yv, z1], [-bang, yv, z1]); nep([bang, yv, z1], [X, yv, z1]);
  for (const s of [-1, 1]) { nep([s * X, yv, z0], [s * X, yv, z1]); nep([s * bang, yv, z1], [s * bang, yv, -tron + .35]); }
  g.them(new T.TorusGeometry(tron, .045, 8, 96).rotateX(PI / 2), vangS, 0, yv, 0, VANG);
  g.them(new T.TorusGeometry(tron, .045, 8, 96).rotateX(PI / 2), vangD, 0, .1, 0, VANG);
  nep([-5.8, cao + .62, z0 + 3.65], [5.8, cao + .62, z0 + 3.65]); nep([-4.1, cao + 1.12, z0 + 2.53], [4.1, cao + 1.12, z0 + 2.53]);

  // ---- hai cột cái sơn son, rồng vàng quấn
  for (const s of [-1, 1]) for (const [z, r] of [[z1 - .1, .36]]) {
    const x = s * (r > .3 ? TX : 7.75), H = r > .3 ? MAI + .3 : MAI - .5;
    g.tru(r * 1.9, .35, '#3a3338', x, 0, z, {n: 8}); g.tru(r * 1.6, .3, vangD, x, .35, z, {...VANG, n: 32, r1: r * 1.15});
    g.tru(r, H, SON, x, .3, z, {n: 36});
    for (const y of [.75, H - .35]) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.cau(r * .34, vangS, x + sin(a) * r * 1.02, y, z + cos(a) * r * 1.02, {...VANG, s: [.75, 1.25, .75], n: 8}); }
    for (const y of [.62, 1.0, H - .6, H - .1]) g.them(new T.TorusGeometry(r * 1.06, .045, 8, 32).rotateX(PI / 2), vangD, x, y, z, VANG);
    rongQuan(g, x, z, r, 1.5, H - 1.5, s);
  }
  maiDinh(g, z1 - .1, lap);
  // ---- giàn đèn đen giấu sau mái, treo đèn quét và loa
  const mai = MAI - .55, tx = 7.75;
  g.gian([-tx, mai, z1 - .9], [tx, mai, z1 - .9], .42, '#33343c'); g.gian([-tx, mai + 2, z0 + .6], [tx, mai + 2, z0 + .6], .42, '#33343c');
  for (const s of [-1, 1]) {
    g.gian([s * tx, mai + 2, z0 + .6], [s * tx, mai, z1 - .9], .42, '#33343c'); g.gian([s * tx, 0, z0 + .6], [s * tx, mai + 2, z0 + .6], .42, '#33343c');
    for (let i = 0; i < 8; i++) { const a = i * .055, y = mai - .9 - i * .35, z = z1 + .42 - i * i * .012; g.hop(1.15, .33, .62, '#101014', s * 9.25, y, z, {r: [a, 0, 0]}); g.hop(1.05, .24, .02, '#2a2a32', s * 9.25, y + .045, z + .32, {r: [a, 0, 0]}); }
    for (let i = 0; i < 3; i++) { const x = s * (2.35 + i * 1.12); g.hop(1.06, .8, .7, '#0f0f13', x, .02, z1 + .75); g.them(new T.CircleGeometry(.31, 24), '#24242c', x, .42, z1 + 1.11); g.them(new T.TorusGeometry(.31, .02, 6, 28), '#5a5a66', x, .42, z1 + 1.11, {loai: 'kim'}); g.them(new T.CircleGeometry(.11, 16), '#3c3c48', x, .42, z1 + 1.12); }
    for (let i = 0; i < 2; i++) g.hop(.6, .3, .42, '#131318', s * (2.6 + i * 2.6), cao - .05, z1 - .4, {r: [-.5, 0, 0]});
  }
  // hàng rào: khung thép tối, tay vịn thếp vàng
  const rao = (x0, a0, x1, a1) => { const n = max(1, Math.round(Math.hypot(x1 - x0, a1 - a0) / 1.9)), o = {loai: 'kim', n: 4}; for (let i = 0; i < n; i++) { const p = t => [x0 + (x1 - x0) * t, a0 + (a1 - a0) * t], [ax, az] = p(i / n), [bx, bz] = p((i + 1) / n - .02); g.que([ax, .12, az], [bx, .12, bz], .022, '#5b5e68', o); g.que([ax, 1.04, az], [bx, 1.04, bz], .035, vangD, VANG); for (let j = 0; j <= 8; j++) { const x = ax + (bx - ax) * j / 8, z = az + (bz - az) * j / 8; g.que([x, .05, z], [x, 1.02, z], j % 8 ? .009 : .026, '#5b5e68', o); } } };
  for (const s of [-1, 1]) { rao(s * 2.35, z1 + 1.95, s * X, z1 + 1.95); rao(s * 2.35, z1 + 1.95, s * 2.35, -2.9); }
  for (let i = 0; i < 12; i++) { const a = -2.35 + 4.7 * i / 12, b = -2.35 + 4.7 * (i + .96) / 12, r = tron + 1.05; rao(sin(a) * r, cos(a) * r, sin(b) * r, cos(b) * r); }
  // hoa đăng sen đặt dọc chân sân khấu
  for (let i = 0; i < 15; i++) { const a = -2.2 + 4.4 * i / 14; hoaDang(g, lap, sin(a) * (tron + .5), .05, cos(a) * (tron + .5), .26, i); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) hoaDang(g, lap, s * 1.75, .05, z1 + 1 + i * 1.05, .26, i);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) hoaDang(g, lap, s * (5.95 + i * .62), .05, z1 + .9, .32, i);

  // ---- bàn âm thanh ánh sáng giữa khán giả: nhà rạp mái đỏ
  const fz = 25;
  for (const [x, z] of [[-2.1, -1.4], [2.1, -1.4], [-2.1, 1.4], [2.1, 1.4]]) g.tru(.05, 2.6, vangD, x, 0, fz + z, VANG);
  g.them(new T.ConeGeometry(3.1, .8, 4, 1).rotateY(PI / 4), '#8e1a14', 0, 3, fz, {s: [1, 1, .72]});
  g.hop(4, .3, 2.6, '#1b181f', 0, 0, fz); g.hop(3.2, .8, .7, '#111116', 0, .3, fz - .6);
  for (let i = 0; i < 26; i++) g.hop(.07, .03, .05, ['#ff5533', '#44ddff', '#77ff66', '#ffcc33'][i % 4], -1.45 + i * .115, 1.1, fz - .6 + (i % 3 - 1) * .15, {loai: 'phat', sang: 1.4});
  denTreo(cha, lap);
  g.xong(cha);
  const bien = bangTen(cha);
  // ---- đôi rồng chầu
  const rong = [-1, 1].map(s => { const e = linh(tepRong, {vien: [1, .6, .2], da: [.85, .52, .13], bom: [1, .2, .05], dam: 1.15}); e.scale.setScalar(1.75); e.position.set(s * 5.35, MAI + 1.62, z1 - .1); e.rotation.set(0, s < 0 ? -.35 : PI + .35, .16, 'YXZ'); cha.add(e); return e; });
  lap.bat(); lap.xong();
  return {U, vietChu, mai, trong, fz, san, rong, bien, lap, SEN};
}

// Dải hoa sen dây chạy quanh chân sàn: nét sáng trên nền sơn đen, sáng dồn theo nhịp
function hoaVan(cha, U) {
  const {cao, x: X, z1, bang, tron, z0} = SAN, V = [], uv = [], tuong = (x0, a0, x1, a1, u0, y0 = .12, y1 = cao - .1) => { const l = Math.hypot(x1 - x0, a1 - a0), u1 = u0 + l; V.push(x0, y0, a0, x1, y0, a1, x1, y1, a1, x0, y0, a0, x1, y1, a1, x0, y1, a0); uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1); return u1; };
  tuong(-X, z1 + .02, -bang, z1 + .02, 0); tuong(bang, z1 + .02, X, z1 + .02, bang + X);
  for (const s of [-1, 1]) { tuong(s * (X + .02), z0, s * (X + .02), z1, 0); tuong(s * (bang + .02), z1, s * (bang + .02), -tron + .3, 0); }
  let u = 0; for (let i = 0; i < 80; i++) { const a = -2.62 + i / 80 * 5.24, b = -2.62 + (i + 1) / 80 * 5.24, r = tron + .03; u = tuong(sin(a) * r, cos(a) * r, sin(b) * r, cos(b) * r, u); }
  tuong(-5.8, z0 + 3.67, 5.8, z0 + 3.67, 0, cao + .06, cao + .56); tuong(-4.1, z0 + 2.55, 4.1, z0 + 2.55, 0, cao + .68, cao + 1.08);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const t = tranh(512, 256, (x, w, h) => { // một bông sen giữa, dây lá hai bên, khớp hai đầu
    x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = 'round';
    const canh = (a, l, d) => { x.save(); x.translate(w / 2, h * .74); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-d, -l * .4, -d * .8, -l * .8, 0, -l); x.bezierCurveTo(d * .8, -l * .8, d, -l * .4, 0, 0); x.stroke(); x.globalAlpha = .28; x.fill(); x.restore(); };
    x.lineWidth = 6; for (const a of [-1.25, 1.25, -.85, .85, -.42, .42, 0]) canh(a, 150 - abs(a) * 26, 34);
    x.lineWidth = 7; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 40, h * .80); x.bezierCurveTo(w / 2 + s * 110, h * .98, w / 2 + s * 170, h * .72, w / 2 + s * 256, h * .5); x.stroke(); for (const [q, y, r] of [[150, .52, 26], [205, .86, 20]]) { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 9, k = r * (1 - i / 44); x.lineTo(w / 2 + s * (q + cos(a) * k), h * y + sin(a) * k); } x.stroke(); } }
    x.fillRect(0, 6, w, 6); x.fillRect(0, h - 12, w, 6); for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(i * 32 + 16, 26, 4, 0, 7); x.arc(i * 32 + 16, h - 28, 4, 0, 7); x.fill(); }
  });
  t.wrapS = T.RepeatWrapping;
  cha.add(new T.Mesh(g, new T.ShaderMaterial({side: T.DoubleSide, uniforms: {...U, H: {value: t}}, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float p,sang;uniform vec3 a,b;uniform vec2 nen;uniform sampler2D H;varying vec2 v;void main(){float h=texture2D(H,vec2(v.x/2.2,v.y)).a,s=pow(.5+.5*cos((v.x*.22-p*.25)*6.2832),3.);vec3 m=mix(b,vec3(1.,.78,.36),.55);gl_FragColor=vec4(mix(a,vec3(.25,.02,.03),.6)*.10*(1.+v.y)+m*h*(.45+1.5*s+nen.x*.8)*sang,1.);${RA}}`})));
}

// Rồng vàng quấn cột: thân ống thuôn có vảy lưng, đầu ngẩng phía trên quay ra khán giả
function rongQuan(g, x, z, r, y0, y1, s) {
  const P = [], n = 60, vong = 4.25;
  for (let i = 0; i <= n; i++) { const t = i / n, a = s * (t * vong * TAU) + PI * .5 - s * vong * TAU, k = r + .13 + .05 * sin(t * 40); P.push(new T.Vector3(x + cos(a) * k, y0 + (y1 - y0) * t, z + sin(a) * k)); }
  const c = new T.CatmullRomCurve3(P), e = new T.TubeGeometry(c, 260, 1, 10), p = e.attributes.position, tam = new T.Vector3(), F = 11;
  for (let i = 0; i < p.count; i++) { const t = Math.floor(i / F) / 260; c.getPointAt(Math.min(1, t), tam); const b = .07 + .15 * sin(Math.min(1, t * 1.12) * PI * .62) * (1 + .08 * sin(t * 520)); p.setXYZ(i, tam.x + (p.getX(i) - tam.x) * b, tam.y + (p.getY(i) - tam.y) * b, tam.z + (p.getZ(i) - tam.z) * b); }
  g.them(e, '#f0b545', 0, 0, 0, VANG);
  for (let i = 2; i < 66; i++) { const t = i / 67, q = c.getPointAt(t), h = c.getTangentAt(t), ng = new T.Vector3(q.x - x, 0, q.z - z).normalize(), b = .07 + .15 * sin(t * PI * .62), d = q.clone().addScaledVector(ng, b * .8).addScaledVector(h, -.02).setY(q.y + b * .75); g.them(new T.ConeGeometry(.055, .17, 4), vangS, d.x, d.y, d.z, {...VANG, s: [1, 1, .4], r: [ng.z * .9, Math.atan2(ng.x, ng.z), 0]}); }
  // vảy: từng miếng nhỏ xếp lớp ở nửa ngoài của thân
  const vay = new T.SphereGeometry(1, 6, 4), ng = new T.Vector3(), len = new T.Vector3(), M = new T.Matrix4(), k0 = new T.Vector3();
  for (let i = 3; i < 170; i++) { const t = i / 172, q = c.getPointAt(t), h = c.getTangentAt(t), b = .07 + .15 * sin(Math.min(1, t * 1.12) * PI * .62); ng.set(q.x - x, 0, q.z - z).normalize(); len.crossVectors(h, ng).normalize(); for (let j = -2; j <= 2; j++) { const a = (j + (i % 2) * .5) * .52, d = k0.copy(ng).multiplyScalar(cos(a)).addScaledVector(len, sin(a)).clone(), w = b * .30, e = vay.clone().applyMatrix4(M.makeBasis(new T.Vector3().crossVectors(h, d).multiplyScalar(w), h.clone().addScaledVector(d, -.35).normalize().multiplyScalar(w * 1.35), d.clone().multiplyScalar(w * .42)).setPosition(q.clone().addScaledVector(d, b * .97))); g.them(e, (i + j) % 2 ? '#ffd27a' : '#e59f34', 0, 0, 0, VANG); } }
  const q = P[n], D = [q.x, q.y + .1, q.z + .16], v = (a, b, c_) => [D[0] + a, D[1] + b, D[2] + c_];
  g.cau(.25, '#f0b545', ...D, {...VANG, s: [1, .85, 1.1], n: 18}); g.cau(.17, '#f0b545', ...v(0, -.05, .26), {...VANG, s: [1.1, .62, 1.1], n: 14}); g.cau(.13, '#c2271c', ...v(0, -.15, .2), {s: [1, .5, 1.2], n: 10});
  for (const k of [-1, 1]) { g.cau(.055, '#fff', ...v(k * .12, .09, .21), {n: 10}); g.cau(.03, '#1a0c08', ...v(k * .125, .09, .255), {n: 8}); g.cau(.05, vangS, ...v(k * .08, .01, .42), {...VANG, n: 8}); g.que(v(k * .1, .16, 0), v(k * .22, .46, -.2), .035, vangS, {...VANG, r1: .012}); g.que(v(k * .15, .3, -.08), v(k * .3, .38, -.1), .02, vangS, {...VANG, r1: .008}); for (let i = 0; i < 4; i++) g.que(v(k * .18, .02 - i * .06, 0), v(k * (.42 - i * .03), .08 - i * .13, -.16), .05, '#e2552a', {r1: .006}); g.que(v(k * .12, -.03, .36), v(k * .42, .1, .5), .014, vangS, {...VANG, r1: .005}); }
}

// Mái đình cong: ngói đỏ, bờ nóc, đầu đao vểnh, dưới mái là hàng đèn
const cong = t => .55 * t * t + 1.55 * pow(abs(t), 6); // mái vểnh lên ở hai đầu
function maiDinh(g, z, lap) {
  const L = 10, N = 150, y0 = MAI + .28, dinh = 1.25, ra = 1.35, m = [];
  for (const s of [-1, 1]) {
    const e = new T.PlaneGeometry(1, 1, N, 10), p = e.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getX(i) * 2, v = p.getY(i) + .5, co = 1 - .16 * pow(abs(t), 3) * (1 - v), song = .055 * abs(sin(t * L / .30 * PI * .5)); p.setXYZ(i, t * L * co, y0 + cong(t) + dinh * pow(v, 1.35) + song * (1 - v * .3) + .03 * ((v * 10) % 1), z + s * ra * (1 - v)); }
    if (s < 0) e.index.array.reverse();
    e.computeVertexNormals();
    g.them(e, 0, 0, 0, 0, {doi: (x, y) => new T.Color('#c23a1c').lerp(new T.Color('#5e130d'), .5 + .5 * sin(x * 7.1 + y * 9) * .4)});
    // diềm mái thếp vàng
    const P = Array.from({length: 61}, (_, i) => { const t = i / 30 - 1; return new T.Vector3(t * L * (1 - .16 * pow(abs(t), 3)), y0 + cong(t) - .03, z + s * (ra + .02)); });
    g.them(new T.TubeGeometry(new T.CatmullRomCurve3(P), 120, .06, 8), vangS, 0, 0, 0, VANG);
    if (s > 0) for (let i = 0; i <= 74; i++) { const t = i / 37 - 1, x = t * L * (1 - .16 * pow(abs(t), 3)) * .985, y = y0 + cong(t) - .15; g.cau(.06, i % 2 ? '#fff0c0' : '#ff9a3c', x, y, z + ra, {n: 8, loai: 'phat', sang: 1.9}); if (i % 2 == 0) lap.them(x, y, z + ra + .05, .3, '#ffb45a', .55); }
    m.push(P);
  }
  // bờ nóc và hai đầu đao cuộn
  const B = Array.from({length: 61}, (_, i) => { const t = i / 30 - 1; return new T.Vector3(t * L, y0 + cong(t) + dinh + .1, z); });
  g.them(new T.TubeGeometry(new T.CatmullRomCurve3(B), 120, .15, 10), vangD, 0, 0, 0, VANG);
  for (let i = 1; i < 60; i += 2) g.cau(.1, vangS, B[i].x, B[i].y + .16, z, {...VANG, s: [1.1, 1, .7], n: 8});
  for (const s of [-1, 1]) for (const [px, py, pz, k] of [[s * L, B[0].y, z, 1], [s * L * .84, m[1][0].y, z + ra, .8]]) { const C = Array.from({length: 22}, (_, i) => { const a = i / 21 * 5.2, q = .62 * k * (1 - i / 26); return new T.Vector3(px + s * (.15 + .55 * k * sin(a * .5) - (1 - cos(a)) * q * .5), py + .62 * k - cos(a) * q, pz); }); g.them(new T.TubeGeometry(new T.CatmullRomCurve3(C), 40, .085 * k, 8), vangS, 0, 0, 0, VANG); }
  // dầm sơn son chạm vàng dưới mái
  g.hop(TX * 2 + .7, .5, .7, SON, 0, MAI - .28, z);
  for (const y of [MAI - .3, MAI + .24]) g.hop(TX * 2 + .8, .07, .8, vangD, 0, y, z, VANG);
  for (let i = -12; i <= 12; i++) { const x = i * .64; g.them(new T.TorusGeometry(.14, .028, 6, 20), vangS, x, MAI - .02, z + .37, VANG); g.cau(.06, vangS, x, MAI - .02, z + .37, {...VANG, n: 8}); }
  g.hop(TX * 2 - .8, .05, .05, '#ffce7a', 0, MAI - .36, z + .3, {loai: 'phat', sang: 2});
  // cánh gà chạm cong nối cột với dầm
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const C = Array.from({length: 16}, (_, i) => { const a = i / 15 * PI / 2, q = 1.7 - j * .42; return new T.Vector3(s * (TX - .36 - q + sin(a) * q), MAI - .32 - q + cos(a) * q, z); }); g.them(new T.TubeGeometry(new T.CatmullRomCurve3(C), 24, .05, 6), j ? vangS : vangD, 0, 0, 0, VANG); }
}

// Bông sen nhỏ thắp nến
function hoaDang(g, lap, x, y, z, r, i) {
  const c = i % 3 == 1 ? '#ffd27a' : '#ff6fa6';
  for (const [n, k, ng] of [[8, 1, 1.05], [6, .75, .55]]) for (let j = 0; j < n; j++) { const a = j / n * TAU + (ng < 1 ? .4 : 0); g.cau(r * .5 * k, 0, x + sin(a) * r * .62 * k, y + r * .42 + (1.05 - ng) * r * .3, z + cos(a) * r * .62 * k, {s: [.62, 1.25, .28], r: [ng * .9, a, 0], n: 8, loai: 'phat', doi: (u, v) => new T.Color(c).lerp(new T.Color('#fff0e0'), max(0, v / r + .2)).multiplyScalar(.42 + .5 * max(0, .5 - v / r))}); }
  g.cau(r * .16, '#ffe9a8', x, y + r * .6, z, {n: 8, loai: 'phat', sang: 3});
  lap.them(x, y + r * .6, z, r * 3.2, i % 3 == 1 ? '#ffb347' : '#ff7a9a', .55);
}

// Bảng tên: cuốn thư sơn son thếp vàng, chữ nổi nhiều lớp
function bangTen(cha) {
  const n = new T.Group(), k = new Gom(), w = 7.6, h = 1.75, s = new T.Shape();
  s.moveTo(-w / 2, -h * .34); s.quadraticCurveTo(-w / 2 - .5, 0, -w / 2, h * .34); s.quadraticCurveTo(-w * .36, h * .36, -w * .30, h * .5); s.quadraticCurveTo(0, h * .66, w * .30, h * .5); s.quadraticCurveTo(w * .36, h * .36, w / 2, h * .34); s.quadraticCurveTo(w / 2 + .5, 0, w / 2, -h * .34); s.quadraticCurveTo(w * .36, -h * .36, w * .30, -h * .5); s.quadraticCurveTo(0, -h * .62, -w * .30, -h * .5); s.quadraticCurveTo(-w * .36, -h * .36, -w / 2, -h * .34);
  k.them(new T.ExtrudeGeometry(s, {depth: .22, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, curveSegments: 16}), '#8f0f12', 0, 0, -.25);
  const P = s.getPoints(16).map(q => new T.Vector3(q.x, q.y, .06));
  k.them(new T.TubeGeometry(new T.CatmullRomCurve3(P, true), 220, .075, 8, true), vangS, 0, 0, 0, VANG);
  const P2 = P.map(q => new T.Vector3(q.x * .955, q.y * .84, .05)), c2 = new T.CatmullRomCurve3(P2, true);
  for (let i = 0; i < 90; i++) { const q = c2.getPointAt(i / 90); k.cau(.034, i % 2 ? '#fff3cc' : '#ffae42', q.x, q.y, .06, {n: 6, loai: 'phat', sang: 2.2}); }
  k.xong(n);
  const chu = (mau, bong) => tranh(2048, 420, (x, W, H) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = SERIF(268); if (bong) { x.shadowColor = '#ff8a00'; x.shadowBlur = 46; } const q = x.createLinearGradient(0, H * .2, 0, H * .85); mau.forEach((m, i) => q.addColorStop(i / (mau.length - 1), m)); x.fillStyle = q; x.fillText('Tết Đinh Mùi 2027', W / 2, H * .55, W * .95); });
  const sau = chu(['#7a3a06', '#5a2404']), truoc = chu(['#fffbe0', '#ffd45a', '#fff0b0', '#f7a823'], 1), hinh = new T.PlaneGeometry(6.75, 1.385);
  for (let i = 0; i < 6; i++) { const e = new T.Mesh(hinh, new T.MeshBasicMaterial({map: i == 5 ? truoc : sau, transparent: true, alphaTest: i == 5 ? 0 : .5, fog: false, color: i == 5 ? new T.Color(1.5, 1.4, 1.25) : '#ffffff'})); e.position.z = .08 + i * .018; e.renderOrder = 2 + i; n.add(e); }
  n.position.set(0, MAI + 1.05, SAN.z1 + 1.45); n.rotation.x = .06;
  cha.add(n);
  return n;
}

// Đèn lồng treo thành chùm dưới mái và dây đèn ngang phố
function denTreo(cha, lap) {
  const L = [], z = SAN.z1 + .5;
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) L.push([s * (3.3 + i * .72), MAI - .9 - [.2, .75, .3, .95, .4][i], z + (i % 2) * .3, .85 + .25 * (i % 2), i % 2 ? '#ffb52e' : '#ff3a22', MAI - .3]);
  const day = new Gom(), hinh = denLongHinh(), m = new T.InstancedMesh(hinh, new T.MeshBasicMaterial({vertexColors: true, fog: false}), L.length), M = new T.Matrix4(), c = new T.Color();
  L.forEach(([x, y, z_, k, mau, tren], i) => { m.setMatrixAt(i, M.makeScale(k * 1.5, k * 1.5, k * 1.5).setPosition(x, y, z_)); m.setColorAt(i, c.set(mau).multiplyScalar(1.5)); day.que([x, y + .4, z_], [x, tren, z_], .012, vangD, {...VANG, n: 4}); lap.them(x, y, z_, 1.15 * k, mau, .5); });
  m.frustumCulled = false; cha.add(m); day.xong(cha);
}
