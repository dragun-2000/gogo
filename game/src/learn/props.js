// Đồ dùng trong lớp. Gốc của mỗi món ở giữa đáy; cỡ [rộng, cao, sâu] ghi ở userData.co. Làm to hơn thật cho dễ thấy, dễ chạm.
import {cau, cung, hop, mau, nang, nhom, them, tien, tru} from './toy.js';

const MAU = {red: '#e2382f', blue: '#2c7be0', yellow: '#f6bf26', green: '#35ab57', white: '#f7f4ec', orange: '#f28a2e'};
const GO = '#d79a5b', GO2 = '#b9783f';

// bút mực: tròn, đậy nắp, có cài túi, hai đầu tù. Phải khác hẳn bút chì vì bài dạy phân biệt hai từ này
const but = (g, c) => {
  const o = nhom(g, 0, .042, 0), n = [0, 0, Math.PI / 2];
  them(o, nang(.03, .22), '#fbfbf7', -.07, 0, 0, {r: n});
  them(o, tru(.0305, .0305, .05), c, -.17, 0, 0, {r: n});
  them(o, nang(.041, .12), c, .11, 0, 0, {r: n});
  them(o, tru(.0425, .0425, .02), '#f4c542', .04, 0, 0, {r: n});
  them(o, hop(.15, .014, .022, .006), '#f4c542', .11, .05, .012);
  them(o, cau(.014), '#f4c542', .04, .05, .012);
  return [.42, .085, .085];
};
const chi = (g, c) => {
  const o = nhom(g, 0, .032, 0), n = [0, 0, -Math.PI / 2];
  them(o, tru(.03, .03, .3, 6), c, 0, 0, 0, {r: n});
  them(o, tru(.006, .03, .075, 6), '#f0cf9b', .187, 0, 0, {r: n});
  them(o, tru(.001, .01, .026, 6), '#3a3a3a', .214, 0, 0, {r: n});
  them(o, tru(.031, .031, .035), '#c9ced4', -.165, 0, 0, {r: n});
  them(o, tru(.03, .03, .045), '#f08a9b', -.203, 0, 0, {r: n});
  return [.44, .065, .07];
};

const LAM = {
  pen: but, pencil: chi,
  ruler(g, c) {
    them(g, hop(.56, .022, .1, .008), c, 0, .011, 0);
    for (let i = 0; i < 19; i++)
      them(g, hop(.004, .002, i % 3 ? .018 : .034, .001), '#fff', -.25 + i * .028, .023, .045 - (i % 3 ? .009 : .017), {khongBong: 1});
    return [.56, .03, .1];
  },
  book(g, c) {
    them(g, hop(.33, .016, .25, .007), c, 0, .009, 0);
    them(g, hop(.31, .05, .232, .008), '#fdf8ea', .004, .042, 0);
    them(g, hop(.33, .016, .25, .007), c, 0, .075, 0);
    them(g, hop(.022, .082, .25, .01), c, -.16, .042, 0);
    them(g, hop(.17, .004, .07, .001), '#fff', .02, .084, -.03, {khongBong: 1});
    them(g, cau(.026), '#ffd34d', .02, .083, .06, {s: [1, .2, 1], khongBong: 1});
    return [.33, .085, .25];
  },
  eraser(g, c) {
    them(g, hop(.17, .075, .09, .022), c, 0, .038, 0);
    them(g, hop(.1, .079, .094, .01), '#3d8fe6', -.035, .038, 0);
    return [.17, .08, .09];
  },
  schoolbag(g, c) {
    const vai = '#c9641a';
    // thân rỗng, hở miệng để bỏ đồ vào
    them(g, hop(.46, .4, .035, .03), c, 0, .21, .125);
    them(g, hop(.46, .46, .035, .03), c, 0, .24, -.125);
    for (const x of [-.215, .215])
      them(g, hop(.035, .4, .26, .03), c, x, .21, 0);
    them(g, hop(.45, .04, .26, .02), vai, 0, .03, 0);
    them(g, hop(.4, .01, .22, .004), '#4a2a14', 0, .2, 0, {khongBong: 1});
    them(g, hop(.34, .2, .07, .035), vai, 0, .15, .155);
    them(g, hop(.3, .02, .012, .005), '#ffe08a', 0, .21, .193);
    them(g, cau(.03), '#ffe08a', 0, .13, .19, {s: [1, 1, .5]});
    them(g, hop(.45, .035, .15, .016), vai, 0, .5, -.17, {r: [-.7, 0, 0]});
    them(g, cung(.06, .014, Math.PI), vai, 0, .46, -.13);
    return [.48, .46, .32];
  },
  desk(g) {
    them(g, hop(1.9, .055, .86, .02), GO, 0, .693, 0);
    them(g, hop(1.72, .07, .03), GO2, 0, .63, -.36);
    for (const x of [-.84, .84])
      for (const z of [-.34, .34])
        them(g, hop(.07, .67, .07, .02), GO2, x, .335, z);
    return [1.9, .72, .86];
  },
  chair(g) {
    them(g, hop(.5, .045, .46, .02), GO, 0, .44, 0);
    for (const x of [-.2, .2]) {
      for (const z of [-.18, .18])
        them(g, hop(.05, .43, .05, .015), GO2, x, .215, z);
      them(g, hop(.045, .48, .045, .015), GO2, x, .68, -.2);
    }
    for (const y of [.64, .82])
      them(g, hop(.44, .1, .03, .012), GO, 0, y, -.2);
    return [.5, .46, .46];
  }
};

export function lamDo(id, {k, mau: m}) {
  const g = nhom(null);
  g.userData = {id, co: LAM[k](g, MAU[m])};
  return g;
}
// trống trường, chậu cây: chỉ để ngắm
export function trongTruong(g) {
  const o = nhom(g, 0, .62, 0);
  them(o, tien([[.25, -.3], [.33, -.12], [.35, 0], [.33, .12], [.25, .3]]), '#b8322a', 0, 0, 0, {r: [Math.PI / 2, 0, 0]});
  for (const s of [-1, 1])
    them(o, tru(.255, .255, .02, 32), '#f2dfb8', 0, 0, s * .3, {r: [Math.PI / 2, 0, 0]});
  for (const x of [-.26, .26])
    them(g, hop(.06, .9, .5, .02), GO2, x * 1.35, .45, 0);
  return g;
}
export function chauCay(g, c = '#d2694a') {
  them(g, tien([[0, 0], [.1, 0], [.15, .2], [.16, .21], [.13, .2], [0, .19]]), mau(c, {side: 2}));
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    them(g, cau(.1, 14), i % 2 ? '#3f9b4b' : '#56b35c', Math.cos(a) * .08, .32 + i * .035, Math.sin(a) * .08, {s: [.5, 1.3, .5], r: [Math.sin(a) * .7, 0, -Math.cos(a) * .7]});
  }
  return g;
}
