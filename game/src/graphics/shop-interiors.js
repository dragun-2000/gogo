// Lòng cửa hàng, lòng nhà nhìn từ ngoài đường: mỗi kiểu là một ảnh vẽ sẵn chiều sâu (tường sau, hai vách, sàn, trần, đèn ống, hàng hóa).
// Dán lên một mặt phẳng nên không tốn thêm tam giác nào. building-materials.js dùng làm `innV` và kính cửa hàng.
import * as T from 'three';

const W = 1024, H = 512, X0 = 230, X1 = 794, Y0 = 92, Y1 = 338; // tường sau
const GOODS = ['#b8402f', '#e0a83a', '#4f7f4a', '#2f6a9a', '#e8e0cc', '#8a4a6e', '#d9713a', '#5f8f9a', '#c9c2ae', '#7a2f2a', '#f0d36a', '#3a4f6b'];

export function shopInteriors(canvasTexture, r0) {
  const ra = (a, b) => a + (b - a) * r0(), pick = a => a[r0() * a.length | 0];

  const paint = (c, {wall, side, floor, tile, ceil = '#5a554b', glow = '#fff4d6'}, fill) => {
    const poly = (q, k) => { c.fillStyle = k; c.beginPath(); q.forEach(p => c.lineTo(...p)); c.fill(); };
    const ramp = (a, b, x, y, X, Y) => { const g = c.createLinearGradient(x, y, X, Y); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    const box = (x, y, w, h, k, top = 0) => { // khối nhìn thẳng: mặt trước, viền sáng trên, bóng dưới
      c.fillStyle = 'rgba(0,0,0,.28)';
      c.fillRect(x - 3, y + h - 3, w + 8, 7);
      c.fillStyle = k;
      c.fillRect(x, y, w, h);
      c.fillStyle = 'rgba(255,255,255,.22)';
      c.fillRect(x, y, w, Math.max(2, h * .05));
      c.fillStyle = 'rgba(0,0,0,.2)';
      c.fillRect(x + w - Math.max(2, w * .08), y, Math.max(2, w * .08), h);
      if (top) poly([[x, y], [x + w, y], [x + w - top * .6, y - top], [x + top * .6, y - top]], 'rgba(255,240,215,.5)');
    };
    // u 0..1 từ mép cửa vào trong, v 0..1 từ trần xuống sàn: chỗ trên vách trái (s = -1) hoặc phải
    const onSide = (s, u, v) => { const x = u * X0, y0 = Y0 * u, y1 = H + (Y1 - H) * u; return [s < 0 ? x : W - x, y0 + (y1 - y0) * v]; };
    const quad = (s, u0, u1, v0, v1, k) => poly([onSide(s, u0, v0), onSide(s, u1, v0), onSide(s, u1, v1), onSide(s, u0, v1)], k);
    poly([[0, 0], [W, 0], [X1, Y0], [X0, Y0]], ramp(ceil, '#b0a894', 0, 0, 0, Y0));
    poly([[0, 0], [X0, Y0], [X0, Y1], [0, H]], ramp(side[0], side[1], 0, 0, X0, 0));
    poly([[W, 0], [X1, Y0], [X1, Y1], [W, H]], ramp(side[0], side[1], W, 0, X1, 0));
    poly([[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], ramp(wall[0], wall[1], 0, Y0, 0, Y1));
    poly([[X0, Y1], [X1, Y1], [W, H], [0, H]], ramp(floor[0], floor[1], 0, Y1, 0, H));
    c.strokeStyle = tile;
    c.lineWidth = 1.5;
    for (let i = -6; i <= 14; i++) {
      c.beginPath();
      c.moveTo(X0 + (X1 - X0) * i / 8, Y1);
      c.lineTo(W / 2 + (i / 8 - .5) * W * 1.55, H);
      c.stroke();
    }
    for (const v of [.06, .15, .28, .46, .7]) {
      c.beginPath();
      c.moveTo(0, Y1 + (H - Y1) * v);
      c.lineTo(W, Y1 + (H - Y1) * v);
      c.stroke();
    }
    const shelf = (x, y, w, h, rows, cols = GOODS, wood = '#6f5438') => {
      box(x, y, w, h, '#3b3128');
      for (let r = 0; r < rows; r++) {
        const rh = h / rows, by = y + rh * (r + 1) - 4;
        for (let q = x + 4; q < x + w - 8;) {
          const b = ra(8, 22), t = rh * ra(.45, .82), k = pick(cols);
          c.fillStyle = k;
          c.fillRect(q, by - t, b - 2, t);
          c.fillStyle = 'rgba(255,255,255,.35)';
          c.fillRect(q + 2, by - t * .72, Math.max(2, b - 7), t * .2);
          c.fillStyle = 'rgba(0,0,0,.18)';
          c.fillRect(q + b - 4, by - t, 2, t);
          q += b;
        }
        c.fillStyle = wood;
        c.fillRect(x, by, w, 5);
        c.fillStyle = 'rgba(255,235,200,.25)';
        c.fillRect(x, by, w, 1.5);
      }
    };
    const sideShelf = (s, rows, cols = GOODS) => {
      quad(s, .08, .94, .2, .92, '#40352b');
      for (let r = 0; r < rows; r++) {
        const a = .2 + .72 * r / rows, b = .2 + .72 * (r + 1) / rows - .02;
        for (let i = 0; i < 15; i++) {
          const u = .1 + .83 * i / 15;
          quad(s, u, u + .046, a + (b - a) * ra(.18, .5), b, pick(cols));
        }
        quad(s, .08, .94, b, b + .018, '#8a6a48');
      }
    };
    fill({box, poly, shelf, sideShelf, quad, onSide, c});
    // đèn ống trên trần và quầng sáng
    c.globalAlpha = 1;
    for (const [y, w] of [[34, 210], [70, 130]]) {
      c.fillStyle = '#fffdf2';
      c.fillRect(W / 2 - w / 2, y, w, 7);
      c.fillStyle = 'rgba(255,250,225,.35)';
      c.fillRect(W / 2 - w / 2 - 6, y - 4, w + 12, 15);
    }
    let g = c.createRadialGradient(W / 2, 90, 10, W / 2, 190, 470);
    g.addColorStop(0, glow + '66');
    g.addColorStop(1, glow + '00');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // bóng mép cửa: chỗ gần cửa phía trên tối hơn vì có mái hiên
    c.fillStyle = ramp('rgba(10,8,6,.55)', 'rgba(10,8,6,0)', 0, 0, 0, 150);
    c.fillRect(0, 0, W, 150);
    for (const [x, X] of [[0, 60], [W, W - 60]]) {
      c.fillStyle = ramp('rgba(10,8,6,.45)', 'rgba(10,8,6,0)', x, 0, X, 0);
      c.fillRect(Math.min(x, X), 0, 60, H);
    }
  };

  const chair = (c, x, y, s, k) => {
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.ellipse(x, y + 30 * s, 20 * s, 5 * s, 0, 0, 7);
    c.fill();
    c.fillStyle = k;
    c.fillRect(x - 13 * s, y, 26 * s, 6 * s);
    c.fillRect(x - 12 * s, y + 6 * s, 5 * s, 24 * s);
    c.fillRect(x + 7 * s, y + 6 * s, 5 * s, 24 * s);
  };
  const cloth = (c, x, y, w, h, k) => { // áo treo trên móc
    c.fillStyle = k;
    c.beginPath();
    for (const p of [[x + w * .35, y], [x + w * .65, y], [x + w, y + h * .16], [x + w * .86, y + h * .34], [x + w * .78, y + h * .28], [x + w * .82, y + h], [x + w * .18, y + h], [x + w * .22, y + h * .28], [x + w * .14, y + h * .34], [x, y + h * .16]]) c.lineTo(...p);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,.14)';
    c.fillRect(x + w * .55, y + h * .2, w * .1, h * .78);
  };

  const ROOMS = {
    grocery: [{wall: ['#8f8772', '#6e6655'], side: ['#8b806a', '#5a5244'], floor: ['#6d6659', '#b3a892'], tile: 'rgba(60,50,40,.3)'}, ({box, shelf, sideShelf, c}) => {
      shelf(X0 + 14, Y0 + 26, X1 - X0 - 28, Y1 - Y0 - 34, 5);
      sideShelf(-1, 5);
      sideShelf(1, 5);
      for (let i = 0; i < 26; i++) { // gói quà vặt treo dây
        c.fillStyle = pick(GOODS);
        c.fillRect(260 + (i % 13) * 40, 62 + (i / 13 | 0) * 26 + ra(-3, 3), 20, 22);
      }
      box(600, 352, 230, 110, '#8a6a48', 14);
      box(622, 312, 74, 42, '#d9dde0');
      for (let i = 0; i < 9; i++) box(110 + (i % 5) * 84, 392 + (i / 5 | 0) * 54 - ra(0, 22), 70, 52, pick(['#b98f5a', '#c49a64', '#a67c4a', '#c8402f', '#3f7f9a']));
    }],
    clothes: [{wall: ['#efe6da', '#cbbfae'], side: ['#e2d6c8', '#a99c8b'], floor: ['#a08d78', '#d9c8b0'], tile: 'rgba(90,70,50,.22)', ceil: '#8c857a'}, ({box, quad, c}) => {
      const K = ['#c9455f', '#f0e6dc', '#2f4f7a', '#e7b24a', '#7fa89a', '#23262b', '#d98fa6', '#8a5a3e', '#5b7fb0', '#f4d9c8'];
      for (const y of [Y0 + 28, Y0 + 134]) {
        c.fillStyle = '#b9bdc0';
        c.fillRect(X0 + 16, y - 4, X1 - X0 - 32, 4);
        for (let i = 0; i < 18; i++) cloth(c, X0 + 20 + i * 29, y, 40, 92, pick(K));
      }
      for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
        quad(s, .1 + i * .075, .165 + i * .075, .26, .56, pick(K));
        quad(s, .1 + i * .075, .165 + i * .075, .62, .9, pick(K));
      }
      for (const x of [330, 512, 694]) { // ma nơ canh
        c.fillStyle = '#efe2d2';
        c.beginPath();
        c.arc(x, 262, 15, 0, 7);
        c.fill();
        cloth(c, x - 38, 280, 76, 118, pick(K));
        c.fillStyle = '#777';
        c.fillRect(x - 3, 396, 6, 46);
      }
    }],
    eatery: [{wall: ['#c9b48c', '#9c8862'], side: ['#c2ab80', '#7d6b4a'], floor: ['#7a5a48', '#b98a70'], tile: 'rgba(60,30,20,.35)', glow: '#ffdf9e'}, ({box, shelf, quad, c}) => {
      box(X0 + 20, Y0 + 20, 190, 92, '#a5322c');
      c.fillStyle = '#ffe9b0';
      for (let i = 0; i < 5; i++) c.fillRect(X0 + 34, Y0 + 32 + i * 15, ra(80, 160), 6);
      shelf(X1 - 210, Y0 + 24, 190, 130, 3, ['#7a4a2a', '#c8402f', '#e8e0cc', '#4f7f4a', '#e0a83a']);
      box(X1 - 250, Y1 - 62, 250, 74, '#c9cdce', 12);
      for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(X1 - 210 + i * 54, Y1 - 74, 15, 0, 7); c.fill(); }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) quad(s, .2 + i * .25, .36 + i * .25, .28, .46, ['#8f3b2c', '#3f6f5a', '#d9b45a'][i]);
      for (const [x, y, s] of [[330, 356, .7], [520, 352, .7], [230, 410, 1.1], [500, 418, 1.15], [780, 408, 1.1]]) {
        for (const d of [-86, 86]) { chair(c, x + d * s, y + 16 * s, s, '#c5342f'); chair(c, x + d * .55 * s, y + 24 * s, s, '#2f6a9a'); }
        box(x - 66 * s, y, 132 * s, 9 * s, '#c6cbce');
        c.fillStyle = '#6d7072';
        for (const d of [-54, 48]) c.fillRect(x + d * s, y + 9 * s, 6 * s, 46 * s);
        c.fillStyle = '#b0432f';
        c.fillRect(x - 10 * s, y - 20 * s, 7 * s, 20 * s);
        c.fillStyle = '#efeadc';
        c.fillRect(x + 2 * s, y - 12 * s, 18 * s, 12 * s);
      }
    }],
    workshop: [{wall: ['#8a8d88', '#62645e'], side: ['#7d807a', '#4c4e49'], floor: ['#3f3d3a', '#7d776d'], tile: 'rgba(20,20,20,.25)', ceil: '#4a4a46'}, ({box, shelf, sideShelf, c}) => {
      box(X0 + 20, Y0 + 24, 250, 150, '#2f5f8a');
      for (let i = 0; i < 34; i++) { // đồ nghề treo bảng
        c.fillStyle = pick(['#d9dde0', '#c8402f', '#e0a83a', '#9aa0a2']);
        c.save();
        c.translate(X0 + 36 + (i % 12) * 20, Y0 + 40 + (i / 12 | 0) * 44);
        c.rotate(ra(-.2, .2));
        c.fillRect(0, 0, 5, ra(18, 34));
        c.fillRect(-4, 0, 13, 7);
        c.restore();
      }
      c.lineWidth = 11;
      for (let i = 0; i < 7; i++) { // lốp treo
        c.strokeStyle = '#1b1c1e';
        c.beginPath();
        c.arc(X1 - 50 - i * 32, Y0 + 54 + (i % 2) * 8, 24, 0, 7);
        c.stroke();
      }
      shelf(X1 - 260, Y0 + 104, 240, 130, 3, ['#d9dde0', '#c8402f', '#2f6a9a', '#e0a83a', '#4a4f55']);
      sideShelf(-1, 4, ['#4a4f55', '#9aa0a2', '#c8402f', '#2f6a9a', '#d9dde0']);
      box(300, 356, 300, 76, '#a5432f', 14);
      for (let i = 0; i < 6; i++) box(316 + i * 46, 336 - ra(0, 10), 32, 24, pick(['#d9dde0', '#4a4f55', '#e0a83a']));
      box(700, 372, 110, 88, '#d9a32c');
    }],
    electric: [{wall: ['#dfe4e6', '#b9c0c4'], side: ['#d2d8da', '#98a0a4'], floor: ['#9aa0a2', '#dfe3e2'], tile: 'rgba(80,90,95,.25)', ceil: '#7f8688', glow: '#eaf4ff'}, ({box, quad, shelf, c}) => {
      for (let i = 0; i < 6; i++) { // ti vi
        const x = X0 + 18 + (i % 3) * 184, y = Y0 + 16 + (i / 3 | 0) * 76;
        box(x, y, 160, 64, '#111417');
        const g = c.createLinearGradient(x, y, x + 160, y + 64);
        g.addColorStop(0, pick(['#2f8ac0', '#c86a3a', '#4fa06a']));
        g.addColorStop(1, pick(['#1c3a66', '#e8c25a', '#7a2f6a']));
        c.fillStyle = g;
        c.fillRect(x + 5, y + 5, 150, 50);
      }
      for (const [x, k] of [[250, '#c4c9cc'], [320, '#8a2f3a'], [390, '#dfe3e4'], [600, '#4a5560'], [670, '#c9cdd0'], [740, '#dfe3e4']]) { // tủ lạnh, máy giặt
        box(x, 262, 62, 152, k);
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.fillRect(x, 314, 62, 2);
        c.fillRect(x + 6, 290, 3, 20);
      }
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (const v of [.3, .55, .76]) quad(s, .12 + i * .16, .24 + i * .16, v, v + .15, pick(['#23272b', '#e8ecee', '#c8402f', '#2f6a9a']));
      box(462, 366, 128, 86, '#2f6a9a', 10);
    }],
    salon: [{wall: ['#f1dfe0', '#d8b9be'], side: ['#ecd6d8', '#b99aa0'], floor: ['#b59c92', '#ead9cf'], tile: 'rgba(120,80,80,.2)', ceil: '#9a8c8c', glow: '#fff0f2'}, ({box, shelf, quad, c}) => {
      for (const x of [300, 450, 600]) { // gương, ghế
        box(x - 4, Y0 + 26, 118, 132, '#c9a25a');
        const g = c.createLinearGradient(x, Y0, x + 110, Y0 + 130);
        g.addColorStop(0, '#dfeaf0');
        g.addColorStop(1, '#8fa3ad');
        c.fillStyle = g;
        c.fillRect(x + 3, Y0 + 32, 104, 120);
        box(x - 6, Y0 + 168, 122, 12, '#f6f1ea');
        for (let i = 0; i < 7; i++) { c.fillStyle = pick(GOODS); c.fillRect(x + 4 + i * 14, Y0 + 150, 8, 18); }
        box(x + 24, 316, 62, 62, '#2a2527', 6);
        c.fillStyle = '#9aa0a2';
        c.fillRect(x + 50, 378, 10, 32);
      }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) quad(s, .16 + i * .26, .36 + i * .26, .24, .6, ['#d98fa6', '#f6e6d8', '#8a4a6e'][i]);
      box(770, 366, 120, 92, '#f6f1ea', 10);
    }],
    home: [{wall: ['#dcd0a8', '#b5a67e'], side: ['#d2c49a', '#8e8059'], floor: ['#8a4a38', '#c4745a'], tile: 'rgba(70,25,15,.35)', glow: '#ffe6b0'}, ({box, quad, c}) => {
      box(430, Y0 + 22, 164, 40, '#7a1f1a'); // bàn thờ, câu đối
      c.fillStyle = '#e8c25a';
      c.fillRect(440, Y0 + 32, 144, 5);
      box(400, Y0 + 96, 224, 16, '#5a2f1c');
      for (let i = 0; i < 7; i++) { c.fillStyle = ['#e8c25a', '#c8402f', '#e8e0cc'][i % 3]; c.fillRect(420 + i * 29, Y0 + 74, 11, 22); }
      box(418, Y0 + 112, 188, 76, '#6b3a22');
      for (const x of [372, 634]) box(x, Y0 + 26, 20, 130, '#8f2f28');
      box(X0 + 10, Y0 + 40, 96, 206, '#5a3420'); // tủ
      box(X1 - 112, Y0 + 60, 96, 186, '#4a2a1a');
      box(X1 - 100, Y0 + 110, 74, 46, '#15181b');
      box(330, 372, 364, 14, '#6b3a22', 12); // bộ ghế gỗ
      for (const x of [344, 668]) box(x, 384, 14, 56, '#54301c');
      for (const x of [214, 726]) { box(x, 330, 84, 64, '#7a4528'); box(x, 392, 84, 48, '#5f351f'); }
      c.fillStyle = '#efeadc';
      for (const x of [470, 500, 530]) c.fillRect(x, 356, 15, 13);
      for (const s of [-1, 1]) { quad(s, .3, .56, .26, .5, '#6f8f9f'); quad(s, .28, .3, .24, .52, '#5a3420'); quad(s, .56, .58, .24, .52, '#5a3420'); }
    }],
    hall: [{wall: ['#e9ead9', '#c4c6b2'], side: ['#dfe1cf', '#9fa28e'], floor: ['#9c9684', '#dcd6c4'], tile: 'rgba(90,85,70,.28)', ceil: '#8d8f84', glow: '#fbfff0'}, ({box, quad, c}) => { // sảnh trụ sở, trạm xá, trường
      box(X0 + 30, Y0 + 40, 110, 204, '#7a5233'); // cửa phòng trong
      box(X1 - 140, Y0 + 40, 110, 204, '#7a5233');
      c.fillStyle = '#d9c27a';
      c.fillRect(X0 + 124, Y0 + 146, 6, 14);
      c.fillRect(X1 - 126, Y0 + 146, 6, 14);
      box(430, Y0 + 30, 164, 78, '#2f6a9a'); // bảng tin
      c.fillStyle = '#f2efe2';
      for (let i = 0; i < 8; i++) c.fillRect(440 + (i % 4) * 38, Y0 + 38 + (i / 4 | 0) * 34, 30, 26);
      box(412, 268, 200, 84, '#8a6038', 12);
      box(470, 236, 60, 32, '#23282c');
      for (const x of [250, 330, 650, 730]) { box(x, 356, 70, 10, '#2f6a9a'); box(x, 322, 70, 30, '#3a7fb4'); c.fillStyle = '#7d8184'; c.fillRect(x + 6, 366, 5, 34); c.fillRect(x + 58, 366, 5, 34); }
      for (const x of [196, 812]) { box(x - 20, 392, 44, 42, '#a5542f'); c.fillStyle = '#3f7a3a'; for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(x + ra(-40, 40), 352 + ra(-46, 40), 17, 7, ra(-1.4, 1.4), 0, 7); c.fill(); } }
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) quad(s, .26 + i * .34, .46 + i * .34, .26, .5, '#a9c4cf');
    }],
    supply: [{wall: ['#a59a86', '#7a705e'], side: ['#958a76', '#574f42'], floor: ['#55504a', '#978d7e'], tile: 'rgba(30,25,20,.2)', ceil: '#55524b'}, ({box, shelf, c}) => {
      shelf(X0 + 12, Y0 + 20, 250, 220, 4, ['#d9dde0', '#e0a83a', '#2f6a9a', '#c8402f', '#5f8f5a']);
      for (let i = 0; i < 22; i++) { // ống nhựa, thép dựng đứng
        c.fillStyle = pick(['#c9ced0', '#8f979b', '#3f7fa8', '#b86a3a']);
        c.fillRect(520 + i * 12, Y0 + ra(4, 50), 8, 300 - ra(0, 50));
      }
      for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r >> 1); i++) box(110 + i * 88, 430 - r * 32, 84, 30, pick(['#b9b09a', '#a59c88', '#c4bca8'])); // bao xi măng
      for (let i = 0; i < 6; i++) box(560 + (i % 3) * 78, 420 - (i / 3 | 0) * 44, 68, 42, pick(['#e8e4da', '#3f7f9a', '#c8402f']));
    }]
  };

  const out = {};
  for (const [name, [tone, fill]] of Object.entries(ROOMS)) {
    const map = canvasTexture(W, H, c => paint(c, tone, fill));
    out[name] = new T.MeshStandardMaterial({map, roughness: .9, emissiveMap: map, emissive: '#fff', emissiveIntensity: .34});
  }
  // sau cửa kính: cùng ảnh ấy, mặt bóng phản chiếu trời
  for (const name of Object.keys(ROOMS))
    out[name + 'Glass'] = new T.MeshStandardMaterial({map: out[name].map, color: '#c3ced4', roughness: .08, metalness: .12, envMapIntensity: 1.25});
  return out;
}

