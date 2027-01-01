// Dò mặt tường thật của nhà dọc các tuyến đường quanh Ngã Ba, chọn chỗ gắn ô cửa sáng đèn ban đêm, ghi ra src/concert/windows.json.
// Chạy lại khi thêm, bớt, dời nhà ở khu trung tâm:   npm run build && node tools/concert/find-windows.mjs
// Cách dò: đứng ở tim đường nhìn thẳng sang hai bên, đọc lại toạ độ từng điểm ảnh; chỗ nào là tường vữa phẳng, trống, đủ rộng thì nhận.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mo} from '../tests/browser.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), CONG = 18000 + process.pid % 900;
const mc = spawn(process.execPath, [path.join(GOC, 'server', 'index.mjs')], {env: {...process.env, PORT: CONG}, stdio: ['ignore', 'pipe', 'inherit']});
await new Promise(r => mc.stdout.once('data', r));
const b = await mo(640, 360);
try {
  const p = await b.tab();
  await p.goi('Page.addScriptToEvaluateOnNewDocument', {source: 'window.MO_HOI=true;setTimeout(() => { window.GIO_VN = 20; }, 0)'});
  await p.vao(`http://localhost:${CONG}/#xa=1&tet=1`);
  for (let i = 0; i < 200 && !await p.chay('window.GIO_VN = 20; chayKhung(1); !!(G.tran.tet?.pho && G.tran.tet.show.nhom.visible)'); i++) await new Promise(r => setTimeout(r, 300));
  await p.chay('chayKhung(20); 0');
  await new Promise(r => setTimeout(r, 4000));
  const L = JSON.parse(await p.chay(`(${do_})()`));
  fs.writeFileSync(path.join(GOC, 'src/concert/windows.json'), JSON.stringify(L.o) + '\n');
  console.log(`${L.anh} khung nhìn, ${L.o.length} ô cửa`);
} finally { await b.dong(); mc.kill(); }
process.exit(0);

