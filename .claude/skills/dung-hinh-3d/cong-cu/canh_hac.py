# canh_hac.py : khối hạc mất lông cánh mỏng -> bỏ cánh cũ, dựng cánh mới dày vài mm từ đường viền trong ảnh; ghi lại khoi/hac.glb (bản gốc: khoi/hac-goc.glb)
import os,shutil,json,numpy as np,trimesh
from PIL import Image
from scipy import ndimage as nd
from skimage import measure
if not os.path.exists('khoi/hac-goc.glb'):shutil.copy('khoi/hac.glb','khoi/hac-goc.glb')
m=trimesh.load('khoi/hac-goc.glb',force='mesh');V=np.array(m.vertices);k_=V[:,1]<-.2;V[k_,2]=np.minimum(V[k_,2],.12-(-.2-V[k_,1])*.75);m.vertices=V;A=np.array(Image.open('khoi/hac.png').convert('RGBA'))[...,3]>110
y,x=np.where(A);bx=[x.min(),x.max(),y.min(),y.max()];s=(bx[1]-bx[0])/np.ptp(V[:,0]);tx=(bx[0]+bx[1])/2-s*(V[:,0].max()+V[:,0].min())/2;ty=(bx[2]+bx[3])/2+s*(V[:,1].max()+V[:,1].min())/2
q=[float(v) for v in(s,tx,ty,0,0,0)];print('q',q,'dọc',s*np.ptp(V[:,1]),bx[3]-bx[2])
canh=lambda X,Y:(np.abs(X)>.33)&~((Y<-.27)&(np.abs(X)<.36))&(Y<.36+np.abs(X)*.5)
c=m.triangles_center;b=trimesh.Trimesh(V,m.faces[~canh(c[:,0],c[:,1])],process=True);b=max(b.split(only_watertight=False),key=lambda k:len(k.faces)) if False else b
b=trimesh.util.concatenate([k for k in b.split(only_watertight=False) if len(k.faces)>150])
H,W=A.shape;gx=(np.arange(W)-tx)/s;gy=(ty-np.arange(H))/s;X,Y=np.meshgrid(gx,gy)
M=nd.binary_opening(A,iterations=1)&(np.abs(X)>.075)&~((Y<-.27)&(np.abs(X)<.36))&(Y<.36+np.abs(X)*.5)
l,n=nd.label(M);sz=nd.sum(M,l,range(1,n+1));M=np.isin(l,1+np.where(sz>400)[0])
d=nd.distance_transform_edt(M)-nd.distance_transform_edt(~M);d=nd.gaussian_filter(d,.7)/s;th=.0025+.006*np.clip(1-np.abs(X)/.95,0,1)
z=np.linspace(-.012,.012,9);f=np.minimum(d[...,None],th[...,None]-np.abs(z)[None,None]);f[0]=f[-1]=-1;f[:,0]=f[:,-1]=-1
v,F,_,_=measure.marching_cubes(f,0);w=np.stack([(v[:,1]-tx)/s,(ty-v[:,0])/s,-.012+v[:,2]*.003],1);k=trimesh.Trimesh(w,F);k.fix_normals()
o=trimesh.util.concatenate([b,k]);o.export('khoi/hac.glb');print(len(b.faces),len(k.faces),o.bounds)
C=json.load(open('cau-hinh.json',encoding='utf8'));C["hac"].update(q=[a*600/max(H,W) for a in q[:3]]+[0,0,0],uon=dict(x=.25,keo=1.05,goc=48,day=0,rong=.36));json.dump(C,open('cau-hinh.json','w'),ensure_ascii=False,indent=0)
