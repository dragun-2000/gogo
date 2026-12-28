// Nặn khối bằng hàm khoảng cách rồi lấy bề mặt (surface nets). Đơn vị mét.
import * as T from 'three';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
const kep=(x,a,b)=>x<a?a:x>b?b:x;
// mỗi khối: d(x,y,z), op 1 cộng / -1 khoét, k độ mềm
export const con=(a,b,ra,rb,k=.02,op=1)=>{const bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,l=bx*bx+by*by+bz*bz||1e-9,ax=a.x,ay=a.y,az=a.z;return{k,op,d(x,y,z){const px=x-ax,py=y-ay,pz=z-az,t=kep((px*bx+py*by+pz*bz)/l,0,1);return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(ra+(rb-ra)*t)}}};
export const elip=(M,c,r,k=.02,op=1,quay=[0,0,0])=>{const m=M.clone().multiply(new T.Matrix4().compose(V(...c),new T.Quaternion().setFromEuler(new T.Euler(...quay)),V(1,1,1))).invert().elements,[a,b,g]=r,mn=Math.min(a,b,g);return{k,op,d(x,y,z){const X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],Z=m[2]*x+m[6]*y+m[10]*z+m[14],k0=Math.hypot(X/a,Y/b,Z/g),k1=Math.hypot(X/a/a,Y/b/b,Z/g/g);return k1<1e-6?-mn:k0*(k0-1)/k1}}};
const gop=(D,x,y,z)=>{let d=1e3;for(let i=0;i<D.length;i++){const q=D[i],e=q.d(x,y,z),k=q.k;if(q.op>0){if(k<=0||Math.abs(e-d)>=k){if(e<d)d=e}else{const h=.5+.5*(d-e)/k;d=d+(e-d)*h-k*h*(1-h)}}else{const n=-e;if(k<=0||Math.abs(n-d)>=k){if(n>d)d=n}else{const h=.5-.5*(d-n)/k;d=d+(n-d)*h+k*h*(1-h)}}}return d};
const loc=(D,c,R)=>{const v=D.map(q=>q.d(c.x,c.y,c.z));let m=1e3;v.forEach((e,i)=>{if(D[i].op>0&&e<m)m=e});return D.filter((q,i)=>q.op>0?v[i]<Math.max(m,0)+2.2*R+q.k:v[i]<1.6*R+q.k)};
// ds khối hoặc hàm riêng f(D cục bộ)->(x,y,z)->d ; hop=[min,max]
export function nan(D,hop,o,{sau}={}){
  const [a,b]=hop,n=['x','y','z'].map(k=>Math.ceil((b[k]-a[k])/o)+2),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz).fill(1),B=8,id=(i,j,k)=>i+nx*(j+ny*k);
  for(let K=0;K<nz;K+=B)for(let J=0;J<ny;J+=B)for(let I=0;I<nx;I+=B){const c=V(a.x+(I+B/2)*o,a.y+(J+B/2)*o,a.z+(K+B/2)*o),R=B*o*.87,L=loc(D,c,R),f=sau?sau(L):(x,y,z)=>gop(L,x,y,z);const dc=f(c.x,c.y,c.z);if(Math.abs(dc)>R*2.1+.012){if(dc<0)for(let k=K;k<Math.min(nz,K+B);k++)for(let j=J;j<Math.min(ny,J+B);j++)for(let i=I;i<Math.min(nx,I+B);i++)F[id(i,j,k)]=-1;continue}
    for(let k=K;k<Math.min(nz,K+B);k++)for(let j=J;j<Math.min(ny,J+B);j++)for(let i=I;i<Math.min(nx,I+B);i++)F[id(i,j,k)]=f(a.x+i*o,a.y+j*o,a.z+k*o)}
  const chi=new Int32Array(nx*ny*nz).fill(-1),P=[],X=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0,sx=0,sy=0,sz=0,c=0;const g=[];for(let q=0;q<8;q++){const v=F[id(i+(q&1),j+(q>>1&1),k+(q>>2))];g.push(v);if(v<0)m|=1<<q}if(m==0||m==255)continue;for(const[u,v]of CANH)if((g[u]<0)!=(g[v]<0)){const t=g[u]/(g[u]-g[v]);sx+=(u&1)+t*((v&1)-(u&1));sy+=(u>>1&1)+t*((v>>1&1)-(u>>1&1));sz+=(u>>2)+t*((v>>2)-(u>>2));c++}chi[id(i,j,k)]=P.length/3;P.push(a.x+(i+sx/c)*o,a.y+(j+sy/c)*o,a.z+(k+sz/c)*o)}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[id(i,j,k)]<0;for(const[e,u,v]of[[[1,0,0],[0,1,0],[0,0,1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]]]){if(s==(F[id(i+e[0],j+e[1],k+e[2])]<0))continue;const q=(p,r)=>chi[id(i-p*u[0]-r*v[0],j-p*u[1]-r*v[1],k-p*u[2]-r*v[2])],A=q(0,0),B2=q(1,0),C=q(1,1),E=q(0,1);if(Math.min(A,B2,C,E)<0)continue;s?X.push(A,B2,C,A,C,E):X.push(A,C,B2,A,E,C)}}
  const N=new Float32Array(P.length),f=sau?sau(D):null,h=o*.6,ct=new Map();
  for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],kk=((x-a.x)/.06|0)+','+((y-a.y)/.06|0)+','+((z-a.z)/.06|0);let g=ct.get(kk);if(!g){const c=V(a.x+(((x-a.x)/.06|0)+.5)*.06,a.y+(((y-a.y)/.06|0)+.5)*.06,a.z+(((z-a.z)/.06|0)+.5)*.06),L=loc(D,c,.06);g=sau?sau(L):(x,y,z)=>gop(L,x,y,z);ct.set(kk,g)}const gx=g(x+h,y,z)-g(x-h,y,z),gy=g(x,y+h,z)-g(x,y-h,z),gz=g(x,y,z+h)-g(x,y,z-h),l=Math.hypot(gx,gy,gz)||1;N[i]=gx/l;N[i+1]=gy/l;N[i+2]=gz/l}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setIndex(X);return G;
}
const CANH=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
