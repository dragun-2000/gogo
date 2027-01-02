// Quân cờ: X ngọc bích vát cạnh nạm chỉ vàng, O hổ phách kẹp đai vàng đính hạt; vệt nối hàng quân thắng.
import * as T from 'three';
import {SUC} from '../graphics/device.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const MAU = ['#1fd6ad', '#ffc24d']; // màu ánh sáng của từng bên
const PI = Math.PI;
const dun = (s, d, day, rong, buoc) => new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelThickness: day, bevelSize: rong, bevelSegments: buoc, curveSegments: SUC ? 28 : 48}).translate(0, 0, -d / 2);

function hinhX() {
  const s = new T.Shape(), a = .6, b = .085, L = [[b, 0], [a, a - b], [a - b, a], [0, b]]; // một góc phần tư, xoay bốn lần
  for (let i = 0; i < 4; i++)
    L.slice(0, 3).forEach(([x, y], j) => {
      const c = [1, 0, -1, 0][i], t = [0, 1, 0, -1][i], X = x * c - y * t, Y = x * t + y * c;
      i || j ? s.lineTo(X, Y) : s.moveTo(X, Y);
    });
  return dun(s, .1, .15, .125, 1); // vát một mặt như đá quý cắt
}
const hinhO = () => { // vòng tròn mịn, mặt trên hơi dẹt
  const g = new T.TorusGeometry(.535, .2, SUC ? 20 : 28, SUC ? 48 : 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = Math.max(-1, Math.min(1, p.getZ(i) / .2)); p.setZ(i, Math.sign(z) * (1 - (1 - Math.abs(z)) ** 1.5) * .19); }
  g.computeVertexNormals();
  return g;
};
// đồ vàng của X: chỉ nạm dọc bốn cánh, hoa tám cánh ở giữa; cả hai mặt
function vangX() {
  const L = [];
  for (const m of [1, -1]) {
    for (let i = 0; i < 4; i++) L.push(new T.BoxGeometry(.44, .03, .03).translate(.43, 0, m * .2).rotateZ(PI / 4 + i * PI / 2), new T.OctahedronGeometry(.05).scale(1, 1, .6).translate(.68, 0, m * .2).rotateZ(PI / 4 + i * PI / 2));
    for (let i = 0; i < 8; i++) L.push(new T.SphereGeometry(.05, 8, 6).scale(1.25, .62, .6).translate(.085, 0, m * .205).rotateZ(i * PI / 4));
    L.push(new T.SphereGeometry(.05, 12, 8).scale(1, 1, .8).translate(0, 0, m * .215));
  }
  return mergeGeometries(L.map(g => g.index ? g.toNonIndexed() : g));
}
function vangO() {
  const L = [];
  for (const m of [1, -1]) {
    L.push(new T.TorusGeometry(.535, .026, 8, 56).translate(0, 0, m * .19));
    for (let i = 0; i < 8; i++) L.push(new T.SphereGeometry(.052, 10, 8).scale(1, 1, .7).translate(.535, 0, m * .195).rotateZ(i * PI / 4 + PI / 8));
  }
  return mergeGeometries(L);
}

