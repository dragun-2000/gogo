"""Phủ màu: phu2.py LUOI.glb NAN.glb ANH.png LUNG_VE.png LUNG0.npz RA_THU_MUC [CAO=1.72] [N=2048]"""
import sys,os,json,numpy as np,cv2,trimesh
from PIL import Image,ImageFilter
from scipy import ndimage as nd
from scipy.spatial import cKDTree
lw,nn,anh,ve,l0,ra=sys.argv[1:7];cao=float(sys.argv[7]) if len(sys.argv)>7 else 1.72;N=4096;os.makedirs(ra,exist_ok=True)
s,tx,ty,k=np.load(nn[:-4]+'.npz')['k'];g=trimesh.load(lw,force='mesh',process=False);V,F,U=np.array(g.vertices),np.array(g.faces),np.array(g.visual.uv)
_,r=np.unique(np.round(V,5),axis=0,return_inverse=True);r=r.ravel();fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);vn=np.zeros((r.max()+1,3));[np.add.at(vn,r[F[:,i]],fn) for i in range(3)];vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12;NV=vn[r]
ch=lambda V:np.stack([tx+s*V[:,0]/(1-k*V[:,2]),ty-s*V[:,1]/(1-k*V[:,2])],1)
# mỗi điểm ảnh màu -> vị trí, hướng trên khối
Pm=np.zeros((N,N,3),np.float32);Nm=Pm.copy();T=np.zeros((N,N),bool);uv=np.c_[U[:,0]*N-.5,(1-U[:,1])*N-.5]
for f in F:
    a,b,c=uv[f];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1;x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+2;x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,N),min(y1,N)
    d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9:continue
    X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;o=(u>-.02)&(v>-.02)&(u+v<1.02)
    w=np.stack([1-u-v,u,v],-1)[o];Pm[Y[o],X[o]]=w@V[f];Nm[Y[o],X[o]]=w@NV[f];T[Y[o],X[o]]=True
P,Q=Pm[T],Nm[T];Q/=np.linalg.norm(Q,axis=1,keepdims=True)+1e-9;p=ch(P);print('điểm màu',len(P))
im=Image.open(anh).convert('RGBA');A=np.array(im);H,W=A.shape[:2];hs=trimesh.load(nn,force='mesh',process=False);hv=np.array(hs.vertices);hq=np.round(ch(np.r_[hv,hv[hs.faces].mean(1)])).astype(int);hz=np.r_[hv[:,2],hv[hs.faces][:,:,2].mean(1)]
zf=np.full((H,W),-9.);np.maximum.at(zf,(hq[:,1],hq[:,0]),hz);zf=nd.maximum_filter(zf,3);zb=np.full((H,W),9.);np.minimum.at(zb,(hq[:,1],hq[:,0]),hz);zb=nd.minimum_filter(zb,3)
def smp(I,p):
    n=len(p);e=-n%1024;q=np.r_[p,p[:e]].astype(np.float32);return cv2.remap(I,q[:,0].reshape(-1,1024),q[:,1].reshape(-1,1024),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(len(q),-1)[:n].astype(float)
def lan(C,m):i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);return C[i[0],i[1]]
al=A[...,3]>200;mf=cv2.erode(al.astype(np.uint8),np.ones((5,5)))>0;C=A[...,:3].astype(int);gan=cv2.erode(al.astype(np.uint8),np.ones((17,17)))==0;mf&=~(gan&(C.min(2)>(140 if os.environ.get('VIEN')!='1' else 105)));mf&=cv2.erode(al.astype(np.uint8),np.ones((9,9)))>0 if os.environ.get('VIEN')=='1' else True   # bỏ vệt sáng viền của ảnh mẫu
Fr=lan(A[...,:3],mf);Fr=np.array(Image.fromarray(Fr).filter(ImageFilter.UnsharpMask(2.2,35 if os.environ.get('VIEN')=='1' else 70,2)))
B0=np.array(Image.open(ve).convert('RGB').resize((848,1240),Image.LANCZOS))[:,::-1];B=np.full((H,W,3),200,np.uint8);B[:,130:978]=B0;a=np.load(l0)['a']
bg=np.median(B0[:60].reshape(-1,3),0);nen=np.abs(B.astype(int)-bg).max(2)<18;nen=nd.binary_opening(nen,iterations=2);l,n=nd.label(nen);sz=np.bincount(l.ravel());nen=np.isin(l,np.flatnonzero(sz>250)[1:] if sz[0]>250 else np.flatnonzero(sz>250));mb=cv2.erode((a&~nen).astype(np.uint8),np.ones((7,7)))>0;Bk=lan(B,mb);n4=np.array(Image.open('net4.png').convert('RGB')).astype(np.float32);m4=cv2.GaussianBlur(cv2.resize(mf.astype(np.float32),None,fx=4,fy=4),(0,0),1.5)[...,None];m4=np.clip(m4*2-1,0,1);Fr4=cv2.resize(Fr.astype(np.float32),None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)*(1-m4)+n4*m4
# mặt bên: màu lấy sâu trong ảnh, vì mép ảnh mẫu có ánh sáng viền
def trongsau(C0,m,d0,d1):
    D=nd.distance_transform_edt(m);R=C0.astype(np.float32);
    lum=cv2.GaussianBlur(R,(0,0),1).min(2)
    ok=D>d1;ii=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);S=R[ii[0],ii[1]];gan=np.hypot(ii[0]-np.arange(H)[:,None],ii[1]-np.arange(W)[None])<d1*2.2
    ok2=D>d0;jj=nd.distance_transform_edt(~ok2,return_distances=False,return_indices=True);S2=R[jj[0],jj[1]];S=np.where(gan[...,None],S,S2);S=np.where((D>d1)[...,None],R,S)
    return cv2.GaussianBlur(S,(0,0),2.5)
