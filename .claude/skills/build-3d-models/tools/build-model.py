"""Khối TripoSG + tranh -> lưới nhẹ, ảnh màu, xương. build-model.py TEN [mat=9000] [anh=768]
config.json[TEN]: {yaw: góc máy nhìn (độ) để khối trùng tranh, xuong: [[tên, cha, [x,y,z]]...], doi: 1 nếu hai bên giống nhau}
Trục ra: x tới trước, y lên, z phải; dài chuẩn hoá theo cfg.dai mét, chân chạm 0."""
import sys,json,os,numpy as np,cv2,trimesh,fast_simplification as fs,xatlas
from PIL import Image
from scipy import ndimage as nd
from scipy.optimize import minimize
from scipy.spatial import cKDTree
T=sys.argv[1];NM=int(sys.argv[2]) if len(sys.argv)>2 else 9000;N=int(sys.argv[3]) if len(sys.argv)>3 else 768
C=json.load(open('config.json',encoding='utf8')).get(T,{})
m=trimesh.load(f'khoi/{T}.glb',force='mesh',process=True)
p=m.split(only_watertight=False);p=sorted(p,key=lambda q:-len(q.faces));p=[q for q in p if len(q.faces)>.01*len(p[0].faces)];m=trimesh.util.concatenate(p)
V=np.array(m.vertices);F=np.array(m.faces);A=np.array(Image.open(f'khoi/{T}.png'));H,W=A.shape[:2];S=min(1,600/max(H,W));h,w=int(H*S),int(W*S);MK=cv2.resize(A[...,3],(w,h),interpolation=cv2.INTER_AREA)>127
def xoay(V,ry,rx):
    c,s=np.cos(ry),np.sin(ry);X=V[:,0]*c+V[:,2]*s;Z=-V[:,0]*s+V[:,2]*c;c,s=np.cos(rx),np.sin(rx);return np.stack([X,V[:,1]*c-Z*s,V[:,1]*s+Z*c],1)
def chieu(q,V):
    s,tx,ty,k,ry,rx=q;P=xoay(V,ry,rx);g=1/(1-k*P[:,2]);return np.stack([tx+s*P[:,0]*g,ty-s*P[:,1]*g],1),P[:,2]
rs=np.random.default_rng(0);tri=V[F];ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1);i=rs.choice(len(F),160000,p=ar/ar.sum());u=np.sort(rs.random((160000,2)),1);D=(tri[i]*np.stack([u[:,0],u[:,1]-u[:,0],1-u[:,1]],1)[...,None]).sum(1)
def mat(q):
    e=np.round(chieu(q,D)[0]).astype(int);o=(e>=0).all(1)&(e[:,0]<w)&(e[:,1]<h);I=np.zeros((h,w),np.uint8);I[e[o,1],e[o,0]]=1;return cv2.morphologyEx(I,cv2.MORPH_CLOSE,np.ones((5,5)))>0
iou=lambda a:(a&MK).sum()/max(1,(a|MK).sum())
y,x=np.where(MK);bx=(x.min(),x.max(),y.min(),y.max())
def dau(ry,rx=0.):
    P=xoay(D,ry,rx);s=((bx[1]-bx[0])/np.ptp(P[:,0])*(bx[3]-bx[2])/np.ptp(P[:,1]))**.5;return np.array([s,(bx[0]+bx[1])/2-s*(P[:,0].max()+P[:,0].min())/2,(bx[2]+bx[3])/2+s*(P[:,1].max()+P[:,1].min())/2,0,ry,rx])
if 'q' in C and not os.environ.get('LAI'):q=np.array(C['q'])
else:
    L=[]
    for d in range(0,360,15):
        for rx in ([0.] if not C.get('tren') else [0.,.5,1.,1.5,-.5,-1.,-1.5]):L.append((iou(mat(dau(np.radians(d),rx))),d,rx))
    L.sort(reverse=True);print('góc tốt',[(round(a,3),d,rx) for a,d,rx in L[:5]]);b=None
    for _,d,rx in L[:3]:
        q0=dau(np.radians(d),rx);K=np.array([q0[0]*.03,6,6,.08,.08,.06]);r=minimize(lambda u:-iou(mat(q0+u*K)),np.zeros(6),method='Nelder-Mead',options=dict(maxiter=260,initial_simplex=np.r_[np.zeros((1,6)),np.eye(6)]))
        if b is None or r.fun<b[0]:b=(r.fun,q0+r.x*K)
    q=b[1];print('khớp',round(-b[0],4),'q',[round(float(v),5) for v in q])
