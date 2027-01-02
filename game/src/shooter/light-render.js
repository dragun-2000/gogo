// Bộ vẽ nhẹ của đấu súng: máy nào cũng chạy một mức duy nhất, mức của điện thoại, không có nút chọn đồ họa.
// Vật liệu của xã giữ nguyên, chỉ thay phần tính ánh sáng bên trong three.js bằng công thức gọn (một mặt trời, trời và đất hắt sáng, phản chiếu tính bằng công thức),
// kèm chỉnh màu ngay trong lúc tô nên không cần ảnh hậu kỳ. Mỗi chế độ là một lần tải trang nên không ảnh hưởng tới đua và tham quan.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {gonVatLieu, lopVe} from '../graphics/lean-ground.js';
import {canvasGon, phongNet} from '../graphics/sharpen.js';

// màu trời, đất hắt lên vật; tone chung của cả chế độ: nắng chiều vàng ấm, bóng râm xanh lạnh
const SANG = `
const vec3 TROI_CAO=vec3(.50,.66,.96),TROI_THAP=vec3(.98,.86,.70),DAT_HAT=vec3(.42,.34,.24);
vec3 troiPhan(float y){return y>0.?mix(TROI_THAP,TROI_CAO*.8,sqrt(min(1.,y))):mix(TROI_THAP*.6,DAT_HAT*.5,min(1.,-y*4.));}
`;

// Gọi một lần, trước khi dựng cảnh
export function choNhe() {
  const DUA = !/[#&]ban=1/.test(location.hash), CAM = matchMedia('(pointer:coarse)').matches;
  window.VE_NHE = 1;
  canvasGon(SUC ? 4 : 16);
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
reflectedLight.indirectDiffuse=material.diffuseColor*mix(DAT_HAT,TROI_CAO,smoothstep(-.9,1.,ny_))*.72;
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
  if (!CAM) // máy tính: bốn mẫu xoay quanh điểm, mép bóng mềm như nắng thật
    C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('textureLod(shadowMap,shadowCoord.xyz,0.)', '(textureLod(shadowMap,shadowCoord.xyz+vec3(.9,.35,0.)/shadowMapSize.x,0.)+textureLod(shadowMap,shadowCoord.xyz+vec3(-.35,.9,0.)/shadowMapSize.x,0.)+textureLod(shadowMap,shadowCoord.xyz+vec3(-.9,-.35,0.)/shadowMapSize.x,0.)+textureLod(shadowMap,shadowCoord.xyz+vec3(.35,-.9,0.)/shadowMapSize.x,0.))*.25');
  // sương: nhìn về phía nắng thì ngả vàng, quay lưng thì xanh. Đường đua nhìn xa: sương dày lên từ từ cho núi, rặng cây tách lớp
  C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFog_;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\nvFog_=mvPosition.xyz;\n#endif';
  C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFog_;uniform float fogNear,fogFar;\n#endif';
  C.fog_fragment = `#ifdef USE_FOG
{float d_=-vFog_.z,x_=clamp((d_-fogNear)/(fogFar-fogNear),0.,1.),f_=${DUA ? '1.-(1.-x_)*(1.-x_)*(1.-x_)' : 'x_*x_*(3.-2.*x_)'};vec3 w_=(vec4(vFog_,0.)*viewMatrix).xyz;float n_=.5+.5*dot(normalize(w_.xz+1e-4),vec2(-.7267,.6870));
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(.90,.98,1.07),vec3(1.16,1.02,.82),n_*n_*n_),f_);}
#endif`;
  // đường cong màu gọn, rồi đẩy bóng râm về xanh, chỗ sáng về vàng
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
float x=max(0.,c.g-max(c.r,c.b));c.g-=x*.40;c.r+=x*.07;c.b+=x*.05;float l=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(l),c,1.14));c=mix(c,c*c*(3.-2.*c),.22);return min(vec3(1.),c*mix(vec3(.88,.97,1.16),vec3(1.05,1.01,.93),smoothstep(.02,.42,l)));}`);
}

// Trời riêng: chuyển màu, quầng nắng, một lớp mây. Vẽ sau cùng nên chỗ nhà che thì khỏi tô.
function troiChieu(sky, NT, SUN, xanh) {
  sky.material = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: {S: {value: SUN}, N: {value: NT}},
    vertexShader: 'varying vec3 d;void main(){d=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // mây cụm: so độ dày ở điểm đó với điểm dịch về phía nắng để ra mặt sáng, mặt râm; trên cao thêm mây ti mỏng
    fragmentShader: `uniform vec3 S;uniform sampler2D N;varying vec3 d;
