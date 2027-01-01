// Đóng gói bốn người chơi của màn ném còn: dựng lưới từng phần rồi ghép lại, trải ảnh, phủ màu;
// gắn 18 xương trùng tên với anh hùng trong game, thêm vài xương mềm cho tóc và dải đai.
//   node tools/nem-con-people/capture.mjs pack.js "mau=1024" src/models/nem-con
import * as THREE from 'three';
import {MeshoptSimplifier as MS} from 'three/addons/libs/meshopt_simplifier.module.js';
import {cl,ss,mix,no,mesh} from './sdf.js';
import {chibi,AI as AI_NEM} from './chibi.js';
import {conGiap,AI as AI_GIAP,VAT,TEP} from './zodiac.js'; // thêm bo=giap: mười hai con giáp, ra src/models/zodiac
const Q=new URLSearchParams(location.search),gui=(t,b)=>fetch('/'+t,{method:'POST',body:b}),log=t=>gui('log',t),GIAP=Q.get('bo')==='giap',nan=GIAP?conGiap:chibi,AI=GIAP?[...AI_GIAP,...VAT]:AI_NEM;
addEventListener('error',e=>gui('loi',e.message+' '+e.filename+':'+e.lineno));addEventListener('unhandledrejection',e=>gui('loi',''+(e.reason?.stack||e.reason)));
const nghi=()=>new Promise(r=>setTimeout(r)),V=(...a)=>new THREE.Vector3(...a);
export const XUONG=['Hips','Spine','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot'],CHA=[-1,0,1,2,1,4,5,6,1,8,9,10,0,12,13,0,15,16];
// tệp: [4 byte dài phần đầu][JSON][đệm][các khối]
const dong=async(ten,dau,khoi)=>{const L=[];let n=0;dau.khoi={};for(const[k,b0]of Object.entries(khoi)){const b=b0 instanceof Blob?new Uint8Array(await b0.arrayBuffer()):new Uint8Array(b0.buffer,b0.byteOffset,b0.byteLength);dau.khoi[k]=[n,b.length];L.push(b);const d=(4-b.length%4)%4;if(d)L.push(new Uint8Array(d));n+=b.length+d}
 let j=new TextEncoder().encode(JSON.stringify(dau));const p=(4-j.length%4)%4,J=new Uint8Array(j.length+p).fill(32);J.set(j);await gui('tep/'+ten,new Blob([new Uint32Array([J.length]),J,...L]));return n};
const anh=(w,h,d,q,W=w)=>new Promise(r=>{let c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(d,w,h),0,0);if(W<w){const e=document.createElement('canvas'),g=e.getContext('2d');e.width=e.height=W;g.imageSmoothingQuality='high';g.drawImage(c,0,0,W,W);c=e}c.toBlob(r,'image/webp',q)});
const fb=(x,y,z)=>no(x,y,z)*.5+no(x*2.1+3,y*2.1+3,z*2.1+3)*.3+no(x*4.3+7,y*4.3+7,z*4.3+7)*.2;

