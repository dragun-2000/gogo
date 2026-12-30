// Dựng hình rồi chụp: mỗi ảnh là trung bình nhiều lượt vẽ, mỗi lượt dời đèn và máy quay một chút, nên bóng mềm và cạnh mịn
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {dung} from './body.js';
import {VU_KHI} from './weapons.js';
const Q=new URLSearchParams(location.search),gui=(t,b)=>fetch('/'+t,{method:'POST',body:b});
addEventListener('error',e=>gui('loi',e.message+' '+e.filename+':'+e.lineno));addEventListener('unhandledrejection',e=>gui('loi',''+(e.reason?.stack||e.reason)));
const r2=(i,k)=>{const g=[.8191725,.6710436,.5497005,.4503,.3688,.3021,.2474,.2027][k%8];return(i*g+k*.137)%1};
const NEN=`uniform vec3 uA,uB;uniform vec2 uP;uniform float uK;varying vec2 u;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 p=(u-.5)*vec2(18.,10.);p.y+=.0;float f=f2(p*.55+f2(p*.8)*1.8),g=f2(p*1.4+3.);
 float a=exp(-dot(p-vec2(-uP.x,.4),p-vec2(-uP.x,.4))*.16),b=exp(-dot(p-vec2(uP.x,.4),p-vec2(uP.x,.4))*.16);
 vec3 c=vec3(.004,.005,.008)+(uA*a+uB*b)*(.10+.95*f*f*1.6);
 for(int i=0;i<26;i++){float k=float(i);vec2 q=vec2(h1(vec2(k,1.))*14.-7.,h1(vec2(k,2.))*4.6-1.3);float r=.07+.20*h1(vec2(k,3.));float d=length((p-q)*vec2(1.,1.))-r;vec3 m=q.x<0.?uA:uB;if(h1(vec2(k,4.))>.75)m=vec3(.9,.75,.5)*.35;c+=m*uK*(.25+.75*h1(vec2(k,5.)))*(smoothstep(.02,-.02,d)*.35+smoothstep(.03,.0,abs(d+.01))*.25);}
 for(int i=0;i<5;i++){float k=float(i);float x0=h1(vec2(k,8.))*12.-6.,s=(h1(vec2(k,9.))-.5)*.9;float d=abs(p.x-x0-s*(p.y+3.))/(.10+.16*(4.-p.y));c+=(x0<0.?uA:uB)*exp(-d*d*2.)*.10*(.4+f)*smoothstep(-3.,4.,p.y);}
 c*=smoothstep(-2.4,.4,p.y+.6*g);gl_FragColor=vec4(c,1.);}`;
