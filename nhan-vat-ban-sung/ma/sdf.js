// Khối mềm: mỗi khối là một hàm (x,y,z) -> khoảng cách tới mặt (mét)
import * as THREE from 'three';
const S=Math.sqrt,mi=Math.min,ma=Math.max,ab=Math.abs;
export const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
const hs=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const no=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);x-=a;y-=b;z-=c;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 return mix(mix(mix(hs(a,b,c),hs(a+1,b,c),x),mix(hs(a,b+1,c),hs(a+1,b+1,c),x),y),mix(mix(hs(a,b,c+1),hs(a+1,b,c+1),x),mix(hs(a,b+1,c+1),hs(a+1,b+1,c+1),x),y),z)};
export const sph=([a,b,c],r)=>(x,y,z)=>S((x-a)**2+(y-b)**2+(z-c)**2)-r;
export const ell=([a,b,c],[p,q,r])=>(x,y,z)=>{x-=a;y-=b;z-=c;const k=S((x/p)**2+(y/q)**2+(z/r)**2),j=S((x/p/p)**2+(y/q/q)**2+(z/r/r)**2);return j<1e-6?-mi(p,q,r):k*(k-1)/j};
export const cone=([a,b,c],[d,e,f],r,s=r)=>{d-=a;e-=b;f-=c;const l=d*d+e*e+f*f||1e-9;return(x,y,z)=>{x-=a;y-=b;z-=c;const t=cl((x*d+y*e+z*f)/l);return S((x-d*t)**2+(y-e*t)**2+(z-f*t)**2)-r-(s-r)*t}};
export const su=(k,...f)=>(x,y,z)=>{let d=f[0](x,y,z);for(let i=1;i<f.length;i++){const e=f[i](x,y,z),h=ma(k-ab(d-e),0)/k;d=mi(d,e)-h*h*k*.25}return d};
export const un=(...f)=>(x,y,z)=>{let d=9;for(const g of f){const e=g(x,y,z);if(e<d)d=e}return d};
export const it=(k,f,g)=>(x,y,z)=>{const d=f(x,y,z),e=g(x,y,z),h=ma(k-ab(d-e),0)/k;return ma(d,e)+h*h*k*.25};
export const sb=(k,f,g)=>it(k,f,(x,y,z)=>-g(x,y,z));
export const off=(f,r)=>(x,y,z)=>f(x,y,z)-r;
export const tube=(ps,r,k=.004)=>su(k,...ps.slice(1).map((p,i)=>cone(ps[i],p,Array.isArray(r)?r[i]:r,Array.isArray(r)?r[i+1]:r)));
export const slab=(n,c,h)=>{const l=S(n[0]**2+n[1]**2+n[2]**2);n=n.map(v=>v/l);return(x,y,z)=>ab(n[0]*(x-c[0])+n[1]*(y-c[1])+n[2]*(z-c[2]))-h};
export const box=(c,h,r=.004)=>(x,y,z)=>{x=ab(x-c[0])-h[0]+r;y=ab(y-c[1])-h[1]+r;z=ab(z-c[2])-h[2]+r;return S(ma(x,0)**2+ma(y,0)**2+ma(z,0)**2)+mi(ma(x,y,z),0)-r};
// thân tiết diện bầu dục, khoá: [y, nửa rộng, nửa dày, lệch z]
export const loft=(K,e=2.3)=>{const at=y=>{let i=0;while(i<K.length-2&&y>K[i+1][0])i++;const a=K[i],b=K[i+1],p=K[i-1]||a,q=K[i+2]||b,t=cl((y-a[0])/(b[0]-a[0]));return[1,2,3].map(j=>{const A=a[j],B=b[j],m=(B-p[j])/2,n=(q[j]-A)/2;return A+m*t+(3*(B-A)-2*m-n)*t*t+(2*(A-B)+m+n)*t*t*t})};
 const y0=K[0][0],y1=K.at(-1)[0],N=400,T=Array.from({length:N+1},(_,i)=>at(mix(y0,y1,i/N)));
 const f=(x,y,z)=>{const[w,d,c]=T[Math.round(cl((y-y0)/(y1-y0))*N)];const k=(ab(x/w)**e+ab((z-c)/d)**e)**(1/e);return ma((k-1)*mi(w,d),y0-y,y-y1)};f.at=y=>T[Math.round(cl((y-y0)/(y1-y0))*N)];return f};
// khung toạ độ riêng: o gốc, X, Y (tự vuông góc), Z = X x Y
export const frame=(o,X,Y)=>{const x=new THREE.Vector3(...X).normalize(),y=new THREE.Vector3(...Y);y.addScaledVector(x,-y.dot(x)).normalize();const z=x.clone().cross(y);
 return{w:([a,b,c])=>[0,1,2].map(i=>o[i]+x.getComponent(i)*a+y.getComponent(i)*b+z.getComponent(i)*c),
 f:g=>(p,q,r)=>{p-=o[0];q-=o[1];r-=o[2];return g(p*x.x+q*x.y+r*x.z,p*y.x+q*y.y+r*y.z,p*z.x+q*z.y+r*z.z)},m:new THREE.Matrix4().makeBasis(x,y,z).setPosition(...o)}};
