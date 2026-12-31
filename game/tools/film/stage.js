// Phim trường: những thứ chỉ có trong phim, thả thêm vào cảnh của game. render.mjs đóng gói tệp này rồi chạy trong trang.
// Toạ độ phim: x đông, y bắc, z cao tuyệt đối; trong cảnh là (x, z, -y).
import * as T from 'three';
import {napNguoiNem, NguoiNem} from '../../src/nem-con/fighter.js';

const {scene, cam} = G.tran, V = (x, y, z) => new T.Vector3(x, z, -y);
let hat = 5;
const rn = (a = 0, b = 1) => a + (b - a) * ((hat = hat * 16807 % 2147483647) / 2147483647);
const em = x => (x = x < 0 ? 0 : x > 1 ? 1 : x, x * x * (3 - 2 * x));
const anh = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const tron = anh(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const mayT = anh(512, 256, (c, w, h) => { for (let i = 0; i < 70; i++) { const x = rn(110, w - 110), y = h / 2 + rn(-44, 44) * (1 - Math.abs(x / w - .5) * 1.6), r = rn(26, 84), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } });

let nhom = null, chay = [];
const kho = {};
const P = window.PHIMTRUONG = {
  async nap() { kho.nguoi ??= await napNguoiNem(window.DONG_TAC); },
  don() { if (nhom) scene.remove(nhom); nhom = new T.Group(); scene.add(nhom); chay = []; hat = 5; },
  // dải sương: [[x, y, z, rộng, đậm]]
  suong(L, mau = '#ffffff', troi = 1) {
    for (const [x0, y0, z0, r0, d0] of L) for (let i = 0; i < 5; i++) {
      let r = 0;
      const x = x0 + rn(-.55, .55) * r0, y = y0 + rn(-.55, .55) * r0, z = z0 + rn(-.05, .07) * r0, d = d0 * rn(.3, .6);
      r = r0 * rn(.8, 1.7);
      if (r0 > 100) { // dải lớn: thu lại cho khỏi cắt vào sườn núi thành vệt sắc
        const vuong = () => { for (let g = 0; g < 8; g++) for (const u of [.2, .36, .5]) if (PHIM.dat(x + Math.cos(g * .785) * r * u, y + Math.sin(g * .785) * r * u) > z - r * .05 * (1 - u)) return true; };
        while (r > 70 && vuong()) r *= .85;
        if (r <= 70) continue;
      }
      const s = new T.Sprite(new T.SpriteMaterial({map: mayT, color: mau, transparent: true, opacity: 0, depthWrite: false, fog: false, rotation: rn(-.06, .06)})), v = rn(.4, 1) * troi, k = rn(0, 6);
      s.scale.set(r, r * rn(.16, .3), 1);
      nhom.add(s);
      chay.push(t => {
        s.position.copy(V(x + v * t, y, z + Math.sin(t * .2 + k) * r * .006));
        s.material.opacity = d * em((s.position.distanceTo(cam.position) - r * .22) / (r * .5)); // lại gần thì tan, máy quay không đâm vào mây
      });
    }
  },
  // chín đốm sáng: f(i, t) trả [x, y, z, độ sáng]
  tien(f, n = 9) {
    const MAU = ['#ffe9b0', '#bfe6ff', '#ffd0e4', '#d8ffe0', '#fff3cf', '#cfd4ff', '#ffdcb8', '#c8fff4', '#ffe0f2'];
    for (let i = 0; i < n; i++) {
      const D = [], DUOI = 54;
      for (let k = 0; k < DUOI + 2; k++) {
        const s = new T.Sprite(new T.SpriteMaterial({map: tron, color: k ? MAU[i] : '#ffffff', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false}));
        nhom.add(s);
        D.push(s);
      }
      chay.push(t => D.forEach((s, k) => {
        const tr = k < 2 ? 0 : (k - 1) * .045, [x, y, z, a] = f(i, t - tr), u = k < 2 ? 0 : (k - 1) / DUOI;
        s.position.copy(V(x + Math.sin(k * 1.7 + i) * u * .35, y + Math.cos(k * 2.3) * u * .35, z - u * u * .8));
        s.scale.setScalar((k == 0 ? .7 : k == 1 ? 4.6 : .85 * (1 - u) + .12) * Math.max(1, s.position.distanceTo(cam.position) / 24)); // xa vẫn thấy rõ
        s.material.opacity = a * (k == 0 ? 1 : k == 1 ? .5 : .5 * (1 - u) ** 1.5 * (.7 + .3 * Math.sin(t * 14 + k * 5)));
      }));
    }
  },
  // vầng sáng lan trên mặt nước, bật lên lúc t0
  vong(L) {
    for (const [x, y, z, t0, mau] of L) {
      const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map: tron, color: mau, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false}));
      m.rotation.x = -Math.PI / 2;
      m.position.copy(V(x, y, z));
      const s = new T.Sprite(new T.SpriteMaterial({map: tron, color: mau, transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, fog: false}));
      s.position.copy(V(x, y, z + .5));
      m.material.color.multiplyScalar(2.6); // sáng quá mức để có quầng
      s.material.color.multiplyScalar(2.2);
      nhom.add(m, s);
      chay.push(t => {
        const u = t - t0, a = u < 0 ? 0 : Math.min(1, u * 3) * (.68 + .32 * Math.exp(-u * .9));
        m.scale.setScalar(3 + 13 * em(u / 1.6));
        m.material.opacity = a;
        s.scale.setScalar(2 + 7 * a);
        s.material.opacity = a * .85;
      });
    }
  },
  // đàn cò trắng bay hàng chéo: từ a tới b [x, y, z] trong `dai` giây
  co(a, b, dai, n = 11, co_ = 1) {
    const M = new T.MeshBasicMaterial({color: '#ffffff', side: T.DoubleSide}), huong = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
    const canh = s => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, .16, 0, 0, -.16, s * .5, .02, .12, s * .5, .02, -.1, s * 1.05, 0, -.16], 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); return g; };
    const than = new T.ConeGeometry(.075, .95, 6).rotateX(Math.PI / 2), T1 = canh(1), T2 = canh(-1);
    for (let i = 0; i < n; i++) {
      const c = new T.Group(), l = new T.Mesh(T1, M), r = new T.Mesh(T2, M), h = Math.ceil(i / 2), s = i % 2 ? 1 : -1, k = rn(0, 6), lech = [rn(-.5, .5), rn(-.4, .4)];
      c.add(new T.Mesh(than, M), l, r);
      c.scale.setScalar(co_);
      nhom.add(c);
      chay.push(t => {
        const u = t / dai, g = V(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
        c.rotation.y = huong;
        const off = new T.Vector3((s * h * 1.7 + lech[0]) * co_, (lech[1] + Math.sin(t * .8 + k) * .25) * co_, (-h * 1.9) * co_).applyAxisAngle(new T.Vector3(0, 1, 0), huong);
        c.position.copy(g).add(off);
        const v = Math.sin(t * 7.5 + k) * .55 + .12;
        l.rotation.z = v;
        r.rotation.z = -v;
      });
    }
  },
  // cánh hoa bay quanh một chỗ
  canhHoa(x, y, z, r, n, mau = ['#ffd3e2', '#ffffff', '#ffb3cc']) {
    const g = new T.CircleGeometry(.045, 5);
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(g, new T.MeshBasicMaterial({color: mau[i % mau.length], side: T.DoubleSide})), p = [rn(-r, r), rn(-r, r), rn(0, r * .7)], v = rn(.25, .6), k = rn(0, 6);
      nhom.add(m);
      chay.push(t => {
        const h = ((p[2] - v * t) % (r * .7) + r * .7) % (r * .7);
        m.position.copy(V(x + p[0] + Math.sin(t * .9 + k) * .5 + t * .25, y + p[1] + Math.cos(t * .7 + k) * .4, z + h));
        m.rotation.set(t * 1.7 + k, t * 2.1 + k, k);
      });
    }
  },
  // người: ai = 'xanh-nu'...; f(t) trả {x, y, z, huong (rad, 0 = bắc, dương = đông), v: tốc độ đi, them: dáng}
  nguoi(ai, f) {
    const n = new NguoiNem(kho.nguoi, ai);
    n.pha = rn(0, 9);
    nhom.add(n.root);
    let cu = null;
    for (let i = 0; i < 60; i++) // vào dáng sẵn trước khi máy chạy
      n.dang({dt: .05, vx: 0, vz: f(0).v || 0, pitch: 0, h: 0, luc: 0, giat: 0, nap: -1, bat: 0, khien: 0, da: null, chet: -1, dan: 0, cui: 0, ...f(0).them});
    const buoc = t => {
      const q = f(t), dt = cu == null ? .04 : Math.max(0, t - cu);
      cu = t;
      n.root.position.copy(V(q.x, q.y, q.z));
      n.root.rotation.y = Math.PI - q.huong;
      n.dang({dt, vx: 0, vz: q.v || 0, pitch: 0, h: 0, luc: 0, giat: 0, nap: -1, bat: 0, khien: 0, da: null, chet: -1, dan: 0, cui: 0, ...q.them});
    };
    chay.push(buoc);
    return n;
  },
  // một quả còn bay theo f(t) → [x, y, z] hoặc null
  con(f, mau = 'do') {
    const c = kho.nguoi.qua[mau], m = new T.Mesh(c.g, c.m);
    m.scale.setScalar(1.25);
    nhom.add(m);
    chay.push(t => {
      const a = f(t), b = f(t + .03);
      m.visible = !!(a && b);
      if (!m.visible) return;
      m.position.copy(V(...a));
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), V(...b).sub(V(...a)).normalize());
    });
  },
  den(x, y, z, mau, manh, xa) { const l = new T.PointLight(mau, manh, xa, 1.6); l.position.copy(V(x, y, z)); nhom.add(l); return l; },
  T, V, em, rn, chay: f => chay.push(f), get nhom() { return nhom; }
};
P.don();
PHIM.them = t => { for (const f of chay) f(t); };
