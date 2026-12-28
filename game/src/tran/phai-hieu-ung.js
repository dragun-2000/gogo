// Đối thủ: hình hiệu ứng chiêu
import * as T from 'three';


export function phaiHieuUng(game) {
  const {scene, gop, box3, pc, cy, TAU, cv, P, lp, cl, me, huong, hat, ra, W, RC, VC, KM} = game;

  // ---- hình
  const im8 = (g, m, n) => {
    const e = new T.InstancedMesh(g, m, n);
    e.count = 0;
    e.frustumCulled = false;
    scene.add(e);
    return e;
  };
  const mS = (c, o = {}) => new T.MeshStandardMaterial({color: c, roughness: .5, ...o});
  const mV = (o = {}) => new T.MeshStandardMaterial({vertexColors: true, roughness: .75, ...o});
  const mG = (c, o = .8) => new T.MeshBasicMaterial({color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide});

  const H8 = (() => {
    const chuong = new T.LatheGeometry([[.02, 2.25], [.32, 2.2], [.62, 2], [.74, 1.6], [.8, .8], [.92, .25], [1.02, 0], [.96, 0], [.86, .25]].map(a => new T.Vector2(...a)), 28),
      kiem = gop([
        box3(.13, 1.5, .03, '#e6f0fa', 0, .75, 0), box3(.42, .06, .1, '#c9a03e', 0, 1.52, 0),
        pc(cy(.035, .035, .34, 8), '#3a2a22', 0, 1.72, 0)
      ]),
      nguoi = gop([
        pc(new T.CapsuleGeometry(.24, .62, 4, 10), '#7d8a52', 0, 1.02, 0),
        pc(new T.SphereGeometry(.15, 12, 10), '#c99a72', 0, 1.62, 0),
        pc(new T.ConeGeometry(.34, .2, 14), '#c8b070', 0, 1.78, 0), box3(.15, .62, .17, '#4b4a38', -.13, .31, 0),
        box3(.15, .62, .17, '#4b4a38', .13, .31, 0), pc(cy(.028, .028, 1.9, 7), '#9fb24e', 0, 1.05, -.32, 0, 0, Math.PI / 2)
      ]),
      tieu = (() => {
        const s = new T.Shape();
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU, r = i % 2 ? .07 : .24;
          s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
        }
        return new T.ExtrudeGeometry(s, {depth: .03, bevelEnabled: false}).rotateX(-Math.PI / 2);
      })(),
      lua = gop([
        pc(new T.ConeGeometry(.3, 1.3, 9, 1, true), '#ff7a1e', 0, .6, 0),
        pc(new T.ConeGeometry(.17, .85, 8, 1, true), '#ffe28a', 0, .42, 0)
      ]);
    const cau = new T.IcosahedronGeometry(.24, 2),
      duoi = new T.ConeGeometry(.2, 1.5, 10, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -.75),
      ng = new T.TorusGeometry(.75, .09, 6, 24, 2.3).rotateZ(Math.PI / 2 - 1.15).rotateX(Math.PI / 2);
    return {
      chuong: im8(chuong, mS('#d9a62e', {metalness: .55, roughness: .32, side: 2, emissive: '#5a3a00', emissiveIntensity: .5}), 4),
      kiem: im8(kiem, mV({emissive: '#4d78b8', emissiveIntensity: .35}), 30),
      nguoi: im8(nguoi, mV({transparent: true, opacity: .86}), 20),
      tieu: im8(tieu, mS('#cfd6de', {metalness: .7, roughness: .25, emissive: '#5a3f8a', emissiveIntensity: .5}), 12),
      lua: im8(lua, new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: .85, depthWrite: false}), 60),
      da: im8(new T.DodecahedronGeometry(.42, 0), mS('#f4faff', {roughness: .9}), 90),
      con: im8(cy(.04, .04, 2.6, 8).rotateZ(Math.PI / 2).translate(1.1, 0, 0), mS('#8a5a2c'), 6),
      sao: im8(new T.OctahedronGeometry(.07), new T.MeshBasicMaterial({color: '#ffe27a'}), 30),
      ...Object.fromEntries([['may', '#e8f2ff'], ['bang', '#7fd8ff'], ['lua1', '#ff7a2a'], ['doi', '#ff4a2a'], ['tim', '#b98aff']].flatMap(([k, c]) => [
        ['c_' + k, im8(cau, new T.MeshBasicMaterial({color: c, transparent: true, opacity: .92}), 6)],
        ['d_' + k, im8(duoi, mG(c, .45), 6)]
      ])),
      nguyet: im8(ng, mG('#ff9ec8', .95), 6)
    };
  })();

  const dia = (ve, add) => [...Array(3)].map(() => {
    const e = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({
      map: ve, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3,
      ...(add ? {blending: T.AdditiveBlending} : {})
    }));
    e.visible = false;
    e.renderOrder = 3;
    scene.add(e);
    return e;
  });

  const D8 = {
    thaicuc: dia(cv(256, 256, g => {
      g.translate(128, 128);
      g.fillStyle = 'rgba(120,190,255,.55)';
      g.beginPath();
      g.arc(0, 0, 127, 0, 7);
      g.fill();
      g.fillStyle = '#f6f9fc';
      g.beginPath();
      g.arc(0, 0, 108, 0, 7);
      g.fill();
      g.fillStyle = '#10161d';
      g.beginPath();
      g.arc(0, 0, 108, Math.PI / 2, Math.PI * 1.5);
      g.arc(0, -54, 54, Math.PI * 1.5, Math.PI / 2);
      g.arc(0, 54, 54, Math.PI * 1.5, Math.PI / 2, true);
      g.fill();
      g.fillStyle = '#10161d';
      g.beginPath();
      g.arc(0, -54, 16, 0, 7);
      g.fill();
      g.fillStyle = '#f6f9fc';
      g.beginPath();
      g.arc(0, 54, 16, 0, 7);
      g.fill();
    })),
    mai: dia(cv(256, 256, g => {
      for (let i = 0; i < 150; i++) {
        const a = i * 2.4, r = 9.8 * Math.sqrt(i), x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
        g.fillStyle = ['#ff9ec4', '#ffc6dc', '#f0709f'][i % 3];
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.arc(x + Math.cos(k * 1.257 + i) * 4, y + Math.sin(k * 1.257 + i) * 4, 3.6, 0, 7);
          g.fill();
        }
      }
    })),
    ruou: dia(cv(256, 256, g => {
      const h = g.createRadialGradient(110, 100, 10, 128, 128, 124);
      h.addColorStop(0, 'rgba(255,240,190,.9)');
      h.addColorStop(.35, 'rgba(214,160,62,.8)');
      h.addColorStop(1, 'rgba(160,105,30,.75)');
      g.fillStyle = h;
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = i / 40 * TAU, r = 108 + 13 * Math.sin(a * 5) + 6 * Math.sin(a * 3 + 1);
        g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
      }
      g.fill();
    })),
    luoi: dia(cv(256, 256, g => {
      g.strokeStyle = '#d8cdb0';
      g.lineWidth = 4;
      g.beginPath();
      for (let i = -256; i < 512; i += 30) {
        g.moveTo(i, 0);
        g.lineTo(i + 256, 256);
        g.moveTo(i + 256, 0);
        g.lineTo(i, 256);
      }
      g.stroke();
      g.globalCompositeOperation = 'destination-in';
      g.beginPath();
      g.arc(128, 128, 120, 0, 7);
      g.fill();
    }))
  };

  const V8 = [...Array(5)].map(() => {
    const n = 18, g = new T.BufferGeometry(), I = [];
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3));
    for (let i = 0; i < n - 1; i++)
      I.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    g.setIndex(I);
    const e = new T.Mesh(g, new T.MeshBasicMaterial({transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -3}));
    e.visible = false;
    e.frustumCulled = false;
    e.renderOrder = 3;
    scene.add(e);
    return e;
  });

  const S8 = [...Array(4)].map(() => {
    const e = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 56, 1, true).translate(0, .5, 0), mG('#fff', .5));
    e.visible = false;
    e.renderOrder = 4;
    scene.add(e);
    return e;
  });

  const ve8 = () => {
    for (const k in H8)
      H8[k].count = 0;
    for (const k in D8)
      for (const e of D8[k])
        e.visible = false;
    for (const e of[...V8, ...S8])
      e.visible = false;
    if (game.pha != 'menu') {
      let nv = 0, ns = 0;
      const nd = {},
        trai = (k, m, t, s, ro, o) => {
          const i = nd[k] = (nd[k] || 0), e = D8[k][i];
          if (!e || s <= 0)
            return;
          nd[k]++;
          e.visible = true;
          e.position.copy(P(m, t, .05));
          e.rotation.y = ro;
          e.scale.setScalar(s);
          e.material.opacity = o;
        },
        vet = (a, b, t, w, c, o) => {
          const e = V8[nv++];
          if (!e || b - a < .1)
            return;
          const p = e.geometry.attributes.position;
          for (let i = 0; i < 18; i++) {
            const m = lp(a, b, i / 17), k = i == 0 || i == 17 ? .55 : 1;
            for (const s of[0, 1]) {
              const v = P(m, t + (s ? w : -w) * k, .05);
              p.setXYZ(i * 2 + s, v.x, v.y, v.z);
            }
          }
          p.needsUpdate = true;
          e.visible = true;
          e.material.color.set(c);
          e.material.opacity = o;
        },
        ngh = (m, t, h = 0) => P(m, t, h);
      for (const e of game.CC) {
        const x = game.tDua - e.t0, k = e.du ? cl(x / e.du, 0, 1) : 1, gn = Math.abs((e.m ?? e.r.m) - me.m) < 70;
        if (!gn)
          continue;
        const hu = huong(e.m ?? e.r.m), mo = 1 - cl((x - e.du - e.on + .35) / .35, 0, 1);
        if (e.h == 'con') {
          game.dm(H8.con, P(e.r.m, e.r.t, .55), huong(e.r.m) + lp(2.2, -1.1, cl(x / .3, 0, 1)), 1);
        } else if (e.h == 'dan') {
          if (k >= 1)
            continue;
          const b = P(e.q.m, e.t, .95), p = e.p0.clone().lerp(b, k), ry = Math.atan2(b.x - e.p0.x, b.z - e.p0.z);
          if (e.v == 'tieu')
            for (let i = -1; i < 2; i++) {
              const z = p.clone();
              z.y += i * .16;
              game.dm(H8.tieu, z, game.tg * 22 + i, 1.7);
            }
          else if (e.v == 'nguyet')
            game.dm(H8.nguyet, p, ry, 1);
          else {
            const n = e.v == 'lua' ? 'lua1' : e.v;
            game.dm(H8['c_' + n], p, 0, e.v == 'may' ? 1.7 : 1.15);
            game.dm(H8['d_' + n], p, ry, e.v == 'may' ? 1.6 : 1.2);
            if (e.v != 'may')
              hat(p.clone(), new T.Vector3(ra(-.5, .5), ra(0, .7), ra(-.5, .5)), .16, .03, .3, e.v == 'bang' ? '#c8f2ff' : '#ff9a3c', true);
          }
        } else if (e.h == 'roi') {
          if (e.v == 'chuong') {
            const q = [...e.da][0], m = q ? q.m : e.m, t = q ? q.t : e.t;
            game.dm(H8.chuong, P(m, t, 7 * (1 - k * k)), 0, 1);
          } else if (e.v == 'thaicuc')
            trai('thaicuc', e.m, e.t, e.bk * (1 - (1 - k) ** 3), game.tg * 2, .95 * mo);
          else if (e.v == 'kiem')
            for (let i = 0; i < 7; i++) {
              const a = i / 7 * TAU, c = cl(x / e.du * 1.25 - i * .035, 0, 1);
              game.dm(H8.kiem, P(e.m + Math.cos(a) * e.bk * .8, e.t + Math.sin(a) * e.bk * .8, 8 * (1 - c * c) - .15), hu + a, 1.15 * Math.max(.05, mo), 0, Math.PI * 0);
            }
          else if (e.v == 'mai') {
            trai('mai', e.m, e.t, e.bk * k, game.tg, .95 * mo * k);
            if (Math.random() < .9)
              for (let i = 0; i < 2; i++) {
                const a = ra(0, TAU), r = e.bk * Math.sqrt(Math.random());
                hat(P(e.m + Math.cos(a) * r, e.t + Math.sin(a) * r, ra(1, 2.8)), new T.Vector3(ra(-1, 1), -1.6, ra(-1, 1)), .13, .11, .8, i ? '#ff9ec4' : '#ffd3e4', true);
              }
          } else
            for (let i = 0; i < 24; i++) {
              const a = i * 2.4, r = e.bk * Math.sqrt(i / 24), c = cl(x / e.du * 1.3 - (i % 7) * .04, 0, 1);
              game.dm(H8.da, P(e.m + Math.cos(a) * r, e.t + Math.sin(a) * r, 9 * (1 - c * c) + .12), i, (.75 + .4 * Math.sin(i * 5)) * Math.max(.05, mo), i * 2, i);
            }
        } else if (e.h == 'hang') {
          const n = Math.floor(2 * W / .62);
          for (let i = 0; i <= n; i++) {
            const t = -W + .1 + i * (2 * W - .2) / n;
            if (Math.abs(t - e.t) < .72)
              continue;
            game.dm(H8.nguoi, P(e.m, t, -1.9 * (1 - k) * 1), hu + Math.PI, 1 * Math.max(.05, mo));
          }
        } else if (e.h == 'tuong') {
          const n = Math.ceil(2 * W / .26);
          for (let i = 0; i <= n; i++)
            game.dm(H8.lua, P(e.m, -W + i * 2 * W / n, 0), i, k * mo * (.85 + .22 * Math.sin(game.tg * 13 + i * 2.3)) + .01);
          if (Math.random() < .6)
            hat(P(e.m, ra(-W, W), .5), new T.Vector3(0, ra(1, 2.4), 0), .18, .04, .5, '#ffb04a', true);
        } else if (e.h == 'vet') {
          if (e.v == 'ruou' || e.v == 'luoi')
            trai(e.v, (e.a + e.b) / 2, e.t, (e.v == 'luoi' ? 1.05 : 1.1) * Math.min(1, x / .2), 1, e.v == 'luoi' ? .6 : .95 * mo);
          else if (e.v == 'bang')
            vet(e.a, e.b, e.t, e.w, '#bfeaff', .8 * mo);
          else {
            vet(e.a, lp(e.a, e.b, cl(x / .16, 0, 1)), e.t, e.w * .8, '#ffd9e8', .9 * mo);
            for (let i = 0; i < 3; i++)
              hat(P(ra(e.a, e.b), e.t + ra(-.6, .6), .3), new T.Vector3(ra(-1, 1), ra(1, 3), ra(-1, 1)), .15, .03, .35, '#ffb3cf', true);
          }
        } else if (e.h == 'song') {
          const R0 = Math.max(.1, x * e.vt), f = 1 - cl(R0 / (e.c.tam + 3), 0, 1);
          for (let i = 0; i < 2; i++) {
            const s = S8[ns++], q = R0 - i * 1.1;
            if (!s || q <= 0)
              continue;
            s.visible = true;
            s.position.copy(P(e.m, e.t, 0));
            s.scale.set(q, .3 + .1 * i, q);
            s.material.color.set(e.v == 'vang' ? '#ffc23a' : '#a96bff');
            s.material.opacity = .75 * f + .12;
          }
          if (e.v == 'tim')
            for (let i = 0; i < 3; i++) {
              const a = ra(0, TAU);
              hat(P(e.m + Math.cos(a) * R0 * .8, cl(e.t + Math.sin(a) * R0 * .8, -W - 1, W + 1), ra(.2, 1)), new T.Vector3(ra(-.4, .4), .7, ra(-.4, .4)), .5, 1.5, .8, '#8a5bc4');
            }
        }
      }
      for (const r of RC)
        if (r.troi > game.tDua && r.kc != 'lua0' && r.kc != 'chuong' && Math.abs(r.m - me.m) < 60)
          for (let i = 0; i < 4; i++) {
            const a = game.tg * 5 + i * TAU / 4, p = P(r.m, r.t, 2.05 + r.h);
            p.x += Math.cos(a) * .34;
            p.z += Math.sin(a) * .34;
            game.dm(H8.sao, p, a, .75);
          }
    }
    for (const k in H8) {
      H8[k].visible = H8[k].count > 0;
      if (H8[k].count)
        H8[k].instanceMatrix.needsUpdate = true;
    }
  };

  const tay8 = (o, r) => {
    if (!r.rc || r.st > 0)
      return;
    const x = game.tDua - r.rc.t0,
      vc = VC[KM[r.mp][r.rc.k + 1].h],
      a = x < vc ? cl(x / vc, 0, 1) : 1 - cl((x - vc - .12) / .25, 0, 1),
      up = x < vc ? 1 : 0;
    if (r.rc.k == 2) {
      for (const s of[o.L, o.R]) {
        s[0].rotation.x = lp(s[0].rotation.x, up ? -2.9 : -1.5, a);
        s[1].rotation.x = lp(s[1].rotation.x, -.15, a);
      }
    } else {
      o.R[0].rotation.x = lp(o.R[0].rotation.x, up ? -2.6 : -1.45, a);
      o.R[1].rotation.x = lp(o.R[1].rotation.x, up ? -.9 : -.05, a);
      o.than.rotation.y = lp(o.than.rotation.y, up ? -.5 : .45, a);
    }
  };

  Object.assign(game, {ve8, tay8});
}