Q=q.copy();Q[:3]/=S
a=mat(q);o=cv2.resize(A[...,:3],(w,h)).copy();o[~MK]=220;o[a&~MK]=(0,120,255);o[MK&~a]=(0,255,0);Image.fromarray(o).save(f'khoi/{T}-khop.png')
if len(sys.argv)>4 and sys.argv[4]=='khop':sys.exit()
# ---- hệ trục game
R=np.array(C.get('truc',[[1,0,0],[0,1,0],[0,0,1]]),float) # hàng: hướng tới, lên, phải trong trục của khối
if 'chep' in C: # thay một chân bằng chân đối diện lật lại: [xoá: x0,x1,y0,y1], [lấy: x0,x1,y0,y1], dời x ; tính theo mét, xoá bên phải lấy bên trái
    xo,la,doi_=C['chep'];d=V@R.T;k0=C.get('dai',2.4)/np.ptp(d[:,0]);g0=np.array([(d[:,0].max()+d[:,0].min())/2,d[:,1].min(),C.get('tam',float((D@np.array(C['guong'])).mean()))]);d=(d-g0)*k0;tr=lambda b,s:(d[:,0]>b[0])&(d[:,0]<b[1])&(d[:,1]>b[2])&(d[:,1]<b[3])&(d[:,2]*s>0)
    a1=(tr(xo,1)|(d[:,0]>.8)&(d[:,1]<.8)&(d[:,1]<xo[3]))[F].any(1);b1=tr(la,-1)[F].all(1);Fb=F[b1][:,::-1];iv,Fb=np.unique(Fb,return_inverse=True);n_=d[iv]*[1,1,-1]+[doi_,0,0];V=np.r_[V,(n_/k0+g0)@R];F=np.r_[F[~a1],Fb.reshape(-1,3)+len(d)];tri=V[F];ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)
if 'canh' in C: # hai cánh: bỏ cánh phía xa (z<0), lật cánh phía ảnh chụp sang. canh: [x0,x1,y0,z0], mét
    cx0,cx1,cy,cz=C['canh'];R_=np.array(C.get('truc'),float);k0=C['dai']/np.ptp((V@R_.T)[:,0]);d=V@R_.T;g0=np.array([(d[:,0].max()+d[:,0].min())/2,d[:,1].min(),float((D@np.array(C['guong'])).mean())]);d=(d-g0)*k0;C['tam']=float(g0[2]);v_=lambda z:(d[:,0]>cx0)&(d[:,0]<cx1)&(d[:,1]>cy)&(d[:,2]*z>0)
    xa=(v_(-1)&(d[:,2]<-cz)|(d[:,0]>cx0)&(d[:,0]<cx1)&(d[:,1]>cy-.22)&(d[:,2]<-.5))[F].any(1);ga=(v_(1)&(d[:,2]>cz*.7))[F].all(1);iv,Fb=np.unique(F[ga][:,::-1],return_inverse=True);n_=d[iv]*[1,1,-1];V=np.r_[V,(n_/k0+g0)@R_];F=np.r_[F[~xa],Fb.reshape(-1,3)+len(d)];m_=trimesh.Trimesh(V,F,process=False);q_=[u for u in m_.split(only_watertight=False) if len(u.faces)>.012*len(F)];m_=trimesh.util.concatenate(q_);V,F=np.array(m_.vertices),np.array(m_.faces);tri=V[F];ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)
V2,F2=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=NM,agg=4);V2=V2.astype(float)
if C.get('min',1):
    g=trimesh.Trimesh(V2,F2,process=True);V2,F2=np.array(g.vertices),np.array(g.faces)
