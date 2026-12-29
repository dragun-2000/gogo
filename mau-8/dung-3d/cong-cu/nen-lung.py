"""Hình gợi ý mặt lưng: màu lấy xuyên từ ảnh mẫu, bóng lấy từ khối. nen-lung.py NAN.glb ANH.png RA [VUNG.json]"""
import sys,json,os,numpy as np,cv2,trimesh
from PIL import Image
from scipy import ndimage as nd
kh,anh,ra=sys.argv[1:4];m=trimesh.load(kh,force='mesh',process=False);V,F,N=np.array(m.vertices),np.array(m.faces),np.array(m.vertex_normals);s,tx,ty,k=np.load(kh[:-4]+'.npz')['k']
A=np.array(Image.open(anh).convert('RGBA'));H,W=A.shape[:2];M=cv2.erode((A[...,3]>200).astype(np.uint8),np.ones((5,5)))>0;i=nd.distance_transform_edt(~M,return_distances=False,return_indices=True);C=A[...,:3][i[0],i[1]]
g=1/(1-k*V[:,2]);q=np.stack([tx+s*V[:,0]*g,ty-s*V[:,1]*g],1)
z=np.full((H,W),9.);n=np.zeros((H,W,3));t=q[F].mean(1);P=np.r_[q,t];Zz=np.r_[V[:,2],V[F][:,:,2].mean(1)];Nn=np.r_[N,N[F].mean(1)];r=np.round(P).astype(int);o=np.argsort(-Zz);z[r[o,1],r[o,0]]=Zz[o];n[r[o,1],r[o,0]]=Nn[o]
a=z<8;a&=z<nd.minimum_filter(z,7)+.03;a2=cv2.morphologyEx(a.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)))>0;z=np.where(a,z,9);zz=nd.minimum_filter(z,3);i=nd.distance_transform_edt(~a,return_distances=False,return_indices=True);z=z[i[0],i[1]];n=cv2.GaussianBlur(n[i[0],i[1]],(0,0),1.2);n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-9
sang=.62+.5*np.clip(-n[...,2]*.75+n[...,1]*.45-n[...,0]*.2,0,1);lo=cv2.GaussianBlur(z,(0,0),9);sang*=np.clip(1-(z-lo)*4,.6,1.15)
D=cv2.GaussianBlur(C,(0,0),2.).astype(float)
if len(sys.argv)>4:
    for v in json.load(open(sys.argv[4])):
        I=np.zeros((H,W),np.float32);cv2.fillPoly(I,[np.array(v['p'],np.int32)],1.);I=cv2.GaussianBlur(I,(0,0),v.get('mo',2));
        if 'zmax' in v:I=I*(z<v['zmax'])
        D=D*(1-I[...,None])+np.array(v['m'],float)*I[...,None]
O=np.where(a2[...,None],np.clip(D*sang[...,None],0,255),200).astype(np.uint8)[:,::-1]          # lật: nhìn từ sau
np.savez(ra+'.npz',z=z,a=a2);Image.fromarray(O).save(ra+'.png')
G=O.copy()
for x in range(0,W,50):cv2.line(G,(W-1-x,0),(W-1-x,H),(0,0,0) if x%100==0 else (120,120,120),1);x%100==0 and cv2.putText(G,str(x),(W-1-x,14),0,.45,(0,0,255),1)
for y in range(0,H,50):cv2.line(G,(0,y),(W,y),(0,0,0) if y%100==0 else (120,120,120),1);y%100==0 and cv2.putText(G,str(y),(2,y),0,.45,(0,0,255),1)
Image.fromarray(G[60:1180,230:760]).resize((1060,2240)).crop((0,0,1060,1500)).save(ra+'-luoi.png')