V1=os.environ.get('VIEN')=='1'
if V1:                                                            # bỏ vệt sáng viền nằm trong thân (đùi, má) trước khi lấy màu cho mặt bên
    lm=Fr.astype(np.float32).min(2);nn_=cv2.medianBlur(Fr.astype(np.uint8),31).astype(np.float32).min(2);sg=cv2.dilate(((lm>nn_+32)&(lm>95)).astype(np.uint8),np.ones((5,5)))>0;Fd=lan(Fr,al&~sg)
if os.environ.get('VIEN')=='2':                                     # áo giáp nhiều viền vàng: chỉ bỏ vệt gần trắng, và chỉ ở mặt bên
    lm=Fr.astype(np.float32).min(2);nn_=cv2.medianBlur(Fr.astype(np.uint8),31).astype(np.float32).min(2);sg=cv2.dilate(((lm>nn_+35)&(lm>125)).astype(np.uint8),np.ones((5,5)))>0;Fd=lan(Fr,al&~sg);V1=True
Fs=trongsau(Fd if V1 else A[...,:3],al,5,13);Bs=trongsau(Bk,mb,3,10)
# cân màu lưng theo mặt trước: so phần cánh tay, váy, ủng
i=np.clip(np.round(p).astype(int),0,[W-1,H-1]);vf=P[:,2]>zf[i[:,1],i[:,0]]-.04;vb=P[:,2]<zb[i[:,1],i[:,0]]+.04
cf,cb=smp(Fr4,p*4+1.5),smp(Bk,p);e=np.clip((Q[:,2]-(.5 if os.environ.get('VIEN')=='1' else .3))/.3,0,1)[:,None];mat_=np.clip((p[:,0]-583)/5,0,1)*np.clip((663-p[:,0])/4,0,1)*np.clip((p[:,1]-188)/5,0,1)*np.clip((284-p[:,1])/8,0,1)*np.clip((P[:,2]-.0)/.02,0,1)*np.clip((Q[:,2]+.02)/.15,0,1)*vf;e=np.maximum(e,mat_[:,None]);cf=cf*e+smp(Fs,p)*(1-e);e=np.clip((-Q[:,2]-.3)/.3,0,1)[:,None];cb=cb*e+smp(Bs,p)*(1-e);wf=np.clip((Q[:,2]+.05)/.35,0,1)*vf;wb=np.clip((-Q[:,2]+.05)/.35,0,1)*vb;w=wf+wb;c=(cf*wf[:,None]+cb*wb[:,None])/np.maximum(w,1e-6)[:,None]
wn=np.zeros(len(P));BEN=os.environ.get('BEN')
if BEN and os.path.exists(BEN+'-ben.npz'):                      # hai bên hông: tranh vẽ riêng nhìn từ hai phía
    z=np.load(BEN+'-ben.npz');kk=cao/np.ptp(V[:,1]);O=(P-[0,V[:,1].min(),0])*kk
    for ten,sx in(('p',-1),('t',1)):
        if not os.path.exists(f'{BEN}-{ten}_s7.png'):continue
        Gy=np.array(Image.open(f'{BEN}-{ten}.png').convert('RGB')).astype(np.float32);S=np.array(Image.open(f'{BEN}-{ten}_s7.png').convert('RGB').resize((848,1240),Image.LANCZOS));zz=z['z'+ten];m=zz>-8
        bg=np.median(S[:40].reshape(-1,3),0);ro=nd.binary_opening(np.abs(S.astype(int)-bg).max(2)<16,iterations=2);l,n_=nd.label(ro);q=np.bincount(l.ravel());ro=np.isin(l,[i for i in range(1,n_+1) if q[i]>250]);m1=cv2.erode((m&~ro).astype(np.uint8),np.ones((7,7)))>0
        S=lan(S,m1).astype(np.float32);mf_=m1.astype(np.float32);mo=lambda I:cv2.GaussianBlur(I*mf_[...,None],(0,0),28)/np.maximum(cv2.GaussianBlur(mf_,(0,0),28),1e-3)[...,None]
        S=np.clip(S+(mo(Gy)-mo(S))*.55,0,255);S=lan(S,m1)          # giữ màu chung của nhân vật, lấy chi tiết của tranh
        q=np.stack([424-sx*(O[:,2]-z['z0'])*z['k'],1240-70-(O[:,1]-z['y0'])*z['k']],1);i=np.clip(np.round(q).astype(int),0,[847,1239]);v_=np.abs(O[:,0]*sx-zz[i[:,1],i[:,0]])<.03
        ws=np.clip((Q[:,0]*sx-float(os.environ.get('BENTU','.5')))/.25,0,1)*v_;ws=ws*ws*(3-2*ws)*(1-mat_);c=c*(1-ws[:,None])+smp(S,q)*ws[:,None];wn=np.maximum(wn,ws)
    if os.path.exists(BEN+'-k_s7.png'):                          # mặt ngoài khiên: tranh riêng
        z=np.load(BEN+'-khien.npz');S=np.array(Image.open(BEN+'-k_s7.png').convert('RGB').resize((848,1240),Image.LANCZOS));bg=np.median(S[:40].reshape(-1,3),0);m=(z['z']>-8)&(np.abs(S.astype(int)-bg).max(2)>=16);S=lan(S,cv2.erode(m.astype(np.uint8),np.ones((7,7)))>0)
        q=np.stack([424-(O[:,2]-z['c'][2])*z['k'],620-(O[:,1]-z['c'][1])*z['k']],1);gan_=cKDTree(z['V']).query(O,workers=8)[0]<.03;i=np.clip(np.round(q).astype(int),0,[847,1239]);tr_=(O[:,0]>z['V'][:,0].min()-.005)
        ws=np.clip((Q[:,0]+.1)/.3,0,1)*gan_*tr_*(np.abs(O[:,0]-z['z'][i[:,1],i[:,0]])<.05);c=c*(1-ws[:,None])+smp(S,q)*ws[:,None];wn=np.maximum(wn,ws)
    print('hông phủ',round(float((wn>.5).mean()),3))
