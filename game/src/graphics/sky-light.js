// Bầu trời, nắng, ánh sáng môi trường, sương xa
import * as T from 'three';


export function troiNang(dh) {
  const {R, HQ, SUN, NT, scene} = dh;

  // ---- trời, nắng, ánh sáng môi trường
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = .92;
  if (!HQ)
    R.shadowMap.type = T.PCFShadowMap;

  const skyM = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {S: {value: SUN}, N: {value: NT}, E: {value: 0}},
    vertexShader: 'varying vec3 d;void main(){d=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 S;uniform sampler2D N;uniform float E;varying vec3 d;
void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(vec3(.60,.75,.92),vec3(.10,.29,.68),pow(h,.55));c=mix(c,vec3(.80,.86,.90),exp(-h*9.)*.75);float s=max(dot(n,S),0.);c+=vec3(1.,.86,.62)*(pow(s,6.)*.10+pow(s,60.)*.25);
vec2 p=n.xz/(n.y+.16);float a=texture2D(N,p*.055).r*.62+texture2D(N,p*.17+.3).g*.28+texture2D(N,p*.6).a*.10,b=texture2D(N,p*.055+S.xz*.012).r*.62+texture2D(N,p*.17+.3+S.xz*.03).g*.28+.05;float m=smoothstep(.47,.60,a)*smoothstep(.015,.16,n.y);vec3 k=mix(vec3(.62,.67,.74),vec3(1.12,1.09,1.04),clamp(.62+(a-b)*5.,0.,1.));k+=pow(s,8.)*.25;c=mix(c,k,m*.88);
if(E>.5){c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.03,1.,.95),.5);c+=vec3(9.,8.,6.4)*pow(s,900.);c=mix(vec3(.17,.17,.11),c,smoothstep(-.06,.03,n.y));}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
  });

  const sky = new T.Mesh(new T.SphereGeometry(7000, 48, 24), skyM);
  sky.frustumCulled = false;
  sky.renderOrder = -9;
  scene.add(sky);

  {
    const s = new T.Scene(), m = skyM.clone();
    m.uniforms.N.value = NT;
    m.uniforms.S.value = SUN;
    m.uniforms.E.value = 1;
    s.add(new T.Mesh(new T.SphereGeometry(50, 48, 24), m));
    const p = new T.PMREMGenerator(R);
    scene.environment = p.fromScene(s, .012, .1, 200).texture;
    scene.environmentIntensity = 1.02;
  }

  scene.fog = new T.Fog('#bccbd8', 90, 6200);
  scene.add(new T.HemisphereLight('#dfeaf6', '#8c8a6c', .38));
  const sun = new T.DirectionalLight('#ffeccd', 3.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(HQ ? 4096 : 2048, HQ ? 4096 : 2048);
  Object.assign(sun.shadow.camera, {left: -95, right: 95, top: 95, bottom: -95, near: 1, far: 330});
  sun.shadow.bias = -.0007;
  sun.shadow.normalBias = .09;
  sun.shadow.radius = 2.2;
  scene.add(sun, sun.target);
  Object.assign(dh, {sky, sun});
}
