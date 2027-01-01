// Sân khấu 3D của màn chọn tướng: phông tranh của từng anh hùng, bục trống đồng, trận pháp và linh khí.
// Có cảnh và máy quay riêng, vẽ qua HET.san nên không tốn sức vẽ cả xã. Nhân vật là hình thật trong trận (DU[0]),
// mượn sang đây lúc mở và trả về cảnh cũ lúc đóng.
import * as T from 'three';
import {HINH} from '../../race/skills/effects/index.js';
import {KHI, tran, linh, cot, linhKhi, raChieu} from '../../race/skills/effects/aura.js';
import {cv, chimLac} from '../../race/skills/effects/textures.js';
import {TAU, K, S, nay} from '../../race/skills/effects/toolkit.js';
import {PARS, exposure, mauThang} from '../../race/hero/hero-shading.js';
import {PHONG} from './backdrops/index.js';

const BK_BUC = .93;
const GIAY_CHIEU = {cham: 1.5, giu: 1.5, nhanh: 3.4}; // xem thử một chiêu lâu chừng này

// Mặt trống đồng: sao mười bốn cánh ở giữa, vành chim lạc bay ngược chiều kim đồng hồ, các vành răng cưa và vòng tròn chấm
const matTrong = () => cv(1024, 1024, c => {
  const nen = c.createRadialGradient(512, 512, 30, 512, 512, 512);
  nen.addColorStop(0, '#c08a45');
  nen.addColorStop(.5, '#7d5528');
  nen.addColorStop(1, '#4b321a');
  c.fillStyle = nen;
  c.fillRect(0, 0, 1024, 1024);
  c.translate(512, 512);
  c.strokeStyle = c.fillStyle = '#e8bd72';
  const vong = (r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
  const quay = (n, f) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); f(i); c.restore(); } };
  for (const [r, w] of [[504, 8], [486, 3], [442, 3], [432, 3], [330, 4], [320, 2], [282, 2], [272, 4], [196, 3], [186, 5]])
    vong(r, w);
  quay(90, () => { c.beginPath(); c.moveTo(-13, -444); c.lineTo(0, -482); c.lineTo(13, -444); c.fill(); });
  quay(16, () => { c.translate(0, -380); chimLac(c, 0, 0, 40); });
  quay(48, () => { c.lineWidth = 3; c.beginPath(); c.arc(0, -301, 12, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, -301, 4, 0, TAU); c.fill(); });
  quay(60, i => { c.lineWidth = 4; c.beginPath(); c.moveTo(-8, i % 2 ? -204 : -264); c.lineTo(8, i % 2 ? -264 : -204); c.stroke(); });
  c.beginPath();
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 62 : 176; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.fill();
});

const phongVe = () => {
  const m = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: !mauThang,
    uniforms: {A: {value: null}, B: {value: null}, k: {value: 1}, ti: {value: 1}, lech: {value: new T.Vector2()}, heroExposure: exposure},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D A,B;uniform float k,ti;uniform vec2 lech;${PARS}
void main(){vec2 s=ti>1.5?vec2(1.,1.5/ti):vec2(ti/1.5,1.);vec2 p=clamp((v-.5)*s*.92+.5+lech,.002,.998);
vec3 c=mix(texture2D(A,p).rgb,texture2D(B,p).rgb,smoothstep(0.,1.,k));gl_FragColor=vec4(heroUntone(c*.9),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
  });
  const e = new T.Mesh(new T.PlaneGeometry(2, 2), m);
  e.frustumCulled = false;
  e.renderOrder = -100;
  return e;
};

