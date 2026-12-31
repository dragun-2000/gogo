// Vật liệu của cảnh đã gộp: mesh-packing.js và xã dựng sẵn (village/baked/load.js) dùng chung.

// Vật liệu của mọi món có ảnh nhỏ: mỗi đỉnh mang số lớp ảnh, độ nhám và độ gồ của nó
export function matMang(q, uA, uB) {
  q.onBeforeCompile = s => {
    s.uniforms.uA = uA;
    s.uniforms.uB = uB;
    s.vertexShader = 'attribute vec4 aL;varying vec4 vL;varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=aL;vQ=uv;');
    s.fragmentShader = 'uniform highp sampler2DArray uA,uB;varying vec4 vL;varying vec2 vQ;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor*=texture(uA,vec3(vQ,floor(vL.x+.5)));').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vL.z/255.;').replace('#include <normal_fragment_maps>', `if(vL.y<254.){vec3 e=-vViewPosition,q0=dFdx(e),q1=dFdy(e);vec2 a=dFdx(vQ),b=dFdy(vQ);vec3 c=cross(q1,normal),d=cross(normal,q0),t=c*a.x+d*b.x,h=c*a.y+d*b.y;float g=max(dot(t,t),dot(h,h)),f=g==0.?0.:inversesqrt(g);vec3 n=texture(uB,vec3(vQ,floor(vL.y+.5))).xyz*2.-1.;n.xy*=vL.w/64.;normal=normalize(t*f*n.x+h*f*n.y+normal*n.z);}`);
  };
  q.customProgramCacheKey = () => 'mang';
}

// Vật liệu có mã riêng (tường vữa, đất...) gộp nhiều màu làm một: màu nằm ở đỉnh
export function gopMau(q, f, ck) {
  q.onBeforeCompile = (s, R) => {
    f.call(q, s, R);
    s.fragmentShader = s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity );diffuseColor.rgb*=vColor.rgb;').replace('#include <color_fragment>', '');
  };
  q.customProgramCacheKey = () => ck + 'gop';
}
