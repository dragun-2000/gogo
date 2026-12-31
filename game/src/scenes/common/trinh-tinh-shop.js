// Quán xe đạp điện Trịnh Tình, góc đông nam ngã tư Thạch Quảng (20,27973° B, 105,52166° Đ).
// Biển hiệu, mái tôn, hai gian chép theo ảnh đường phố tháng 5/2022; đồ nghề và xe bày trong quán là thêm vào cho đúng nghề.
// Số điện thoại trên biển do người dùng đưa (29/12/2026).
import * as T from 'three';

const XANH = '#2f86c8', NGOC = '#128a72', CAM = '#e2502f', CHAM = '#1c3f86';

// xe điện nhìn ngang, vẽ trên biển; s là bề dài xe
function veXe(c, x, y, s, mau, lat) {
  c.save();
  c.translate(x, y);
  c.scale(lat ? -s : s, s);
  c.lineCap = c.lineJoin = 'round';
  const net = (q, w, m) => {
    c.beginPath();
    q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p));
    c.lineWidth = w;
    c.strokeStyle = m;
    c.stroke();
  };
  for (const a of [-.34, .34]) {
    c.beginPath();
    c.arc(a, .3, .125, 0, 7);
    c.lineWidth = .055;
    c.strokeStyle = '#20262b';
    c.stroke();
    c.beginPath();
    c.arc(a, .3, .05, 0, 7);
    c.fillStyle = '#9aa3a8';
    c.fill();
  }
  net([[.34, .3], [.25, -.02], [.19, -.3]], .05, '#4c555b');
  net([[.27, -.32], [.1, -.35]], .035, '#20262b');
  net([[.17, -.36], [.12, -.47]], .015, '#20262b');
  c.fillStyle = mau;
  c.beginPath(); // yếm trước, sàn để chân, thân sau
  c.moveTo(.25, -.24);
  c.quadraticCurveTo(.33, -.02, .2, .26);
  c.lineTo(-.14, .27);
  c.quadraticCurveTo(-.34, .28, -.47, .12);
  c.quadraticCurveTo(-.46, -.04, -.3, -.07);
  c.lineTo(-.06, -.05);
  c.quadraticCurveTo(-.03, .12, .04, .17);
  c.lineTo(.13, .16);
  c.quadraticCurveTo(.17, -.05, .15, -.24);
  c.fill();
  net([[-.42, -.1], [-.08, -.1]], .075, '#23282c');
  c.beginPath();
  c.arc(.26, -.2, .045, 0, 7);
  c.fillStyle = '#fff6cf';
  c.fill();
  c.restore();
}

