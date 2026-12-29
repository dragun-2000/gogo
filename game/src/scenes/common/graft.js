// Dời mọi thứ của một cảnh ghép (dựng quanh gốc toạ độ riêng) sang gốc của cảnh chứa nó.
import * as T from 'three';

export function doiGoc(con, canh, dx, dy) {
  const m = new T.Matrix4();
  for (const e of [...con.scene.children]) {
    if (e.isLight)
      continue;
    e.updateMatrix();
    if (e.isInstancedMesh && e.matrix.equals(new T.Matrix4())) { // dời từng cái để hình cầu bao vẫn là toạ độ cảnh
      for (let i = 0; i < e.count; i++) {
        e.getMatrixAt(i, m);
        m.elements[12] += dx;
        m.elements[14] -= dy;
        e.setMatrixAt(i, m);
      }
      e.computeBoundingSphere();
    } else if (e.geometry && !e.isSprite && e.matrix.equals(new T.Matrix4())) {
      if (!e.geometry.userData.daDoi) // hai lưới có thể dùng chung một hình
        e.geometry.translate(dx, 0, -dy);
      e.geometry.userData.daDoi = true;
      e.geometry.computeBoundingSphere();
      if (e.boundingSphere)
        e.boundingSphere = e.geometry.boundingSphere;
    } else
      e.position.add(new T.Vector3(dx, 0, -dy));
    canh.scene.add(e);
  }
  canh.INS.push(...con.INS);
}
