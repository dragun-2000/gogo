// Hình 3D của anh hùng: nạp lưới có xương, trộn động tác thu từ người thật với các dáng riêng của game.
// Dữ liệu nằm ở window.HEROES (xem tools/build.mjs), đóng gói bằng pack-hero.py. Bản web tải từng người một
// qua window.KHO (ui/loading/assets.js): ai chưa về thì chưa hiện, về tới là hiện ngay.
// Mọi xương đặt thẳng theo trục thế giới. Dáng được tính bằng góc xoay của từng xương so với dáng chữ A,
// rồi mới đổi sang góc so với xương cha. Nhờ vậy tám người dùng chung một bộ động tác.
import * as T from 'three';
import {SUC} from '../../graphics/device.js';
import {heroExtras} from './hero-extras.js';
import {heroMaterial, setExposure} from './hero-shading.js';

const STRIDE = 4.3; // một vòng chạy (hai bước) dài bấy nhiêu mét
const ARM_DOWN = .7; // từ dáng chữ A hạ tay xuống sát thân, tính bằng radian

// máy ít bộ nhớ: ảnh áo quần cạnh dài không quá n điểm
const thuNho = (im, n) => {
  const c = document.createElement('canvas'), k = Math.min(1, n / Math.max(im.width, im.height));
  c.width = Math.round(im.width * k);
  c.height = Math.round(im.height * k);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return c;
};

const UNIT = 1 / 16000; // một đơn vị toạ độ trong tệp anh hùng dài bấy nhiêu mét

