"""Bản nhẹ cho game: lưới mới + xương, dáng đứng của bản cũ. dong-goi.py CU.json RA.json"""
import sys,json,base64,io,numpy as np,trimesh,cv2
from PIL import Image,ImageDraw,ImageFilter
from scipy.spatial import cKDTree
D=json.load(open(sys.argv[1]));ar=lambda t,s,n:np.frombuffer(base64.b64decode(s),t).reshape(-1,n);b64=lambda x:base64.b64encode(np.ascontiguousarray(x).tobytes()).decode()
def anh(im,q):f=io.BytesIO();im.save(f,'WEBP',quality=q,method=6);print('ảnh',im.size,len(f.getvalue())//1024,'KB');return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
Po=ar(np.int16,D['p'],3)/16000;Jo=ar(np.uint8,D['j'],4);Wo=ar(np.uint8,D['w'],4)/255;uo=ar(np.uint16,D['u'],2)/65535;Fo=ar(np.uint16,D['i'],3).astype(int)
K=json.load(open('nhe/khung.json'))
g=trimesh.load('../dung-3d/trung-trac/luoi2.glb',force='mesh',process=False);uv=np.asarray(g.visual.uv);Vg=np.asarray(g.vertices)
e,o=min((cKDTree(q).query(uo) for q in(uv,np.c_[uv[:,0],1-uv[:,1]])),key=lambda x:np.median(x[0]));O=(Vg[o]-[0,K['y0'],0])*K['k'];print('uv lệch',np.percentile(e,[50,99]))
N=len(D['heads']);Wd=np.zeros((len(Po),N))
for k in range(4):np.add.at(Wd,(np.arange(len(Po)),Jo[:,k]),Wo[:,k])
# góc xoay cục bộ từ dáng ảnh mẫu về dáng chữ A
_,ix=cKDTree(np.c_[O,Jo[:,:1]*.5]).query(np.c_[O,Jo[:,:1]*.5],k=24,workers=8);A=O[ix];B=Po[ix];H=np.einsum('nki,nkj->nij',A-A.mean(1,keepdims=True),B-B.mean(1,keepdims=True));U,_,Vt=np.linalg.svd(H);d=np.sign(np.linalg.det(np.einsum('nij,njk->nik',U,Vt)));Vt[:,2]*=d[:,None];R=np.einsum('nji,nkj->nik',Vt,U)
m=trimesh.load('nhe/model.glb',force='mesh',process=False);X=np.asarray(m.vertices);F=np.asarray(m.faces);Un=np.asarray(m.visual.uv)
cu=trimesh.Trimesh(O,Fo,process=False);kd=cKDTree(O);cen=cKDTree(O[Fo].mean(1));_,r=np.unique(np.round(X,6),axis=0,return_inverse=True);r=r.ravel()
nm=np.zeros((r.max()+1,3));fn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]])
for i in range(3):np.add.at(nm,r[F[:,i]],fn)
nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-12;NX=nm[r];tn=cu.face_normals
_,cd=cen.query(X,k=16,workers=8);T=O[Fo[cd]].reshape(-1,3,3);cp=trimesh.triangles.closest_point(T,np.repeat(X,16,0));ds=np.linalg.norm(cp-np.repeat(X,16,0),axis=1).reshape(-1,16);kh=ds+.02*(1-(tn[cd]*NX[:,None]).sum(2)).clip(0,2);b=kh.argmin(1);j=np.arange(len(X));f=Fo[cd[j,b]];cp=cp.reshape(-1,16,3)[j,b];xa=ds[j,b]
ba=np.nan_to_num(trimesh.triangles.points_to_barycentric(O[f],cp),nan=1/3).clip(0,1);ba/=ba.sum(1,keepdims=True)
Q=sum((np.einsum('nij,nj->ni',R[f[:,k]],X-O[f[:,k]])+Po[f[:,k]])*ba[:,k:k+1] for k in range(3));Wn=sum(Wd[f[:,k]]*ba[:,k:k+1] for k in range(3))
s=np.zeros((r.max()+1,3));c=np.bincount(r)[:,None];np.add.at(s,r,Q);Q=(s/c)[r];s=np.zeros((r.max()+1,N));np.add.at(s,r,Wn);Wn=(s/c)[r]
CP=np.array(D['cape']['p']).reshape(D['cape']['nr'],D['cape']['nc'],3)[::-1];cz=np.interp(Q[:,1],CP[:,6,1],CP[:,6,2]);sau=(Q[:,1]>.55)&(Q[:,1]<1.36)&(np.abs(Q[:,0])<.17)&(Q[:,2]<cz+.04)&(Wn[:,[6,7,10,11]].sum(1)<.5);print('lòi sau',sau.sum());Q[:,2]=np.where(sau,np.maximum(Q[:,2],cz+.04),Q[:,2])
dai=lambda A:np.stack([np.linalg.norm(A[F[:,i]]-A[F[:,(i+1)%3]],axis=1) for i in range(3)]).max(0);bo=((dai(Q)>.045)&(dai(Q)>2.*dai(X)))|((xa[F]>.012).sum(1)>=2);print('mặt',len(F),'bỏ',bo.sum(),'xa',np.percentile(xa,[50,95,100]).round(4));F=F[~bo]
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
G_=r[F];e_=np.r_[G_[:,:2],G_[:,1:]];lb=connected_components(coo_matrix((np.ones(len(e_)),(e_[:,0],e_[:,1])),shape=(r.max()+1,)*2),False)[1];so=np.bincount(lb[G_[:,0]],minlength=lb.max()+1);F=F[so[lb[G_[:,0]]]>60]
fn=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]);nm=np.zeros((r.max()+1,3))
for i in range(3):np.add.at(nm,r[F[:,i]],fn)
nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-12
J=np.argsort(-Wn,1)[:,:4];w=np.take_along_axis(Wn,J,1);w/=w.sum(1,keepdims=True);w8=np.floor(w*255).astype(int);w8[:,0]+=255-w8.sum(1);dung=np.unique(F);mp=np.full(len(X),-1);mp[dung]=np.arange(len(dung));F=mp[F]
uo_=ar(np.uint16,D['u'],2)/65535;lat=np.median(np.linalg.norm(uv[o]-uo,axis=1))>.01;Uv=np.c_[Un[:,0],1-Un[:,1]] if lat else Un;print('lật v',lat,'đỉnh',len(dung))
D.update(nv=len(dung),p=b64(np.round(Q[dung]*16000).astype(np.int16)),n=b64(np.round(nm[r][dung]*127).astype(np.int8)),u=b64(np.round(Uv[dung].clip(0,1)*65535).astype(np.uint16)),j=b64(J[dung].astype(np.uint8)),w=b64(w8[dung].astype(np.uint8)),i=b64(F.astype(np.uint16)),shine=1)
D['img']=anh(Image.open('nhe/mau.png').convert('RGB').resize((1536,1536),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,40,2)),84)
# ---- gươm: có sống lưỡi, chắn tay, chuôi quấn, đốc
p=np.array(D['prop']['p']).reshape(-1,3);st=D['prop']['stand'];tay=np.array(st['c']);U,S,Vt=np.linalg.svd(p-p.mean(0),full_matrices=False);dr=Vt[0]*np.sign((p.mean(0)-tay)@Vt[0]);wd,th=Vt[1],Vt[2];L=.7285;u=L/447;p0=tay-dr*58*u;print('gươm cũ dài',np.ptp((p-tay)@dr).round(3))
P,I,UV=[],[],[]
def khuc(muc,ng,o):                                              # o: ô màu trong ảnh
    n0=len(P)
    for k,(s_,a_,b_) in enumerate(muc):
        for i in range(ng+1):t=2*np.pi*i/ng;P.append(p0+dr*s_+wd*a_*np.cos(t)+th*b_*np.sin(t));UV.append(((o+.06+.88*i/ng)/4,.02+.96*k/(len(muc)-1)))
    for k in range(len(muc)-1):
        for i in range(ng):a=n0+k*(ng+1)+i;I.extend([a,a+1,a+ng+1,a+1,a+ng+2,a+ng+1])
