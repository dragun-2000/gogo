import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cl,ss,mix,no,sph,ell,cone,su,un,it,sb,off,tube,slab,box,loft,frame,nep,march,mesh} from './sdf.js';
import {vl,chu} from './vat-lieu.js';
const ab=Math.abs,V=(...a)=>new THREE.Vector3(...a);
const ik=(a,b,l1,l2,pole)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),L=Math.min(d.length(),(l1+l2)*.995),u=d.normalize(),x=(l1*l1-l2*l2+L*L)/2/L,h=Math.sqrt(Math.max(l1*l1-x*x,0)),p=V(...pole);p.addScaledVector(u,-p.dot(u)).normalize();return A.addScaledVector(u,x).addScaledVector(p,h).toArray()};
const L3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

export function soLau(){const c=document.createElement('canvas');c.width=1000;c.height=1200;const x=c.getContext('2d'),X=v=>500+v*5000,Y=v=>(1.80-v)*5000;let sd=5;const rn=()=>(sd=sd*16807%2147483647)/2147483647;x.fillStyle='#b3ab98';x.strokeStyle='#b3ab98';x.lineJoin=x.lineCap='round';
 const da=(P,s=1)=>{x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(X(a*s),Y(b)):x.moveTo(X(a*s),Y(b)));x.closePath();x.fill()};
 for(const s of[1,-1]){da([[.012,1.674],[.030,1.670],[.060,1.678],[.078,1.690],[.080,1.672],[.066,1.655],[.052,1.640],[.044,1.646],[.034,1.655],[.020,1.655],[.013,1.660]],s);da([[.010,1.728],[.034,1.732],[.062,1.727],[.074,1.716],[.070,1.742],[.052,1.766],[.024,1.776],[.006,1.770]],s);da([[.046,1.624],[.064,1.644],[.062,1.618],[.046,1.594],[.022,1.580],[.004,1.578],[.004,1.587],[.022,1.592],[.040,1.606]],s);
  da([[.0015,1.650],[.009,1.650],[.007,1.660],[.003,1.668]],0.001)}
 for(let k=-5;k<=5;k++){const u=k*.0083,h=.0155-.0009*k*k*.35,w=.0033;for(const[y0,y1]of[[1.6205,1.6205+h],[1.6185,1.6185-h*.9]]){x.beginPath();x.roundRect(X(u-w),Math.min(Y(y0),Y(y1)),w*2*5000,Math.abs(Y(y0)-Y(y1)),12);x.fill()}}
 x.globalCompositeOperation='destination-out';for(let i=0;i<9000;i++){x.globalAlpha=rn()*.6;x.beginPath();x.arc(rn()*1000,rn()*1200,rn()**3*9+1,0,7);x.fill()}x.globalAlpha=.9;x.lineWidth=5;for(const P of[[[.03,1.775],[.036,1.758],[.030,1.748],[.040,1.735]],[[-.05,1.765],[-.042,1.752],[-.050,1.742]]]){x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.stroke()}
 const T=new THREE.CanvasTexture(c);T.colorSpace='srgb';T.anisotropy=8;return T}
