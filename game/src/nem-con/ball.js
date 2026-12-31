// Quả còn: khâu từ các múi vải, có tua ở hai đầu và một chùm dải vải làm đuôi. Tâm quả ở gốc, đuôi chỉ xuống dưới (-y). Một lưới, màu ở đỉnh.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const BO = {
  xanh: {mui: ['#1f63c9', '#f4ecd8', '#2ba6d8', '#f0b429'], day: ['#2f8fe0', '#f4ecd8', '#f0b429', '#38c5d6', '#1f63c9']},
  do: {mui: ['#d22c1e', '#ffd35a', '#e8622a', '#fff0d0'], day: ['#e2331f', '#ffd35a', '#f07a2a', '#e8417a', '#fff0d0']}
};
export const CO = .085; // bán kính quả còn trên tay

export function quaCon(doi) {
  const b = BO[doi], L = [];
  const to = (g, mau) => { // mau: chuỗi, hoặc hàm (x, y, z) -> chuỗi
    g = g.index ? g.toNonIndexed() : g;
    const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color();
    for (let i = 0; i < p.count; i += 3) { // cả tam giác một màu, đường nối múi sắc cạnh
      const m = [0, 1, 2].map(q => (p.getComponent(i, q) + p.getComponent(i + 1, q) + p.getComponent(i + 2, q)) / 3);
      k.set(typeof mau == 'string' ? mau : mau(...m));
      for (let j = 0; j < 3; j++) k.toArray(c, (i + j) * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.deleteAttribute('uv');
    L.push(g);
  };
  const cau = new T.SphereGeometry(CO, 24, 12), p = cau.attributes.position;
  for (let i = 0; i < p.count; i++) { // giữa mỗi múi phồng lên, chỗ khâu lõm xuống
    const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - .07 * Math.abs(Math.sin(a * 4)) ** 8 - .04 * (1 - Math.abs(Math.cos(a * 4)));
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * .95, p.getZ(i) * k);
  }
  cau.computeVertexNormals();
  to(cau, (x, y, z) => Math.abs(y) < CO * .13 ? b.mui[3] : b.mui[Math.floor((Math.atan2(z, x) / 6.2832 + 1) * 8 + .001) % 2 ? 0 : y > 0 ? 1 : 2]);
  to(new T.TorusGeometry(CO * .98, .006, 5, 24).rotateX(Math.PI / 2), b.day[1]);
  for (const s of [1, -1]) to(new T.SphereGeometry(.018, 8, 6).translate(0, s * CO, 0), b.day[2]);
  for (let i = 0; i < 6; i++) { // tua quanh bụng quả
    const a = i / 6 * 6.283;
    to(new T.ConeGeometry(.009, .055, 5).rotateX(Math.PI * .1).translate(0, -.028, CO).rotateY(a), b.day[i % 5]);
  }
  to(new T.CylinderGeometry(.007, .007, .16, 6).translate(0, -CO - .08, 0), b.day[1]); // cuống
  for (let i = 0; i < 5; i++) { // dải vải: uốn sóng, xòe dần
    const g = new T.PlaneGeometry(.036, .62, 2, 14), q = g.attributes.position, a = i / 5 * 6.283;
    for (let j = 0; j < q.count; j++) {
      const t = (.31 - q.getY(j)) / .62, x = q.getX(j) * (.55 + .75 * t), xa = .008 + .085 * t, so = .030 * t * Math.sin(t * 9 + i * 1.7);
      q.setXYZ(j, Math.cos(a) * xa - Math.sin(a) * (x + so), -CO - .10 - t * .55, Math.sin(a) * xa + Math.cos(a) * (x + so));
    }
    g.computeVertexNormals();
    to(g, (x, y) => (-y * 11 | 0) % 3 ? b.day[i] : b.day[(i + 1) % 5]);
  }
  return {g: mergeGeometries(L), m: new T.MeshStandardMaterial({vertexColors: true, roughness: .75, side: T.DoubleSide, emissive: doi == 'do' ? '#5a1408' : '#0a2a5a', emissiveIntensity: .35})};
}