khuc([(14*u,.001,.001),(16*u,.012,.012),(24*u,.018,.018),(31*u,.013,.013),(35*u,.011,.011)],10,0)
khuc([(q*u,.0125,.0105) for q in(34,55,76,99)],10,1)
khuc([(95*u,.014,.013),(98*u,.040,.015),(101*u,.062,.013),(105*u,.066,.012),(109*u,.052,.014),(113*u,.030,.012),(118*u,.026,.009)],12,0)
mc=[]
for s_ in np.r_[np.linspace(114*u,L*.86,5),np.linspace(L*.86,L,5)[1:]]:
    w_=(.034-.005*s_/L)*(1 if s_<L*.86 else max(.02,1-((s_-L*.86)/(L*.14))**1.25));mc.append((s_,w_,.0055*min(1,w_/.02)))
for ph in(1,-1):
    n0=len(P);cot=[(-1,0),(-.72,.55),(-.16,1),(0,.55),(.16,1),(.72,.55),(1,0)]
    for k,(s_,w_,h_) in enumerate(mc):
        for i,(a_,b_) in enumerate(cot):P.append(p0+dr*s_+wd*w_*a_+th*h_*b_*ph);UV.append(((2+.02+.96*i/6)/4,.01+.98*k/(len(mc)-1)))
    for k in range(len(mc)-1):
        for i in range(6):a=n0+k*7+i;I.extend([a,a+1,a+7,a+1,a+8,a+7])