// khung=true: đứng dang tay chữ A, bỏ súng, túi tiền và các món rời, để gắn xương (dong-goi.js)
export const TAY_A=[.7193,-.6947,0];
export function nguoi(loai,min=1,khung=false){
 const CS=loai==='canh-sat',parts=[],G=new THREE.Group();
 const HA=.050,DAU=new Set(['mat','may','trum','mu','ray','gong','kinh','daikinh','tai','quaimu','mic','trong','gongk','matna','loc','nvg','nvgk','de113']);
 const add=(ten,f,lo,hi,h,m)=>{if(DAU.has(ten)){const g=f;f=(x,y,z)=>g(x,y+HA,z);lo=[lo[0],lo[1]-HA,lo[2]];hi=[hi[0],hi[1]-HA,hi[2]]}parts.push({ten,f,lo,hi,h:h*min,m})};
 const cung=(g,m,mt)=>{const o=new THREE.Mesh(g.index?g.toNonIndexed():g,m);{const N=o.geometry.attributes.normal,M=new Float32Array(N.count*2),E=g.type==='ExtrudeGeometry';if(E)for(let i=0;i<N.count;i++){const a=ab(N.getZ(i));M[i*2]=a>.15&&a<.97?.8:0}o.geometry.setAttribute('mep',new THREE.BufferAttribute(M,2))}if(mt)o.geometry.applyMatrix4(mt);const n=o.geometry.attributes.position.count;o.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(.92),3));o.castShadow=o.receiveShadow=true;G.add(o);return o};
 // ---- khung xương
 const hip=[[-.088,.93,0],[.088,.93,0]],ank=khung?[[-.105,.10,0],[.105,.10,0]]:CS?[[-.245,.10,-.130],[.205,.10,.125]]:[[-.225,.10,.085],[.190,.10,-.085]],yaw=khung?[-.12,.12]:CS?[-.75,.22]:[-.38,.62];
 const knee=[0,1].map(i=>ik(hip[i],ank[i],khung?.4157:.436,khung?.4157:.436,[(i?1:-1)*.35,0,1]));
 const sh=[[-.205,1.432,-.005],[.205,1.432,-.005]];
 const gX=CS?[.74,-.36,.32]:[-.34,.92,.12],gY=CS?[.35,.9,.02]:[-.55,-.1,-.83];
 const gc=CS?[.205,-.075,0]:[.262,-.085,0],g0=CS?null:frame([0,0,0],gX,gY).w([gc[0],gc[1],0]);
 const hx=CS?.475:0,duoi=CS?-.016:-.010;
 function khungP(){const X=[-TAY_A[0],TAY_A[1],0],Y=[0,0,1],F=frame([0,0,0],X,Y),w=[-(.205+.553*TAY_A[0]),1.432+.553*TAY_A[1],-.005],o=F.w([gc[0]-.062,gc[1]-.012,.036]);return frame(w.map((v,i)=>v-o[i]),X,Y)}
 function khungT(){const f=V(-.045,.052,.035).normalize(),q=new THREE.Quaternion().setFromUnitVectors(f,V(...TAY_A)),X=V(0,0,1).applyQuaternion(q).toArray(),Y=V(0,1,0).applyQuaternion(q).toArray(),F=frame([0,0,0],X,Y),w=[.205+.553*TAY_A[0],1.432+.553*TAY_A[1],-.005],o=F.w([hx-.035,duoi-.052,-.045]);return frame(w.map((v,i)=>v-o[i]),X,Y)}
 const gun=khung?khungP():frame(CS?[-.150,1.362,.205]:[-.385,1.385,.185].map((v,i)=>v-g0[i]),gX,gY);
 const tay=khung?khungT():CS?gun:frame([.395,.895,.05],[.30,0,.95],[-.665,-.7,.21]);
 const wr=khung?[-1,1].map(s=>[s*(.205+.553*TAY_A[0]),1.432+.553*TAY_A[1],-.005]):[gun.w([gc[0]-.062,gc[1]-.012,.036]),tay.w([hx-.035,duoi-.052,-.045])];
 const el=khung?[-1,1].map(s=>[s*(.205+.285*TAY_A[0]),1.432+.285*TAY_A[1],-.005]):[ik(sh[0],wr[0],.285,.265,CS?[-.9,-.75,-.25]:[-.55,-1,.05]),ik(sh[1],wr[1],.285,.27,CS?[.75,-.9,-.1]:[.6,0,-1])];
 // ---- thân
 const T=loft([[.84,.140,.100,-.005],[.93,.168,.118,-.008],[1.01,.160,.110,-.002],[1.10,.146,.104,.004],[1.20,.163,.114,.008],[1.31,.192,.128,.008],[1.39,.190,.118,.002],[1.45,.140,.092,-.012],[1.50,.085,.070,-.02],[1.55,.062,.060,-.02]]);
 const vai=su(.07,T,ell([-.180,1.420,-.005],[.078,.068,.078]),ell([.180,1.420,-.005],[.078,.068,.078]),cone([-.045,1.505,-.03],[-.14,1.455,-.015],.030,.028),cone([.045,1.505,-.03],[.14,1.455,-.015],.030,.028));
 const arm=(i,r)=>su(.03,cone(sh[i],el[i],r[0],r[1]),cone(el[i],L3(el[i],wr[i],.35),r[1],r[2]),cone(L3(el[i],wr[i],.35),wr[i],r[2],r[3]));
 const leg=(i,r)=>su(.03,cone(hip[i],knee[i],r[0],r[1]),cone(knee[i],L3(knee[i],ank[i],.35).map((v,j)=>j===2?v-.018:v),r[1],r[2]),cone(L3(knee[i],ank[i],.35).map((v,j)=>j===2?v-.018:v),ank[i],r[2],r[3]));
 // ---- quần
 const Lg=[0,1].map(i=>nep(nep(leg(i,CS?[.094,.073,.071,.060]:[.090,.069,.066,.062]),hip[i],knee[i],.0085,[.08,.95],{base:.35,fq:20}),knee[i],ank[i],khung?.0065:.0095,[.05,CS?.55:.9],{base:.3,fq:26}));
 const hong=it(.02,T,(x,y,z)=>y-(CS?1.0:.955)),quan=su(.028,hong,...Lg);
 const mQ=CS?vl(8,'#1c2536',{mau2:'#0e131c'}):vl(5,'#12151d');
 const cat=CS?y=>.225-y:y=>.095-y;
 add('quan',(x,y,z)=>Math.max(quan(x,y,z),cat(y)),[-.42,.06,-.32],[.42,1.03,.34],.0042,mQ);
 const q0=i=>leg(i,CS?[.094,.073,.071,.060]:[.090,.069,.066,.062]);
 for(const i of(CS?[1,0]:[1])){const s=i?1:-1,c=L3(hip[i],knee[i],CS&&!i?.74:.60),bx0=(h,w,ra)=>it(.007,off(q0(i),ra),(x,y,z)=>Math.max(ab(y-c[1]-h[0])-h[1],ab(z-c[2]+.005)-w,-(x-c[0])*s));
  add('tuiq',bx0([0,CS&&!i?.045:.070],.062,.019),[c[0]-.15,c[1]-.13,c[2]-.13],[c[0]+.15,c[1]+.13,c[2]+.13],.0032,mQ);add('napq',bx0([CS&&!i?.036:.058,.021],.066,.0245),[c[0]-.15,c[1]-.13,c[2]-.13],[c[0]+.15,c[1]+.13,c[2]+.13],.003,mQ)}
 // ---- giày
 for(const i of[0,1]){const F=frame([ank[i][0],0,ank[i][2]],[Math.cos(yaw[i]),0,-Math.sin(yaw[i])],[0,1,0]); // x ngang, y lên, z tới trước
  const h=CS?.25:.165,up=su(.035,ell([0,.052,.14],[.048,.044,.072]),ell([0,.062,.045],[.043,.052,.10]),cone([0,.09,-.005],[0,h,-.005],.050,CS?.057:.05),ell([0,.05,-.045],[.041,.05,.045]));
  const giay=F.f((x,y,z)=>{let d=Math.max(up(x,y,z),.024-y,y-h);d-=.0018*ss(.0,.01,ab(ab(x)-.03)-.0)*0;return CS?d+.002*ss(.0025,0,ab(z-.12+y*.5)):d+.002*ss(.003,0,ab(z-.13+y*.7))});
  const de2=(x,z)=>{const r=.052,a=Math.hypot(x,z-.145)-r,b=Math.hypot(x,z-.05)-.043,c=Math.hypot(x,z+.045)-.045,k=.07;const s=(p,q)=>{const e=Math.max(k-ab(p-q),0)/k;return Math.min(p,q)-e*e*k*.25};return s(s(a,b),c)};
  const de=F.f((x,y,z)=>{const d=de2(x,z)-(CS?.001:.003),t=ab(y-.0165)-.0165;let e=Math.max(d,t)+.0;if(CS&&y<.012)e=Math.max(e,-(ab(((z*40+99)%1)-.5)/40-.004));return e});
  const c=[ank[i][0]+Math.sin(yaw[i])*.05,0,ank[i][2]+Math.cos(yaw[i])*.05],lo=[c[0]-.19,-.01,c[2]-.19],hi=[c[0]+.19,.30,c[2]+.19];
  add('giay',giay,lo,hi,.003,CS?vl(1,'#111215',{rough:.5}):vl(1,'#131317',{rough:.5}));add('de',de,lo,[hi[0],.05,hi[2]],.0028,CS?vl(3,'#0c0c0d'):vl(3,'#a39c8e',{rough:.75}));
  const day=[],N=CS?7:4;for(let k=0;k<N;k++){const y=CS?.112+k*.021:.088+k*.012,z=CS?(k<2?.075-k*.022:.06):.115-k*.018,a=[-.024,0,.024].map((x,j)=>march(F.f(up),F.w([x,y+(k<2||!CS?.05:0),z+.08]),F.w([0,k<2||!CS?-.6:0,-.8]).map((v,q)=>v-F.w([0,0,0])[q])));day.push(tube(a,.0032))}
  add('day',un(...day),lo,hi,.0022,CS?vl(0,'#2a2c31'):vl(0,'#8f1713'));}
 // ---- đầu
 const D=(CS?0:-.004),dau=su(.03,ell([0,1.712,-.008],[.077,.092,.096]),ell([0,1.645,.022],[.056,.066,.064]),ell([0,1.603,.050],[.026,.020,.026]));
 const mui=su(.014,cone([0,1.708,.083],[0,1.668,.106],.008,.0125),sph([-.012,1.664,.097],.009),sph([.012,1.664,.097],.009));
 const go=su(.012,ell([-.032,1.7165,.077],[.026,.0085,.014]),ell([.032,1.7165,.077],[.026,.0085,.014])),ma2=su(.01,ell([-.042,1.668,.058],[.022,.018,.022]),ell([.042,1.668,.058],[.022,.018,.022]));
 const ey=[[-.0315,1.6965,.0735],[.0315,1.6965,.0735]],R=.0135;
 let mat0=su(.014,dau,mui,go,ma2);mat0=sb(.012,mat0,un(...ey.map(e=>ell([e[0],e[1],e[2]+.012],[.0185,.0115,.017]))));
 const mi2=e=>{const s=Math.sign(e[0]);return(x,y,z)=>{const u=(x-e[0])*s,o=Math.max(0,1-(u/.0155)**2),t=(CS?.0033:.0034)*o+.0008*u/.0135-(CS?0:.0022*(-u/.0135)),b=-.0048*o;const y0=y-e[1];return Math.max(sph(e,R+.0022)(x,y,z),-Math.max(y0-t,b-y0))}};
 const matn=su(.004,mat0,mi2(ey[0]),mi2(ey[1]));
 const co=cone([0,1.44,-.022],[0,1.62,-.008],.062,.056);
 add('mat',su(.03,matn,co),[-.11,1.44,-.12],[.11,1.80,.14],.0019,vl(4,CS?'#c78f6d':'#b57f5e',{rough:.62}));
 for(const e of ey){const c=document.createElement('canvas');c.width=64;c.height=512;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,512);[[0,'#050505'],[.062,'#050505'],[.07,CS?'#3a2413':'#2f1d10'],[.13,CS?'#6b4526':'#5a3a20'],[.158,'#1c110a'],[.172,'#d9d2c8'],[.4,'#cfc4b8'],[1,'#b99']].forEach(([a,b])=>g.addColorStop(a,b));x.fillStyle=g;x.fillRect(0,0,64,512);const t=new THREE.CanvasTexture(c);t.colorSpace='srgb';
  const o=cung(new THREE.SphereGeometry(R,40,40),new THREE.MeshPhysicalMaterial({map:t,roughness:.12,clearcoat:1}),new THREE.Matrix4().makeTranslation(e[0],e[1]-HA,e[2]).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2+.02)));o.userData.w='dau';}
 // lông mày
 add('may',un(...[-1,1].map(s=>it(.002,off(matn,.0022),(x,y,z)=>{const u=x*s;const t=cl((u-.015)/.033);return Math.max(Math.hypot(u-.015-t*.033,y-(CS?1.7135:1.7105)-(CS?.005:.010)*t+.004*t*t)-.0036+.0018*t,.03-z)}))),[-.07,1.69,.04],[.07,1.74,.12],.0013,vl(0,'#1a120d'));
 // mũ trùm
 const khe=(x,y,z)=>{const a=cl(x,-.034,.034);const h=Math.hypot(x-a,(y-1.6975)*(1+.12*ab(x)/.034))-(CS?.0225:.021);return Math.max(h,.01-z)};
 const len=(x,y,z)=>{const d=su(.03,su(.02,dau,off(mui,.001),ma2,go),off(co,.004),cone([0,1.462,-.012],[0,1.545,-.014],.116,.066))(x,y,z)-.0055;return d>.02?d:d-.0016*(no(x*20,y*60,z*20)-.5)*ss(1.66,1.60,y)*4-.0006*Math.sin(Math.atan2(x,z+.0)*56)*(CS?0:1.4)};
 const trum=su(.004,sb(.003,len,khe),it(.002,off(len,.0022),(x,y,z)=>ab(khe(x,y,z)-.003)-.004));
 add('trum',it(.003,trum,(x,y,z)=>1.475-y),[-.14,1.46,-.14],[.14,1.83,.15],.0021,CS?vl(0,'#14161b',{rough:.95}):vl(10,'#141416',{rough:1,map:soLau()}));

 // ---- kính đeo mắt: tròng nằm trên một mặt trụ bầu dục ôm mặt
 {const tr=(x,y,z)=>z<0?.1:(Math.hypot(x/.090,z/.114)-1)*.098,h2=(x,y,a,b,r)=>{const u=Math.max(ab(x)-a+r,0),v=Math.max(ab(y)-b+r,0);return Math.hypot(u,v)-r+Math.min(Math.max(ab(x)-a+r,ab(y)-b+r),0)};
  const hinh=CS?(x,y)=>{const u=ab(x),d=h2(x,y-1.6965+.10*u*u*4,.074,.0215,.017),m=Math.hypot(x/1.0,(y-1.668)/1.5)-.0135;const k=.008,g=Math.max(k-ab(d+m),0)/k;return Math.max(d,-m)+g*g*k*.25}:(x,y)=>{const u=ab(x)-.0365,v=y-1.6945;return h2(u+.10*v,v-.10*u,.0285+.12*v,.0205,.0125)};
  const day=(f,a)=>(x,y,z)=>ab(tr(x,y,z))-a;
  add('trong',it(.001,day(0,.0020),(x,y,z)=>hinh(x,y)+.002),[-.10,1.655,-.01],[.10,1.735,.13],.0015,(()=>{const m=CS?vl(9,'#d9760f',{rough:.06,metal:.35,cl:1,env:2}):vl(9,'#07080a',{rough:.05,metal:.5,cl:1,env:2.2});if(CS){m.transparent=true;m.opacity=.80}return m})());
  const vien=it(.002,day(0,.0030),(x,y,z)=>CS?Math.max(ab(hinh(x,y)+.001)-.0030,1.7015-y):ab(hinh(x,y)+.0004)-.0032);
  const cau=CS?tube([[-.007,1.690,.112],[0,1.6925,.1155],[.007,1.690,.112]],.003):tube([[-.012,1.701,.112],[0,1.703,.115],[.012,1.701,.112]],.0030);
  const gk=s=>tube(CS?[[s*.074,1.706,.064],[s*.086,1.705,.035],[s*.090,1.702,-.015]]:[[s*.064,1.702,.076],[s*.077,1.703,.050],[s*.0825,1.702,.010],[s*.082,1.698,-.030]],CS?.0042:.0036);
  add('gongk',su(.003,vien,cau,gk(1),gk(-1)),[-.11,1.655,-.05],[.11,1.735,.13],.0015,CS?vl(3,'#0e0f12',{rough:.45}):vl(9,'#0d0b0a',{rough:.2,cl:.8}));}
 // ---- tay áo, găng
 const rA=CS?[.061,.052,.050,.040]:[.064,.055,.052,.043];
 const Ar=[0,1].map(i=>nep(nep(arm(i,rA),sh[i],el[i],.0088,[.15,.95],{base:.4,fq:26}),el[i],wr[i],.0085,[.05,.9],{base:.4,fq:28}));
 const huong=(i)=>{const a=el[i],b=wr[i],d=V(...b).sub(V(...a)).normalize();return d.toArray()};
 const catTay=(f,i,t)=>{const n=huong(i),c=L3(el[i],wr[i],t);return(x,y,z)=>Math.max(f(x,y,z),(x-c[0])*n[0]+(y-c[1])*n[1]+(z-c[2])*n[2])};
 const gx=gc[0],gy=gc[1],g1=CS?.0112:.0105;
 const tayP=su(.012,box([gx-.012,gy+.002,.031],[.032,.043,.013],.012),cone([gx-.03,gy-.002,.033],[gx-.066,gy-.012,.036],.031,.030));
 const ngP=[0,1,2].map(i=>{const y=gy+.012-i*.0225,k=i*.004;return tube([[gx+.008-k,y,.038],[gx+.034-k,y-.002,.034],[gx+.044-k,y-.003,.006],[gx+.026-k,y-.003,-.021]],g1,.004)});
 const tro=tube([[gx+.004,gy+.040,.040],[gx+.038,gy+.052,.034],[gx+.072,gy+.050,.026]],g1,.004),caiP=tube([[gx-.04,gy+.030,.012],[gx-.030,gy+.050,-.018],[gx+.012,gy+.052,-.026]],[.0155,.013,.0115],.006);
 const tayT=su(.014,box([hx,duoi-.016,-.004],[.043,.013,.036],.012),cone([hx-.006,duoi-.024,-.02],[hx-.037,duoi-.054,-.047],.031,.030));
 const ngT=[0,1,2,3].map(i=>{const x=hx+.034-i*.0225;return tube([[x,duoi-.014,.022],[x+.002,duoi+.004,.040],[x+.003,duoi+.030,.040],[x+.002,duoi+.047,.028]],g1,.004)});
 const caiT=tube([[hx-.01,duoi-.012,-.032],[hx+.022,duoi+.016,-.042],[hx+.052,duoi+.034,-.036]],[.0155,.013,.0115],.006);
 const banP=gun.f(su(.007,tayP,un(...ngP),tro,caiP)),banT=tay.f(su(.007,tayT,un(...ngT),caiT));
 const quanh=(p,r)=>[p.map(v=>v-r),p.map(v=>v+r)];
 const mG=CS?vl(1,'#1b1c1f',{rough:.65}):vl(1,'#2a211b',{rough:.7});
 [[banP,gun.w([gx,gy,0])],[banT,tay.w([hx,0,0])]].forEach(([f,c],i)=>{const n=huong(i),co2=it(.004,off(arm(i,[.07,.05,.05,.034]),0),slab(n,L3(el[i],wr[i],.97),.028));add('gang',su(.012,f,co2),...quanh(c,.17),.0023,mG);
  const w0=L3(el[i],wr[i],.93);add('cotay',it(.004,arm(i,[.07,.05,.05,.0395]),slab(n,w0,.011)),...quanh(w0,.09),.0025,CS?vl(3,'#0d0e10'):vl(1,'#15110e'));});
 if(CS)add('kn',un(...[0,1,2].map(i=>gun.f(ell([gx+.022-i*.004,gy+.012-i*.0225,.047],[.013,.0105,.007]))),...[0,1,2,3].map(i=>gun.f(ell([hx+.036-i*.0225,duoi+.012,.050],[.0098,.014,.006])))),...(()=>{const a=gun.w([.18,-.12,-.05]),b=gun.w([.56,.08,.09]);return[a.map((v,i)=>Math.min(v,b[i])-.08),a.map((v,i)=>Math.max(v,b[i])+.08)]})(),.0022,vl(3,'#33363c',{rough:.5}));

 const quanhEo=(f,y,h)=>it(.005,f,(x,Y,z)=>ab(Y-y)-h);
 const them=(lo,hi)=>[lo,hi];
 // dán chữ lên mặt cong
 const dan=(f,cx,cy,w,h,s,tex,xien=0,o={})=>{const kq=dan0(f,cx,cy,w,h,s,tex,xien,o);kq.userData.w='than';return kq};
 const dan0=(f,cx,cy,w,h,s,tex,xien,o)=>{const g=new THREE.PlaneGeometry(w,h,40,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const x0=p.getX(i),y0=p.getY(i),x=(cx+x0)*s,y=cy+y0+x0*xien,q=march(f,[x,y,.32*s],[0,0,-s]);p.setXYZ(i,q[0],q[1],q[2]+.0022*s)}g.computeVertexNormals();return cung(g,new THREE.MeshPhysicalMaterial({map:tex,roughness:.7,side:2,polygonOffset:true,polygonOffsetFactor:-2,...o}))};


 const tui=[],nap=[],kh=[];const dat=(th,y,w,h,d,ra=.052)=>{const[a,b,c]=T.at(y),n=[Math.sin(th),0,Math.cos(th)],o=march(off(vai,ra-.012),[n[0]*.4,y,n[2]*.4+c],n.map(v=>-v)),F=frame(o,[n[2],0,-n[0]],[0,1,0]);
   tui.push(F.f(box([0,0,d*.5],[w,h,d*.6],.007)));nap.push(F.f(box([0,h*.62,d*.55],[w+.003,h*.42,d*.6+.004],.006)));kh.push(F.f(box([0,h*.28,d*1.15+.004],[.009,.011,.003],.002)))};
 if(CS){
  // áo
  add('ao',nep(su(.05,it(.01,vai,(x,y,z)=>.99-y),...Ar.map((f,i)=>catTay(f,i,.93))),[0,.95,0],[0,1.5,0],.004,[.1,.9],{base:.4,fq:12}),[-.52,.96,-.25],[.52,1.53,.5],.0042,vl(0,'#18202f'));
  add('coao',it(.004,sb(.003,off(cone([0,1.47,-.02],[0,1.545,-.012],.082,.070),.0),off(cone([0,1.44,-.02],[0,1.60,-.012],.074,.064),0)),(x,y,z)=>y-1.55+.02*ss(0,.07,z)),[-.12,1.44,-.13],[.12,1.58,.10],.0028,vl(0,'#151c2a'));
  // áo giáp
  const cut=(x,y,z)=>{const f=z>0,w=mix(.155,.118,ss(1.32,1.45,y)),t=f?1.445:1.462;return Math.max(ab(x)-w,y-t,1.085-y)};
  const tam=it(.022,off(vai,.040),(x,y,z)=>Math.max(cut(x,y,z),.02-ab(z)));
  const mV=vl(0,'#15181e',{rough:.9}),mW=vl(0,'#22262e',{rough:.9});
  const quai=it(.010,off(vai,.026),(x,y,z)=>Math.max(ab(ab(x)-.106)-.026,1.37-y)),lung=quanhEo(off(vai,.024),1.165,.060);
  const giap=un(tam,quai,lung);add('giap',giap,[-.27,1.05,-.22],[.27,1.64,.22],.0034,mV);
  const dai=[];for(let k=0;k<7;k++)dai.push(it(.002,off(tam,.0028),(x,y,z)=>Math.max(ab(y-(1.115+k*.037))-.0105,ab(x)-.132,z>0&&y>1.33?1:-1)));for(let k=0;k<3;k++)dai.push(it(.002,off(lung,.0028),(x,y,z)=>Math.max(ab(y-(1.128+k*.037))-.0105,.125-ab(x))));
  add('dai',un(...dai),[-.27,1.05,-.22],[.27,1.40,.22],.0028,mW);
  // túi băng đạn, túi hông
  dat(-.45,1.135,.034,.062,.034);dat(0,1.135,.034,.062,.034);dat(.45,1.135,.034,.062,.034);dat(1.45,1.14,.042,.052,.040,.036);dat(-1.45,1.14,.036,.062,.040,.036);dat(2.75,1.14,.05,.06,.045);dat(-2.75,1.14,.05,.06,.045);
  add('tui',un(...tui),[-.32,1.03,-.28],[.32,1.24,.28],.003,mV);add('nap',un(...nap),[-.32,1.03,-.28],[.32,1.25,.28],.003,mW);add('khoa',un(...kh),[-.32,1.03,-.28],[.32,1.25,.28],.0024,vl(3,'#4a4f58',{rough:.4}));
  dan(tam,.0,1.385,.150,.042,1,chu('CẢNH SÁT',{w:640,h:180,co:118,mau:'#f5c93a'}));
  dan(tam,0,1.375,.185,.058,-1,chu('CẢNH SÁT',{w:640,h:200,co:122,mau:'#f5c93a'}));
  // bộ đàm trên vai trái
  const bd=frame(march(off(vai,.026),[.112,1.345,.35],[0,0,-1]),[1,0,0],[0,1,.12]);add('dam',bd.f(un(box([0,.0,.016],[.021,.042,.016],.006),cone([.012,.04,.014],[.012,.125,.012],.0055,.004),box([-.008,.047,.014],[.006,.006,.006],.002))),[.06,1.27,.08],[.17,1.50,.22],.0022,vl(3,'#101114',{rough:.5}));
  // giáp vai, giáp khuỷu
  for(const i of[0,1]){const s=i?1:-1,b=su(.05,vai,arm(i,rA)),c=[s*.232,1.408,.002],n=V(...el[i]).sub(V(...sh[i])).normalize().toArray(),lo=[c[0]-.13,1.24,-.16],hi=[c[0]+.13,1.54,.18];
   const vung=(k)=>(x,y,z)=>Math.max(ell(c,[.088*k,.098*k,.098*k])(x,y,z),.135-x*s);
   add('gvai',it(.010,off(b,.019),vung(1)),lo,hi,.0028,vl(3,'#141a25',{rough:.5}));
   add('gvai2',it(.007,off(b,.027),(x,y,z)=>{const u=(x-c[0])*n[0]+(y-c[1])*n[1]+(z-c[2])*n[2];return Math.max(vung(.84)(x,y,z),-(ab(ab(u-.004)-.026)-.0028))}),lo,hi,.0026,vl(3,'#202a3b',{rough:.42}));
   const e=el[i],m=L3(sh[i],wr[i],.5),o=V(...e).sub(V(...m)).normalize(),k=e.map((v,j)=>v+o.getComponent(j)*.045),a2=arm(i,rA);
   add('gkhu',it(.009,off(a2,.018),ell(k,[.055,.062,.058])),...quanh(k,.10),.0028,vl(3,'#12161e',{rough:.5}));add('gkhu2',it(.006,off(a2,.025),(x,y,z)=>Math.max(ell(k,[.040,.046,.042])(x,y,z),-(ab(ab(y-k[1])-.013)-.0022))),...quanh(k,.10),.0026,vl(3,'#252e3e',{rough:.42}))}
  dan(su(.05,vai,off(arm(1,rA),.012)),-.045,1.303,.052,.026,1,chu('113',{w:320,h:160,co:120,mau:'#f5c93a'}));
  // phù hiệu tay áo
  for(const i of[1]){const F=frame(L3(sh[i],el[i],.45),V(...el[i]).sub(V(...sh[i])).toArray(),[0,0,1]);}
  // thắt lưng, bao súng
  const lt=quanhEo(off(hong,.012),.975,.024);add('that',lt,[-.22,.93,-.18],[.22,1.02,.18],.003,vl(0,'#101216',{rough:.8}));
  const kz=march(lt,[0,.975,.3],[0,0,-1])[2];cung(new THREE.BoxGeometry(.062,.036,.010),vl(3,'#3a3f47',{rough:.35}),new THREE.Matrix4().makeTranslation(0,.975,kz+.004)).userData.w='than';
  const hs2=L3(hip[0],knee[0],.36),F=frame(march(Lg[0],[-.4,hs2[1],hs2[2]+.01],[1,0,0]),[0,0,1],[.12,1,0]);
  add('bao',F.f(un(box([0,-.035,-.018],[.030,.088,.018],.012),box([.0,.0,-.005],[.045,.055,.005],.004),box([0,.115,-.010],[.018,.075,.004],.003))),[-.34,.62,-.13],[-.10,1.02,.15],.0026,vl(3,'#121317',{rough:.55}));
  add('sungngan',F.f(un(box([-.004,.058,-.018],[.026,.026,.012],.005),box([-.036,.068,-.018],[.030,.018,.0125],.006))),[-.34,.72,-.16],[-.10,.98,.15],.0024,vl(2,'#1b1c1f',{rough:.45,metal:.6}));
  const u=V(...knee[0]).sub(V(...hip[0])).toArray();add('daidui',un(...[.27,.44].map(t=>it(.003,off(leg(0,[.094,.073,.071,.060]),.008),slab(u,L3(hip[0],knee[0],t),.0125)))),[-.30,.62,-.13],[-.01,.90,.15],.003,vl(0,'#111317'));
  // bọc gối
  [0,1].forEach(i=>{const k=knee[i],b=off(leg(i,[.094,.073,.071,.060]),.016),c=[k[0]*1.05,k[1]+.012,k[2]+.075];add('goi',it(.012,b,ell(c,[.068,.092,.062])),[c[0]-.11,.38,-.12],[c[0]+.11,.66,.36],.0028,vl(3,'#1a1d23',{rough:.55}));
   add('goi2',it(.008,off(b,.008),(x,y,z)=>Math.max(ell(c,[.047,.055,.062])(x,y,z),-(ab(ab(y-c[1])-.018)-.003)+0)),[c[0]-.11,.38,-.12],[c[0]+.11,.66,.36],.0026,vl(3,'#2b3038',{rough:.45}));
   add('daigoi',un(it(.003,off(leg(i,[.094,.073,.071,.060]),.0085),(x,y,z)=>ab(y-k[1]-.052)-.010),it(.003,off(leg(i,[.094,.073,.071,.060]),.0085),(x,y,z)=>ab(y-k[1]+.045)-.010)),[k[0]-.12,.40,-.14],[k[0]+.12,.62,.32],.0028,vl(0,'#101216'))});
  // mũ
  const ng=ell([0,1.722,-.010],[.110,.118,.130]),duoiMu=(x,y,z)=>{const r=1.742-.058*ss(.075,.02,z)+.0*ss(-.02,-.05,z)-.018*ss(-.03,-.09,z);return r-y};
  const mu=sb(.003,it(.007,ng,duoiMu),off(ng,-.012));add('mu',mu,[-.13,1.62,-.16],[.13,1.86,.14],.0025,vl(3,'#181e2a',{rough:.6}));
  add('ray',un(...[-1,1].map(s=>it(.004,off(ng,.008),(x,y,z)=>Math.max(ab(y-1.752+.10*(z+.02)*0)-.012,ab(z+.012)-.062,.05-x*s,-(ab(y-1.752)-.003)+0*z,duoiMu(x,y,z)))),it(.004,off(ng,.009),(x,y,z)=>Math.max(ab(x)-.019,ab(y-1.800)-.022,.0-z))),[-.13,1.68,-.12],[.13,1.86,.15],.0022,vl(3,'#101216',{rough:.5}));
  // tai nghe, quai mũ, mic
  add('tai',un(...[-1,1].map(s=>su(.006,ell([s*.090,1.690,-.006],[.020,.036,.029]),ell([s*.101,1.690,-.006],[.012,.024,.019])))),[-.13,1.63,-.06],[.13,1.75,.05],.0022,vl(3,'#1d2128',{rough:.55}));
  // mặt nạ cứng nửa dưới, hai hộp lọc
  const mn=(x,y,z)=>{const u=ab(x);return Math.max(y-1.672+.42*u*(u>.02?1:.5)-.004,1.578+.12*u-y,.012-z)};const mnf=(x,y,z)=>len(x,y,z)-.0055-.009*ss(.030,.004,ab(x))*ss(1.578,1.62,y)*ss(1.675,1.65,y);
  add('matna',it(.005,sb(.002,mnf,(x,y,z)=>Math.max(ab(ab(y-1.612)-.0065)-.0016,ab(x)-.015)),mn),[-.11,1.56,-.01],[.11,1.70,.16],.0018,vl(3,'#1a2130',{rough:.48}));
  const loc=[-1,1].map(s=>frame([s*.050,1.630,.083],[s*.74,-.14,.66],[0,1,0]));
  add('loc',un(...loc.map(F=>F.f((x,y,z)=>{const q=Math.hypot(y,z);let d=Math.max(q-.0225,ab(x-.012)-.015);d=Math.max(d,-(Math.max(ab(q-.0125)-.0028,.022-x)));return d-.0022+.0008*(Math.sin(Math.atan2(z,y)*18)>.2?1:0)*ss(.019,.022,q)}))),[-.11,1.59,.05],[.11,1.67,.14],.0016,vl(3,'#0b0d11',{rough:.42}));
  // kính nhìn đêm hai ống, lật lên trán
  const N1=s=>frame([s*.0325,1.830,.112],[0,.34,.94],[0,1,0]);
  add('nvg',un(...[-1,1].map(s=>N1(s).f((x,y,z)=>{const q=Math.hypot(y,z),w=x<.0?.0165:x<.045?.0205:.0235;return Math.max(q-w+.001,ab(x-.022)-.047,-(Math.max(q-.0185,.060-x)))-.0015})),box([0,1.838,.112],[.030,.009,.010],.003),tube([[0,1.800,.112],[0,1.822,.128],[0,1.838,.118]],.0095,.004),tube([[.0325,1.83,.085],[.05,1.83,.02],[.035,1.83,-.07]],.0028)),[-.08,1.77,-.10],[.08,1.92,.21],.0019,vl(3,'#0c0e12',{rough:.42}));
  for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.0186,.0186,.002,32);g.rotateZ(-Math.PI/2);g.translate(.0640,0,0);const m=N1(s).m.clone();m.premultiply(new THREE.Matrix4().makeTranslation(0,-HA,0));const o=cung(g,new THREE.MeshPhysicalMaterial({color:'#03231c',emissive:'#0fae86',emissiveIntensity:.13,roughness:.05,clearcoat:1}),m);o.userData.w='dau'}
 }else{
  // áo nỉ có mũ
  const mN=vl(0,'#23252b',{rough:1});
  add('soc',nep(it(.01,off(vai,.004),(x,y,z)=>.925-y),[0,.95,0],[0,1.5,0],.007,[.1,.45],{base:.55,fq:11}),[-.29,.90,-.18],[.29,1.53,.18],.0036,mN);
  const vong2=[];for(let k=0;k<=14;k++){const a=(k/14*2-1)*3.12+Math.PI;vong2.push([Math.sin(a)*.116,1.478+.030*-Math.cos(a)-.012,Math.cos(a)*.112-.018])}
  const rV=vong2.map((_,k)=>.025+.016*Math.sin(k/14*Math.PI));
  add('mutrum',nep(su(.045,tube(vong2,rV,.02),ell([0,1.435,-.160],[.125,.085,.044]),ell([0,1.36,-.158],[.070,.075,.026])),[0,1.3,0],[0,1.55,0],.0075,[.5],{base:.6,fq:20}),[-.19,1.24,-.24],[.19,1.56,.13],.0032,mN);
  // áo da
  const than=su(.03,vai,ell([0,1.03,-.005],[.172,.12,.124]));
  const gan=(f)=>(x,y,z)=>{const d=f(x,y,z);if(ab(d)>.02)return d;const u=ab(x),k=ss(1.335,1.350,y)*ss(1.485,1.47,y)*ss(.125,.140,u)*ss(.285,.27,u);return d-.0042*k*(ab(Math.sin((y-.10*u)*165))-.55)};
  const da=gan(su(.05,nep(off(than,.022),[0,.95,0],[0,1.5,0],.0075,[.12,.5],{base:.4,fq:11}),...Ar.map((f,i)=>catTay(f,i,.95))));
  const mo=(x,y,z)=>Math.max(ab(x)-mix(.070,.112,ss(.98,1.40,y)),-z);
  const mD=vl(1,'#2c160c',{rough:.40,cl:.25}),long=sb(.004,da,off(vai,.0085));
  add('aoda',it(.007,sb(.008,long,mo),(x,y,z)=>.945-y),[-.56,.92,-.26],[.56,1.58,.5],.0038,mD);
  add('lai',it(.005,sb(.004,sb(.004,off(than,.030),off(than,.012)),mo),(x,y,z)=>ab(y-.955)-.027),[-.27,.91,-.20],[.27,1.0,.20],.0028,vl(0,'#120d0a'));
  // ve áo lật
  add('ve',un(...[-1,1].map(s=>it(.006,off(da,.007),(x,y,z)=>{const u=x*s-mix(.070,.112,ss(.98,1.40,y));return Math.max(-u-.001,u-.062*ss(1.17,1.42,y)*(y>1.405?.62:1),1.18-y,y-1.475,ab(y-1.405)<.0022?.004:-1,.02-z)}))),[-.21,1.15,0],[.21,1.52,.2],.0026,mD);
  const mK=vl(2,'#8d8678',{rough:.28,metal:1});
  add('keo',it(.0015,off(da,.0022),(x,y,z)=>Math.max(ab(mo(x,y,z)-.0055)-.0035,.03-z,.95-y,y-1.20)),[-.15,.93,0],[.15,1.24,.2],.0022,mK);
  add('keo2',un(...[-1,1].map(s=>it(.0015,off(da,.002),(x,y,z)=>Math.max(slab([s*.9,.42,0],[s*.165,1.115,0],.0030)(x,y,z),ab(y-1.115)-.055,.0-z)))),[-.26,1.04,0],[.26,1.19,.2],.0022,mK);
  // đai đạn trước ngực: băng đạn súng trường
  const rig=it(.006,off(vai,.020),(x,y,z)=>Math.max(ab(x)-.105,ab(y-1.115)-.062,-z));add('rig',un(rig,it(.005,off(vai,.018),(x,y,z)=>Math.max(ab(ab(x)-.078)-.017,1.12-y,-z))),[-.22,1.03,-.02],[.22,1.52,.2],.003,vl(0,'#2b2a22'));
  const bd=[];for(const[x0,k]of[[-.056,0],[0,1],[.056,2]]){const o=march(off(vai,.022),[x0,1.115,.35],[0,0,-1]),F=frame(o,[1,0,-x0*2],[0,1,.02]);tui.push(F.f(box([0,-.012,.016],[.0255,.052,.020],.006)));kh.push(F.f(box([0,.004,.038],[.0055,.034,.0022],.0015)));bd.push(F.f(un(box([0,.052,.014],[.0185,.044,.0125],.003),box([0,.098,.014],[.0205,.005,.0145],.002))))}
  add('tui',un(...tui),[-.12,1.02,.08],[.12,1.20,.22],.0026,vl(0,'#34322a'));add('khoa',un(...kh),[-.12,1.05,.08],[.12,1.18,.22],.0018,vl(0,'#8f1713'));add('bangdan',un(...bd),[-.12,1.10,.08],[.12,1.25,.22],.002,vl(2,'#1c1d20',{rough:.4,metal:.7}));
  // dây chuyền, dây mũ
  const mVg=vl(2,'#d8a437',{rough:.22,metal:1,env:1.6}),bm=off(vai,.0095),cx=[];for(let k=0;k<=30;k++){const a=(k/30*2-1),x=a*.088;cx.push(march(bm,[x,1.330+.115*a*a*Math.abs(a),.35],[0,0,-1]))}
  const xich=(P,r,th,m,w)=>{for(let k=0;k+1<P.length;k++){const a=V(...P[k]),b=V(...P[k+1]),d=b.clone().sub(a),g=new THREE.TorusGeometry(r,th,7,16);g.scale(d.length()*.62/r,1,1);const x=d.normalize(),z=V(0,0,1);z.addScaledVector(x,-z.dot(x)).normalize();const y=z.clone().cross(x);if(k%2){const q=y.clone();y.copy(z);z.copy(q).negate()}const o=cung(g,m,new THREE.Matrix4().makeBasis(x,y,z).setPosition(a.lerp(b,.5)));o.userData.w=w}};
  const day2=[];const lay=(P,b)=>{let L=0;const o=[P[0]];for(let k=1;k<P.length;k++){let p=V(...P[k-1]),q=V(...P[k]),l=p.distanceTo(q);while(L+l>=b){const u=(b-L)/l;p=p.lerp(q,u);o.push(p.toArray());l=p.distanceTo(q);L=0}L+=l}return o};
  xich(lay(cx,.0088),.0046,.0016,mVg,'than');
  for(const s of[-1,1])day2.push(tube([1.438,1.40,1.36,1.32,s>0?1.285:1.262].map((y,k)=>march(bm,[s*(.040+.004*Math.sin(k*2)),y,.35],[0,0,-1])),.0025));add('daymu',un(...day2),[-.08,1.24,.05],[.08,1.47,.2],.0019,vl(0,'#7f7a6e'));
  // thắt lưng, dây xích hông
  const lt=quanhEo(off(hong,.006),.945,.019);add('that',lt,[-.22,.90,-.18],[.22,.99,.18],.003,vl(1,'#0d0b0a',{rough:.45}));
  const kz=march(lt,[0,.945,.3],[0,0,-1])[2];cung(new THREE.BoxGeometry(.055,.036,.008),mK,new THREE.Matrix4().makeTranslation(0,.945,kz+.004)).userData.w='than';
  const xh=[];for(let k=0;k<=24;k++){const a=k/24,th=-.35-a*1.5,y=.925-.13*Math.sin(a*Math.PI)**.8;xh.push(march(off(su(.03,hong,q0(0)),.010),[Math.sin(th)*.4-.02,y,Math.cos(th)*.4],[-Math.sin(th),0,-Math.cos(th)]))}
  xich(lay(xh,.0125),.0062,.0021,mK,0);
  // hình in lưng áo
  dan(da,0,1.165,.20,.24,-1,soLau(),0,{transparent:true,opacity:.85,roughness:.6});
  // túi trống đầy tiền ở tay trái
  const BG=frame(tay.w([0,0,0]),[.30,0,.95],[0,1,0]),mT=vl(0,'#15161a',{rough:.95}),mDo=vl(0,'#7d1512',{rough:.9});
  const than2=(x,y,z)=>{y+=.292;const q=Math.hypot(y*(y<0?1.10:1),z)-.150+.020*(x/.3)**2,e=ab(x)-.295,k=.035,h=Math.max(k-ab(q-e),0)/k,d=Math.max(q,e)+h*h*k*.25;return ab(d)>.04?d:d-.011*(no(x*13,y*13+4,z*13)-.5)-.007*((1-ab(2*no(x*26+3,y*9,z*9)-1))**2-.4)};
  const mieng=ell([0,-.140,0],[.215,.060,.062]);const tr2=BG.f(sb(.012,than2,mieng));const bb=[tay.w([0,0,0]).map((v,i)=>v-[.24,.48,.36][i]),tay.w([0,0,0]).map((v,i)=>v+[.24,.04,.36][i])];
  add('trong2',tr2,...bb,.0040,mT);add('vienmieng',BG.f(it(.003,off(than2,.004),(x,y,z)=>Math.max(ab(mieng(x,y,z)-.004)-.005,-.2-y))),...bb,.0026,mK);
  add('daitui',BG.f(un(...[-.125,.125].map(c=>it(.003,off(than2,.005),(x,y,z)=>Math.max(ab(x-c)-.017,-(mieng(x,y,z)-.012)))))),...bb,.0030,mDo);
  add('quaitui',BG.f(un(...[-1,1].map(s=>tube([[-.125,-.175,s*.088],[-.105,-.09,s*.060],[-.055,-.015,s*.012],[0,-.002,0],[.055,-.015,s*.012],[.105,-.09,s*.060],[.125,-.175,s*.088]],[.007,.007,.0085,.0095,.0085,.007,.007],.004)))),...bb,.0026,mDo);
  const tt=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#7f9a74';x.fillRect(0,0,512,256);x.strokeStyle='#2e4a30';x.lineWidth=6;x.strokeRect(14,14,484,228);x.lineWidth=2;for(let i=0;i<34;i++){x.beginPath();x.ellipse(256,128,220-i*5,100-i*2,i*.05,0,7);x.globalAlpha=.35;x.stroke()}x.globalAlpha=1;x.fillStyle='#d9d0b4';x.fillRect(216,0,80,256);const t=new THREE.CanvasTexture(c);t.colorSpace='srgb';t.anisotropy=8;return t})();G.userData.tien=tt;
  const hop=new THREE.BoxGeometry(.135,.064,.017),canh=vl(0,'#c9c6b2'),mat3=new THREE.MeshStandardMaterial({map:tt,roughness:.8});
  [[-.13,-.150,.01,.3,.5,.2],[-.06,-.128,-.02,-.5,.2,1.2],[-.01,-.118,.02,.7,-.3,.9],[.055,-.126,-.012,-.25,.6,1.4],[.115,-.140,.014,.5,-.5,.5],[.03,-.150,.03,.1,.1,.1],[-.09,-.158,-.03,1.2,.3,.1],[.15,-.158,-.012,-.9,.2,.2]].forEach(([x,y,z,a,b,c])=>{const m=BG.m.clone().multiply(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(a,b,c)),V(1,1,1)));const o=cung(hop.clone(),mat3,m)});
 }

 // ---- súng
 const sp=(pts,d,b=.0025)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:10,bevelOffset:-b});g.translate(0,0,-d/2+b);return g},
 cy=(x0,x1,y,r,r2=r,n=28)=>{const g=new THREE.CylinderGeometry(r2,r,x1-x0,n);g.rotateZ(-Math.PI/2);g.translate((x0+x1)/2,y,0);return g},bx=(x0,x1,y0,y1,d,z=0)=>sp([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],d,.0014).translate(0,0,z);
 const thep=vl(2,'#1d1f23',{rough:.42,metal:.75}),nhua=vl(3,CS?'#17191d':'#1a1512',{rough:.55}),go2=vl(7,'#8a4a1f',{rough:.42,cl:.35}),bong=vl(2,'#5a5d63',{rough:.3,metal:.9}),M=gun.m,q=(m,...g)=>g.forEach(x=>cung(x,m,M));
 const vong=(x,y,r)=>{const g=new THREE.TorusGeometry(r,.0032,8,24,Math.PI);g.rotateZ(Math.PI);g.scale(1.35,1,1);g.translate(x,y,0);return g};
 if(CS){
  q(nhua,sp([[0,-.078],[.0,.036],[.03,.046],[.125,.044],[.13,.010],[.085,-.012],[.05,-.030],[.030,-.078]],.036,.005),sp([[.186,-.022],[.236,-.022],[.226,-.075],[.216,-.130],[.176,-.124],[.190,-.075]],.030,.006));
  q(thep,cy(.10,.19,.026,.0145),sp([[.178,-.020],[.19,.044],[.40,.046],[.40,-.004],[.355,-.012],[.352,-.040],[.292,-.040],[.286,-.022]],.034,.004),bx(.18,.63,.046,.054,.022));
  for(let x=.19;x<.625;x+=.0105)q(thep,bx(x,x+.0055,.053,.0595,.022));
  q(nhua,sp([[.298,-.036],[.348,-.036],[.353,-.09],[.368,-.168],[.318,-.178],[.303,-.10]],.024,.003));for(let k=0;k<4;k++)q(thep,sp([[.304+k*.003,-.075-k*.024],[.352+k*.004,-.071-k*.024],[.353+k*.004,-.075-k*.024],[.305+k*.003,-.080-k*.024]],.0265,.0008));
  q(thep,vong(.262,-.020,.021),sp([[.258,-.02],[.264,-.02],[.268,-.036],[.262,-.036]],.006,.001));
  q(vl(2,'#24272d',{rough:.5,metal:.5}),sp([[.402,-.012],[.402,.044],[.628,.044],[.628,-.006],[.618,-.012]],.044,.007));for(let x=.42;x<.61;x+=.032)for(const z of[-1,1])q(vl(3,'#060607'),bx(x,x+.020,.012,.022,.0025,z*.0215));
  q(thep,cy(.62,.79,.018,.0088),cy(.785,.845,.018,.0135),cy(.795,.80,.018,.0148),cy(.815,.82,.018,.0148),cy(.838,.846,.018,.0070));
  q(thep,bx(.60,.612,.058,.094,.008),bx(.592,.622,.056,.066,.024));
  // kính ngắm chấm đỏ
  q(nhua,bx(.262,.330,.058,.072,.030),(()=>{const g=new THREE.CylinderGeometry(.0225,.0225,.062,32,1,true);g.rotateZ(Math.PI/2);g.translate(.297,.093,0);return g})(),(()=>{const g=new THREE.TorusGeometry(.0215,.003,10,32);g.rotateY(Math.PI/2);g.translate(.328,.093,0);return g})(),(()=>{const g=new THREE.TorusGeometry(.0215,.003,10,32);g.rotateY(Math.PI/2);g.translate(.266,.093,0);return g})(),cy(.288,.305,.119,.007));
  q(vl(3,'#7a1420',{rough:.05,metal:.6,cl:1,env:2}),cy(.324,.3245,.093,.020));
  // đèn pin
  const d=cy(.555,.635,.022,.0105);d.translate(0,0,.034);q(thep,d);const d2=cy(.632,.650,.022,.0135);d2.translate(0,0,.034);q(thep,d2);const d3=cy(.6502,.6508,.022,.0112);d3.translate(0,0,.034);q(new THREE.MeshStandardMaterial({color:'#fff',emissive:'#dfeaff',emissiveIntensity:1.4}),d3);
  q(bong,bx(.315,.375,.012,.030,.0355));
 }else{
  q(thep,bx(.212,.236,-.026,.012,.030));q(go2,sp([[.455,-.028],[.455,.010],[.625,.008],[.632,-.004],[.625,-.022],[.54,-.034]],.044,.010),sp([[.460,.018],[.460,.044],[.610,.040],[.616,.030],[.610,.018]],.034,.008));
  q(thep,sp([[.225,-.030],[.225,.014],[.465,.014],[.465,-.026],[.40,-.034]],.034,.003),sp([[.232,.013],[.236,.036],[.25,.043],[.440,.041],[.452,.013]],.031,.008));for(let k=0;k<7;k++)q(thep,sp([[.285+k*.018,.014],[.289+k*.018,.014],[.289+k*.018,.0435],[.285+k*.018,.0435]],.0325,.001));
  q(nhua,sp([[.244,-.030],[.292,-.030],[.280,-.08],[.272,-.135],[.232,-.130],[.246,-.08]],.030,.007));
  const cong=[];for(let k=0;k<=10;k++){const t=k/10;cong.push([.392+.095*t*t+.01*t,-.028-.185*t])}const sau=cong.map(([x,y])=>[x-.046+.004,y-.012]).reverse();q(thep,sp([...cong,...sau],.025,.003));for(let k=1;k<9;k+=1){const a=cong[k],b=sau[10-k];q(thep,sp([[b[0]+.004,b[1]-.002],[a[0]-.004,a[1]-.002],[a[0]-.004,a[1]+.002],[b[0]+.004,b[1]+.002]],.0275,.0008))}
  q(thep,vong(.325,-.032,.022),sp([[.32,-.03],[.327,-.03],[.331,-.048],[.324,-.048]],.006,.001),bx(.43,.468,.040,.054,.024),bx(.436,.442,.052,.064,.018));
  q(thep,cy(.60,.86,-.002,.0085),cy(.60,.735,.030,.0095),sp([[.715,-.012],[.735,-.012],[.755,.034],[.735,.042],[.715,.040]],.020,.003),sp([[.795,-.012],[.825,-.012],[.822,.03],[.818,.066],[.806,.066],[.800,.03]],.014,.002),cy(.855,.895,-.002,.0125),(()=>{const g=new THREE.TorusGeometry(.012,.003,8,20);g.rotateY(Math.PI/2);g.translate(.812,.064,0);return g})(),cy(.52,.83,-.020,.003));
  q(bong,bx(.36,.425,.0,.012,.0355),bx(.395,.405,.002,.010,.066,.016));
 }
 return{G,parts,gun,tay,DAU,HA,CS,Ar,hip,knee,ank,sh,el,wr,T,vai,gc,hx,duoi,cuon:typeof cuonP==='undefined'?null:cuonP}}

