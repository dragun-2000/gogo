// Hình của chiêu. Ở đây là phần chung: dấu báo trên mặt đường để người chơi biết mà né, và hình đơn giản
// theo kiểu ra đòn, dùng cho chiêu ở xa hoặc khi có quá nhiều chiêu một lúc.
// Hình riêng của từng chiêu (rồng nước, chim lạc...) nằm trong thư mục chieu/.
import * as T from 'three';
import {LOAI_CHIEU} from '../../data/heroes.js';
import {khoChieu} from './effects/pool.js';


export function chieuHinh(game) {
  const {scene, P, W, cl, lp, ra, TAU, RC, me, hat, huong, cv} = game;
  const XA = 70; // xa hơn chừng này thì không vẽ
  const {veRieng, dungSan} = khoChieu(game);

  // ---- kho hình dùng lại, mỗi khung chỉ đổi chỗ và đổi màu
  // Không cộng sáng: cảnh ban ngày vốn sáng, cộng thêm là màu cháy thành trắng
  const sang = (o = {}) => new T.MeshBasicMaterial({
    transparent: true, opacity: .85, depthWrite: false, side: T.DoubleSide, toneMapped: false, ...o
  });
  const nhieu = (g, m, n) => {
    const e = new T.InstancedMesh(g, m, n);
    e.count = 0;
    e.frustumCulled = false;
    e.renderOrder = 4;
    e.setColorAt(0, new T.Color('#fff'));
    scene.add(e);
    return e;
  };
  const satDat = {polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4};
  const NH = {
    cau: nhieu(new T.IcosahedronGeometry(.2, 2), sang({opacity: 1}), 12),
    duoi: nhieu(new T.ConeGeometry(.18, 1.5, 10, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -.75), sang({opacity: .5}), 12),
    vong: nhieu(new T.RingGeometry(.84, 1, 44).rotateX(-Math.PI / 2), sang(satDat), 96),
    vien: nhieu(new T.RingGeometry(.975, 1, 72).rotateX(-Math.PI / 2), sang({...satDat, opacity: .7}), 24), // vòng rộng: chỉ kẻ viền, kẻo thành mảng màu che đường
    khoa: nhieu(new T.TorusGeometry(.46, .045, 8, 32).rotateX(Math.PI / 2), sang({opacity: .95}), 24),
    vet: nhieu(new T.PlaneGeometry(.045, .5), sang({opacity: .5}), 72),
    mu: nhieu(new T.PlaneGeometry(.07, 1.5).rotateX(-Math.PI / 2), sang({opacity: .7}), 60)
  };
  const mau = new T.Color();
  const dat = (k, p, ry, s, c, do_ = 1, rz = 0, rx = 0) => {
    const e = NH[k];
    if (e.count >= e.instanceMatrix.count)
      return;
    e.setColorAt(e.count, mau.set(c).multiplyScalar(do_));
    game.dm(e, p, ry, s, rz, rx);
  };

  // Dải phủ mặt đường, uốn theo đường cong: hai mép kẻ đậm để thấy rõ chỗ trống mà né
  const soc = cv(64, 64, c => {
    c.fillStyle = 'rgba(255,255,255,.34)';
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = 'rgba(255,255,255,.3)';
    for (const y of [-64, 0, 64]) {
      c.beginPath();
      c.moveTo(0, y); c.lineTo(64, y + 64); c.lineTo(64, y + 90); c.lineTo(0, y + 26);
      c.fill();
    }
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 4, 64);
    c.fillRect(60, 0, 4, 64);
  });
  soc.wrapT = T.RepeatWrapping;
  const DAI = [...Array(6)].map(() => {
    const n = 14, g = new T.BufferGeometry(), I = [];
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('uv', new T.BufferAttribute(Float32Array.from({length: n * 4}, (_, i) => i % 2 ? (i >> 2) * .9 : i % 4 ? 1 : 0), 2));
    for (let i = 0; i < n - 1; i++)
      I.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    g.setIndex(I);
    const e = new T.Mesh(g, sang({...satDat, map: soc}));
    e.frustumCulled = false;
    e.visible = false;
    e.renderOrder = 3;
    scene.add(e);
    return e;
  });

  // Mặt đường nứt
  const nut = cv(256, 256, c => {
    const h = c.createRadialGradient(128, 128, 10, 128, 128, 126);
    h.addColorStop(0, 'rgba(30,24,16,.95)');
    h.addColorStop(.6, 'rgba(60,48,32,.75)');
    h.addColorStop(1, 'rgba(60,48,32,0)');
    c.fillStyle = h;
    c.fillRect(0, 0, 256, 256);
    c.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      let a = i / 11 * TAU, x = 128, y = 128;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        a += Math.sin(i * 7.3 + k * 4.1) * .5;
        x += Math.cos(a) * 19;
        y += Math.sin(a) * 19;
        c.lineTo(x, y);
      }
      c.strokeStyle = '#fff';
      c.lineWidth = 2.5;
      c.stroke();
    }
  });
  const NUT = [...Array(6)].map(() => {
    const e = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({
      map: nut, transparent: true, depthWrite: false, ...satDat
    }));
    e.visible = false;
    e.renderOrder = 3;
    scene.add(e);
    return e;
  });

  const HUONG = new T.Vector3();
  const toeChieu = (q, c) => {
    const p = P(q.m, q.t, .8);
    for (let i = 0; i < 7; i++)
      hat(p.clone(), new T.Vector3(ra(-2, 2), ra(.2, 2.6), ra(-2, 2)), .17, .04, ra(.25, .5), c, true);
  };

  // `du` là chiêu này đã có hình riêng, chỉ cần dấu báo
  const VE = {
    duoi(e, x, c, du) {
      const q = e.q, con = cl(1 - x / e.no, 0, 1);
      // vòng khép dần dưới chân những người sẽ dính: khép kín là lúc trúng
      for (const z of RC)
        if (z == q || e.c.loai == 'cham' && z != e.r && !z.xong && Math.abs(z.m - e.r.m) <= e.k.tam) {
          dat('vong', P(z.m, z.t, .05), 0, .55 + (z == q ? e.k.nhom * .6 : 1.6) * con, c, 1);
          dat('vong', P(z.m, z.t, .05), 0, .5, c, .5);
        }
      if (x < e.k.bao || du)
        return;
      e.p0 ??= P(e.r.m, e.r.t, 1.2);
      const b = P(q.m, q.t, .8), p = e.p0.clone().lerp(b, cl((x - e.k.bao) / e.k.bay, 0, 1));
      const ry = Math.atan2(b.x - e.p0.x, b.z - e.p0.z);
      dat('cau', p, 0, 1.2, c);
      dat('duoi', p, ry, 1.2, c);
      hat(p, new T.Vector3(ra(-.5, .5), ra(0, .7), ra(-.5, .5)), .15, .03, .3, c, true);
    },
    vong(e, x, c, du) {
      const M_ = e.m ?? e.r.m, T_ = e.t ?? e.r.t, p = P(M_, T_, .05), con = cl(x / e.k.bao, 0, 1);
      if (x < e.k.bao) {
        dat('vien', p, 0, e.k.tam * con + .5, c, con);
        dat('vien', p, 0, e.k.tam, c, .8);
        return;
      }
      // sóng khép từ ngoài vào: người xa dính trước
      const R = Math.max(.2, e.k.tam - (x - e.k.bao) * e.k.lan);
      dat('vien', p, 0, R, c, 1);
      if (du)
        return;
      // bụi nước bắn lên theo mép sóng, chỉ trong lòng đường
      for (let i = 0; i < 2; i++) {
        const t = ra(-W, W), d = Math.sqrt(Math.max(0, R * R - (t - T_) ** 2));
        hat(P(M_ + (i % 2 ? d : -d), t, .15), new T.Vector3(ra(-.4, .4), ra(1.5, 3), ra(-.4, .4)), .22, .05, .35, c, true);
      }
    },
    mua(e, x, c, du, soDai) {
      const roi = x > e.k.bao, tat = cl((e.het - x) / .3, 0, 1), d = DAI[soDai];
      if (d) {
        const p = d.geometry.attributes.position;
        for (let i = 0; i < 14; i++)
          for (const s of [0, 1]) {
            const v = P(lp(e.a, e.b, i / 13), s ? e.w : -e.w, .05);
            p.setXYZ(i * 2 + s, v.x, v.y, v.z);
          }
        p.needsUpdate = true;
        d.visible = true;
        d.material.color.set(c);
        d.material.opacity = roi ? .8 * tat : .3 + .4 * Math.abs(Math.sin(x * 7));
      }
      if (du)
        return;
      for (let i = 0; i < 14; i++) {
        // vị trí rải đều theo số thứ tự, nhịp rơi lệch nhau
        const u = (i * .618) % 1, v = (i * .414) % 1, k = (game.tDua * 1.5 + i * .37) % 1;
        const y = 5 * (1 - k);
        if (x < e.k.bao * .45 || !roi && y < 5 - (x - e.k.bao * .45) * 11)
          continue;
        dat('vet', P(lp(e.a, e.b, u), lp(-e.w, e.w, v) + Math.sin(k * 7 + i) * .15, y + .3), i * 1.7 + game.tDua * 2, tat, c, .75, .35 * Math.sin(k * 9 + i));
      }
    },
    bay(e, x, c, du, _, soNut) {
      const d = NUT[soNut], k = cl(x / e.k.bao, 0, 1), tat = cl((e.het - x) / .4, 0, 1), p = P(e.m, e.t, .05);
      if (d && !du) {
        d.visible = true;
        d.position.copy(p);
        d.rotation.y = huong(e.m);
        d.scale.set(e.k.bk * 1.15 * k, 1, e.k.dai * 1.1 * k);
        d.material.color.set(c);
        d.material.opacity = tat * .85;
      }
      dat('vong', p, 0, e.k.bk * k, c, tat * (.6 + .3 * Math.sin(game.tg * 6)));
    }
  };

  const veNguoi = (r, da) => {
    const p = P(r.m, r.t, r.h);
    if (da.has(r.i + 'dinh')) {
      // đã có hình riêng
    } else if (r.troi > game.tDua) {
      const k = cl((LOAI_CHIEU.giu.giay - (r.troi - game.tDua)) / .2, 0, 1);
      for (let i = 0; i < 3; i++) {
        const q = p.clone();
        q.y += .25 + i * .42;
        dat('khoa', q, game.tg * 3, lp(2, 1, k), r.mauDinh, 1, .22 * Math.sin(game.tg * 5 + i * 2), .22 * Math.cos(game.tg * 5 + i * 2));
      }
    } else if (r.cham > game.tDua) {
      const u = (game.tDua * 1.6) % 1;
      dat('vong', P(r.m, r.t, .05), 0, .85 - .45 * u, r.mauDinh, u);
      dat('vong', P(r.m, r.t, .05), 0, .85, r.mauDinh, .5);
    }
    if (r.nhanh > game.tDua && r.st <= 0 && !da.has(r.i + 'chay')) {
      const c = r.anh.sang, h = huong(r.m);
      HUONG.set(Math.sin(h), 0, Math.cos(h));
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4, q = p.clone().addScaledVector(HUONG, -.5 - ((game.tg * 5 + i * .37) % 1) * 1.6);
        q.x += Math.cos(h) * Math.cos(a) * .42;
        q.z -= Math.sin(h) * Math.cos(a) * .42;
        q.y += .75 + Math.sin(a) * .6;
        dat('mu', q, h, 1, c, .8);
      }
      if (Math.random() < .5)
        hat(P(r.m - .3, r.t + ra(-.3, .3), .1), new T.Vector3(ra(-.4, .4), ra(.5, 1.4), ra(-.4, .4)), .16, .03, .4, c, true);
    }
  };

  // Vòng ngắm dưới chân người sẽ trúng nếu bấm chiêu lúc này, đúng màu anh hùng của mình
  const veNgam = () => {
    if (game.pha != 'chay' || me.xong)
      return;
    // một vòng: sẽ bị làm chậm; thêm vòng nhỏ bên trong: sẽ bị giữ chân
    for (const q of game.trongTam(me, 0))
      dat('vong', P(q.m, q.t, .05), 0, 1.05 + .12 * Math.sin(game.tg * 6), me.anh.sang, 1);
    for (const q of game.trongTam(me, 1))
      dat('vong', P(q.m, q.t, .05), 0, .66, me.anh.sang, .8);
  };

  const veChieu = () => {
    for (const k in NH)
      NH[k].count = 0;
    for (const e of [...DAI, ...NUT])
      e.visible = false;
    const da = veRieng();
    veNgam();
    if (game.pha != 'menu') {
      let soDai = 0, soNut = 0;
      for (const e of game.DON_CHIEU)
        if (Math.abs((e.m ?? e.a ?? e.r.m) - me.m) < XA) {
          VE[e.kieu](e, game.tDua - e.t0, e.r.anh.sang, da.has(e), soDai, soNut);
          soDai += e.kieu == 'mua';
          soNut += e.kieu == 'bay';
        }
      for (const r of RC)
        if (Math.abs(r.m - me.m) < XA && !r.xong)
          veNguoi(r, da);
    }
    for (const k in NH) {
      NH[k].visible = NH[k].count > 0;
      if (NH[k].count)
        NH[k].instanceMatrix.needsUpdate = NH[k].instanceColor.needsUpdate = true;
    }
  };

  // Tay giơ lên rồi vung ra khi ra chiêu
  const tayChieu = (o, r) => {
    const x = game.tDua - r.ra.t0,
      a = x < .5 ? cl(x / .25, 0, 1) : 1 - cl((x - .55) / .15, 0, 1), len = x < .5;
    for (const [s, co] of [[o.R, true], [o.L, r.ra.c.kieu != 'duoi']])
      if (co) {
        s[0].rotation.x = lp(s[0].rotation.x, len ? -2.8 : -1.45, a);
        s[1].rotation.x = lp(s[1].rotation.x, len ? -.4 : -.05, a);
      }
  };

  Object.assign(game, {toeChieu, veChieu, tayChieu, dungSanChieu: dungSan});
}