(async()=>{
 const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.debug.onShaderError=(g,p,v,f)=>gui('loi',g.getShaderInfoLog(f)+g.getShaderInfoLog(v));
 const env=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture,min=+(Q.get('min')||1),mau=+(Q.get('mau')||24),ti=+(Q.get('ti')||1),ai=(Q.get('ai')||'canh-sat,ke-trom').split(','),NV={},chiSung=(Q.get('kieu')||'')==='sung';
 for(const a of chiSung?[]:ai){const t=performance.now();NV[a]=dung(a,min);await gui('log',a+' '+NV[a].userData.tam+' tam giác '+Math.round(performance.now()-t)+'ms')}
 const cong=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(14.))*k,1.);}',blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false}));
 const cuoi=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},uS:{value:new THREE.Vector2()},uE:{value:1},uV:{value:.4}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D t;uniform vec2 uS;uniform float uE,uV;varying vec2 u;
  vec3 mo(float l){vec3 s=vec3(0.);vec2 e=exp2(l)/uS;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?2.:1.)*(j==0?2.:1.);s+=max(textureLod(t,u+vec2(i,j)*e,l).rgb-.75,0.)*w;}return s/16.;}
  vec3 ac(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 e=1./uS;vec3 c=textureLod(t,u,0.).rgb;vec3 n=(textureLod(t,u+vec2(e.x,0.),0.).rgb+textureLod(t,u-vec2(e.x,0.),0.).rgb+textureLod(t,u+vec2(0.,e.y),0.).rgb+textureLod(t,u-vec2(0.,e.y),0.).rgb)*.25;c=max(c+(c-n)*.35,0.);
   c+=mo(2.)*.10+mo(3.)*.10+mo(4.)*.10+mo(5.)*.08+mo(6.)*.06;vec2 p=u-.5;c*=uE*(1.-uV*dot(p,p)*2.2);c=ac(c);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.28);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.08);
   c+=(fract(sin(dot(u*uS,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`,depthTest:false,depthWrite:false}));
 // f(s) trả về {cam, den:[{mau,i,p,r,t}], vom:{tren,duoi,i}, E, V, guong}
 const chup=async(ten,W,H,f)=>{W=Math.round(W*ti);H=Math.round(H*ti);R.setSize(W,H);const s=new THREE.Scene();s.environment=env;const o=f(s,W/H),L=[];
  const them=(d,co=1.35)=>{const l=new THREE.DirectionalLight(d.mau,d.i);l.castShadow=true;l.shadow.mapSize.set(2048,2048);const c=l.shadow.camera;c.left=c.bottom=-(o.rong||co);c.right=c.top=o.rong||co;c.near=.5;c.far=14;l.shadow.bias=-.0005;l.shadow.normalBias=.003;l.shadow.radius=1.5;s.add(l,l.target);l.target.position.set(0,.95,0);return l};
  for(const d of o.den)L.push([them(d),d]);const vom=them({mau:'#fff',i:1}),T=new THREE.Color(o.vom.tren),D=new THREE.Color(o.vom.duoi);
  const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType}),ac=new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType,generateMipmaps:false,depthBuffer:false}),ab=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false});
  R.setRenderTarget(ac);R.setClearColor(0,1);R.clear();
  for(let i=0;i<mau;i++){for(const[l,d]of L){const a=r2(i,0)*6.283+d.p[0],q=Math.sqrt(r2(i,1))*(d.r||.5);l.position.set(d.p[0]+Math.cos(a)*q,d.p[1]+Math.sin(a)*q,d.p[2]+Math.sin(a+1.3)*q*.6)}
   const z=1-1.12*r2(i,2),a=r2(i,3)*6.283,q=Math.sqrt(Math.max(0,1-z*z)),y=Math.max(z,-.12);vom.position.set(q*Math.cos(a)*6,.95+y*6,q*Math.sin(a)*6);vom.color.copy(D).lerp(T,Math.max(0,Math.min(1,y*.8+.25)));vom.intensity=o.vom.i;
   if(o.guong)o.guong.rotation.set((r2(i,4)-.5)*.022,0,(r2(i,5)-.5)*.022);
   o.cam.setViewOffset(W,H,r2(i,6)-.5,r2(i,7)-.5,W,H);R.setRenderTarget(rt);R.render(s,o.cam);cong.material.uniforms.t.value=rt.texture;cong.material.uniforms.k.value=1/mau;R.autoClear=false;R.setRenderTarget(ac);cong.render(R);R.autoClear=true;if(i%8===7)await new Promise(r=>setTimeout(r))}
  cong.material.uniforms.t.value=ac.texture;cong.material.uniforms.k.value=1;R.setRenderTarget(ab);R.clear();cong.render(R);R.setRenderTarget(null);
  const U=cuoi.material.uniforms;U.t.value=ab.texture;U.uS.value.set(W,H);U.uE.value=o.E||1;U.uV.value=o.V??.5;cuoi.render(R);
  const b=await new Promise(r=>R.domElement.toBlob(r,'image/png'));rt.dispose();ac.dispose();ab.dispose();for(const[l]of L)l.shadow.dispose();vom.shadow.dispose();await gui('anh/'+ten,b)};
 const ong=(a,y,d,fov,asp,ty,x=0)=>{const c=new THREE.PerspectiveCamera(fov,asp,.1,40);c.position.set(x+Math.sin(a)*d,y,Math.cos(a)*d);c.lookAt(x,ty,0);return c},xoay=(a,[x,y,z])=>[x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)];
 const nen=(s,A,B,x,k,cam)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(18,10),new THREE.ShaderMaterial({uniforms:{uA:{value:new THREE.Color(...A)},uB:{value:new THREE.Color(...B)},uP:{value:new THREE.Vector2(x,0)},uK:{value:k}},depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NEN}));m.position.set(0,2.2,-4);m.renderOrder=-5;s.add(m)};
 const san=(s,g)=>{const m=new THREE.MeshPhysicalMaterial({color:'#0c0e12',roughness:.42,transparent:true,envMapIntensity:.5});m.onBeforeCompile=q=>{q.vertexShader='varying vec3 vW;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');q.fragmentShader='varying vec3 vW;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat v=n2(vW.xz*1.7+4.)*.6+n2(vW.xz*4.1)*.3+n2(vW.xz*11.)*.1,uo=smoothstep(.40,.60,v);diffuseColor.rgb*=mix(1.9,.6,uo)*(.7+.6*n2(vW.xz*240.));diffuseColor.a=mix(.93,.70,uo)*smoothstep(4.2,1.4,length(vW.xz*vec2(.8,1.)));')};
  const f=new THREE.Mesh(new THREE.CircleGeometry(6,64),m);f.rotation.x=-Math.PI/2;f.receiveShadow=true;s.add(f);const o=new THREE.Group(),k=g.clone(true);k.traverse(q=>{q.castShadow=q.receiveShadow=false});const t=new THREE.Group();t.scale.y=-1;t.add(k);o.add(t);s.add(o);return o};
 // tàn lửa, tờ tiền bay
 const bay=(s,n,mau2,x0,x1,sd=1)=>{let q=sd*7919;const rn=()=>(q=q*16807%2147483647)/2147483647,m=new THREE.MeshBasicMaterial({color:new THREE.Color(mau2).multiplyScalar(5)}),g=new THREE.SphereGeometry(1,6,5);for(let i=0;i<n;i++){const o=new THREE.Mesh(g,m),r=.0015+.0035*rn()**2;o.scale.set(r,r*(1+2.5*rn()),r);o.position.set(x0+(x1-x0)*rn(),.05+2.3*rn(),-1.2+2.2*rn());o.rotation.z=rn()*3;s.add(o)}};
 const tien=(s,P)=>{const t=NV['ke-trom']?.userData.tien||null;for(const[x,y,z,a,b,c]of P){const g=new THREE.PlaneGeometry(.145,.066,14,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.018*Math.sin(p.getX(i)*32+x*9)+.012*Math.sin(p.getY(i)*40));g.computeVertexNormals();const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,side:2,roughness:.8}));o.position.set(x,y,z);o.rotation.set(a,b,c);o.castShadow=o.receiveShadow=true;s.add(o)}};
 const studio=(s,a)=>{s.background=new THREE.Color(.040,.044,.052);const g=new THREE.Mesh(new THREE.CircleGeometry(12,64),new THREE.MeshStandardMaterial({color:'#2e3238',roughness:.7}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;s.add(g);s.fog=new THREE.Fog(new THREE.Color(.040,.044,.052),6.5,11);s.environmentIntensity=.42;
  return{E:1.25,V:.35,vom:{tren:'#d8e4ff',duoi:'#8d8378',i:1.5},den:[{mau:'#fff0dd',i:3.6,p:xoay(a,[-2.6,3.6,3.4]),r:.9},{mau:'#cfe0ff',i:4.2,p:xoay(a,[2.8,2.6,-3.2]),r:.5},{mau:'#ffffff',i:3.0,p:xoay(a,[-3.2,2.2,-2.6]),r:.5}]}};
 const XANH=[.05,.16,.55],DO=[.62,.11,.03];
 for(const a of(Q.get('kieu')||'nhanh').split(',')){
  if(a==='nhanh')for(const n of ai)for(const[t,g,y,d,f,ty]of[['truoc',0,1.0,6.6,19,.95],['sau',Math.PI-.5,1.1,6.6,19,.95],['mat',.0,1.62,2.0,15,1.58],['tay',.1,1.25,2.8,19,1.2]])await chup(`thu-${n}-${t}`,800,t==='mat'||t==='tay'?800:1000,(s,asp)=>{const o=studio(s,g);s.add(NV[n]);o.cam=ong(g,y,d,f,asp,ty);return o});
  if(a==='xoay')for(const n of ai)for(const[t,g]of[['0',0],['1',.75],['2',Math.PI/2],['3',Math.PI]])await chup(`xoay-${n}-${t}`,1100,1500,(s,asp)=>{const o=studio(s,g);s.add(NV[n]);o.cam=ong(g,1.1,7,17.6,asp,.99);return o});
  if(a==='mat')for(const n of ai)await chup(`mat-${n}`,1100,1500,(s,asp)=>{const o=studio(s,n==='ke-trom'?-.3:.25);s.add(NV[n]);o.cam=ong(n==='ke-trom'?-.3:.25,1.55,2.8,17.5,asp,1.46);return o});
  if(a==='bia')for(const n of ai){const C=n==='canh-sat';await chup(`bia-${n}`,1600,2100,(s,asp)=>{nen(s,C?XANH:DO,C?[.30,.03,.05]:[.45,.24,.05],2.2,C?1.3:1.1);s.environmentIntensity=.30;const o={E:1.3,V:.75,vom:{tren:C?'#7fa4ff':'#ffb38a',duoi:C?'#28344f':'#4f2f22',i:C?1.7:1.15},den:[{mau:C?'#fff1e2':'#ffe6cf',i:C?6.5:4.8,p:C?[2.4,3.2,3.6]:[-2.6,3.0,3.6],r:.7},{mau:C?'#3f7dff':'#ff5a1f',i:11,p:[-3.2,2.6,-2.6],r:.5},{mau:C?'#ff2f3f':'#ffb060',i:C?6:8,p:[3.2,2.2,-2.4],r:.5}]};
    s.add(NV[n]);o.guong=san(s,NV[n]);bay(s,C?50:150,C?'#5f9dff':'#ff7a2a',-1.4,1.4,C?3:5);
    if(!C)tien(s,[[-.75,.55,.35,.6,.3,.5],[.78,1.35,.1,-.5,.6,1.1],[.62,1.75,-.4,.9,-.4,.3],[-.72,1.85,-.5,.4,.9,-.6],[.80,.12,.55,-1.45,.0,.6],[-.55,.02,.60,-1.52,0,2.2],[.15,.02,.75,-1.5,.03,1.1],[-.82,1.15,-.3,1.0,.3,1.9],[.98,.75,-.5,.3,-.8,.2]]);
    o.cam=ong(C?.10:-.12,.72,5.4,23.8,asp,1.0,C?.05:.0);return o})}
  // bảng vũ khí: súng dài ở trên, súng lục và bom ở dưới
  if(a==='sung')for(const n of ai){const C=n==='canh-sat';await chup(`sung-${n}`,2600,1800,(s,asp)=>{nen(s,C?XANH:DO,C?[.03,.10,.30]:[.45,.20,.04],1.6,.7);s.environmentIntensity=.62;
   const[A,B,D]=VU_KHI[n].map(f=>f()),dat=(o,c,k,p,rx,ry,rz)=>{const g=new THREE.Group(),h=new THREE.Group();o.position.set(-c[0],-c[1],0);h.add(o);h.scale.setScalar(k);h.rotation.set(rx,ry,rz);g.add(h);g.position.set(...p);s.add(g)};
   dat(A,[.48,-.03],1.36,[0,1.235,0],.10,-.30,.035);dat(B,C?[.095,-.045]:[.125,-.050],C?2.35:1.95,[-.36,.735,.05],.08,-.34,.05);dat(D,C?[0,.018]:[0,.022],C?2.5:1.95,[.37,.725,.05],C?.16:.30,C?-.35:.38,C?-.16:.03);
   bay(s,C?40:110,C?'#5f9dff':'#ff7a2a',-1,1,C?3:5);
   return{E:1.35,V:.6,rong:.85,vom:{tren:C?'#bcd0ff':'#ffdcc0',duoi:C?'#4a5670':'#5a4538',i:1.5},den:[{mau:'#fff3e6',i:5,p:[-1.8,3.6,4],r:.9},{mau:C?'#3f7dff':'#ff5a1f',i:8,p:[-3,2.2,-2.2],r:.5},{mau:C?'#7fb0ff':'#ffb060',i:6,p:[3,2.8,-1.8],r:.5}],cam:ong(0,.98,4.2,17.2,asp,.98)}})}
  if(a==='poster')await chup('poster',2600,2000,(s,asp)=>{nen(s,XANH,DO,2.0,1.2);s.environmentIntensity=.28;const o={E:1.3,V:.7,rong:1.75,vom:{tren:'#a8b4d8',duoi:'#3a3238',i:1.35},den:[{mau:'#fff0e2',i:5.6,p:[-.3,3.6,4.4],r:.8},{mau:'#3f7dff',i:10,p:[-4,2.6,-2.4],r:.5},{mau:'#ff5420',i:10,p:[4,2.6,-2.4],r:.5}]};
   const A=NV['canh-sat'],B=NV['ke-trom'],g=new THREE.Group();A.position.set(-.60,0,.05);A.rotation.y=.12;B.position.set(.62,0,-.05);B.rotation.y=-.08;g.add(A,B);s.add(g);o.guong=san(s,g);bay(s,60,'#5f9dff',-2,-.2,3);bay(s,130,'#ff7a2a',.2,2,5);
   tien(s,[[1.35,1.45,.1,-.5,.6,1.1],[1.30,1.85,-.4,.9,-.4,.3],[.30,.02,.60,-1.52,0,2.2],[1.25,.02,.55,-1.5,.03,1.1],[.10,1.95,-.5,1.0,.3,1.9],[1.5,.85,-.4,.3,-.8,.2]]);o.cam=ong(0,.80,6.6,19.2,asp,1.0);return o});
 }
 await gui('xong','');
})();