export function sanKhau(game) {
  const {R, HET, me, dang, poseHero, tayChieu} = game;
  let S0 = null; // cảnh, chỉ dựng khi mở lần đầu
  const anh = {}, hieuUng = {};
  const phong = id => anh[id] ??= (() => {
    const t = new T.Texture(), h = new Image();
    t.colorSpace = T.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = T.LinearFilter;
    h.onload = () => { t.image = h; t.needsUpdate = true; t.xong = true; };
    h.src = PHONG[id];
    return t;
  })();

  const dung = () => {
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .3, 60), nen = phongVe();
    const den = new T.DirectionalLight('#fff1d6', 2.6), vien = new T.DirectionalLight('#ffffff', 2.4);
    den.position.set(2.6, 5, 4.2);
    den.castShadow = true;
    den.shadow.mapSize.set(1024, 1024);
    Object.assign(den.shadow.camera, {left: -2, right: 2, top: 3, bottom: -1.5, near: 1, far: 12});
    den.shadow.bias = -.0006;
    den.shadow.normalBias = .02;
    vien.position.set(-3, 3, -4);
    const mat = matTrong();
    mat.colorSpace = T.SRGBColorSpace;
    mat.anisotropy = 8;
    const dong = new T.MeshStandardMaterial({color: '#6f4a24', roughness: .5, metalness: .35});
    // thân trống: tang phình, lưng thắt, chân choãi
    const than = new T.Mesh(new T.LatheGeometry([[.93, 0], [.97, -.02], [.95, -.05], [1, -.09], [.98, -.15], [.88, -.2], [.88, -.26], [1, -.38], [1.05, -.43], [1.05, -.48], [.9, -.48]].map(([x, y]) => new T.Vector2(x, y)).reverse(), 72), dong);
    const tren = new T.Mesh(new T.CircleGeometry(BK_BUC, 72).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({map: mat, roughness: .55, metalness: .25}));
    tren.receiveShadow = than.receiveShadow = true;
    than.position.y = tren.position.y = -.002;
    // quầng tối ôm chân bục, cho bục ngồi được vào tranh
    const toi = new T.Mesh(new T.PlaneGeometry(7, 3.4), new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.72*pow(max(0.,1.-length(v)),1.2));}'
    }));
    toi.position.set(0, -.5, -1.2);
    toi.renderOrder = -50;
    const san = new T.Group(); // phần xoay theo tay kéo: nhân vật, bục và hình chiêu
    san.add(than, tren);
    scene.add(nen, toi, new T.HemisphereLight('#ffffff', '#5b4a3a', 1.5), den, den.target, vien, san);
    S0 = {scene, cam, nen, vien, san};
  };

  const hieuUngCua = id => hieuUng[id] ??= (() => {
    const q = KHI[id], G = new T.Group(), d = tran(q, 1.6, {cong: .8}), l = linh(q.anh, 4.4, {q, cong: .7}), h = linhKhi(q, 34, 1.7, 3.2), c = cot(q, 1.25, 4.6);
    d.position.y = -.4; // vòng sáng toả quanh chân bục
    l.position.set(0, 2.05, -2.6);
    G.add(d, l, h, c);
    S0.scene.add(G);
    return {G, ve(x, t) { // x: giây từ lúc chọn người này
      d.ve(S(x, 0, .3) * .95, t * .5, K(x / .7));
      l.ve(S(x, .15, .9) * .34, t * .55, S(x, .15, 1.1), 0);
      h.ve(t * .55, S(x, .2, .8));
      c.ve((1 - S(x, .25, 1.05)) * .85, x, 1, S(x, 0, .25));
    }};
  })();

  // hình một chiêu để xem thử: trận pháp lúc ra chiêu, riêng chiêu tăng tốc có thêm vật cưỡi
  const hinhChieu = {};
  const chieuCua = c => hinhChieu[c.id] ??= (() => {
    const G = new T.Group(), ra = raChieu(KHI[me.anh.id], c.loai), H = HINH[c.id], cuoi = c.loai == 'nhanh' ? H.chay() : null;
    G.add(ra);
    if (cuoi)
      G.add(cuoi.G);
    G.rotation.y = -Math.PI / 2;
    S0.san.add(G);
    return {G, ve(x) {
      ra.visible = x < 1.35;
      if (ra.visible)
        ra.userData.ve(x);
      if (!cuoi)
        return;
      const y = x - .25, k = S(y, 0, .3) * (1 - S(x, GIAY_CHIEU.nhanh - .4, GIAY_CHIEU.nhanh));
      cuoi.G.visible = y > 0;
      if (y > 0)
        cuoi.ve(y, k, me);
      me.nangY = y > 0 ? H.nhac?.(y, k) ?? 0 : 0;
      me.dangC = k > .5 ? H.dang ?? '' : '';
    }};
  })();

  let cha = null, id = '', tuLuc = 0, xem = null, goc = 0, gocToi = 0, nghieng = 0, tocXoay = 0, dangKeo = false, xaMay = 0;
  const o = {dangMo: false};

  o.mo = () => {
    if (o.dangMo)
      return;
    if (!S0)
      dung();
    o.dangMo = true;
    HET.san = {scene: S0.scene, cam: S0.cam};
    cha = me.o.g.parent;
    S0.san.add(me.o.g);
    id = '';
    goc = gocToi = tocXoay = 0;
  };
  o.tat = () => {
    if (!o.dangMo)
      return;
    o.thoiXem();
    o.dangMo = false;
    HET.san = null;
    cha.add(me.o.g);
    R.shadowMap.needsUpdate = true;
  };
  o.xoay = d => { gocToi += d; tocXoay = d; };
  o.keo = b => { dangKeo = b; };
  o.xemChieu = i => {
    o.thoiXem();
    xem = {c: me.anh.chieu[i], x: 0};
  };
  o.thoiXem = () => {
    for (const k in hinhChieu)
      hinhChieu[k].G.visible = false;
    xem = null;
    me.ra = null;
    me.nangY = 0;
    me.dangC = '';
  };

  // khung: ô trống trên màn hình dành cho nhân vật, tính theo điểm ảnh
  o.ve = (dt, khung) => {
    const {cam, nen, vien, san} = S0, t = game.tg, u = nen.material.uniforms;
    if (id != me.anh.id) {
      o.thoiXem();
      u.A.value = id ? phong(id) : phong(me.anh.id);
      u.B.value = phong(me.anh.id);
      u.k.value = id ? 0 : 1;
      if (id)
        hieuUng[id].G.visible = false;
      id = me.anh.id;
      hieuUngCua(id).G.visible = true;
      vien.color.set(me.anh.sang);
      tuLuc = 0;
      gocToi = Math.round(gocToi / TAU) * TAU; // người mới luôn quay mặt ra
    }
    tuLuc += dt;
    if (u.B.value.xong)
      u.k.value = Math.min(1, u.k.value + dt * 2.2);
    if (!dangKeo) {
      gocToi += tocXoay;
      tocXoay *= Math.exp(-dt * 5);
    }
    goc += (gocToi - goc) * (1 - Math.exp(-dt * 14));
    // xem vật cưỡi thì quay nghiêng, kẻo đầu con vật che mất người
    nghieng += ((xem?.c.loai == 'nhanh' ? -.95 : 0) - nghieng) * (1 - Math.exp(-dt * 4));
    san.rotation.y = goc + nghieng;

    // nhân vật
    if (xem) {
      xem.x += dt;
      if (xem.x > GIAY_CHIEU[xem.c.loai])
        o.thoiXem();
    }
    const f = xem && chieuCua(xem.c);
    if (f) {
      f.G.visible = true;
      f.ve(xem.x);
      me.ra = xem.x < .75 ? {t0: game.tDua - xem.x, c: xem.c} : null;
    }
    Object.assign(me, {v: 0, h: 0, vh: 0, m: 0});
    const g = me.o.g;
    g.visible = true;
    me.o.bong.visible = me.o.cot.visible = me.o.kh.visible = false;
    g.position.set(0, (me.nangY || 0) * .9, 0);
    g.rotation.y = 0;
    dang(me.o, me);
    if (me.ra)
      tayChieu(me.o, me);
    poseHero(me.o, me);
    const lon = 1 + .06 * (1 - nay(tuLuc, 0, .45)); // nảy nhẹ lúc hiện ra
    g.scale.setScalar(lon);
    hieuUng[id].ve(tuLuc, t);

    // máy quay: cả người lẫn bục nằm gọn trong khung
    const W = innerWidth, H = innerHeight, k = khung.width > 40 && khung.height > 40 ? khung : {left: 0, top: 0, width: W, height: H};
    xaMay += ((xem?.c.loai == 'nhanh' ? 1.38 : xem ? 1.16 : 1) - xaMay || 0) * (xaMay ? 1 - Math.exp(-dt * 5) : 1);
    const cao = Math.max(2.72 * H / k.height, 2.1 * H / k.width) * xaMay, d = cao / 2 / Math.tan(cam.fov * Math.PI / 360);
    cam.aspect = W / H;
    cam.position.set(0, 1.32 + .035 * d, d);
    cam.lookAt(0, .84, 0);
    cam.setViewOffset(W, H, W / 2 - (k.left + k.width / 2), H / 2 - (k.top + k.height / 2), W, H);
    cam.updateProjectionMatrix();
    u.ti.value = W / H;
    u.lech.value.set((W / 2 - (k.left + k.width / 2)) / W * .1 - Math.sin(goc) * .012 + Math.sin(t * .13) * .006, Math.sin(t * .17) * .004);
    R.shadowMap.needsUpdate = true;
    HET();
  };
  return o;
}