export function dung(loai,min=1){const n=nguoi(loai,min),{G,parts,DAU,HA,CS,Ar}=n;
 const all=(x,y,z)=>{let d=1;for(const p of parts){const a=p.lo,b=p.hi;if(x<a[0]-.06||y<a[1]-.06||z<a[2]-.06||x>b[0]+.06||y>b[1]+.06||z>b[2]+.06)continue;const e=p.f(x,y,z);if(e<d)d=e}return Math.min(d,y+.001)};
 // xoay thân, đầu sau khi dựng: goc = góc xoay thân, dg = góc đầu, dc = cúi đầu, dn = nghiêng
 const goc=CS?-.36:.20,dg=CS?-.04:-.16,dc=CS?.07:.13,dn=CS?-.03:.07,TREN=new Set(['gang','cotay','kn','khan','gvai','gvai2','gkhu','gkhu2','trong2','vienmieng','daitui','quaitui']),CH=new Set(['mat','trum']);
 const xoay=(p,nn,w)=>{const P=p.array,N=nn.array;for(let i=0;i<P.length;i+=3){let x=P[i],y=P[i+1],z=P[i+2],a=N[i],b=N[i+1],c=N[i+2],k=0,h=0;
   if(w===1)k=1;else if(w==='dau'){k=1;h=1}else if(w==='co'){k=1;h=ss(1.43,1.53,y)}else if(w){k=ss(.955,1.27,y);if(w==='ao'&&k<1&&y>.9){const e=Math.min(Ar[0](x,y,z),Ar[1](x,y,z));k=Math.max(k,ss(.035,.004,e)*ss(.10,.17,ab(x)))}}
   if(!k)continue;if(h){const q=(i1,j1,t,v)=>{const C=Math.cos(t),S=Math.sin(t),u=v[i1],m=v[j1];v[i1]=u*C-m*S;v[j1]=u*S+m*C},v=[x,y-1.47,z+.02],m=[a,b,c];for(const e of[v,m]){q(1,2,dc*h,e);q(0,1,dn*h,e);q(2,0,(dg-goc)*h,e)}x=v[0];y=v[1]+1.47;z=v[2]-.02;[a,b,c]=m}
   const t=goc*k,C=Math.cos(t),S=Math.sin(t);P[i]=x*C+z*S;P[i+1]=y;P[i+2]=-x*S+z*C;N[i]=a*C+c*S;N[i+1]=b;N[i+2]=-a*S+c*C}};
 const DUOI=new Set(['quan','giay','de','day','goi','goi2','daigoi','daidui','bao','sungngan','tuiq','napq']);
 for(const o of G.children){const g=o.geometry;g.setAttribute('goc',g.attributes.position.clone());const w=o.userData.w;xoay(g.attributes.position,g.attributes.normal,w===undefined?1:w)}
 let tam=0;for(const p of parts){const g=mesh(p.f,p.lo,p.hi,p.h),P=g.attributes.position.array,N=g.attributes.normal.array,C=new Float32Array(P.length),M=new Float32Array(P.length/3*2),O=g.attributes.position.clone();
  for(let i=0;i<P.length;i+=3){let o=0;for(const h of[.012,.045])o+=Math.max(0,h-all(P[i]+N[i]*h,P[i+1]+N[i+1]*h,P[i+2]+N[i+2]*h))/h;C[i]=C[i+1]=C[i+2]=1-.55*Math.min(1,o/1.6);
   const h=.0055;M[i/3*2]=cl((p.f(P[i]-N[i]*h,P[i+1]-N[i+1]*h,P[i+2]-N[i+2]*h)+h)/h*1.6);M[i/3*2+1]=cl((h-p.f(P[i]+N[i]*h,P[i+1]+N[i+1]*h,P[i+2]+N[i+2]*h))/h*1.6)}
  if(DAU.has(p.ten))for(let i=1;i<O.array.length;i+=3)O.array[i]+=HA;
  g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('mep',new THREE.BufferAttribute(M,2));g.setAttribute('goc',O);
  xoay(g.attributes.position,g.attributes.normal,DUOI.has(p.ten)?0:TREN.has(p.ten)?1:CH.has(p.ten)?'co':DAU.has(p.ten)?'dau':p.ten==='ao'||p.ten==='aoda'?'ao':'than');
  const m=new THREE.Mesh(g,p.m);m.name=p.ten;m.castShadow=m.receiveShadow=true;G.add(m);tam+=g.index.count/3}
 G.userData.tam=tam;return G}
