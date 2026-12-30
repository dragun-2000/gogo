"""Hình gợi ý mặt ngoài khiên Hưng Đạo: shield-hint.py -> ve/ben-hd-k.png, ve/ben-hd-khien.npz"""
import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
z=np.load('n-hd/khien.npz');V,F,U=z['V'],z['F'],z['uv'];I=np.array(Image.open('n-hd/mau.png').convert('RGB'));N=len(I);W,H=848,1240
A=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);rg=np.random.default_rng(0);n=4000000;f=rg.choice(len(F),n,p=A/A.sum());a,b=rg.random(n),rg.random(n);s=a+b>1;a[s],b[s]=1-a[s],1-b[s];w=np.stack([1-a-b,a,b],1)[...,None];P=(V[F[f]]*w).sum(1);u=(U[F[f]]*w).sum(1)
C=I[np.clip(((1-u[:,1])*N).astype(int),0,N-1),np.clip((u[:,0]*N).astype(int),0,N-1)];lo,hi=V.min(0),V.max(0);print(lo,hi);k=min(700/(hi[2]-lo[2]),1080/(hi[1]-lo[1]));c=(lo+hi)/2
X=np.round(W/2-(P[:,2]-c[2])*k).astype(int);Y=np.round(H/2-(P[:,1]-c[1])*k).astype(int);o=np.argsort(P[:,0]);z_=np.full((H,W),-9.);im=np.zeros((H,W,3),np.uint8);z_[Y[o],X[o]]=P[o,0];im[Y[o],X[o]]=C[o];m=cv2.morphologyEx((z_>-8).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7)))>0;zm=nd.maximum_filter(z_,7);bad=(z_<zm-.03);i=nd.distance_transform_edt(bad,return_distances=False,return_indices=True);z_=z_[i[0],i[1]];im=im[i[0],i[1]]
g=cv2.GaussianBlur(z_.astype(np.float32),(0,0),3);gx,gy=np.gradient(g)[1]*k,np.gradient(g)[0]*k;nn=1/np.sqrt(1+gx**2+gy**2);soi=np.clip(.45+.55*nn+(-gy*.35-gx*.2)*nn,.35,1.35)           # nổi khối theo hình thật
T=cv2.GaussianBlur(im,(0,0),7).astype(float)*.45+np.array([176,128,62.])*.55;T=T*soi[...,None];T[~m]=200;Image.fromarray(T.clip(0,255).astype(np.uint8)).save('ve/ben-hd-k.png');np.savez('ve/ben-hd-khien.npz',z=np.where(m,z_,-9),k=k,c=c,V=V)