// chạy trong trang
function do_() {
  const {scene, R, sky, sun, tet} = G.tran, {cho} = tet, V3 = cho.tam.constructor, W = 640, H = 240, RONG = 32, CAO = 12;
  const Ortho = sun.shadow.camera.constructor, RT = sun.shadow.map.constructor, SM = sky.material.constructor;
  const rt = new RT(W, H, {type: 1015, minFilter: 1003, magFilter: 1003});
  const m = new SM({side: 2, vertexShader: 'varying vec3 w;void main(){\n#include <begin_vertex>\nvec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nq=modelMatrix*q;w=q.xyz-vec3(TX,TY,TZ);gl_Position=projectionMatrix*viewMatrix*q;}'.replace('TX', cho.tam.x.toFixed(3)).replace('TY', cho.tam.y.toFixed(3)).replace('TZ', cho.tam.z.toFixed(3)), fragmentShader: 'varying vec3 w;void main(){gl_FragColor=vec4(w,1.);}'});
  const nha = [], khac = [], an = [];
  scene.traverse(e => {
    if (!e.isMesh && !e.isLine && !e.isPoints && !e.isSprite) return;
    let q = e, bo = !e.isMesh || e.isSkinnedMesh; while (q) { if (q === cho.cha || q === sky) bo = true; q = q.parent; }
    const t = [].concat(e.material)[0], k = t?.customProgramCacheKey?.() || '';
    if (bo || t.transparent || !t.isMeshStandardMaterial || k.length < 60 && /^(la|mang)/.test(k)) an.push([e, e.visible]);
    else (k.length < 60 && k.startsWith('tg') ? nha : khac).push(e);
  });
  for (const [e] of an) e.visible = false;
  const cam = new Ortho(-RONG / 2, RONG / 2, CAO - 1, -1, 0, 30), doc = () => { R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(scene, cam); const a = new Float32Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, a); return a; };
  const cu = [scene.overrideMaterial, scene.background, R.autoClear, R.shadowMap.enabled, R.localClippingEnabled];
  scene.overrideMaterial = m; scene.background = null; R.shadowMap.enabled = false; R.localClippingEnabled = false;
  const ra = [], hv = khac.map(e => e.visible); let anh = 0;
  const RO = 1.1, CO = 1.3, px = W / RONG;
  // đứng ở w nhìn thẳng tới h, lấy các mặt tường cách từ gan tới xa mét
  const nhin = (w, h, gan, xa) => {
    cam.near = gan; cam.far = xa; cam.position.copy(w); cam.lookAt(h); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    khac.forEach((e, i) => { e.visible = hv[i]; });
    const A = doc();
    khac.forEach(e => { e.visible = false; });
    const B = doc(); anh++;
    // tường không phải vữa sơn (biển hiệu cũng thuộc loại này) thì chỉ nhận mảng phẳng rất lớn: cả vùng 3,4 × 4,6 m
    const huong = h.clone().sub(w).setY(0).normalize(), Q = (x, y) => { const i = (y * W + x) * 4; return x >= 0 && y >= 0 && x < W && y < H && A[i + 3] ? [A[i], A[i + 1], A[i + 2]] : null; }, vua = (x, y) => { const i = (y * W + x) * 4; return A[i + 3] && B[i + 3] && Math.hypot(A[i] - B[i], A[i + 1] - B[i + 1], A[i + 2] - B[i + 2]) < .03; }, P = Q;
    // ô đặt được: cả khung cửa và lề .2 m là một mặt phẳng đứng
    const UV = [], bw = Math.round((RO / 2 + .2) * px), bh = Math.round((CO / 2 + .2) * H / CAO);
    for (let y = bh; y < H - bh; y += 4) for (let x = bw; x < W - bw; x += 5) {
      const c = P(x, y); if (!c) continue;
      const t = P(x + bw, y), s = P(x - bw, y), n = P(x, y + bh), g = P(x, y - bh); if (!t || !s || !n || !g) continue;
      const a = new V3(t[0] - s[0], t[1] - s[1], t[2] - s[2]), v = new V3(n[0] - g[0], n[1] - g[1], n[2] - g[2]), N = a.clone().cross(v).normalize(); if (N.dot(huong) > 0) N.negate();
      if (Math.abs(N.y) > .06 || -N.dot(huong) < .35) continue;
      let ok = true;
      for (let j = -4; j <= 4 && ok; j++) for (let i = -4; i <= 4 && ok; i++) { const e = P(Math.round(x + bw * i / 4), Math.round(y + bh * j / 4)); ok = !!e && Math.abs((e[0] - c[0]) * N.x + (e[1] - c[1]) * N.y + (e[2] - c[2]) * N.z) < .035; }
      if (ok && !vua(x, y)) for (let j = -4; j <= 4 && ok; j++) for (let i = -4; i <= 4 && ok; i++) { const e = Q(Math.round(x + 1.7 * px * i / 4), Math.round(y + 2.3 * H / CAO * j / 4)); ok = !!e && Math.abs((e[0] - c[0]) * N.x + (e[1] - c[1]) * N.y + (e[2] - c[2]) * N.z) < .05; }
            if (ok) UV.push({x, y, c, N, k: [Math.round(Math.atan2(N.x, N.z) * 12), Math.round((c[0] * N.x + c[2] * N.z) * 4)].join()});
    }
    const M = new Map(); for (const e of UV) (M.get(e.k) || M.set(e.k, []).get(e.k)).push(e);
    for (const V of M.values()) {
      const dat = [];
      for (;;) { // hàng nào đặt được nhiều cửa nhất thì lấy trước
        let tot = null;
        for (const y of new Set(V.map(e => e.y))) {
          if (dat.some(z => Math.abs(z - y) * CAO / H < 2.9)) continue;
          const hang = [], day = V.filter(e => e.y == y).sort((a, b) => a.x - b.x);
          for (const e of day) if (!hang.length || Math.hypot(e.c[0] - hang.at(-1).c[0], e.c[2] - hang.at(-1).c[2]) > 2.05) hang.push(e);
          const cao = y * CAO / H - 1, lech = Math.min(...[1.75, 5.1, 8.3].map(z => Math.abs(z - cao))), diem = hang.length - lech * .35;
          if (!tot || diem > tot.diem) tot = {diem, hang, y};
        }
        if (!tot) break;
        dat.push(tot.y);
        for (const e of tot.hang) if (!ra.some(r => Math.hypot(r[0] - e.c[0], r[2] - e.c[2]) < 1.9 && Math.abs(r[1] - e.c[1]) < 2.3)) ra.push([...e.c, e.N.x, e.N.z]);
      }
    }
  };
  cho.duong.forEach((q, k) => {
    let d = 0, moc = 0;
    for (let i = 1; i < q.length; i++) {
      const u = q[i].clone().sub(q[i - 1]).setY(0), l = u.length(); u.normalize();
      for (; moc <= d + l; moc += 24) {
        const p = q[i - 1].clone().addScaledVector(u, moc - d);
        if (Math.hypot(p.x, p.z) > 150) continue;
        for (const ben of [1, -1]) nhin(cho.W(p.x, cho.cao(p.x, p.z), p.z), cho.W(p.x - u.z * ben * 9, cho.cao(p.x, p.z), p.z + u.x * ben * 9), k ? 1.8 : 4.6, 34);
      }
      d += l;
    }
  });
  // nhìn dọc phố, sát sau dãy nhà mặt đường: tường hông của các nhà không nằm trong danh sách D.b
  for (const q of cho.duong) for (let i = 1, d = 0, moc = 0; i < q.length; i++) {
    const u = q[i].clone().sub(q[i - 1]).setY(0), l = u.length(); u.normalize();
    for (; moc <= d + l; moc += 12) {
      const p = q[i - 1].clone().addScaledVector(u, moc - d);
      if (Math.hypot(p.x, p.z) < 110) for (const ben of [21, -21]) for (const s of [1, -1]) { const x = p.x - u.z * ben, z = p.z + u.x * ben, y = cho.cao(p.x, p.z); nhin(cho.W(x, y, z), cho.W(x + u.x * s * 9, y, z + u.z * s * 9), 0, 13); }
    }
    d += l;
  }
  // rồi đi quanh từng nhà gần Ngã Ba, nhìn bốn phía: tường hông, tường sau thấy được từ trên cao
  for (const q of G.tran.D.b) {
    const x = q.x, z = -q.y;
    if (Math.hypot(x - cho.tam.x, z - cho.tam.z) > 120) continue;
    const l = cho.L(x, 0, z), y = cho.cha.position.y + cho.cao(l.x, l.z), r = Math.hypot(q.w, q.d) / 2 + 1.5;
    for (let i = 0; i < 4; i++) { const g = (q.a || 0) + i * Math.PI / 2, c = Math.cos(g), s = -Math.sin(g); nhin(new V3(x + c * r, y, z + s * r), new V3(x, y, z), 0, r); }
  }
  R.setRenderTarget(null);
  [scene.overrideMaterial, scene.background, R.autoClear, R.shadowMap.enabled, R.localClippingEnabled] = cu;
  return JSON.stringify({anh, o: ra.map(q => q.map(v => Math.round(v * 100) / 100))});
}
