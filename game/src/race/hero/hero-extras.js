// Món rời của anh hùng: vũ khí gắn vào xương tay; áo choàng, lớp váy sau và mái tóc là những tấm mềm tự bay.
// Dữ liệu do tools/hero/add-extras.py ghi vào tệp anh hùng (prop, cape, skirt, hair).
import * as T from 'three';
import {heroMaterial} from './hero-shading.js';
import {SUC} from '../../graphics/device.js';

const STEP = 1 / 60, G = 9.8;

// Vải tính đủ tốn nhất trong mọi việc của bộ xử lý lúc đua đông người, nên chỉ dành cho vài người gần máy quay nhất.
// Người khác dùng bayNhe: cùng tấm vải, uốn theo công thức. SO: mấy người tính đủ; XA: xa hơn chừng này mét thì khỏi tính đủ;
// BU: khung hình chậm thì bù nhiều nhất mấy bước; LAP: số vòng kéo căng mỗi bước.
const SO = [5, 2, 1][SUC], XA = [30, 14, 9][SUC], BU = [4, 2, 2][SUC], LAP = [5, 4, 3][SUC];

export function heroExtras(game) {
  const texture = src => {
    const map = new T.Texture(), im = new Image();
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    im.onload = () => {
      map.image = im;
      map.needsUpdate = true;
    };
    im.src = src;
    return map;
  };

  // phần dùng chung cho mọi người chọn cùng anh hùng
  const loadExtras = d => {
    const out = {sheets: []};
    if (d.prop) {
      const g = new T.BufferGeometry(), map = texture(d.prop.img);
      g.setAttribute('position', new T.Float32BufferAttribute(d.prop.p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(d.prop.u, 2));
      g.setIndex(d.prop.i);
      const flat = g.toNonIndexed(); // cạnh lưỡi phải sắc nên không làm mượt hướng mặt
      flat.computeVertexNormals();
      out.prop = {bone: d.prop.bone, g: flat, mat: heroMaterial({map}, 1.05, d.prop.shine ? 2 : 0), stand: d.prop.stand && {q: new T.Quaternion(...d.prop.stand.q), c: new T.Vector3(...d.prop.stand.c)}};
    }
    for (const [kind, s] of [['skirt', d.skirt], ['cape', d.cape], ['hair', d.hair]]) {
      if (!s)
        continue;
      const {nc, nr, p, pin} = s, uv = [], index = [], links = [];
      const id = (r, c) => r * nc + c;
      const link = (a, b, k) => links.push(a, b, Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]), k);
      for (let r = 0; r < nr; r++)
        for (let c = 0; c < nc; c++) {
          uv.push(c / (nc - 1), 1 - r / (nr - 1));
          if (c < nc - 1) link(id(r, c), id(r, c + 1), 1);
          if (r < nr - 1) link(id(r, c), id(r + 1, c), 1);
          if (r < nr - 1 && c < nc - 1) {
            link(id(r, c), id(r + 1, c + 1), .4);
            link(id(r, c + 1), id(r + 1, c), .4);
            index.push(id(r, c), id(r + 1, c), id(r, c + 1), id(r, c + 1), id(r + 1, c), id(r + 1, c + 1));
          }
          if (r < nr - 2) link(id(r, c), id(r + 2, c), .25);
          if (c < nc - 2) link(id(r, c), id(r, c + 2), .6);
          if (c < nc - 4) link(id(r, c), id(r, c + 4), .3);
        }
      const map = texture(s.img);
      out.sheets.push({kind, bone: s.bone ?? 1, nc, nr, arm: s.arm ?? .11, wind: s.wind ?? 1, rest: Float32Array.from(p), pin, uv: Float32Array.from(uv), index: Uint16Array.from(index), links: Float32Array.from(links), mat: heroMaterial({map, alphaTest: kind == 'cape' ? 0 : .5, alphaToCoverage: kind != 'cape'}, 1, s.shine ? 1 : 0)});
    }
    return out;
  };

  const addExtras = (hero, bones, at) => {
    const {prop, sheets} = hero.m.extras;
    if (prop) {
      const mesh = new T.Mesh(prop.g, prop.mat);
      mesh.frustumCulled = false;
      bones[prop.bone].add(mesh);
      hero.prop = mesh;
    }
    hero.sheets = sheets.map(cape => {
      const g = new T.BufferGeometry(), pos = cape.rest.slice();
      g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
      g.setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3).setUsage(T.DynamicDrawUsage));
      g.setAttribute('uv', new T.BufferAttribute(cape.uv, 2));
      g.setIndex(new T.BufferAttribute(cape.index, 1));
      const mesh = new T.Mesh(g, cape.mat);
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      hero.root.add(mesh);
      if (cape.kind == 'hair')
        for (const z of [.03, .06]) { // thêm hai lớp phía trong để nhìn ngang mái tóc vẫn dày
          const inner = new T.Mesh(g, cape.mat);
          inner.position.z = z;
          inner.frustumCulled = false;
          mesh.add(inner);
        }
      return {d: cape, mesh, pos, old: pos.slice(), goal: pos.slice(), left: 0, fresh: true, at};
    });
  };

  // đứng yên thì cầm vũ khí đúng hướng trong ảnh mẫu; chạy thì cầm gọn. Xoay quanh chỗ nắm tay.
  const one = new T.Quaternion();
  const holdProp = (hero, w) => {
    const s = hero.m.extras.prop?.stand;
    if (!s)
      return;
    const {quaternion, position} = hero.prop;
    quaternion.copy(one).slerp(s.q, w);
    position.copy(s.c).applyQuaternion(quaternion).negate().add(s.c);
  };

  const dropExtras = hero => hero.sheets.forEach(s => s.mesh.geometry.dispose());

  // ---- vải: tính trong khung của người chạy (z dương là phía trước), nên gió chính là tốc độ chạy
  const m4 = new T.Matrix4(), mTop = new T.Matrix4(), inv = new T.Matrix4(), v = new T.Vector3();
  const a = Array.from({length: 13}, () => new T.Vector3());

  // Xếp hạng theo khoảng cách của khung hình trước: ai cũng ghi khoảng cách của mình, sang khung mới thì lấy ra SO người gần nhất
  let khung = -1, gan = new Map(), chon = new Set();
  const duocTinhDu = (hero, d) => {
    if (khung != game.tg) {
      khung = game.tg;
      chon = new Set([...gan].sort((x, y) => x[1] - y[1]).slice(0, game.DGC?.he < .5 ? Math.ceil(SO / 2) : SO).map(x => x[0])); // đang ở mức đồ họa Nhẹ thì còn một nửa
      gan = new Map();
    }
    if (d < XA)
      gan.set(hero, d);
    return chon.has(hero);
  };

  const poseExtras = (hero, bones, r, dt, time) => {
    if (!hero.sheets.length)
      return;
    hero.root.updateWorldMatrix(true, false);
    const d = v.setFromMatrixPosition(hero.root.matrixWorld).distanceTo(game.cam.position), du = duocTinhDu(hero, d);
    if (!du) {
      // càng xa càng ít tính lại; giữa hai lần thì vải đi theo người
      hero.nghi = (hero.nghi ?? r.i) + 1;
      if (d > XA && hero.nghi % (d > 2.5 * XA ? 4 : 2) && hero.sheets[0].nhe)
        return;
    }
    hero.root.updateWorldMatrix(false, true);
    inv.copy(hero.root.matrixWorld).invert();
    for (const c of hero.sheets) {
      if (SUC) // hai lớp tóc trong chỉ để nhìn sát mới thấy dày
        for (const e of c.mesh.children)
          e.visible = du;
      du ? poseSheet(c, hero, bones, r, dt, time) : bayNhe(c, hero, bones, r, time);
    }
  };

  // đặt tấm vải theo xương, chưa có gió: kết quả ở c.goal
  const theoXuong = ({d, goal, at}, hero, bones) => {
    const n = d.nc * d.nr, head = at('Head'), top = d.kind == 'hair' ? d.nc * 3 : 0; // chân tóc bám theo đầu, đuôi tóc theo gáy
    m4.multiplyMatrices(inv, bones[d.bone].matrixWorld).multiply(hero.m.inv[d.bone]);
    mTop.multiplyMatrices(inv, bones[head].matrixWorld).multiply(hero.m.inv[head]);
    for (let i = 0; i < n; i++)
      v.fromArray(d.rest, i * 3).applyMatrix4(i < top ? mTop : m4).toArray(goal, i * 3);
  };

  // Vải nhẹ: xoay cả tấm ra sau quanh mép trên theo tốc độ chạy, thêm gợn sóng. Không va chạm, không kéo căng.
  const bayNhe = (c, hero, bones, r, time) => {
    const {nc, nr, kind} = c.d, {pos, goal} = c, cape = kind == 'cape';
    theoXuong(c, hero, bones);
    const gio = Math.min(r.v || 0, 13) / 13, nga = (cape ? .85 : kind == 'hair' ? .5 : .6) * gio + (cape ? .06 : .02), s = Math.sin(nga), k = Math.cos(nga), lan = (.02 + .06 * gio) * (cape ? 1 : .5);
    for (let j = 0; j < nc; j++) {
      const oy = goal[j * 3 + 1], oz = goal[j * 3 + 2];
      for (let i = 0; i < nr; i++) {
        const q = (i * nc + j) * 3, u = i / (nr - 1), y = goal[q + 1] - oy, z = goal[q + 2] - oz;
        const f = Math.sin(time * 11 - i * .75 + j * .55 + r.i) * lan * u;
        pos[q] = goal[q] + f * .5;
        pos[q + 1] = Math.max(.03, oy + y * k - z * s);
        pos[q + 2] = oz + y * s + z * k - Math.abs(f);
      }
    }
    c.fresh = c.nhe = true; // tới gần lại thì phần tính đủ nối tiếp từ dáng này
    c.left = 0;
    veLai(c);
  };

  const layOver = (pos, n, {d, pos: low}) => {
    const {nc, nr} = d;
    for (let i = 0; i < n; i++) {
      const k = i * 3, x = pos[k], y = pos[k + 1];
      if (y > low[(nc >> 1) * 3 + 1] + .05)
        continue;
      let row = 0;
      while (row < nr - 2 && low[((row + 1) * nc + (nc >> 1)) * 3 + 1] > y)
        row++;
      let z = 9;
      for (let q = row; q < row + 2; q++) {
        let near = q * nc;
        for (let c = 1; c < nc; c++)
          if (Math.abs(low[(q * nc + c) * 3] - x) < Math.abs(low[near * 3] - x))
            near = q * nc + c;
        z = Math.min(z, low[near * 3 + 2]);
      }
      pos[k + 2] = Math.min(pos[k + 2], z - .035);
    }
  };

  const poseSheet = (c, hero, bones, r, dt, time) => {
    const d = c.d, hair = d.kind == 'hair', cape = d.kind == 'cape', under = hero.sheets.filter(s => s.d.kind == 'skirt' && d.kind != 'skirt' || s.d.kind == 'cape' && hair);
    const {nc, nr, pin, links} = d, {pos, old, goal, at} = c, n = nc * nr;
    // lấy vị trí các xương ngay trong khung người chạy
    const spot = (i, name) => a[i].setFromMatrixPosition(bones[at(name)].matrixWorld).applyMatrix4(inv);
    theoXuong(c, hero, bones);
    if (c.fresh || dt <= 0 && c.left > 1) {
      if (!c.nhe)
        pos.set(goal);
      old.set(pos);
      c.fresh = c.nhe = false;
    }
    spot(0, 'LeftUpLeg');
    spot(1, 'LeftLeg');
    spot(2, 'LeftFoot');
    spot(3, 'RightUpLeg');
    spot(4, 'RightLeg');
    spot(5, 'RightFoot');
    spot(6, 'Hips');
    a[7].addVectors(a[1], a[4]).multiplyScalar(.5).lerp(a[6], .35);
    spot(8, 'Spine');
    spot(9, 'LeftArm');
    spot(10, 'LeftForeArm');
    spot(11, 'RightArm');
    spot(12, 'RightForeArm');
    const caps = [[a[0], a[1], .115], [a[1], a[2], .11], [a[3], a[4], .115], [a[4], a[5], .11], [a[6], a[7], .2], [a[8], a[6], .13], [a[9], a[10], d.arm], [a[11], a[12], d.arm], [a[2], a[2], .16], [a[5], a[5], .16]]; // hai chỗ cuối: bàn chân đá ra sau

    c.left = Math.min(c.left + dt, STEP * BU);
    while (c.left >= STEP) {
      c.left -= STEP;
      const wind = Math.min(r.v || 0, 13) * (cape ? 1 : .45), t = time - c.left;
      for (let i = 0; i < n; i++) {
        const row = i / nc | 0, col = i % nc, k = i * 3, u = row / (nr - 1);
        const flutter = Math.sin(t * 11 - row * .75 + col * .55 + r.i) + .5 * Math.sin(t * 17 + col * 1.4);
        const rest = (cape ? d.wind : .3) * hero.idle * u * (1 + .25 * Math.sin(t * 1.3 + r.i) + .1 * flutter); // đứng yên: gió nhẹ thổi lệch như ảnh mẫu
        const push = [flutter * .12 * wind * u + 4.6 * rest, wind * .16 * u + flutter * .12 * wind * u + 1.2 * rest, -wind * (.72 + .08 * flutter) - 2.6 * rest];
        for (let e = 0; e < 3; e++) {
          const p = pos[k + e], vel = (p - old[k + e]) * .955;
          old[k + e] = p;
          pos[k + e] = p + vel + (push[e] - (e == 1 ? G : 0)) * STEP * STEP;
        }
      }
      for (let it = 0; it < LAP; it++) {
        for (let e = 0; e < links.length; e += 4) { // mỗi mối nối bốn số: hai đầu, độ dài, độ cứng
          const p = links[e] * 3, q = links[e + 1] * 3, len = links[e + 2], k = links[e + 3], x = pos[q] - pos[p], y = pos[q + 1] - pos[p + 1], z = pos[q + 2] - pos[p + 2];
          const l = Math.hypot(x, y, z) || 1e-6, s = (l - len) / l * .5 * k;
          pos[p] += x * s;
          pos[p + 1] += y * s;
          pos[p + 2] += z * s;
          pos[q] -= x * s;
          pos[q + 1] -= y * s;
          pos[q + 2] -= z * s;
        }
        for (let i = 0; i < n; i++) {
          const w = pin[i], k = i * 3;
          if (w > 0)
            for (let e = 0; e < 3; e++)
              pos[k + e] += (goal[k + e] - pos[k + e]) * w;
          if (hair || i < nc)
            continue;
          for (let j = w >= .5 ? 6 : 0; j < caps.length; j++) { // đẩy vải ra khỏi hông, chân, tay, luôn về phía sau; chỗ ghim chặt chỉ tránh tay
            const [s, f, R] = caps[j];
            const bx = f.x - s.x, by = f.y - s.y, bz = f.z - s.z, px = pos[k] - s.x, py = pos[k + 1] - s.y, pz = pos[k + 2] - s.z;
            const h = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-6)));
            const x = px - bx * h, y = py - by * h, z = pz - bz * h;
            if (x * x + y * y < R * R && z > -Math.sqrt(R * R - x * x - y * y) && z < R * 1.6)
              pos[k + 2] += (-Math.sqrt(R * R - x * x - y * y) - z) * .7;
          }
          if (pos[k + 1] < .03)
            pos[k + 1] = .03;
        }
      }
      for (const low of under) // lớp ngoài luôn nằm ngoài: váy, rồi áo choàng, rồi tóc
        layOver(pos, n, low);
    }
    veLai(c);
  };

  const veLai = ({mesh: {geometry: g}}) => {
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  };

  return {loadExtras, addExtras, dropExtras, holdProp, poseExtras};
}
