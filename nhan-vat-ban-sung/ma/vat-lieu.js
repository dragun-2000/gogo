import * as THREE from 'three';
// kieu: 0 vải, 1 da thuộc, 2 kim loại, 3 nhựa/cao su, 4 da người, 5 jean, 6 kẻ sọc, 7 gỗ, 8 rằn ri
export function vl(kieu,mau,{rough=.85,metal=0,mau2='#000',cl=0,env=1,map=null}={}){
 const m=new THREE.MeshPhysicalMaterial({color:mau,roughness:rough,metalness:metal,vertexColors:true,clearcoat:cl,clearcoatRoughness:.25,envMapIntensity:env,side:THREE.DoubleSide});
 if([0,5,8,10].includes(kieu)){m.sheen=.55;m.sheenRoughness=.45;m.sheenColor=new THREE.Color(mau).lerp(new THREE.Color('#8fa0c0'),.25)}
 const c2=new THREE.Color(mau2);
 m.onBeforeCompile=s=>{s.uniforms.uC={value:c2};s.uniforms.uM={value:map};
  s.vertexShader='attribute vec3 goc;attribute vec2 mep;varying vec2 vMe;varying vec3 vL,vA,vB,vC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=goc;vMe=mep;vA=normalMatrix*vec3(1,0,0);vB=normalMatrix*vec3(0,1,0);vC=normalMatrix*vec3(0,0,1);');
  s.fragmentShader=`varying vec2 vMe;varying vec3 vL,vA,vB,vC;uniform vec3 uC;uniform sampler2D uM;
  float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return nn(p)*.5+nn(p*2.1+3.)*.3+nn(p*4.3+7.)*.2;}
  float hg(vec3 p){
   ${kieu===1?'return .0009*fb(p*150.)+.0012*fb(p*32.);':kieu===9?'return 0.;':kieu===4?'return .0004*nn(p*420.);':kieu===2?'return .00012*nn(p*400.);':kieu===3?'return .00025*nn(p*500.);':kieu===7?'return .0004*nn(p*vec3(40.,220.,220.));':'return .0010*fb(p*70.)+.00022*(sin((p.x+p.z)*2100.)*sin((p.y+p.x*.3)*2100.))+.00025*nn(p*420.);'}
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float b=fb(vL*9.),c=fb(vL*48.);
   ${kieu===6?'diffuseColor.rgb=mix(diffuseColor.rgb,uC*vColor.rgb,smoothstep(-.12,.12,sin((vL.y+.012*sin(vL.x*9.))*150.)));':''}
   ${kieu===8?'float q=fb(vL*vec3(11.,17.,11.)+9.),q2=fb(vL*vec3(14.,20.,14.)+31.);diffuseColor.rgb=mix(diffuseColor.rgb,uC*vColor.rgb,smoothstep(.52,.54,q));diffuseColor.rgb*=1.-.55*smoothstep(.56,.58,q2);':''}
   ${kieu===5?'diffuseColor.rgb*=mix(.62,1.55,smoothstep(.35,.7,b+.25*c));diffuseColor.rgb*=.88+.24*nn(vL*vec3(900.,120.,900.));':''}
   ${kieu===7?'diffuseColor.rgb*=.55+.9*nn(vL*vec3(9.,130.,130.));':''}
   ${kieu===2?'diffuseColor.rgb*=.8+.4*b;diffuseColor.rgb+=.010*smoothstep(.60,.78,fb(vL*160.));':''}
   ${kieu===4?'diffuseColor.rgb*=vec3(1.)-vec3(.02,.12,.12)*smoothstep(.4,.7,c);':kieu===9?'':'diffuseColor.rgb*=.76+.48*b;diffuseColor.rgb*=.86+.28*c;'}
   ${kieu===2||kieu===3?'float w=vMe.x*smoothstep(.30,.62,fb(vL*70.)+.18*vMe.x);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.3+vec3(.085,.09,.10),clamp(w,0.,1.)*.75);float xu=smoothstep(.80,.86,nn(vL*vec3(60.,420.,90.)+5.))*smoothstep(.5,.65,b);diffuseColor.rgb+=.05*xu;':''}
   ${[0,1,5,8].includes(kieu)?'diffuseColor.rgb*=1.+.75*vMe.x*(.5+c);diffuseColor.rgb*=1.-.55*vMe.y;':''}
   ${kieu!==9&&kieu!==4&&kieu!==10?'float bui=smoothstep(.45,.0,vL.y)*smoothstep(.35,.7,fb(vL*24.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.11,.09),bui*.24);':''}
   ${kieu===10?'if(vL.z>.0){vec4 t=texture2D(uM,vec2((vL.x+.1)/.2,(vL.y-1.56)/.24));diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb*(.55+.6*c),t.a*.92*smoothstep(.0,.03,vL.z));}diffuseColor.rgb*=1.-.4*vMe.y;':''}
   ${kieu===1?'diffuseColor.rgb*=1.+.35*smoothstep(.5,.8,c);':''}
   }`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
${kieu===9?'':'roughnessFactor=clamp(roughnessFactor*(.72+.56*fb(vL*26.)),.05,1.);'}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float e=.0004,h0=hg(vL);vec3 g=vec3(hg(vL+vec3(e,0,0))-h0,hg(vL+vec3(0,e,0))-h0,hg(vL+vec3(0,0,e))-h0)/e;g=clamp(g,-1.2,1.2)*.55;vec3 G=vA*g.x+vB*g.y+vC*g.z;normal=normalize(normal-(G-dot(G,normal)*normal));}`)};
 m.customProgramCacheKey=()=>'k'+kieu;m.userData={kieu,mau,mau2,rough,metal,map};return m}
export function chu(t,{w=512,h=128,nen='#0b0d12',mau='#f3f3ee',co=84,vien=0,font='Arial'}={}){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(nen){x.fillStyle=nen;x.fillRect(0,0,w,h)}if(vien){x.strokeStyle=mau;x.lineWidth=vien;x.strokeRect(vien,vien,w-2*vien,h-2*vien)}x.fillStyle=mau;x.textAlign='center';x.textBaseline='middle';x.font=`700 ${co}px ${font}`;x.fillText(t,w/2,h/2+co*.06,w*.92);const T=new THREE.CanvasTexture(c);T.colorSpace='srgb';T.anisotropy=8;return T}
