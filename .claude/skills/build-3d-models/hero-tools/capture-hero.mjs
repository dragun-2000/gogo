// Chụp từng anh hùng trong game thật: node capture-hero.mjs RA  (mỗi người: sau, trước, nghiêng × các dáng)
import {pathToFileURL} from 'node:url';
const {mo}=await import(pathToFileURL(process.env.GOC+'/game/tools/tests/browser.mjs').href);
const ra=process.argv[2], ids=process.argv[3]?.split(',').map(Number)??[0,1,2,3,4,5,6,7];
const chia=[0,1].map(k=>ids.filter((_,i)=>i%2==k)).filter(a=>a.length);
await Promise.all(chia.map(async L=>{const b=await mo(1500,1000);try{const p=await b.tab();
 await p.vao(pathToFileURL(process.env.GOC+'/game.html').href+'#c=3');
 await p.chay(`chayKhung(6);G.treo=true;0`);
 for(const i of L){
  const r=await p.chay(`(async()=>{const g=G.tran,B=G.BAN,m=G.me;B.chonAnhHung?.(i0=${i});G.batdau(0);while(G.pha!=='chay')G.tick(.02);
   const a=B.ANH_HUNG[${i}];if(m.anh!=a){m.anh=null;}g.setHero(m.o,a.id);m.anh=a;await new Promise(r=>setTimeout(r,400));
   for(let k=0;k<60;k++)G.tick(.02);
   const {cam,R,scene}=g,W=300,H=333,out=document.createElement('canvas');out.width=1500;out.height=999;const x=out.getContext('2d');
   const S0=[R.domElement.width,R.domElement.height];R.setPixelRatio(1);R.setSize(W,H,false);
   const D=[['chay',{}],['chay2',{dm:1.3}],['nhay',{h:.9,vh:.5}],['ra chieu',{ra:1}],['dung',{v:0}]];
   for(let c=0;c<D.length;c++){const d=D[c][1],cu={m:m.m,h:m.h,vh:m.vh,v:m.v,ra:m.ra,inv:m.inv};m.inv=0;m.v=d.v??9;m.m+=d.dm||0;m.h=d.h||0;m.vh=d.vh||0;
    m.ra=d.ra?{t0:g.tDua-.4,c:m.anh.chieu[0]}:null;
    for(let k=0;k<30;k++){g.tg+=.03;g.dang(m.o,m);if(m.ra)g.tayChieu(m.o,m);g.poseHero(m.o,m)}
    G.ve(0);const q=m.o.g.position,h=m.gH,c2=cam.clone();c2.aspect=W/H;c2.fov=32;c2.updateProjectionMatrix();
    [Math.PI,0,Math.PI/2].forEach((g2,r)=>{const t=h+g2;c2.position.set(q.x+Math.sin(t)*3.9,q.y+1.5,q.z+Math.cos(t)*3.9);c2.lookAt(q.x,q.y+.92,q.z);c2.updateMatrixWorld();m.o.g.visible=true;R.setRenderTarget(null);R.render(scene,c2);x.drawImage(R.domElement,c*W,r*H,W,H)});
    Object.assign(m,cu)}
   R.setSize(innerWidth,innerHeight);document.body.innerHTML='';document.body.style.cssText='margin:0;overflow:hidden';out.style.cssText='position:fixed;left:0;top:0;z-index:99999';
   window.__o=out.toDataURL('image/jpeg',.9);return{id:a.id,loi:LOI}})()`.replace("document.body.innerHTML='';document.body.style.cssText='margin:0;overflow:hidden';out.style.cssText='position:fixed;left:0;top:0;z-index:99999';",''));
  const u=await p.chay('window.__o');(await import('node:fs')).writeFileSync(`${ra}/nv-${r.id}.jpg`,Buffer.from(u.split(',')[1],'base64'));console.log(JSON.stringify(r));}
}catch(e){console.log('HỎNG',e.message.slice(0,400))}finally{await b.dong()}}));
