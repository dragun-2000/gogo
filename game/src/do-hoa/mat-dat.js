// Vật liệu mặt đất
import {DEP} from './do-hoa.js';


export function matDat(dh) {
  const {tp, fbm, vn, sm, NT} = dh;

  // ---- mặt đất
  const co1 = tp(
    512,
    (u, v) => {
      const a = fbm(u, v, 8, 5), b = fbm(u, v * 1, 64, 2), c = vn(u, v, 128), k = .62 + .75 * (b * .6 + c * .4);
      return [(92 + 44 * a) * k, (112 + 34 * a) * k, (54 + 20 * a) * k, b * .6 + c * .4];
    },
    1.2
  );
  const dat = tp(
    512,
    (u, v) => {
      const a = fbm(u, v, 6, 6), b = fbm(u, v, 48, 3), s = sm(.76, .86, vn(u, v, 120)) * .45, k = .82 + .32 * b;
      return [(150 + 52 * a) * k + s * 60, (126 + 46 * a) * k + s * 60, (94 + 38 * a) * k + s * 58, b * .7 + s];
    },
    1
  );

  const datM = (m, rs) => {
    m.map && (m.roughness = 1);
    m.envMapIntensity = .75;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, {gC: {value: co1.map}, gD: {value: dat.map}, gN: {value: NT}, rk: {value: DEP.rock}});
      s.vertexShader = 'varying vec3 vWP;varying vec3 vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;vWN=normal;');
      s.fragmentShader = 'uniform sampler2D gC,gD,gN,rk;varying vec3 vWP;varying vec3 vWN;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{vec2 p=vWP.xz;vec3 b=diffuseColor.rgb;vec4 n=texture2D(gN,p/61.),n2=texture2D(gN,p/9.3);float gr=smoothstep(-.012,.06,b.g-b.r*.94+(n2.r-.5)*.09+(n.g-.5)*.05);vec3 g=mix(texture2D(gC,p/2.3).rgb,texture2D(gC,p.yx/7.7).rgb,.4),d=mix(texture2D(gD,p/2.9).rgb,texture2D(gD,p.yx/9.1).rgb,.4);float dd=length(vViewPosition),fa=smoothstep(60.,420.,dd);vec3 mg=vec3(.134,.18,.05),md=vec3(.33,.225,.12);vec3 k=mix(d/md*mix(b,md,.45),g/mg*mix(b*vec3(.92,1.,.8),mg,.42),gr);k=mix(k,b*(.8+.4*n.r),fa*.55);k*=.78+.44*n.r;k*=.86+.28*n2.g;float r=smoothstep(.80,.62,normalize(vWN).y)*${rs};k=mix(k,texture2D(rk,vec2(vWP.x+vWP.z,vWP.y*1.3)/7.).rgb,r*.9);diffuseColor.rgb=k;}`);
    };
    m.customProgramCacheKey = () => 'dat' + rs;
    return m;
  };

  Object.assign(dh, {co1, dat, datM});
}