H,W=512,512;T=np.zeros((H,W,3),np.float32);yy,xx=np.mgrid[0:H,0:W];uu=(xx%128)/128;v=yy/H
T[:,:128]=(np.array([222,170,84.])*(.62+.5*np.abs(np.sin(uu*np.pi*2+v*3))[...,None]))[:,:128];q=.5+.5*np.cos((v*9+uu)*2*np.pi);T[:,128:256]=(np.array([98,54,38.])*(.45+.7*q)[...,None])[:,128:256]
x7=uu*6;mat_=np.select([x7<1,x7<2,x7<3,x7<4,x7<5],[1.18,.86,.55,.72,1.0],.74);thep=np.array([176,180,190.])*(mat_*(.92+.12*np.sin(v*7+uu*4)))[...,None];T[:,256:384]=thep[:,256:384]
D['prop'].update(p=np.round(P,4).ravel().tolist(),u=np.round(np.c_[np.array(UV)[:,0],np.array(UV)[:,1]],4).ravel().tolist(),i=[int(x) for x in I],img=anh(Image.fromarray(T.clip(0,255).astype(np.uint8)),88),shine=1);print('gươm',len(I)//3,'mặt')
# ---- áo choàng: rộng hơn, hai góc vểnh, viền vàng thêu nổi
C=D['cape'];G=np.array(C['p']).reshape(C['nr'],C['nc'],3);t=np.linspace(0,1,C['nr'])[:,None];uc=np.linspace(-1,1,C['nc'])[None];G[...,0]*=1+.20*t;G[...,1]+=.11*t**2*uc**2-.02*t;C['p']=np.round(G,4).ravel().tolist()
W,H=512,768;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);uu,v=xx/W,yy/H;gap=uu*5*2*np.pi+1.3*np.sin(v*2.2+uu*3)+2.1*np.sin(uu*6.5+v*1.4);s_=np.sin(gap);nep=.86+(.12+.08*v)*s_+.05*np.sin(gap*2.3+1+v*3)*(.3+.7*v)-.18*np.clip(-s_-.45,0,1)*(.2+.8*v)
T=np.array([190,20,28.])*(nep*(1.05-.14*v))[...,None]+np.array([34,14,10.])*(np.clip(s_-.65,0,1)*2*(.3+.7*v))[...,None]
mx=1.0/W*1.0;my=1.0/H;dx=np.minimum(xx,W-1-xx)*(.94*mx);dy=(H-1-yy)*my;d=np.minimum(dx,dy);day=dy<dx;chay=np.where(day,xx*.94*mx,yy*my);vg=d<.040;ke=(d>.048)&(d<.053);ph=(chay/.066)%1-.5;q=(d-.020)/.013
h=np.exp(-((np.hypot(ph*2.2,q*.8)-.62)/.17)**2)+np.exp(-((np.abs(ph)*2.6-1.1)/.13)**2)*(np.abs(q)<1)+np.exp(-((d-.003)/.0025)**2)+np.exp(-((d-.037)/.0025)**2);h=cv2.GaussianBlur(h.astype(np.float32),(0,0),.8);sg=(np.roll(h,-1,0)-np.roll(h,1,0))+(np.roll(h,-1,1)-np.roll(h,1,1))
V=np.array([206,150,62.])*((.60+.42*np.clip(h,0,1))*(.75+.32*nep)+.30*sg)[...,None];T=np.where((vg|ke)[...,None],V,T);T=np.where(((d>=.040)&(d<=.048))[...,None],T*.6,T);C['img']=anh(Image.fromarray(T.clip(0,255).astype(np.uint8)),86);C['shine']=1;C['arm']=.135
# ---- tóc: vẽ từng sợi
W,H=320,720;s=3;im=Image.new('RGBA',(W*s,H*s),(14,10,11,0));dr_=ImageDraw.Draw(im);rg=np.random.default_rng(3);lon=rg.random((26,3));y=np.linspace(0,1,40)
for k in range(5200):
    c=lon[rg.integers(26)];a=np.clip((c[0]*2-1)*.86+rg.normal(0,.07),-.97,.97);l=np.clip(.985-.20*abs(a)**1.6-.10*c[1]+rg.normal(0,.02),.4,1)
    rong=.45+.04*np.sin(y*3);thon=1-.42*np.clip((y-.62)/.38,0,1)**1.3;xs=(.5+a*rong*thon+.012*np.sin(y*7+c[2]*6.3)*y)*W*s;ys=y*l*H*s
    sang=rg.random()**2.2;nen=np.array([15,11,10])+sang*np.array([27,22,20]);
    for i in range(39):
        yy_=y[i]*l;b_=1+1.5*np.exp(-((yy_-.17-.03*a*a)/.05)**2)*(.3+sang)+.7*np.exp(-((yy_-.55)/.09)**2)*sang;q=tuple(int(min(255,z)) for z in nen*b_);dr_.line([(xs[i],ys[i]),(xs[i+1],ys[i+1])],fill=q+(255,),width=3 if y[i]<.9 else 2)
im=im.resize((W,H),Image.LANCZOS);D['hair']['img']=anh(im,88);im.save('nhe/toc.png')
json.dump(D,open(sys.argv[2],'w'),separators=(',',':'));import os;print('RA',os.path.getsize(sys.argv[2])//1024,'KB, cũ',os.path.getsize(sys.argv[1])//1024)