float M(vec2 p){return texture2D(N,p*.045).r*.56+texture2D(N,p*.13+.3).g*.28+texture2D(N,p*.41).r*.16;}
void main(){vec3 n=normalize(d);float h=max(n.y,0.),s=max(dot(n,S),0.),o=.5+.5*dot(normalize(n.xz+1e-4),normalize(S.xz));
vec3 thap=mix(${xanh ? 'vec3(.58,.76,.95),vec3(1.06,.95,.76)' : 'vec3(.74,.74,.86),vec3(1.16,.80,.50)'},o*o),c=mix(thap,${xanh ? 'vec3(.055,.24,.72)' : 'vec3(.09,.27,.70)'},1.-exp(-h*${xanh ? '4.4' : '4.9'}));
c+=vec3(1.,.72,.40)*(pow(s,6.)*.16+pow(s,48.)*.45)+vec3(9.,7.4,5.)*smoothstep(.99935,.99975,s);
if(n.y>.01){vec2 p=n.xz/(n.y+.13);float ti=texture2D(N,vec2(p.x*.035+p.y*.01,p.y*.16)+.6).g;c=mix(c,vec3(1.08,1.05,1.02),smoothstep(.52,.80,ti)*.34*smoothstep(.06,.4,n.y));
float a=M(p),b=M(p+S.xz*.55),m=smoothstep(.475,.60,a)*smoothstep(.015,.13,n.y),l=clamp(.58+(a-b)*7.,0.,1.);
vec3 k=mix(${xanh ? 'vec3(.56,.64,.78),vec3(1.34,1.28,1.18)' : 'vec3(.60,.54,.66),vec3(1.42,1.16,.88)'},l);k+=vec3(1.,.8,.55)*pow(s,10.)*(1.-smoothstep(.5,.68,a))*.9;c=mix(c,mix(k,thap,exp(-n.y*9.)*.6),m*.94);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
  });
  sky.renderOrder = 4;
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

