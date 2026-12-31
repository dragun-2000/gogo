// Người chơi ngoài nhóm gần nhất: hình nhỏ đơn giản, một lệnh vẽ cho cả trăm người. Áo theo màu anh hùng, chân bước khi đi.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TOI_DA = 200, XA = 260; // vẽ nhiều nhất, xa nhất (mét)

// `ao`: 1 thì nhuộm theo màu áo; `chan`: -1, 1 là hai chân, -2, 2 là hai tay, 0 đứng yên
const mieng = (g, mau, ao = 0, chan = 0) => {
  const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, c = new T.Color(mau), C = new Float32Array(n * 3), A = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); A.set([ao, chan], i * 2); }
  q.deleteAttribute('uv');
  q.setAttribute('color', new T.BufferAttribute(C, 3));
  q.setAttribute('viec', new T.BufferAttribute(A, 2));
  return q;
};
const hinh = () => mergeGeometries([
  mieng(new T.SphereGeometry(.17, 10, 8).scale(1, 1.1, 1).translate(0, 1.52, .01), '#e9b48c'),
  mieng(new T.SphereGeometry(.185, 10, 6, 0, Math.PI * 2, 0, Math.PI * .56).scale(1, 1.15, 1.05).rotateX(-.28).translate(0, 1.54, -.02), '#1c1512'),
  mieng(new T.CylinderGeometry(.15, .24, .62, 10).translate(0, 1.04, 0), '#ffffff', 1),
  mieng(new T.CylinderGeometry(.235, .235, .07, 10).translate(0, .80, 0), '#e2b04a'),
  ...[-1, 1].flatMap(s => [
    mieng(new T.CapsuleGeometry(.055, .42, 2, 6).rotateZ(s * .16).translate(s * .23, 1.05, 0), '#ffffff', 1, s * 2),
    mieng(new T.CapsuleGeometry(.075, .56, 2, 6).translate(s * .1, .42, 0), '#3a332f', 0, -s),
    mieng(new T.BoxGeometry(.12, .08, .24).translate(s * .1, .05, .04), '#201a18', 0, -s)
  ])
]);

export function nguoiXa(scene) {
  const g = hinh(), di = new T.InstancedBufferAttribute(new Float32Array(TOI_DA * 2), 2); // quãng đã đi, tốc độ
  const m = new T.MeshLambertMaterial({vertexColors: true});
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec2 viec,di;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif(viec.x<.5)vColor.rgb=color.rgb;')
      .replace('#include <begin_vertex>', `vec3 transformed=position;
if(viec.y!=0.){float goc=abs(viec.y)>1.5?1.27:.78,a=sin(di.x*3.6)*sign(viec.y)*min(1.,di.y*.35)*.62;vec2 q=vec2(transformed.y-goc,transformed.z);transformed.y=goc+q.x*cos(a)-q.y*sin(a);transformed.z=q.x*sin(a)+q.y*cos(a);}`);
  };
  m.customProgramCacheKey = () => 'nguoixa';
  g.setAttribute('di', di);
  const e = new T.InstancedMesh(g, m, TOI_DA), M = new T.Matrix4(), c = new T.Color();
  e.setColorAt(0, c);
  e.count = 0;
  e.frustumCulled = false;
  scene.add(e);
  return {
    // L: mọi người, gần trước; ai có `hinh` thì đã được vẽ đầy đủ
    ve(L, cam) {
      let n = 0;
      for (const q of L) {
        if (q.hinh || n == TOI_DA || Math.hypot(q.x - cam.x, q.z - cam.z) > XA) continue;
        q.gocXa = q.gocXa == null ? q.huong : q.gocXa + Math.atan2(Math.sin(q.huong - q.gocXa), Math.cos(q.huong - q.gocXa)) * .15;
        e.setMatrixAt(n, M.makeRotationY(q.gocXa).setPosition(q.x, q.y, q.z));
        e.setColorAt(n, c.set(q.anh.mau));
        di.setXY(n++, q.di % 1e3, q.toc);
      }
      e.visible = n > 0;
      if (!n && !e.count) return;
      e.count = n;
      e.instanceMatrix.needsUpdate = e.instanceColor.needsUpdate = di.needsUpdate = true;
    },
    get so() { return e.count; }
  };
}
