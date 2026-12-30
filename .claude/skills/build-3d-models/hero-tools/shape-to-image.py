"""Nắn khối TripoSG theo ảnh mẫu. shape-to-image.py KHOI.glb ANH.png KHOP.npy MAT.npz RA.glb  (MAT đo trên ảnh cắt [455,80] phóng 4 lần)"""
import sys,json,numpy as np,cv2,trimesh
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import LinearNDInterpolator
from scipy.sparse import coo_matrix,diags
kh,anh,pn,mt,ra=sys.argv[1:6];ox,oy,oz=map(float,(sys.argv[6] if len(sys.argv)>6 else '455,80,4').split(','))
m=trimesh.load(kh,force='mesh',process=False);cc=trimesh.graph.connected_component_labels(m.edges_unique,node_count=len(m.vertices));b=np.bincount(cc);giu=b[cc]>len(cc)*.004
m.update_faces(giu[m.faces].all(1));m.remove_unreferenced_vertices();V=np.array(m.vertices);F=np.array(m.faces);print('mảnh vụn bỏ',(~giu).sum())
s,tx,ty,k,ry=np.load(pn);c,sn=np.cos(ry),np.sin(ry);V=np.c_[V[:,0]*c+V[:,2]*sn,V[:,1],-V[:,0]*sn+V[:,2]*c]
A=np.array(Image.open(anh).convert('RGBA'));H,W=A.shape[:2];M=A[...,3]>127
def chieu(V):g=1/(1-k*V[:,2]);return np.stack([tx+s*V[:,0]*g,ty-s*V[:,1]*g],1),s*g
def mask(q):
    I=np.zeros((H,W),np.uint8);r=np.round(q).astype(int);o=(r[:,0]>=0)&(r[:,0]<W)&(r[:,1]>=0)&(r[:,1]<H);I[r[o,1],r[o,0]]=1;return cv2.morphologyEx(I,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))>0
iou=lambda a:(a&M).sum()/(a|M).sum()
sd=lambda a:np.clip(nd.distance_transform_edt(a)-nd.distance_transform_edt(~a),-40,40).astype(np.float32)
q,_=chieu(V);print('trùng viền trước',round(iou(mask(q)),4));T=sd(M);tong=np.zeros_like(q)
gy,gx=np.gradient(cv2.GaussianBlur(T,(0,0),1.5))
for it in range(40):
    a=mask(q);S=sd(a);d=S-T                      # >0: khối thừa ra ngoài ảnh
    sy,sx=np.gradient(cv2.GaussianBlur(S,(0,0),1.5));nx,ny=(sx+gx)/2,(sy+gy)/2;L=np.maximum(np.hypot(nx,ny),.3)
    w=((np.abs(S)<14)|(np.abs(T)<14)).astype(np.float32);sg=26 if it<15 else 14 if it<30 else 8
    f=lambda n:cv2.GaussianBlur((d*n/L*w).astype(np.float32),(0,0),sg)/(cv2.GaussianBlur(w,(0,0),sg)+.08)
    u=np.stack([f(nx),f(ny)],-1)*.5;du=np.stack([nd.map_coordinates(u[...,i],[q[:,1],q[:,0]],order=1,mode='nearest') for i in(0,1)],1);q=q+du;tong+=du
