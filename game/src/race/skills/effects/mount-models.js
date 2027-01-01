// Linh sủng có xương: nạp tệp models/mounts/*.model (lưới, xương, ảnh màu), dựng hình, giữ phần dùng chung.
// Tệp chỉ tải khi trong trận hoặc trong xã có người dùng tới. Cách làm ra tệp: docs/HEROES-3D.md.
import * as T from 'three';
import {SUC} from '../../../graphics/device.js';
import {PARS, exposure, SHINE, mauThang} from '../../hero/hero-shading.js';

// Tô sáng: màu lấy từ tranh, đồ vàng có ánh kim, thêm viền sáng quanh mình cho nổi khỏi nền.
// q: {vien: màu viền, lua: 1 thì chỗ màu lửa tự sáng, da: nhuộm chỗ xám (da rồng), bom: nhuộm chỗ đỏ cam (bờm), bỏ trống thì giữ màu tranh}
const linhM = (map, {vien = [.5, .45, .3], lua = 0, dam = 1, da, bom} = {}) => {
  const m = new T.MeshStandardMaterial({map, roughness: .75});
  m.toneMapped = !mauThang;
  m.onBeforeCompile = s => {
    s.uniforms.heroExposure = exposure;
    s.uniforms.vien = {value: new T.Vector3(...vien)};
    if (da) { s.uniforms.mauDa = {value: new T.Vector3(...da)}; s.uniforms.mauBom = {value: new T.Vector4(...(bom ?? [0, 0, 0]), bom ? 1 : 0)}; }
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 vien;' + (da ? 'uniform vec3 mauDa; uniform vec4 mauBom;' : '') + PARS + SHINE.replace('HERO_STEEL', '.6'))
      .replace('#include <opaque_fragment>', `
        vec3 lw = vec3(.2126, .7152, .0722), lv = normalize(vViewPosition), lc = diffuseColor.rgb;
        float ls = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, lw) / max(dot(lc, lw), .004);
        ${da ? `float sg = dot(lc, lw), bh = 1. - min(lc.r, min(lc.g, lc.b)) / max(max(lc.r, max(lc.g, lc.b)), .004);
        lc = mix(mix(mauDa, vec3(1.), smoothstep(.35, .9, sg)) * sg * 2.2, mix(lc, mauBom.rgb * (sg * 2.6 + .02), mauBom.a), smoothstep(.45, .8, bh));` : ''}
        float lt = mix(.62, 1.16, smoothstep(.12, 1.5, ls)) * ${dam.toFixed(2)};
        float lr = pow(1. - clamp(dot(normal, lv), 0., 1.), 3.);
        float lf = ${lua ? 'smoothstep(.35, .8, lc.r) * smoothstep(.32, .1, lc.b)' : '0.'};
        outgoingLight = heroUntone(${da ? 'lc * (lt * 1.12 + .1)' : 'heroShine(lc * mix(lt, 1.15, lf * .7), normal, lv)'} + vien * lr * (.35 + .65 * lt));
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'linh' + lua + dam + (da ? 'n' : '');
  return m;
};

const kho = {}; // đường dẫn → {g, map, x, xong}
const nap = url => kho[url] ??= (async () => {
  const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(0, true), goc = 4 + n;
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), g = new T.BufferGeometry();
  const mang = (C, i) => new C(b.slice(goc + h.o[i][0], goc + h.o[i][0] + h.o[i][1]));
  const dat = (k, a, c, chuan) => g.setAttribute(k, new T.BufferAttribute(a, c, chuan));
  g.setIndex(new T.BufferAttribute(mang(Uint16Array, 0), 1));
  dat('position', Float32Array.from(mang(Int16Array, 1), x => x * h.un), 3);
  dat('uv', mang(Uint16Array, 2), 2, true);
  dat('normal', mang(Int8Array, 3), 3, true);
  dat('skinIndex', mang(Uint8Array, 4), 4);
  dat('skinWeight', mang(Uint8Array, 5), 4, true);
  const map = new T.Texture(await createImageBitmap(new Blob([mang(Uint8Array, 6)], {type: 'image/webp'}), {imageOrientation: 'none', colorSpaceConversion: 'none', ...(SUC > 1 && {resizeWidth: 512, resizeHeight: 512, resizeQuality: 'high'})}));
  map.flipY = false;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return {g, map, x: h.x};
})().catch(e => { delete kho[url]; throw e; });

// Trả về nhóm rỗng ngay, lưới về tới thì gắn vào. G.x là các xương theo tên; chưa về thì G.x rỗng.
export const linh = (url, o) => {
  const G = new T.Group();
  G.x = null;
  G.userData.cho = true; // còn đang tải
  nap(url).then(({g, map, x}) => {
    const B = x.map(([ten, , a, b, c, goc]) => { const e = new T.Bone(); e.name = ten; e.p = [a, b, c]; e.goc = goc; return e; });
    x.forEach(([, cha], i) => {
      const c = cha < 0 ? [0, 0, 0] : B[cha].p;
      B[i].position.set(...B[i].p.map((v, j) => v - c[j]));
      if (cha >= 0) B[cha].add(B[i]);
    });
    const e = new T.SkinnedMesh(g, linhM(map, o));
    e.add(B[0]);
    e.bind(new T.Skeleton(B, B.map(b => new T.Matrix4().makeTranslation(...b.p.map(v => -v)))), new T.Matrix4());
    e.castShadow = true;
    e.frustumCulled = false;
    G.add(e);
    G.x = Object.fromEntries(B.map(b => [b.name, b]));
  }).catch(() => {}).finally(() => { G.userData.cho = false; });
  return G;
};

// Guồng bốn chân theo sải. e.goc là góc chân lúc vẽ tranh, nên dáng nào cũng đưa về đúng nhịp được.
// q: {truoc, sau: biên độ; gap: độ gập gối; lech: lệch pha từng chân}
const CHAN = ['tp', 'tt', 'sp', 'st']; // trước phải, trước trái, sau phải, sau trái
export const guong = (X, p, {truoc = .8, sau = .75, gap = 1.2, lech = [0, .55, 2.6, 3.15]} = {}) => CHAN.forEach((c, i) => {
  const A = X[c + 1], B = X[c + 2], a = p * Math.PI * 2 + lech[i], tr = i < 2, s = Math.sin(a);
  const tren = s * (tr ? truoc : sau) + (tr ? .12 : -.12), duoi = tren - Math.max(0, Math.cos(a)) * gap * (tr ? 1 : .8) + (tr ? -.05 : .12);
  A.rotation.z = tren - A.goc;
  B.rotation.z = duoi - B.goc - A.rotation.z;
});
