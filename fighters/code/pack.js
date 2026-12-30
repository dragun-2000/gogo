// Đóng gói nhân vật và vũ khí cho game: gộp mọi khối thành một lưới, rút còn khoảng 10.000 tam giác, trải ảnh,
// phủ màu + nếp áo (ảnh hướng mặt) + độ nhám, kim loại; gắn 18 xương trùng tên với anh hùng trong game.
//   node capture.mjs "mau=1024&tg=10000" ../../../game/src/models/fighters pack.js
import * as THREE from 'three';
import {MeshoptSimplifier as MS} from 'three/addons/libs/meshopt_simplifier.module.js';
import {cl,ss,mix,no,off,tube,box,march,mesh} from './sdf.js';
import {nguoi,soLau,TAY_A} from './body.js';
import {chu} from './materials.js';
import {VU_KHI,NHE} from './weapons.js';
const Q=new URLSearchParams(location.search),gui=(t,b)=>fetch('/'+t,{method:'POST',body:b}),log=t=>gui('log',t);
addEventListener('error',e=>gui('loi',e.message+' '+e.filename+':'+e.lineno));addEventListener('unhandledrejection',e=>gui('loi',''+(e.reason?.stack||e.reason)));
const nghi=()=>new Promise(r=>setTimeout(r)),V=(...a)=>new THREE.Vector3(...a);
export const XUONG=['Hips','Spine','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot'],CHA=[-1,0,1,2,1,4,5,6,1,8,9,10,0,12,13,0,15,16];
// tệp: [4 byte dài phần đầu][JSON][đệm][các khối]
const dong=async(ten,dau,khoi)=>{const L=[];let n=0;dau.khoi={};for(const[k,b0]of Object.entries(khoi)){const b=b0 instanceof Blob?new Uint8Array(await b0.arrayBuffer()):new Uint8Array(b0.buffer,b0.byteOffset,b0.byteLength);dau.khoi[k]=[n,b.length];L.push(b);const d=(4-b.length%4)%4;if(d)L.push(new Uint8Array(d));n+=b.length+d}
 let j=new TextEncoder().encode(JSON.stringify(dau));const p=(4-j.length%4)%4,J=new Uint8Array(j.length+p).fill(32);J.set(j);await gui('tep/'+ten,new Blob([new Uint32Array([J.length]),J,...L]));return n};
const anh=(w,h,d,q)=>new Promise(r=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(d,w,h),0,0);c.toBlob(r,'image/webp',q)});
const diem=t=>{const c=t.image,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return(u,v)=>{if(u<0||v<0||u>=1||v>=1)return null;const i=((1-v)*c.height|0)*c.width+(u*c.width|0);return[d[i*4],d[i*4+1],d[i*4+2],d[i*4+3]/255]}};
const fb=(x,y,z)=>no(x,y,z)*.5+no(x*2.1+3,y*2.1+3,z*2.1+3)*.3+no(x*4.3+7,y*4.3+7,z*4.3+7)*.2;

