// Nhân vật của phần Học tập, dựng bằng mã theo kiểu đồ chơi: nghé Bi, cô Mai, bạn Lan. Mặt nhìn về +z, chân chạm 0. Miệng luôn khép, cười mỉm.
import {cau, cung, hop, nang, nhom, them, tien, tru} from './toy.js';

const mat = (g, x, y, z, r) => {
  const o = nhom(g, x, y, z);
  them(o, cau(r, 18), '#1d1512', 0, 0, 0, {s: [.82, 1, .45], khongBong: 1});
  them(o, cau(r * .34, 10), '#fff', r * .26, r * .36, r * .38, {khongBong: 1});
  them(o, cau(r * .17, 8), '#fff', -r * .24, -r * .3, r * .4, {khongBong: 1});
  return o;
};
const chopMat = (L, t, lech) => {
  const k = (t + lech) % 3.7;
  for (const o of L) o.scale.y = k < .13 ? .12 : 1;
};

// ---- nghé Bi
export function lamBi() {
  const g = nhom(null), than = nhom(g, 0, .46, 0), LONG = '#7d7784', NHAT = '#a59fa9', MOM = '#d9b8b4', MONG = '#4b454f';
  them(than, cau(.3), LONG, 0, 0, -.1, {s: [.95, .9, 1.25]});
  them(than, cau(.22), NHAT, 0, -.1, -.06, {s: [.9, .8, 1.2]});
  const chan = [];
  for (const [x, z] of [[-.15, .12], [.15, .12], [-.15, -.3], [.15, -.3]]) {
    const c = nhom(g, x, .34, z);
    them(c, nang(.075, .16), LONG, 0, -.13, 0);
    them(c, tru(.08, .088, .07), MONG, 0, -.3, 0);
    chan.push(c);
  }
  const duoi = nhom(than, 0, .1, -.46);
  them(duoi, nang(.018, .26), LONG, 0, -.13, -.03, {r: [.25, 0, 0]});
  them(duoi, cau(.045, 12), MONG, 0, -.3, -.07, {s: [.8, 1.4, .8]});
  const dau = nhom(than, 0, .24, .26);
  them(dau, cau(.27), LONG, 0, .08, 0, {s: [1, .95, .9]});
  them(dau, cau(.17), MOM, 0, -.03, .19, {s: [1.12, .78, .75]});
  for (const s of [-1, 1]) {
    them(dau, cau(.02, 10), '#8f6663', s * .06, .01, .315, {s: [1, 1.2, .5], khongBong: 1});
    them(dau, cau(.045, 14), '#ef9a9a', s * .2, .0, .165, {s: [1, .7, .5], khongBong: 1});
    them(dau, tru(.012, .038, .13), '#e9dcc0', s * .15, .33, -.03, {r: [0, 0, -s * .55]});
  }
  them(dau, cung(.055, .009, Math.PI * .8), '#8f5f5c', 0, -.035, .322, {r: [-.18, 0, Math.PI * 1.1], khongBong: 1});
  them(dau, cau(.09, 16), MONG, 0, .32, .03, {s: [1.2, .7, 1]});
  const tai = [-1, 1].map(s => {
    const o = nhom(dau, s * .24, .14, -.02);
    them(o, cau(.1, 16), LONG, s * .09, -.02, 0, {s: [1.25, .62, .35], r: [0, 0, -s * .35]});
    them(o, cau(.07, 14), MOM, s * .09, -.02, .022, {s: [1.2, .55, .3], r: [0, 0, -s * .35], khongBong: 1});
    return o;
  });
  const M = [mat(dau, -.115, .11, .222, .058), mat(dau, .115, .11, .222, .058)];
  // khăn đỏ và chuông
  them(than, cung(.2, .035, Math.PI * 2), '#e2382f', 0, .1, .2, {r: [1.15, 0, 0]});
  them(than, cau(.05, 16), '#ffcf45', 0, -.085, .36);
  const sao = nhom(g, 0, 1.15, .25);
  for (let i = 0; i < 4; i++)
    them(sao, cau(.035, 6), '#ffd94a', Math.cos(i * 1.57) * .24, 0, Math.sin(i * 1.57) * .24, {khongBong: 1});
  sao.visible = false;
  const o = {g, dau, mom: nhom(dau, 0, .44, .06), di: 0, nghieng: 0, buon: 0, sao, nhip(t, dt) {
    const b = Math.sin(t * 11) * .55 * o.di;
    chan.forEach((c, i) => { c.rotation.x = i == 0 || i == 3 ? b : -b; });
    than.position.y = .46 + Math.abs(Math.sin(t * 11)) * .035 * o.di + Math.sin(t * 2.2) * .006;
    duoi.rotation.z = Math.sin(t * 3.4) * .5;
    dau.rotation.z += (o.nghieng - dau.rotation.z) * Math.min(1, dt * 9);
    dau.rotation.x = Math.sin(t * 1.7) * .03 + o.buon;
    tai.forEach((e, i) => { e.rotation.z = Math.sin(t * 2.1 + i) * .09 * (i ? 1 : -1); });
    chopMat(M, t, 0);
    sao.rotation.y = t * 4;
  }};
  return o;
}