async function nhanVat(loai){const t0=performance.now(),n=await nan(loai),{parts,hip,knee,ank,sh}=n;
 const K=parts.length,F=parts.map(p=>p.f),B=parts.flatMap(p=>[p.lo[0]-.06,p.lo[1]-.06,p.lo[2]-.06,p.hi[0]+.06,p.hi[1]+.06,p.hi[2]+.06]);let gan=0;
 const D=(x,y,z)=>{let d=1;gan=0;for(let i=0,b=0;i<K;i++,b+=6){if(x<B[b]||y<B[b+1]||z<B[b+2]||x>B[b+3]||y>B[b+4]||z>B[b+5])continue;const e=F[i](x,y,z);if(e<d){d=e;gan=i}}return d};
 const huong=(x,y,z,e)=>{const a=D(x+e,y,z)-D(x-e,y,z),b=D(x,y+e,z)-D(x,y-e,z),c=D(x,y,z+e)-D(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]};
 // mỗi phần dựng lưới riêng, rút riêng theo sai số, bỏ mặt nằm khuất trong phần khác
 await MS.ready;const PV=[],PN=[],T=[],TP=[];let vo=0;
 // con giáp: chỉ coi là khuất khi phần che cử động y như phần bị che, không thì lúc chạy, giơ tay sẽ lộ lỗ
 const wO=(p,x,y,z)=>typeof p.w==='function'?p.w(x,y,z):{[{dau:3,than:1,hong:0}[p.w]??(p.w.startsWith('ban')?(x>0?7:11):p.w==='giay'?(x>0?14:17):20)]:1};
 const cung=(q,i,x,y,z)=>{const a=wO(parts[q],x,y,z),b=wO(parts[i],x,y,z);let s=0;for(const k of new Set([...Object.keys(a),...Object.keys(b)]))s+=Math.abs((a[k]||0)-(b[k]||0));return s<.3};
 const Dkhac=(q,x,y,z)=>{let d=1;for(let i=0,b=0;i<K;i++,b+=6){if(i===q||parts[i].ten==='trong'||x<B[b]||y<B[b+1]||z<B[b+2]||x>B[b+3]||y>B[b+4]||z>B[b+5])continue;const e=F[i](x,y,z);if(e<d&&(!GIAP||e>-.004||cung(q,i,x,y,z)))d=e}return d};
 for(let q=0;q<K;q++){const p=parts[q],g=mesh(p.f,p.lo,p.hi,p.h),P=g.attributes.position.array,N=g.attributes.normal.array;if(!g.index.count){await log('RỖNG '+p.ten);continue}
  const ti=MS.getScale(P,3),[I]=MS.simplifyWithAttributes(new Uint32Array(g.index.array),P,3,N,3,[...Array(3)].map(()=>(n.chibi?.0016:.0035)/ti),null,0,p.sai*Math.min(p.tha||9,+Q.get('sai')||2.6)/ti /* tha: phần phải uốn hay có mép thêu thì không rút quá mức này */,[]);
  const map=new Map(),khuat=new Map(),dat=i=>{let v=map.get(i);if(v===undefined){v=vo++;map.set(i,v);PV.push(P[i*3],P[i*3+1],P[i*3+2]);PN.push(N[i*3],N[i*3+1],N[i*3+2]);khuat.set(i,Dkhac(q,P[i*3],P[i*3+1],P[i*3+2])<-.007)}return v};let n0=T.length;
  for(let i=0;i<I.length;i+=3){if(p.motLop&&[0,1,2].every(k=>{const v=I[i+k]*3;return N[v]*P[v]+N[v+2]*P[v+2]<0}))continue;const t=[I[i],I[i+1],I[i+2]].map(dat);if(khuat.get(I[i])&&khuat.get(I[i+1])&&khuat.get(I[i+2])){let kin=true;for(const[a,b,c]of[[1/3,1/3,1/3],[.5,.5,0],[0,.5,.5],[.5,0,.5],[.75,.25,0],[.25,.75,0],[0,.75,.25],[0,.25,.75],[.75,0,.25],[.25,0,.75]]){const v=e=>P[I[i]*3+e]*a+P[I[i+1]*3+e]*b+P[I[i+2]*3+e]*c;if(Dkhac(q,v(0),v(1),v(2))>-.004){kin=false;break}}if(kin)continue}T.push(t);TP.push(q)}
  if(Q.has('ke'))await log(`  ${p.ten}: ${g.index.count/3} -> ${T.length-n0}`);await nghi()}
 const P0=PV,nt=T.length,pt=i=>[P0[i*3],P0[i*3+1],P0[i*3+2]];await log(`${loai}: ${nt} tam giác, ${Math.round(performance.now()-t0)}ms`);
 const FN=T.map(([a,b,c])=>{const A=V(...pt(a)),u=V(...pt(b)).sub(A),v=V(...pt(c)).sub(A).cross(u).negate(),S=v.length();const n=v.divideScalar(S||1);if(n.x*PN[a*3]+n.y*PN[a*3+1]+n.z*PN[a*3+2]+n.x*PN[b*3]+n.y*PN[b*3+1]+n.z*PN[b*3+2]<0)n.negate();return{n,s:S/2}});
 // chia mảng: lan từ mặt lớn nhất sang mặt kề còn cùng hướng; mặt trước của đầu là một mảng duy nhất cho nét vẽ liền
 const canh=new Map();T.forEach((t,i)=>{for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],q=a<b?a*4194304+b:b*4194304+a;canh.has(q)?canh.get(q).push(i):canh.set(q,[i])}});const ke=T.map(()=>[]);for(const L of canh.values())for(const a of L)for(const b of L)a!==b&&ke[a].push(b);
 const M=new Int32Array(nt).fill(-1),MG=[];
 {const L=[];T.forEach((t,i)=>{if(parts[TP[i]].matTruoc&&FN[i].n.z>.12&&t.every(v=>P0[v*3+2]>.02)){L.push(i);M[i]=0}});if(L.length)MG.push({L,n:V(0,0,1),co:1})}
 for(const s of[...T.keys()].sort((a,b)=>FN[b].s-FN[a].s)){if(M[s]>=0)continue;const id=MG.length,L=[s],tb=FN[s].n.clone().multiplyScalar(FN[s].s);M[s]=id;for(let q=0;q<L.length;q++)for(const k of ke[L[q]]){if(M[k]>=0)continue;const N=tb.clone().normalize();if(FN[k].n.dot(N)<.45||FN[k].n.dot(FN[s].n)<.30)continue;M[k]=id;L.push(k);tb.addScaledVector(FN[k].n,FN[k].s)}MG.push({L,n:tb.normalize()})}
 // trải phẳng, xoay cho gọn, xếp vào ảnh
 const KT=+Q.get('mau')||1536;for(const m of MG){const N=m.n,U0=Math.abs(N.y)>.9?V(1,0,0):V(0,1,0).cross(N).normalize();U0.addScaledVector(N,-U0.dot(N)).normalize();const V0=N.clone().cross(U0),vs=[...new Set(m.L.flatMap(i=>T[i]))];let best=null;for(let k=0;k<18;k++){const a=k/18*Math.PI/2,U=U0.clone().multiplyScalar(Math.cos(a)).addScaledVector(V0,Math.sin(a)),R=N.clone().cross(U);let x0=9,x1=-9,y0=9,y1=-9;for(const i of vs){const p=V(...pt(i)),x=p.dot(U),y=p.dot(R);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const s=(x1-x0)*(y1-y0);if(!best||s<best.s)best={s,U,R,x0,y0,w:x1-x0,h:y1-y0}}
  if(best.h>best.w){const{U,R,x0,y0,w,h}=best;best={U:R,R:U.clone().negate(),x0:y0,y0:-(x0+w),w:h,h:w}}
  const pp=parts[TP[m.L[0]]];m.k=pp.matTruoc&&!m.co?.6:pp.k;Object.assign(m,best,{vs})}
 const thu=s=>{const L=[...MG].sort((a,b)=>b.h*b.k-a.h*a.k),duong=new Int32Array(KT);for(const m of L){const w=Math.ceil(m.w*m.k*s)+4,h=Math.ceil(m.h*m.k*s)+4;let bx=-1,by=1e9;for(let x=0;x+w<=KT;x+=2){let y=0;for(let i=x;i<x+w;i++)if(duong[i]>y){y=duong[i];if(y>=by)break}if(y<by){by=y;bx=x}}if(bx<0||by+h>KT)return false;duong.fill(by+h,bx,bx+w);m.px=bx+2;m.py=by+2}return true};
 let a=50,b=3000;for(let i=0;i<14;i++){const s=(a+b)/2;thu(s)?a=s:b=s}thu(a);await log(`${loai}: ${nt} tam giác, ${MG.length} mảng, ${Math.round(a)} điểm ảnh mỗi mét`);
 // đỉnh mới theo mảng
 const pos=[],nor=[],uv=[],idx=[],px=[],pid=[];for(const m of MG){const mp=new Map();for(const t of m.L)for(const i of T[t]){let q=mp.get(i);if(q===undefined){q=pos.length/3;mp.set(i,q);const p=pt(i),v=V(...p),x=m.px+(v.dot(m.U)-m.x0)*m.k*a,y=m.py+(v.dot(m.R)-m.y0)*m.k*a;pos.push(...p);const pq=TP[m.L[0]];nor.push(PN[i*3],PN[i*3+1],PN[i*3+2]);pid.push(pq);px.push(x,y);uv.push(x/KT,y/KT)}idx.push(q)}}
 const nv=pos.length/3;if(nv>65535)throw Error(`${loai}: ${nv} đỉnh, quá 65535`);
 // xương: gán theo phần và vị trí
 const{SV,SY,T:doT,mem,TD}=n,heads=[...n.heads,[.05,SY,-.006],sh[1],n.el[1],n.wr[1],[-.05,SY,-.006],sh[0],n.el[0],n.wr[0],hip[1],knee[1],ank[1],hip[0],knee[0],ank[0],...mem.map(m=>m[1])],J=new Uint8Array(nv*4),Wt=new Uint8Array(nv*4),cha=[...CHA,...mem.map(m=>m[0])],nm=mem.length;
 for(let i=0;i<nv;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],kw=parts[pid[i]].w,w=new Float32Array(18+nm),L=x>0?0:4,Cn=x>0?0:3,t=doT(x>0?1:0,x,y),tl=TD[1]/.525,e=ss(-.070*tl,.070*tl,t-TD[0]);
  if(typeof kw==='function')for(const[q,v]of Object.entries(kw(x,y,z)))w[q]+=v;
  else if(kw==='dau')w[3]=1;
  else if(kw==='than')w[1]=1;
  else if(kw==='hong')w[0]=1;
  else if(kw.startsWith('ban'))w[7+L]=1;
  else if(kw==='tay'){w[5+L]=1-e;w[6+L]=e}
  else if(kw==='giay'){const k=ss(.09,.14,y);w[14+Cn]=1-k;w[13+Cn]=k}
  else{ // áo: thân và tay áo
   const c=n.cao(x,y),q=ss(-.055*tl,.060*tl,t+c*.35)*ss(SV-.060*tl,SV+.012,Math.abs(x))*ss(SY-.208*tl,SY-.108*tl,y+(Math.abs(x)>SV+.03*tl?1:0)),k=ss(n.heads[1][1]-.12*tl,n.heads[1][1]+.02,y);w[5+L]=q*(1-e);w[6+L]=q*e;w[1]+=(1-q)*k;w[0]+=(1-q)*(1-k)}
  const o=[...w.keys()].sort((p,q)=>w[q]-w[p]).slice(0,4),tg=o.reduce((p,q)=>p+w[q],0);let con=255;o.forEach((q,k)=>{const v=k===3?con:Math.min(con,Math.round(w[q]/tg*255));J[i*4+k]=q;Wt[i*4+k]=v;con-=v});if(con)Wt[i*4]+=con}
 // phủ ảnh từng điểm
 const N2=KT*KT,mau=new Uint8ClampedArray(N2*4),co=new Uint8Array(N2),C=parts.map(p=>new THREE.Color(p.mau).toArray());
 const KN=KT,huongAnh=n.chibi?new Uint8ClampedArray(KN*KN*4):null;
 const aoNho=n.chibi?new Float32Array((KT>>1)*(KT>>1)).fill(-1):null,sr=v=>255*(v<=.0031308?v*12.92:1.055*Math.max(v,0)**(1/2.4)-.055);
 let q0=0,luc=performance.now();for(const m of MG)for(let f=0;f<m.L.length;f++,q0+=3){const[i,j,k]=[idx[q0],idx[q0+1],idx[q0+2]],ax=px[i*2],ay=px[i*2+1],bx=px[j*2],by=px[j*2+1],cx=px[k*2],cy=px[k*2+1],dt=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(dt)<1e-6)continue;
  const X0=Math.max(0,Math.floor(Math.min(ax,bx,cx)-1)),X1=Math.min(KT-1,Math.ceil(Math.max(ax,bx,cx)+1)),Y0=Math.max(0,Math.floor(Math.min(ay,by,cy)-1)),Y1=Math.min(KT-1,Math.ceil(Math.max(ay,by,cy)+1)),le=.8*Math.max(Math.hypot(bx-ax,by-ay),Math.hypot(cx-ax,cy-ay),Math.hypot(cx-bx,cy-by))/Math.abs(dt);
  for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const o=Y*KT+X,x=X+.5-ax,y=Y+.5-ay,v=(x*(cy-ay)-(cx-ax)*y)/dt,w=((bx-ax)*y-x*(by-ay))/dt,u=1-v-w,mi=Math.min(u,v,w);if(mi<-le||(mi<0?co[o]>=1:co[o]===2))continue;co[o]=mi<0?1:2;
   const tr=(A,e)=>A[i*3+e]*u+A[j*3+e]*v+A[k*3+e]*w;let p=[tr(pos,0),tr(pos,1),tr(pos,2)],Nn=V(tr(nor,0),tr(nor,1),tr(nor,2)).normalize();
   const id=TP[m.L[f]],q=parts[id];
   if(huongAnh){const e=.0012,G=q.g||q.f,[x,y,z]=p,a=G(x+e,y,z)-G(x-e,y,z),b=G(x,y+e,z)-G(x,y-e,z),c=G(x,y,z+e)-G(x,y,z-e),l=Math.hypot(a,b,c);if(l>1e-7){const g=V(a/l,b/l,c/l),t=g.dot(Nn);if(t>.25)Nn=g;else if(t>-.1)Nn.lerp(g,.4).normalize()}
    const on=o*4;{huongAnh[on]=127.5+127.5*Nn.x;huongAnh[on+1]=127.5+127.5*Nn.y;huongAnh[on+2]=127.5+127.5*Nn.z;huongAnh[on+3]=255}}
   const h=[Nn.x,Nn.y,Nn.z],r=(()=>{if(!q.son)return C[id];if(!n.chibi)return q.son(p[0],p[1],p[2],h)||C[id];
    // lấy trung bình bốn chỗ trong một điểm ảnh: mép hoa văn hết răng cưa
    const R=[0,0,0];for(const[dx,dy]of[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]]){const xx=x+dx,yy=y+dy,V1=(xx*(cy-ay)-(cx-ax)*yy)/dt,W1=((bx-ax)*yy-xx*(by-ay))/dt,U1=1-V1-W1,t=e=>pos[i*3+e]*U1+pos[j*3+e]*V1+pos[k*3+e]*W1,c=q.son(t(0),t(1),t(2),h)||C[id];for(let z=0;z<3;z++)R[z]+=c[z]/4}return R})();let ao=0;if(n.chibi){ // độ khuất sáng thật: dò nhiều hướng, nhớ lại theo ô 2x2 điểm
    const oN=(Y>>1)*(KT>>1)+(X>>1);if(!(aoNho[oN]>=0)){let t=0;const T1=V(h[1],h[2],-h[0]).cross(Nn).normalize(),T2=Nn.clone().cross(T1);for(let a=0;a<6;a++){const c=a<1?1:.62,g=a*1.2566,sn=a<1?0:.785,dx=h.map((v,q)=>v*c+(T1.getComponent(q)*Math.cos(g)+T2.getComponent(q)*Math.sin(g))*sn);let k=0;for(const e of[.012,.035,.085])k=Math.max(k,1-cl(D(p[0]+h[0]*.002+dx[0]*e,p[1]+h[1]*.002+dx[1]*e,p[2]+h[2]*.002+dx[2]*e)/(e*.55),0,1));t+=k*(e_=>e_)(1)/6}aoNho[oN]=t}
    ao=aoNho[oN]*1.7}else for(const[e,k]of[[.016,1],[.05,.9]])ao+=k*Math.max(0,e-D(p[0]+h[0]*e,p[1]+h[1]*e,p[2]+h[2]*e))/e;
   ao=Math.min(1,ao/1.7);const da=q.loai===1,s=1-ao*(da?.26:.36);
   // chỗ khuất ngả sang tím xanh chứ không xám đi
   if(n.chibi){const s=1-(1-Math.exp(-ao*.95))*(da?.34:.66);mau[o*4]=sr(r[0]*(s+(da?.10:.03)*ao));mau[o*4+1]=sr(r[1]*s);mau[o*4+2]=sr(r[2]*s);mau[o*4+3]=255;continue}
   mau[o*4]=sr(r[0]*s*(1-(da?0:.05)*ao));mau[o*4+1]=sr(r[1]*s*(1-(da?.10:.06)*ao));mau[o*4+2]=sr(r[2]*(s+.10*ao));mau[o*4+3]=255}
  if(performance.now()-luc>4000){await log(`${loai}: phủ ${Math.round(q0/idx.length*100)}%`);luc=performance.now()}}
 // loang ra ngoài mép 4 điểm
 for(let l=0;l<4;l++){const c0=co.slice();for(let Y=0;Y<KT;Y++)for(let X=0;X<KT;X++){const o=Y*KT+X;if(c0[o])continue;for(const[a1,b1]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=X+a1,y=Y+b1;if(x<0||y<0||x>=KT||y>=KT||!c0[y*KT+x])continue;const s=(y*KT+x)*4;for(const A of[mau])for(let z=0;z<4;z++)A[o*4+z]=A[s+z];co[o]=1;break}}}
 if(huongAnh)for(let l=0;l<3;l++){const c0=huongAnh.slice();for(let Y=0;Y<KN;Y++)for(let X=0;X<KN;X++){const o=(Y*KN+X)*4;if(c0[o+3])continue;for(const[a1,b1]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=X+a1,y=Y+b1,s=(y*KN+x)*4;if(x<0||y<0||x>=KN||y>=KN||!c0[s+3])continue;for(let z=0;z<4;z++)huongAnh[o+z]=c0[s+z];break}}}
 if(huongAnh)for(let o=0;o<KN*KN;o++)if(!huongAnh[o*4+3])huongAnh.set([128,128,255,255],o*4);
 for(let o=0;o<N2;o++)if(!co[o]){mau.set([40,36,48,255],o*4)}
 const kh={p:Int16Array.from(pos,v=>Math.round(v*16000)),n:Int8Array.from(nor.flatMap((v,i)=>i%3===2?[v,0]:[v]),v=>Math.round(v*127)),u:Uint16Array.from(uv,v=>Math.round(v*65535)),j:J,w:Wt,c:Uint8Array.from(pid.flatMap(q=>[parts[q].loai*60,0,0,0])),i:Uint16Array.from(idx),map:await anh(KT,KT,mau,.92)};
 if(huongAnh)kh.huong=await anh(KN,KN,huongAnh,+Q.get('ch')||.93,+Q.get('huong')||KN>>1);
 // lưới thưa cho người đứng xa và cho điện thoại: dùng chung đỉnh, chỉ khác dãy tam giác
 {const P=Float32Array.from(pos),N=Float32Array.from(nor.flatMap((v,i)=>i%3===2?[v,uv[(i-2)/3*2]*4,uv[(i-2)/3*2+1]*4]:[v])),dich=Math.min(Math.round((+Q.get('thua')||9000)*3),Math.floor(idx.length/3*.6)*3),[I2,e]=MS.simplifyWithAttributes(new Uint32Array(idx),P,3,N,5,[.02,.02,.02,.05,.05],null,dich,.05,[]);
  kh.i2=Uint16Array.from(I2);await log(`${loai}: lưới thưa ${I2.length/3} tam giác, lệch ${(e*MS.getScale(P,3)*1000).toFixed(1)} mm`)}
 const by=await dong((GIAP?TEP[loai]:loai)+'.model',{nv,nt,heads:heads.map(h=>h.map(v=>+v.toFixed(4))),...(GIAP?{motMat:1}:{}),parent:cha,bones:XUONG,mem:nm,tayK:n.tayK,banTo:n.banTo,vayDai:n.vayDai,chibi:n.chibi,quaTo:n.quaTo,vaiY:SY,sung:n.sung.m.elements.map(v=>+v.toFixed(5)),tay:n.tay.m.elements.map(v=>+v.toFixed(5))},kh);
 await log(`${loai}: xong ${nv} đỉnh, ${nt} tam giác, ${Math.round(by/1024)} KB, ${Math.round((performance.now()-t0)/1000)} giây`)}

(async()=>{for(const a of(Q.get('ai')||AI.join()).split(','))await nhanVat(a);await gui('xong','')})();
