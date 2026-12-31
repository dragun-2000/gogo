// Vẽ xã mỗi hình: người quanh mình, máy quay, bóng, bảng tên
import {TOC_BAY} from './skills.js';
import {nguoiXa} from './far-players.js';

export function veXa(game, {gocGan, chieu, nguoi, DU, datLai, giau, V, o, tuong, vt, cao, nen, chieuCua, vung, mat, quay, cong, moc, veNho, noi}) {
  const {cam, dang, poseHero, scene, ganAnhHung, me, gy, sky, sun, DP, R, INS, HET, nhan} = game;
  // ---- vẽ
  const datNguoi = (r, q, dt) => {
    Object.assign(r, {v: q.toc, h: q.h || 0, vh: q.vh || 0, m: q.di});
    const g = r.o.g;
    g.visible = r.o.bong.visible = true;
    r.o.cot.visible = r.o.kh.visible = false;
    r.gH += gocGan(q.huong - r.gH) * Math.min(1, dt * 12);
    chieu.veNguoi(q.goc || q, r, r.anh, Math.hypot(q.x - cam.position.x, q.z - cam.position.z));
    g.position.set(q.x, q.y + r.h + (q.bay || 0) + r.nangY, q.z);
    g.rotation.y = r.gH;
    dang(r.o, r);
    if (r.ra)
      chieu.tayChieu(r.o, r);
    game.tet?.dang?.(q.goc || q, r); // đang hưởng ứng ở đêm hội Tết: vỗ tay, nhảy múa (concert/hands.js)
    poseHero(r.o, r);
    r.o.bong.position.set(q.x, q.y + .03, q.z);
    r.o.bong.scale.setScalar(1 / (1 + (r.h + (q.bay || 0) * .2) * .8) * (1 + .45 * (r.o.hero?.idle || 0)));
  };

  const dam = nguoiXa(scene);
  const xepHinh = tam => {
    // 12 người gần nhất được một hình đầy đủ, còn lại dùng hình đơn giản (far-players.js); ai đang có hình thì giữ nguyên hình đó
    const L = [...nguoi.values()].filter(q => q.x != null);
    for (const q of L)
      q.d = Math.hypot(q.x - tam.x, q.z - tam.z) - (q.hinh ? 4 : 0);
    L.sort((p, q) => p.d - q.d);
    L.slice(DU.length - 1).forEach(q => { q.hinh = null; });
    const dung = new Set(L.map(q => q.hinh).filter(Boolean)), con = DU.slice(1).filter(r => !dung.has(r));
    for (const q of L.slice(0, DU.length - 1))
      if (!q.hinh) {
        q.hinh = con.pop();
        datLai(q.hinh);
        q.hinh.gH = q.huong;
      }
    for (const r of con)
      giau(r);
    return L;
  };

  let demNho = 0;
  const SUONG = [scene.fog.near, scene.fog.far];
  const tq = V(), vn = V();
  let daNap = false;
  o.ve = dt => {
    if (o.kieu == 'soi')
      return tuong.ve(dt);
    const di = o.kieu == 'di', tam = di ? vt : cao, t = game.tg;
    const L = xepHinh(tam);
    for (const q of L) {
      const k = Math.min(1, 1 - Math.exp(-dt * 9)), xa_ = Math.hypot(q.dx - q.x, q.dz - q.z);
      if (xa_ > (q.chieu & 128 ? 60 : 15))
        Object.assign(q, {x: q.dx, y: q.dy, z: q.dz});
      const x0 = q.x, z0 = q.z;
      q.x += (q.dx - q.x) * k;
      q.y += (q.dy - q.y) * k;
      q.z += (q.dz - q.z) * k;
      q.di += Math.hypot(q.x - x0, q.z - z0);
      if (q.hinh) {
        ganAnhHung(q.hinh, q.anh);
        // người đang nhảy: độ cao gửi về cao hơn mặt đất
        const c = nen.cao(q.x, q.z), h = c == null ? 0 : q.y - c;
        const cuoi = !!(q.chieu & 128);
        q.bay = 0;
        if (q.cuCuoi !== cuoi)
          chieu.cuoi(q, q.anh, q.cuCuoi = cuoi);
        if (cuoi && c != null)
          Object.assign(q, {bay: Math.max(0, h), y: Math.min(q.y, c)});
        const y = q.y;
        if (q.chieuCu != null && (q.chieu & 63) != (q.chieuCu & 63))
          chieu.tung(q, q.anh, q.chieu & 64 ? 1 : 0);
        q.chieuCu = q.chieu;
        datNguoi(q.hinh, !cuoi && h > .12 && h < 1.6 ? {...q, y: c, h, goc: q} : q, dt);
        q.y = y + q.bay;
      } else if (q.cuCuoi != null) { // xa quá, không còn hình
        chieu.quen(q);
        q.cuCuoi = q.chieuCu = null;
      }
    }
    dam.ve(o.kieu == 'nen' || document.body.dataset.tet ? [] : L, cam.position);
    if (di) {
      chieu.veNut(me.anh, vt.cuoi, vt.bayToi > 0);
      datNguoi(me, vt, dt);
    } else {
      chieu.quen(vt); // lên xem toàn cảnh rồi xuống thì đi bộ lại
      Object.assign(vt, {cuoi: false, dap: null, bay: 0, bayToi: 0});
      chieuCua(vt);
      giau(me);
    }

    vung?.nuoc(t);
    game.nuoc?.(t); // dòng nước, guồng nước Thác Mây
    vung?.capNhat(tam.x, -tam.z, di ? 0 : cao.cao, mat.moi);

    // máy quay
    let f = 60;
    if (di) {
      const cp = Math.cos(quay.pitch), y = vt.y + vt.h * .6 + vt.bay + (vt.cuoi ? 2.1 : 1.55), xa_ = quay.xa + (vt.cuoi ? 3.2 : 0);
      vn.set(-Math.sin(quay.yaw) * cp, Math.sin(quay.pitch), -Math.cos(quay.yaw) * cp);
      if (vt.cuoi)
        f = 60 + 12 * Math.min(1, vt.toc / TOC_BAY);
      let d = xa_;
      for (let s = .8; s < xa_; s += .25) {
        const px = vt.x + vn.x * s, pz = vt.z + vn.z * s;
        if (nen.khuat(px, pz) && y + vn.y * s < (nen.cao(px, pz) ?? 0) + 4.5) {
          d = Math.max(.9, s - .45);
          break;
        }
      }
      quay.xaThat += (d - quay.xaThat) * (1 - Math.exp(-dt * (d < quay.xaThat ? 22 : 4)));
      mat.e.set(vt.x + vn.x * quay.xaThat, y + vn.y * quay.xaThat + .25, vt.z + vn.z * quay.xaThat);
      const c = nen.cao(mat.e.x, mat.e.z);
      if (c != null)
        mat.e.y = Math.max(mat.e.y, c + .5);
      mat.l.set(vt.x, y, vt.z);
    } else {
      const y = nen.cao(cao.x, cao.z) ?? gy(cao.x, -cao.z), p = cao.pitch, d = cao.cao / Math.sin(p) * Math.cos(p);
      mat.e.set(cao.x - Math.sin(cao.yaw) * d, y + cao.cao, cao.z - Math.cos(cao.yaw) * d);
      mat.l.set(cao.x, y, cao.z);
      f = 50;
    }
    const sx = di ? 0 : cao.cao;
    scene.fog.near = SUONG[0] + sx * 1.5;
    scene.fog.far = SUONG[1] + sx * 3;
    cam.near = di ? .3 : Math.max(.3, cao.cao * .02);
    cam.far = di ? 12000 : 16000;
    const kk = mat.moi ? 1 : 1 - Math.exp(-dt * (di ? 16 : 6));
    if (mat.moi) {
      mat.ce = mat.e.clone();
      mat.cl = mat.l.clone();
      mat.moi = false;
    }
    mat.ce.lerp(mat.e, kk);
    mat.cl.lerp(mat.l, kk);
    cam.position.copy(mat.ce);
    cam.up.set(0, 1, 0);
    cam.lookAt(mat.cl);
    cam.fov = f * (cam.aspect < .8 ? 1.16 : 1);
    cam.updateProjectionMatrix();
    sky.position.copy(cam.position);
    sky.rotation.y = 1.1;

    const z = 24;
    tq.set(Math.round(mat.cl.x / z) * z, mat.cl.y, Math.round(mat.cl.z / z) * z);
    const k = tq.x + ',' + tq.z + o.kieu;
    if (k != mat.bong) {
      mat.bong = k;
      sun.target.position.copy(tq);
      sun.position.copy(tq).addScaledVector(DP.SUN, 150);
      sun.target.updateMatrixWorld();
      R.shadowMap.needsUpdate = true;
    }
    for (const i of INS)
      if (i.userData.far)
        i.visible = i.boundingSphere.center.distanceTo(cam.position) - i.boundingSphere.radius < i.userData.far;
    cong.man.material.opacity = .2 + .1 * Math.sin(t * 2.4);
    if (game.DGC) { // từ trên cao nhìn được xa hơn nên giữ thêm chi tiết
      const {he} = game.DGC;
      if (!di)
        game.DGC.he = he * 1.6;
      game.DGC.cap(cam.position);
      game.DGC.he = he;
    }
    game.nhinXa?.(di ? vt.x : cao.x, di ? vt.z : cao.z, di ? vt.bay || 0 : cao.cao);
    if (daNap)
      HET();
    else { // khung đầu vẽ hết một lượt để lưới chép sang card đồ họa rồi nhả bộ nhớ trang; đi tới đâu cũng khỏi khựng
      daNap = true;
      const L = [];
      scene.traverse(e => {
        if (e.geometry && !e.isInstancedMesh && !e.isSkinnedMesh)
          L.push([e, e.frustumCulled, e.visible]);
      });
      for (const [e] of L)
        e.frustumCulled = !(e.visible = true);
      HET.ep = 1;
      HET();
      for (const [e, f, v] of L)
        Object.assign(e, {frustumCulled: e.frustumCulled || f, visible: v});
    }

    // tên trên đầu
    const xaTen = di ? 28 : 400;
    const mocXa = cao.cao * 6 + 500;
    nhan.forEach(e => { e.hidden = true; });
    if (o.kieu != 'nen')
      for (const q of L) {
        const e = q.hinh && nhan[DU.indexOf(q.hinh) - 1];
        if (!e || Math.hypot(q.x - cam.position.x, q.z - cam.position.z) > xaTen)
          continue;
        vn.set(q.x, q.y + 2.05, q.z).project(cam);
        if (vn.z > 1 || Math.abs(vn.x) > 1.05)
          continue;
        e.hidden = false;
        if (e.textContent != q.ten)
          e.textContent = q.ten;
        e.className = 'ten';
        e.style.setProperty('--m', q.anh.mau);
        e.style.transform = `translate(-50%,-100%) translate(${(vn.x * .5 + .5) * innerWidth}px,${(-vn.y * .5 + .5) * innerHeight}px)`;
      }
    // tên địa danh khi nhìn từ trên cao: một chấm đúng chỗ, tên nhỏ cạnh chấm. Nơi gần xếp trước; tên nào không còn chỗ trống thì chỉ còn chấm
    const daDat = [], p2 = p => p.distanceTo(cam.position);
    for (const q of moc) {
      vn.copy(q.p).project(cam);
      q.xa = p2(q.p);
      const co = o.kieu == 'cao' && q.xa < mocXa && vn.z < 1 && Math.abs(vn.x) < .95 && Math.abs(vn.y) < .9;
      q.e.hidden = !co;
      if (co)
        q.x = (vn.x * .5 + .5) * innerWidth, q.y = (-vn.y * .5 + .5) * innerHeight, daDat.push(q);
    }
    daDat.sort((a, b) => (b.uu || 0) - (a.uu || 0) || a.xa - b.xa);
    const O = daDat.map(q => [q.x - 4, q.y - 4, q.x + 4, q.y + 4, q]);
    for (const q of daDat) {
      q.rong ||= q.e.firstChild.offsetWidth;
      const w = q.rong, h = 17, KIEU = [[-w / 2, -h - 5], [7, -h / 2], [-w - 7, -h / 2], [-w / 2, 6]];
      // giữ phía cũ nếu còn chỗ, để tên không nhảy qua lại khi kéo bản đồ
      const k = [q.phia ?? 0, 0, 1, 2, 3].find(k => { const x = q.x + KIEU[k][0], y = q.y + KIEU[k][1]; return !O.some(o => o[4] !== q && x < o[2] + 3 && x + w > o[0] - 3 && y < o[3] + 2 && y + h > o[1] - 2); });
      q.phia = k;
      q.e.style.transform = `translate(${q.x}px,${q.y}px)`;
      q.e.classList.toggle('kin', k == null);
      if (k == null) continue;
      const [x, y] = KIEU[k];
      q.e.firstChild.style.transform = `translate(${x}px,${y}px)`;
      O.push([q.x + x, q.y + y, q.x + x + w, q.y + y + h, q]);
    }
    if (o.kieu == 'di' && ++demNho % 6 == 0)
      veNho(vt, L, [cong], noi);
  };
  return {SUONG, soXa: () => dam.so};
}
