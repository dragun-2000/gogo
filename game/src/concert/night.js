// Ngày và đêm của cả xã. k: 0 là ban ngày đúng như cũ, 1 là đêm; ở giữa là trời đang tối dần.
// Số ban ngày chép lại ngay trước khi tối, nên trả về đúng từng số.
import * as T from 'three';
import {exposure, setExposure} from '../race/hero/hero-shading.js';

const DEM = {huong: new T.Vector3(.3, .6, .55).normalize(), nang: new T.Color('#a9c4ff'), manh: .42, suong: new T.Color('#0c1430'), gan: 26, xa: 800, phoi: .95, mt: .10, troi: .36, phang: .34};

// Bầu trời (graphics/sky-light.js) thêm phần đêm lúc khởi động: K = 0 thì màu y như cũ. Không sửa thẳng tệp kia vì
// xã dựng sẵn (npm run bake) tính theo nội dung thư mục graphics.
function troiDem(m) {
  const doi = [
    ['uniform float E;', 'uniform float E,K;'],
    ['vec3(.60,.75,.92)', 'mix(vec3(.60,.75,.92),vec3(.035,.065,.15),K)'],
    ['vec3(.10,.29,.68)', 'mix(vec3(.10,.29,.68),vec3(.008,.016,.055),K)'],
    ['vec3(.80,.86,.90)', 'mix(vec3(.80,.86,.90),vec3(.05,.07,.16),K)'],
    ['if(E>.5)', 'if(K>0.)c=mix(c,vec3(.018,.028,.075)+c*.07,.9*K);\nif(E>.5)']
  ];
  m.uniforms.K = {value: 0};
  for (const [a, b] of doi) {
    if (m.fragmentShader.split(a).length != 2) console.warn('Bầu trời đã đổi, xem lại concert/night.js:', a);
    m.fragmentShader = m.fragmentShader.replace(a, b);
  }
  m.needsUpdate = true;
}

export function ngayDem(game) {
  const {scene, sun, sky, R, DP} = game, tr = (a, b, k) => a + (b - a) * k;
  let N = null, k = 0;
  troiDem(sky.material);
  const chep = () => {
    const phang = new Map(), troi = [], xem = m => { if (m?.isMeshBasicMaterial && !m.transparent && m.color && !m.userData.dem) phang.set(m, m.color.clone()); };
    scene.traverse(e => {
      if (e.isHemisphereLight || e.isAmbientLight) troi.push([e, e.intensity]);
      for (const m of [].concat(e.material || [])) xem(m); // cây ở xa vẽ phẳng, không ăn đèn
    });
    game.san?.VL?.forEach(v => xem(v.m));
    N = {huong: DP.SUN.clone(), nang: sun.color.clone(), manh: sun.intensity, suong: scene.fog.color.clone(), gan: scene.fog.near, xa: scene.fog.far, phoi: R.toneMappingExposure, mt: scene.environmentIntensity, nhan: exposure.value, phang, troi, S: game.xa?.suong && [...game.xa.suong]};
  };
  return {
    get k() { return k; },
    // pháo hoa nổ thì cả phố hửng lên một nhịp. v: 0 đến 1
    chop(v) { if (N && k == 1) for (const [e, i] of N.troi) e.intensity = i * (DEM.troi + .5 * v); },
    dat(v) {
      if (v == k) return;
      if (!N) chep();
      k = v;
      DP.SUN.copy(N.huong).lerp(DEM.huong, k).normalize();
      sun.color.copy(N.nang).lerp(DEM.nang, k);
      sun.intensity = tr(N.manh, DEM.manh, k);
      scene.fog.color.copy(N.suong).lerp(DEM.suong, k);
      const g = [tr(N.gan, DEM.gan, k), N.xa + (DEM.xa - N.xa) * (1 - (1 - k) ** 3)];
      [scene.fog.near, scene.fog.far] = g;
      if (N.S) [game.xa.suong[0], game.xa.suong[1]] = [tr(N.S[0], DEM.gan, k), N.S[1] + (DEM.xa - N.S[1]) * (1 - (1 - k) ** 3)]; // xã tự đặt sương mỗi khung (village/draw.js)
      R.toneMappingExposure = tr(N.phoi, DEM.phoi, k);
      setExposure(tr(N.nhan, DEM.phoi, k));
      scene.environmentIntensity = tr(N.mt, DEM.mt, k);
      for (const [e, i] of N.troi) e.intensity = i * tr(1, DEM.troi, k);
      for (const [m, c] of N.phang) m.color.copy(c).multiplyScalar(tr(1, DEM.phang, k));
      sky.material.uniforms.K.value = k;
      if (!k) {
        DP.SUN.copy(N.huong);
        if (N.S) [game.xa.suong[0], game.xa.suong[1]] = N.S;
        N = null;
      }
    }
  };
}