export function heroModel(game) {
  const {cl, VJ = 5.1} = game;
  const DATA = window.HEROES, BONES = DATA.motions.bones, N = BONES.length;
  const at = n => BONES.indexOf(n);
  const {loadExtras, addExtras, dropExtras, holdProp, poseExtras} = heroExtras(game);

  const bytes = s => typeof s == 'string' ? Uint8Array.from(atob(s), c => c.charCodeAt(0)) : s;
  const arr = (C, s) => new C(bytes(s).buffer);

  const CLIP = {};
  for (const [k, c] of Object.entries(DATA.motions.clip))
    CLIP[k] = {n: c.n, dt: c.dt, y: c.y, q: Float32Array.from(arr(Int16Array, c.q), x => x / 32767)};
  delete DATA.motions;

  // ---- lưới và vật liệu: mỗi anh hùng một bộ, ai chọn cùng anh hùng thì dùng chung
  const store = {};
  const model = id => {
    if (store[id])
      return store[id];
    const d = DATA[id], g = new T.BufferGeometry();
    const set = (k, a, n, norm) => g.setAttribute(k, new T.BufferAttribute(a, n, norm));
    set('position', arr(Int16Array, d.p), 3); // số nguyên cho nhẹ, lưới tự thu lại theo UNIT
    set('normal', arr(Int8Array, d.n), 3, true);
    set('uv', arr(Uint16Array, d.u), 2, true);
    set('skinIndex', arr(Uint8Array, d.j), 4);
    set('skinWeight', arr(Uint8Array, d.w), 4, true);
    g.setIndex(new T.BufferAttribute(arr(Uint16Array, d.i), 1));
    const map = new T.Texture();
    map.colorSpace = T.SRGBColorSpace;
    map.flipY = true;
    map.anisotropy = 8;
    const im = new Image();
    im.onload = () => {
      map.image = SUC > 1 ? thuNho(im, 512) : im;
      map.needsUpdate = true;
      store[id].ready = true;
      if (d.img.startsWith('blob:'))
        URL.revokeObjectURL(d.img);
    };
    im.src = d.img;
    const heads = d.heads.map(h => new T.Vector3(...h)), extras = loadExtras(d);
    delete DATA[id]; // phần chữ đã giải mã xong, không giữ lại
    return store[id] = {
      g, heads, extras, parent: d.parent,
      stand: d.stand && {q: d.stand.q.map(e => new T.Quaternion(...e)), y: d.stand.y},
      mat: heroMaterial({map}, 1, d.shine ? 1 : 0),
      inv: heads.map(h => new T.Matrix4().makeTranslation(-h.x, -h.y, -h.z))
    };
  };

  // ---- tải từng người (bản web)
  const KHO = window.KHO, waiting = new Map(), wants = new Map(); // id → đang tải; hình → anh hùng đang chờ
  const has = id => !!(store[id] || DATA[id]);
  const fetchHero = (id, priority) => {
    if (has(id))
      return Promise.resolve();
    if (!waiting.has(id))
      waiting.set(id, KHO.anhHung(id, priority).then(d => {
        DATA[id] = d;
        for (const [o, w] of wants)
          if (w == id)
            setHero(o, id);
      }).finally(() => waiting.delete(id)));
    return waiting.get(id);
  };

  const setHero = (o, id) => {
    if (o.hero?.id == id) {
      wants.delete(o);
      return;
    }
    if (o.hero) {
      o.g.remove(o.hero.root);
      o.hero.mesh.skeleton.dispose();
      dropExtras(o.hero);
      o.hero = null;
    }
    if (!has(id)) {
      wants.set(o, id);
      fetchHero(id, 'high').catch(() => {});
      return;
    }
    wants.delete(o);
    const m = model(id), root = new T.Group();
    const bones = m.heads.map((h, i) => {
      const b = new T.Bone(), p = m.parent[i];
      b.name = BONES[i];
      b.position.copy(h);
      if (p >= 0)
        b.position.sub(m.heads[p]);
      return b;
    });
    bones.forEach((b, i) => (m.parent[i] < 0 ? root : bones[m.parent[i]]).add(b));
    const mesh = new T.SkinnedMesh(m.g, m.mat);
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    root.add(mesh);
    mesh.scale.setScalar(UNIT);
    mesh.bind(new T.Skeleton(bones, m.inv), new T.Matrix4().makeScale(UNIT, UNIT, UNIT));
    o.g.add(root);
    o.hero = {id, root, mesh, bones, m, time: game.tg || 0, idle: 1, jump: 0, pose: 0, arms: 0};
    addExtras(o.hero, bones, at);
  };

  // ---- trộn dáng
  const world = Array.from({length: N}, () => new T.Quaternion());
  const q = new T.Quaternion(), q1 = new T.Quaternion(), v = new T.Vector3();
  const HIPS = at('Hips');
  let hipY = 0;

  // f là số khung (có phần lẻ); w = 1 là thay hẳn dáng đang có
  const mix = (name, f, w, loop) => {
    if (w <= .002)
      return;
    const c = CLIP[name];
    f = loop ? (f % c.n + c.n) % c.n : cl(f, 0, c.n - 1);
    const a = Math.floor(f), b = loop ? (a + 1) % c.n : Math.min(a + 1, c.n - 1), u = f - a;
    for (let i = 0; i < N; i++) {
      q.fromArray(c.q, (a * N + i) * 4).slerp(q1.fromArray(c.q, (b * N + i) * 4), u);
      w >= 1 ? world[i].copy(q) : world[i].slerp(q, w);
    }
    const y = c.y[a] * (1 - u) + c.y[b] * u;
    hipY += (y - hipY) * Math.min(1, w);
  };

  // Đứng yên: đúng dáng trong ảnh mẫu (góc từng xương do tools/hero/stand-pose.py tính), thêm nhịp thở nhẹ
  const mixStand = ({q: Q, y}, t, w) => {
    if (w <= .002)
      return;
    const breath = Math.sin(t * 1.9);
    for (let i = 0; i < N; i++) {
      const top = !/Hips|Leg|Foot/.test(BONES[i]);
      q.copy(Q[i]);
      if (top)
        q.premultiply(q1.setFromAxisAngle(X, .012 * breath + (/Arm|Hand/.test(BONES[i]) ? .012 * Math.sin(t * 1.9 - .7) : 0)));
      w >= 1 ? world[i].copy(q) : world[i].slerp(q, w);
    }
    hipY += (y - hipY) * w;
  };

  // Khung `o` (runner-rig.js) giữ các dáng riêng của game. Bên x dương của khung là tay trái, chân trái của nhân vật.
  const X = new T.Vector3(1, 0, 0), Z = new T.Vector3(0, 0, 1);
  const down = {Left: new T.Quaternion().setFromAxisAngle(Z, -ARM_DOWN), Right: new T.Quaternion().setFromAxisAngle(Z, ARM_DOWN)};
  const PUPPET = BONES.map(n => {
    const side = n.startsWith('Left') ? 'Left' : n.startsWith('Right') ? 'Right' : '', part = n.slice(side.length);
    const arm = side == 'Left' ? 'R' : 'L', leg = side == 'Left' ? 'r' : 'l';
    if (part == 'Hips') return {chain: o => [o.hong]};
    if (part == 'Neck' || part == 'Head') return {chain: o => [o.dau]};
    if (part == 'Arm') return {chain: o => [o[arm][0]], down: down[side], arm: true};
    if (part == 'ForeArm' || part == 'Hand') return {chain: o => o[arm], down: down[side], arm: true};
    if (part == 'UpLeg') return {chain: o => [o[leg][0]]};
    if (part == 'Leg') return {chain: o => o[leg].slice(0, 2)};
    if (part == 'Foot') return {chain: o => o[leg]};
    return {chain: o => [o.than]};
  });
  const mixPuppet = (o, w, armsOnly) => {
    if (w <= .002)
      return;
    PUPPET.forEach((p, i) => {
      if (armsOnly && !p.arm)
        return;
      q.copy(o.th.quaternion);
      for (const e of p.chain(o))
        q.multiply(e.quaternion);
      if (p.down)
        q.multiply(p.down);
      world[i].slerp(q, w);
    });
  };

  const poseHero = (o, r) => {
    const h = o.hero;
    if (!h)
      return;
    h.root.visible = !!h.m.ready; // ảnh màu chưa giải mã xong thì chưa vẽ, kẻo ra người đen
    const dt = cl(game.tg - h.time, 0, .1), ease = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k));
    h.time = game.tg;
    setExposure(game.R.toneMappingExposure);
    const special = r.st > 0 || r.dangC;
    h.idle = ease(h.idle, r.v < 1 ? 1 : 0, 10);
    h.jump = ease(h.jump, r.h > .02 && !special ? 1 : 0, 20);
    h.pose = ease(h.pose, special ? 1 : 0, 16);
    h.arms = ease(h.arms, r.ra && !special ? 1 : 0, 22);

    mix('run', (r.m / STRIDE + r.i * .37) * CLIP.run.n, 1, true);
    if (h.m.stand)
      mixStand(h.m.stand, game.tg + r.i * 1.3, h.idle);
    else
      mix('idle', (game.tg + r.i * 1.3) / CLIP.idle.dt, h.idle, true);
    mix('jump', cl((VJ - r.vh) / (2 * VJ), 0, 1) * (CLIP.jump.n - 1), h.jump);
    mixPuppet(o, h.arms, true);
    mixPuppet(o, h.pose);

    const {bones, m} = h;
    for (let i = 0; i < N; i++) {
      const p = m.parent[i];
      p < 0 ? bones[i].quaternion.copy(world[i]) : bones[i].quaternion.copy(world[p]).invert().multiply(world[i]);
    }
    const head = m.heads[HIPS], b = bones[HIPS].position;
    b.set(head.x, head.y + hipY * (h.m.stand ? h.idle + (1 - h.idle) * head.y / .86 : head.y / .86), head.z);
    if (h.pose > .002)
      b.lerp(v.copy(head).applyQuaternion(o.th.quaternion).add(o.th.position), h.pose);
    holdProp(h, h.idle * (1 - h.pose) * (1 - h.arms));
    poseExtras(h, bones, r, dt, game.tg);
  };

  // Nạp sẵn cả tám người lúc còn ở menu, mỗi nhịp một người để trang không khựng
  // Bản web thì tải về trước đã, lúc cảnh dựng xong
  const ids = KHO ? KHO.dsAnhHung.slice() : Object.keys(DATA);
  const next = async () => {
    const id = ids.pop();
    if (!id)
      return;
    if (KHO)
      try { await fetchHero(id, 'low'); } catch {} // chưa về được thì ai chọn tới sẽ tải lại
    if (has(id))
      model(id);
    setTimeout(next, 60);
  };
  // điện thoại thì khỏi: mỗi người tốn cả chục MB, ai xuất hiện mới tải người đó
  // trong xã thì chờ tới lúc người chơi đổi nhân vật (village/screens.js): khách chỉ ngắm cảnh khỏi tải gần 6 MB
  let daNap = false;
  const napTuong = () => {
    if (daNap || SUC || !KHO) return;
    daNap = true;
    setTimeout(next, 300);
  };
  if (!KHO) next();
  else if (!game.vung) game.khiXong.push(napTuong);

  Object.assign(game, {setHero, poseHero, napTuong});
}
