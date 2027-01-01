// Bộ vẽ nhẹ của đấu súng: máy nào cũng chạy một mức duy nhất, mức của điện thoại, không có nút chọn đồ họa.
// Vật liệu của xã giữ nguyên, chỉ thay phần tính ánh sáng bên trong three.js bằng công thức gọn (một mặt trời, trời và đất hắt sáng, phản chiếu tính bằng công thức),
// kèm chỉnh màu ngay trong lúc tô nên không cần ảnh hậu kỳ. Mỗi chế độ là một lần tải trang nên không ảnh hưởng tới đua và tham quan.
import * as T from 'three';
import {canvasGon, phongNet} from './sharpen.js';

// màu trời, đất hắt lên vật; tone chung của cả chế độ: nắng chiều vàng ấm, bóng râm xanh lạnh
const SANG = `
const vec3 TROI_CAO=vec3(.50,.66,.94),TROI_THAP=vec3(.98,.86,.70),DAT_HAT=vec3(.40,.35,.27);
vec3 troiPhan(float y){return y>0.?mix(TROI_THAP,TROI_CAO*.8,sqrt(min(1.,y))):mix(TROI_THAP*.6,DAT_HAT*.5,min(1.,-y*4.));}
`;

// Gọi một lần, trước khi dựng cảnh
export function choNhe() {
  window.VE_NHE = 1;
  canvasGon();
  const C = T.ShaderChunk;
  C.map_fragment = C.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, -.6 )'); // tấm vẽ nhỏ hơn màn hình: lấy ảnh vân rõ hơn một chút, biển hiệu khỏi nhòe
  C.lights_physical_pars_fragment = `${SANG}
struct PhysicalMaterial{vec3 diffuseColor;vec3 specularColorBlended;float roughness;
#ifdef USE_CLEARCOAT
float clearcoat;vec3 clearcoatF0;float clearcoatF90;
#endif
};
vec3 clearcoatSpecularDirect=vec3(0.),clearcoatSpecularIndirect=vec3(0.),sheenSpecularDirect=vec3(0.),sheenSpecularIndirect=vec3(0.);`;
  C.lights_physical_fragment = `PhysicalMaterial material;
material.diffuseColor=diffuseColor.rgb*(1.-metalnessFactor);material.roughness=clamp(roughnessFactor,.06,1.);material.specularColorBlended=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);
#ifdef USE_CLEARCOAT
material.clearcoat=saturate(clearcoat);material.clearcoatF0=vec3(.04);material.clearcoatF90=1.;
#endif`;
  C.lights_fragment_begin = `vec3 geometryPosition=-vViewPosition,geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=normal;
vec3 tren_=viewMatrix[1].xyz;float ny_=dot(normal,tren_);
reflectedLight.indirectDiffuse=material.diffuseColor*mix(DAT_HAT,TROI_CAO,smoothstep(-.9,1.,ny_))*.80;
#if NUM_DIR_LIGHTS>0
{vec3 l=directionalLights[0].direction,mau=directionalLights[0].color;float nl=saturate(dot(normal,l));
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
if(receiveShadow&&nl>0.)nl*=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,1.,vDirectionalShadowCoord[0]);
#endif
reflectedLight.directDiffuse=material.diffuseColor*mau*nl*RECIPROCAL_PI;
if(material.roughness<.72){float g=1.-material.roughness,p=exp2(g*9.+1.);reflectedLight.directSpecular=material.specularColorBlended*mau*nl*pow(saturate(dot(normal,normalize(l+geometryViewDir))),p)*(p+4.)*.05;
#ifdef USE_CLEARCOAT
clearcoatSpecularDirect=.04*mau*nl*pow(saturate(dot(normal,normalize(l+geometryViewDir))),420.)*30.;
#endif
}}
#endif
if(material.roughness<.72){float f=pow(1.-saturate(dot(normal,geometryViewDir)),4.),g=1.-material.roughness;vec3 t=troiPhan(dot(reflect(-geometryViewDir,normal),tren_));reflectedLight.indirectSpecular=t*(material.specularColorBlended+(1.-material.specularColorBlended)*f*g*.6)*(.35+.65*g);
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect=t*(.04+.96*f);
#endif
}`;
  C.lights_fragment_maps = C.lights_fragment_end = '';
  C.aomap_fragment = `#ifdef USE_AOMAP
reflectedLight.indirectDiffuse*=(texture2D(aoMap,vAoMapUv).r-1.)*aoMapIntensity+1.;
#endif`;
  // bóng đổ: một mẫu có sẵn lọc mềm của card thay cho năm mẫu
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/vec2 texelSize = vec2\( 1\.0 \)[\s\S]*?\) \* 0\.2;/, 'vec2 e_=abs(shadowCoord.xy-.5)*2.;shadow=mix(textureLod(shadowMap,shadowCoord.xyz,0.),1.,smoothstep(.86,1.,max(e_.x,e_.y)));');
  // đường cong màu gọn, rồi đẩy bóng râm về xanh, chỗ sáng về vàng
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
float x=max(0.,c.g-max(c.r,c.b));c.g-=x*.30;c.r+=x*.10;float l=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(l),c,1.16));return min(vec3(1.),c*mix(vec3(.90,.98,1.12),vec3(1.05,1.01,.94),smoothstep(.02,.42,l)));}`);
}

// Trời riêng: chuyển màu, quầng nắng, một lớp mây. Vẽ sau cùng nên chỗ nhà che thì khỏi tô.
function troiChieu(sky, NT, SUN, xanh) {
  sky.material = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: {S: {value: SUN}, N: {value: NT}},
    vertexShader: 'varying vec3 d;void main(){d=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 S;uniform sampler2D N;varying vec3 d;
void main(){vec3 n=normalize(d);float h=max(n.y,0.),s=max(dot(n,S),0.);vec3 c=mix(${xanh ? 'vec3(.66,.80,.92),vec3(.07,.27,.76)' : 'vec3(1.02,.76,.50),vec3(.10,.30,.74)'},1.-exp(-h*5.2));
if(n.y>.02){vec2 p=n.xz/(n.y+.14);float a=texture2D(N,p*.05).r*.65+texture2D(N,p*.19+.3).g*.35,m=smoothstep(.47,.63,a)*smoothstep(.02,.2,n.y);c=mix(c,mix(vec3(.78,.66,.62),vec3(1.25,1.12,.92),smoothstep(.5,.7,a)),m*.8);}
c+=vec3(1.,.66,.32)*(pow(s,5.)*.22+pow(s,90.)*.7);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
  });
  sky.renderOrder = 4;
}

// Bớt số lần đọc ảnh trong mã tô của đất, đường, tường và bỏ ảnh gồ ghề: hai thứ này chiếm nửa màn hình mà nhìn ở tốc độ chơi không thấy khác.
// Phải gọi trước khi card biên dịch vật liệu.
const BOT = [
  ['texture(uA,vec3(vQ,floor(vL.x+.5)))', 'texture(uA,vec3(vQ,floor(vL.x+.5)),-.6)'],
  [/mix\(texture2D\((gC|gD),p\/([\d.]+)\)\.rgb,texture2D\(\1,p\.yx\/[\d.]+\)\.rgb,\.4\)/g, 'texture2D($1,p/$2).rgb'],
  [/k=mix\(k,(texture2D\(rk[^;]+)\.rgb,r\*\.9\);/, 'if(r>.01)k=mix(k,$1.rgb,r*.9);'],
  ['b=texture2D(gN,vWP.xz/6.1),c=texture2D(gN,vWP.xz/1.3)', 'b=texture2D(gN,vWP.xz/6.1),c=b.barg'],
  ['e=texture2D(gN,q/1.9+.37)', 'e=b.gbra']
];
function gonVatLieu(scene, VL) {
  const L = new Set(VL.map(q => q.m)), goc = T.Material.prototype.onBeforeCompile;
  scene.traverse(e => { for (const m of [e.material].flat()) m && L.add(m); });
  for (const m of L) {
    if (m.normalMap) { m.normalMap = null; m.needsUpdate = true; }
    const cu = m.onBeforeCompile;
    if (cu === goc) continue;
    m.onBeforeCompile = (s, R) => {
      cu.call(m, s, R);
      for (const [a, b] of BOT) s.fragmentShader = s.fragmentShader.replace(a, b);
    };
  }
}

// Đường đua: nhà, bụi cây xa hơn 400 m từng chiếm hai phần ba số lệnh vẽ mà chỉ còn là vài chấm trong sương.
// Mặt đất, đồi núi luôn vẽ, kẻo thủng chân trời.
function catXa(DGC) {
  const cap = DGC.cap, KQ = (DGC.KQ || []).filter(k => k.moc && !String(k.m.material.customProgramCacheKey()).startsWith('dat'));
  DGC.cap = p => {
    const v = cap(p);
    for (const k of KQ)
      if (k.m.visible && Math.hypot(k.c.x - p.x, k.c.z - p.z) - k.r > 400)
        k.m.visible = false;
    return v;
  };
}

const SO_DIEM = [210e3, 300e3, 410e3, 570e3, 800e3]; // số điểm ảnh của tấm vẽ ở mỗi bậc nét; sharpen.js đưa lên cỡ màn hình
const NHIP = 1000 / 60;
// Gọi sau khi dựng cảnh. Trả về `do(ms)`: gọi mỗi khung, máy đuối thì bớt nét, máy rảnh thì nét lại
// dua: đường đua nhìn xa tới núi nên giữ tầm nhìn, sương xanh; khu đấu chỉ nhìn trong phố
export function veNhe({canh, DGC, cam, camUng, dua}) {
  const {R, sun, scene, HET, sky, DP} = canh, TY = window.DBG.TY;
  R.toneMapping = T.CustomToneMapping;
  R.toneMappingExposure = 1.02;
  scene.environment = null;
  HET.nhe = true;
  const net = HET.net = phongNet(R);
  // cùng thứ tự ưu tiên thì vẽ từ gần ra xa: chỗ bị che khỏi phải tô
  R.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id);
  scene.traverse(e => { if (e.isHemisphereLight) e.visible = false; });
  sun.color.set('#ffdca6');
  sun.intensity = 4.1;
  Object.assign(sun.shadow.camera, {left: -72, right: 72, top: 72, bottom: -72});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  scene.fog.color.set(dua ? '#c3cfd6' : '#d9c3a0');
  scene.fog.near = dua ? 90 : 45;
  scene.fog.far = dua ? 1700 : 290;
  if (!dua) {
    cam.far = 300;
    sky.scale.setScalar(.04);
  }
  troiChieu(sky, DP.NT, DP.SUN, dua);
  gonVatLieu(scene, canh.san?.VL || []);
  for (const t in TY) { TY[t].d[0] = 0; TY[t].d[1] *= t == 'cay' ? .3 : .45; }
  DGC.he = .45;
  if (dua) catXa(DGC);

  // ---- độ nét
  let bac = (camUng ? 2 : 3) - (dua ? 1 : 0), tb = NHIP, cho = 120, dep = 0, tre = 0, cao = dua ? 3 : SO_DIEM.length - 1; // đường đua nhìn xa nên nặng hơn: bắt đầu thấp một bậc
  const co = () => {
    const css = innerWidth * innerHeight, ra = Math.min(devicePixelRatio, Math.sqrt((camUng ? 1.5e6 : 2.1e6) / css)), k = Math.min(ra, Math.sqrt(SO_DIEM[bac] / css));
    if (Math.abs(R.getPixelRatio() - ra) > .01) R.setPixelRatio(ra);
    R.setSize(innerWidth, innerHeight);
    net.co(Math.round(innerWidth * k), Math.round(innerHeight * k));
  };
  const dat = b => { bac = b; co(); cho = 90; dep = tre = 0; tb = NHIP; };
  dat(bac);
  return {
    co, dat,
    // ảnh vân tự vẽ (cỏ, đất, nhựa đường...) đã lên card rồi thì bỏ bản trong máy. Gọi sau khi biên dịch xong mọi vật liệu
    nhaAnh() {
      scene.traverse(e => {
        for (const m of [e.material].flat()) for (const k in m || {}) {
          const t = m[k], w = t?.isDataTexture && R.properties.get(t);
          if (w?.__webglTexture && w.__version === t.version && t.image.data) t.image.data = null;
        }
      });
    },
    get bac() { return bac; },
    get ten() { return 'nét ' + (bac + 1) + '/' + SO_DIEM.length; },
    do(ms) {
      if (document.hidden) return;
      ms = Math.min(ms, 120); // máy rất yếu cũng phải được giảm
      if (cho > 0) { cho--; return; }
      tb += (ms - tb) * .04;
      if (!camUng && !dua) tre += ((ms > 25) - tre) * .01; // chuột: lỡ vài khung trong trăm khung đã thấy khựng tay, dù tính trung bình vẫn đủ nhanh
      if ((tb > 18.8 || tre > .05) && bac > 0) { cao = bac - 1; dat(bac - 1); } // tụt vì bậc này quá sức: đừng leo lại, khỏi nhấp nháy
      else if (tb < 17.5 && bac < cao && ++dep > 300) dat(bac + 1);
    }
  };
}