// ---- người: cao theo `cao`, áo và tóc khác nhau
function nguoi({cao, toc, da = '#ffdcbf', ve}) {
  const g = nhom(null), than = nhom(g), dau = nhom(than, 0, 1.08, 0);
  g.scale.setScalar(cao);
  them(dau, cau(.25), da, 0, .2, 0, {s: [1, .97, .93]});
  them(than, tru(.05, .06, .12), da, 0, 1.03, 0);
  for (const s of [-1, 1]) {
    them(dau, cau(.045, 14), da, s * .245, .17, 0, {s: [.5, 1, .7]});
    them(dau, cau(.04, 14), '#f49a93', s * .145, .1, .195, {s: [1, .6, .35], khongBong: 1});
    them(dau, cung(.04, .0075, Math.PI * .7), toc, s * .095, .255, .218, {r: [-.2, s * .35, .47], khongBong: 1});
  }
  const M = [mat(dau, -.092, .175, .212, .043), mat(dau, .092, .175, .212, .043)];
  them(dau, cau(.013, 8), '#e5ab86', 0, .125, .24, {khongBong: 1});
  them(dau, cung(.042, .0075, Math.PI * .75), '#b5493f', 0, .1, .222, {r: [.1, 0, Math.PI * 1.125], khongBong: 1});
  // tóc ôm sau gáy, chừa mặt
  them(dau, cau(.272), toc, 0, .225, -.045, {s: [1.02, 1, .93]});
  const {tay: [mauTay, mauBan], chan} = ve({g, than, dau});
  const tay = [-1, 1].map(s => {
    const o = nhom(than, s * .15, .93, 0);
    o.rotation.z = s * .28;
    them(o, nang(.045, .24), mauTay, 0, -.15, 0);
    them(o, cau(.05, 14), mauBan || da, 0, -.33, 0);
    return o;
  });
  const o = {g, dau, tay, di: 0, noi: 0, gio: [0, 0], nhip(t, dt) { // gio: mức giơ hai tay, 0 buông 1 giơ cao
    than.position.y = Math.abs(Math.sin(t * 9)) * .03 * o.di;
    chan.forEach((c, i) => { c.rotation.x = Math.sin(t * 9 + i * Math.PI) * .5 * o.di; });
    dau.rotation.z = Math.sin(t * 1.3) * .025 + Math.sin(t * 6.5) * .05 * o.noi;
    dau.rotation.x = Math.sin(t * 8.3) * .045 * o.noi;
    tay.forEach((e, i) => {
      const s = i ? 1 : -1, v = -(o.gio[i] * 2.1 + Math.sin(t * 5 + i) * .14 * o.noi + .06);
      e.rotation.x += (v - e.rotation.x) * Math.min(1, dt * 8);
      e.rotation.z = s * (.28 + Math.sin(t * 1.6) * .02);
    });
    chopMat(M, t, cao * 2);
  }};
  return o;
}

export const lamCoMai = () => nguoi({cao: 1.06, toc: '#2b1c18', ve({than, dau, g}) {
  const AO = '#f27f9a', QUAN = '#fffaf2';
  const chan = [-.075, .075].map(x => {
    const c = nhom(g, x, .5, 0);
    them(c, tru(.068, .09, .46), QUAN, 0, -.23, 0);
    them(c, hop(.1, .05, .17, .025), '#8c2f45', 0, -.472, .03);
    return c;
  });
  // áo dài: thân ôm, hai tà trước sau
  them(than, tien([[.13, .46], [.145, .55], [.115, .7], [.15, .86], [.125, .97], [.06, 1.02]]), AO);
  for (const s of [-1, 1])
    them(than, hop(.26, .42, .022, .01), AO, 0, .35, s * .115, {r: [-s * .07, 0, 0]});
  them(than, tru(.064, .07, .06), AO, 0, 1.03, 0);
  for (const [x, y] of [[-.05, .32], [.05, .28], [0, .4], [-.02, .22]])
    them(than, cau(.018, 8), '#fff3c9', x, y, .145, {s: [1, 1, .3], khongBong: 1});
  them(dau, cau(.16), '#2b1c18', 0, .02, -.16, {s: [1.25, 1.7, .6]}); // tóc dài sau lưng
  them(dau, cau(.15), '#2b1c18', -.11, .37, .1, {s: [1.15, .5, .85], r: [0, 0, .45]});
  them(dau, cau(.15), '#2b1c18', .12, .37, .1, {s: [1, .5, .85], r: [0, 0, -.5]});
  them(dau, cau(.035, 12), '#ffd34d', .23, .32, .06);
  return {tay: [AO], chan};
}});

export const lamLan = () => nguoi({cao: .84, toc: '#1f1512', da: '#ffd6b5', ve({than, dau, g}) {
  const AO = '#fdfdfb', VAY = '#27407a';
  const chan = [-.07, .07].map(x => {
    const c = nhom(g, x, .45, 0);
    them(c, tru(.05, .046, .34), '#ffd6b5', 0, -.17, 0);
    them(c, tru(.05, .05, .09), '#fff', 0, -.34, 0);
    them(c, hop(.1, .07, .18, .03), '#d9473f', 0, -.415, .03);
    return c;
  });
  them(than, tien([[.225, .4], [.2, .5], [.13, .66], [.12, .69]]), VAY);
  them(than, tien([[.13, .64], [.15, .8], [.13, .96], [.06, 1.02]]), AO);
  for (const s of [-1, 1]) {
    them(than, hop(.085, .03, .05, .012), AO, s * .045, 1.0, .07, {r: [.5, 0, -s * .5]});
    const b = nhom(dau, s * .25, .27, -.06);
    them(b, cau(.04, 12), '#f0503f', 0, 0, 0);
    them(b, cau(.085, 16), '#1f1512', s * .06, -.1, -.01, {s: [.8, 1.5, .8], r: [0, 0, s * .35]});
  }
  them(than, cau(.014, 8), VAY, 0, .86, .145, {khongBong: 1});
  them(than, cau(.014, 8), VAY, 0, .77, .15, {khongBong: 1});
  for (const [x, r] of [[-.13, .5], [0, 0], [.13, -.5]])
    them(dau, cau(.1), '#1f1512', x, .37, .135, {s: [.95, .62, .75], r: [0, 0, r]});
  return {tay: [AO], chan};
}});
