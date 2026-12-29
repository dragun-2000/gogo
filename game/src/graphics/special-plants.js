// Lá dừa, lá chuối, rừng xa; gói kết quả trả về
export function cayDacBiet(dh) {
  const {anh, ra, laM, tp, fbm, rt, DS, TY, IM, HET, R, scene, sun, hkM, cam, vn, r0, sm, mix, la, NT, sky, SUN, them, themSan, boCay, lM, datM, dt, TL, co1, dat, TG, VAR} = dh;


  const duaT = anh(
    256,
    (c, w, h) => {
      for (let i = 0; i < 92; i++) {
        const f = i / 92, y = h * (1 - f * .95), s = i & 1 ? 1 : -1, l = w * .48 * Math.sin(Math.PI * (.14 + f * .8)) ** .7;
        c.strokeStyle = `hsl(${ra(76, 92)},${ra(30, 42)}%,${ra(24, 40)}%)`;
        c.lineWidth = ra(6, 9);
        c.beginPath();
        c.moveTo(w / 2, y);
        c.quadraticCurveTo(w / 2 + s * l * .6, y - h * .05, w / 2 + s * l, y - h * ra(.03, .06));
        c.stroke();
      }
      c.fillStyle = '#a9a45c';
      c.fillRect(w / 2 - 2.5, h * .05, 5, h);
    },
    768
  );

  const chuoiT = anh(
    256,
    (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#55752f');
      g.addColorStop(.49, '#6d8d3c');
      g.addColorStop(.51, '#87a34c');
      g.addColorStop(1, '#5f8034');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(w / 2, h);
      c.bezierCurveTo(w * 1.04, h * .85, w * 1.02, h * .25, w / 2, h * .02);
      c.bezierCurveTo(-w * .02, h * .25, -w * .04, h * .85, w / 2, h);
      c.fill();
      for (let i = 0; i < 60; i++) {
        const y = h * ra(.08, .95), s = i & 1 ? 1 : -1;
        c.strokeStyle = `rgba(${i % 3 ? '40,62,22' : '150,175,90'},.4)`;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(w / 2, y);
        c.lineTo(w / 2 + s * w * .5, y - h * .045);
        c.stroke();
      }
      c.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 11; i++) {
        const y = h * ra(.14, .9), s = i & 1 ? 1 : -1;
        c.beginPath();
        c.moveTo(w / 2 + s * w * ra(.06, .25), y);
        c.lineTo(w / 2 + s * w * .55, y - h * .05);
        c.lineTo(w / 2 + s * w * .55, y - h * ra(.03, .045));
        c.fill();
      }
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#b9c07a';
      c.fillRect(w / 2 - 3, h * .03, 6, h);
    },
    768
  );

  const duaM = laM(duaT, {ty: 'pv', vertexColors: false});
  const chuoiM = laM(chuoiT, {ty: 'pv', vertexColors: false});

  const rungX = tp(
    512,
    (u, v) => {
      let d = 9, q = 0;
      const n = 14;
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++) {
          const i = Math.floor(u * n) + a,
            j = Math.floor(v * n) + b,
            x = Math.abs(Math.sin(((i + n) % n) * 127.1 + ((j + n) % n) * 311.7) * 43758.5) % 1,
            y = Math.abs(Math.sin(((i + n) % n) * 269.5 + ((j + n) % n) * 183.3) * 24634.6) % 1,
            e = Math.hypot(u * n - i - x, v * n - j - y);
          if (e < d) {
            d = e;
            q = x;
          }
        }
      const h = Math.max(0, 1 - d * 1.05), f = fbm(u, v, 48, 3), k = (.42 + .7 * h ** .7) * (.7 + .6 * f) * (.8 + .4 * q);
      return [(62 + 26 * q) * k, (82 + 18 * q) * k, (38 + 8 * q) * k, h + f * .3];
    },
    3
  );

  window.DBG = {rt, DS, TY, IM, HET, R, scene, sun, hkM, cam};
  return {
    rungX, duaM, chuoiM, tp, fbm, vn, ra, r0, sm, mix, anh, la, NT, sky, sun, SUN, them, themSan, boCay, HET, laM, lM,
    datM, dt, TL, co1, dat, TG, VAR
  };
}