async function nhanVat(loai){const t0=performance.now(),n=nguoi(loai,1,true),{CS,DAU,HA,hip,knee,ank,sh,vai,G}=n,BO=new Set(['sungngan','trong2','vienmieng','daitui','quaitui','tuiq0']);
 const parts=n.parts.filter(p=>!BO.has(p.ten)),them=(ten,f,lo,hi,ud)=>parts.push({ten,f,lo,hi,m:{userData:ud}});
 if(!CS){const bm=off(vai,.0095),P=[];for(let k=0;k<=30;k++){const a=k/30*2-1;P.push(march(bm,[a*.088,1.330+.115*a*a*Math.abs(a),.35],[0,0,-1]))}them('chuyen',tube(P,.0042),[-.11,1.31,0],[.11,1.47,.2],{kieu:9,mau:'#e0a92e',rough:.25,metal:1})}
 {const y=CS?.975:.945,p=parts.find(p=>p.ten==='that'),z=march(p.f,[0,y,.3],[0,0,-1])[2];them('khoathat',box([0,y,z+.003],[.030,.018,.006],.003),[-.04,y-.03,z-.02],[.04,y+.03,z+.03],{kieu:9,mau:CS?'#4a505a':'#a59c88',rough:.35,metal:.9})}
 for(const p of parts)if(p.ten==='trong'||p.ten==='gongk'){const f=p.f;p.f=off(f,p.ten==='trong'?.0028:.0032)} // dày hơn cỡ ô lưới thì mới không lốm đốm
 const K=parts.length,F=parts.map(p=>p.f),B=parts.flatMap(p=>[p.lo[0]-.06,p.lo[1]-.06,p.lo[2]-.06,p.hi[0]+.06,p.hi[1]+.06,p.hi[2]+.06]);let gan=0;
 const D=(x,y,z)=>{let d=1;gan=0;for(let i=0,b=0;i<K;i++,b+=6){if(x<B[b]||y<B[b+1]||z<B[b+2]||x>B[b+3]||y>B[b+4]||z>B[b+5])continue;const e=F[i](x,y,z);if(e<d){d=e;gan=i}}return d};
 const huong=(x,y,z,e)=>{const a=D(x+e,y,z)-D(x-e,y,z),b=D(x,y+e,z)-D(x,y-e,z),c=D(x,y,z+e)-D(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]};
 const g=mesh(D,[-.80,-.02,-.36],[.80,1.94,.36],.005);await log(`${loai}: lưới gộp ${g.index.count/3} tam giác, ${Math.round(performance.now()-t0)}ms`);await nghi();
 const P0=g.attributes.position.array,W=new Float32Array(P0);for(let i=0;i<W.length;i+=3){const k=1+.55*ss(1.42,1.52,W[i+1])*(Math.abs(W[i])<.2?1:0);W[i]*=k;W[i+1]=1.47+(W[i+1]-1.47)*k;W[i+2]*=k}
 await MS.ready;const[I]=MS.simplify(new Uint32Array(g.index.array),W,3,(+Q.get('tg')||10000)*3,1,['LockBorder'].slice(1));
 // chỉ giữ mảnh lớn (bỏ hạt vụn)
 const cha=new Int32Array(P0.length/3).map((_,i)=>i),tim=a=>{while(cha[a]!==a)a=cha[a]=cha[cha[a]];return a};for(let i=0;i<I.length;i+=3){cha[tim(I[i])]=tim(I[i+1]);cha[tim(I[i+2])]=tim(I[i+1])}const dem=new Map();for(let i=0;i<I.length;i+=3){const k=tim(I[i]);dem.set(k,(dem.get(k)||0)+1)}
 const T=[];for(let i=0;i<I.length;i+=3)if(dem.get(tim(I[i]))>=12)T.push([I[i],I[i+1],I[i+2]]);const nt=T.length,pt=i=>[P0[i*3],P0[i*3+1],P0[i*3+2]];
 const FN=T.map(([a,b,c])=>{const A=V(...pt(a)),u=V(...pt(b)).sub(A),v=V(...pt(c)).sub(A).cross(u).negate(),S=v.length();return{n:v.divideScalar(S||1),s:S/2}});
 // chia mảng: lan từ mặt lớn nhất sang mặt kề còn cùng hướng
 const canh=new Map();T.forEach((t,i)=>{for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],q=a<b?a*4194304+b:b*4194304+a;canh.has(q)?canh.get(q).push(i):canh.set(q,[i])}});const ke=T.map(()=>[]);for(const L of canh.values())for(const a of L)for(const b of L)a!==b&&ke[a].push(b);
 const M=new Int32Array(nt).fill(-1),MG=[];for(const s of[...T.keys()].sort((a,b)=>FN[b].s-FN[a].s)){if(M[s]>=0)continue;const id=MG.length,L=[s],tb=FN[s].n.clone().multiplyScalar(FN[s].s);M[s]=id;for(let q=0;q<L.length;q++)for(const k of ke[L[q]]){if(M[k]>=0)continue;const N=tb.clone().normalize();if(FN[k].n.dot(N)<.55||FN[k].n.dot(FN[s].n)<.42)continue;M[k]=id;L.push(k);tb.addScaledVector(FN[k].n,FN[k].s)}MG.push({L,n:tb.normalize()})}
 // trải phẳng, xoay cho gọn, xếp vào ảnh
 const KT=+Q.get('mau')||1024;for(const m of MG){const N=m.n,U0=Math.abs(N.y)>.9?V(1,0,0):V(0,1,0).cross(N).normalize();U0.addScaledVector(N,-U0.dot(N)).normalize();const V0=N.clone().cross(U0),vs=[...new Set(m.L.flatMap(i=>T[i]))];let best=null;for(let k=0;k<18;k++){const a=k/18*Math.PI/2,U=U0.clone().multiplyScalar(Math.cos(a)).addScaledVector(V0,Math.sin(a)),R=N.clone().cross(U);let x0=9,x1=-9,y0=9,y1=-9;for(const i of vs){const p=V(...pt(i)),x=p.dot(U),y=p.dot(R);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const s=(x1-x0)*(y1-y0);if(!best||s<best.s)best={s,U,R,x0,y0,w:x1-x0,h:y1-y0}}
  if(best.h>best.w){const{U,R,x0,y0,w,h}=best;best={U:R,R:U.clone().negate(),x0:y0,y0:-(x0+w),w:h,h:w}}
  const c=vs.reduce((a,i)=>a+P0[i*3+1],0)/vs.length,x=vs.reduce((a,i)=>a+Math.abs(P0[i*3]),0)/vs.length;m.k=c>1.5&&x<.15?1.45:c>1.05&&x<.24?1.1:1;Object.assign(m,best,{vs})}
 const thu=s=>{const L=[...MG].sort((a,b)=>b.h*b.k-a.h*a.k),duong=new Int32Array(KT);for(const m of L){const w=Math.ceil(m.w*m.k*s)+4,h=Math.ceil(m.h*m.k*s)+4;let bx=-1,by=1e9;for(let x=0;x+w<=KT;x+=2){let y=0;for(let i=x;i<x+w;i++)if(duong[i]>y){y=duong[i];if(y>=by)break}if(y<by){by=y;bx=x}}if(bx<0||by+h>KT)return false;duong.fill(by+h,bx,bx+w);m.px=bx+2;m.py=by+2}return true};
 let a=50,b=3000;for(let i=0;i<14;i++){const s=(a+b)/2;thu(s)?a=s:b=s}thu(a);await log(`${loai}: ${nt} tam giác, ${MG.length} mảng, ${Math.round(a)} điểm ảnh mỗi mét`);
 // đỉnh mới theo mảng
 const pos=[],nor=[],uv=[],idx=[],px=[];for(const m of MG){const mp=new Map();for(const t of m.L)for(const i of T[t]){let q=mp.get(i);if(q===undefined){q=pos.length/3;mp.set(i,q);const p=pt(i),v=V(...p),x=m.px+(v.dot(m.U)-m.x0)*m.k*a,y=m.py+(v.dot(m.R)-m.y0)*m.k*a;pos.push(...p);nor.push(...huong(...p,.007));px.push(x,y);uv.push(x/KT,y/KT)}idx.push(q)}}
 const nv=pos.length/3;
 // xương: gán theo vị trí
 const heads=[[0,.93,0],[0,1.12,0],[0,1.42,-.015],[0,1.50,-.01],[.07,1.42,-.005],sh[1],n.el[1],n.wr[1],[-.07,1.42,-.005],sh[0],n.el[0],n.wr[0],hip[1],knee[1],ank[1],hip[0],knee[0],ank[0]],J=new Uint8Array(nv*4),Wt=new Uint8Array(nv*4);
 for(let i=0;i<nv;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];D(x,y,z);const ten=parts[gan].ten,w=new Float32Array(18),s=x>0?1:-1,L=x>0?0:4,Cn=x>0?0:3;
  const dx=x*s-.205,dy=y-1.432,dz=z+.005,t=dx*TAY_A[0]+dy*TAY_A[1],r=Math.hypot(dx-t*TAY_A[0],dy-t*TAY_A[1],dz),tay=ss(.155,.105,r)*ss(-.07,.07,t);
  if(DAU.has(ten)&&ten!=='mat'&&ten!=='trum')w[3]=1;
  else if(['giay','de','day'].includes(ten)){const k=ss(.10,.19,y);w[14+Cn]=1-k;w[13+Cn]=k}
  else if(ten==='gang'||ten==='kn'||ten==='cotay')w[7+L]=1;
  else{let th=1;if(tay>0){const e=ss(-.045,.045,t-.285),h=ss(-.03,.03,t-.553),v=ten.startsWith('gvai')?.55:1;w[5+L]+=tay*(1-e)*v;w[4+L]+=tay*(1-e)*(1-v);w[6+L]+=tay*e*(1-h);w[7+L]+=tay*e*h;th-=tay}
   const ch=ss(1.43,1.52,y),dau=ch,e=ss(.96,1.14,y),c=ss(.965,.83,y)*ss(.25,.18,Math.abs(x)*(y>.9?1:0));
   if(y>1.43&&!tay){w[3]+=th*dau;w[1]+=th*(1-dau)}else if(y>.97||y>.9&&ten!=='quan'&&!ten.startsWith('dai')&&ten!=='bao'){w[1]+=th*e;w[0]+=th*(1-e)}
   else{const k=ss(-.03,.03,x),g2=ss(knee[0][1]+.05,knee[0][1]-.05,y),b2=ten.startsWith('goi')||ten==='daigoi'?Math.max(g2,.55):g2;w[0]+=th*(1-c);w[12]+=th*c*k*(1-b2);w[13]+=th*c*k*b2;w[15]+=th*c*(1-k)*(1-b2);w[16]+=th*c*(1-k)*b2}}
  const o=[...w.keys()].sort((p,q)=>w[q]-w[p]).slice(0,4),tg=o.reduce((p,q)=>p+w[q],0);let con=255;o.forEach((q,k)=>{const v=k===3?con:Math.min(con,Math.round(w[q]/tg*255));J[i*4+k]=q;Wt[i*4+k]=v;con-=v});if(con)Wt[i*4]+=con}
 // phủ ảnh từng điểm
 const N2=KT*KT,mau=new Uint8ClampedArray(N2*4),nm=new Uint8ClampedArray(N2*4),orm=new Uint8ClampedArray(N2*4),co=new Uint8Array(N2),C=parts.map(p=>{const u=p.m.userData||{};return{kieu:u.kieu??0,c:new THREE.Color(u.mau||'#333').toArray(),c2:new THREE.Color(u.mau2||'#000').toArray(),r:u.rough??.85,m:u.metal??0}});
 const lau=CS?null:diem(soLau()),cT=CS?diem(chu('CẢNH SÁT',{w:640,h:180,co:118,mau:'#f5c93a',nen:'#0b0d12'})):null,vang=new THREE.Color(),lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},sr=v=>255*(v<=.0031308?v*12.92:1.055*Math.max(v,0)**(1/2.4)-.055);
 let q0=0,luc=performance.now();for(const m of MG)for(let f=0;f<m.L.length;f++,q0+=3){const[i,j,k]=[idx[q0],idx[q0+1],idx[q0+2]],ax=px[i*2],ay=px[i*2+1],bx=px[j*2],by=px[j*2+1],cx=px[k*2],cy=px[k*2+1],dt=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(dt)<1e-6)continue;
  const X0=Math.max(0,Math.floor(Math.min(ax,bx,cx)-1)),X1=Math.min(KT-1,Math.ceil(Math.max(ax,bx,cx)+1)),Y0=Math.max(0,Math.floor(Math.min(ay,by,cy)-1)),Y1=Math.min(KT-1,Math.ceil(Math.max(ay,by,cy)+1)),le=.8*Math.max(Math.hypot(bx-ax,by-ay),Math.hypot(cx-ax,cy-ay),Math.hypot(cx-bx,cy-by))/Math.abs(dt);
  for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const o=Y*KT+X,x=X+.5-ax,y=Y+.5-ay,v=(x*(cy-ay)-(cx-ax)*y)/dt,w=((bx-ax)*y-x*(by-ay))/dt,u=1-v-w,mi=Math.min(u,v,w);if(mi<-le||(mi<0?co[o]>=1:co[o]===2))continue;co[o]=mi<0?1:2;
   const tr=(A,e)=>A[i*3+e]*u+A[j*3+e]*v+A[k*3+e]*w;let p=[tr(pos,0),tr(pos,1),tr(pos,2)],Nn=V(tr(nor,0),tr(nor,1),tr(nor,2)).normalize();
   for(let e=0;e<2;e++){const d=cl(D(...p),-.012,.012);p=[p[0]-Nn.x*d,p[1]-Nn.y*d,p[2]-Nn.z*d]}
   D(...p);const id=gan,c=C[id],ten=parts[id].ten,h=huong(...p,.0016);let ao=0;for(const[e,r]of[[.012,.8],[.05,1],[.14,.7]])ao+=r*Math.max(0,e-D(p[0]+h[0]*e,p[1]+h[1]*e,p[2]+h[2]*e))/e;ao=1-.72*Math.min(1,ao/1.9);
   const lom=cl((.006-F[id](p[0]+h[0]*.006,p[1]+h[1]*.006,p[2]+h[2]*.006))/.006*1.6),loi=cl((F[id](p[0]-h[0]*.0055,p[1]-h[1]*.0055,p[2]-h[2]*.0055)+.0055)/.0055*1.6);
   const lx=p[0],ly=p[1]+(DAU.has(ten)?HA:0),lz=p[2],n9=fb(lx*9,ly*9,lz*9),n48=fb(lx*48,ly*48,lz*48);let r=[...c.c],ro=c.r,me=c.m;const nh=q=>{r=r.map(v=>v*q)};
   if(c.kieu===8){const q=fb(lx*11+9,ly*17+9,lz*11+9),q2=fb(lx*14+31,ly*20+31,lz*14+31),e=ss(.51,.55,q);r=r.map((v,z)=>mix(v,c.c2[z],e));nh(1-.5*ss(.55,.59,q2))}
   if(c.kieu===5)nh(mix(.62,1.55,ss(.35,.7,n9+.25*n48)));if(c.kieu!==9&&c.kieu!==4)nh((.76+.48*n9)*(.86+.28*n48));
   if(c.kieu===2||c.kieu===3){const q=cl(loi*ss(.3,.62,fb(lx*70,ly*70,lz*70)+.18*loi))*.75;r=r.map((v,z)=>mix(v,v*1.3+[.085,.09,.10][z],q));ro=mix(ro,.35,q*.5)}
   if([0,1,5,8].includes(c.kieu)){nh((1+.75*loi*(.5+n48))*(1-.5*lom))}if(c.kieu===1)nh(1+.35*ss(.5,.8,n48));
   if(c.kieu===10&&lz>0){const q=lau((lx+.1)/.2,(ly-1.56)/.24);if(q){const e=q[3]*.95*ss(0,.03,lz);r=r.map((v,z)=>mix(v,lin(q[z]),e))}}
   if(ten==='aoda'&&h[2]<-.2){const q=lau(-lx/.22+.5,(ly-1.165)/.26+.5);if(q){const e=q[3]*.85;r=r.map((v,z)=>mix(v,lin(q[z]),e))}}
   if(cT&&(ten==='giap'||ten==='dai')&&Math.abs(h[2])>.5){const q=h[2]>0?cT(lx/.17+.5,(ly-1.385)/.048+.5):cT(-lx/.20+.5,(ly-1.372)/.057+.5);if(q)r=q.slice(0,3).map(lin)}
   if(ten==='nvg'){const q=(1.87-HA)}
   nh(.55+.45*ao);const S=1.18; // hơi sáng hơn ảnh mẫu: nắng ngoài đường làm tối vùng đen
   for(let z=0;z<3;z++)mau[o*4+z]=sr(Math.min(1,r[z]*S+.004));mau[o*4+3]=255;orm[o*4]=ao*255;orm[o*4+1]=cl(ro*(.8+.4*fb(lx*26,ly*26,lz*26)),.05,1)*255;orm[o*4+2]=me*255;orm[o*4+3]=255;
   const Tt=m.U.clone().addScaledVector(Nn,-m.U.dot(Nn)),Bt=m.R.clone().addScaledVector(Nn,-m.R.dot(Nn)),sc=1/Math.max(Tt.length(),Bt.length(),1e-3);Tt.multiplyScalar(sc);Bt.multiplyScalar(sc);const hv=V(...h),tt=Tt.dot(Tt),bb=Bt.dot(Bt),tb=Tt.dot(Bt),de=tt*bb-tb*tb||1e-6,h1=hv.dot(Tt),h2=hv.dot(Bt);let na=(h1*bb-h2*tb)/de,nb=(h2*tt-h1*tb)/de,nc=Math.max(.15,hv.dot(Nn));const l=Math.hypot(na,nb,nc);
   nm[o*4]=(na/l*.5+.5)*255;nm[o*4+1]=(nb/l*.5+.5)*255;nm[o*4+2]=(nc/l*.5+.5)*255;nm[o*4+3]=255}
  if(performance.now()-luc>4000){await log(`${loai}: phủ ${Math.round(q0/idx.length*100)}%`);luc=performance.now()}}
 // loang ra ngoài mép 4 điểm
 for(let l=0;l<4;l++){const c0=co.slice();for(let Y=0;Y<KT;Y++)for(let X=0;X<KT;X++){const o=Y*KT+X;if(c0[o])continue;for(const[a1,b1]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=X+a1,y=Y+b1;if(x<0||y<0||x>=KT||y>=KT||!c0[y*KT+x])continue;const s=(y*KT+x)*4;for(const A of[mau,nm,orm])for(let z=0;z<4;z++)A[o*4+z]=A[s+z];co[o]=1;break}}}
 for(let o=0;o<N2;o++)if(!co[o]){mau.set([20,20,22,255],o*4);nm.set([128,128,255,255],o*4);orm.set([255,200,0,255],o*4)}
 const nua=d=>{const h=KT/2,r=new Uint8ClampedArray(h*h*4);for(let y=0;y<h;y++)for(let x=0;x<h;x++)for(let z=0;z<4;z++){const o=(y*2*KT+x*2)*4+z;r[(y*h+x)*4+z]=(d[o]+d[o+4]+d[o+KT*4]+d[o+KT*4+4])/4}return r};
 const kh={p:Int16Array.from(pos,v=>Math.round(v*16000)),n:Int8Array.from(nor,v=>Math.round(v*127)),u:Uint16Array.from(uv,v=>Math.round(v*65535)),j:J,w:Wt,i:Uint16Array.from(idx),map:await anh(KT,KT,mau,.86),nor:await anh(KT,KT,nm,.88),orm:await anh(KT/2,KT/2,nua(orm),.8)};
 const by=await dong({'canh-sat':'police','ke-trom':'thief'}[loai]+'.model',{nv,nt,heads:heads.map(h=>h.map(v=>+v.toFixed(4))),parent:CHA,bones:XUONG,gc:n.gc,hx:n.hx,duoi:n.duoi,sung:n.gun.m.elements.map(v=>+v.toFixed(5)),tay:n.tay.m.elements.map(v=>+v.toFixed(5))},kh);
 await log(`${loai}: xong ${nv} đỉnh, ${nt} tam giác, ${Math.round(by/1024)} KB, ${Math.round((performance.now()-t0)/1000)} giây`)}

