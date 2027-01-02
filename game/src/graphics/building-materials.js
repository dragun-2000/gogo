// Vật liệu nhà và đường: tường, mái, nhựa, bê tông, cửa
import * as T from 'three';
import {shopInteriors} from './shop-interiors.js';

export const NHA = DP => {
  const {tp, fbm, vn, ra, r0, sm, mix, NT} = DP;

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
vec4 h=texture2D(gN,vWP.xz/17.+.31);float cr=1.-smoothstep(0.,.022,abs(b.g-.5));diffuseColor.rgb*=1.-.3*cr*smoothstep(.52,.62,h.r);diffuseColor.rgb*=1.-.13*smoothstep(.60,.615,h.b);diffuseColor.rgb*=1.-.16*exp(-t*t*14.)*h.g;
float e=smoothstep(3.35,4.05,t+(b.r-.5)*1.3+(c.a-.5)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.195,.145)*(.75+.5*c.r),e*.8);}`);
    };
    m.customProgramCacheKey = () => 'duong';
    return m;
  };

  // Lề đất hai bên đường: cỏ mọc lấn từng mảng, càng xa mép nhựa càng dày; sát mép nhựa là đất nện và sỏi. u của lưới như mặt đường
  const leDat = m => {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, {gN: {value: NT}, gC: {value: DP.co1.map}});
      s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;');
      s.fragmentShader = 'uniform sampler2D gN,gC;varying vec3 vWP;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{vec4 a=texture2D(gN,vWP.xz/31.),b=texture2D(gN,vWP.xz/5.3),c=texture2D(gN,vWP.xz/.9);float t=abs(vMapUv.x*6.);vec3 k=diffuseColor.rgb*vec3(.90,.93,.96)*(.80+.4*a.g);
float s=smoothstep(.72,.80,c.a*.7+b.b*.3);k=mix(k,vec3(.36,.34,.30)*(.7+.6*c.r),s*.55*smoothstep(6.5,4.,t));k*=1.-.28*smoothstep(.56,.72,b.g*.6+a.b*.4);
float g=smoothstep(.535,.625,a.r*.42+b.r*.40+c.g*.18+.10*smoothstep(4.3,8.5,t)-.06*smoothstep(4.8,3.9,t));k=mix(k,texture2D(gC,vWP.xz/2.3).rgb*vec3(.76,.84,.66)*(.7+.5*a.g),g*.9);diffuseColor.rgb=k;}`);
    };
    m.customProgramCacheKey = () => 'ledat';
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
      const a = fbm(u, v, 5, 6), b = fbm(u, v, 128, 2), p = vn(u, v, 170), s = sm(.8, .9, p) * .75 - sm(.2, .1, p) * .5, k = .86 + .22 * b; // đất nện lẫn sỏi nhỏ
      const w = sm(.5, .7, fbm(u + .4, v + .1, 3, 5)) * .16; // chỗ còn ẩm sẫm hơn
      return [((136 + 32 * a) * k + s * 34) * (1 - w), ((119 + 30 * a) * k + s * 34) * (1 - w), ((96 + 26 * a) * k + s * 34) * (1 - w), b * .35 + s * .8];
    },
    .45
  ),
    btong = tp(
      512,
      (u, v) => {
        const a = fbm(u, v, 5, 6),
          b = vn(u, v, 200),
          s = sm(.58, .76, fbm(u + .3, v, 4, 5)),
          k = (.88 + .2 * a) * (.9 + .19 * b),
          j = (v < .006 || u < .006) ? .66 : 1,
          cr = 1 - .3 * (1 - sm(0, .005, Math.abs(fbm(u + .15, v + .4, 3, 6) - .5))) * sm(.52, .62, vn(u + .6, v + .1, 4)); // nứt chân chim
        return [mix(184, 168, s) * k * j * cr, mix(177, 160, s) * k * j * cr, mix(162, 143, s) * k * j * cr, b * .5 + (j < 1 ? -1 : 0) - (cr < .9 ? .6 : 0)];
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

  // lòng cửa hàng. innV: các kiểu xoay vòng cho gian bày hàng; kinhV: cho cửa kính
  const phong = shopInteriors(cv, r0), inn = phong.grocery,
    innV = [phong.grocery, phong.clothes, phong.eatery, phong.electric, phong.supply, phong.salon, phong.grocery, phong.workshop],
    kinhV = [phong.hallGlass];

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

  return {phong, innV, innN: 0, kinhV, tuong, bui0, ngoi, maiM, cuon, nhua, duong, leDat, buiD, datL, btong, kinh, inn, cua, inox};
};
