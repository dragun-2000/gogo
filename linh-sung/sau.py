# sau.py TEN... : chụp khối đã phủ màu từ phía sau hơi trên cao, làm hình gợi ý cho máy vẽ; lưu phép chiếu để phủ lại
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
C=json.load(open('cau-hinh.json',encoding='utf8'));LE={}
W,H=768,1024
for T in sys.argv[1:]:
    z=np.load(f'khoi/{T}-luoi.npz');P,N,U,F,I=z['Pk'],z['N'],z['U'],z['F'],z['img'].astype(float);R=z['R'];v=-R[0];ry=np.arctan2(-v[0],v[2])+.0;rx=.55
    r=np.random.default_rng(0);t=P[F];a=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1);i=r.choice(len(F),5000000,p=a/a.sum());u=np.sort(r.random((len(i),2)),1);w=np.stack([u[:,0],u[:,1]-u[:,0],1-u[:,1]],1)[...,None].astype(np.float32);p=(t[i]*w).sum(1);uv=(U[F[i]]*w).sum(1);n=(N[F[i]]*w).sum(1);k=I.shape[0];c=I[np.clip((uv[:,1]*k).astype(int),0,k-1),np.clip((uv[:,0]*k).astype(int),0,k-1)]*(.8+.25*np.clip(n[:,1:2],0,1))
    co,s=np.cos(ry),np.sin(ry);X=p[:,0]*co+p[:,2]*s;Z=-p[:,0]*s+p[:,2]*co;co,s=np.cos(rx),np.sin(rx);Y=p[:,1]*co-Z*s;Z=p[:,1]*s+Z*co
    S=min(W*.86/np.ptp(X),H*.88/np.ptp(Y));tx=W/2-S*(X.max()+X.min())/2;ty=H/2+S*(Y.max()+Y.min())/2;x=np.round(tx+S*X).astype(int);y=np.round(ty-S*Y).astype(int);d=np.argsort(Z);G=np.full((H,W,3),188,np.uint8);M=np.zeros((H,W),bool);G[y[d],x[d]]=c[d].clip(0,255);M[y,x]=True;L=nd.binary_closing(M,iterations=2);ii=nd.distance_transform_edt(~M,return_distances=False,return_indices=True);G=np.where(L[...,None],G[ii[0],ii[1]],188).astype(np.uint8)
    Image.fromarray(G).save(f'khoi/{T}-sau.png');np.savez(f'khoi/{T}-sau.npz',q=np.array([S,tx,ty,0,ry,rx]),m=L);LE['sau-'+T]=[C[T]['mota'],'rear three quarter view from behind and above, back and rump visible, tail toward viewer',f'khoi/{T}-sau.png',.48]
json.dump(LE,open('lenh-sau.json','w'))