export function quanTrinhTinh(canh) {
  const {grp, st, EA, box, cyl, add, M, wall, inn, roofM, tx, DP, chau, dark} = canh;
  const w = 11, sau = 4;
  const g = grp(st(-13.2, 11), EA); // +x về nam (bên phải khi đứng ngoài đường nhìn vào), +z ra đường

  const chu = (c, t, x, y, co, mau, rong, vien, kieu = 800) => {
    do
      c.font = `${kieu} ${co}px "Segoe UI",Arial`;
    while (c.measureText(t).width > rong && (co *= .97));
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (vien) {
      c.lineJoin = 'round';
      c.lineWidth = co * .14;
      c.strokeStyle = vien;
      c.strokeText(t, x, y);
    }
    c.fillStyle = mau;
    c.fillText(t, x, y);
  };
  const bang = (p, W, H, px, ve, x, y, z, ry = 0) => {
    const e = add(p, new T.PlaneGeometry(W, H), M('#fff', {map: tx(px, Math.round(px * H / W), ve), roughness: .5}), x, y + H / 2, z);
    e.rotation.y = ry;
    return e;
  };

  // ---- hai gian nhà mở mặt trước
  const vang = wall('#e8dfc6');
  box(g, w, .14, sau + 3, M('#cfc9bb', {map: DP.btong.map, roughness: .85}), 0, 0, -sau / 2 + 1.5);
  box(g, w, 3.4, .16, vang, 0, 0, -sau);
  for (const x of [-w / 2 + .08, -1.2, w / 2 - .08])
    box(g, .16, 3.4, sau, vang, x, 0, -sau / 2);
  box(g, 4.1, 2.8, .1, DP.phong.workshop, -3.35, .14, -sau + .12);
  add(g, new T.BoxGeometry(w + .5, .1, sau + .4), roofM('grey', w, 4), 0, 3.5, -sau / 2, {r: [.04, 0, 0]});
  for (const x of [-w / 2 + .1, -1.2, w / 2 - .1])
    box(g, .3, 3.2, .3, XANH, x, 0, 0);
  // mái hiên tôn, cột sắt
  add(g, new T.BoxGeometry(w + .4, .07, 3.5), roofM('green', w, 4), 0, 3.12, 1.7, {r: [.09, 0, 0]});
  box(g, w + .4, .16, .06, XANH, 0, 2.84, 3.42);
  for (const x of [-w / 2 + .1, -1.2, w / 2 - .1])
    cyl(g, .045, 2.9, '#c3c8ca', x, 0, 3.3);

  // ---- biển lớn trên mái hiên
  const BW = 9.6, BH = 3.1, by = 3.32, bz = 1.5;
  box(g, BW + .24, BH + .24, .16, XANH, 0, by - .12, bz - .1);
  bang(g, BW, BH, 1536, (c, W, H) => {
    const n = c.createLinearGradient(0, 0, 0, H);
    n.addColorStop(0, '#fdfdf8');
    n.addColorStop(1, '#e6f0f4');
    c.fillStyle = n;
    c.fillRect(0, 0, W, H);
    // dấu hiệu TT nền vàng
    c.fillStyle = '#f3c92f';
    c.beginPath();
    c.roundRect(W * .255, H * .045, W * .125, H * .235, H * .03);
    c.fill();
    chu(c, 'TT', W * .3175, H * .135, H * .17, '#1b1d1f', W * .1, null, 'italic 900');
    chu(c, 'XE ĐẠP ĐIỆN', W * .3175, H * .24, H * .055, '#1b1d1f', W * .11);
    chu(c, 'TRỊNH TÌNH', W * .565, H * .165, H * .225, NGOC, W * .34, '#fff');
    chu(c, 'XE ĐẠP ĐIỆN', W * .5, H * .475, H * .36, CAM, W * .6, '#fff', 900);
    chu(c, 'CHUYÊN MUA BÁN - SỬA CHỮA - BẢO HÀNH XE ĐẠP ĐIỆN', W * .5, H * .775, H * .15, CHAM, W * .93);
    chu(c, 'ĐC: THÔN PHỐ - THẠCH QUẢNG - THẠCH THÀNH - TH', W * .27, H * .915, H * .062, '#2c5d50', W * .47, null, 600);
    chu(c, 'ĐT: 0943 019 380', W * .76, H * .91, H * .115, CAM, W * .4);
    veXe(c, W * .1, H * .38, H * .55, '#a9dcd2');
    veXe(c, W * .9, H * .38, H * .55, XANH, true);
  }, 0, by, bz);
  for (const x of [-4.4, 0, 4.4]) // khung sắt đỡ biển, đèn rọi
    box(g, .07, 3.4, .07, '#7c8488', x, 3, bz - .3);
  for (const x of [-3.2, 0, 3.2]) {
    add(g, new T.CylinderGeometry(.025, .025, 1, 6), '#2a2e31', x, by + BH + .32, bz + .35, {r: [1.2, 0, 0]});
    box(g, .4, .12, .2, '#2a2e31', x, by + BH + .42, bz + .82);
  }

  // ---- xe đạp điện: bánh nhỏ, giỏ trước, hộp ắc quy dưới yên. Đầu xe về +x
  const inox = DP.inox, ong = (p, a, b, r, m) => {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), e = add(p, new T.CylinderGeometry(r, r, d.length(), 7), m);
    e.position.copy(A).add(B).multiplyScalar(.5);
    e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  };
  const xe = (x, y, z, ry, mau) => {
    const q = new T.Group(), sn = M(mau, {roughness: .25, metalness: .2});
    q.position.set(x, y, z);
    q.rotation.y = ry;
    g.add(q);
    for (const a of [-.56, .56]) {
      add(q, new T.TorusGeometry(.23, .04, 8, 22), dark, a, .27, 0);
      add(q, new T.CylinderGeometry(a < 0 ? .1 : .05, a < 0 ? .1 : .05, .1, 12), '#8d9396', a, .27, 0, {r: [Math.PI / 2, 0, 0]});
      for (let i = 0; i < 3; i++)
        add(q, new T.BoxGeometry(.42, .014, .014), inox, a, .27, 0, {r: [0, 0, i * 1.047]});
      add(q, new T.TorusGeometry(.285, .022, 5, 12, 2.2), sn, a, .27, 0, {r: [0, 0, .45]});
    }
    ong(q, [.56, .27, 0], [.4, .98, 0], .024, inox);
    ong(q, [.45, .68, 0], [.12, .32, 0], .04, sn);
    ong(q, [.12, .32, 0], [-.22, .3, 0], .04, sn);
    ong(q, [-.22, .3, 0], [-.3, .82, 0], .032, sn);
    ong(q, [-.22, .3, 0], [-.56, .27, 0], .024, sn);
    box(q, .26, .34, .15, '#2a2f33', -.36, .33, 0);
    box(q, .27, .05, .16, sn, -.36, .52, 0);
    box(q, .34, .07, .2, '#22262a', -.3, .8, 0);
    box(q, .34, .05, .18, '#22262a', -.66, .72, 0);
    ong(q, [-.52, .72, 0], [-.56, .27, .07], .014, inox);
    add(q, new T.CylinderGeometry(.016, .016, .56, 6), '#26282a', .37, 1.02, 0, {r: [Math.PI / 2, 0, 0]});
    for (const s of [-1, 1]) {
      add(q, new T.CylinderGeometry(.024, .024, .12, 7), dark, .34, 1.02, s * .28, {r: [Math.PI / 2, 0, 0]});
      box(q, .12, .025, .08, '#33383b', -.05 + s * .1, .28 - s * .09, s * .15);
    }
    for (const [a, b, c, d] of [[.24, .02, .3, 0], [.02, .2, .3, -.12], [.02, .2, .3, .12]]) // giỏ
      box(q, a, b, c, '#5d666b', .6 + d, .74, 0);
    for (const s of [-1, 1])
      box(q, .24, .2, .015, '#5d666b', .6, .74, s * .15);
    add(q, new T.SphereGeometry(.055, 10, 7), '#fff6d8', .5, .68, 0);
  };
  const MAU = [CAM, '#a9dcd2', XANH, '#f0c838', '#e9ecec', '#b32b45'];
  for (let i = 0; i < 6; i++) // xe bày trước gian phải
    xe(-.4 + i * 1.02, 0, 4.35, -Math.PI / 2 + .3, MAU[i]);

  // ---- gian phải: xưởng sửa. Xe trên bàn nâng, bảng đồ nghề, kệ lốp, kệ ắc quy
  box(g, 1.9, .12, .7, '#c9352c', 1.1, .62, -1.3);
  for (const s of [-1, 1])
    add(g, new T.BoxGeometry(1.3, .07, .08), '#3b4145', 1.1, .38, -1.3 + s * .2, {r: [0, 0, s * .38]});
  box(g, 1.7, .08, .7, '#3b4145', 1.1, .14, -1.3);
  xe(1.1, .74, -1.3, .0, '#2fa58c');
  bang(g, 3, 1.5, 512, (c, W, H) => { // bảng treo đồ nghề
    c.fillStyle = '#2b5f86';
    c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(10,30,48,.55)';
    for (let x = 10; x < W; x += 18)
      for (let y = 10; y < H; y += 18)
        c.fillRect(x, y, 3, 3);
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { // cờ lê từ nhỏ tới lớn
      const x = W * (.07 + i * .055), l = H * (.2 + i * .022);
      c.strokeStyle = '#d5dadd';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x, H * .12);
      c.lineTo(x, H * .12 + l);
      c.stroke();
      c.lineWidth = 5;
      for (const y of [H * .11, H * .13 + l]) {
        c.beginPath();
        c.arc(x, y, 7, 0, 7);
        c.stroke();
      }
    }
    ['#e2502f', '#f3c92f', '#e2502f', '#2fa58c', '#f3c92f', '#e2502f'].forEach((m, i) => { // tua vít, kìm
      const x = W * (.62 + i * .063);
      c.strokeStyle = '#d5dadd';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x, H * .28);
      c.lineTo(x, H * .5);
      c.stroke();
      c.strokeStyle = m;
      c.lineWidth = 13;
      c.beginPath();
      c.moveTo(x, H * .13);
      c.lineTo(x, H * .27);
      c.stroke();
    });
    chu(c, 'SỬA CHỮA · BẢO HÀNH', W * .5, H * .79, H * .19, '#fff', W * .9);
  }, 1.1, 1.65, -sau + .1);
  box(g, 3, .08, .65, '#8a6a45', 1.1, .95, -sau + .45); // bàn thợ
  for (const x of [-.3, 2.5])
    box(g, .08, .85, .55, '#4b5257', x, .14, -sau + .45);
  for (const [x, m, a] of [[-.05, CAM, .4], [.55, '#3b4145', .3], [2.1, XANH, .45]])
    box(g, a, .24, .28, m, x, 1.03, -sau + .45);
  for (let k = 0; k < 2; k++) // lốp treo tường bên phải
    for (let i = 0; i < 5; i++)
      add(g, new T.TorusGeometry(.25, .045, 7, 18), dark, w / 2 - .3, 1.75 + k * .62, -3.5 + i * .55, {r: [0, .5, 0]});
  for (const y of [.35, .85]) { // kệ ắc quy, bộ sạc
    box(g, .5, .05, 2.6, '#aeb5b8', w / 2 - .45, y, -2.3);
    for (let i = 0; i < 6; i++) {
      box(g, .28, .24, .3, ['#23282c', CHAM, '#23282c'][i % 3], w / 2 - .45, y + .05, -3.4 + i * .43);
      box(g, .29, .06, .31, ['#f3c92f', CAM][i % 2], w / 2 - .45, y + .2, -3.4 + i * .43);
    }
  }
  for (const z of [-3.55, -1.05])
    box(g, .5, .95, .05, '#7c8488', w / 2 - .45, .14, z);
  // máy bơm hơi
  add(g, new T.CylinderGeometry(.2, .2, .8, 14), CAM, 3.5, .5, -.7, {r: [0, 0, Math.PI / 2]});
  box(g, .34, .26, .26, '#30363a', 3.45, .7, -.7);
  for (const a of [-.28, .28])
    add(g, new T.CylinderGeometry(.09, .09, .3, 10), dark, 3.5 + a, .24, -.7, {r: [Math.PI / 2, 0, 0]});

  // ---- gian trái: chỗ khách ngồi đợi
  box(g, 1.9, .05, .8, '#c5312f', -3.4, .74, 1.7);
  for (const a of [-.85, .85])
    box(g, .06, .74, .65, '#8d2321', -3.4 + a, 0, 1.7);
  for (const [x, z, s] of [[-4.1, 1, -1], [-2.8, 1, -1], [-4.1, 2.45, 1], [-2.8, 2.45, 1]]) {
    box(g, .42, .05, .42, '#d9b777', x, .42, z);
    box(g, .42, .5, .05, '#d9b777', x, .45, z + s * .2);
    for (const a of [-.17, .17])
      for (const b of [-.17, .17])
        box(g, .04, .42, .04, '#d9b777', x + a, 0, z + b);
  }
  bang(g, 1.1, 1.7, 256, (c, W, H) => { // tấm biển đứng trong gian khách
    c.fillStyle = NGOC;
    c.fillRect(0, 0, W, H);
    veXe(c, W * .5, H * .3, W * .72, '#ffd84a');
    ['MUA BÁN', 'SỬA CHỮA', 'BẢO HÀNH'].forEach((t, i) => chu(c, t, W * .5, H * (.6 + i * .135), H * .1, '#fff', W * .86));
  }, -1.32, 1, -1.6, -Math.PI / 2);
  chau(g, -w / 2 + .5, 3.7, 1.1);
  chau(g, -1.2, 3.75, .9);

  // ---- biển đứng sát lề, hai mặt, người đi dọc đường nhìn thấy từ xa
  const b = grp(st(-19.3, 7.7), EA + Math.PI / 2);
  cyl(b, .06, 4.3, '#c3c8ca', 0, 0, 0);
  box(b, 1.5, 1.9, .12, XANH, 0, 2.3, 0);
  const mat2 = (c, W, H) => {
    c.fillStyle = '#fbfcf8';
    c.fillRect(0, 0, W, H);
    chu(c, 'TRỊNH TÌNH', W * .5, H * .13, H * .15, NGOC, W * .9);
    veXe(c, W * .5, H * .4, W * .5, XANH);
    chu(c, 'XE ĐẠP ĐIỆN', W * .5, H * .71, H * .15, CAM, W * .92, null, 900);
    chu(c, 'SỬA CHỮA · BẢO HÀNH', W * .5, H * .88, H * .1, CHAM, W * .9);
  };
  bang(b, 1.36, 1.76, 384, mat2, 0, 2.37, .07);
  bang(b, 1.36, 1.76, 384, mat2, 0, 2.37, -.07, Math.PI);
}