co=(w>.35)|(wn>.4);K=np.c_[P,Q*.05];h=np.flatnonzero(co);h=h[np.random.default_rng(0).permutation(len(h))[:260000]];t=np.flatnonzero(~co);dd,j=cKDTree(K[h]).query(K[t],k=8,workers=8);u=1/(dd+.003)**2;u/=u.sum(1,keepdims=True);c[t]=(c[h][j]*u[...,None]).sum(1);print('phải mượn màu bên cạnh',round(len(t)/len(P),3))
if len(sys.argv)>8:                                            # tô theo vùng không gian: x,y điểm ảnh, z chiều sâu
    for v in json.load(open(sys.argv[8])):
        m1=lambda a,lo,hi,w:np.clip((a-lo)/w+.5,0,1)*np.clip((hi-a)/w+.5,0,1)
        w=(1-wn*(0 if v.get('ca') else 1))*m1(p[:,0],*v['x'],3)*m1(p[:,1],*v['y'],5)*m1(P[:,2],*v['z'],.012)*(np.clip((np.abs(Q[:,0])-v['ben'])/v.get('mo',.2),0,1) if 'ben' in v else 1.);soi=1+.22*np.sin(p[:,0]*1.9+P[:,2]*330)*np.clip(1,0,1) if v.get('toc') else 1.
        lam=.75+.45*np.clip(Q[:,1]*.5+np.abs(Q[:,0])*.4,0,1);c=c*(1-w[:,None])+np.array(v['m'],float)*(lam*soi)[:,None]*w[:,None]
ma_=np.clip((p[:,0]-644)/6,0,1)*np.clip((672-p[:,0])/4,0,1)*np.clip((p[:,1]-216)/10,0,1)*np.clip((288-p[:,1])/8,0,1)*np.clip((P[:,2]+.03)/.02,0,1)*np.maximum(np.clip((c.min(1)-105)/45,0,1),np.clip((60-np.ptp(c,axis=1))/25,0,1)*np.clip((c.max(1)-55)/30,0,1));ma_=ma_[:,None];c=c*(1-ma_)+np.array([222,158,124.])*(.84+.18*np.clip(Q[:,2:3],0,1))*ma_
da_=(c[:,1]>85)&(c[:,1]<215)&(c[:,0]>c[:,1]+12)&(p[:,0]>440)&(p[:,0]<562)&(p[:,1]>585)&((p[:,1]<722)|((p[:,0]<542)&(p[:,1]<757)))&((wf<.75)|(c[:,1]-c[:,2]<62));c[da_]=np.array([160,27,33.])*(.72+.4*np.clip(Q[da_,2],0,1))[:,None];print('váy tô lại',da_.sum())
I=np.zeros((N,N,3),np.uint8);I[T]=c.clip(0,255).astype(np.uint8);I=lan(I,T);Image.fromarray(I).save(ra+'/mau.png')
kk=cao/np.ptp(V[:,1]);y0=V[:,1].min();O=np.c_[V[:,0],V[:,1]-y0,V[:,2]]*kk
trimesh.Trimesh(O,F,process=False,visual=trimesh.visual.TextureVisuals(uv=U,material=trimesh.visual.material.PBRMaterial(baseColorTexture=Image.fromarray(I),metallicFactor=0.,roughnessFactor=.85))).export(ra+'/model.glb')
json.dump(dict(k=kk,y0=float(y0),s=float(s),tx=float(tx),ty=float(ty),pc=float(k)),open(ra+'/khung.json','w'))