// Vũ khí: gộp mọi món vào một lưới, màu và chất liệu nằm ở đỉnh, chữ và hoa văn vào một ảnh nhỏ
async function vuKhi(){NHE.bat=true;const A=1024,c=document.createElement('canvas');c.width=c.height=A;const x=c.getContext('2d');x.clearRect(0,0,A,A);x.fillStyle='#fff';x.fillRect(0,0,16,16);let ty=20;const da=new Map(),dau={mon:{}},kh={};
 for(const[phe,L]of Object.entries(VU_KHI))for(const[i,ten]of[[0,'dai'],[1,'ngan'],[2,'bom']]){const g=L[i]();g.updateMatrixWorld(true);let P=[],N=[],U=[],C=[],R=[];g.traverse(o=>{if(!o.isMesh)return;const m=o.material,G=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),u=m.userData||{},n=G.attributes.position.count,mep=G.attributes.mep;
   if(m.transparent&&!m.map&&m.opacity<.5)return; // kính trong: bỏ, để thấy xuyên qua khung ngắm
   let O=null;if(m.map){const im=m.map.image,k=Math.min(1,440/im.width,230/im.height),w=Math.round(im.width*k),h=Math.round(im.height*k);O=da.get(im.width+'x'+im.height+im.toDataURL().length);if(!O){if(ty+h>A)throw Error('hết chỗ ảnh chữ');x.drawImage(im,0,ty,w,h);O=[0,ty,w,h];da.set(im.width+'x'+im.height+im.toDataURL().length,O);ty+=h+6}}
   const phat=m.isMeshBasicMaterial?1:m.emissiveMap?1:m.emissive&&m.emissiveIntensity>0&&m.emissive.getHex()?1:0,co=m.map?new THREE.Color('#fff'):phat&&!m.isMeshBasicMaterial?m.emissive.clone():m.color.clone();if(m.isMeshBasicMaterial)co.setRGB(1,.12,.08);
   for(let v=0;v<n;v++){const p=[0,1,2].map(e=>G.attributes.position.getComponent(v,e));P.push(...p);N.push(...[0,1,2].map(e=>G.attributes.normal.getComponent(v,e)));
    if(O){const a=G.attributes.uv.getX(v),b=G.attributes.uv.getY(v);U.push((O[0]+a*O[2])/A,1-(O[1]+(1-b)*O[3])/A)}else U.push(8/A,1-8/A);
    let k=1;const q=c=>Math.max(0,Math.min(1,c));if(u.kieu===7)k=.62+.75*no(p[0]*9,p[1]*130,p[2]*130);else if(u.kieu!==undefined&&u.kieu!==9)k=.85+.3*fb(p[0]*20,p[1]*20,p[2]*20);const me=mep?mep.getX(v):0,s=(u.kieu===2||u.kieu===3)?me*.5:0;C.push(...co.toArray().map((c,z)=>q((c*k*(phat?1:1.15)+s*[.07,.075,.085][z]))));R.push(m.roughness??.6,u.metal??m.metalness??0,phat)}});
  // gộp đỉnh trùng
  const mp=new Map(),I=[],o={p:[],n:[],u:[],c:[],r:[]},s8=v=>Math.round(v*127),u8=v=>Math.round(v*255),sr=v=>Math.round(255*Math.sqrt(v));for(let v=0;v<P.length/3;v++){const q=[...P.slice(v*3,v*3+3).map(a=>Math.round(a*30000)),...N.slice(v*3,v*3+3).map(s8),...U.slice(v*2,v*2+2).map(a=>Math.round(a*65535)),...C.slice(v*3,v*3+3).map(sr),...R.slice(v*3,v*3+3).map(u8)],k=q.join();let e=mp.get(k);if(e===undefined){e=o.p.length/3;mp.set(k,e);o.p.push(...q.slice(0,3));o.n.push(...q.slice(3,6),0);o.u.push(...q.slice(6,8));o.c.push(...q.slice(8,11),255);o.r.push(...q.slice(11,14),255)}I.push(e)}
  const J=[];for(let i=0;i<I.length;i+=3)if(I[i]!==I[i+1]&&I[i+1]!==I[i+2]&&I[i]!==I[i+2])J.push(I[i],I[i+1],I[i+2]);
  await MS.ready;let J2=J;const tran=ten==='dai'?7600:ten==='bom'?3600:3000;if(J.length/3>tran){J2=[...MS.simplify(new Uint32Array(J),Float32Array.from(o.p,v=>v/30000),3,tran*3,.004)[0]];const mp2=new Map(),cu=o;const m={p:[],n:[],u:[],c:[],r:[]},it={p:3,n:4,u:2,c:4,r:4};J2=J2.map(v=>{let q=mp2.get(v);if(q===undefined){q=m.p.length/3;mp2.set(v,q);for(const e in it)for(let z=0;z<it[e];z++)m[e].push(cu[e][v*it[e]+z])}return q});Object.assign(o,m)}
  const k=phe+'-'+ten;dau.mon[k]={nv:o.p.length/3,nt:J2.length/3};if(o.p.length/3>65535)throw Error(k+' nhiều đỉnh');Object.assign(kh,{[k+'.p']:Int16Array.from(o.p),[k+'.n']:Int8Array.from(o.n),[k+'.u']:Uint16Array.from(o.u),[k+'.c']:Uint8Array.from(o.c),[k+'.r']:Uint8Array.from(o.r),[k+'.i']:Uint16Array.from(J2)});await log(`${k}: ${J2.length/3} tam giác`)}
 // cắt ảnh cho vừa
 kh.map=await new Promise(r=>c.toBlob(r,'image/webp',.9));const by=await dong('weapons.model',dau,kh);await log(`vũ khí: ${Math.round(by/1024)} KB, ảnh dùng ${ty}/${A}`)}
(async()=>{const ai=(Q.get('ai')||'sung,canh-sat,ke-trom').split(',');for(const a of ai)a==='sung'?await vuKhi():await nhanVat(a);await gui('xong','')})();