vm,I_,uv=xatlas.parametrize(V2.astype(np.float32),F2.astype(np.uint32));P2=V2[vm];nv=trimesh.Trimesh(V2,F2,process=False).vertex_normals[vm]
# ---- nướng ảnh màu
def raster(uv,F,n):
    pos=[];g=uv*[n,n]-.5
    fi=np.full((n,n),-1,np.int32)
    for k in range(len(F)):cv2.fillConvexPoly(fi,np.round(g[F[k]]*16).astype(np.int32),int(k),shift=4)
    y,x=np.where(fi>=0);f=F[fi[y,x]];a,b,c=g[f[:,0]],g[f[:,1]],g[f[:,2]];p=np.stack([x,y],1);d=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]);d=np.where(np.abs(d)<1e-9,1e-9,d)
    w1=((p[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(p[:,1]-a[:,1]))/d;w2=((b[:,0]-a[:,0])*(p[:,1]-a[:,1])-(p[:,0]-a[:,0])*(b[:,1]-a[:,1]))/d;W3=np.clip(np.stack([1-w1-w2,w1,w2],1),0,1);return y,x,f,W3/W3.sum(1,keepdims=True)
ty,tx,tf,tw=raster(uv,I_,N);TP=(P2[tf]*tw[...,None]).sum(1);TN=(nv[tf]*tw[...,None]).sum(1);TN/=np.linalg.norm(TN,axis=1,keepdims=True)+1e-9
def lan(I,M): # loang màu ra ngoài viền
    i=nd.distance_transform_edt(~M,return_distances=False,return_indices=True);return I[i[0],i[1]]
RGB=A[...,:3].astype(np.float32);Mt=A[...,3]>200;Mt=cv2.erode(Mt.astype(np.uint8),np.ones((5,5)))>0;RGB=lan(RGB,Mt)
def zmap(Q,V,H,W,k=.5):
    e,z=chieu(Q*np.array([k,k,k,1,1,1]),V);h,w=int(H*k)+2,int(W*k)+2;Z=np.full((h,w),-9.);x,y=np.round(e).astype(int).T;o=(x>=0)&(y>=0)&(x<w)&(y<h);np.maximum.at(Z,(y[o],x[o]),z[o]);return nd.maximum_filter(Z,3),k
D2=(tri[(j:=rs.choice(len(F),1500000,p=ar/ar.sum()))]*np.stack([(u:=np.sort(rs.random((1500000,2)),1))[:,0],u[:,1]-u[:,0],1-u[:,1]],1)[...,None]).sum(1)
smp=lambda I,e:np.stack([nd.map_coordinates(I[...,c],[e[:,1],e[:,0]],order=1,mode='nearest') for c in range(3)],1)
col=np.zeros((len(TP),3));ww=np.zeros(len(TP))
def phu(I,Q,TP,TN,uu=1.,mu=2.,V=D2,sai=.03):
    global col,ww
    H,W=I.shape[:2];e,z=chieu(Q,TP);Z,k=zmap(Q,V,H,W);i=np.clip(np.round(e*k).astype(int),0,[Z.shape[1]-1,Z.shape[0]-1]);thay=z>Z[i[:,1],i[:,0]]-sai;n=xoay(TN,Q[4],Q[5])[:,2];w_=np.clip((n-.12)/.6,0,1)**mu*thay*uu;col+=smp(I,e)*w_[:,None];ww+=w_
phu(RGB,Q,TP,TN)
thang=ww.copy();col0=col.copy()
G=np.array(C.get('guong',[0,0,0]),float) # pháp tuyến mặt đối xứng, trong trục khối
if G.any():
    c0=C.get('tam',float((D2@G).mean()));lat=lambda P:P-2*((P@G)-c0)[:,None]*G;phu(RGB,Q,lat(TP),TN-2*(TN@G)[:,None]*G,.9,sai=.14)
for v in C.get('them',[]): # góc vẽ thêm: tranh + phép chiếu đã lưu lúc chụp
    B=np.array(Image.open(v['anh']).convert('RGB')).astype(np.float32);mm=np.load(v['q']);Bm=cv2.resize(mm['m'].astype(np.uint8),(B.shape[1],B.shape[0]))>0;B=lan(B,cv2.erode(Bm.astype(np.uint8),np.ones((7,7)))>0);QQ=mm['q'].copy();QQ[:3]*=B.shape[1]/mm['m'].shape[1];phu(B,QQ,TP,TN,v.get('uu',2.),1.2)
co=ww>.06;col[co]/=ww[co][:,None];K=np.c_[TP,TN*.12];d,j=cKDTree(K[co]).query(K[~co],k=6,workers=4);v=1/(d+.004)**2;v/=v.sum(1,keepdims=True);col[~co]=(col[co][j]*v[...,None]).sum(1);print('mượn màu',round(float((~co).mean()),3))
if 'chep' in C:
    e_=(TP@R.T-g0)*k0;b_=(e_[:,0]>.3)&(e_[:,1]<.72)&(e_[:,1]>.1)&(col[:,0]-col[:,2]>30)&((e_[:,0]>.5)|(e_[:,1]<.55));col[b_]=col[b_].mean(1,keepdims=True)*.28+[8,7,8]
if C.get('than_trang'): # hạc: mảng tối lọt từ cánh vào thân thì trả về lông trắng
    P0=TP;b_=(np.abs(P0[:,0])<.17)&(P0[:,1]>-.42)&(P0[:,1]<.42)&((np.abs(P0[:,2])>.01)|(np.abs(P0[:,0])<.125));g_=col.mean(1);t_=np.clip((175-g_)/90,0,1)*b_;lg=225+14*np.sin(P0[:,1]*95+np.abs(np.sin(P0[:,0]*70))*2.4);col=col*(1-t_[:,None])+lg[:,None]*np.array([.97,1.,1.])*t_[:,None]
if C.get('mai'): # mai rùa: vẽ lại ô mai ngọc viền vàng cho đều cả hai bên
    d_=D2@R.T;k0=C['dai']/np.ptp(d_[:,0]);g0=np.array([(d_[:,0].max()+d_[:,0].min())/2,d_[:,1].min(),float((D2@np.array(C['guong'])).mean())]);e_=(TP@R.T-g0)*k0;n_=TN@R.T;q_=np.hypot((e_[:,0]+.18)/.83,e_[:,2]/.58);m_=(q_<1)&(e_[:,1]>.78)&(n_[:,1]>.05)&(e_[:,0]<.62)
    S_=np.array([[.42,0],[.12,0],[-.2,0],[-.52,0],[-.8,0]]+[[x,s*.33] for s in(1,-1) for x in(.3,-.03,-.37,-.7)]+[[x,s*.62] for s in(1,-1) for x in(.45,.13,-.2,-.53,-.85)]);h_=np.sort(np.linalg.norm(e_[m_][:,None,[0,2]]-S_[None],axis=2),1);o_=h_[:,1]-h_[:,0];sm=lambda a,b,t:np.clip((t-a)/(b-a),0,1)[:,None]
    rn=nd.gaussian_filter(np.random.default_rng(3).random((256,256)),3,mode='wrap');rn=(rn-rn.mean())/rn.std();v_=rn[(e_[m_][:,0]*150).astype(int)%256,(e_[m_][:,2]*150).astype(int)%256][:,None]
    c_=np.array([14,96,66.])+sm(.0,.22,o_)*[22,88,58]+v_*[5,13,9]+np.sin(h_[:,:1]*70)*[4,9,6];c_=c_*(1-(1-sm(.02,.045,o_)))+np.array([226,172,62.])*(1-sm(.02,.045,o_));w_=sm(1.,.95,q_[m_]);col[m_]=col[m_]*(1-w_)+c_*w_
if 'canh' in C: # màu cánh: chỉ lấy từ mặt nhìn thấy trong tranh, mặt trong và cánh kia mượn điểm gần nhất
    e_=(TP@R.T-g0)*k0;e_[:,2]=np.abs(e_[:,2]);b_=(e_[:,0]>cx0)&(e_[:,0]<cx1)&(e_[:,1]>cy)&(e_[:,2]>cz*.7);z_=(TP@R.T-g0)[:,2]>0;r_=b_&z_&(thang>.2);d,j=cKDTree(e_[r_]).query(e_[b_],k=4,workers=4);v=1/(d+.004)**2;v/=v.sum(1,keepdims=True);col[b_]=((col0[r_]/thang[r_][:,None])[j]*v[...,None]).sum(1)
    if 'mui' in C: # chót mũi khối thò quá tranh: co phép chiếu lại cho mũi khối trùng mũi tranh. mui: [x0,y0,y1] mét
        e_=(TP@R.T-g0)*k0;b_=(e_[:,0]>C['mui'][0])&(e_[:,1]>C['mui'][1])&(e_[:,1]<C['mui'][2]);E_=chieu(Q,TP)[0];lt=lambda P:P-2*((P@G)-c0)[:,None]*G;E2=chieu(Q,lt(TP))[0];e2=np.where((TN@G>0)[:,None],E_,E2)[b_];xm=np.where(Mt[int(H*.18):int(H*.33)].any(0))[0].max()-3;x0_=e2[:,0].min();e2[:,0]=x0_+(e2[:,0]-x0_)*min(1,(xm-x0_)/(e2[:,0].max()-x0_));print('mũi',x0_,e2[:,0].max(),xm)
        w_=np.clip((e_[b_][:,0]-C['mui'][0])/.06,0,1)[:,None];col[b_]=col[b_]*(1-w_)+smp(RGB,e2)*w_;thang[b_]=np.maximum(thang[b_],w_[:,0])
    e_=(TP@R.T-g0)*k0;sg=col.max(1)-col.min(1);sang=col.mean(1);t_=np.clip((sang-150)/50,0,1)*np.clip((45-sg)/25,0,1)*(thang<.15)*((e_[:,0]<.85)|(e_[:,1]<1.75));t_=t_*(e_[:,1]>.2);col=col*(1-t_[:,None])+(sang[:,None]*.32+45)*np.array([.96,1.,1.05])*t_[:,None]
img=np.zeros((N,N,3),np.float32);M=np.zeros((N,N),bool);img[ty,tx]=col;M[ty,tx]=True;img=lan(img,M).clip(0,255).astype(np.uint8)
# ---- đổi trục, đặt gốc
def doi(P):return P@R.T
O=doi(P2);ON=doi(nv);D3=doi(D2);kk=C.get('dai',2.4)/np.ptp(D3[:,0]);go=np.array([(D3[:,0].max()+D3[:,0].min())/2,D3[:,1].min(),float(np.median(D3[:,2])) if not G.any() else C.get('tam',float((D2@G).mean()))*np.sign((R@G)[2])]);O=(O-go)*kk
if 'uon' in C: # chim: khối dẹt nằm ngang -> thân dày lên, cổ dựng dần, đầu xoay nhìn về trước
    u=C['uon'];yc=np.median(O[:,1]);dy=(O[:,1]-yc)*(1+u.get('day',2.2)*np.exp(-(O[:,2]/.24)**2));x0=u['x'];co=(O[:,0]>x0)&(np.abs(O[:,2])<u.get('rong',.42));sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
    L_=O[co,0].max()-x0;t=np.linspace(0,1,200);b=np.array([np.median(O[co&(np.abs(O[:,0]-x0-a*L_)<.05),2]) if (co&(np.abs(O[:,0]-x0-a*L_)<.05)).any() else 0 for a in t]);b=nd.gaussian_filter1d(b,18)*(1-.0);th=np.radians(u.get('goc',78))*sm(t*1.7);ph=np.pi/2*sm((t-.1)*1.8);k_=u.get('keo',1.4);cx=np.cumsum(np.cos(th))*L_*k_/200;cy=np.cumsum(np.sin(th))*L_*k_/200
    a=(O[:,0]-x0)/L_;g_=lambda f:np.interp(a,t,f);dz=O[:,2]-g_(b);TH,PH=g_(th),g_(ph);oN=dz*np.sin(PH)+dy*np.cos(PH);oB=dz*np.cos(PH)-dy*np.sin(PH);G2=np.stack([x0+g_(cx)-np.sin(TH)*oN,g_(cy)+np.cos(TH)*oN,oB+g_(b)*(1-sm(a*1.5))],1)
    O=np.where(co[:,None],G2,np.stack([O[:,0],dy+u.get('vong',.1)*np.abs(O[:,2])**1.5*0,O[:,2]],1));m_=trimesh.Trimesh(O,I_,process=False);_,r_=np.unique(np.round(P2,5),axis=0,return_inverse=True);r_=r_.ravel();vv=np.zeros((r_.max()+1,3));fn=m_.face_normals*m_.area_faces[:,None]
    for i_ in range(3):np.add.at(vv,r_[I_[:,i_]],fn)
    ON=vv[r_];ON/=np.linalg.norm(ON,axis=1,keepdims=True)+1e-9
np.savez(f'khoi/{T}-luoi.npz',P=O,N=ON,U=uv,F=I_,img=img,D=(D3-go)*kk,Pk=P2,Q=Q,go=go,kk=kk,R=R);Image.fromarray(img).save(f'khoi/{T}-mau.png');print(T,'đỉnh',len(O),'mặt',len(I_),'hộp',O.min(0).round(2),O.max(0).round(2))
trimesh.Trimesh(O,I_,process=False,visual=trimesh.visual.TextureVisuals(uv=np.c_[uv[:,0],1-uv[:,1]],material=trimesh.visual.material.PBRMaterial(baseColorTexture=Image.fromarray(img),metallicFactor=0,roughnessFactor=.8))).export(f'khoi/{T}-luoi.glb')
