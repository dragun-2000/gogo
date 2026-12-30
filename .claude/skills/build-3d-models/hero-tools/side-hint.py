"""Hình gợi ý hai bên hông: side-hint.py n-T RA  -> RA-p.png (nhìn từ bên phải nhân vật, -x), RA-t.png (từ +x), RA-ben.npz"""
import sys,numpy as np,cv2,trimesh
from PIL import Image
from scipy import ndimage as nd
nd_,ra=sys.argv[1:3];g=trimesh.load(nd_+'/model.glb',process=False,force='mesh');V,F,U=np.array(g.vertices),np.array(g.faces),np.array(g.visual.uv);I=np.array(Image.open(nd_+'/mau.png').convert('RGB'));N=len(I);W,H=848,1240
A=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)/2;rg=np.random.default_rng(0);n=5000000;f=rg.choice(len(F),n,p=A/A.sum());a,b=rg.random(n),rg.random(n);s=a+b>1;a[s],b[s]=1-a[s],1-b[s];w=np.stack([1-a-b,a,b],1)[...,None]
P=(V[F[f]]*w).sum(1);u=(U[F[f]]*w).sum(1);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12;C=I[np.clip(((1-u[:,1])*N).astype(int),0,N-1),np.clip((u[:,0]*N).astype(int),0,N-1)]
k=1090/np.ptp(V[:,1]);z0=(V[:,2].min()+V[:,2].max())/2;out={}
for ten,sx in(('p',-1),('t',1)):
    X=np.round(W/2-sx*(P[:,2]-z0)*k).astype(int);Y=np.round(H-70-(P[:,1]-V[:,1].min())*k).astype(int);D=P[:,0]*sx;o=np.argsort(D);ok=(X[o]>=0)&(X[o]<W)&(Y[o]>=0)&(Y[o]<H);o=o[ok];z=np.full((H,W),-9.);im=np.full((H,W,3),200,np.uint8);nx=np.zeros((H,W))
    z[Y[o],X[o]]=D[o];im[Y[o],X[o]]=C[o];nx[Y[o],X[o]]=fn[f[o],0]*sx;m=z>-8;m2=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)))>0
    zm=nd.maximum_filter(z,5);bad=m&(z<zm-.03)&(nx<.1);i=nd.distance_transform_edt(~m|bad,return_distances=False,return_indices=True);z=z[i[0],i[1]];im=im[i[0],i[1]];im[~m2]=200;im=cv2.medianBlur(im,3)
    Image.fromarray(im).save(f'{ra}-{ten}.png');out['z'+ten]=np.where(m2,z,-9);
np.savez(ra+'-ben.npz',k=k,z0=z0,y0=V[:,1].min(),**out)
