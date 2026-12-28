// Vân của hiệu ứng chiêu, vẽ bằng canvas. Vẽ một lần, chiêu nào cần mới vẽ.
import * as T from 'three';
import {R, RR} from './do-nghe.js';

const TAU = Math.PI * 2;
export const cv = (w, h, f, mau) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  if (mau) t.colorSpace = T.SRGBColorSpace;
  return t;
};
// chim lạc nhìn nghiêng, mỏ dài, đuôi xoè, bay sang phải; cao khoảng 1 đơn vị
export const chimLac = (c, x, y, s, day = false) => {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath();
  c.moveTo(1.25, -.16); c.quadraticCurveTo(.7, -.2, .5, -.3); c.quadraticCurveTo(.36, -.42, .2, -.52); c.quadraticCurveTo(.26, -.34, .24, -.2);
  c.quadraticCurveTo(.05, -.12, -.12, -.2); c.lineTo(-.62, -.72); c.quadraticCurveTo(-.5, -.3, -.4, -.06);
  c.lineTo(-1.2, -.12); c.lineTo(-1.1, .04); c.lineTo(-1.22, .16); c.lineTo(-.36, .1);
  c.quadraticCurveTo(-.34, .4, -.5, .76); c.quadraticCurveTo(-.05, .46, .1, .12); c.quadraticCurveTo(.4, .02, .56, -.1); c.closePath();
  c.fill();
  if (day) { c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(.46, -.2, .045, 0, TAU); c.fill(); }
  c.restore();
};
export const matTrong = (c, x, y, R, m1 = '#fff', m0 = '#000') => { // mặt trống đồng
  c.save(); c.translate(x, y);
  const v = (r, w) => { c.beginPath(); c.arc(0, 0, r * R, 0, TAU); c.lineWidth = w * R; c.strokeStyle = m1; c.stroke(); };
  c.fillStyle = m1; c.beginPath();
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = (i % 2 ? .075 : .24) * R; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.fill();
  for (const [r, w] of [[.27, .01], [.3, .006], [.42, .008], [.45, .006], [.7, .008], [.73, .006], [.9, .008], [.97, .02]]) v(r, w);
  for (let i = 0; i < 30; i++) { c.save(); c.rotate(i / 30 * TAU); c.beginPath(); c.arc(.36 * R, 0, .026 * R, 0, TAU); c.lineWidth = .008 * R; c.strokeStyle = m1; c.stroke(); c.beginPath(); c.arc(.36 * R, 0, .008 * R, 0, TAU); c.fill(); c.restore(); }
  for (let i = 0; i < 10; i++) { c.save(); c.rotate(i / 10 * TAU); c.translate(0, -.575 * R); c.fillStyle = m1; chimLac(c, 0, 0, .125 * R); c.restore(); }
  for (let i = 0; i < 60; i++) { c.save(); c.rotate(i / 60 * TAU); c.beginPath(); c.moveTo(.75 * R, -.03 * R); c.lineTo(.88 * R, 0); c.lineTo(.75 * R, .03 * R); c.fill(); c.restore(); }
  c.restore();
};
// dải viền: răng cưa, chấm, vòng tròn tiếp tuyến, chim lạc
export const vienDS = (nen = '#000', net = '#fff', mau = false) => cv(1024, 256, (c, w, h) => {
  c.fillStyle = nen; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = net;
  for (const y of [6, 250]) c.fillRect(0, y - 6, w, 12);
  for (const y of [58, 198]) c.fillRect(0, y - 2, w, 4);
  for (let i = 0; i < 32; i++) { const x = i * 32; for (const [a, b] of [[16, 52], [240, 204]]) { c.beginPath(); c.moveTo(x, a); c.lineTo(x + 16, b); c.lineTo(x + 32, a); c.fill(); } }
  for (let i = 0; i < 4; i++) { chimLac(c, 128 + i * 256, 132, 78); c.lineWidth = 5; for (const r of [20, 9]) { c.beginPath(); c.arc(i * 256, 128, r, 0, TAU); c.stroke(); c.beginPath(); c.arc((i + 1) * 256, 128, r, 0, TAU); c.stroke(); } }
}, mau);