// Đoán cửa hàng bán gì từ chữ trên biển để bày đúng hàng; không có biển thì là nhà ở
const TRADES = [
  ['eatery', /PHỞ|BÚN|MIẾN|CƠM|CHÁO|LẨU|NƯỚNG|BIA|CAFE|CÀ PHÊ|COFFEE|TRÀ|NHÀ HÀNG|QUÁN|BÁNH|ĂN|SỮA|GIẢI KHÁT|BAKERY/],
  ['salon', /TÓC|SPA|NAIL|MAKEUP|THẨM MỸ|HAIR|GỘI/],
  ['clothes', /THỜI TRANG|QUẦN ÁO|VÁY|GIÀY|SHOP|SPORT|MAY |ÁO |CHĂN|GIẶT/],
  ['electric', /ĐIỆN MÁY|ĐIỆN THOẠI|MOBILE|VIETTEL|PHỤ KIỆN|TIVI|TỦ LẠNH|MÁY TÍNH|CAMERA|FPT|VINAPHONE|SIM/],
  ['workshop', /SỬA|XE MÁY|LỐP|HONDA|YAMAHA|RỬA XE|CƠ KHÍ|NHÔM|SẮT|HÀN |Ô TÔ|KÍNH/],
  ['supply', /VẬT LIỆU|SƠN|NƯỚC|NÔNG|PHÂN BÓN|GẠCH|TÔN|NỘI THẤT|GỖ|THỨC ĂN CHĂN|VẬT TƯ/],
  ['hall', /THUỐC|KHÁM|BỆNH|SIÊU ÂM|NHA KHOA|NGÂN HÀNG|BANK|BƯU ĐIỆN|MẦM NON|CÔNG AN|TRƯỜNG|VĂN PHÒNG/],
  ['grocery', /TẠP HÓA|TẠP HOÁ|BÁCH HÓA|SIÊU THỊ|MART|ĐẠI LÝ|TỔNG HỢP|HOA|CỬA HÀNG/]
];
export function tradeOf(e) {
  const t = ' ' + [...e.bien || [], ...e.dung || []].flatMap(b => (b.c || b[6] || []).map(q => q[0])).join(' ').toUpperCase() + ' ';
  return TRADES.find(q => q[1].test(t))?.[0] || 'home';
}