print('trùng viền sau',round(iou(mask(q)),4),'dời xa nhất px',np.abs(tong).max().round(1))
g=chieu(V)[1];V[:,0]+=tong[:,0]/g;V[:,1]-=tong[:,1]/g
# --- khuôn mặt
z=np.load(mt);P=z['p'].copy();P[:,0]=P[:,0]/oz+ox;P[:,1]=P[:,1]/oz+oy;P[:,2]=-P[:,2]/oz/s
OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
q,_=chieu(V);G=4;zb=np.full((H*1,W*1),-9.,np.float32);r=np.round(q).astype(int);np.maximum.at(zb,(r[:,1],r[:,0]),V[:,2].astype(np.float32));zb=nd.maximum_filter(zb,5)
ov=P[OV,:2];I=np.zeros((H*G,W*G),np.uint8);cv2.fillPoly(I,[np.round(ov*G).astype(np.int32)],1);D=nd.distance_transform_edt(I)/G;Dm=nd.map_coordinates(D,[q[:,1]*G,q[:,0]*G],order=1)
nz=np.array(trimesh.Trimesh(V,F,process=False).vertex_normals)[:,2];tr=(Dm>0)&(V[:,2]>zb[r[:,1],r[:,0]]-.075)&(nz>-.15);trong=ov.mean(0)+(ov-ov.mean(0))*.86;zo=nd.map_coordinates(zb,[trong[:,1],trong[:,0]],order=1);ok=zo>-1
zl=LinearNDInterpolator(P[:,:2],P[:,2]);zt=zl(trong);ok&=np.isfinite(zt);B=np.c_[np.ones(ok.sum()),(trong[ok]-ov.mean(0))/40];e=(zo-zt)[ok];x=np.linalg.lstsq(B,e,rcond=None)[0]
for _ in range(10):w=1/(np.abs(e-B@x)+.004);x=np.linalg.lstsq(B*w[:,None]**.5,e*w**.5,rcond=None)[0]
x[1:]=np.clip(x[1:],-.045,.045);print('mặt: điểm lưới',tr.sum(),'lệch sâu',x.round(4))
i=np.flatnonzero(tr)
yy,xx=np.mgrid[int(P[:,1].min())-2:int(P[:,1].max())+3:.25,int(P[:,0].min())-2:int(P[:,0].max())+3:.25];Zg=zl(np.stack([xx,yy],-1));lo=~np.isfinite(Zg);ii=nd.distance_transform_edt(lo,return_distances=False,return_indices=True);Zg=cv2.GaussianBlur(Zg[ii[0],ii[1]].astype(np.float32),(0,0),3.5)
Z=nd.map_coordinates(Zg,[(q[i,1]-yy[0,0])*4,(q[i,0]-xx[0,0])*4],order=1,mode='nearest')+np.c_[np.ones(len(i)),(q[i]-ov.mean(0))/40]@x;w=np.clip(Dm[i]/11,0,1);w=w*w*(3-2*w);f=np.isfinite(Z);V[i[f],2]+=(Z-V[i,2])[f]*w[f]
# --- chỗ sửa riêng: ép bớt phần chĩa ra trước, làm mượt chỗ gồ (điểm ảnh của ảnh mẫu)
E=m.edges_unique;n=len(V);K=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();dg=np.maximum(K.sum(1).A1 if hasattr(K.sum(1),'A1') else np.asarray(K.sum(1)).ravel(),1)
def muot(w,it):
    w=w[:,None]
    for j in range(it):V[:]+= (K@V/dg[:,None]-V)*w*(.6 if j%2==0 else -.55)
def muotz(w,it):
    for j in range(it):V[:,2]+=(K@V[:,2]/dg-V[:,2])*w*.6
SUA=json.load(open(sys.argv[7])) if len(sys.argv)>7 else {}
mem=lambda c,r:np.clip(1.6-np.hypot((q[:,0]-c[0])/r[0],(q[:,1]-c[1])/r[1])*1.6,0,1)
truoc=V[:,2]>zb[r[:,1],r[:,0]]-.05
for c0 in SUA.get('ep',[]):   # {x,y,rx,ry,z0,k}
    w=np.clip(mem((c0['x'],c0['y']),(c0['rx'],c0['ry']))*2,0,1);g0=V[:,2]>c0['z0'];V[g0,2]=(V[:,2]*(1-w)+(c0['z0']+(V[:,2]-c0['z0'])*c0['k'])*w)[g0]
for c0 in SUA.get('muot',[]):w=mem((c0['x'],c0['y']),(c0['rx'],c0['ry']))*(V[:,2]>c0.get('z',-9));muotz(w,c0['n'])
vien=(np.abs(Dm-2.5)<4.5)&(Dm>0)|((nd.map_coordinates(nd.distance_transform_edt(1-I)/G,[q[:,1]*G,q[:,0]*G],order=1)<5)&(Dm<=0));muotz((vien&truoc).astype(float),60);muot(((Dm>-1)&(Dm<30)&truoc&(nd.map_coordinates(nd.distance_transform_edt(1-I)/G,[q[:,1]*G,q[:,0]*G],order=1)<4))*1.,8)
m=trimesh.Trimesh(V,F,process=False);m.export(ra);np.savez(ra[:-4]+'.npz',P=P,k=[s,tx,ty,k],x=x)
