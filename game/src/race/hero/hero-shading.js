// Tô sáng cho anh hùng: ảnh màu đã vẽ sẵn sáng tối như ảnh mẫu, nên ánh sáng của cảnh chỉ làm đậm nhạt nhẹ,
// và màu ra màn hình phải đúng như trong ảnh. Khâu chỉnh màu cuối (ACES) làm gắt và tối, nên ở đây bù ngược lại.
import * as T from 'three';

const exposure = {value: 1};
// gọi khi đổi độ phơi sáng của cảnh, để phần bù luôn khớp
export const setExposure = x => exposure.value = x;

const PARS = `
uniform float heroExposure;
vec3 heroUntone(vec3 c){
  c = clamp(c, 0.004, 0.93);
  c = mat3(0.643038, 0.059269, 0.005962, 0.311187, 0.931436, 0.063929, 0.045775, 0.009295, 0.930109) * c;
  c = clamp(c, 0.001, 0.96);
  vec3 a = 1.0 - 0.983729 * c, b = 0.0245786 - 0.4329510 * c, d = -0.000090537 - 0.238081 * c;
  c = (-b + sqrt(max(b * b - 4.0 * a * d, 0.0))) / (2.0 * a);
  c = mat3(1.764741, -0.147028, -0.036337, -0.675778, 1.160252, -0.162436, -0.088963, -0.013224, 1.198773) * c;
  return max(c, 0.0) * 0.6 / heroExposure;
}`;

export function heroMaterial(o, lift = 1) {
  const m = new T.MeshStandardMaterial({roughness: .8, side: T.DoubleSide, ...o});
  m.onBeforeCompile = s => {
    s.uniforms.heroExposure = exposure;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>' + PARS)
      .replace('#include <opaque_fragment>', `
        vec3 heroW = vec3(.2126, .7152, .0722);
        float heroL = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, heroW) / max(dot(diffuseColor.rgb, heroW), .004);
        float heroS = mix(.74, 1.1, smoothstep(.15, 1.5, heroL)) * ${lift.toFixed(3)};
        outgoingLight = heroUntone(diffuseColor.rgb * heroS);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'hero' + lift;
  return m;
}
