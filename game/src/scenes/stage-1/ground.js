// Mặt đất, mặt đường, sông, đồi xa
import {hoaTiet} from '../common/textures.js';
import {CAU_QC, daoSuoi, longSuoi} from '../common/quang-cong-bridge.js';
import * as T from 'three';


export function matDat(canh) {
  const {ghep, tx, D, rr, gm, gyn, gx, GS, GV, cu, geo, LC, gb, Hp, Pt, N, M, DP, asph, dirt, H, Hn, urb, da, scene, dens, rN, PNx, PNy, gy, Nr, RV, rnd} = canh;

  // vật liệu đất: lớp phủ + chi tiết + đá ở sườn dốc
  const PAL = {
    c: [96, 118, 58], f: [74, 88, 52], b: [80, 94, 58], g: [104, 126, 62], m: [112, 114, 78], s: [128, 114, 92],
    p: [146, 134, 110]
  };
  const ct = tx(D.nx, D.ny, (c, w, h) => {
    const m = c.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = ((h - 1 - j) * w + i) * 4, p = PAL[D.cls[j * w + i]], n = rr(.9, 1.1);
        m.data[k] = p[0] * n;
        m.data[k + 1] = p[1] * n;
        m.data[k + 2] = p[2] * n;
        m.data[k + 3] = 255;
      }
    c.putImageData(m, 0, 0);
  });
  const det = hoaTiet.det(canh);
  const rock0 = 0;
  det.colorSpace = T.NoColorSpace;
  const rock = hoaTiet.rock(canh);
  canh.rock = rock;
  const gM = gm(ct, '1.');

  for (let c = 0; c < gyn - 1; c += 24) {
    const v = [], u = [], id = [], e = Math.min(gyn - 1, c + 24);
    for (let j = c; j <= e; j++)
      for (let i = 0; i < gx; i++) {
        const x = D.X0 + i * GS, y = D.Y0 + j * GS;
        v.push(x, GV[j * gx + i], -y);
        u.push(...cu(x, y));
        if (j < e && i < gx - 1) {
          const a = (j - c) * gx + i;
          id.push(a, a + 1, a + gx, a + 1, a + gx + 1, a + gx);
        }
      }
    geo(v, u, id, gM);
  }

  {
    const v = [], u = [], id = [], n = 44, m = 98;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const x = D.X0 + .5 - (n - i) * 4, y = LC[1] - 130 + j * 4;
        v.push(x, i == n ? GV[Math.max(0, Math.round((y - D.Y0) / GS)) * gx] * 0 + gb(x, y) : Hp(x, y), -y);
        u.push(...cu(x + 14 + Math.sin(y * .21 + i) * 9, y + Math.cos(i * .7) * 6));
        if (i < n && j < m) {
          const a = j * (n + 1) + i;
          id.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
        }
      }
    geo(v, u, id, gM);
  }

  const OF = [-46, -34, -25, -18, -14, -11.5, -9, -7, -4, 4, 7, 9, 11.5, 14, 18, 25, 34, 46];

  const rib = (i0, i1, of, z, m, uv) => {
    const v = [], u = [], id = [], n = of.length;
    for (let i = i0; i <= i1; i++) {
      of.forEach((o, k) => {
        const O = typeof o == 'function' ? o(i) : o, p = Pt(i, O), h = z(p[0], p[1], p[2], O);
        v.push(p[0], h, -p[1]);
        u.push(...(uv ? [O / 6, i * 4 / 6] : cu(p[0], p[1])));
        if (i < i1 && k < n - 1) {
          const a = (i - i0) * n + k;
          id.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
        }
      });
    }
    return geo(v, u, id, m);
  };

  const daHoc = tx(256, 256, (c, w, h) => { // đá hộc trít vữa
    c.fillStyle = '#6d675b';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 6; i++) {
        const x = (i + (j % 2) * .5) * w / 6, y = j * h / 8, a = 92 + (i * 37 + j * 53) % 48;
        for (const d of [0, -w]) {
          c.fillStyle = `rgb(${a + 8},${a + 3},${a - 9})`;
          c.beginPath();
          c.ellipse(x + d + 21, y + 16, 19 - (i * 5 + j * 3) % 4, 14 - (i + j * 2) % 3, ((i * 7 + j * 5) % 7 - 3) * .1, 0, 7);
          c.fill();
        }
      }
  }, [1, 1]);
  // đoạn cầu Quảng Công: lưới riêng, có hàng điểm chạy đúng theo miệng và đáy lòng suối để vách kè thẳng đứng
  const QC0 = D.ih + 9, QC1 = D.ih + 17;
  {
    const C = [...OF, -40, -29, -21, -16, -12.7, -10, -8, -5.5, 5.5, 8, 10, 12.7, CAU_QC.mep, CAU_QC.mep + .05].sort((a, b) => a - b).filter((c, i, L) => c !== L[i - 1]);
    const v = [], u = [], id = [], ke = {v: [], u: [], id: []}, fg = D.ih + (CAU_QC.giua - CAU_QC.lech) / 4, HANG = 11, n = C.length;
    const nen = (f, c) => { const p = Pt(f, c); return Hn(p[0], p[1]); };
    for (let j = 0; j < HANG; j++)
      C.forEach((c, k) => {
        const [a, b] = longSuoi(c), f = [QC0, QC0 + 1, fg - b / 4, fg - a / 4, fg - a / 8, fg, fg + a / 8, fg + a / 4, fg + b / 4, QC1 - 1, QC1][j];
        const p = Pt(f, c);
        let h;
        if (j % (HANG - 1))
          h = daoSuoi((f - D.ih) * 4 + CAU_QC.lech + (j == 2 ? -.01 : j == 8 ? .01 : 0), c, Hn(p[0], p[1]), p[2]);
        else { // hai mép giáp dải đất kề bên: nằm đúng trên cạnh của dải đó
          const i = Math.max(1, OF.findIndex(o => o >= c)), t = (c - OF[i - 1]) / (OF[i] - OF[i - 1]);
          h = nen(f, OF[i - 1]) * (1 - t) + nen(f, OF[i]) * t;
        }
        v.push(p[0], h, -p[1]);
        u.push(...cu(p[0], p[1]));
        if (j < HANG - 1 && k < n - 1) {
          const q = j * n + k;
          if ((j != 2 && j != 7) || c < -12)
            id.push(q, q + 1, q + n, q + 1, q + n + 1, q + n);
        }
      });
    geo(v, u, id, gM);
    // vách kè đá hộc hai bờ
    for (const j of [2, 7])
      C.forEach((c, k) => {
        if (c < -12 || k == n - 1)
          return;
        const b = ke.v.length / 3;
        for (const q of [j * n + k, j * n + k + 1, (j + 1) * n + k, (j + 1) * n + k + 1]) {
          ke.v.push(...v.slice(q * 3, q * 3 + 3));
          ke.u.push(C[q % n] / 3.2, v[q * 3 + 1] / 3.2);
        }
        ke.id.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      });
    geo(ke.v, ke.u, ke.id, M('#fff', {map: daHoc, roughness: .95, side: T.DoubleSide}));
    // nước suối
    const w = [], wi = [], CN = C.filter(c => c > -34 && c <= CAU_QC.mep);
    CN.forEach((c, k) => {
      for (const s of [-1, 1]) {
        const p = Pt(fg + s * Math.min(longSuoi(c)[0] - .2, 2.6 + Math.sin(c * .4) * .5) / 4, c), g = Pt(fg, c);
        w.push(p[0], daoSuoi(CAU_QC.giua, c, Hn(g[0], g[1]), g[2]) + .12, -p[1]);
      }
      if (k)
        wi.push(2 * k - 2, 2 * k - 1, 2 * k, 2 * k - 1, 2 * k + 1, 2 * k);
    });
    geo(w, w.map(() => 0).slice(0, w.length / 3 * 2), wi, M('#4f6a5c', {roughness: .16, metalness: .25, side: T.DoubleSide}));
  }

  const seg = [[0, QC0], [QC1, D.BR[0][0]], [D.BR[0][1], D.BR[1][0]], [D.BR[1][1], N - 1]];
  const cut = (a, b, n, f) => { for (let i = a; i < b; i += n)
    f(i, Math.min(b, i + n)); } ;
  const aM = DP.duong(M('#fff', {normalMap: DP.nhua.normalMap, map: asph, side: T.DoubleSide}));
  const dM = M('#fff', {normalMap: DP.datL.normalMap, map: dirt, side: T.DoubleSide});
  for (const [a, b] of seg)
    cut(a, b, 60, (i, j) => {
      rib(i, j, OF, (x, y) => H(x, y), gM);
      const dw = s => k => s * (5.1 + 5.6 * Math.max(urb[k], Math.min(1, 1.9 - Math.abs(k - D.ih) / 11))); // quanh ngã tư lề đất kéo tới sát nhà
      rib(i, j, [dw(-1), -3.9], (x, y, h) => h - .05, dM, 1);
      rib(i, j, [3.9, dw(1)], (x, y, h) => h - .05, dM, 1);
    });
  for (const [i, j] of [[QC0, QC0 + 2], [QC1 - 1, QC1]]) // lề đất ở hai đầu cầu
    for (const s of [-1, 1])
      rib(i, j, s < 0 ? [-7.5, -3.9] : [3.9, 7.5], (x, y, h) => h - .05, dM, 1);
  cut(0, N - 1, 60, (i, j) => rib(i, j, [-4, 4], (x, y, h) => h + .05, aM, 1));
  // miệng ngã ba phía đông: nhựa bám theo độ dốc của đường, che lề đất chạy ngang
  const matSan = M('#d6d3cc', {normalMap: DP.nhua.normalMap, map: asph, side: T.DoubleSide});
  rib(D.ih - 3, D.ih + 4, [3.35, 5.5, 7.5, 9], (x, y, h) => h + .058, matSan, 1);

  {
    const v = {y: [[], []], w: [[], []]},
      dash = (c, f0, f1, t, w) => {
        const [q, id] = v[c], n = Math.max(1, Math.ceil(f1 - f0));
        for (let k = 0; k < n; k++) {
          const b = q.length / 3;
          for (const f of[f0 + (f1 - f0) * k / n, f0 + (f1 - f0) * (k + 1) / n])
            for (const s of[-1, 1]) {
              const p = Pt(f, t + s * w / 2, .075);
              q.push(p[0], p[2], -p[1]);
            }
          id.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      };
    for (let f = 0; f < N - 2; f += 1.5)
      dash('y', f, f + (Math.abs(f - da) < 45 ? 1.5 : .55), 0, .15);
    for (let i = 0; i < N - 2; i++)
      for (const t of[-3.72, 3.72])
        if ((Math.abs(i - D.ih) < 8) || (urb[i] > .6 && t > 0 && i < 120)) {
          dash('w', i, i + .28, t, .14);
          dash('w', i + .5, i + .78, t, .14);
        } else
          dash('w', i, i + 1, t, .14);
    for (const [k, c] of[['y', '#d9a136'], ['w', '#dcdcd6']]) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(v[k][0], 3));
      g.setIndex(v[k][1]);
      g.computeVertexNormals();
      const e = new T.Mesh(g, M(c, {side: T.DoubleSide}));
      e.receiveShadow = true;
      scene.add(e);
    }
  }

  // đường nhánh
  const SR = [];

  {
    const main = ['primary', 'secondary', 'tertiary'];
    for (const r of D.rd) {
      const p = dens(r.q, 5).filter(q => Math.abs(q[0]) < 472 && q[1] > D.Y0 + 8 && q[1] < D.Y0 + (gyn - 1) * GS - 8);
      if (p.length < 2)
        continue;
      const w = main.includes(r.c) ? 6.4 : r.c == 'unclassified' ? 4.4 : 3.2;
      const v = [], u = [], id = [];
      let ok = 0, s = 0;
      p.forEach((q, i) => {
        const a = p[Math.max(0, i - 1)],
          b = p[Math.min(p.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l],
          rq = rN(...q, 40),
          hd = ghep?.duongTrung(...q) || main.includes(r.c) && Math.hypot(q[0] - PNx, q[1] - PNy) < 78 || r.c == 'unclassified' && q[0] - LC[0] > -177 && q[0] - LC[0] < 45 && q[1] - LC[1] > 40 && q[1] - LC[1] < 112;
        s += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0;
        const far = i && Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > 9;
        for (const k of[-1, -.33, .33, 1]) {
          const x = q[0] + n[0] * k * w / 2, y = q[1] + n[1] * k * w / 2;
          v.push(x, (hd ? -60 : 0) + gy(x, y) + (rq && rq.d < 7 ? .1 : .14), -y);
          u.push(k * w / 12 + (r.betong ? .2 : 0), s / 6); // né mạch bê tông chạy dọc giữa đường
        }
        if (i && !far && !hd) {
          const b = i * 4;
          for (let k = 0; k < 3; k++)
            id.push(b - 4 + k, b - 3 + k, b + k, b - 3 + k, b + 1 + k, b + k);
        }
        SR.push(q);
      });
      if (id.length)
        geo(v, u, id, main.includes(r.c) ? aM : r.betong ? M('#cfc4ae', {map: DP.btong.map, roughness: .95, side: T.DoubleSide}) : M('#cfc6b4', {normalMap: DP.datL.normalMap, map: dirt, side: T.DoubleSide}));
    }
  }

  const SN = new Nr(SR);
  // nước
  const wM = M('#4f6a5c', {roughness: .16, metalness: .25});

  for (const r of RV) {
    const v = [], u = [], id = [];
    r.p.forEach((q, i) => {
      const a = r.p[Math.max(0, i - 1)],
        b = r.p[Math.min(r.p.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      for (const k of[-1, 1]) {
        v.push(q[0] + n[0] * k * (r.v + (r.v < r.w ? 2 : 5)), r.z[i], -(q[1] + n[1] * k * (r.v + (r.v < r.w ? 2 : 5))));
        u.push(0, 0);
      }
      if (i)
        id.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    });
    const e = geo(v, u, id, wM);
    e.material.side = T.DoubleSide;
  }

  // đồi xa
  {
    const co0 = (x, y) => canh.vung && x > canh.vung.x0 && x < canh.vung.x1 && y > canh.vung.y0 && y < canh.vung.y1;
    const g = D.g2, v = [], u = [], id = [], X = D.X0 + 15, Xe = -D.X0 - 15, Y1 = D.Y0 + (gyn - 1) * GS;
    const cm = DP.rungX.map,
      cm0 = tx(
        512, 512,
        (c, w, h) => {
          c.fillStyle = '#4b5f3b';
          c.fillRect(0, 0, w, h);
          for (let i = 0; i < 5200; i++) {
            const x = rnd() * w, y = rnd() * h, r = rr(3, 9);
            c.fillStyle = `hsl(${rr(84, 112)},${rr(22, 36)}%,${rr(19, 36)}%)`;
            for (const a of[0, w, -w])
              for (const b of[0, h, -h]) {
                if (x + a < -9 || x + a > w + 9 || y + b < -9 || y + b > h + 9)
                  continue;
                c.beginPath();
                c.arc(x + a, y + b, r, 0, 7);
                c.fill();
              }
          }
        },
        [1, 1]
      );
    for (let j = 0; j < g.ny; j++)
      for (let i = 0; i < g.nx; i++) {
        const x = g.x + i * g.s,
          y = g.y + j * g.s,
          s = x > X && x < Xe && y > D.Y0 + 10 && y < Y1 - 10 || x - LC[0] > -262 && x <= X && y - LC[1] > -58 && y - LC[1] < 190 || co0(x, y);
        v.push(x, g.h[j * g.nx + i] - (s ? 22 : 0), -y);
        u.push(x / 190, y / 190);
        // xã đã có đất chi tiết trong vùng này (village/region) thì bỏ phần đồi xa trùng chỗ
        const co = (i, j) => co0(g.x + i * g.s, g.y + j * g.s);
        if (j < g.ny - 1 && i < g.nx - 1 && !(co(i, j) && co(i + 1, j) && co(i, j + 1) && co(i + 1, j + 1))) {
          const a = j * g.nx + i;
          id.push(a, a + 1, a + g.nx, a + 1, a + g.nx + 1, a + g.nx);
        }
      }
    geo(v, u, id, gm(cm, '0.'), false);
  }

  const tuyPho = {duongNhanh: true, matSan};
  Object.assign(canh, {aM, dM, SR, SN, tuyPho});
}
