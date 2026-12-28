"""Phủ màu: mặt trước lấy từ ảnh mẫu, mặt lưng từ hình vẽ lại, chiếu đúng góc máy đã chụp khối (render-back.py). Dùng: bake-texture.py TÊN..."""
import sys,shutil,os,numpy as np,cv2,trimesh
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage as nd
def smp(im,p): return cv2.remap(im,p[:,0].astype(np.float32).reshape(-1,1024),p[:,1].astype(np.float32).reshape(-1,1024),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(len(p),-1)
def lan(rgb,m):
    i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);return rgb[i[0],i[1]]
def thay(p,dep,W,H):
    g=2;w,h=W//g,H//g;ix=np.clip((p/g).astype(int),0,[w-1,h-1]);z=np.full(w*h,9e9);np.minimum.at(z,ix[:,1]*w+ix[:,0],dep);z=z.reshape(h,w)
    zn=nd.minimum_filter(z,3);return dep<zn[ix[:,1],ix[:,0]]+.03
BH={'trung-trac':1.38}
DA={'lac-long-quan':1.55,'son-tinh':1.3,'thanh-giong':1.12,'au-co':1.2}   # da ở lưng vẽ tối hơn mặt trước: nâng sáng
for k in sys.argv[1:]:
    z=np.load(f'm-{k}/work.npz');tx,pos,nrm,pf=z['tx'],z['pos'],z['nrm'],z['pf'];n0=len(pos);du=-n0%1024
    P=np.r_[pos,pos[:du]];Q=np.r_[nrm,nrm[:du]];pf=np.r_[pf,pf[:du]]
    ref=np.array(Image.open(f'm-{k}/reference.png'));N=ref.shape[0];mf=cv2.erode((ref[...,3]>200).astype(np.uint8),np.ones((19,19)))>0
    # ảnh mẫu có vệt sáng viền: bỏ các điểm quá sáng và nhạt màu nằm sát mép
    r3=ref[...,:3].astype(int);gan=cv2.erode((ref[...,3]>200).astype(np.uint8),np.ones((45,45)))==0;mf&=~(gan&(r3.min(2)>150))
    F=lan(ref[...,:3],mf);cf=smp(F,pf*N);vf=thay(pf*N,P[:,1],N,N)
    kh=np.array(Image.open(f'lung/{k}-khoi.png'));ve=np.array(Image.open(f'lung/{k}_sua.png' if os.path.exists(f'lung/{k}_sua.png') else f'lung/{k}_s7.png').convert('RGB').resize((832,1216)))
    lo,hi=pos[:,2].min(),pos[:,2].max();q=(hi-lo)/1.1755;f=608/(np.tan(np.radians(20))*.9);d=1.9*q-P[:,1]
    pb=np.stack([416-f*P[:,0]/d,608-f*(P[:,2]-(lo+hi)/2)/d],1)
    a=kh[...,3]>127;ii=np.clip(pb.astype(int),0,[831,1215]);print(k,'điểm rơi trong khối',round(float(a[ii[:,1],ii[:,0]].mean()),4),end=' ')
    bg=np.median(ve[:60].reshape(-1,3),0);nen=np.abs(ve.astype(int)-bg).max(2)<16;nen=nd.binary_opening(nen,iterations=2)
    l,n=nd.label(nen);bien=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]);sz=np.bincount(l.ravel());nen=np.isin(l,[b for b in range(1,n+1) if b in bien or sz[b]>250])
    mb=cv2.erode((a&~nen).astype(np.uint8),np.ones((7,7)))>0
    hs=cv2.cvtColor(ve.astype(np.float32)/255,cv2.COLOR_RGB2HSV);hs[...,1]=np.clip(hs[...,1]*BH.get(k,1.12),0,1);v=hs[...,2];hs[...,2]=np.clip(v+.35*v*(1-v)*(v-.35)*2,0,1)   # hình vẽ lại hơi xỉn so với ảnh mẫu
    da=cv2.GaussianBlur(((hs[...,0]>5)&(hs[...,0]<34)&(hs[...,1]>.2)&(hs[...,1]<.72)).astype(np.float32),(0,0),3);hs[...,2]=hs[...,2]*(1-da)+hs[...,2]**(1/DA.get(k,1))*da
    ve=(cv2.cvtColor(hs,cv2.COLOR_HSV2RGB)*255).astype(np.uint8)
    B=lan(ve,mb);cb=smp(B,pb);vb=thay(pb,d,832,1216)
    s=np.clip((-Q[:,1]+.22)/.3,0,1);s=s*s*(3-2*s);wf=s*vf;wb=(1-s)*vb;w=wf+wb
    c=(cf*wf[:,None]+cb*wb[:,None])/np.maximum(w,1e-6)[:,None]
    co=w>.55;X=np.c_[P,Q*.12];g=np.flatnonzero(co);g=g[np.random.default_rng(0).permutation(len(g))[:120000]]
    t=np.flatnonzero(~co);dd,j=cKDTree(X[g]).query(X[t],k=8,workers=8);u=1/(dd+.004)**2;u/=u.sum(1,keepdims=True)
    c[t]=(c[g][j]*u[...,None]).sum(1);print('phải lấy màu bên cạnh',round(len(t)/len(P),3))
    T=np.zeros((*tx.shape,3),np.uint8);T[tx]=c[:n0].clip(0,255).astype(np.uint8);T=lan(T,tx)
    m=trimesh.load(f'm-{k}/model.glb',force='mesh',process=False);V=np.array(m.vertices);E=np.array(m.faces)
    _,r=np.unique(np.round(V,5),axis=0,return_inverse=True);r=r.ravel();nv=r.max()+1;U=np.zeros((nv,3));U[r]=V;e=r[E]
    fn=np.cross(U[e[:,1]]-U[e[:,0]],U[e[:,2]]-U[e[:,0]]);vn=np.zeros((nv,3));[np.add.at(vn,e[:,i],fn) for i in range(3)];vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12
    ed=np.unique(np.sort(np.r_[e[:,:2],e[:,1:],e[:,[2,0]]],1),axis=0);dg=np.bincount(ed.ravel(),minlength=nv)[:,None]
    be=np.clip((-vn[:,2]+.1)/.4,0,1)[:,None]                      # glTF: lưng quay về -z; làm mượt chỗ lồi lõm mà máy đoán ra
    for it in range(14):
        L=np.zeros((nv,3));np.add.at(L,ed[:,0],U[ed[:,1]]);np.add.at(L,ed[:,1],U[ed[:,0]]);U+=(L/dg-U)*be*(.55 if it%2==0 else -.5)
    os.makedirs(f'n-{k}',exist_ok=True);mat=trimesh.visual.material.PBRMaterial(baseColorTexture=Image.fromarray(T),metallicFactor=0.,roughnessFactor=.9)
    uv=m.visual.uv;trimesh.Trimesh(U[r],E,process=False,visual=trimesh.visual.TextureVisuals(uv=uv,material=mat)).export(f'n-{k}/model.glb');shutil.copy(f'm-{k}/joints.json',f'n-{k}/')
