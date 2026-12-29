// Nhiễu và vẽ vân bề mặt theo điểm ảnh
import * as T from 'three';
import {SUC} from './device.js';


export function nhieu(dh) {
  dh.sd = 4242;
  const r0 = () => (dh.sd = (dh.sd * 16807) % 2147483647) / 2147483647;
  const ra = (a, b) => a + r0() * (b - a);
  const mix = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, x) => {
    x = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const HQ = /hq/.test(location.hash);
  const SUN = new T.Vector3(-55, 78, 52).normalize();
  // nhiễu lặp khít
  const lat = {};

  const vn = (x, y, p) => {
    const L = lat[p] ??= Float32Array.from({length: p * p}, r0);
    x *= p;
    y *= p;
    let i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
    f = f * f * (3 - 2 * f);
    g = g * g * (3 - 2 * g);
    i = ((i % p) + p) % p;
    j = ((j % p) + p) % p;
    const k = i + 1 == p ? 0 : i + 1, l = j + 1 == p ? 0 : (j + 1) * p;
    j *= p;
    const a = L[j + i], b = L[l + i], c = a + (L[j + k] - a) * f, d = b + (L[l + k] - b) * f; // như mix, viết thẳng cho nhanh
    return c + (d - c) * g;
  };

  const fbm = (x, y, p, o = 4) => {
    let s = 0, a = .5, t = 0;
    for (; o--; p *= 2) {
      s += a * vn(x, y, p);
      t += a;
      a *= .55;
    }
    return s / t;
  };

  const dt = (d, w, h, srgb, rep = true) => {
    const t = new T.DataTexture(typeof d == 'function' ? null : d, w, h);
    if (typeof d == 'function')
      t.image = {width: w, height: h, get data() { return d(); }};
    if (srgb)
      t.colorSpace = T.SRGBColorSpace;
    t.generateMipmaps = true;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.magFilter = T.LinearFilter;
    t.anisotropy = HQ ? 8 : 3;
    if (rep)
      t.wrapS = t.wrapT = T.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  };

  // tp: vẽ vân theo điểm ảnh, trả về màu + pháp tuyến; f(u,v)->[r,g,b,cao]
  // dh.luoi: chưa vẽ ngay, chờ tới lúc ảnh được đưa lên card. Xã dựng sẵn chỉ dùng một phần các ảnh này.
  const tp = (n, f, ns = 2) => {
    if (dh.luoi) {
      if (SUC > 1) n >>= 1; // máy ít bộ nhớ: nhẹ và vẽ nhanh gấp bốn
      let r;
      const ve = () => r ??= vePhang(n, f, ns);
      return {map: dt(() => ve()[0], n, n, 1), normalMap: dt(() => ve()[1], n, n, 0)};
    }
    const [c, m] = vePhang(n, f, ns);
    return {map: dt(c, n, n, 1), normalMap: dt(m, n, n, 0)};
  };

  const vePhang = (n, f, ns) => {
    const c = new Uint8Array(n * n * 4), e = new Float32Array(n * n), m = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i, q = f(i / n, j / n);
        c[k * 4] = Math.max(0, Math.min(255, q[0]));
        c[k * 4 + 1] = Math.max(0, Math.min(255, q[1]));
        c[k * 4 + 2] = Math.max(0, Math.min(255, q[2]));
        c[k * 4 + 3] = 255;
        e[k] = q[3];
      }
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i,
          x = (e[j * n + (i + 1) % n] - e[j * n + (i + n - 1) % n]) * ns * n / 256,
          y = (e[((j + 1) % n) * n + i] - e[((j + n - 1) % n) * n + i]) * ns * n / 256,
          l = 1 / Math.hypot(x, y, 1);
        m[k * 4] = 127.5 - 127.5 * x * l;
        m[k * 4 + 1] = 127.5 - 127.5 * y * l;
        m[k * 4 + 2] = 127.5 + 127.5 * l;
        m[k * 4 + 3] = 255;
      }
    return [c, m];
  };

  const NT = (() => {
    const n = 256, c = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = (j * n + i) * 4, u = i / n, v = j / n;
        c[k] = 255 * fbm(u, v, 4, 6);
        c[k + 1] = 255 * fbm(u + .37, v + .11, 8, 5);
        c[k + 2] = 255 * fbm(u + .71, v + .53, 3, 5);
        c[k + 3] = 255 * fbm(u + .2, v + .8, 32, 3);
      }
    return dt(c, n, n, 0);
  })();

  Object.assign(dh, {r0, ra, mix, sm, HQ, SUN, vn, fbm, dt, tp, NT});
}
