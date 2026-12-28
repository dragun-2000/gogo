// Công thức hoa tiết và vật liệu nhiều cảnh cùng dùng. Mỗi cảnh gọi đúng lúc cần, vì có công thức lấy số ngẫu nhiên của cảnh.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const hoaTiet = {
  det: canh => canh.tx(
    512, 512,
    (c, w, h) => {
      c.fillStyle = '#808080';
      c.fillRect(0, 0, w, h);
      canh.noise(c, w, h, 16000, .55, ['#4c4c4c', '#b9b9b9', '#6a6a6a', '#d0d0c4'], 5);
    },
    [1, 1]
  ),
  rock: canh => canh.tx(
    512, 512,
    (c, w, h) => {
      c.fillStyle = '#5f5e58';
      c.fillRect(0, 0, w, h);
      canh.noise(c, w, h, 5000, .5, ['#3c3c39', '#85837a', '#4c5a3c', '#6f6a5c'], 22);
      c.strokeStyle = 'rgba(28,28,26,.55)';
      for (let i = 0; i < 60; i++) {
        c.lineWidth = canh.rr(1, 4);
        c.beginPath();
        let x = canh.rnd() * w, y = canh.rnd() * h;
        c.moveTo(x, y);
        for (let k = 0; k < 5; k++)
          c.lineTo(x += canh.rr(-20, 34), y += canh.rr(-8, 38));
        c.stroke();
      }
    },
    [1, 1]
  ),
  flagT: canh => canh.tx(192, 128, (c, w, h) => {
    c.fillStyle = '#d2201f';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffdf1c';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 14 : 36, a = -Math.PI / 2 + i * Math.PI / 5;
      c.lineTo(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a));
    }
    c.fill();
  }),
  leaf: canh => canh.tx(256, 256, (c, w, h) => {
    c.fillStyle = 'rgba(74,98,52,.01)';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 210; i++) {
      const a = canh.rnd() * 6.28, r = Math.sqrt(canh.rnd()) * 108;
      c.save();
      c.translate(128 + r * Math.cos(a), 128 + r * Math.sin(a));
      c.rotate(canh.rnd() * 6.28);
      c.fillStyle = `hsl(${canh.rr(84, 112)},${canh.rr(26, 40)}%,${canh.rr(27, 50)}%)`;
      c.beginPath();
      c.ellipse(0, 0, canh.rr(8, 14), canh.rr(3.5, 6), 0, 0, 6.28);
      c.fill();
      c.restore();
    }
  }),
  lm: canh => new T.MeshStandardMaterial({map: canh.leaf, alphaTest: .45, side: T.DoubleSide, roughness: .9}),
  triM: canh => canh.M('#fff', {
    side: T.DoubleSide,
    transparent: true,
    alphaTest: .5,
    map: canh.tx(128, 128, (c, w, h) => {
      c.fillStyle = '#d9a92a';
      c.strokeStyle = '#b92a22';
      c.lineWidth = 12;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(64, 14);
      c.lineTo(118, 110);
      c.lineTo(10, 110);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = '#1c1c1c';
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(60, 98);
      c.quadraticCurveTo(48, 72, 74, 52);
      c.stroke();
    })
  }),
  wt: canh => canh.tx(256, 256, (c, w, h) => {
    c.fillStyle = 'rgba(60,82,44,.01)';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 620; i++) {
      const a = canh.rnd() * 6.28, r = Math.sqrt(canh.rnd()) * (96 + 18 * Math.sin(a * 5));
      c.fillStyle = `hsl(${canh.rr(84, 112)},${canh.rr(24, 38)}%,${canh.rr(19, 40) + (-Math.sin(a) * r / 120) * 7}%)`;
      c.beginPath();
      c.ellipse(128 + r * Math.cos(a), 128 + r * Math.sin(a) * .92, canh.rr(6, 13), canh.rr(4, 8), canh.rnd() * 3, 0, 6.28);
      c.fill();
    }
  }),
  wm: canh => new T.MeshStandardMaterial({map: canh.wt, alphaTest: .4, side: T.DoubleSide, roughness: .95}),
  gt: canh => canh.tx(256, 128, (c, w, h) => {
    c.fillStyle = 'rgba(92,120,58,.01)';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 190; i++) {
      const x = canh.rnd() * w, l = canh.rr(40, 122);
      c.strokeStyle = `hsl(${canh.rr(72, 104)},${canh.rr(28, 44)}%,${canh.rr(26, 48)}%)`;
      c.lineWidth = canh.rr(1.5, 4.5);
      c.beginPath();
      c.moveTo(x, h);
      c.quadraticCurveTo(x + canh.rr(-8, 8), h - l * .6, x + canh.rr(-26, 26), h - l);
      c.stroke();
    }
  }),
  gmM: canh => new T.MeshStandardMaterial({map: canh.gt, alphaTest: .4, side: T.DoubleSide, roughness: 1}),
  tuft: canh => (() => {
    const a = [];
    for (let i = 0; i < 3; i++) {
      const g = new T.PlaneGeometry(2, 1);
      g.translate(0, .5, 0);
      g.rotateY(i * Math.PI / 3);
      const nn = g.attributes.normal;
      for (let k = 0; k < 4; k++)
        nn.setXYZ(k, 0, 1, 0);
      a.push(g);
    }
    return mergeGeometries(a);
  })(),
  grv: canh => canh.M('#fff', {
    side: T.DoubleSide,
    map: canh.tx(
      512, 512,
      (c, w, h) => {
        c.fillStyle = '#8d8a82';
        c.fillRect(0, 0, w, h);
        canh.noise(c, w, h, 26000, .7, ['#65625b', '#b2afa6', '#7d786c', '#c5c2ba'], 5);
      },
      [1, 1]
    )
  }),
};
