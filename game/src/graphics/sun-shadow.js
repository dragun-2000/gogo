// Bóng nắng của người: ép hình của chính người đó xuống mặt đất theo hướng nắng, nên tay chân, áo choàng cử động thì bóng cũng cử động.
// Không tính lại bóng của cả phố mỗi khung. Mỗi điểm ảnh chỉ tối một lần nhờ bộ đệm stencil (chỉ bộ vẽ nhẹ có, xem sharpen.js).
import * as T from 'three';

const VS = `#include <common>
#include <skinning_pars_vertex>
uniform vec3 O,N,S;varying float vH;
void main(){
#include <skinbase_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vH=max(dot(w.xyz-O,N),0.);gl_Position=projectionMatrix*viewMatrix*vec4(w.xyz-S*(vH/dot(S,N))+N*.025,1.);}`;

// S: hướng về phía mặt trời
export function bongNang(S, dam = .42) {
  const u = {O: {value: new T.Vector3()}, N: {value: new T.Vector3(0, 1, 0)}, S: {value: S}, d: {value: dam}};
  const m = new T.ShaderMaterial({
    uniforms: u, vertexShader: VS, fragmentShader: 'uniform float d;varying float vH;void main(){if(vH<=0.)discard;gl_FragColor=vec4(.035,.05,.11,d);}',
    transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp
  });
  const L = new Map(); // hình gốc → bóng của nó
  return {
    u,
    them(e) {
      if (L.has(e)) return;
      const b = e.isSkinnedMesh ? new T.SkinnedMesh(e.geometry, m) : new T.Mesh(e.geometry, m);
      if (e.isSkinnedMesh) b.bind(e.skeleton, e.bindMatrix);
      b.frustumCulled = false;
      b.renderOrder = 2;
      b.userData.bong = true;
      b.position.copy(e.position); b.quaternion.copy(e.quaternion); b.scale.copy(e.scale);
      e.parent.add(b);
      L.set(e, b);
    },
    // mỗi khung: bóng theo đúng hình đang hiện, kể cả khi đổi món cầm tay
    theo(hien, dat, huong) {
      if (dat) u.O.value.copy(dat);
      if (huong) u.N.value.copy(huong);
      for (const [e, b] of L) {
        b.visible = hien && e.visible;
        if (!b.visible) continue;
        if (b.geometry !== e.geometry) b.geometry = e.geometry;
        if (!e.isSkinnedMesh) {
          if (b.parent !== e.parent && e.parent) e.parent.add(b);
          b.position.copy(e.position); b.quaternion.copy(e.quaternion); b.scale.copy(e.scale);
        }
      }
    },
    // mọi hình đang có trong khung của một người
    gan(goc) { const A = []; goc.traverse(e => { if (e.isMesh && !e.userData.bong && !(e.material.transparent && !e.isSkinnedMesh)) A.push(e); }); A.forEach(e => this.them(e)); return this; },
    bo() { for (const b of L.values()) b.removeFromParent(); L.clear(); }
  };
}
