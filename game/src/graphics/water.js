// Mặt sông: lòng sâu sẫm, ven bờ đục và có bọt, gợn sóng phản chiếu trời và nắng. Chỉ đổi màu và hướng mặt trong mã tô, không thêm lượt vẽ.
// Lưới phải có uv: x từ -1 tới 1 ngang sông, y là mét dọc dòng chia 22
export function matSong(m, NT, chieu) {
  const t = {value: 0};
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, {gN: {value: NT}, tN: t});
    s.fragmentShader = 'uniform sampler2D gN;uniform float tN;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `vec2 qN=vec2(vMapUv.x*15.,vMapUv.y*22.);float bN=abs(vMapUv.x),hN=tN*${chieu.toFixed(1)};
vec4 aN=texture2D(gN,qN/vec2(11.,37.)+vec2(0.,hN*.022)),cN=texture2D(gN,qN/vec2(3.7,10.)+vec2(.3,hN*.085));
diffuseColor.rgb=mix(vec3(.030,.085,.072),vec3(.155,.190,.105),clamp(smoothstep(.30,.86,bN)+(aN.g-.5)*.7,0.,1.));
{float f=smoothstep(.55,.72,cN.g*.6+aN.r*.4)*smoothstep(.42,.62,cN.a)*(.22+.7*smoothstep(.45,.8,bN));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.68,.62),f*.6);}`)
      .replace('#include <normal_fragment_maps>', `{float xa=length(vViewPosition);vec2 g=(texture2D(gN,qN/vec2(2.6,4.3)+vec2(.02*tN,hN*.13)).rg-.5)+(texture2D(gN,qN.yx/vec2(1.7,1.9)+vec2(hN*.11,-.03*tN)).ga-.5)*.8;
normal=normalize(normal+(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*.42/(1.+xa*.012));}`);
  };
  m.customProgramCacheKey = () => 'song' + chieu;
  return t;
}
