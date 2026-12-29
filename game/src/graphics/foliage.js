// Vật liệu lá và ảnh lá
import * as T from 'three';


export function laCay(dh) {
  const {SUN, dt, ra} = dh;

  // ---- vật liệu lá: rìa mượt, xuyên sáng, pháp tuyến theo tán
  const U0 = {L: {value: SUN}};

  const laM = (map, o = {}) => {
    const {tr = .55, ty = 'la', ...k} = o,
      m = new T.MeshStandardMaterial({
        map, alphaTest: .42, alphaToCoverage: true, side: T.DoubleSide, roughness: .7, envMapIntensity: 1.15,
        vertexColors: true, ...k
      });
    m.onBeforeCompile = s => {
      s.uniforms.uL = U0.L;
      s.fragmentShader = 'uniform vec3 uL;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{vec2 t=vMapUv*vec2(textureSize(map,0));vec2 a=dFdx(t),b=dFdy(t);float l=.5*log2(max(dot(a,a),dot(b,b))+1e-6);diffuseColor.a*=1.+max(0.,l)*.2;diffuseColor.rgb*=vec3(.80,.93,.74);}`).replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>', `{vec3 sl=normalize((viewMatrix*vec4(uL,0.)).xyz);float w=max(0.,dot(-normal,sl)*.7+.3),v=pow(max(0.,dot(-normalize(vViewPosition),sl)),3.);outgoingLight-=totalSpecular*.85;outgoingLight+=diffuseColor.rgb*vec3(1.05,1.12,.42)*(w*.5+v*.7)*${tr.toFixed(2)};}
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'la' + ty + tr;
    return m;
  };

  // ---- ảnh lá: từng lá có gân, sống lá, sáng tối
  const anh = (n, f, h = n) => {
    const c = document.createElement('canvas');
    c.width = n;
    c.height = h;
    const x = c.getContext('2d', {willReadFrequently: true});
    f(x, n, h);
    const d = x.getImageData(0, 0, n, h).data, o = new Uint8Array(n * h * 4);
    let r = 0, g = 0, b = 0, k = 0;
    for (let i = 0; i < d.length; i += 4)
      if (d[i + 3] > 200) {
        r += d[i];
        g += d[i + 1];
        b += d[i + 2];
        k++;
      }
    r /= k;
    g /= k;
    b /= k;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < n; i++) {
        const p = (j * n + i) * 4, q = ((h - 1 - j) * n + i) * 4, a = d[p + 3];
        o[q] = a > 40 ? d[p] : r;
        o[q + 1] = a > 40 ? d[p + 1] : g;
        o[q + 2] = a > 40 ? d[p + 2] : b;
        o[q + 3] = a;
      }
    return dt(o, n, h, 1, false);
  };

  const la = (c, x, y, a, L, W, H, o = {}) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const g = c.createLinearGradient(-W, 0, W, 0), h = H[0] + ra(-6, 6), s = H[1] + ra(-7, 7), l = H[2] + ra(-6, 7);
    g.addColorStop(0, `hsl(${h},${s}%,${l * .8}%)`);
    g.addColorStop(.48, `hsl(${h},${s}%,${l}%)`);
    g.addColorStop(.52, `hsl(${h - 3},${s}%,${l * 1.24}%)`);
    g.addColorStop(1, `hsl(${h - 2},${s}%,${l * 1.06}%)`);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(W * 1.25, -L * .22, W * (o.k || .95), -L * .7, 0, -L);
    c.bezierCurveTo(-W * (o.k || .95), -L * .7, -W * 1.25, -L * .22, 0, 0);
    c.fill();
    if (L > 26) {
      c.strokeStyle = `hsla(${h - 8},${s}%,${l * 1.65}%,.7)`;
      c.lineWidth = Math.max(.8, W * .09);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -L * .93);
      c.stroke();
      c.lineWidth *= .5;
      c.globalAlpha = .5;
      for (let i = 1; i < 6; i++) {
        const v = -L * i / 6.6;
        for (const q of[-1, 1]) {
          c.beginPath();
          c.moveTo(0, v);
          c.lineTo(q * W * .62, v - L * .1);
          c.stroke();
        }
      }
      c.globalAlpha = 1;
    }
    c.restore();
  };

  const que = (c, x, y, a, L, w) => {
    c.strokeStyle = '#5d4c36';
    c.lineWidth = w;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    const X = x + Math.sin(a) * L, Y = y - Math.cos(a) * L;
    c.quadraticCurveTo((x + X) / 2 + ra(-8, 8), (y + Y) / 2, X, Y);
    c.stroke();
    return [X, Y];
  };

  const chum = (H, L, W, n, o = {}) => anh(512, (c, S) => {
    const tw = [];
    for (let k = 0; k < n; k++) {
      const a = ra(-1.25, 1.25), f = ra(.08, .62), x = S / 2 + ra(-20, 20), y = S * (.96 - f * .75);
      tw.push([x, y, a, ra(120, 215) * (1 - Math.abs(a) * .12)]);
    }
    que(c, S / 2, S * .99, 0, S * .8, 5);
    for (const [x, y, a, l] of tw)
      que(c, x, y, a, l, 2.6);
    for (let p = 0; p < 2; p++)
      for (const [x, y, a, l] of tw) {
        const m = o.m || 9;
        for (let i = 0; i < m; i++) {
          const f = (i + .6) / m, s = i & 1 ? -1 : 1, b = a + s * ra(.5, 1.15) * (1 - f * .6) + (o.ru || 0) * ra(.2, 1);
          la(c, x + Math.sin(a) * l * f, y - Math.cos(a) * l * f, b, L * ra(.75, 1.15), W * ra(.8, 1.15), [H[0], H[1], H[2] * (p ? 1.12 : .7)], o);
        }
      }
  });

  const long = (H) => anh(512, (c, S) => {
    for (let k = 0; k < 5; k++) {
      const a = -1.25 + k * .62 + ra(-.12, .12), l = S * ra(.42, .62) * (1 - Math.abs(a) * .08), x = S / 2, y = S * .82;
      que(c, x, y, a, l, 2);
      for (let i = 2; i < 15; i++) {
        const f = i / 15, px = x + Math.sin(a) * l * f, py = y - Math.cos(a) * l * f;
        for (const s of[-1, 1]) {
          const b = a + s * 1.05, q = l * .3 * Math.sin(Math.PI * (.12 + f * .82));
          for (let j = 1; j < 7; j++) {
            const t = j / 7, X = px + Math.sin(b) * q * t, Y = py - Math.cos(b) * q * t;
            for (const u of[-1, 1])
              la(c, X, Y, b + u * 1.15, 19, 5, [H[0], H[1], H[2] * ra(.75, 1.2)]);
          }
        }
      }
    }
  });

  const TL = {
    tron: chum([92, 34, 30], 50, 14.5, 13, {m: 9}), dai: chum([86, 32, 31], 70, 8.5, 15, {m: 10}),
    xoai: chum([96, 34, 25], 70, 11, 15, {m: 10}), long: long([84, 38, 33]), tre: chum([72, 36, 39], 72, 7.5, 14, {m: 9}),
    bui: chum([82, 34, 32], 46, 14, 14, {m: 9}), giay: chum([328, 62, 56], 34, 16, 20, {m: 11})
  };
  Object.assign(dh, {laM, anh, la, TL});
}
