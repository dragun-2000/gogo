// Vật liệu nhà và đường: tường, mái, nhựa, bê tông, cửa
import * as T from 'three';

export const NHA = DP => {
  const {tp, fbm, vn, ra, r0, sm, mix, NT, dt} = DP;

  // tường vữa sơn: loang màu, vệt nước dưới mép trên, ẩm mốc chân tường, chỗ bong
  const tuong = (c, ban = 1, chan = 1, o = {}) => {
    const m = new T.MeshStandardMaterial({color: c, roughness: .93, envMapIntensity: .8, ...o});
    m.onBeforeCompile = s => {
      s.uniforms.gN = {value: NT};
      s.vertexShader = 'varying vec3 vWP;varying vec3 vWN;varying vec2 vU0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;vWN=normal;vU0=uv;');
      s.fragmentShader = 'uniform sampler2D gN;varying vec3 vWP;varying vec3 vWN;varying vec2 vU0;\n' + s.fragmentShader.replace('#include <map_fragment>', `
{vec3 n=normalize(vWN);float al=1.-smoothstep(.5,.8,abs(n.y));vec2 t=normalize(vec2(-n.z,n.x)+1e-5);float u=dot(vWP.xz,t);vec2 q=mix(vWP.xz,vec2(u,vWP.y),al);vec4 a=texture2D(gN,q/5.3),b=texture2D(gN,q/.83),s2=texture2D(gN,vec2(u/2.1,vWP.y/19.)),e=texture2D(gN,q/1.9+.37);
vec2 gh=vec2(dFdx(vWP.y),dFdy(vWP.y)),gv=vec2(dFdx(vU0.y),dFdy(vU0.y));float hh=clamp(dot(gh,gv)/max(dot(gv,gv),1e-9),.2,14.),up=vU0.y*hh,dn=(1.-vU0.y)*hh;vec3 c=diffuseColor.rgb;c*=.90+.2*a.r;c=mix(c,c*vec3(1.05,1.,.9),a.g*.5);c*=.955+.09*b.a;c*=.97+.06*b.r;
float st=smoothstep(.50,.74,s2.g+.10*(b.r-.5))*exp(-dn*.75)*al*${ban.toFixed(2)};c=mix(c,c*vec3(.44,.43,.38),clamp(st*.5,0.,.5));float mp=smoothstep(.62,.8,a.b*.6+e.g*.45)*${ban.toFixed(2)};c=mix(c,c*vec3(.70,.69,.62),clamp(mp*.55*al,0.,.7));
float da=exp(-up*2.1)*smoothstep(.22,.66,e.r+.2*(b.g-.5))*al*${chan.toFixed(2)};c=mix(c,vec3(.17,.155,.115),clamp(da*.6,0.,.65));float bo=smoothstep(.70,.73,e.b*.7+b.g*.33)*smoothstep(1.9,.2,up)*al*${(ban * chan).toFixed(2)};c=mix(c,vec3(.36,.33,.29)*(.8+.5*b.r),clamp(bo,0.,1.)*.8);diffuseColor.rgb=c;}`);
    };
    m.customProgramCacheKey = () => 'tg' + ban + '_' + chan;
    return m;
  };

  // thứ sơn một màu (gộp chung): thêm chút bụi bẩn để không phẳng lì
  const bui0 = m => {
    m.onBeforeCompile = s => {
      s.uniforms.gN = {value: NT};
      s.vertexShader = 'varying vec3 vWP;varying vec3 vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;vWN=normal;');
      s.fragmentShader = 'uniform sampler2D gN;varying vec3 vWP;varying vec3 vWN;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{vec3 n=abs(vWN);vec2 q=n.y>.6?vWP.xz:vec2(vWP.x+vWP.z,vWP.y);vec4 a=texture2D(gN,q/2.7),b=texture2D(gN,q/.55);diffuseColor.rgb*=(.84+.32*a.r)*(.92+.16*b.a);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.66,.63,.55),smoothstep(.55,.8,a.g)*.55);}`);
    };
    m.customProgramCacheKey = () => 'bui0';
    return m;
  };

  const hx = c => {
    const q = new T.Color(c);
    return [q.r, q.g, q.b].map(v => 255 * (v < .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055));
  };

  // ngói móc: hàng so le, sóng tròn, viên đậm viên nhạt, rêu
  const ngoi = (() => {
    const cm = Float32Array.from({length: 400}, r0);
    return tp(
      512,
      (u, v) => {
        const nx = 16,
          ny = 12,
          y = v * ny,
          j = y | 0,
          fy = y - j,
          x = u * nx,
          i = x | 0,
          fx = x - i,
          k = cm[(j * nx + i) % 400],
          w = Math.sin(fx * Math.PI),
          h = .45 * w ** .7 + .55 * (1 - fy) * .9,
          m = sm(.56, .74, fbm(u, v, 5, 4)),
          e = fy < .10 ? .55 : 1,
          g = (fx < .05 || fx > .95) ? .72 : 1,
          b = (.74 + .42 * k) * (.68 + .4 * w) * e * g * (.86 + .28 * fbm(u, v, 40, 2));
        return [mix(168, 96, m * .7) * b, mix(80, 84, m * .7) * b, mix(58, 62, m * .7) * b, h];
      },
      7
    );
  })();

  const ton = (col) => {
    const c = hx(col);
    return tp(
      256,
      (u, v) => {
        const p = u * 20 % 1,
          w = p < .32 ? Math.sin(p / .32 * Math.PI) : 0,
          d = fbm(u, v * .3, 6, 5),
          r = sm(.6, .76, fbm(u, v, 4, 5)),
          k = .86 + .24 * d + .1 * w,
          s = (v * 4 % 1) < .012 ? .7 : 1;
        return [mix(c[0], 118, r * .55) * k * s, mix(c[1], 78, r * .55) * k * s, mix(c[2], 54, r * .55) * k * s, w];
      },
      6
    );
  };

  const TON = {red: ton('#9c3a31'), green: ton('#41705f'), grey: ton('#8b9195'), white: ton('#c9ccca')};

  const maiM = (k, w, d) => {
    const t = k == 'tile' ? ngoi : TON[k] || TON.grey,
      a = t.map.clone(),
      b = t.normalMap.clone(),
      n = k == 'tile' ? [w / 4, d / 4] : [w / 4, Math.max(1, d / 4)];
    a.repeat.set(...n);
    b.repeat.set(...n);
    return new T.MeshStandardMaterial({
      color: '#fff', map: a, normalMap: b, roughness: k == 'tile' ? .82 : .48, metalness: k == 'tile' ? 0 : .22,
      side: T.DoubleSide, envMapIntensity: .9
    });
  };

  const cuon = tp(
    256,
    (u, v) => {
      const p = v * 26 % 1,
        w = Math.sin(p * Math.PI),
        d = fbm(u * 1, v, 6, 5),
        r = sm(.55, .8, fbm(u, v, 5, 4)) * sm(.5, 0, v),
        k = (.66 + .3 * w) * (.82 + .34 * d);
      return [mix(176, 120, r) * k, mix(178, 92, r) * k, mix(176, 66, r) * k, w];
    },
    7
  );

  // nhựa đường: đá dăm nhỏ, xám đều, đốm loang rất nhẹ
  const nhua = tp(
    1024,
    (u, v) => {
      const a = fbm(u, v, 4, 4),
        g = vn(u, v, 340),
        g2 = vn(u + .3, v, 210),
        d = r0(),
        k = (.93 + .12 * a) * (.86 + .24 * g) * (.94 + .12 * g2),
        s = d > .955 ? 19 : d < .05 ? -15 : 0;
      return [124 * k + s, 124 * k + s, 121 * k + s, g * .6 + g2 * .4];
    },
    .34
  );

  // Mặt đường chính: phá sự lặp của vân, vệt bánh xe sẫm hơn, bụi đất phủ hai mép. u của lưới = độ lệch ngang / 6 m
  const duong = m => {
    m.onBeforeCompile = s => {
      s.uniforms.gN = {value: NT};
      s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;');
      s.fragmentShader = 'uniform sampler2D gN;varying vec3 vWP;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{vec4 a=texture2D(gN,vWP.xz/43.),b=texture2D(gN,vWP.xz/6.1),c=texture2D(gN,vWP.xz/1.3);float t=abs(vMapUv.x*6.);diffuseColor.rgb*=.90+.2*a.r;diffuseColor.rgb*=1.-.07*exp(-pow((abs(t-1.9)-.72)/.3,2.));
float e=smoothstep(3.35,4.05,t+(b.r-.5)*1.3+(c.a-.5)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.195,.145)*(.75+.5*c.r),e*.8);}`);
    };
    m.customProgramCacheKey = () => 'duong';
    return m;
  };

  const buiD = tp(
    1024,
    (u, v) => {
      const t = u > .5 ? u - 1 : u,
        tr = Math.exp(-(((Math.abs(t) - .125) / .055) ** 2)),
        a = fbm(u, v, 5, 6),
        a2 = fbm(u + .4, v, 3, 5),
        g = vn(u, v, 256),
        g2 = vn(u + .3, v, 150),
        dd = sm(.40, .66, a2 + .25 * (1 - tr) * (a - .35)),
        k = (.86 + .24 * a) * (.88 + .2 * g * (1 - dd * .4)),
        cr = (1 - sm(.0, .0035, Math.abs(fbm(u, v, 5, 5) - .5))) * sm(.6, .7, vn(u + .5, v + .2, 5)),
        l = 1 - .08 * tr;
      return [
        mix(156, 188, dd) * k * l * (1 - cr * .28), mix(148, 172, dd) * k * l * (1 - cr * .3), mix(134, 145, dd) * k * l * (1 - cr * .32),
        (g * .5 + g2 * .5) * (1 - dd * .6) - cr * 1.5
      ];
    },
    .55
  );

  const datL = tp(
    512,
    (u, v) => {
      const a = fbm(u, v, 6, 6), b = fbm(u, v, 60, 3), s = sm(.74, .84, vn(u, v, 110)) * .6, k = .84 + .28 * b;
      const w = sm(.5, .68, fbm(u + .4, v + .1, 3, 5)) * .2; // chỗ còn ẩm sẫm hơn
      return [((136 + 32 * a) * k + s * 34) * (1 - w), ((119 + 30 * a) * k + s * 34) * (1 - w), ((96 + 26 * a) * k + s * 34) * (1 - w), b * .6 + s];
    },
    .45
  ),
    btong = tp(
      512,
      (u, v) => {
        const a = fbm(u, v, 5, 6),
          b = vn(u, v, 200),
          s = sm(.58, .76, fbm(u + .3, v, 4, 5)),
          k = (.82 + .3 * a) * (.88 + .22 * b),
          j = (v < .006 || u < .006) ? .62 : 1;
        return [mix(186, 150, s) * k * j, mix(178, 142, s) * k * j, mix(160, 122, s) * k * j, b * .5 + (j < 1 ? -1 : 0)];
      },
      .5
    );

  // kính cửa sổ: trong nhà tối, rèm hai bên; gian hàng nhìn vào có kệ hàng và đèn
  const cv = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  const kinhT = cv(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#10161a');
    g.addColorStop(1, '#2b3234');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (const s of[0, 1]) {
      for (let i = 0; i < 9; i++) {
        const x = s ? w - i * 8 - 8 : i * 8;
        c.fillStyle = `rgba(${190 - i * 5},${178 - i * 5},${150 - i * 5},${.5 - .02 * i})`;
        c.fillRect(x, 8, 5 + i % 3, h);
      }
    }
    c.fillStyle = 'rgba(150,170,180,.10)';
    c.beginPath();
    c.moveTo(0, h * .8);
    c.lineTo(w * .7, 0);
    c.lineTo(w, 0);
    c.lineTo(w * .25, h);
    c.lineTo(0, h);
    c.fill();
  }),
    kinh = new T.MeshStandardMaterial({map: kinhT, roughness: .07, metalness: .12, envMapIntensity: 1.5});

  const quay = cv(1024, 512, (c, w, h) => {
    const P = [[w * .2, h * .16], [w * .8, h * .16], [w * .8, h * .7], [w * .2, h * .7]],
      f = (q, k) => {
        c.fillStyle = k;
        c.beginPath();
        q.forEach(p => c.lineTo(...p));
        c.fill();
      };
    let g = c.createLinearGradient(0, h * .7, 0, h);
    g.addColorStop(0, '#3f3a33');
    g.addColorStop(1, '#8b8273');
    f([P[3], P[2], [w, h], [0, h]], g);
    f([[0, 0], [w, 0], P[1], P[0]], '#2b2823');
    g = c.createLinearGradient(0, 0, w * .2, 0);
    g.addColorStop(0, '#6f675a');
    g.addColorStop(1, '#37322b');
    f([[0, 0], P[0], P[3], [0, h]], g);
    g = c.createLinearGradient(w, 0, w * .8, 0);
    g.addColorStop(0, '#6f675a');
    g.addColorStop(1, '#37322b');
    f([[w, 0], P[1], P[2], [w, h]], g);
    f(P, '#4a443a');
    const mau = ['#8e3b2c', '#b58a35', '#4a6b46', '#36597a', '#a9a294', '#7a4a63', '#c4bfae', '#56707a', '#b26a35'];
    for (let r = 0; r < 4; r++) {
      const y = h * (.24 + r * .115);
      c.fillStyle = '#6a5b45';
      c.fillRect(w * .215, y + h * .085, w * .57, 4);
      for (let x = w * .22; x < w * .775; ) {
        const b = ra(9, 24), t = h * ra(.035, .078);
        c.fillStyle = mau[r0() * 9 | 0];
        c.globalAlpha = .78;
        c.fillRect(x, y + h * .085 - t, b - 2, t);
        c.fillStyle = '#fff';
        c.globalAlpha = .18;
        c.fillRect(x + 2, y + h * .085 - t * .7, b - 6, t * .25);
        x += b;
      }
    }
    c.globalAlpha = 1;
    for (const s of[0, 1])
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 9; i++) {
          const u = (i + .5) / 9,
            x0 = s ? w - u * w * .2 : u * w * .2,
            k = mix(1, .6, u),
            y = mix(h * (.12 + r * .21), h * (.24 + r * .115), u) + h * .1 * k,
            b = w * .02 * k,
            t = h * .12 * k * ra(.6, 1);
          c.fillStyle = mau[r0() * 9 | 0];
          c.globalAlpha = .72;
          c.fillRect(x0 - b / 2, y - t, b, t);
        }
    c.globalAlpha = 1;
    for (let i = 0; i < 7; i++) {
      const x = w * ra(.08, .88), t = h * ra(.1, .2), b = w * ra(.05, .11);
      c.fillStyle = mau[r0() * 9 | 0];
      c.globalAlpha = .85;
      c.fillRect(x, h * .95 - t, b, t);
      c.fillStyle = 'rgba(255,255,255,.16)';
      c.fillRect(x, h * .95 - t, b, 5);
    }
    c.globalAlpha = 1;
    c.fillStyle = '#f3f6ee';
    c.fillRect(w * .4, h * .1, w * .2, 6);
    g = c.createRadialGradient(w / 2, h * .12, 4, w / 2, h * .2, w * .4);
    g.addColorStop(0, 'rgba(240,240,215,.34)');
    g.addColorStop(1, 'rgba(240,240,215,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(0,0,0,.62)');
    g.addColorStop(.3, 'rgba(0,0,0,.3)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }),
    inn = new T.MeshStandardMaterial({map: quay, roughness: .9, emissiveMap: quay, emissive: '#ffffff', emissiveIntensity: .16});

  const phong = k => {
    const t = cv(1024, 512, (c, w, h) => {
      const x0 = w * .24,
        x1 = w * .76,
        y0 = h * .18,
        y1 = h * .68,
        f = (q, m) => {
          c.fillStyle = m;
          c.beginPath();
          q.forEach(p => c.lineTo(...p));
          c.fill();
        },
        G = (a, b, x, y, X, Y) => {
          const g = c.createLinearGradient(x, y, X, Y);
          g.addColorStop(0, a);
          g.addColorStop(1, b);
          return g;
        },
        m = k ? ['#8d9c8c', '#5c6a5e', '#6d7a6d'] : ['#b0a386', '#6f654f', '#8a7e64'];
      f([[0, 0], [w, 0], [x1, y0], [x0, y0]], '#3a362f');
      f([[0, 0], [x0, y0], [x0, y1], [0, h]], G(m[0], m[1], 0, 0, x0, 0));
      f([[w, 0], [x1, y0], [x1, y1], [w, h]], G(m[0], m[1], w, 0, x1, 0));
      f([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], m[2]);
      f([[x0, y1], [x1, y1], [w, h], [0, h]], G('#4d463b', '#a39782', 0, y1, 0, h));
      c.strokeStyle = 'rgba(40,34,26,.35)';
      for (let i = -9; i < 20; i++) {
        c.beginPath();
        c.moveTo(mix(x0, x1, i / 11), y1);
        c.lineTo(w * (i / 11 * 1.0), h);
        c.stroke();
      }
      for (const v of[.12, .32, .62]) {
        c.beginPath();
        c.moveTo(0, mix(y1, h, v));
        c.lineTo(w, mix(y1, h, v));
        c.stroke();
      }
      c.fillStyle = k ? '#3c4a55' : '#4a2f1e';
      c.fillRect(w * .56, h * .34, w * .09, h * .34);
      c.fillStyle = '#8f2f28';
      c.fillRect(w * .33, h * .27, w * .09, h * .12);
      c.fillStyle = '#d9c57a';
      c.fillRect(w * .345, h * .29, w * .06, h * .08);
      const ban = (x, y, s) => {
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.beginPath();
        c.ellipse(x, y + 58 * s, 95 * s, 14 * s, 0, 0, 7);
        c.fill();
        c.fillStyle = k ? '#b9bcbc' : '#7a5233';
        c.fillRect(x - 70 * s, y, 140 * s, 10 * s);
        c.fillStyle = '#4a4a48';
        for (const d of[-62, 54])
          c.fillRect(x + d * s, y + 8 * s, 8 * s, 52 * s);
        for (const d of[-110, -92, 88, 106]) {
          c.fillStyle = k ? '#a5322c' : '#33557e';
          c.fillRect(x + d * s - 12 * s, y + 24 * s, 26 * s, 7 * s);
          c.fillRect(x + d * s - 9 * s, y + 30 * s, 5 * s, 28 * s);
          c.fillRect(x + d * s + 6 * s, y + 30 * s, 5 * s, 28 * s);
        }
        c.fillStyle = '#e7e3d6';
        c.fillRect(x - 12 * s, y - 13 * s, 9 * s, 13 * s);
        c.fillStyle = '#b0432f';
        c.fillRect(x + 4 * s, y - 18 * s, 6 * s, 18 * s);
      };
      ban(w * .38, h * .62, .6);
      ban(w * .62, h * .64, .6);
      ban(w * .25, h * .76, 1.05);
      ban(w * .74, h * .78, 1.1);
      c.fillStyle = '#f4f6ef';
      c.fillRect(w * .43, h * .11, w * .14, 5);
      let g = c.createRadialGradient(w / 2, h * .14, 4, w / 2, h * .25, w * .42);
      g.addColorStop(0, 'rgba(245,244,220,.3)');
      g.addColorStop(1, 'rgba(245,244,220,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = G('rgba(0,0,0,.66)', 'rgba(0,0,0,.12)', 0, 0, 0, h);
      c.fillRect(0, 0, w, h);
    });
    return new T.MeshStandardMaterial({map: t, roughness: .9, emissiveMap: t, emissive: '#fff', emissiveIntensity: .14});
  },
    ph = [phong(0), phong(1)],
    innV = [inn, ph[0], ph[1], inn, ph[0]];

  const cuaT = cv(256, 256, (c, w, h) => {
    c.fillStyle = '#5a3822';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(${r0() < .5 ? '30,16,8' : '150,100,62'},${ra(.05, .16)})`;
      c.fillRect(ra(0, w), 0, ra(1, 3), h);
    }
    for (const x of[8, 132]) {
      for (const [y, k] of[[10, 100], [122, 56], [190, 56]]) {
        c.fillStyle = 'rgba(0,0,0,.45)';
        c.fillRect(x, y, 116, k);
        c.fillStyle = y == 10 ? '#26333a' : '#6b4429';
        c.fillRect(x + 6, y + 6, 104, k - 12);
        c.fillStyle = 'rgba(255,220,180,.18)';
        c.fillRect(x + 6, y + k - 9, 104, 3);
      }
    }
    c.fillStyle = '#20130a';
    c.fillRect(126, 0, 4, h);
    c.fillStyle = '#c9b27a';
    c.fillRect(120, 132, 4, 18);
    c.fillRect(133, 132, 4, 18);
  }),
    cua = new T.MeshStandardMaterial({map: cuaT, roughness: .6}),
    inox = new T.MeshStandardMaterial({color: '#c4c9cc', roughness: .24, metalness: .95, envMapIntensity: 1.25});

  return {innV, innN: 0, tuong, bui0, ngoi, maiM, cuon, nhua, duong, buiD, datL, btong, kinh, inn, cua, inox};
};
