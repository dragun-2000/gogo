// Bớt việc cho card đồ họa mà hình không đổi. Dùng chung cho xã, đua, đấu súng và ném còn.
import * as T from 'three';

// Bớt số lần đọc ảnh trong mã tô của đất, đường, tường: chúng chiếm nửa màn hình mà bớt đi mắt không thấy khác.
// Phải gọi trước khi card biên dịch vật liệu.
const BOT = [
  ['texture(uA,vec3(vQ,floor(vL.x+.5)))', 'texture(uA,vec3(vQ,floor(vL.x+.5)),-.6)'],
  [/mix\(texture2D\((gC|gD),p\/([\d.]+)\)\.rgb,texture2D\(\1,p\.yx\/[\d.]+\)\.rgb,\.4\)/g, 'texture2D($1,p/$2).rgb'],
  [/k=mix\(k,(texture2D\(rk[^;]+)\.rgb,r\*\.9\);/, 'if(r>.01)k=mix(k,$1.rgb,r*.9);'],
  ['b=texture2D(gN,vWP.xz/6.1),c=texture2D(gN,vWP.xz/1.3)', 'b=texture2D(gN,vWP.xz/6.1),c=b.barg'],
  ['e=texture2D(gN,q/1.9+.37)', 'e=b.gbra']
];
// VL: vật liệu của xã dựng sẵn, gồm cả khu chưa nạp; phang: bỏ luôn vân nổi của mọi vật
export function gonVatLieu(scene, VL, phang) {
  const L = new Set(VL.map(q => q.m)), goc = T.Material.prototype.onBeforeCompile;
  scene.traverse(e => { for (const m of [e.material].flat()) m && L.add(m); });
  for (const m of L) {
    if (phang && m.normalMap) { m.normalMap = null; m.needsUpdate = true; }
    const cu = m.onBeforeCompile;
    if (cu === goc) continue;
    m.onBeforeCompile = (s, R) => {
      cu.call(m, s, R);
      for (const [a, b] of BOT) s.fragmentShader = s.fragmentShader.replace(a, b);
    };
  }
}

// Thứ tự vẽ vật đặc: nhà và người (0), rồi mặt đất (1), rồi cỏ lá (2). Mặt đất tô tốn nhất nên để sau, chỗ bị che khỏi phải tô
export function lopVe() {
  const cua = new WeakMap();
  return ({material: m}) => {
    let n = cua.get(m);
    if (n == null)
      cua.set(m, n = /^dat|^duong/.test(String(m.customProgramCacheKey())) ? 1 : m.alphaTest > 0 ? 2 : 0);
    return n;
  };
}