const SO_DIEM = [210e3, 300e3, 410e3, 570e3, 800e3, 1.1e6, 1.5e6]; // số điểm ảnh của tấm vẽ ở mỗi bậc nét; sharpen.js đưa lên cỡ màn hình
// Máy tính: màn hình to, ngồi gần nên phải vẽ gần đủ điểm ảnh mới nhìn ra người ở xa. Bù lại chỉ khử răng cưa 2 mẫu thay vì 4: card liền bộ xử lý vẽ nhanh gấp rưỡi.
// Từ bậc MO trở xuống là bắt đầu mờ, chỉ dùng khi máy thật sự đuối
const SO_DIEM_MT = [570e3, 880e3, 1.18e6, 1.45e6, 1.75e6, 2.08e6, 2.8e6, 3.7e6], MO = 2;
const DAY = 1.4; // card mạnh, còn dư sức thì vẽ dày hơn màn hình chừng ấy lần mỗi chiều rồi thu lại: mép người, dây điện hết răng cưa
const NHIP = 1000 / 60;
// Đo card đồ họa mất mấy mili giây để vẽ cảnh, cứ 6 khung đo một lần. Trình duyệt không cho đo thì trả về null
function doCard(R, net) {
  const g = R.getContext(), e = g.getExtension('EXT_disjoint_timer_query_webgl2');
  if (!e) return null;
  const o = {ms: 0, xoa() { o.ms = 0; lo = L.length; }}, L = [], ve = net.ve;
  let n = 0, lo = 0; // lo: số lần đo còn dở của độ nét cũ, bỏ đi
  net.ve = (...a) => {
    while (L.length && g.getQueryParameter(L[0], g.QUERY_RESULT_AVAILABLE)) {
      const q = L.shift(), t = g.getQueryParameter(q, g.QUERY_RESULT) / 1e6;
      g.deleteQuery(q);
      if (lo > 0) lo--;
      else if (!g.getParameter(e.GPU_DISJOINT_EXT) && t > 0 && t < 200) o.ms = o.ms ? o.ms + (t - o.ms) * .15 : t;
    }
    if (++n % 6 || L.length > 4) return ve(...a);
    const q = g.createQuery();
    g.beginQuery(e.TIME_ELAPSED_EXT, q);
    const k = ve(...a);
    g.endQuery(e.TIME_ELAPSED_EXT);
    L.push(q);
    return k;
  };
  return o;
}
// Gọi sau khi dựng cảnh. Trả về `do(ms)`: gọi mỗi khung, máy đuối thì bớt nét, máy rảnh thì nét lại
// dua: đường đua nhìn xa tới núi nên giữ tầm nhìn, sương xanh; khu đấu chỉ nhìn trong phố
export function veNhe({canh, DGC, cam, camUng, dua}) {
  const {R, sun, scene, HET, sky, DP} = canh, TY = window.DBG.TY;
  R.toneMapping = T.CustomToneMapping;
  R.toneMappingExposure = 1.02;
  scene.environment = null;
  HET.nhe = true;
  const mt = !camUng, DIEM = mt ? (dua ? [410e3, ...SO_DIEM_MT] : SO_DIEM_MT) : SO_DIEM, net = HET.net = phongNet(R, mt ? 2 : 4, mt);
  // Vẽ từ gần ra xa, chỗ bị che khỏi phải tô. Khu đấu: nhà và người trước, rồi mặt đất, rồi cỏ lá, trời sau cùng (đo được nhanh hơn chừng 12%)
  const lop = dua ? () => 0 : lopVe();
  R.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || (dua ? a.renderOrder - b.renderOrder : (a.object === sky) - (b.object === sky) || lop(a) - lop(b)) || a.z - b.z || a.id - b.id);
  scene.traverse(e => { if (e.isHemisphereLight) e.visible = false; });
  sun.color.set('#ffdca6');
  sun.intensity = 4.55;
  Object.assign(sun.shadow.camera, {left: -72, right: 72, top: 72, bottom: -72});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(mt ? 2048 : 1024);
  sun.shadow.normalBias = mt ? .05 : .09;
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  scene.fog.color.set(dua ? '#b9cbd9' : '#d9c3a0');
  scene.fog.near = dua ? 90 : SUC ? 85 : 120; // khu đấu: trong tầm giao tranh phải nhìn rõ người, sương chỉ để che chỗ hết cảnh
  scene.fog.far = dua ? 1700 : SUC ? 250 : 300;
  if (!dua) {
    cam.far = 300;
    sky.scale.setScalar(.04);
  }
  troiChieu(sky, DP.NT, DP.SUN, dua);
  gonVatLieu(scene, canh.san?.VL || [], true);
  // điện thoại bỏ hẳn cây dựng đủ lá; máy tính giữ cây đủ lá ở gần và cỏ bụi dày hơn hai bên đường
  for (const t in TY) { TY[t].d[0] *= mt ? .3 : 0; TY[t].d[1] *= t == 'cay' ? (mt ? .42 : .3) : mt ? .75 : .45; }
  DGC.he = mt ? .6 : .45;
  if (dua) catXa(DGC);

  // khu đấu: pháp tuyến và màu của lưới cảnh lên card rồi thì không ai đọc lại, bỏ bản trong máy (chừng 4 MB)
  if (!dua) {
    const bo = function () { this.array = new this.array.constructor(0); };
    scene.traverse(e => {
      if (!e.isMesh || e.isSkinnedMesh) return;
      for (const k of ['normal', 'color']) { const a = e.geometry.attributes[k]; if (a?.isBufferAttribute && !a.isInterleavedBufferAttribute && a.usage == T.StaticDrawUsage) a.onUpload(bo); }
    });
  }

  // ---- độ nét
  let bac = mt ? (dua ? 2 : 4) : 2 - (dua ? 1 : 0), tb = NHIP, cho = 120, dep = 0, tre = 0, cao = dua && !mt ? 3 : DIEM.length - 1; // đường đua nhìn xa nên nặng hơn: bắt đầu thấp một bậc
  let dau = null, ghim = 0; // dau: {bac, tb} trước khi thử bớt nét; ghim: bớt nét không nhanh hơn thì giữ nguyên, trừ khi chậm quá số này
  const card = mt ? doCard(R, net) : null;
  const co = () => {
    const css = innerWidth * innerHeight, ra = Math.min(devicePixelRatio, Math.sqrt((camUng ? 1.5e6 : mt ? 3.7e6 : 2.1e6) / css)), k = Math.min(mt ? ra * DAY : ra, Math.sqrt(DIEM[bac] / css));
    if (Math.abs(R.getPixelRatio() - ra) > .01) R.setPixelRatio(ra);
    R.setSize(innerWidth, innerHeight);
    net.co(Math.round(innerWidth * k), Math.round(innerHeight * k));
  };
  const dat = b => { bac = b; net.dep = b >= MO + (dua ? 1 : 0); /* đường đua: bóng góc và quầng sáng chỉ bật khi card còn dư sức */ co(); cho = 90; dep = tre = 0; tb = NHIP; card?.xoa(); };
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
    get card() { return card?.ms; },
    get ten() { return 'nét ' + (bac + 1) + '/' + DIEM.length; },
    do(ms) {
      if (document.hidden) return;
      ms = Math.min(ms, 120); // máy rất yếu cũng phải được giảm
      if (cho > 0) { cho--; return; }
      tb += (ms - tb) * .04;
      if (card?.ms) { // biết card mất bao lâu thì khỏi đoán qua nhịp màn hình
        // màn hình chỉ nhận chừng 30 hình mỗi giây (điều khiển từ xa, tiết kiệm pin): card còn rảnh nhiều, cứ vẽ nét
        const han = tb > 28 && card.ms < 20 ? 24 : 15.5, sau = bac < cao && DIEM[bac] < innerWidth * innerHeight * (devicePixelRatio * DAY) ** 2 && card.ms * (.35 + .65 * DIEM[bac + 1] / DIEM[bac]);
        if (card.ms > han * (bac <= MO && !dua ? 1.5 : 1.08)) { if (bac > 0 && ++tre > 45) { if (dua) cao = bac - 1; dat(bac - 1); } } // đường đua: đã tụt thì không leo lại, khỏi nhấp nháy
        else if (sau && sau < han * .93) { if (++dep > 150) dat(bac + 1); }
        else dep = tre = 0;
        return;
      }
      const cham = tb > Math.max(18.8, ghim);
      if (dau && ++tre > 70) { // đã bớt nét: có nhanh hơn không?
        if (tb < dau.tb * .93) dau = null;
        else if (dau.bac - bac > 1 || !bac) { ghim = dau.tb * 1.25; cao = dau.bac; const b = dau.bac; dau = null; return dat(b); } // không: màn hình chậm hoặc nghẽn ở chỗ khác, trả lại độ nét
      }
      if (dau && tre <= 70) return;
      if (cham && bac > 0) { dau ??= {bac, tb}; cao = bac - 1; dat(bac - 1); } // tụt vì bậc này quá sức: đừng leo lại, khỏi nhấp nháy
      else if (tb < 17.5 && bac < cao && ++dep > 300) dat(bac + 1);
    }
  };
}