const nho = {};
const lam = (k, f) => nho[k] ??= f();
export const VT={ // vân
 toa:()=>lam('toa',()=>cv(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)},true)),
 lua:()=>lam('lua',()=>cv(256,256,c=>{for(let i=0;i<26;i++){const a=R(i,1)*TAU,r=R(i,2)*52,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,q=RR(i,3,26,66),g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}c.globalCompositeOperation='destination-out';for(let i=0;i<22;i++){const a=R(i,5)*TAU,r=RR(i,6,30,118),x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,q=RR(i,7,12,40),g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}},true)),
 may:()=>lam('may',()=>cv(256,256,c=>{for(let i=0;i<34;i++){const a=R(i,11)*TAU,r=R(i,12)*62,x=128+Math.cos(a)*r,y=140+Math.sin(a)*r*.6,q=RR(i,13,24,52),g=c.createRadialGradient(x-q*.2,y-q*.3,0,x,y,q);g.addColorStop(0,'rgba(255,255,255,.4)');g.addColorStop(.7,'rgba(215,225,240,.2)');g.addColorStop(1,'rgba(180,200,230,0)');c.fillStyle=g;c.fillRect(0,0,256,256)}},true)),
 tia:()=>lam('tia',()=>cv(256,32,c=>{const g=c.createLinearGradient(0,0,256,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.8,'rgba(255,255,255,.8)');g.addColorStop(1,'#fff');c.fillStyle=g;c.beginPath();c.moveTo(0,16);c.quadraticCurveTo(200,4,250,12);c.quadraticCurveTo(256,16,250,20);c.quadraticCurveTo(200,28,0,16);c.fill()},true)),
 long:()=>lam('long',()=>longT('#ffd07a','#ff4a2c','#d3121c','#7d0612')),longN:()=>lam('longN',()=>longT('#ffffff','#eefffa','#b9efe4','#5fb3aa')),
 lac:()=>lam('lac',()=>cv(256,160,c=>{c.fillStyle='#fff';chimLac(c,128,84,92,true)},true)),
 hac:()=>lam('hac',()=>cv(256,256,c=>{c.fillStyle='#fff';c.beginPath();c.moveTo(246,118);c.quadraticCurveTo(196,112,176,124);c.quadraticCurveTo(150,120,146,112);c.quadraticCurveTo(136,50,62,14);c.quadraticCurveTo(70,40,66,46);c.quadraticCurveTo(82,58,80,66);c.quadraticCurveTo(98,78,98,86);c.quadraticCurveTo(108,104,108,122);c.quadraticCurveTo(60,126,4,142);c.lineTo(50,142);c.lineTo(8,152);c.quadraticCurveTo(70,148,112,146);c.quadraticCurveTo(104,190,60,238);c.quadraticCurveTo(128,214,150,146);c.quadraticCurveTo(180,146,192,128);c.quadraticCurveTo(210,120,246,118);c.fill()},true)),
 la:()=>lam('la',()=>cv(64,128,c=>{c.fillStyle='#fff';c.beginPath();c.moveTo(32,2);c.quadraticCurveTo(58,50,34,126);c.lineTo(30,126);c.quadraticCurveTo(6,50,32,2);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=3;c.beginPath();c.moveTo(32,10);c.lineTo(32,120);c.stroke()},true)),
 trong:()=>lam('trong',()=>cv(512,512,c=>{c.scale(.5,.5);const g=c.createRadialGradient(512,512,60,512,512,512);g.addColorStop(0,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,.12)');c.fillStyle=g;c.beginPath();c.arc(512,512,505,0,TAU);c.fill();matTrong(c,512,512,508)},true)),
 vong:()=>lam('vong',()=>cv(512,512,c=>{const g=c.createRadialGradient(256,256,150,256,256,252);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.72,'rgba(255,255,255,.28)');g.addColorStop(.9,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,512,512);c.globalCompositeOperation='destination-out';for(let i=0;i<70;i++){c.lineWidth=RR(i,1,1,5);c.strokeStyle='rgba(0,0,0,.5)';const a=R(i,2)*TAU;c.beginPath();c.arc(256,256,RR(i,3,170,250),a,a+RR(i,4,.1,.7));c.stroke()}},true)),
 da:()=>lam('da2',()=>cv(64,64,c=>{c.fillStyle='#fff';c.beginPath();c.moveTo(14,18);c.lineTo(36,6);c.lineTo(58,26);c.lineTo(50,54);c.lineTo(22,58);c.lineTo(6,38);c.fill();c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.moveTo(30,34);c.lineTo(58,26);c.lineTo(50,54);c.lineTo(22,58);c.fill()},true)),
 chay:()=>lam('chay',()=>cv(512,128,c=>{c.scale(.5,.5);for(let i=0;i<220;i++){const x=R(i,1)*1024,y=128+(R(i,2)-.5)*190*(1-.3*R(i,4)),q=RR(i,3,8,44),g=c.createRadialGradient(x,y,0,x,y,q);const k=1-Math.abs(y-128)/128;g.addColorStop(0,`rgba(255,${200*k+40|0},${110*k|0},.55)`);g.addColorStop(1,'rgba(255,50,0,0)');c.fillStyle=g;c.fillRect(0,0,1024,256)}c.lineCap='round';for(let i=0;i<60;i++){let x=R(i,7)*1024,y=60+R(i,8)*136,a=R(i,9)*TAU;c.strokeStyle='rgba(20,4,0,.6)';c.lineWidth=RR(i,6,2,7);c.beginPath();c.moveTo(x,y);for(let j=0;j<5;j++){a+=RR(i*9+j,1,-.8,.8);c.lineTo(x+=Math.cos(a)*22,y+=Math.sin(a)*14)}c.stroke()}},true))};
const longT=(a,b,d,e)=>cv(128,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(.22,b);g.addColorStop(.7,d);g.addColorStop(1,e);c.fillStyle=g;c.beginPath();c.moveTo(64,4);c.bezierCurveTo(128,120,122,330,74,440);c.lineTo(54,440);c.bezierCurveTo(6,330,0,120,64,4);c.fill();c.globalCompositeOperation='destination-out';for(const[y,s]of[[170,1],[250,-1],[330,1]]){c.beginPath();c.moveTo(64+s*8,y);c.lineTo(64+s*70,y-62);c.lineTo(64+s*70,y-46);c.fill()}c.globalCompositeOperation='source-atop';c.lineWidth=1.6;for(let i=0;i<60;i++){c.strokeStyle=i%2?'rgba(255,255,255,.3)':'rgba(0,0,0,.16)';for(const s of[-1,1]){c.beginPath();c.moveTo(64,30+i*7);c.quadraticCurveTo(64+s*30,20+i*7,64+s*64,-30+i*7);c.stroke()}}c.globalCompositeOperation='source-over';c.strokeStyle='#fff3d8';c.lineWidth=5;c.beginPath();c.moveTo(64,20);c.lineTo(64,506);c.stroke()},true);
