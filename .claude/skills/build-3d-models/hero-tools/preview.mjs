// preview.mjs RA: mỗi người một tấm: mẫu | trước | chéo | nghiêng | lưng, đứng yên, chụp trong game thật
import {pathToFileURL} from 'node:url';import fs from 'node:fs';
const {mo}=await import(pathToFileURL(process.env.GOC+'/game/tools/tests/browser.mjs').href);
const ra=process.argv[2],ids=(process.argv[3]||'0,1,2,3,4,5,6,7').split(',').map(Number);
await Promise.all([0,1].map(k=>ids.filter((_,i)=>i%2==k)).filter(a=>a.length).map(async L=>{const b=await mo(1000,900);try{const p=await b.tab();
 await p.vao(pathToFileURL(process.env.GOC+'/game.html').href+'#c=3');await p.chay(`chayKhung(6);G.treo=true;0`);await new Promise(r=>setTimeout(r,1500));
 for(const i of L){const id=await p.chay(`(async()=>{const g=G.tran,m=G.me,a=G.BAN.ANH_HUNG[${i}];G.batdau(0);while(G.pha!=='chay')G.tick(.02);g.setHero(m.o,a.id);m.anh=a;for(let k=0;k<60;k++)G.tick(.02);
  g.RC.forEach(r=>{if(r!==m)r.m=-99});m.v=0;m.vt=0;m.h=0;m.vh=0;m.inv=0;m.st=0;m.ra=null;for(let k=0;k<40;k++){g.tg+=.03;G.ve(.02)}
  const {cam,R,scene}=g,W=480,H=800,out=document.createElement('canvas');out.width=W*4;out.height=H;const x=out.getContext('2d');R.setPixelRatio(1);R.setSize(W,H,false);
  const q=m.o.g.position,c=cam.clone();c.aspect=W/H;c.fov=24;c.updateProjectionMatrix();m.o.g.visible=true;
  [0,.75,Math.PI/2,Math.PI].forEach((t,n)=>{t+=m.gH;c.position.set(q.x+Math.sin(t)*4.7,q.y+1.25,q.z+Math.cos(t)*4.7);c.lookAt(q.x,q.y+.9,q.z);c.updateMatrixWorld();R.setRenderTarget(null);R.render(scene,c);x.drawImage(R.domElement,n*W,0)});
  R.setSize(innerWidth,innerHeight);window.__o=out.toDataURL('image/jpeg',.93);return a.id})()`);
 fs.writeFileSync(`${ra}/soi-${id}.jpg`,Buffer.from((await p.chay('__o')).split(',')[1],'base64'))}
}catch(e){console.log('HỎNG',e.message.slice(0,300))}finally{await b.dong()}}));