export function dungQuan() {
  const gX = hinhX(), gO = hinhO(), gXV = vangX(), gOV = vangO();
  // đá quý: vân mây trong lòng đá, chỗ dày thẫm màu, cạnh mỏng ánh sáng lọt qua nên tươi hơn
  const ngoc = (m, tham, tuoi, vien) => {
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;').replace('#include <begin_vertex>', `#include <begin_vertex>
  vD = position * 2.6;
  #ifdef USE_INSTANCING
    vD += instanceMatrix[3].xyz * 1.7; // mỗi quân một vân
  #endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;').replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 q = vD; q += .7 * sin(q.yzx * 1.9 + 1.3); q += .4 * sin(q.zxy * 3.7); float v = .5 + .5 * sin(q.x * 1.6 + q.y * 1.1 + q.z), g = pow(1. - abs(sin(q.x + q.y * 1.4)), 9.);
    diffuseColor.rgb = mix(vec3(${tham}), vec3(${tuoi}), v * .75) + g * vec3(${tuoi}) * .5; }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float q = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); totalEmissiveRadiance += vec3(${vien}) * pow(q, 3.); }`);
    };
    m.customProgramCacheKey = () => 'ngoc' + vien;
    return m;
  };
  const mX = ngoc(new T.MeshStandardMaterial({roughness: .16, metalness: 0, emissive: '#00a070', emissiveIntensity: .10, envMapIntensity: .9}), '.0, .16, .11', '.02, .46, .30', '.05, .50, .36');
  const mO = ngoc(new T.MeshStandardMaterial({roughness: .14, metalness: 0, emissive: '#ff6a00', emissiveIntensity: .10, envMapIntensity: .8}), '.52, .11, .0', '1., .36, .02', '.75, .28, .02');
  const mV = new T.MeshStandardMaterial({color: '#ffb732', roughness: .26, metalness: .75, emissive: '#b86a00', emissiveIntensity: .4});
  // Quân đã nằm yên dồn vào lưới nhiều bản: đánh cả trăm quân vẫn chỉ tốn bốn lệnh vẽ
  const nam = S => {
    const L = [[gX, mX], [gXV, mV], [gO, mO], [gOV, mV]].map(([g, m]) => ({g, m, e: null})), n = [[], []];
    const dem = (q, so) => { // đủ chỗ cho `so` bản
      if (q.e && q.e.instanceMatrix.count >= so) return;
      if (q.e) { S.remove(q.e); q.e.dispose(); }
      q.e = new T.InstancedMesh(q.g, q.m, Math.max(64, so * 2));
      q.e.castShadow = q.m != mV; // nẹp vàng ôm sát thân quân: bóng của thân là đủ
      q.e.layers.set(1);
      q.e.frustumCulled = false;
      S.add(q.e);
    };
    const ve = () => L.forEach((q, j) => {
      const D = n[j >> 1];
      dem(q, D.length);
      D.forEach((m, i) => q.e.setMatrixAt(i, m));
      q.e.count = D.length;
      q.e.instanceMatrix.needsUpdate = true;
    });
    ve();
    return {ve, dat(D) { n[0] = D[0]; n[1] = D[1]; ve(); }};
  };
  const moi = ben => { // quân đang động đậy; mờ, sáng riêng từng quân nên chép vật liệu
    const g = new T.Group(), L = ben ? [[gO, mO], [gOV, mV]] : [[gX, mX], [gXV, mV]], mat = [];
    for (const [h, m] of L) {
      const c = m.clone(), e = new T.Mesh(h, c);
      c.onBeforeCompile = m.onBeforeCompile; // clone() bỏ sót hai món này
      c.customProgramCacheKey = m.customProgramCacheKey;
      e.castShadow = m != mV;
      e.layers.set(1);
      g.add(e);
      mat.push([c, c.emissiveIntensity]);
    }
    g.userData = {
      sang(k) { mat.forEach(([m, e]) => { m.emissiveIntensity = e + k * (ben ? .5 : .9); }); },
      mo(k) { mat.forEach(([m]) => { m.transparent = k < 1; m.opacity = k; }); },
      bo() { g.removeFromParent(); mat.forEach(([m]) => m.dispose()); }
    };
    return g;
  };
  return {moi, nam};
}

// vệt vàng nối hàng quân thắng; k: 0..1 đã kéo tới đâu
export function vachThang(S) {
  const e = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({transparent: true, opacity: .8, depthWrite: false}));
  e.visible = false;
  e.layers.set(1);
  S.add(e);
  return (a, b, k, mau) => {
    e.visible = k > 0;
    if (!k) return;
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), d = l + 1, t = (k - 1) / 2;
    e.material.color.set(mau);
    e.scale.set(d * k, 1, .16);
    e.rotation.y = -Math.atan2(dz, dx);
    e.position.set((a[0] + b[0]) / 2 + dx / l * d * t, .112, (a[1] + b[1]) / 2 + dz / l * d * t);
  };
}
