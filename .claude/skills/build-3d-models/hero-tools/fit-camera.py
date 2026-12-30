"""Đo khối TripoSG khớp ảnh mẫu tới đâu khi nhìn thẳng (chiếu song song, có thể kèm phối cảnh). fit-camera.py KHOI.glb ANH.png RA.png"""
import sys,numpy as np,cv2,trimesh
from PIL import Image
from scipy.optimize import minimize
m=trimesh.load(sys.argv[1],force='mesh',process=False);V=np.array(m.vertices);F=np.array(m.faces);im=Image.open(sys.argv[2]).convert('RGBA');A=np.array(im);S=.5;H,W=int(im.height*S),int(im.width*S)
M=cv2.resize(A[...,3],(W,H),interpolation=cv2.INTER_AREA)>127;fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);
r=np.random.default_rng(0);y,x=np.where(M);b=(x.min(),x.max(),y.min(),y.max())
def chieu(p,V):
    s,tx,ty,k,ry=p;c,sn=np.cos(ry),np.sin(ry);X=V[:,0]*c+V[:,2]*sn;Z=-V[:,0]*sn+V[:,2]*c;g=1/(1-k*Z);return np.stack([tx+s*X*g,ty-s*V[:,1]*g],1)
def mask(p):
    q=chieu(p,V);I=np.zeros((H,W),np.uint8);t=np.round(q[F]*4).astype(np.int32)
    for i in range(0,len(t),200000):
        for f in t[i:i+200000:1]:cv2.fillConvexPoly(I,f,1,shift=2)
    return I>0
def mau(p): # nhanh: vẽ điểm dày rồi bịt lỗ
    q=np.round(chieu(p,V)).astype(int);o=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H);I=np.zeros((H,W),np.uint8);I[q[o,1],q[o,0]]=1;return cv2.morphologyEx(I,cv2.MORPH_CLOSE,np.ones((3,3)))>0
iou=lambda a:(a&M).sum()/(a|M).sum()
s=(b[3]-b[2])/(V[:,1].max()-V[:,1].min());p=np.array([s,(b[0]+b[1])/2-s*(V[:,0].max()+V[:,0].min())/2,(b[2]+b[3])/2+s*(V[:,1].max()+V[:,1].min())/2,0.,0.])
print('ban đầu',round(iou(mau(p)),4));best=None
for k in(0.,.15,.3):
    q=p.copy();q[3]=k;D=np.array([s*.02,4,4,.05,.03]);R=minimize(lambda u:-iou(mau(q+u*D)),np.zeros(5),method='Nelder-Mead',options=dict(maxiter=160,initial_simplex=np.r_[np.zeros((1,5)),np.eye(5)]))
    if best is None or R.fun<best[0]:best=(R.fun,q+R.x*D)
p=best[1];print('sau khi khớp',round(-best[0],4),'phối cảnh',p[3].round(3),'xoay',np.degrees(p[4]).round(2));np.save(sys.argv[3]+'.npy',np.r_[p[:3]/S,p[3:]])
a=mau(p);o=cv2.resize(A[...,:3],(W,H)).copy();o[~M]=200;o[a&~M]=(0,120,255);o[M&~a]=(0,255,0);Image.fromarray(o).save(sys.argv[3])
