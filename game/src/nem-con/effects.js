// Hình của quả còn đang bay và các chiêu: vệt lụa, cánh hoa, bột màu, khiên sen, màn sương, vòng báo mưa còn, đèn trời bay lên khi có người bị loại.
// Vòng bo, thùng tiếp tế, khói bụi của xe dùng chung ở ../shooter/effects.js. Chỉ đọc số liệu của trận, không đổi luật.
import * as T from 'three';

const N_VET = 24, K = 16, N_HAT = 420;
const MAU = {xanh: ['#58c8ff', '#eaf8ff', '#2f7fff', '#ffe08a'], do: ['#ff7a2a', '#ffd35a', '#ff3f6e', '#fff0cf']};
const HOI = ['#ff4d6d', '#ffb02e', '#ffe45c', '#46d08a', '#4db8ff', '#b77bff', '#ff7a2a']; // bột màu hội làng

export function chieuHinh({scene, cam, van, kho, cao}) {
  const anh = (f, n = 64) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    f(c.getContext('2d'), n);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const toa = (x, a, b, r, L) => { const g = x.createRadialGradient(a, b, 0, a, b, r); L.forEach(([k, m]) => g.addColorStop(k, m)); x.fillStyle = g; };
  const sang = anh((x, n) => { toa(x, n / 2, n / 2, n / 2, [[0, '#fff'], [.3, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(0, 0, n, n); });
  const bong = anh((x, n) => { // một cụm khói bông
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * 6.28, r = Math.random() * n * .24, u = n / 2 + Math.cos(a) * r, v = n / 2 + Math.sin(a) * r, s = n * (.12 + Math.random() * .13);
      toa(x, u, v, s, [[0, 'rgba(255,255,255,.34)'], [.6, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]);
      x.beginPath();
      x.arc(u, v, s, 0, 7);
      x.fill();
    }
  }, 128);
  const canh = anh((x, n) => { // cánh hoa
    x.translate(n / 2, n / 2);
    toa(x, 0, n * .3, n * .8, [[0, 'rgba(255,255,255,.65)'], [1, '#fff']]);
    x.beginPath();
    x.moveTo(0, n * .46);
    x.bezierCurveTo(-n * .46, n * .1, -n * .3, -n * .42, 0, -n * .3);
    x.bezierCurveTo(n * .3, -n * .42, n * .46, n * .1, 0, n * .46);
    x.fill();
  });
  const lop = (map, o = {}, n = N_HAT) => {
    const e = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({map, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, ...o}), n);
    e.instanceMatrix.setUsage(T.DynamicDrawUsage);
    e.setColorAt(0, new T.Color());
    e.frustumCulled = false;
    e.count = 0;
    e.renderOrder = 7;
    scene.add(e);
    return e;
  };
  const LOP = {sang: lop(sang, {blending: T.AdditiveBlending}), bong: lop(bong), canh: lop(canh, {alphaTest: .3, depthWrite: true, transparent: false})};
  const suongI = lop(bong, {}, 260);
  suongI.renderOrder = 8;

  const m = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), v = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3(), s = new T.Vector3(), c = new T.Color(), YY = new T.Vector3(0, 1, 0), ZZ = new T.Vector3(0, 0, 1);
  const ra = (a, b) => a + Math.random() * (b - a), mot = L => L[Math.random() * L.length | 0];
  const hat = [];
  const them = o => {
    if (hat.length > 900) hat.shift();
    hat.push({l: 'bong', t: 0, tl: 1, s: .3, s2: .3, g: 0, can: 2, c: '#fff', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, quay: ra(0, 6.28), xoay: ra(-3, 3), sang: 1, ...o});
  };
  const toe = (p, n, v0, f) => { for (let i = 0; i < n; i++) { const a = ra(0, 6.283), b = Math.acos(ra(-.35, 1)), k = v0 * ra(.35, 1); them({x: p.x, y: p.y, z: p.z, vx: Math.sin(b) * Math.cos(a) * k, vy: Math.cos(b) * k, vz: Math.sin(b) * Math.sin(a) * k, ...f(i)}); } };

  // ---- quả còn đang bay: mỗi đội một lưới
  const QUA = {};
  for (const d of ['xanh', 'do']) {
    const e = QUA[d] = new T.InstancedMesh(kho.qua[d].g, kho.qua[d].m, 24);
    e.instanceMatrix.setUsage(T.DynamicDrawUsage);
    e.frustumCulled = false;
    e.count = 0;
    scene.add(e);
  }
  // vệt lụa: dải mềm nối các chỗ quả còn vừa bay qua
  const vet = new Map(), vG = new T.BufferGeometry(), P = new Float32Array(N_VET * K * 6), C = new Float32Array(N_VET * K * 8), I = [];
  for (let i = 0; i < N_VET; i++) for (let k = 0; k < K - 1; k++) { const a = (i * K + k) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  vG.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage));
  vG.setAttribute('color', new T.BufferAttribute(C, 4).setUsage(T.DynamicDrawUsage));
  vG.setIndex(I);
  const vetM = new T.Mesh(vG, new T.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending}));
  vetM.frustumCulled = false;
  vetM.renderOrder = 6;
  scene.add(vetM);

  // ---- khiên sen: ba vòng cánh trong suốt, sáng ở mép
  const khienM = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: {t: {value: 0}, a: {value: 1}},
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,a;void main(){vec2 p=(u-.5)*2.;float r=length(p),g=atan(p.y,p.x);vec3 c=vec3(0.);
      for(int i=0;i<3;i++){float f=float(i),n=10.-f*2.,R=.98-f*.24,k=abs(fract((g+t*(.25-.18*f)+f*.3)/6.2832*n)-.5)*2.;float e=R*(1.-.34*pow(k,1.7)),d=e-r;
        c+=(vec3(.25,.75,1.)+vec3(.55,.2,-.1)*f*.5)*(smoothstep(.0,.02,d)*smoothstep(.10,.0,d)*1.3+smoothstep(.0,.03,d)*.13*(1.-r)+smoothstep(.0,.02,d)*smoothstep(.03,.0,k)*.35);}
      c+=vec3(1.,.9,.6)*exp(-r*r*40.)*.5;float s=smoothstep(.0,.015,abs(r-.9+.05*sin(t*5.))-.004);c+=vec3(.5,.9,1.)*(1.-s)*.4*step(r,1.);gl_FragColor=vec4(c*a,1.);}`
  });
  const khienMat = khienM.clone(); // khiên của mình khi nhìn từ trong mắt: mờ hơn cho còn thấy địch
  khienMat.uniforms.a.value = .38;
  khienM.uniforms.a.value = .75;
  const khien = new Map(), khienG = new T.PlaneGeometry(2.3, 2.3);
  // ---- vòng báo mưa còn trên đất
  const vongM = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: {t: {value: 0}, k: {value: 0}},
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,k;void main(){vec2 p=(u-.5)*2.;float r=length(p),g=atan(p.y,p.x);if(r>1.)discard;
      float v=smoothstep(.05,.0,abs(r-.955)),day=smoothstep(.02,.0,r-k)*.30,h=step(.72,fract((g+t*.6)/6.2832*16.))*smoothstep(.06,.0,abs(r-.86)),tr=smoothstep(.03,.0,abs(r-.45))*.6;
      float a=max(max(v,h),max(day,tr))+.10;gl_FragColor=vec4(mix(vec3(1.,.22,.08),vec3(1.,.82,.25),max(h,tr)),a*.9);}`
  });
  const vong = new Map(), vongG = new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2);

  // ---- đèn trời: hiện lên chỗ người vừa bị loại
  const denG = new T.CylinderGeometry(.30, .21, .62, 14, 3, true), denT = anh((x, n) => {
    const g = x.createLinearGradient(0, 0, 0, n);
    g.addColorStop(0, '#d9641e'); g.addColorStop(.55, '#ffab45'); g.addColorStop(1, '#fff2b8');
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
    x.strokeStyle = 'rgba(140,40,10,.55)';
    x.lineWidth = 2;
    for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * n / 8, 0); x.lineTo(i * n / 8, n); x.stroke(); }
  });
  const den = [], denM = new T.MeshBasicMaterial({map: denT, side: T.DoubleSide, fog: false}), napG = new T.SphereGeometry(.30, 14, 5, 0, 6.2832, 0, 1.571).scale(1, .45, 1).translate(0, .31, 0);

  const mua = [];
  let tg = 0;
  const huongBay = o => q2.setFromUnitVectors(YY, v.set(o.vx, o.vy, o.vz).normalize());

  return {
    nem(o) { // vừa ra tay
      const M_ = MAU[o.doi ? 'xanh' : 'do'];
      them({l: 'sang', x: o.x, y: o.y, z: o.z, tl: .16, s: .5, s2: 1.1, c: M_[0], sang: 1.4});
      if (o.loai == 'gio') toe(o, 14, 5, i => ({l: 'canh', c: M_[i % 3], s: .16, s2: .1, tl: ra(.4, .8), g: 2}));
    },
    cham(o, nguoi) { // còn chạm người hay tường
      const M_ = MAU[o.doi ? 'xanh' : 'do'];
      them({l: 'sang', x: o.x, y: o.y, z: o.z, tl: nguoi ? .22 : .15, s: .5, s2: nguoi ? 2.4 : .9, c: M_[0], sang: nguoi ? 2.2 : 1.6});
      if (nguoi) toe(o, 9, 7, i => ({l: 'sang', c: i % 2 ? '#fff3c4' : M_[0], s: .2, s2: .02, tl: ra(.2, .42), g: 8, can: 1.5, sang: 2}));
      toe(o, nguoi ? 22 : 7, nguoi ? 5.5 : 3, i => i % 3 ? {l: 'canh', c: mot(HOI), s: ra(.09, .17), s2: .08, tl: ra(.5, 1), g: 6} : {c: mot(HOI), s: .25, s2: ra(.7, 1.1), tl: ra(.35, .7), can: 4});
    },
    bat(r) {
      const o = {x: r.x + Math.sin(r.yaw) * .5, y: r.y + r.h + 1.4, z: r.z + Math.cos(r.yaw) * .5};
      them({l: 'sang', ...o, tl: .35, s: .4, s2: 2.6, c: '#ffe08a', sang: 2});
      toe(o, 18, 4, i => ({l: 'sang', c: i % 2 ? '#fff3c4' : '#ffc23a', s: .16, s2: .02, tl: ra(.35, .7), g: 3}));
    },
    dO(o) { // khiên sen hất còn
      them({l: 'sang', x: o.x, y: o.y, z: o.z, tl: .25, s: .6, s2: 3, c: '#8fe6ff', sang: 2});
      toe(o, 16, 5, i => ({l: 'canh', c: i % 2 ? '#ffd1ea' : '#bfeaff', s: .2, s2: .12, tl: ra(.5, .9), g: 2}));
    },
    phao(o, R) { // pháo hoa bột màu, to đúng bằng vùng trúng
      them({l: 'sang', x: o.x, y: o.y + .4, z: o.z, tl: .28, s: 2, s2: R * 2.6, c: '#ffd58a', sang: 2.2});
      const p = {x: o.x, y: o.y + .3, z: o.z};
      toe(p, 44, R * 3.4, i => ({c: HOI[i % HOI.length], s: ra(.5, 1), s2: ra(1.8, 3), tl: ra(.7, 1.6), can: 3.6, g: 1.2}));
      toe(p, 46, R * 3, i => ({l: 'sang', c: HOI[i % HOI.length], s: ra(.14, .26), s2: .03, tl: ra(.5, 1.1), g: 7, can: 1.4, sang: 2}));
      toe(p, 20, R * 1.6, i => ({l: 'canh', c: mot(HOI), s: .16, s2: .12, tl: ra(1, 2), g: 5}));
    },
    nay(o) {
      them({l: 'sang', x: o.x, y: o.y, z: o.z, tl: .2, s: .4, s2: 1.8, c: '#ffd35a', sang: 1.8});
      toe(o, 10, 4, () => ({l: 'sang', c: '#ffb02e', s: .15, s2: .02, tl: ra(.25, .5), g: 6}));
    },
    suong(o) { toe({x: o.x, y: o.y + .8, z: o.z}, 26, 9, i => ({c: i % 3 ? '#e6f3fb' : '#a9dcf7', s: .8, s2: ra(2.2, 3.6), tl: ra(.8, 1.4), can: 3.2})); },
    // một quả mưa còn chạm đất: kèm hai quả rơi cho đẹp mắt trong cùng vòng, không tính sát thương
    roi(x, y, z, o) {
      mua.push({x, y, z, t: 0});
      for (let i = 0; i < 2; i++) { const a = ra(0, 6.283), d = Math.sqrt(Math.random()) * o.c.r, u = o.x + Math.cos(a) * d, w = o.z + Math.sin(a) * d; mua.push({x: u, y: cao(u, w) ?? y, z: w, t: -ra(0, .5)}); }
    },
    loai(r) { // bị loại: cánh hoa bung ra, đèn trời bay lên
      toe({x: r.x, y: r.y + r.h + 1, z: r.z}, 34, 4.5, i => ({l: 'canh', c: i % 3 ? MAU[r.loai][i % 4] : mot(HOI), s: ra(.12, .2), s2: .1, tl: ra(1, 2.2), g: 3, can: 2.4}));
      const g = new T.Group();
      g.add(new T.Mesh(denG, denM), new T.Mesh(napG, denM));
      g.position.set(r.x, r.y + r.h + 1, r.z);
      scene.add(g);
      den.push({g, t: 0, a: ra(0, 6.28)});
      if (den.length > 10) scene.remove(den.shift().g);
    },
    don() { for (const e of den) scene.remove(e.g); den.length = hat.length = mua.length = 0; vet.clear(); for (const h of [...khien.values(), ...vong.values()]) scene.remove(h); khien.clear(); vong.clear(); },
    // hien: đang ở trong trận; nhinTu: người đang nhìn từ trong mắt, khiên của họ dựng xa hơn một chút
    ve(dt, hien, nhinTu) {
      tg += dt;
      khienM.uniforms.t.value = khienMat.uniforms.t.value = vongM.uniforms.t.value = tg;
      // còn đang bay
      QUA.xanh.count = QUA.do.count = 0;
      let n = 0;
      const dat = (d, x, y, z, k) => { const e = QUA[d]; if (e.count < 24) e.setMatrixAt(e.count++, m.compose(u.set(x, y, z), q2, s.setScalar(k))); };
      if (hien)
        for (const o of van.qua) {
          const d = o.doi ? 'xanh' : 'do', M_ = MAU[d], to = o.loai == 'gio' ? 2.1 : o.loai == 'thuong' ? 1.35 + .35 * (o.luc || 0) : 1.75;
          huongBay(o);
          q2.multiply(q.setFromAxisAngle(YY, o.t * 14));
          dat(d, o.x, o.y, o.z, to);
          let L = vet.get(o);
          if (!L) vet.set(o, L = []);
          L.unshift(o.x, o.y, o.z);
          if (L.length > K * 3) L.length = K * 3;
          if (dt && o.loai != 'thuong') {
            const a = tg * 26;
            if (o.loai == 'gio') for (let i = 0; i < 3; i++) { // gió xoắn quanh quả còn
              u.set(Math.cos(a + i * 2.1), 0, Math.sin(a + i * 2.1)).applyQuaternion(q2);
              them({l: 'sang', x: o.x + u.x * .6, y: o.y + u.y * .6, z: o.z + u.z * .6, vx: u.x * 2.5, vy: u.y * 2.5, vz: u.z * 2.5, c: M_[i], s: .42, s2: .1, tl: .38, sang: 1.1});
            }
            else if (o.loai == 'phao') them({l: 'sang', x: o.x, y: o.y, z: o.z, vx: ra(-1, 1), vy: ra(-1, 1), vz: ra(-1, 1), c: mot(HOI), s: .3, s2: .05, tl: .5, g: 4});
            else them({l: 'sang', x: o.x, y: o.y, z: o.z, c: o.loai == 'doi' ? '#ffb02e' : '#ffe9a8', s: .38, s2: .05, tl: .3});
          }
        }
      for (const [o, L] of vet) {
        if (!van.qua.includes(o)) { L.length -= Math.min(L.length, 6); if (!L.length) { vet.delete(o); continue; } }
        if (n >= N_VET) break;
        const dai = L.length / 3, day = o.loai == 'gio' ? .30 : o.loai == 'thuong' ? .075 + .06 * (o.luc || 0) : .15;
        c.set(MAU[o.doi ? 'xanh' : 'do'][o.loai == 'le' ? 3 : 0]);
        for (let k = 0; k < K; k++) {
          const i = Math.min(k, dai - 1) * 3, j = Math.min(k + 1, dai - 1) * 3, b = (n * K + k) * 2;
          v.set(L[i], L[i + 1], L[i + 2]);
          if (j != i) w.set(L[i] - L[j], L[i + 1] - L[j + 1], L[i + 2] - L[j + 2]);
          u.copy(cam.position).sub(v).cross(w).normalize().multiplyScalar(day * (1 - k / K));
          P.set([v.x + u.x, v.y + u.y, v.z + u.z, v.x - u.x, v.y - u.y, v.z - u.z], b * 3);
          const a = k < dai ? .75 * (1 - k / K) ** 1.5 : 0;
          C.set([c.r, c.g, c.b, a, c.r, c.g, c.b, a], b * 4);
        }
        n++;
      }
      vG.setDrawRange(0, n * (K - 1) * 6);
      vetM.visible = n > 0;
      vG.attributes.position.needsUpdate = vG.attributes.color.needsUpdate = true;

      // mưa còn: quả rơi từ trên cao đúng chỗ vừa trúng
      for (let i = mua.length; i--;) {
        const o = mua[i];
        o.t += dt * 4.4;
        const h = 9 * (1 - o.t);
        if (o.t >= 1) {
          mua.splice(i, 1);
          toe({x: o.x, y: o.y + .1, z: o.z}, 6, 3.5, () => ({c: mot(HOI), s: .3, s2: 1.1, tl: ra(.35, .7), can: 4}));
          continue;
        }
        if (o.t < 0) continue;
        q2.setFromAxisAngle(ZZ, Math.PI).multiply(q.setFromAxisAngle(YY, tg * 9 + i));
        if (hien) dat('do', o.x, o.y + h, o.z, 1.7);
        if (dt) them({l: 'sang', x: o.x, y: o.y + h + .3, z: o.z, c: '#ff9a3c', s: .4, s2: .05, tl: .25});
      }
      for (const d in QUA) { QUA[d].visible = QUA[d].count > 0; QUA[d].instanceMatrix.needsUpdate = true; }

      // khiên
      for (const r of van.ds) {
        let e = khien.get(r);
        const co = hien && r.khien > 0 && r.chet < 0;
        if (co && !e) { e = new T.Mesh(khienG, khienM); e.k = 0; e.renderOrder = 9; scene.add(e); khien.set(r, e); }
        if (!e) continue;
        e.k += ((co ? 1 : 0) - e.k) * Math.min(1, dt * 14);
        if (!co && e.k < .05) { scene.remove(e); khien.delete(r); continue; }
        const minh = r == nhinTu, xa = minh ? 1.25 : .78;
        e.material = minh ? khienMat : khienM;
        e.position.set(r.x + Math.sin(r.yaw) * xa, r.y + r.h + (minh ? 1.25 : 1.12), r.z + Math.cos(r.yaw) * xa);
        e.rotation.set(0, r.yaw, 0);
        e.scale.setScalar(e.k * (minh ? .8 : 1));
      }
      // vòng báo mưa còn
      for (const o of van.mua) {
        let e = vong.get(o);
        if (!e) { e = new T.Mesh(vongG, vongM); e.renderOrder = 5; scene.add(e); vong.set(o, e); }
        e.visible = hien;
        e.position.set(o.x, o.y + .12, o.z);
        e.scale.setScalar(o.c.r);
        vongM.uniforms.k.value = o.t < 0 ? 1 + o.t / o.c.bao : 1;
      }
      for (const [o, e] of vong) if (!van.mua.includes(o)) { scene.remove(e); vong.delete(o); }

      // người đang lấy đà: hạt sáng tụ lại
      if (dt && hien)
        for (const r of van.ds)
          if (r.chet < 0 && (r.da || r.luc >= 1 && Math.random() < .3 || r.lua && Math.random() < .25)) {
            const a = ra(0, 6.28), k = ra(.4, .9), y = r.y + r.h + ra(.8, 1.9);
            them({l: 'sang', x: r.x + Math.cos(a) * k, y, z: r.z + Math.sin(a) * k, vx: -Math.cos(a) * k * 3, vy: .8, vz: -Math.sin(a) * k * 3, c: r.lua ? '#ffd23f' : mot(MAU[r.loai]), s: .22, s2: .04, tl: .3, sang: 1.5});
          }

      // sương: các cụm trôi chậm quanh tâm; đứng trong sương thì mờ bớt cho còn thấy đường
      suongI.count = 0;
      if (hien)
        for (const o of van.suong) {
          const k = Math.min(1, (o.c.giay - o.con) * 2.2, o.con * .9), trong = Math.hypot(cam.position.x - o.x, cam.position.z - o.z) < o.r;
          for (let i = 0; i < 60 && suongI.count < 260; i++) {
            const a = i * 2.399 + tg * .12 * (i % 2 ? 1 : -1), d = o.r * Math.sqrt((i + .5) / 60), x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d;
            if (Math.hypot(x - cam.position.x, z - cam.position.z) < (trong ? 2.6 : .8)) continue;
            m.compose(v.set(x, o.y + .7 + (i * 7 % 5) * .42 + Math.sin(tg + i) * .12, z), cam.quaternion, s.setScalar((2.6 + i % 4 * .5) * k));
            suongI.setMatrixAt(suongI.count, m);
            suongI.setColorAt(suongI.count++, c.set(o.doi ? i % 3 ? '#dcebf5' : '#b9dcf2' : '#f3e2d8'));
          }
        }
      suongI.visible = suongI.count > 0;
      suongI.instanceMatrix.needsUpdate = suongI.instanceColor.needsUpdate = suongI.visible;

      // đèn trời
      for (let i = den.length; i--;) {
        const e = den[i];
        e.t += dt;
        e.g.visible = hien;
        e.g.position.y += dt * Math.min(2.2, e.t * 1.6);
        e.g.position.x += Math.sin(e.t * .7 + e.a) * dt * .35;
        e.g.rotation.y += dt * .4;
        e.g.scale.setScalar(Math.min(1, e.t * 2.5));
        if (e.t > 14) { scene.remove(e.g); den.splice(i, 1); }
      }

      // hạt
      for (const l in LOP) LOP[l].count = 0;
      for (let i = hat.length; i--;) {
        const o = hat[i], k = (o.t += dt) / o.tl;
        if (k >= 1) { hat.splice(i, 1); continue; }
        const f = Math.exp(-o.can * dt);
        o.vx *= f; o.vz *= f; o.vy = o.vy * f - o.g * dt;
        o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
        if (o.l == 'canh') { const g = cao(o.x, o.z); if (g != null && o.y < g + .03) { o.y = g + .03; o.vx = o.vy = o.vz = o.xoay = 0; } }
        const e = LOP[o.l];
        if (!hien || e.count >= N_HAT) continue;
        const co = (o.s + (o.s2 - o.s) * Math.sqrt(k)) * (o.l == 'bong' ? 1 - k ** 3 : o.l == 'canh' ? Math.min(1, (1 - k) * 4) : 1);
        q.setFromAxisAngle(ZZ, o.quay + o.xoay * o.t);
        if (o.l == 'canh') q.multiply(q2.setFromAxisAngle(YY, o.quay * 3 + o.xoay * 2 * o.t));
        m.compose(v.set(o.x, o.y, o.z), o.l == 'canh' ? q : q2.copy(cam.quaternion).multiply(q), s.setScalar(co));
        e.setMatrixAt(e.count, m);
        e.setColorAt(e.count++, c.set(o.c).multiplyScalar(o.l == 'sang' ? o.sang * (1 - k) : 1));
      }
      for (const l in LOP) { const e = LOP[l]; e.visible = e.count > 0; if (e.visible) e.instanceMatrix.needsUpdate = e.instanceColor.needsUpdate = true; }
    },
    // cho card đồ họa chuẩn bị sẵn vật liệu: để mỗi thứ một cái ở chỗ p, trả về hàm dọn
    mau(p) {
      const g = new T.Group();
      g.add(new T.Mesh(khienG, khienM), new T.Mesh(vongG, vongM), new T.Mesh(denG, denM));
      g.position.copy(p);
      scene.add(g);
      for (const e of [...Object.values(LOP), suongI, ...Object.values(QUA)]) { e.count = 1; e.visible = true; e.setMatrixAt(0, m.compose(p, cam.quaternion, s.setScalar(1))); }
      vetM.visible = true;
      return () => scene.remove(g);
    }
  };
}
