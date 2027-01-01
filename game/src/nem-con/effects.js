// Hình của quả còn đang bay và các chiêu: vệt lụa, cánh hoa, bột màu, khiên sen, màn sương, các vùng trên đất, đường ngắm, vòng báo chỗ còn sắp rơi, cây còn, đèn trời bay lên khi có người bị loại.
// Vòng bo, thùng tiếp tế, khói bụi của xe dùng chung ở ../shooter/effects.js. Chỉ đọc số liệu của trận, không đổi luật.
import * as T from 'three';
import {COT, NV} from './rules.js';
import {SUC} from '../graphics/device.js';
import {GIAP, giapChieu, giapCua} from './zodiac.js';
import {dauAn} from './seals.js';

const N_VET = 24, K = 16, N_HAT = SUC ? 160 : 320, NHE = SUC ? .4 : .75; // NHE: bớt hạt cho nhẹ máy; khói to chồng lên nhau là thứ làm card đồ họa chậm nhất
// quả còn của chiêu: to hơn bình thường mấy lần, màu hạt bay theo
const DANG = {gio: [2.1, '#eaf8ff'], sao: [3.4, '#ffd35a'], phao: [1.9, '#ff3f6e'], lua: [1.9, '#ff7a2a'], doi: [1.75, '#ffb02e'], bun: [1.9, '#a8764a'], song: [1.9, '#58c8ff'], min: [1.4, '#555a66'], trong: [2, '#ff4d6d'], vang: [2.2, '#ffd23f'], nang: [1.9, '#a9bbe3'], vo: [1.8, '#f0674a'], keo: [1.6, '#ff7ea6']};
// vùng trên đất: màu viền, màu lòng; hạt bay lên [kiểu, màu, to, sống mấy giây, bay lên nhanh cỡ nào]
const VUNG = {
  lua: ['#ff5a1e', '#ffb02e', ['sang', '#ff8a2a', .75, .6, 2.6]], bun: ['#8a5a34', '#5d3b20', ['bong', '#7a5230', .5, .7, .6]], hoa: ['#ff8ac6', '#7dff9a', ['canh', '#ffb3dc', .18, 1.2, 1.5]],
  long: ['#ffd23f', '#ffe9a8', null], min: ['#ff3a28', '#ff3a28', null]
};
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

  const m = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), v = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3(), s = new T.Vector3(), c = new T.Color(), YY = new T.Vector3(0, 1, 0), ZZ = new T.Vector3(0, 0, 1);
  const ra = (a, b) => a + Math.random() * (b - a), mot = L => L[Math.random() * L.length | 0];
  const hat = [];
  const them = o => {
    if (hat.length > (SUC ? 240 : 600)) hat.shift();
    hat.push({l: 'bong', t: 0, tl: 1, s: .3, s2: .3, g: 0, can: 2, c: '#fff', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, quay: ra(0, 6.28), xoay: ra(-3, 3), sang: 1, ...o});
  };
  const toe = (p, n, v0, f) => { const xa = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); n = Math.ceil(n * NHE * (xa > 90 ? 0 : xa > 45 ? .4 : 1)); for (let i = 0; i < n; i++) { const a = ra(0, 6.283), b = Math.acos(ra(-.35, 1)), k = v0 * ra(.35, 1); them({x: p.x, y: p.y, z: p.z, vx: Math.sin(b) * Math.cos(a) * k, vy: Math.cos(b) * k, vz: Math.sin(b) * Math.sin(a) * k, ...f(i)}); } };

  // ---- quả còn đang bay: mỗi đội một lưới
  const QUA = {};
  for (const d of ['xanh', 'do']) {
    const e = QUA[d] = new T.InstancedMesh(kho.qua[d].g, kho.qua[d].m, 48);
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
  // ---- vòng trên đất: báo chỗ rơi, vùng
  const vongM = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: {t: {value: 0}, k: {value: 0}, m1: {value: new T.Color('#ff3814')}, m2: {value: new T.Color('#ffd140')}},
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,k;uniform vec3 m1,m2;void main(){vec2 p=(u-.5)*2.;float r=length(p),g=atan(p.y,p.x);if(r>1.)discard;
      float v=smoothstep(.05,.0,abs(r-.955)),day=smoothstep(.02,.0,r-k)*.30,h=step(.72,fract((g+t*.6)/6.2832*16.))*smoothstep(.06,.0,abs(r-.86)),tr=smoothstep(.03,.0,abs(r-.45))*.6;
      float a=max(max(v,h),max(day,tr))+.10;gl_FragColor=vec4(mix(m1,m2,max(h,tr)),a*.9);}`
  });
  const vongG = new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2);

  const vongMau = (a, b, k = 1) => { const e = vongM.clone(); e.uniforms.m1.value = new T.Color(a); e.uniforms.m2.value = new T.Color(b); e.uniforms.k.value = k; return e; };
  // ---- vùng trên đất và vòm lọng
  const vungM = Object.fromEntries(Object.entries(VUNG).map(([k, [a, b]]) => [k, vongMau(a, b)])), vungH = new Map();
  const longG = new T.SphereGeometry(1, 24, 10, 0, 6.2832, 0, 1.571), longM = [0, 1].map(d => new T.MeshBasicMaterial({color: MAU[d ? 'xanh' : 'do'][0], transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide, fog: false}));
  // ---- đường ngắm: chuỗi hạt theo đường bay, vòng ở chỗ rơi to đúng bằng vùng trúng
  const N_NGAM = 40, ngamI = new T.InstancedMesh(new T.SphereGeometry(.1, 8, 6), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: .9, depthTest: false, fog: false}), N_NGAM), ngamM = vongMau('#ffffff', '#ffd23f', 0), ngamV = new T.Mesh(vongG, ngamM);
  const ngamC = new T.Mesh(new T.CylinderGeometry(.09, .09, 5, 8).translate(0, 2.5, 0), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: .55, depthTest: false, fog: false})); // cột sáng ở chỗ rơi: nhìn ngang mặt đất vẫn thấy
  ngamC.renderOrder = 10;
  ngamC.visible = false;
  ngamI.frustumCulled = false;
  ngamI.renderOrder = 10;
  ngamI.count = 0;
  ngamV.renderOrder = 6;
  ngamV.visible = false;
  // ---- vòng báo chỗ còn của địch sắp rơi
  const baoV = Array.from({length: 8}, () => { const e = new T.Mesh(vongG, vongMau('#ff2a18', '#ffb02e', 0)); e.renderOrder = 5; e.visible = false; return e; });
  scene.add(ngamI, ngamV, ngamC, ...baoV);
  // ---- cây còn: cột tre, vòng tròn bọc lụa, dải cờ. Vòng sáng vàng là ném được, xám là đang chờ
  const cotG = new T.CylinderGeometry(.07, .12, COT.cao - COT.r, 8).translate(0, (COT.cao - COT.r) / 2, 0), treM = new T.MeshLambertMaterial({color: '#b98a3a'}), vongCotG = new T.TorusGeometry(COT.r, .11, 8, 30), coG = new T.PlaneGeometry(.35, 1.9);
  const cot = van.cot.map(k => {
    const g = new T.Group(), vm = new T.MeshBasicMaterial({color: '#ffd23f', fog: false}), vg = new T.Mesh(vongCotG, vm);
    vg.position.y = COT.cao;
    g.add(new T.Mesh(cotG, treM), vg);
    for (let i = 0; i < 4; i++) { const e = new T.Mesh(coG, new T.MeshBasicMaterial({color: ['#ff4d6d', '#46d08a', '#4db8ff', '#ffe45c'][i], side: T.DoubleSide})); e.position.set((i < 2 ? -1 : 1) * (.55 + i % 2 * .45), COT.cao - COT.r - .75 + (i % 2) * .5, 0); g.add(e); }
    g.position.set(k.x, k.goc, k.z);
    scene.add(g);
    return {k, g, vg, vm};
  });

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

  // dấu ấn con giáp: in: dấu đang hiện trên đất sau một cú nổ; goi: người vừa ra chiêu, huy hiệu bật lên trên đầu
  const timS = new T.Shape(); // trái tim hồi máu
  timS.moveTo(0, -.3); timS.bezierCurveTo(-.5, .05, -.36, .42, 0, .2); timS.bezierCurveTo(.36, .42, .5, .05, 0, -.3);
  const timG = new T.ExtrudeGeometry(timS, {depth: .12, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 8}).translate(0, 0, -.06);
  const timM = new T.InstancedMesh(timG, new T.MeshBasicMaterial({color: '#ff4561'}), 24);
  timM.frustumCulled = false; timM.visible = false; timM.count = 0;
  scene.add(timM);
  const AN = dauAn({scene, cam}), in_ = [], goi = [];
  const matDat = (x, y, z, k = .13) => (cao(x, z) ?? y) + k;
  let tg = 0;
  const huongBay = o => q2.setFromUnitVectors(YY, v.set(o.vx, o.vy, o.vz).normalize());

  return {
    tim(thung, tg) { // trái tim hồi máu: xoay, nhún nhảy
      timM.count = 0;
      for (const o of thung) if (o.k == 'tim' && timM.count < 24 && Math.hypot(o.x - cam.position.x, o.z - cam.position.z) < 130)
        timM.setMatrixAt(timM.count++, m.compose(u.set(o.x, o.y + .75 + Math.sin(tg * 2.4 + o.x) * .09, o.z), q.setFromAxisAngle(YY, tg * 1.6 + o.z), s.setScalar(1)));
      timM.visible = timM.count > 0;
      timM.instanceMatrix.needsUpdate = true;
    },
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
    dO(o) { // khiên sen hất còn
      them({l: 'sang', x: o.x, y: o.y, z: o.z, tl: .25, s: .6, s2: 3, c: '#8fe6ff', sang: 2});
      toe(o, 16, 5, i => ({l: 'canh', c: i % 2 ? '#ffd1ea' : '#bfeaff', s: .2, s2: .12, tl: ra(.5, .9), g: 2}));
    },
    raChieu(r, lon) { // bắt đầu ra chiêu: dấu dưới chân, huy hiệu trên đầu
      goi.push({r, t: 0, tl: lon ? 1.7 : 1.15, lon});
      const g = giapCua(r);
      toe({x: r.x, y: r.y + r.h + .2, z: r.z}, lon ? 26 : 12, lon ? 5 : 3.2, i => ({l: 'sang', c: i % 3 ? g.mau : '#ffffff', s: .24, s2: .03, tl: ra(.4, .8), g: -3, can: 2.4, sang: 1.8}));
    },
    no(o) { // nổ: to đúng bằng vùng trúng
      const gk = giapChieu(o.ai, o.loai);
      if (gk) in_.push({k: gk, x: o.x, y: matDat(o.x, o.y, o.z), z: o.z, r: o.r, t: 0, tl: o.r > 6.5 ? 1.9 : 1.3});
      const R = o.r, to = R > 6.5, mau = gk ? GIAP[gk].mau : DANG[o.loai]?.[1] ?? MAU[o.doi ? 'xanh' : 'do'][0], p = {x: o.x, y: o.y + .3, z: o.z}, lanh = o.s.hoi, le = i => gk ? i % 4 ? mau : GIAP[gk].toi : mot(HOI); // chiêu thì cả đám bụi một màu của con giáp
      them({l: 'sang', x: o.x, y: o.y + .4, z: o.z, tl: .28, s: R * .4, s2: R * 2.3, c: lanh ? '#8dffb0' : mau, sang: 1.9});
      toe(p, to ? 14 : 7, R * 3.2, i => ({c: i % 2 ? mau : le(i), s: R * .1, s2: R * ra(.2, .32), tl: ra(.4, to ? .9 : .6), can: 3.6, g: 1.2}));
      toe(p, to ? 30 : 12, R * 3, i => ({l: 'sang', c: i % 3 ? le(i) : mau, s: ra(.14, .26), s2: .03, tl: ra(.4, .9), g: 7, can: 1.4, sang: 2}));
      toe(p, to ? 16 : 6, R * 1.6, i => ({l: 'canh', c: mot(HOI), s: .16, s2: .12, tl: ra(.8, 1.6), g: 5}));
    },
    chan(o) { them({l: 'sang', x: o.x, y: o.y, z: o.z, tl: .25, s: .4, s2: 2.2, c: '#ffe9a8', sang: 2}); toe(o, 8, 4, () => ({l: 'canh', c: mot(HOI), s: .16, s2: .1, tl: ra(.5, .9), g: 6})); },
    vong(k) { toe({x: k.x, y: k.y, z: k.z}, 60, 9, i => ({l: i % 2 ? 'sang' : 'canh', c: i % 2 ? '#ffd23f' : mot(HOI), s: .24, s2: .06, tl: ra(.8, 1.9), g: 4, can: 1.6})); them({l: 'sang', x: k.x, y: k.y, z: k.z, tl: .5, s: 1, s2: 9, c: '#ffd23f', sang: 2}); },
    hoi(r) { toe({x: r.x, y: r.y + r.h + .5, z: r.z}, 7, 1.6, () => ({l: 'sang', c: '#7dff9a', s: .2, s2: .04, tl: ra(.5, .9), g: -3})); },
    // e: kết quả van.don.xemTruoc, hoặc null; ngan: chỉ vẽ phần đầu đường bay
    ngam(e, ngan = 1) {
      ngamI.count = 0;
      ngamV.visible = !!e;
      ngamC.visible = !!e && ngan == 1;
      if (!e) return;
      const n = e.duong.length / 3, c_ = Math.min(N_NGAM, n * ngan | 0);
      for (let i = 1; i < c_; i++) { const a = Math.min(n - 1, i * Math.max(1, n * ngan / N_NGAM) | 0) * 3; v.set(e.duong[a], e.duong[a + 1], e.duong[a + 2]); ngamI.setMatrixAt(ngamI.count++, m.makeScale(1, 1, 1).scale(s.setScalar(Math.max(.5, v.distanceTo(cam.position) * .09))).setPosition(v)); }
      ngamI.instanceMatrix.needsUpdate = true;
      ngamI.material.color.set(e.lot ? '#ffd23f' : e.trung ? '#ff5540' : '#ffffff');
      ngamM.uniforms.m1.value.set(e.trung ? '#ff3a28' : '#ffffff');
      ngamV.position.set(e.den.x, (cao(e.den.x, e.den.z) ?? e.den.y) + .14, e.den.z);
      ngamV.scale.setScalar(e.r);
      ngamC.position.copy(ngamV.position);
      ngamC.scale.set(1 + ngamV.position.distanceTo(cam.position) * .03, 1, 1 + ngamV.position.distanceTo(cam.position) * .03);
      ngamC.material.color.set(e.trung ? '#ff3a28' : '#ffffff');
    },
    nay(o) {
      them({l: 'sang', x: o.x, y: o.y, z: o.z, tl: .2, s: .4, s2: 1.8, c: '#ffd35a', sang: 1.8});
      toe(o, 10, 4, () => ({l: 'sang', c: '#ffb02e', s: .15, s2: .02, tl: ra(.25, .5), g: 6}));
    },
    vung() {},
    can(o, r) { const g = giapCua(o.r); them({l: 'sang', x: r.x, y: r.y + r.h + .9, z: r.z, tl: .2, s: .5, s2: 2, c: g.mau, sang: 2}); toe({x: r.x, y: r.y + r.h + .9, z: r.z}, 8, 5, () => ({l: 'sang', c: g.mau, s: .2, s2: .03, tl: ra(.25, .5), g: 6, sang: 1.8})); },
    tan(o) { const g = giapCua(o.r); toe({x: o.x, y: o.y + .9, z: o.z}, 16, 4, i => ({l: i % 2 ? 'sang' : 'canh', c: g.mau, s: .24, s2: .04, tl: ra(.5, .9), g: -1, can: 2.5})); },
    loai(r) { // bị loại: cánh hoa bung ra, đèn trời bay lên
      toe({x: r.x, y: r.y + r.h + 1, z: r.z}, 34, 4.5, i => ({l: 'canh', c: i % 3 ? MAU[r.loai][i % 4] : mot(HOI), s: ra(.12, .2), s2: .1, tl: ra(1, 2.2), g: 3, can: 2.4}));
      const g = new T.Group();
      g.add(new T.Mesh(denG, denM), new T.Mesh(napG, denM));
      g.position.set(r.x, r.y + r.h + 1, r.z);
      scene.add(g);
      den.push({g, t: 0, a: ra(0, 6.28)});
      if (den.length > 10) scene.remove(den.shift().g);
    },
    don() { for (const e of den) scene.remove(e.g); den.length = hat.length = in_.length = goi.length = 0; vet.clear(); for (const h of [...khien.values(), ...vungH.values()]) scene.remove(h); khien.clear(); vungH.clear(); },
    // hien: đang ở trong trận; nhinTu: người đang nhìn từ trong mắt, khiên của họ dựng xa hơn một chút
    ve(dt, hien, nhinTu) {
      tg += dt;
      khienM.uniforms.t.value = khienMat.uniforms.t.value = ngamM.uniforms.t.value = tg;
      for (const k in vungM) vungM[k].uniforms.t.value = tg;
      // còn đang bay
      QUA.xanh.count = QUA.do.count = 0;
      AN.xoa();
      let n = 0;
      const dat = (d, x, y, z, k) => { const e = QUA[d]; if (e.count < 48) e.setMatrixAt(e.count++, m.compose(u.set(x, y, z), q2, s.setScalar(k))); };
      if (hien)
        for (const o of van.qua) {
          const d = o.doi ? 'xanh' : 'do', M_ = MAU[d], D_ = DANG[o.loai], to = (o.con ? 2.4 : D_ ? D_[0] * (D_[0] > 3 ? 1.3 : 1.8) : 3) * (o.to || 1);
          const gk = giapChieu(o.r, o.loai), mauG = gk && GIAP[gk].mau;
          if (gk && !o.con && Math.hypot(o.x - cam.position.x, o.y - cam.position.y, o.z - cam.position.z) > 3) AN.huy(gk, o.doi, o.x, o.y + .35 + to * .12, o.z, .62);
          huongBay(o);
          q2.multiply(q.setFromAxisAngle(YY, o.t * 14));
          dat(d, o.x, o.y, o.z, to);
          let L = vet.get(o);
          if (!L) vet.set(o, L = []);
          L.unshift(o.x, o.y, o.z);
          if (L.length > K * 3) L.length = K * 3;
          if (dt && o.loai != 'thuong' && o.loai != 'cau') {
            const a = tg * 26;
            if (o.loai == 'gio') for (let i = 0; i < 3; i++) { // gió xoắn quanh quả còn
              u.set(Math.cos(a + i * 2.1), 0, Math.sin(a + i * 2.1)).applyQuaternion(q2);
              them({l: 'sang', x: o.x + u.x * .6, y: o.y + u.y * .6, z: o.z + u.z * .6, vx: u.x * 2.5, vy: u.y * 2.5, vz: u.z * 2.5, c: i ? mauG || M_[i] : '#ffffff', s: .42, s2: .1, tl: .38, sang: 1.1});
            }
            else them({l: 'sang', x: o.x, y: o.y, z: o.z, vx: ra(-.6, .6), vy: ra(-.6, .6), vz: ra(-.6, .6), c: mauG || D_?.[1] || '#ffe9a8', s: .22 * to, s2: .05, tl: .4});
          }
        }
      for (const [o, L] of vet) {
        if (!van.qua.includes(o)) { L.length -= Math.min(L.length, 6); if (!L.length) { vet.delete(o); continue; } }
        if (n >= N_VET) break;
        const dai = L.length / 3, day = o.loai == 'thuong' || o.loai == 'cau' ? .18 : .13 * (DANG[o.loai]?.[0] || 1.5);
        const gv = giapChieu(o.r, o.loai);
        c.set(gv ? GIAP[gv].mau : MAU[o.doi ? 'xanh' : 'do'][0]);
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
      // vùng trên đất. Bẫy của địch thì chỉ thấy khi tới gần
      const toi = van.toi;
      for (const o of hien ? van.vung : []) { // vùng của ai thì mang dấu người đó; bẫy địch gài thì giấu
        const k = giapChieu(o.ai, o.c?.k), mo = Math.min(1, o.t * 4, o.con * 2);
        if (!k || o.k == 'min' && o.doi != toi.doi && Math.hypot(o.x - toi.x, o.z - toi.z) >= 7) continue;
        AN.dat(k, o.x, matDat(o.x, o.y, o.z, .15), o.z, o.k == 'min' ? .75 : o.r * .62, mo * .95);
        if (o.k != 'min') AN.huy(k, o.doi, o.x, o.y + (o.k == 'long' ? o.r + .6 : 2.6), o.z, .8, mo);
      }
      if (hien) for (const o of van.thu) {
        const g = NV[o.r.nv].giap, y = matDat(o.x, o.y, o.z), to = Math.min(1, o.t * 4);
        AN.dat(g, o.x, y, o.z, 1.5 * to, .9);
        AN.huy(g, o.doi, o.x, o.y + o.h + 2.9, o.z, .7 * to);
        if (o.dap && o.toi) AN.dat(g, o.dap.x, matDat(o.dap.x, o.dap.y, o.dap.z), o.dap.z, o.c.thu.no.r * .66, .4 + .5 * o.hen);
      }
      for (const o of van.vung) {
        let e = vungH.get(o);
        const D = VUNG[o.k];
        if (!e) {
          e = new T.Group();
          const d = new T.Mesh(vongG, vungM[o.k]);
          d.renderOrder = 5;
          d.position.y = .1;
          e.add(d);
          if (o.k == 'long') { const l = new T.Mesh(longG, longM[o.doi]); l.renderOrder = 9; e.add(l); }
          scene.add(e);
          vungH.set(o, e);
        }
        e.visible = hien && (o.k != 'min' || o.doi == toi.doi || Math.hypot(o.x - toi.x, o.z - toi.z) < 7);
        e.position.set(o.x, o.y, o.z);
        e.scale.setScalar(Math.max(.01, (o.k == 'min' ? .8 : o.r) * Math.min(1, o.t * 5, o.con * 4 + .05)));
        if (!dt || !e.visible) continue;
        if (o.k == 'min') { q2.setFromAxisAngle(YY, tg); dat(o.doi ? 'xanh' : 'do', o.x, o.y + .2, o.z, 1.4); continue; }
        if (D[2] && Math.random() < NHE) for (let i = 0; i < 1; i++) { const a = ra(0, 6.283), k = Math.sqrt(Math.random()) * o.r, x = Math.cos(a) * k, z = Math.sin(a) * k, w_ = 0; them({l: D[2][0], x: o.x + x, y: o.y + .15, z: o.z + z, vx: -x * w_ * .5 - z * w_, vy: D[2][4], vz: -z * w_ * .5 + x * w_, c: D[2][1], s: D[2][2], s2: D[2][2] * .3, tl: D[2][3], can: .5}); }
      }
      for (const [o, e] of vungH) if (!van.vung.includes(o)) { scene.remove(e); vungH.delete(o); }
      for (const d in QUA) { QUA[d].visible = QUA[d].count > 0; QUA[d].instanceMatrix.needsUpdate = true; }
      // vòng báo chỗ còn của địch sắp rơi quanh mình: lòng vòng đầy dần tới lúc nổ
      let nb = 0;
      if (hien) for (const o of van.thu) { // linh thú của địch sắp đáp xuống
        if (o.doi == toi.doi || !o.dap || !o.toi || nb >= baoV.length) continue;
        const e = baoV[nb++];
        e.visible = true;
        e.position.set(o.dap.x, (cao(o.dap.x, o.dap.z) ?? o.dap.y) + .11, o.dap.z);
        e.scale.setScalar(o.c.thu.no.r);
        e.material.uniforms.k.value = o.hen;
        e.material.uniforms.t.value = tg;
      }
      if (hien)
        for (const o of van.qua) {
          if (o.doi == toi.doi || !o.den || nb >= baoV.length || Math.hypot(o.den.x - cam.position.x, o.den.z - cam.position.z) > 34) continue;
          const e = baoV[nb++];
          e.visible = true;
          e.position.set(o.den.x, (cao(o.den.x, o.den.z) ?? o.den.y) + .11, o.den.z);
          e.scale.setScalar((o.sp.no?.r ?? o.sp.vung?.r ?? o.sp.r ?? 2) * (o.to || 1));
          e.material.uniforms.k.value = Math.min(1, o.t / o.den.t);
          e.material.uniforms.t.value = tg;
          const gb = giapChieu(o.r, o.loai); // địch ném chiêu: trong vòng đỏ có luôn dấu của người ném
          if (gb) AN.dat(gb, o.den.x, e.position.y + .04, o.den.z, e.scale.x * .66, .55 + .4 * e.material.uniforms.k.value);
        }
      for (; nb < baoV.length; nb++) baoV[nb].visible = false;
      if (!hien) { ngamI.count = 0; ngamV.visible = ngamC.visible = false; }
      for (const e of cot) {
        const sang_ = e.k.hoi <= 0 && van.t >= COT.mo || !hien;
        e.vm.color.set(sang_ ? '#ffd23f' : '#6b7078');
        e.vg.scale.setScalar(sang_ ? 1 + Math.sin(tg * 4) * .03 : 1);
        e.g.rotation.y = Math.atan2(cam.position.x - e.k.x, cam.position.z - e.k.z); // vòng luôn quay mặt về phía người chơi, ném từ hướng nào cũng lọt được
      }

      // dấu in sau cú nổ: bung nhanh ra, giữ một lúc rồi tan
      for (let i = in_.length; i--;) {
        const o = in_[i], k = (o.t += dt) / o.tl;
        if (k >= 1) { in_.splice(i, 1); continue; }
        if (hien) AN.dat(o.k, o.x, o.y, o.z, o.r * .8 * (1 - (1 - Math.min(1, o.t * 5)) ** 3), Math.min(1, (1 - k) * 1.8));
      }
      // người vừa ra chiêu, và người đang giữ chiêu trên mình (khiên, ném đúp)
      for (let i = goi.length; i--;) {
        const o = goi[i], {r} = o, k = (o.t += dt) / o.tl, g = NV[r.nv].giap;
        if (k >= 1 || r.chet >= 0) { goi.splice(i, 1); continue; }
        if (!hien) continue;
        const e = 1 - (1 - Math.min(1, o.t * 6)) ** 3, mo = Math.min(1, (1 - k) * 2.5);
        AN.dat(g, r.x, matDat(r.x, r.y, r.z), r.z, (o.lon ? 2.6 : 1.5) * e, mo);
        if (r != nhinTu) AN.huy(g, r.doi, r.x, r.y + r.h + 2.35 + e * .3, r.z, (o.lon ? 1.15 : .8) * (1.5 - .5 * e), mo);
      }
      if (hien) for (const r of van.ds) if (r.chet < 0 && !r.xe && (r.khien > 0 || r.dup > 0)) AN.dat(NV[r.nv].giap, r.x, matDat(r.x, r.y, r.z), r.z, 1.25, .9);
      AN.xong();

      // người đang lấy đà: hạt sáng tụ lại
      if (dt && hien)
        for (const r of van.ds)
          if (r.chet < 0 && r.choang > 0) { const a = tg * 7 + ra(0, .5); them({l: 'sang', x: r.x + Math.cos(a) * .45, y: r.y + r.h + 2.05, z: r.z + Math.sin(a) * .45, c: '#ffe45c', s: .22, s2: .1, tl: .3, sang: 1.6}); }
          else if (r.chet < 0 && (r.cham > 0 || r.hang > 0) && Math.random() < .3) them({l: 'sang', x: r.x + ra(-.3, .3), y: r.y + ra(.1, .7), z: r.z + ra(-.3, .3), c: r.hang > 0 ? '#7dff9a' : '#58a8ff', s: .25, s2: .05, tl: .4});
          else if (r.chet < 0 && (r.da || r.hung >= 100 && Math.random() < .12 || r.luc >= 1 && Math.random() < .3)) {
            const a = ra(0, 6.28), k = ra(.4, .9), y = r.y + r.h + ra(.8, 1.9);
            them({l: 'sang', x: r.x + Math.cos(a) * k, y, z: r.z + Math.sin(a) * k, vx: -Math.cos(a) * k * 3, vy: .8, vz: -Math.sin(a) * k * 3, c: mot(MAU[r.loai]), s: .22, s2: .04, tl: .3, sang: 1.5});
          }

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
      g.add(new T.Mesh(khienG, khienM), new T.Mesh(vongG, vongM), new T.Mesh(denG, denM), new T.Mesh(longG, longM[0]));
      g.position.copy(p);
      scene.add(g);
      for (const e of [...Object.values(LOP), ...Object.values(QUA), ...AN.luoi]) { e.count = 1; e.visible = true; e.setMatrixAt(0, m.compose(p, cam.quaternion, s.setScalar(1))); }
      vetM.visible = true;
      return () => scene.remove(g);
    }
  };
}
