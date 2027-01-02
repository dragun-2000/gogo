// Tô sáng cho anh hùng: ảnh màu đã vẽ sẵn sáng tối như ảnh mẫu, nên ánh sáng của cảnh chỉ làm đậm nhạt nhẹ,
// và màu ra màn hình phải đúng như trong ảnh. Khâu chỉnh màu cuối (ACES) làm gắt và tối, nên ở đây bù ngược lại.
import * as T from 'three';

export const exposure = {value: 1};
// gọi khi đổi độ phơi sáng của cảnh, để phần bù luôn khớp
export const setExposure = x => exposure.value = x;

// Bộ vẽ nhẹ (shooter/light-render.js): không đi qua khâu chỉnh màu cuối nên màu đã vẽ ra thẳng màn hình. Gọi trước khi dựng vật liệu nào
export let mauThang = false;
export const dungMauThang = () => { mauThang = true; exposure.value = -1; };

// đưa màu ngược qua khâu chỉnh màu để ra màn hình đúng như trong ảnh; phông màn chọn tướng cũng dùng
export const PARS = `
uniform float heroExposure;
vec3 heroUntone(vec3 c){
  if (heroExposure < 0.) return clamp(c, 0., 1.);
  c = clamp(c, 0.004, 0.93);
  c = mat3(0.643038, 0.059269, 0.005962, 0.311187, 0.931436, 0.063929, 0.045775, 0.009295, 0.930109) * c;
  c = clamp(c, 0.001, 0.96);
  vec3 a = 1.0 - 0.983729 * c, b = 0.0245786 - 0.4329510 * c, d = -0.000090537 - 0.238081 * c;
  c = (-b + sqrt(max(b * b - 4.0 * a * d, 0.0))) / (2.0 * a);
  c = mat3(1.764741, -0.147028, -0.036337, -0.675778, 1.160252, -0.162436, -0.088963, -0.013224, 1.198773) * c;
  return max(c, 0.0) * 0.6 / heroExposure;
}`;

// Ánh kim: nhận ra màu vàng và màu thép ngay từ ảnh màu, nên không cần thêm ảnh chất liệu nào
export const SHINE = `
vec3 heroShine(vec3 c, vec3 n, vec3 v){
  float gr = c.g / max(c.r, .004), bg = c.b / max(c.g, .004), hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b));
  float gold = smoothstep(.24, .4, gr) * (1. - smoothstep(.34, .5, bg)) * smoothstep(.05, .16, c.r);
  float steel = HERO_STEEL * (1. - smoothstep(.1, .3, (hi - lo) / max(hi, .004))) * smoothstep(.03, .12, hi);
  float metal = max(gold, steel);
  if (metal < .01) return c;
  vec3 r = reflect(-v, n);
  float sky = smoothstep(-.15, .75, r.y), glint = pow(max(dot(r, normalize(vec3(.35, .75, .55))), 0.), 18.);
  return mix(c, c * (.72 + .5 * sky) + (c * 1.1 + .12) * glint, metal);
}`;

// shine: 0 không có ánh kim, 1 chỉ đồ vàng, 2 cả vàng lẫn thép (vũ khí)
export function heroMaterial(o, lift = 1, shine = 0) {
  const m = new T.MeshStandardMaterial({roughness: .8, side: T.DoubleSide, toneMapped: !mauThang, ...o});
  m.onBeforeCompile = s => {
    s.uniforms.heroExposure = exposure;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>' + PARS + (shine ? SHINE.replace('HERO_STEEL', shine > 1 ? '1.' : '0.') : ''))
      .replace('#include <opaque_fragment>', `
        vec3 heroW = vec3(.2126, .7152, .0722);
        float heroL = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, heroW) / max(dot(diffuseColor.rgb, heroW), .004);
        float heroS = mix(.74, 1.1, smoothstep(.15, 1.5, heroL)) * ${lift.toFixed(3)};
        // chỗ râm ngả xanh, chỗ nắng ngả vàng; viền sáng mảnh ở mép trên do trời hắt, tách người khỏi nền
        vec3 heroV = normalize(vViewPosition), heroT = mix(vec3(.88, .95, 1.14), vec3(1.05, 1.01, .94), smoothstep(.25, 1.3, heroL));
        float heroF = 1. - abs(dot(normal, heroV)), heroU = .5 + .5 * dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz));
        vec3 heroC = ${shine ? 'heroShine(diffuseColor.rgb, normal, heroV)' : 'diffuseColor.rgb'} * heroS * heroT;
        heroC += (heroC * .9 + vec3(.030, .036, .045)) * smoothstep(.45, .95, heroF) * heroU * (.55 + .6 * smoothstep(.3, 1.4, heroL));
        outgoingLight = heroUntone(heroC);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'hero2' + lift + '/' + shine;
  return m;
}
