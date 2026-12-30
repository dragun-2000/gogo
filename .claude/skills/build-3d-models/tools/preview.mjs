// node preview.mjs TEN [số anh hùng] [góc] [giây] [rộng] [0|1 có hào quang] : chụp linh sủng trong cảnh giả, ảnh ra thư mục tạm/soi (đổi: biến TAM)
// số: 0 Trưng Trắc 1 Sơn Tinh 2 Lạc Long Quân 3 Thánh Gióng 4 Âu Cơ 5 Lê Lợi 6 Nguyễn Huệ 7 Hưng Đạo ; góc: sau,cheo,ben,truoc,gan,gansau,dau
import esbuild from '../../../../game/node_modules/esbuild/lib/main.js';
import fs from 'node:fs';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {mo} from '../../../../game/tools/tests/browser.mjs';
const [,,ten,I='0,1,2,3,4,5,6,7',GO='sau,cheo,ben',X='1.3',W0='480',phu='1']=process.argv,W=+W0,H=Math.round(W*.75),TM=(process.env.TAM||os.tmpdir()).replace(/\\/g,'/')+'/soi/';
const G=(process.env.GAME||fileURLToPath(new URL('../../../../game/',import.meta.url))).replace(/\\/g,'/').replace(/\/?$/,'/');
fs.mkdirSync(TM,{recursive:true});fs.copyFileSync(new URL('./preview-scene.js',import.meta.url),G+'src/_soi.js');
try{
esbuild.buildSync({entryPoints:[G+'src/_soi.js'],bundle:true,format:'iife',target:'es2022',outfile:TM+'soi.js',loader:{'.webp':'dataurl','.model':'dataurl'},logLevel:'warning'});}finally{fs.rmSync(G+'src/_soi.js');}
fs.writeFileSync(TM+'soi.html','<!DOCTYPE html><meta charset=utf-8><body><script src=soi.js></script>');
const g=GO.split(','),i=I.split(',').map(Number),x=X.split(',').map(Number),o=[];
for(const a of i)for(const b of g)for(const c of x)o.push([a,c,b]);
const cot=g.length*x.length>1?g.length*x.length:Math.min(3,i.length),dong=Math.ceil(o.length/cot);
const b=await mo(cot*W,dong*H),p=await b.tab();await p.vao('file:///'+TM.replace(/^\//,'')+'soi.html');
await p.chay(`(async()=>{for(const a of ${JSON.stringify(i)})chup(a,1,'ben',64,64);await new Promise(r=>setTimeout(r,2500));return 1})()`);
console.log(await p.chay(`(()=>{const C=document.createElement('canvas');C.width=${cot*W};C.height=${dong*H};C.style='position:fixed;inset:0;z-index:9';document.body.append(C);const c=C.getContext('2d'),L=[];${JSON.stringify(o)}.forEach(([a,x,g],k)=>{const r=chup(a,x,g,${W},${H},${phu});if(g=='${g[0]}')L.push(CHIEU[a]+' dung '+r.ms+'ms tam '+r.tam+' luot '+r.ve);c.drawImage(document.querySelector('canvas'),k%${cot}*${W},Math.floor(k/${cot})*${H},${W},${H})});return [...new Set(L)].join('\\n')+'\\nLOI '+JSON.stringify(LOI)})()`));
await p.anh(TM+''+ten+'.png');console.log(TM+ten+'.png');await b.dong();process.exit(0);