// nếp vải chạy vòng quanh trục a->b, đậm ở các chỗ "gập" (0..1 dọc trục)
export const nep=(f,a,b,amp,gap=[],{base=.35,fq=26,rong=.16}={})=>{const v=[0,1,2].map(i=>b[i]-a[i]),L=S(v[0]**2+v[1]**2+v[2]**2),u=v.map(q=>q/L);
 return(x,y,z)=>{const d=f(x,y,z);if(d>.035||d<-.05)return d;const s=(x-a[0])*u[0]+(y-a[1])*u[1]+(z-a[2])*u[2],t=s/L;let A=base;for(const g of gap)A+=Math.exp(-(((t-g)/rong)**2));
  const wx=no(x*9+3,y*9,z*9)*2.4,n=no(x*9+u[0]*s*fq+wx,y*9+u[1]*s*fq,z*9+u[2]*s*fq+wx),m=no(x*22+7,y*22+u[1]*s*20,z*22);return d-amp*mi(A,1.3)*((1-ab(2*n-1))**1.7*1.5-.6+(m-.5)*.45)}};
export const march=(f,p,d,n=80)=>{p=[...p];for(let i=0;i<n;i++){const e=f(...p);if(ab(e)<2e-4)break;p=p.map((v,j)=>v+d[j]*e*.8)}return p};
// surface nets
export function mesh(f,lo,hi,h){const B=8,nx=Math.ceil((hi[0]-lo[0])/h/B)*B+1,ny=Math.ceil((hi[1]-lo[1])/h/B)*B+1,nz=Math.ceil((hi[2]-lo[2])/h/B)*B+1;
 const V=new Float32Array(nx*ny*nz).fill(1),id=new Int32Array(nx*ny*nz).fill(-1),at=(i,j,k)=>i+nx*(j+ny*k),R=h*B*.9+.03,act=[];
 for(let k=0;k<nz-1;k+=B)for(let j=0;j<ny-1;j+=B)for(let i=0;i<nx-1;i+=B){const d=f(lo[0]+(i+B/2)*h,lo[1]+(j+B/2)*h,lo[2]+(k+B/2)*h);
  if(ab(d)>R){if(d<0)for(let c=0;c<=B;c++)for(let b=0;b<=B;b++)for(let a=0;a<=B;a++){const q=at(i+a,j+b,k+c);if(V[q]===1)V[q]=-1}continue}act.push([i,j,k]);}
 for(const[i,j,k]of act)for(let c=0;c<=B;c++)for(let b=0;b<=B;b++)for(let a=0;a<=B;a++){const q=at(i+a,j+b,k+c);if(ab(V[q])===1)V[q]=f(lo[0]+(i+a)*h,lo[1]+(j+b)*h,lo[2]+(k+c)*h)}
 const P=[],I=[],C=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(const[i0,j0,k0]of act)for(let k=k0;k<k0+B;k++)for(let j=j0;j<j0+B;j++)for(let i=i0;i<i0+B;i++){const q=at(i,j,k);let m=0;for(let c=0;c<8;c++)if(V[q+C[c]]<0)m|=1<<c;if(!m||m===255)continue;
  let x=0,y=0,z=0,n=0;for(const[a,b]of E){if((m>>a&1)===(m>>b&1))continue;const u=V[q+C[a]],w=V[q+C[b]],t=u/(u-w);x+=mix(a&1,b&1,t);y+=mix(a>>1&1,b>>1&1,t);z+=mix(a>>2,b>>2,t);n++}
  id[q]=P.length/3;P.push(lo[0]+(i+x/n)*h,lo[1]+(j+y/n)*h,lo[2]+(k+z/n)*h)}
 const quad=(a,b,c,d,s)=>{if(mi(a,b,c,d)<0)return;s?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d)},X=1,Y=nx,Z=nx*ny;
 for(let q=Z+Y+1;q<V.length-Z-Y-1;q++){if(id[q]<0)continue;const s=V[q]<0;if(s!==V[q+X]<0)quad(id[q],id[q-Y],id[q-Y-Z],id[q-Z],!s);if(s!==V[q+Y]<0)quad(id[q],id[q-Z],id[q-Z-X],id[q-X],!s);if(s!==V[q+Z]<0)quad(id[q],id[q-X],id[q-X-Y],id[q-Y],!s)}
 const N=new Float32Array(P.length),e=h*.5;for(let i=0;i<P.length;i+=3){let x=P[i],y=P[i+1],z=P[i+2],a,b,c,l;for(let r=0;r<2;r++){const d=f(x,y,z);a=f(x+e,y,z)-f(x-e,y,z);b=f(x,y+e,z)-f(x,y-e,z);c=f(x,y,z+e)-f(x,y,z-e);l=S(a*a+b*b+c*c)||1;a/=l;b/=l;c/=l;const g=l/(2*e),m=cl(d/ma(g,.4),-h*.5,h*.5);if(r<1){x-=a*m;y-=b*m;z-=c*m}}P[i]=x;P[i+1]=y;P[i+2]=z;N[i]=a;N[i+1]=b;N[i+2]=c}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(I);return g}
